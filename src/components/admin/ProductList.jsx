import { Outlet, Link } from "react-router-dom";
import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";

const API_BASE = "http://localhost/upod/api";
const API_URL = "http://localhost/upod";

export default function ProductList() {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch products
  const fetchProducts = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`${API_BASE}/product.php`);
      const data = await response.json();
      console.log("API Response:", data); // Debug API response
      if (data.status === "success") {
        setProducts(data.data);
      } else {
        Swal.fire("Error", "Failed to load products", "error");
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

  // Delete product
  const handleDelete = async (id) => {
    Swal.fire({
      title: "Are you sure?",
      text: "This will delete the product permanently!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const response = await fetch(`${API_BASE}/product.php?id=${id}`, {
            method: "DELETE",
          });
          const data = await response.json();
          if (data.status === "success") {
            Swal.fire("Deleted!", "Product has been deleted.", "success");
            fetchProducts();
          } else {
            Swal.fire("Error", "Failed to delete product", "error");
          }
        } catch (error) {
          console.error("Delete Product Error:", error);
          Swal.fire("Error", "Something went wrong while deleting", "error");
        }
      }
    });
  };

  // View product details
  const handleView = (product) => {
    console.log("Viewing Product:", product); // Debug product object
    try {
      const imageHtml = product.product_image
        ? `<img 
             src="${getImageUrl(product.product_image)}" 
             alt="${product.product_name || "Product Image"}" 
             style="max-width: 200px; height: auto;"
           />`
        : "<p>No Image Available</p>";

      Swal.fire({
        title: product.product_name || "Product Details",
        html: `
          <div class="text-start">
            <p><strong>Code:</strong> ${product.product_code || "—"}</p>
            <p><strong>Name:</strong> ${product.product_name || "—"}</p>
            <p><strong>Description:</strong> ${product.description || "—"}</p>
            <p><strong>Category:</strong> ${product.category_name || "—"}</p>
            <p><strong>Subcategory:</strong> ${product.subcategory_name || "—"}</p>
            <p><strong>Price:</strong> ${
              product.total_amount
                ? `${parseFloat(product.total_amount).toFixed(2)} ${
                    product.currency || "—"
                  }`
                : "—"
            }</p>
            <p><strong>Discount:</strong> ${
              product.discount_amount
                ? `${parseFloat(product.discount_amount).toFixed(2)} (${
                    parseFloat(product.discount_percentage).toFixed(2) || 0
                  }%)`
                : "—"
            }</p>
            <p><strong>Final Price:</strong> ${
              product.total_amount && product.discount_amount
                ? `${(
                    parseFloat(product.total_amount) -
                    parseFloat(product.discount_amount)
                  ).toFixed(2)} ${product.currency || "—"}`
                : "—"
            }</p>
            <p><strong>Created At:</strong> ${
              product.created_at
                ? new Date(product.created_at).toLocaleString()
                : "—"
            }</p>
            <p><strong>Image:</strong></p>
            ${imageHtml}
          </div>
        `,
        showConfirmButton: true,
        confirmButtonText: "Close",
        width: "600px",
      });
    } catch (error) {
      console.error("Error in handleView:", error);
      Swal.fire("Error", "Failed to display product details", "error");
    }
  };

  // Validate and construct image URL
  const getImageUrl = (imagePath) => {
    if (!imagePath || typeof imagePath !== "string") {
      console.log("Invalid image path:", imagePath); // Debug invalid path
      return "";
    }
    if (imagePath.startsWith("http")) {
      return imagePath;
    }
    const url = `${API_URL}/${imagePath.replace(/^\/+/, "")}`;
    console.log("Constructed Image URL:", url); // Debug image URL
    return url;
  };

  return (
    <div className="container mt-4">
      <div className="mb-3">
        <Link to="/admin/products/create" className="btn btn-primary">
          ➕ Add New Product
        </Link>
      </div>
      <h2 className="mb-4">Product List</h2>
      {isLoading ? (
        <div className="text-center">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      ) : (
        <table className="table table-bordered table-hover align-middle text-center">
          <thead className="table-dark">
            <tr>
              <th>Code</th>
              <th>Name</th>
              <th>Category</th>
              <th>Subcategory</th>
              <th>Price</th>
              <th>Discount</th>
              <th>Final Price</th>
              <th>Image</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.length > 0 ? (
              products.map((product) => (
                <tr key={product.id}>
                  <td>{product.product_code || "—"}</td>
                  <td>{product.product_name || "—"}</td>
                  <td>{product.category_name || "—"}</td>
                  <td>{product.subcategory_name || "—"}</td>
                  <td>
                    {product.total_amount
                      ? `${parseFloat(product.total_amount).toFixed(2)} ${
                          product.currency || "—"
                        }`
                      : "—"}
                  </td>
                  <td>
                    {product.discount_amount
                      ? `${parseFloat(product.discount_amount).toFixed(2)} (${
                          parseFloat(product.discount_percentage).toFixed(2) || 0
                        }%)`
                      : "—"}
                  </td>
                  <td>
                    {product.total_amount && product.discount_amount
                      ? `${(
                          parseFloat(product.total_amount) -
                          parseFloat(product.discount_amount)
                        ).toFixed(2)} ${product.currency || "—"}`
                      : "—"}
                  </td>
                  <td>
                    {product.product_image ? (
                      <img
                        src={getImageUrl(product.product_image)}
                        alt={product.product_name || "Product Image"}
                        width="60"
                        height="60"
                        className="img-thumbnail"
                        loading="lazy"
                      />
                    ) : (
                      <span className="text-muted">No Image</span>
                    )}
                  </td>
                  <td>
                    <button
                      onClick={() => handleView(product)}
                      className="btn btn-sm btn-info me-2"
                      aria-label={`View details for ${product.product_name || "product"}`}
                    >
                      View
                    </button>
                    <Link
                      to={`/admin/update-product/${product.id}`}
                      className="btn btn-sm btn-primary me-2"
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => handleDelete(product.id)}
                      className="btn btn-sm btn-danger"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="10" className="text-center text-muted">
                  No products found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}