import { useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Swal from "sweetalert2";

import { api, toPaise } from "../../api.js";
import { useApi } from "../../hooks.js";
import { SECTIONS } from "../../sections.js";
import ProductImage from "../ProductImage.jsx";

const MAX_IMAGE_BYTES = 700_000;
const MAX_IMAGE_SIDE = 1200;

// Phone photos are several megabytes, so shrink them here before uploading.
async function toJpeg(file) {
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error("That file is not an image this browser can read. Please use a JPEG, PNG or WebP.");
  });
  const scale = Math.min(1, MAX_IMAGE_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");
  context.fillStyle = "#fff"; // JPEG has no transparency
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  for (const quality of [0.85, 0.7, 0.5, 0.3]) {
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
    if (blob && blob.size <= MAX_IMAGE_BYTES) return blob;
  }
  throw new Error("That image is too large even after shrinking. Please choose another one.");
}

const rupees = (paise) => (paise / 100).toFixed(2);

const toFormData = (product) => ({
  name: product?.name ?? "",
  category_id: String(product?.category_id ?? ""),
  subcategory_id: String(product?.subcategory_id ?? ""),
  price: product ? rupees(product.list_price_paise) : "",
  discount_amount: product?.discount_paise ? rupees(product.discount_paise) : "",
  total_amount: product ? rupees(product.price_paise) : "",
  discount_percentage: product?.discount_paise
    ? ((product.discount_paise / product.list_price_paise) * 100).toFixed(2)
    : "",
  stock: String(product?.stock ?? 0),
  emoji: product?.emoji ?? "",
  section: product?.own_section ?? "",
  sizes: (product?.sizes ?? []).map(({ size, stock }) => ({ size, stock: String(stock) })),
  description: product?.description ?? "",
});

const cleanSizes = (sizes) => sizes.map(({ size, stock }) => ({ size: size.trim(), stock: Number(stock) }));

const ProductFields = ({ product }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState(() => toFormData(product));
  // The stock this form was opened with. The server refuses the edit if orders changed it since.
  const [knownStock, setKnownStock] = useState(product?.stock);
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const fileInputRef = useRef(null);

  const { data: categories = [], error: categoryError } = useApi("/admin/categories");
  const category = categories.find((cat) => String(cat.id) === formData.category_id);
  const subcategories = category?.subcategories ?? [];
  const setSizes = (update) => setFormData((prev) => ({ ...prev, sizes: update(prev.sizes) }));
  const changeSize = (index, change) => setSizes((sizes) => sizes.map((entry, i) => (i === index ? { ...entry, ...change } : entry)));
  const selectable = (entries, selected) =>
    entries.filter((entry) => entry.status !== "inactive" || String(entry.id) === selected);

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
      const updated = { ...prev, [name]: value };
      if (name === "category_id") updated.subcategory_id = "";
      const price = parseFloat(updated.price) || 0;
      const amount = parseFloat(updated.discount_amount);
      const percentage = parseFloat(updated.discount_percentage);

      if (name === "discount_percentage" || (name === "price" && !isNaN(percentage))) {
        updated.discount_amount = isNaN(percentage) ? "" : ((price * percentage) / 100).toFixed(2);
      } else if (name === "discount_amount" || name === "price") {
        updated.discount_percentage = isNaN(amount) ? "" : (price > 0 ? (amount / price) * 100 : 0).toFixed(2);
      }

      updated.total_amount = (price - (parseFloat(updated.discount_amount) || 0)).toFixed(2);
      return updated;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    const stock = Number(formData.stock);
    const sizes = cleanSizes(formData.sizes);
    const hadSizes = Boolean(product?.sizes.length);
    const sizesChanged = JSON.stringify(sizes) !== JSON.stringify(product?.sizes ?? []);
    const stockChanged = !sizes.length && (hadSizes || stock !== knownStock);
    let saved;
    try {
      const image = file && await toJpeg(file);
      const body = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        category_id: Number(formData.category_id),
        subcategory_id: Number(formData.subcategory_id) || null,
        list_price_paise: toPaise(formData.price),
        discount_paise: toPaise(formData.discount_amount),
        emoji: formData.emoji.trim() || null,
        section: formData.section || null,
        ...(!product && { stock: sizes.length ? 0 : stock, sizes }),
        ...(product && sizesChanged && { sizes }),
        ...(product && stockChanged && { stock }),
        ...(product && (sizesChanged || stockChanged) && { expected_stock: knownStock }),
      };
      ({ data: saved } = await api(product ? `/admin/products/${product.id}` : "/admin/products", {
        method: product ? "PATCH" : "POST",
        body,
      }));
      if (image) await api(`/admin/products/${saved.id}/image`, { method: "PUT", body: image });
      await Swal.fire({
        icon: "success",
        title: product ? "Product updated successfully!" : "Product created successfully!",
        timer: 3000,
        showConfirmButton: false,
      });
      if (product) {
        navigate("/admin/products");
        return;
      }
      setFormData(toFormData());
      setFile(null);
      fileInputRef.current.value = "";
    } catch (error) {
      if (saved) {
        await Swal.fire({ icon: "warning", title: "Product saved, but the image was not uploaded", text: error.message });
        navigate(product ? "/admin/products" : `/admin/products/update/${saved.id}`);
        return;
      }
      let text = [error.message, ...(error.fields ?? []).map((field) => field.message)].join(" ");
      if (error.code === "stock_changed") {
        const latest = await api(`/admin/products/${product.id}`).then(({ data }) => data, () => null);
        if (latest) {
          setKnownStock(latest.stock);
          const { stock: newStock, sizes: newSizes } = toFormData(latest);
          setFormData((prev) => ({ ...prev, stock: newStock, sizes: newSizes }));
          text = `The stock changed to ${latest.stock} while you were editing. Check the stock and sizes, then save again.`;
        }
      }
      Swal.fire({ icon: "error", title: product ? "Failed to update product" : "Failed to create product", text });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container mt-5">
      <div className="card shadow-sm">
        <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">
          <h2 className="mb-0">{product ? "Update Product" : "Create Product"}</h2>
          <button
            className="btn btn-outline-light btn-sm"
            onClick={() => navigate("/admin/products")}
          >
            <i className="fas fa-arrow-left me-1"></i> Back to Products
          </button>
        </div>
        <div className="card-body">
          {categoryError && <p role="alert" className="alert alert-danger">{categoryError.message}</p>}
          <form onSubmit={handleSubmit}>
            {product && (
              <p className="text-muted">Product code: <strong>{product.product_code}</strong> ({product.status})</p>
            )}

            {/* Product Name */}
            <div className="mb-3">
              <label htmlFor="admin-name" className="form-label">Product Name</label>
              <input
                id="admin-name"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="form-control"
                placeholder="Enter product name"
                required
              />
            </div>

            {/* Category */}
            <div className="mb-3">
              <label htmlFor="admin-category" className="form-label">Category</label>
              <select
                id="admin-category"
                name="category_id"
                value={formData.category_id}
                onChange={handleChange}
                className="form-select"
                required
              >
                <option value="">-- Select Category --</option>
                {selectable(categories, formData.category_id).map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Subcategory */}
            <div className="mb-3">
              <label htmlFor="admin-subcategory" className="form-label">Subcategory (optional)</label>
              <select
                id="admin-subcategory"
                name="subcategory_id"
                value={formData.subcategory_id}
                onChange={handleChange}
                className="form-select"
              >
                <option value="">-- No Subcategory --</option>
                {selectable(subcategories, formData.subcategory_id).map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Shop section */}
            <div className="mb-3">
              <label htmlFor="admin-section" className="form-label">Shop section</label>
              <select id="admin-section" name="section" value={formData.section} onChange={handleChange} className="form-select">
                <option value="">Same as its category{category ? ` (${SECTIONS[category.section].name})` : ""}</option>
                {Object.entries(SECTIONS).map(([key, { name }]) => <option key={key} value={key}>{name}</option>)}
              </select>
            </div>

            {/* Row for price/discount */}
            <div className="row">
              <div className="col-md-6 mb-3">
                <label htmlFor="admin-price" className="form-label">Price</label>
                <input
                  id="admin-price"
                  type="number"
                  step="0.01"
                  min="0"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  className="form-control"
                  placeholder="Enter price"
                  required
                />
              </div>
              <div className="col-md-6 mb-3">
                <label htmlFor="admin-discount" className="form-label">Discount Amount</label>
                <input
                  id="admin-discount"
                  type="number"
                  step="0.01"
                  min="0"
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
                <label htmlFor="admin-total" className="form-label">Total Amount</label>
                <input
                  id="admin-total"
                  type="number"
                  name="total_amount"
                  value={formData.total_amount}
                  className="form-control"
                  readOnly
                />
              </div>
              <div className="col-md-6 mb-3">
                <label htmlFor="admin-percentage" className="form-label">Discount Percentage (%)</label>
                <input
                  id="admin-percentage"
                  type="number"
                  step="0.01"
                  min="0"
                  max="100"
                  name="discount_percentage"
                  value={formData.discount_percentage}
                  onChange={handleChange}
                  className="form-control"
                  placeholder="Enter discount % (or fill amount)"
                />
              </div>
            </div>

            {/* Sizes */}
            <fieldset className="mb-3 size-editor">
              <legend className="form-label">Sizes and stock</legend>
              <p className="text-muted text-sm">Leave this empty if the product has no sizes. A size with 0 in stock shows as sold out.</p>
              {formData.sizes.map((entry, index) => (
                <div key={index} className="size-row">
                  <input type="text" className="form-control" aria-label={`Size ${index + 1}`} placeholder="Size, like M or 8" maxLength={20}
                    value={entry.size} onChange={(e) => changeSize(index, { size: e.target.value })} required />
                  <input type="number" className="form-control" aria-label={`Stock of size ${entry.size || index + 1}`} min="0" step="1"
                    value={entry.stock} onChange={(e) => changeSize(index, { stock: e.target.value })} required />
                  <button type="button" className="btn btn-outline-secondary" aria-label={`Remove size ${entry.size || index + 1}`}
                    onClick={() => setSizes((sizes) => sizes.filter((_, i) => i !== index))}>Remove</button>
                </div>
              ))}
              <div className="d-flex">
                <button type="button" className="btn btn-outline-primary" disabled={formData.sizes.length >= 20}
                  onClick={() => setSizes((sizes) => [...sizes, { size: "", stock: "0" }])}>Add a size</button>
                {!formData.sizes.length && <button type="button" className="btn btn-outline-primary"
                  onClick={() => setSizes(() => ["S", "M", "L", "XL"].map((size) => ({ size, stock: "0" })))}>Add S, M, L and XL</button>}
              </div>
            </fieldset>

            {/* Row for stock/emoji */}
            <div className="row">
              {!formData.sizes.length && <div className="col-md-4 mb-3">
                <label htmlFor="admin-stock" className="form-label">Stock</label>
                <input id="admin-stock" type="number" name="stock" min="0" step="1" aria-describedby="stock-hint"
                  value={formData.stock} onChange={handleChange} className="form-control" required />
                <p id="stock-hint" className="text-muted text-sm">Enter the total number of units available to order.</p>
              </div>}
              <div className="col-md-4 mb-3">
                <label htmlFor="admin-emoji" className="form-label">Emoji (shown without an image)</label>
                <input id="admin-emoji" type="text" name="emoji"
                  value={formData.emoji} onChange={handleChange} className="form-control" />
              </div>
            </div>

            {/* Description */}
            <div className="mb-3">
              <label htmlFor="admin-description" className="form-label">Description</label>
              <textarea
                id="admin-description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                className="form-control"
                rows="3"
                placeholder="Enter product description"
              />
            </div>

            {/* Product Image */}
            {product?.image_url && (
              <div className="mb-3">
                <p className="form-label">Current Image</p>
                <ProductImage product={product} className="img-thumbnail" fallback="Failed to load" />
              </div>
            )}
            <div className="mb-3">
              <label htmlFor="admin-image" className="form-label">{product ? "Update Product Image" : "Product Image"}</label>
              <input
                id="admin-image"
                type="file"
                onChange={(e) => setFile(e.target.files[0] || null)}
                className="form-control"
                accept="image/*"
                ref={fileInputRef}
              />
            </div>

            <div className={product ? "d-grid gap-2 d-md-flex justify-content-md-end" : "d-grid"}>
              {product && (
                <button
                  type="button"
                  className="btn btn-secondary me-md-2"
                  onClick={() => navigate("/admin/products")}
                >
                  Cancel
                </button>
              )}
              <button type="submit" className="btn btn-primary" disabled={busy}>
                {busy ? "Saving…" : product ? "Update Product" : "Save Product"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

// Creates a product, or edits the one in the URL.
export default function ProductForm() {
  const { id } = useParams();
  const { data, error, loading } = useApi(id ? `/admin/products/${encodeURIComponent(id)}` : null);

  if (loading) {
    return (
      <div className="container mt-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-2 text-muted">Loading product details...</p>
      </div>
    );
  }
  if (error) return <p role="alert" className="alert alert-danger">{error.message}</p>;
  return <ProductFields product={data} />;
}
