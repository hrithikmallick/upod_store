import { useState, useEffect } from "react";
import axios from "axios";
import Swal from "sweetalert2";

const API_BASE = "http://localhost/upod/api"; // 👈 change if needed

const ProductForm = () => {
  const [formData, setFormData] = useState({
    product_name: "",
    category: "",
    subcategory: "",
    price: "",
    discount_amount: "",
    total_amount: "",
    discount_percentage: "",
    description: "",
  });

  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);

  // ✅ Fetch categories
  useEffect(() => {
    axios
      .get(`${API_BASE}/category.php`)
      .then((res) => {
        if (res.data.status === "success") {
          setCategories(res.data.data);
        }
      })
      .catch((err) => console.error("Category fetch error:", err));
  }, []);

  // ✅ Fetch subcategories
  useEffect(() => {
    if (formData.category) {
      axios
        .get(`${API_BASE}/category.php?id=${formData.category}`)
        .then((res) => {
          if (res.data.status === "success") {
            setSubcategories(res.data.data);
          } else {
            setSubcategories([]);
          }
        })
        .catch((err) => console.error("Subcategory fetch error:", err));
    }
  }, [formData.category]);

  // ✅ Handle changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => {
      const updated = { ...prev, [name]: value };

      // Auto calculate totals
      const price = parseFloat(updated.price) || 0;
      const discount = parseFloat(updated.discount_amount) || 0;
      const total = price - discount;
      const discountPercentage = price > 0 ? (discount / price) * 100 : 0;

      updated.total_amount = total.toFixed(2);
      updated.discount_percentage = discountPercentage.toFixed(2);

      return updated;
    });
  };

  // ✅ Handle submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const payload = {
        ...formData,
        price: parseFloat(formData.price),
        discount_amount: parseFloat(formData.discount_amount),
        total_amount: parseFloat(formData.total_amount),
        discount_percentage: parseFloat(formData.discount_percentage),
      };

      const res = await axios.post(`${API_BASE}/product.php`, payload, {
        headers: { "Content-Type": "application/json" },
      });

      if (res.data.status === "success") {
        Swal.fire({
          icon: "success",
          title: res.data.message || "Product created successfully!",
          timer: 3000,
          showConfirmButton: false,
        }).then(() => {
          setFormData({
            product_name: "",
            category: "",
            subcategory: "",
            price: "",
            discount_amount: "",
            total_amount: "",
            discount_percentage: "",
            description: "",
          });
          setSubcategories([]);
        });
      } else {
        Swal.fire({
          icon: "error",
          title: res.data.message || "Failed to create product",
        });
      }
    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: "error",
        title: "Something went wrong!",
      });
    }
  };

  return (
    <div className="container mt-5">
      <div className="card shadow-sm">
        <div className="card-header bg-primary text-white">
          <h4 className="mb-0">Create Product</h4>
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            {/* Product Name */}
            <div className="mb-3">
              <label className="form-label">Product Name</label>
              <input
                type="text"
                name="product_name"
                value={formData.product_name}
                onChange={handleChange}
                className="form-control"
                placeholder="Enter product name"
                required
              />
            </div>

            {/* Category */}
            <div className="mb-3">
              <label className="form-label">Category</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="form-select"
                required
              >
                <option value="">-- Select Category --</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Subcategory */}
            <div className="mb-3">
              <label className="form-label">Subcategory</label>
              <select
                name="subcategory"
                value={formData.subcategory}
                onChange={handleChange}
                className="form-select"
                required
              >
                <option value="">-- Select Subcategory --</option>
                {subcategories.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Row for price/discount */}
            <div className="row">
              <div className="col-md-6 mb-3">
                <label className="form-label">Price</label>
                <input
                  type="number"
                  step="0.01"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  className="form-control"
                  placeholder="Enter price"
                  required
                />
              </div>
              <div className="col-md-6 mb-3">
                <label className="form-label">Discount Amount</label>
                <input
                  type="number"
                  step="0.01"
                  name="discount_amount"
                  value={formData.discount_amount}
                  onChange={handleChange}
                  className="form-control"
                  placeholder="Enter discount"
                />
              </div>
            </div>

            {/* Row for total/percentage */}
            <div className="row">
              <div className="col-md-6 mb-3">
                <label className="form-label">Total Amount</label>
                <input
                  type="number"
                  name="total_amount"
                  value={formData.total_amount}
                  className="form-control"
                  readOnly
                />
              </div>
              <div className="col-md-6 mb-3">
                <label className="form-label">Discount Percentage (%)</label>
                <input
                  type="text"
                  name="discount_percentage"
                  value={formData.discount_percentage}
                  className="form-control"
                  readOnly
                />
              </div>
            </div>

            {/* Description */}
            <div className="mb-3">
              <label className="form-label">Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                className="form-control"
                rows="3"
                placeholder="Enter product description"
              />
            </div>

            <div className="d-grid">
              <button type="submit" className="btn btn-primary">
                Save Product
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProductForm;
