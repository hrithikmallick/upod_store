import { Outlet, Link } from "react-router-dom";
import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";

const API_BASE = "http://localhost/upod/api";

export default function OrderList() {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch orders
  const fetchOrders = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`${API_BASE}/order.php`);
      const data = await response.json();
      console.log("API Response:", data); // Debug API response
      if (data.status === "success") {
        setOrders(data.data || []);
      } else {
        Swal.fire("Error", data.message || "Failed to load orders", "error");
      }
    } catch (error) {
      console.error("Fetch Orders Error:", error);
      Swal.fire("Error", "Something went wrong while fetching orders", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Calculate total amount for an order
  const calculateOrderTotal = (items) => {
    return items.reduce((total, item) => total + parseFloat(item.total_price), 0).toFixed(2);
  };

  // Get status badge class
  const getStatusBadgeClass = (status) => {
    switch (status?.toLowerCase()) {
      case 'pending':
        return 'badge bg-warning text-dark';
      case 'confirmed':
        return 'badge bg-info';
      case 'processing':
        return 'badge bg-primary';
      case 'shipped':
        return 'badge bg-secondary';
      case 'delivered':
        return 'badge bg-success';
      case 'cancelled':
        return 'badge bg-danger';
      default:
        return 'badge bg-light text-dark';
    }
  };

  // Update order status
  const handleUpdateStatus = async (order) => {
    const { value: formValues } = await Swal.fire({
      title: `Update Order Status - ${order.order_code}`,
      html: `
        <div class="container-fluid">
          <div class="row mb-3">
            <div class="col-12">
              <label for="status" class="form-label fw-bold">Status:</label>
              <select id="status" class="form-select" value="${order.status}">
                <option value="pending" ${order.status === 'pending' ? 'selected' : ''}>Pending</option>
                <option value="confirmed" ${order.status === 'confirmed' ? 'selected' : ''}>Confirmed</option>
                <option value="processing" ${order.status === 'processing' ? 'selected' : ''}>Processing</option>
                <option value="shipped" ${order.status === 'shipped' ? 'selected' : ''}>Shipped</option>
                <option value="delivered" ${order.status === 'delivered' ? 'selected' : ''}>Delivered</option>
                <option value="cancelled" ${order.status === 'cancelled' ? 'selected' : ''}>Cancelled</option>
              </select>
            </div>
          </div>
          <div class="row mb-3">
            <div class="col-12">
              <label for="status_remarks" class="form-label fw-bold">Status Remarks:</label>
              <textarea id="status_remarks" class="form-control" rows="3" placeholder="Enter status remarks...">${order.status_remarks || ''}</textarea>
            </div>
          </div>
          <div class="row mb-3">
            <div class="col-12">
              <label for="remarks" class="form-label fw-bold">General Remarks:</label>
              <textarea id="remarks" class="form-control" rows="3" placeholder="Enter general remarks...">${order.remarks || ''}</textarea>
            </div>
          </div>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: 'Update Status',
      cancelButtonText: 'Cancel',
      width: '600px',
      preConfirm: () => {
        const status = document.getElementById('status').value;
        const status_remarks = document.getElementById('status_remarks').value;
        const remarks = document.getElementById('remarks').value;
        
        if (!status) {
          Swal.showValidationMessage('Please select a status');
          return false;
        }
        
        return {
          order_id: order.order_id,
          order_code: order.order_code,
          status: status,
          status_remarks: status_remarks.trim(),
          remarks: remarks.trim()
        };
      }
    });

    if (formValues) {
      try {
        const response = await fetch(`${API_BASE}/order.php`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(formValues)
        });
        
        const data = await response.json();
        
        if (data.status === "success") {
          Swal.fire("Success", "Order status updated successfully", "success");
          fetchOrders(); // Refresh the orders list
        } else {
          Swal.fire("Error", data.message || "Failed to update order status", "error");
        }
      } catch (error) {
        console.error("Update Status Error:", error);
        Swal.fire("Error", "Something went wrong while updating status", "error");
      }
    }
  };

  // View order details
  const handleViewOrder = (order) => {
    console.log("Viewing Order:", order); // Debug order object
    
    const itemsHtml = order.items.map(item => `
      <tr>
        <td>${item.product_code}</td>
        <td>${item.product_name}</td>
        <td>${item.category_name}</td>
        <td>${item.subcategory_name}</td>
        <td class="text-center">${item.quantity}</td>
        <td class="text-end">₹${parseFloat(item.price).toFixed(2)}</td>
        <td class="text-end fw-bold">₹${parseFloat(item.total_price).toFixed(2)}</td>
      </tr>
    `).join('');

    const totalAmount = calculateOrderTotal(order.items);

    Swal.fire({
      title: `Order Details - ${order.order_code}`,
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
                  <p class="mb-1"><strong>Name:</strong> ${order.name}</p>
                  <p class="mb-1"><strong>Customer Code:</strong> ${order.customer_code}</p>
                  <p class="mb-1"><strong>Email:</strong> ${order.email}</p>
                  <p class="mb-0"><strong>Phone:</strong> ${order.phone}</p>
                </div>
                <div class="col-md-6">
                  <p class="mb-1"><strong>City:</strong> ${order.city}</p>
                  <p class="mb-1"><strong>District:</strong> ${order.district}</p>
                  <p class="mb-0"><strong>Pincode:</strong> ${order.pincode}</p>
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
              <p class="mb-1">${order.address_line_1}</p>
              ${order.address_line_2 ? `<p class="mb-1">${order.address_line_2}</p>` : ''}
              ${order.landmark ? `<p class="mb-0"><strong>Landmark:</strong> ${order.landmark}</p>` : ''}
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
                  <p class="mb-1"><strong>Order Date:</strong> ${new Date(order.order_date).toLocaleString()}</p>
                  <p class="mb-0"><strong>Status:</strong> <span class="${getStatusBadgeClass(order.status)}">${order.status?.toUpperCase()}</span></p>
                </div>
                <div class="col-md-6">
                  <p class="mb-1"><strong>Total Amount:</strong> <span class="fw-bold text-success">₹${totalAmount}</span></p>
                  <p class="mb-0"><strong>Total Items:</strong> ${order.items.length}</p>
                </div>
              </div>
              ${order.status_remarks ? `<p class="mb-1 mt-2"><strong>Status Remarks:</strong> ${order.status_remarks}</p>` : ''}
              ${order.remarks ? `<p class="mb-0"><strong>Remarks:</strong> ${order.remarks}</p>` : ''}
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
                      <th>Category</th>
                      <th>Subcategory</th>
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
                      <td colspan="6" class="text-end fw-bold">Grand Total:</td>
                      <td class="text-end fw-bold">₹${totalAmount}</td>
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
      ) : orders.length > 0 ? (
        <div className="table-responsive">
          <table className="table table-bordered table-hover align-middle">
            <thead className="table-dark">
              <tr>
                <th>Order Code</th>
                <th>Customer</th>
                <th>Contact</th>
                <th>Order Date</th>
                <th>Status</th>
                <th>Items</th>
                <th>Total Amount</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.order_id}>
                  <td>
                    <strong className="text-primary">{order.order_code}</strong>
                    {/* <br /> */}
                    {/* <small className="text-muted">ID: {order.order_id}</small> */}
                  </td>
                  <td>
                    <div>
                      <strong>{order.name}</strong>
                      <br />
                      <small className="text-muted">{order.customer_code}</small>
                      <br />
                      <small className="text-muted">{order.city}, {order.district}</small>
                    </div>
                  </td>
                  <td>
                    <div>
                      <i className="fas fa-envelope me-1"></i>{order.email}
                      <br />
                      <i className="fas fa-phone me-1"></i>{order.phone}
                    </div>
                  </td>
                  <td>
                    <span>{new Date(order.order_date).toLocaleDateString()}</span>
                    <br />
                    <small className="text-muted">
                      {new Date(order.order_date).toLocaleTimeString()}
                    </small>
                  </td>
                  <td>
                    <span className={getStatusBadgeClass(order.status)}>
                      {order.status?.toUpperCase()}
                    </span>
                  </td>
                  <td>
                    <span className="badge bg-info">
                      {order.items.length} item{order.items.length !== 1 ? 's' : ''}
                    </span>
                  </td>
                  <td>
                    <strong className="text-success">
                      ₹{calculateOrderTotal(order.items)}
                    </strong>
                  </td>
                  <td>
                    <div className="btn-group-vertical" role="group">
                      <button
                        onClick={() => handleViewOrder(order)}
                        className="btn btn-sm btn-outline-info mb-1"
                        title="View Order Details"
                      >
                        <i className="fas fa-eye me-1"></i>View
                      </button>
                      <button
                        onClick={() => handleUpdateStatus(order)}
                        className="btn btn-sm btn-outline-warning"
                        title="Update Status"
                      >
                        <i className="fas fa-edit me-1"></i>Update
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="text-center py-5">
          <div className="mb-3">
            <i className="fas fa-shopping-cart fa-4x text-muted"></i>
          </div>
          <h4 className="text-muted">No Orders Generated Yet</h4>
          <p className="text-muted">
            Orders will appear here once customers start placing orders.
          </p>
        </div>
      )}

      {/* Summary Cards */}
      {orders.length > 0 && (
        <div className="row mt-4">
          <div className="col-md-3">
            <div className="card text-center border-primary">
              <div className="card-body">
                <h5 className="card-title text-primary">Total Orders</h5>
                <h3 className="text-primary">{orders.length}</h3>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card text-center border-warning">
              <div className="card-body">
                <h5 className="card-title text-warning">Pending Orders</h5>
                <h3 className="text-warning">
                  {orders.filter(order => order.status === 'pending').length}
                </h3>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card text-center border-success">
              <div className="card-body">
                <h5 className="card-title text-success">Delivered Orders</h5>
                <h3 className="text-success">
                  {orders.filter(order => order.status === 'delivered').length}
                </h3>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card text-center border-info">
              <div className="card-body">
                <h5 className="card-title text-info">Total Revenue</h5>
                <h3 className="text-info">
                  ₹{orders.reduce((total, order) => 
                    total + parseFloat(order.totalAmount), 0
                  ).toFixed(2)}
                </h3>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}