import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";


const API_BASE = "http://localhost/upod/api"; // 👈 change if needed

const ProductList = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch all products
  const fetchProducts = async () => {
    try {
      const res = await axios.get(`${API_BASE}/product.php`);
      if (res.data.status === "success") {
        setProducts(res.data.data || []);
      } else {
        Swal.fire(
          "Error",
          res.data.message || "Failed to load products",
          "error"
        );
      }
    } catch (err) {
      console.error(err);
      Swal.fire("Error", "Error fetching products", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Handle delete
  const handleDelete = async (id) => {
    const confirm = await Swal.fire({
      title: "Are you sure?",
      text: "This will permanently delete the product!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    });

    if (!confirm.isConfirmed) return;

    try {
      const res = await axios.post(`${API_BASE}/product.php`, {
        act: "delete",
        id,
      });

      if (res.data.status === "success") {
        Swal.fire("Deleted!", "Product has been deleted.", "success");
        setProducts(products.filter((p) => p.id !== id));
      } else {
        Swal.fire(
          "Error",
          res.data.message || "Failed to delete product",
          "error"
        );
      }
    } catch (err) {
      console.error(err);
      Swal.fire("Error", "Error deleting product", "error");
    }
  };

  if (loading) {
    return <div className="container mt-5">Loading products...</div>;
  }

  return (
    <div className="container mt-5">
      <h2 className="mb-4">Product List</h2>

      <div className="mb-3">
        <Link to="/admin/products/create" className="btn btn-primary">
          ➕ Add New Product
        </Link>
      </div>

      {products.length === 0 ? (
        <p>No products found.</p>
      ) : (
        <div className="table-responsive">
          <table className="table table-bordered table-hover align-middle">
            <thead className="table-light">
              <tr>
                <th>ID</th>
                <th>Image</th>
                <th>Name</th>
                <th>Category</th>
                <th>Subcategory</th>
                <th>Price</th>
                <th>Discount</th>
                <th>Total</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td>{p.id}</td>
                  <td>
                    {p.image ? (
                      <img
                        src={`${API_BASE}/uploads/${p.image}`}
                        alt={p.name}
                        style={{
                          width: "60px",
                          height: "60px",
                          objectFit: "cover",
                        }}
                      />
                    ) : (
                      "No Image"
                    )}
                  </td>
                  <td>{p.product_name}</td>
                  <td>{p.category_name || "-"}</td>
                  <td>{p.subcategory_name || "-"}</td>
                  <td>₹{p.price}</td>
                  <td>₹{p.discount_amount}</td>
                  <td>₹{p.total_amount}</td>
                  <td>
                    <Link
                      to={`/admin/products/update/${p.id}`}
                      className="btn btn-sm btn-warning me-2"
                    >
                      ✏️ Edit
                    </Link>
                    <button
                      className="btn btn-sm btn-danger"
                      onClick={() => handleDelete(p.id)}
                    >
                      🗑️ Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ProductList;
