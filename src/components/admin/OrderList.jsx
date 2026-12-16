import { useState } from "react";
import Swal from "sweetalert2";

import { api, escapeHtml, formatPaise } from "../../api.js";
import { useApi, useDebounced } from "../../hooks.js";
import { STATUS_LABELS } from "../../status.js";
import Pager from "./Pager.jsx";

const showError = (error) => Swal.fire("Error", escapeHtml([error.message, ...(error.fields ?? []).map((field) => field.message)].join(" ")), "error");

const CUSTOMER_FIELDS = [
  ["name", "Name"], ["phone", "Phone"], ["email", "Email"], ["address_line_1", "Address"], ["address_line_2", "Address, second line"],
  ["landmark", "Landmark"], ["city", "City"], ["district", "District"], ["pincode", "PIN code"],
];

export default function OrderList() {
  const [filter, setFilter] = useState({ status: "", page: 1 });
  const [search, setSearch] = useState("");
  const query = useDebounced(search.trim());
  const { data, meta, error, loading: isLoading, reload: fetchOrders } = useApi(
    `/admin/orders?page=${filter.page}&page_size=20${filter.status && `&status=${filter.status}`}${query && `&q=${encodeURIComponent(query)}`}`
  );
  const orders = data ?? [];
  const onThisPage = (status) => orders.filter((order) => order.status === status);

  // The list can be stale, so open each order fresh
  const withOrder = (id, show) => api(`/admin/orders/${id}`).then(({ data: order }) => show(order)).catch(showError);

  // Get status badge class
  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'PLACED':
        return 'badge bg-warning text-dark';
      case 'CONFIRMED':
      case 'PROCESSING':
        return 'badge bg-primary';
      case 'SHIPPED':
        return 'badge bg-secondary';
      case 'DELIVERED':
        return 'badge bg-success';
      case 'CANCELLED':
        return 'badge bg-danger';
      default:
        return 'badge bg-light text-dark';
    }
  };

  // Confirm or reject a new order in one step. The note is for the shop: customers never see it.
  const handleDecision = async (order, status) => {
    const confirm = status === "CONFIRMED";
    const { isConfirmed, value } = await Swal.fire({
      titleText: `${confirm ? "Confirm" : "Reject"} order ${order.order_code}?`,
      text: confirm
        ? `${order.customer.name}, ${order.customer.phone}, ${formatPaise(order.total_paise)}. The customer will see "Confirmed".`
        : `The order will be cancelled and its items go back into stock. You cannot undo this.`,
      ...(!confirm && { input: "text", inputLabel: "Reason (only the shop sees it)", inputAttributes: { maxlength: 2000 } }),
      showCancelButton: true,
      confirmButtonText: confirm ? "Confirm order" : "Reject order",
      cancelButtonText: "Go back",
    });
    if (!isConfirmed) return;
    try {
      const note = !confirm && value.trim();
      await api(`/admin/orders/${order.id}/status`, { method: "PATCH", body: { status, ...(note && { status_remarks: note }) } });
      Swal.fire({ icon: "success", titleText: `Order ${order.order_code} is ${confirm ? "confirmed" : "cancelled"}` });
    } catch (failure) {
      showError(failure);
    }
    fetchOrders();
  };

  // Update order status
  const handleUpdateStatus = async (order) => {
    const { value: formValues } = await Swal.fire({
      titleText: `Update Order Status - ${order.order_code}`,
      html: `
        <div class="container-fluid">
          <div class="row mb-3">
            <div class="col-12">
              <label for="status" class="form-label fw-bold">Status:</label>
              <select id="status" class="form-select">
                ${[order.status, ...order.next_statuses].map((status) =>
                  `<option value="${escapeHtml(status)}">${STATUS_LABELS[status]}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="row mb-3">
            <div class="col-12">
              <label for="payment_status" class="form-label fw-bold">Payment Status:</label>
              <select id="payment_status" class="form-select">
                ${["PENDING", "PAID"].map((status) =>
                  `<option value="${status}"${status === order.payment_status ? " selected" : ""}>${status}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="row mb-3">
            <div class="col-12">
              <label for="status_remarks" class="form-label fw-bold">Status Remarks:</label>
              <textarea id="status_remarks" class="form-control" rows="3" placeholder="Enter status remarks...">${escapeHtml(order.status_remarks || '')}</textarea>
            </div>
          </div>
          <div class="row mb-3">
            <div class="col-12">
              <label for="remarks" class="form-label fw-bold">General Remarks:</label>
              <textarea id="remarks" class="form-control" rows="3" placeholder="Enter general remarks...">${escapeHtml(order.remarks || '')}</textarea>
            </div>
          </div>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: 'Update Status',
      cancelButtonText: 'Cancel',
      width: '600px',
      preConfirm: () => {
        const changes = Object.fromEntries(["status", "payment_status", "status_remarks", "remarks"]
          .map((name) => [name, document.getElementById(name).value.trim()])
          .filter(([name, value]) => value !== (order[name] ?? "")));
        if (!Object.keys(changes).length) {
          Swal.showValidationMessage('Nothing has been changed');
          return false;
        }
        return changes;
      }
    });

    if (formValues) {
      try {
        await api(`/admin/orders/${order.id}/status`, { method: 'PATCH', body: formValues });
        Swal.fire("Success", "Order updated successfully", "success");
      } catch (failure) {
        showError(failure);
      }
      fetchOrders();
    }
  };

  // Correct a wrong phone number or address before the parcel leaves
  const handleEditCustomer = async (order) => {
    const { value: changes } = await Swal.fire({
      titleText: `Edit customer details - ${order.order_code}`,
      html: CUSTOMER_FIELDS.map(([name, label]) => `
        <div class="mb-3 text-start">
          <label for="customer-${name}" class="form-label">${label}</label>
          <input id="customer-${name}" class="form-control" maxlength="1000" value="${escapeHtml(order.customer[name])}">
        </div>`).join(""),
      showCancelButton: true,
      confirmButtonText: "Save details",
      width: "600px",
      showLoaderOnConfirm: true,
      preConfirm: async () => {
        const edited = Object.fromEntries(CUSTOMER_FIELDS
          .map(([name]) => [name, document.getElementById(`customer-${name}`).value.trim()])
          .filter(([name, value]) => value !== order.customer[name]));
        if (!Object.keys(edited).length) return Swal.showValidationMessage("Nothing has been changed");
        try {
          await api(`/admin/orders/${order.id}/customer`, { method: "PATCH", body: edited });
          return edited;
        } catch (failure) {
          return Swal.showValidationMessage(escapeHtml([failure.message, ...(failure.fields ?? []).map((field) => field.message)].join(" ")));
        }
      },
    });
    if (!changes) return;
    Swal.fire("Success", "Customer details saved", "success");
    fetchOrders();
  };

  // View order details
  const handleViewOrder = (order) => {
    
    const itemsHtml = order.items.map(item => `
      <tr>
        <td>${escapeHtml(item.product_code)}</td>
        <td>${escapeHtml(item.name)}</td>
        <td>${escapeHtml(item.size || "—")}</td>
        <td class="text-center">${escapeHtml(item.quantity)}</td>
        <td class="text-end">${formatPaise(item.unit_price_paise)}</td>
        <td class="text-end fw-bold">${formatPaise(item.line_total_paise)}</td>
      </tr>
    `).join('');

    const totalAmount = formatPaise(order.total_paise);

    Swal.fire({
      titleText: `Order Details - ${order.order_code}`,
      html: `
        <div class="container-fluid text-start">
          <!-- Customer Information -->
          <div class="card mb-3">
            <div class="card-header bg-primary text-white">
              <h6 class="mb-0"><i class="fas fa-user me-2"></i>Customer Information</h6>
            </div>
            <div class="card-body">
              <div class="row">
                <div class="col-md-6">
                  <p class="mb-1"><strong>Name:</strong> ${escapeHtml(order.customer.name)}</p>
                  <p class="mb-1"><strong>Email:</strong> ${escapeHtml(order.customer.email)}</p>
                  <p class="mb-0"><strong>Phone:</strong> ${escapeHtml(order.customer.phone)}</p>
                </div>
                <div class="col-md-6">
                  <p class="mb-1"><strong>City:</strong> ${escapeHtml(order.customer.city)}</p>
                  <p class="mb-1"><strong>District:</strong> ${escapeHtml(order.customer.district)}</p>
                  <p class="mb-0"><strong>Pincode:</strong> ${escapeHtml(order.customer.pincode)}</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Address Information -->
          <div class="card mb-3">
            <div class="card-header bg-info text-white">
              <h6 class="mb-0"><i class="fas fa-map-marker-alt me-2"></i>Delivery Address</h6>
            </div>
            <div class="card-body">
              <p class="mb-1">${escapeHtml(order.customer.address_line_1)}</p>
              ${order.customer.address_line_2 ? `<p class="mb-1">${escapeHtml(order.customer.address_line_2)}</p>` : ''}
              ${order.customer.landmark ? `<p class="mb-0"><strong>Landmark:</strong> ${escapeHtml(order.customer.landmark)}</p>` : ''}
            </div>
          </div>

          <!-- Order Information -->
          <div class="card mb-3">
            <div class="card-header bg-success text-white">
              <h6 class="mb-0"><i class="fas fa-shopping-cart me-2"></i>Order Information</h6>
            </div>
            <div class="card-body">
              <div class="row">
                <div class="col-md-6">
                  <p class="mb-1"><strong>Order Date:</strong> ${new Date(order.created_at).toLocaleString()}</p>
                  <p class="mb-0"><strong>Status:</strong> <span class="${getStatusBadgeClass(order.status)}">${STATUS_LABELS[order.status]}</span></p>
                </div>
                <div class="col-md-6">
                  <p class="mb-1"><strong>Total Amount:</strong> <span class="fw-bold text-success">${totalAmount}</span></p>
                  <p class="mb-1"><strong>Total Items:</strong> ${order.items.length}</p>
                  <p class="mb-0"><strong>Payment:</strong> Cash on Delivery, ${escapeHtml(order.payment_status)}</p>
                </div>
              </div>
              ${order.status_remarks ? `<p class="mb-1 mt-2"><strong>Status Remarks:</strong> ${escapeHtml(order.status_remarks)}</p>` : ''}
              ${order.remarks ? `<p class="mb-0"><strong>Remarks:</strong> ${escapeHtml(order.remarks)}</p>` : ''}
            </div>
          </div>

          <!-- Order Items -->
          <div class="card">
            <div class="card-header bg-warning text-dark">
              <h6 class="mb-0"><i class="fas fa-list me-2"></i>Order Items</h6>
            </div>
            <div class="card-body">
              <div class="table-responsive">
                <table class="table table-sm table-bordered">
                  <thead class="table-light">
                    <tr>
                      <th>Product Code</th>
                      <th>Product Name</th>
                      <th>Size</th>
                      <th class="text-center">Qty</th>
                      <th class="text-end">Price</th>
                      <th class="text-end">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${itemsHtml}
                  </tbody>
                  <tfoot class="table-dark">
                    <tr>
                      <td colspan="5" class="text-end fw-bold">Grand Total:</td>
                      <td class="text-end fw-bold">${totalAmount}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </div>
        </div>
      `,
      showConfirmButton: true,
      confirmButtonText: 'Close',
      width: '900px',
      customClass: {
        htmlContainer: 'text-start'
      }
    });
  };

  return (
    <div className="container-fluid mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0">
          <i className="fas fa-shopping-cart me-2"></i>Order Management
        </h2>
        <input
          type="search"
          aria-label="Search orders"
          className="form-control w-auto"
          placeholder="Order ID, name, phone or email"
          maxLength={100}
          value={search}
          onChange={(event) => { setSearch(event.target.value); setFilter({ ...filter, page: 1 }); }}
        />
        <select
          aria-label="Filter by status"
          className="form-select w-auto ms-auto me-2"
          value={filter.status}
          onChange={(event) => setFilter({ status: event.target.value, page: 1 })}
        >
          <option value="">All statuses</option>
          {Object.entries(STATUS_LABELS).map(([status, name]) => <option key={status} value={status}>{name}</option>)}
        </select>
        <button 
          onClick={fetchOrders}
          className="btn btn-outline-primary"
          disabled={isLoading}
        >
          <i className="fas fa-refresh me-1"></i>
          {isLoading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {isLoading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-2 text-muted">Loading orders...</p>
        </div>
      ) : error ? (
        <div role="alert" className="alert alert-danger">{error.message} <button className="btn btn-outline-primary" onClick={fetchOrders}>Try again</button></div>
      ) : orders.length > 0 ? (
        <div>
          <p className="admin-table-hint" id="orders-scroll">Scroll the table to see totals and order actions.</p>
          <div className="table-responsive" role="region" aria-label="Orders" aria-describedby="orders-scroll" tabIndex={0}>
          <table className="table table-bordered table-hover align-middle">
            <thead className="table-dark">
              <tr>
                <th scope="col">Order Code</th>
                <th scope="col">Customer</th>
                <th scope="col">Contact</th>
                <th scope="col">Order Date</th>
                <th scope="col">Status</th>
                <th scope="col">Items</th>
                <th scope="col">Total Amount</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td>
                    <strong className="text-primary">{order.order_code}</strong>
                  </td>
                  <td>
                    <div>
                      <strong>{order.customer.name}</strong>
                      <br />
                      <small className="text-muted">{order.customer.city}, {order.customer.district}</small>
                    </div>
                  </td>
                  <td>
                    <div>
                      <i className="fas fa-envelope me-1"></i>{order.customer.email}
                      <br />
                      <i className="fas fa-phone me-1"></i>{order.customer.phone}
                    </div>
                  </td>
                  <td>
                    <span>{new Date(order.created_at).toLocaleDateString()}</span>
                    <br />
                    <small className="text-muted">
                      {new Date(order.created_at).toLocaleTimeString()}
                    </small>
                  </td>
                  <td>
                    <span className={getStatusBadgeClass(order.status)}>
                      {STATUS_LABELS[order.status]}
                    </span>
                    <br />
                    <small className="text-muted">Payment: {order.payment_status}</small>
                  </td>
                  <td>
                    <span className="badge bg-info">
                      {order.items.length} item{order.items.length !== 1 ? 's' : ''}
                    </span>
                  </td>
                  <td>
                    <strong className="text-success">
                      {formatPaise(order.total_paise)}
                    </strong>
                  </td>
                  <td>
                    <div className="btn-group-vertical" role="group">
                      {order.status === "PLACED" && <>
                        <button onClick={() => handleDecision(order, "CONFIRMED")} className="btn btn-sm btn-primary mb-1">Confirm</button>
                        <button onClick={() => handleDecision(order, "CANCELLED")} className="btn btn-sm btn-outline-danger mb-1">Reject</button>
                      </>}
                      <button
                        onClick={() => withOrder(order.id, handleViewOrder)}
                        className="btn btn-sm btn-outline-info mb-1"
                        title="View Order Details"
                      >
                        <i className="fas fa-eye me-1"></i>View
                      </button>
                      <button
                        onClick={() => withOrder(order.id, handleUpdateStatus)}
                        className="btn btn-sm btn-outline-warning"
                        title="Update Status"
                      >
                        <i className="fas fa-edit me-1"></i>Update
                      </button>
                      {["PLACED", "CONFIRMED", "PROCESSING"].includes(order.status) && (
                        <button onClick={() => withOrder(order.id, handleEditCustomer)} className="btn btn-sm">Edit details</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>
      ) : (
        <div className="text-center py-5">
          <div className="mb-3">
            <i className="fas fa-shopping-cart fa-4x text-muted"></i>
          </div>
          <h4 className="text-muted">{query ? "No orders match your search" : filter.status ? `No ${STATUS_LABELS[filter.status]} orders` : "No Orders Generated Yet"}</h4>
          <p className="text-muted">
            Orders will appear here once customers start placing orders.
          </p>
        </div>
      )}

      {meta && <Pager meta={meta} onPage={(page) => setFilter({ ...filter, page })} />}

      {/* Summary Cards */}
      {orders.length > 0 && (
        <div className="row mt-4">
          <div className="col-md-3">
            <div className="card text-center border-primary">
              <div className="card-body">
                <h5 className="card-title text-primary">{filter.status ? `${STATUS_LABELS[filter.status]} Orders` : "Total Orders"}</h5>
                <h3 className="text-primary">{meta.total}</h3>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card text-center border-warning">
              <div className="card-body">
                <h5 className="card-title text-warning">Pending Confirmation (this page)</h5>
                <h3 className="text-warning">
                  {onThisPage("PLACED").length}
                </h3>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card text-center border-success">
              <div className="card-body">
                <h5 className="card-title text-success">Delivered Orders (this page)</h5>
                <h3 className="text-success">
                  {onThisPage("DELIVERED").length}
                </h3>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card text-center border-info">
              <div className="card-body">
                <h5 className="card-title text-info">Delivered Revenue (this page)</h5>
                <h3 className="text-info">
                  {formatPaise(onThisPage("DELIVERED").reduce((total, order) => total + order.total_paise, 0))}
                </h3>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
