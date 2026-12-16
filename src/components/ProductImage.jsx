import { useState } from "react";
import { imageUrl } from "../api.js";

// The product photo, or its emoji when there is no photo or it fails to load.
export default function ProductImage({ product, className, fallback = "🛒" }) {
  const [brokenUrl, setBrokenUrl] = useState("");
  const url = imageUrl(product.image_url);
  if (!url || url === brokenUrl) return product.emoji || fallback;
  return (
    <img src={url} alt={product.name} loading="lazy" className={className} onError={() => setBrokenUrl(url)} />
  );
}
