import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";

const API_BASE = "http://localhost/upod/api";
const API_URL = "http://localhost/upod";

const UpdateProduct = () => {
  const { id } = useParams(); // Get product ID from URL
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    product_id: id,
    product_name: "",
    product_code: "",
    category: "",
    subcategory: "",
    price: "",
    discount_amount: "",
    total_amount: "",
    discount_percentage: "",
    description: "",
    product_image: "",
  });
  const [file, setFile] = useState(null);
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const fileInputRef = useRef(null);

  // Fetch categories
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

  // Fetch product details
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setIsLoading(true);
        const response = await axios.get(`${API_BASE}/product.php?id=${id}`);
        if (response.data.status === "success" && response.data.data) {
          const product = response.data.data;
          setFormData({
            product_id: product.id || "",
            product_name: product.product_name || "",
            product_code: product.product_code || "",
            category: product.category_id || "",
            subcategory: product.subcategory_id || "",
            price: product.total_amount || "",
            discount_amount: product.discount_amount || "",
            total_amount: calculateTotalAmount(
              product.total_amount,
              product.discount_amount
            ),
            discount_percentage: product.discount_percentage || "",
            description: product.description || "",
            product_image: product.product_image || "",
          });
        } else {
          Swal.fire(
            "Error",
            response.data.message || "Product not found",
            "error"
          );
          navigate("/admin/products");
        }
      } catch (error) {
        console.error("Fetch Product Error:", error);
        Swal.fire("Error", "Failed to load product details", "error");
        navigate("/admin/products");
      } finally {
        setIsLoading(false);
      }
    };
    fetchProduct();
  }, [id, navigate]);

  // Fetch subcategories when category changes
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

  // Calculate total amount
  const calculateTotalAmount = (price, discount_amount) => {
    const priceNum = parseFloat(price) || 0;
    const discountNum = parseFloat(discount_amount) || 0;
    return (priceNum - discountNum).toFixed(2);
  };

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => {
      const updated = { ...prev, [name]: value };
      const priceNum = parseFloat(updated.price) || 0;
      const discAmtNum = parseFloat(updated.discount_amount) || 0;
      const discPercNum = parseFloat(updated.discount_percentage) || 0;

      if (name === "price") {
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
        if (updated.discount_amount === "") {
          updated.discount_percentage = "";
        } else {
          const amt = parseFloat(updated.discount_amount) || 0;
          const perc = priceNum > 0 ? (amt / priceNum) * 100 : 0;
          updated.discount_percentage = perc.toFixed(2);
        }
      } else if (name === "discount_percentage") {
        if (updated.discount_percentage === "") {
          updated.discount_amount = "";
        } else {
          const perc = parseFloat(updated.discount_percentage) || 0;
          const amt = (priceNum * perc) / 100;
          updated.discount_amount = amt.toFixed(2);
        }
      }

      const finalDiscount = parseFloat(updated.discount_amount) || 0;
      const total = priceNum - finalDiscount;
      updated.total_amount = total.toFixed(2);

      return updated;
    });
  };

  // Handle file input change
  const handleFileChange = (e) => {
    setFile(e.target.files[0] || null);
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    const submitData = new FormData();

    Object.keys(formData).forEach((key) => {
      if (key !== "product_image") {
        submitData.append(key, formData[key] ?? "");
      }
    });

    if (file) {
      submitData.append("product_image", file);
    }

    try {
      const response = await fetch(`${API_BASE}/product.php`, {
        method: "PUT",
        body: submitData,
      });

      const data = await response.json();

      if (data.status === "success") {
        Swal.fire({
          icon: "success",
          title: data.message || "Product updated successfully!",
          timer: 3000,
          showConfirmButton: false,
        }).then(() => {
          navigate("/admin/products");
        });
      } else {
        Swal.fire({
          icon: "error",
          title: data.message || "Failed to update product",
        });
      }
    } catch (error) {
      console.error("Update Product Error:", error);
      Swal.fire({
        icon: "error",
        title: "Something went wrong!",
      });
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

  if (isLoading) {
    return (
      <div className="container mt-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-2 text-muted">Loading product details...</p>
      </div>
    );
  }

  return (
    <div className="container mt-5">
      <div className="card shadow-sm">
        <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">
          <h4 className="mb-0">Update Product</h4>
          <button
            className="btn btn-outline-light btn-sm"
            onClick={() => navigate("/admin/products")}
          >
            <i className="fas fa-arrow-left me-1"></i> Back to Products
          </button>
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
              <input type="hidden" name="id" value={formData.product_id} />
            </div>

            {/* Product Code */}
            <div className="mb-3">
              <label className="form-label">Product Code</label>
              <input
                type="text"
                name="product_code"
                value={formData.product_code}
                onChange={handleChange}
                className="form-control"
                placeholder="Enter product code"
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

            {/* Current Product Image */}
            {formData.product_image && (
              <div className="mb-3">
                <label className="form-label">Current Image</label>
                <div>
                  <img
                    src={getImageUrl(formData.product_image)}
                    alt="Current Product"
                    className="img-thumbnail"
                    style={{ maxWidth: "200px", maxHeight: "200px" }}
                    onError={(e) => {
                      e.target.style.display = "none";
                      e.target.nextElementSibling.style.display = "block";
                    }}
                  />
                  <div
                    style={{
                      display: "none",
                      width: "200px",
                      height: "200px",
                      backgroundColor: "#f8f9fa",
                      border: "2px dashed #dee2e6",
                      borderRadius: "0.375rem",
                      textAlign: "center",
                      lineHeight: "196px",
                      fontSize: "14px",
                      color: "#6c757d",
                    }}
                  >
                    Failed to load
                  </div>
                </div>
              </div>
            )}

            {/* Product Image Upload */}
            <div className="mb-3">
              <label className="form-label">Update Product Image</label>
              <input
                type="file"
                name="product_image"
                onChange={handleFileChange}
                className="form-control"
                accept="image/*"
                ref={fileInputRef}
              />
            </div>

            <div className="d-grid gap-2 d-md-flex justify-content-md-end">
              <button
                type="button"
                className="btn btn-secondary me-md-2"
                onClick={() => navigate("/admin/products")}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Update Product
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default UpdateProduct;
