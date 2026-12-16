import { useState } from 'react';
import { imageUrl } from '../api.js';

export default function ProductImage({ product, className = '', fallback = '🛒', priority = false, decorative = false }) {
  const [brokenUrl, setBrokenUrl] = useState('');
  const url = imageUrl(product.image_url);
  if (!url || url === brokenUrl) return <span className="product-image-fallback" aria-hidden="true">{product.emoji || fallback}</span>;
  return (
    <img src={url} alt={decorative ? '' : product.name} loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined} decoding="async" className={className} onError={() => setBrokenUrl(url)} />
  );
}