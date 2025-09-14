import { Outlet, Link } from "react-router-dom";
import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";

const API_BASE = "http://localhost/upod/api";
const API_URL = "http://localhost/upod";

export default function ProductList() {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  // Fetch products
  const fetchProducts = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`${API_BASE}/product.php`);
      const data = await response.json();
      console.log("API Response:", data);
      if (data.status === "success") {
        setProducts(data.data || []);
      } else {
        Swal.fire("Error", data.message || "Failed to load products", "error");
      }
    } catch (error) {
      console.error("Fetch Products Error:", error);
      Swal.fire("Error", "Something went wrong while fetching products", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Filter products based on search term
  const filteredProducts = products.filter(product =>
    product.product_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.product_code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.category_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.subcategory_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Delete product
  const handleDelete = async (id, productName) => {
    Swal.fire({
      title: "Are you sure?",
      text: `This will delete "${productName}" permanently!`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#dc3545",
      cancelButtonColor: "#6c757d"
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const response = await fetch(`${API_BASE}/product.php?id=${id}`, {
            method: "DELETE",
          });
          const data = await response.json();
          if (data.status === "success") {
            Swal.fire("Deleted!", `"${productName}" has been deleted.`, "success");
            fetchProducts();
          } else {
            Swal.fire("Error", data.message || "Failed to delete product", "error");
          }
        } catch (error) {
          console.error("Delete Product Error:", error);
          Swal.fire("Error", "Something went wrong while deleting", "error");
        }
      }
    });
  };

  // Calculate final price
  const calculateFinalPrice = (totalAmount, discountAmount) => {
    if (!totalAmount) return null;
    const total = parseFloat(totalAmount);
    const discount = parseFloat(discountAmount) || 0;
    return (total - discount).toFixed(2);
  };

  // View product details
  const handleView = (product) => {
    console.log("Viewing Product:", product);
    try {
      const finalPrice = calculateFinalPrice(product.total_amount, product.discount_amount);
      const imageHtml = product.product_image
        ? `<div class="text-center mb-3">
             <img 
               src="${getImageUrl(product.product_image)}" 
               alt="${product.product_name || "Product Image"}" 
               style="max-width: 100%; max-height: 300px; border-radius: 8px; border: 1px solid #dee2e6;"
             />
           </div>`
        : `<div class="text-center mb-3">
             <div style="width: 200px; height: 200px; background-color: #f8f9fa; border: 2px dashed #dee2e6; display: flex; align-items: center; justify-content: center; margin: 0 auto; border-radius: 8px;">
               <span class="text-muted">No Image Available</span>
             </div>
           </div>`;

      Swal.fire({
        title: product.product_name || "Product Details",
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
                    <p class="mb-2"><strong>Code:</strong> <span class="text-primary">${product.product_code || "—"}</span></p>
                    <p class="mb-2"><strong>Name:</strong> ${product.product_name || "—"}</p>
                    <p class="mb-0"><strong>Description:</strong> ${product.description || "No description available"}</p>
                  </div>
                </div>
              </div>
              
              <div class="col-md-6">
                <div class="card mb-3">
                  <div class="card-header bg-info text-white">
                    <h6 class="mb-0"><i class="fas fa-tags me-2"></i>Category</h6>
                  </div>
                  <div class="card-body">
                    <p class="mb-2"><strong>Category:</strong> ${product.category_name || "—"}</p>
                    <p class="mb-0"><strong>Subcategory:</strong> ${product.subcategory_name || "—"}</p>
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
                    <p class="mb-2"><strong>Original Price:</strong> ${
                      product.total_amount
                        ? `<span class="fw-bold">₹${parseFloat(product.total_amount).toFixed(2)}</span> ${product.currency || ""}`
                        : "—"
                    }</p>
                    <p class="mb-2"><strong>Discount:</strong> ${
                      product.discount_amount
                        ? `<span class="text-danger">₹${parseFloat(product.discount_amount).toFixed(2)} (${parseFloat(product.discount_percentage).toFixed(2) || 0}%)</span>`
                        : '<span class="text-muted">No discount</span>'
                    }</p>
                    <p class="mb-0"><strong>Final Price:</strong> ${
                      finalPrice
                        ? `<span class="fw-bold text-success fs-5">₹${finalPrice}</span> ${product.currency || ""}`
                        : "—"
                    }</p>
                  </div>
                </div>
              </div>
              
              <div class="col-md-6">
                <div class="card mb-3">
                  <div class="card-header bg-warning text-dark">
                    <h6 class="mb-0"><i class="fas fa-calendar me-2"></i>Details</h6>
                  </div>
                  <div class="card-body">
                    <p class="mb-0"><strong>Created At:</strong> ${
                      product.created_at
                        ? new Date(product.created_at).toLocaleString('en-IN', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })
                        : "—"
                    }</p>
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
    } catch (error) {
      console.error("Error in handleView:", error);
      Swal.fire("Error", "Failed to display product details", "error");
    }
  };

  // Validate and construct image URL
  const getImageUrl = (imagePath) => {
    if (!imagePath || typeof imagePath !== "string") {
      console.log("Invalid image path:", imagePath);
      return "";
    }
    if (imagePath.startsWith("http")) {
      return imagePath;
    }
    const url = `${API_URL}/${imagePath.replace(/^\/+/, "")}`;
    console.log("Constructed Image URL:", url);
    return url;
  };

  // Handle image error
  const handleImageError = (e) => {
    e.target.style.display = 'none';
    e.target.nextElementSibling.style.display = 'block';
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
              placeholder="Search by name, code, category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button 
                className="btn btn-outline-secondary"
                onClick={() => setSearchTerm('')}
              >
                <i className="fas fa-times"></i>
              </button>
            )}
          </div>
        </div>
        <div className="col-md-6 text-end">
          <small className="text-muted">
            Showing {filteredProducts.length} of {products.length} products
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
      ) : filteredProducts.length > 0 ? (
        <div className="table-responsive">
          <table className="table table-bordered table-hover align-middle">
            <thead className="table-dark">
              <tr>
                <th>Code</th>
                <th>Product</th>
                <th>Category</th>
                <th>Pricing</th>
                <th>Final Price</th>
                <th>Image</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((product) => {
                const finalPrice = calculateFinalPrice(product.total_amount, product.discount_amount);
                return (
                  <tr key={product.id}>
                    <td>
                      <strong className="text-primary">{product.product_code || "—"}</strong>
                    </td>
                    <td>
                      <div>
                        <strong>{product.product_name || "—"}</strong>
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
                        <small className="text-muted">{product.subcategory_name || "—"}</small>
                      </div>
                    </td>
                    <td>
                      <div>
                        <span className="fw-bold">
                          ₹{product.total_amount ? parseFloat(product.total_amount).toFixed(2) : "—"}
                        </span>
                        {product.discount_amount && (
                          <>
                            <br />
                            <small className="text-danger">
                              -₹{parseFloat(product.discount_amount).toFixed(2)} 
                              ({parseFloat(product.discount_percentage).toFixed(2) || 0}%)
                            </small>
                          </>
                        )}
                      </div>
                    </td>
                    <td>
                      <strong className="text-success fs-6">
                        ₹{finalPrice || "—"}
                      </strong>
                    </td>
                    <td>
                      <div style={{ width: '80px', height: '80px', position: 'relative' }}>
                        {product.product_image ? (
                          <>
                            <img
                              src={getImageUrl(product.product_image)}
                              alt={product.product_name || "Product Image"}
                              className="img-thumbnail"
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                              loading="lazy"
                              onError={handleImageError}
                            />
                            <div 
                              style={{ 
                                display: 'none', 
                                width: '100%', 
                                height: '100%',
                                backgroundColor: '#f8f9fa',
                                border: '2px dashed #dee2e6',
                                borderRadius: '0.375rem',
                                textAlign: 'center',
                                lineHeight: '76px',
                                fontSize: '12px',
                                color: '#6c757d'
                              }}
                            >
                              Failed to load
                            </div>
                          </>
                        ) : (
                          <div 
                            style={{ 
                              width: '100%', 
                              height: '100%',
                              backgroundColor: '#f8f9fa',
                              border: '2px dashed #dee2e6',
                              borderRadius: '0.375rem',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '12px',
                              color: '#6c757d'
                            }}
                          >
                            No Image
                          </div>
                        )}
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
                          onClick={() => handleDelete(product.id, product.product_name)}
                          className="btn btn-sm btn-outline-danger"
                          title="Delete Product"
                        >
                          <i className="fas fa-trash me-1"></i>Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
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

      {/* Summary Cards */}
      {products.length > 0 && (
        <div className="row mt-4">
          <div className="col-md-3">
            <div className="card text-center border-primary">
              <div className="card-body">
                <h5 className="card-title text-primary">Total Products</h5>
                <h3 className="text-primary">{products.length}</h3>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card text-center border-success">
              <div className="card-body">
                <h5 className="card-title text-success">With Images</h5>
                <h3 className="text-success">
                  {products.filter(p => p.product_image).length}
                </h3>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card text-center border-warning">
              <div className="card-body">
                <h5 className="card-title text-warning">With Discounts</h5>
                <h3 className="text-warning">
                  {products.filter(p => p.discount_amount && parseFloat(p.discount_amount) > 0).length}
                </h3>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card text-center border-info">
              <div className="card-body">
                <h5 className="card-title text-info">Categories</h5>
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