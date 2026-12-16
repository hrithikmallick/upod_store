import { Link } from "react-router-dom";
import { useState } from "react";
import Swal from "sweetalert2";

import { api, escapeHtml, formatPaise, imageUrl } from "../../api.js";
import { useApi, useDebounced } from "../../hooks.js";
import { SECTIONS } from "../../sections.js";
import ProductImage from "../ProductImage.jsx";
import Pager from "./Pager.jsx";

const discountPercent = (product) => ((product.discount_paise / product.list_price_paise) * 100 || 0).toFixed(2);

const sizeText = (product) => product.sizes.map(({ size, stock }) => `${size}: ${stock}`).join(", ");

export default function ProductList() {
  const [searchTerm, setSearchTerm] = useState("");
  const [status, setStatus] = useState("");
  const [section, setSection] = useState("");
  const search = useDebounced(searchTerm.trim());
  const query = `page_size=50${status && `&status=${status}`}${section && `&section=${section}`}${search && `&q=${encodeURIComponent(search)}`}`;
  const [paging, setPaging] = useState({ query, page: 1 });
  const page = paging.query === query ? paging.page : 1;
  const { data, meta, error, loading: isLoading, reload: fetchProducts } = useApi(`/admin/products?${query}&page=${page}`);
  const products = data ?? [];

  // Hidden products can come back. A delete is for good, so the API refuses it once the product is in an order.
  const handleDelete = async ({ id, name }) => {
    const { isConfirmed } = await Swal.fire({
      title: "Delete for good?",
      text: `"${name}" and its photo will be deleted. You cannot undo this. To take it off the shop for now, use Hide.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it",
      confirmButtonColor: "#8b3026",
    });
    if (!isConfirmed) return;
    try {
      await api(`/admin/products/${id}?permanent=true`, { method: "DELETE" });
      Swal.fire({ icon: "success", titleText: "Deleted", text: `"${name}" was deleted.` });
    } catch (failure) {
      Swal.fire({ icon: "error", title: "Not deleted", text: failure.message });
    }
    fetchProducts();
  };

  // Hide from the shop, or show again
  const handleToggle = async ({ id, name, status: current }) => {
    const deactivate = current === "active";
    const { isConfirmed } = await Swal.fire({
      title: "Are you sure?",
      text: deactivate ? `Hide "${name}" from the shop? You can show it again later.` : `Show "${name}" in the shop again?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: deactivate ? "Yes, hide it" : "Yes, show it",
      cancelButtonText: "Cancel",
      confirmButtonColor: deactivate ? "#dc3545" : "#198754",
      cancelButtonColor: "#6c757d"
    });
    if (!isConfirmed) return;
    try {
      if (deactivate) await api(`/admin/products/${id}`, { method: "DELETE" });
      else await api(`/admin/products/${id}`, { method: "PATCH", body: { status: "active" } });
      Swal.fire({ icon: "success", titleText: deactivate ? "Hidden" : "Visible", text: `"${name}" is now ${deactivate ? "hidden from" : "visible in"} the shop.` });
    } catch (failure) {
      Swal.fire({ icon: "error", title: "Error", text: failure.message });
    }
    fetchProducts();
  };

  // View product details
  const handleView = (product) => {
    const imageHtml = product.image_url
      ? `<div class="text-center mb-3">
           <img 
             src="${escapeHtml(imageUrl(product.image_url))}"
             alt="${escapeHtml(product.name || "Product Image")}"
             style="max-width: 100%; max-height: 300px; border-radius: 8px; border: 1px solid #dee2e6;"
           />
         </div>`
      : `<div class="text-center mb-3">
           <div style="width: 200px; height: 200px; background-color: #f8f9fa; border: 2px dashed #dee2e6; display: flex; align-items: center; justify-content: center; margin: 0 auto; border-radius: 8px;">
             <span class="text-muted">No Image Available</span>
           </div>
         </div>`;

    Swal.fire({
      titleText: product.name || "Product Details",
      html: `
        <div class="container-fluid">
          ${imageHtml}
          
          <div class="row text-start">
            <div class="col-md-6">
              <div class="card mb-3">
                <div class="card-header bg-primary text-white">
                  <h6 class="mb-0"><i class="fas fa-info-circle me-2"></i>Basic Information</h6>
                </div>
                <div class="card-body">
                  <p class="mb-2"><strong>Code:</strong> <span class="text-primary">${escapeHtml(product.product_code || "—")}</span></p>
                  <p class="mb-2"><strong>Name:</strong> ${escapeHtml(product.name || "—")}</p>
                  <p class="mb-0"><strong>Description:</strong> ${escapeHtml(product.description || "No description available")}</p>
                </div>
              </div>
            </div>
            
            <div class="col-md-6">
              <div class="card mb-3">
                <div class="card-header bg-info text-white">
                  <h6 class="mb-0"><i class="fas fa-tags me-2"></i>Category</h6>
                </div>
                <div class="card-body">
                  <p class="mb-2"><strong>Category:</strong> ${escapeHtml(product.category_name || "—")}</p>
                  <p class="mb-2"><strong>Section:</strong> ${SECTIONS[product.section].name}</p>
                  <p class="mb-0"><strong>Subcategory:</strong> ${escapeHtml(product.subcategory_name || "—")}</p>
                </div>
              </div>
            </div>
          </div>
          
          <div class="row text-start">
            <div class="col-md-6">
              <div class="card mb-3">
                <div class="card-header bg-success text-white">
                  <h6 class="mb-0"><i class="fas fa-money-bill-wave me-2"></i>Pricing</h6>
                </div>
                <div class="card-body">
                  <p class="mb-2"><strong>Original Price:</strong> <span class="fw-bold">${formatPaise(product.list_price_paise)}</span></p>
                  <p class="mb-2"><strong>Discount:</strong> ${
                    product.discount_paise
                      ? `<span class="text-danger">${formatPaise(product.discount_paise)} (${discountPercent(product)}%)</span>`
                      : '<span class="text-muted">No discount</span>'
                  }</p>
                  <p class="mb-0"><strong>Final Price:</strong> <span class="fw-bold text-success fs-5">${formatPaise(product.price_paise)}</span></p>
                </div>
              </div>
            </div>
            
            <div class="col-md-6">
              <div class="card mb-3">
                <div class="card-header bg-warning text-dark">
                  <h6 class="mb-0"><i class="fas fa-calendar me-2"></i>Details</h6>
                </div>
                <div class="card-body">
                  <p class="mb-2"><strong>Stock:</strong> ${escapeHtml(product.stock)}</p>
                  <p class="mb-2"><strong>Sizes:</strong> ${escapeHtml(sizeText(product) || "—")}</p>
                  <p class="mb-0"><strong>Status:</strong> ${escapeHtml(product.status)}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      `,
      showConfirmButton: true,
      confirmButtonText: "Close",
      width: "800px",
      customClass: {
        htmlContainer: 'text-start'
      }
    });
  };

  return (
    <div className="container-fluid mt-4">
      {/* Header Section */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-0">
            <i className="fas fa-box me-2 text-primary"></i>Product Management
          </h2>
          <p className="text-muted mb-0">Manage your product inventory</p>
        </div>
        <div className="d-flex gap-2">
          <button 
            onClick={fetchProducts}
            className="btn btn-outline-primary"
            disabled={isLoading}
          >
            <i className="fas fa-refresh me-1"></i>
            {isLoading ? 'Refreshing...' : 'Refresh'}
          </button>
          <Link to="/admin/products/create" className="btn btn-primary">
            <i className="fas fa-plus me-1"></i> Add New Product
          </Link>
        </div>
      </div>

      {/* Search Bar */}
      <div className="row mb-4">
        <div className="col-md-6">
          <div className="input-group">
            <span className="input-group-text">
              <i className="fas fa-search"></i>
            </span>
            <input
              type="text"
              className="form-control"
              aria-label="Search products"
              placeholder="Search by name or description..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button 
                className="btn btn-outline-secondary"
                onClick={() => setSearchTerm('')}
                aria-label="Clear search"
              >
                <span aria-hidden="true">×</span>
              </button>
            )}
          </div>
        </div>
        <div className="col-md-3">
          <select aria-label="Filter by status" className="form-select" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All statuses</option>
            <option value="active">Visible</option>
            <option value="inactive">Hidden</option>
          </select>
        </div>
        <div className="col-md-3">
          <select aria-label="Filter by section" className="form-select" value={section} onChange={(e) => setSection(e.target.value)}>
            <option value="">Both sections</option>
            {Object.entries(SECTIONS).map(([key, { name }]) => <option key={key} value={key}>{name}</option>)}
          </select>
        </div>
        <div className="text-end">
          <small className="text-muted">
            Showing {products.length} of {meta?.total ?? 0} products
          </small>
        </div>
      </div>

      {/* Content Section */}
      {isLoading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-2 text-muted">Loading products...</p>
        </div>
      ) : error ? (
        <div role="alert" className="alert alert-danger">{error.message} <button className="btn btn-outline-primary" onClick={fetchProducts}>Try again</button></div>
      ) : products.length > 0 ? (
        <div>
          <p className="admin-table-hint" id="inventory-scroll">Scroll the table to see stock, pricing and actions.</p>
          <div className="table-responsive" role="region" aria-label="Product inventory" aria-describedby="inventory-scroll" tabIndex={0}>
          <table className="table table-bordered table-hover align-middle">
            <thead className="table-dark">
              <tr>
                <th scope="col">Code</th>
                <th scope="col">Product</th>
                <th scope="col">Category</th>
                <th scope="col">Pricing</th>
                <th scope="col">Final Price</th>
                <th scope="col">Stock</th>
                <th scope="col">Image</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td>
                    <strong className="text-primary">{product.product_code || "—"}</strong>
                  </td>
                  <td>
                    <div>
                      <strong>{product.name || "—"}</strong>
                      {product.description && (
                        <>
                          <br />
                          <small className="text-muted">
                            {product.description.length > 50 
                              ? `${product.description.substring(0, 50)}...` 
                              : product.description
                            }
                          </small>
                        </>
                      )}
                    </div>
                  </td>
                  <td>
                    <div>
                      <span className="badge bg-info mb-1">{product.category_name || "—"}</span>
                      <br />
                      <small>{SECTIONS[product.section].name}</small>
                      <br />
                      <small className="text-muted">{product.subcategory_name || "—"}</small>
                      {product.status !== "active" && <><br /><span className="badge bg-secondary">hidden</span></>}
                    </div>
                  </td>
                  <td>
                    <div>
                      <span className="fw-bold">
                        {formatPaise(product.list_price_paise)}
                      </span>
                      {product.discount_paise > 0 && (
                        <>
                          <br />
                          <small className="text-danger">
                            -{formatPaise(product.discount_paise)} ({discountPercent(product)}%)
                          </small>
                        </>
                      )}
                    </div>
                  </td>
                  <td>
                    <strong className="text-success fs-6">
                      {formatPaise(product.price_paise)}
                    </strong>
                  </td>
                  <td>{product.stock}{product.sizes.length > 0 && <><br /><small className="text-muted">{sizeText(product)}</small></>}</td>
                  <td>
                    <div
                      style={{
                        width: '80px',
                        height: '80px',
                        backgroundColor: '#f8f9fa',
                        border: '2px dashed #dee2e6',
                        borderRadius: '0.375rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: product.emoji ? '40px' : '12px',
                        color: '#6c757d',
                        overflow: 'hidden'
                      }}
                    >
                      <ProductImage product={product} fallback="No Image" className="w-100 h-100 object-fit-cover" />
                    </div>
                  </td>
                  <td>
                    <div className="btn-group-vertical" role="group">
                      <button
                        onClick={() => handleView(product)}
                        className="btn btn-sm btn-outline-info mb-1"
                        title="View Details"
                      >
                        <i className="fas fa-eye me-1"></i>View
                      </button>
                      <Link
                        to={`/admin/products/update/${product.id}`}
                        className="btn btn-sm btn-outline-primary mb-1"
                        title="Edit Product"
                      >
                        <i className="fas fa-edit me-1"></i>Edit
                      </Link>
                      <button
                        onClick={() => handleToggle(product)}
                        className={`btn btn-sm ${product.status === "active" ? "btn-outline-danger" : "btn-outline-success"}`}
                      >
                        {product.status === "active" ? "Hide" : "Show"}
                      </button>
                      <button onClick={() => handleDelete(product)} className="btn btn-sm btn-outline-danger">Delete</button>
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
            <i className="fas fa-search fa-4x text-muted"></i>
          </div>
          <h4 className="text-muted">
            {searchTerm ? 'No products found' : 'No products available'}
          </h4>
          <p className="text-muted">
            {searchTerm 
              ? `No products match "${searchTerm}". Try adjusting your search.`
              : 'Add your first product to get started.'
            }
          </p>
          {searchTerm && (
            <button 
              className="btn btn-outline-primary"
              onClick={() => setSearchTerm('')}
            >
              Clear Search
            </button>
          )}
        </div>
      )}

      {meta && <Pager meta={meta} onPage={(next) => setPaging({ query, page: next })} />}

      {/* Summary Cards */}
      {products.length > 0 && (
        <div className="row mt-4">
          <div className="col-md-3">
            <div className="card text-center border-primary">
              <div className="card-body">
                <h5 className="card-title text-primary">{search || status || section ? "Matching Products" : "Total Products"}</h5>
                <h3 className="text-primary">{meta.total}</h3>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card text-center border-success">
              <div className="card-body">
                <h5 className="card-title text-success">With Images (this page)</h5>
                <h3 className="text-success">
                  {products.filter(p => p.image_url).length}
                </h3>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card text-center border-warning">
              <div className="card-body">
                <h5 className="card-title text-warning">With Discounts (this page)</h5>
                <h3 className="text-warning">
                  {products.filter(p => p.discount_paise > 0).length}
                </h3>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card text-center border-info">
              <div className="card-body">
                <h5 className="card-title text-info">Categories (this page)</h5>
                <h3 className="text-info">
                  {new Set(products.map(p => p.category_name).filter(Boolean)).size}
                </h3>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
