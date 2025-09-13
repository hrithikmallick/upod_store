import { useState, useEffect, useRef } from "react";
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

  const [file, setFile] = useState(null);
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const fileInputRef = useRef(null); 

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

  // Fetch subcategories when category changes (left unchanged)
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
    } else {
      setSubcategories([]);
    }
  }, [formData.category]);

  /**
   * Robust change handler:
   * - Keeps values as strings (so user can type)
   * - Parses numbers for calculations
   * - If user edits discount_amount -> recalc percentage
   * - If user edits discount_percentage -> recalc amount
   * - If user edits price -> recalc depending on which discount field is present
   * - Always updates total_amount = price - discount_amount
   */
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => {
      // copy and set the raw value first (keeps user typing intact)
      const updated = { ...prev, [name]: value };

      // parse numbers for calculation (fallback to 0)
      const priceNum = parseFloat(updated.price) || 0;
      const discAmtNum = parseFloat(updated.discount_amount) || 0;
      const discPercNum = parseFloat(updated.discount_percentage) || 0;

      if (name === "price") {
        // Price changed: prefer percentage if provided, else amount if provided
        if (
          updated.discount_percentage !== "" &&
          !isNaN(parseFloat(updated.discount_percentage))
        ) {
          const newAmt =
            (priceNum * (parseFloat(updated.discount_percentage) || 0)) / 100;
          updated.discount_amount = newAmt.toFixed(2);
        } else if (
          updated.discount_amount !== "" &&
          !isNaN(parseFloat(updated.discount_amount))
        ) {
          const newPerc =
            priceNum > 0
              ? (parseFloat(updated.discount_amount) / priceNum) * 100
              : 0;
          updated.discount_percentage = newPerc.toFixed(2);
        }
      } else if (name === "discount_amount") {
        // If user cleared field, clear percentage too
        if (updated.discount_amount === "") {
          updated.discount_percentage = "";
        } else {
          const amt = parseFloat(updated.discount_amount) || 0;
          const perc = priceNum > 0 ? (amt / priceNum) * 100 : 0;
          updated.discount_percentage = perc.toFixed(2);
        }
      } else if (name === "discount_percentage") {
        // If user cleared field, clear amount too
        if (updated.discount_percentage === "") {
          updated.discount_amount = "";
        } else {
          const perc = parseFloat(updated.discount_percentage) || 0;
          const amt = (priceNum * perc) / 100;
          updated.discount_amount = amt.toFixed(2);
        }
      }

      // Always update total_amount = price - discount_amount
      const finalDiscount = parseFloat(updated.discount_amount) || 0;
      const total = priceNum - finalDiscount;
      // Show 2 decimals (string)
      updated.total_amount = total.toFixed(2);

      return updated;
    });
  };

  // File handler (unchanged)
  const handleFileChange = (e) => {
    setFile(e.target.files[0] || null);
  };

  // Submit (unchanged except small robustness)
  const handleSubmit = async (e) => {
    e.preventDefault();
    const submitData = new FormData();

    Object.keys(formData).forEach((key) => {
      submitData.append(key, formData[key] ?? "");
    });

    if (file) {
      submitData.append("product_image", file);
    }

    try {
      const res = await fetch(`${API_BASE}/product.php`, {
        method: "POST",
        body: submitData,
      });

      const data = await res.json();

      if (data.status === "success") {
        Swal.fire({
          icon: "success",
          title: data.message || "Product created successfully!",
          timer: 3000,
          showConfirmButton: false,
        }).then(() => {
          // Reset form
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
          setFile(null);
          setSubcategories([]);

          if (fileInputRef.current) {
            fileInputRef.current.value = "";
          }
        });
      } else {
        Swal.fire({
          icon: "error",
          title: data.message || "Failed to create product",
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
                  placeholder="Enter discount amount (or fill %)"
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
                  type="number"
                  step="0.01"
                  name="discount_percentage"
                  value={formData.discount_percentage}
                  onChange={handleChange}
                  className="form-control"
                  placeholder="Enter discount % (or fill amount)"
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

            {/* Product Image */}
            <div className="mb-3">
              <label className="form-label">Product Image</label>
              <input
                type="file"
                name="product_image"
                onChange={handleFileChange}
                className="form-control"
                accept="image/*"
                ref={fileInputRef}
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
