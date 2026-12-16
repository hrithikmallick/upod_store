import { useRef, useState } from 'react';
import { ArrowLeft, PackageCheck, ShoppingBag } from 'lucide-react';
import { Link, Navigate, useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { formatPaise } from '../api.js';
import { maxQuantity, stockOf } from '../cart.js';
import { useApi } from '../hooks.js';
import ProductImage from './ProductImage.jsx';
import { Quantity, StatePanel } from './ShopUI.jsx';

export default function ProductDetailsPage({ addToCart }) {
  const { section, category, productId } = useParams();
  const navigate = useNavigate();
  const collection = '/' + section + '/products/' + category;
  const { data: product, error, loading, reload } = useApi('/products/' + encodeURIComponent(productId));
  const { data: related = [] } = useApi(product ? '/products?section=' + product.section + '&category=' + encodeURIComponent(product.category_slug) + '&page_size=5' : null);
  const [selection, setSelection] = useState(null);
  const [sizeMissing, setSizeMissing] = useState(false);
  const sizePicker = useRef(null);
  const chosen = selection?.id === productId ? selection : {};
  const choose = (change) => setSelection({ ...chosen, id: productId, ...change });
  const sizes = product?.sizes ?? [];
  // With a single size there is nothing to choose.
  const size = sizes.length === 1 ? sizes[0].size : chosen.size ?? null;
  const inStock = (product?.stock ?? 0) > 0;
  const needsSize = sizes.length > 0 && !size;
  const available = !product ? 0 : maxQuantity(needsSize ? product : { stock: stockOf(product, size) });
  const quantity = Math.min(chosen.quantity ?? 1, available);
  const setQuantity = (amount) => choose({ quantity: amount });
  const otherProducts = related.filter((item) => item.id !== product?.id).slice(0, 4);

  function addItem(checkout) {
    if (!product || !quantity) return;
    if (needsSize) {
      setSizeMissing(true);
      sizePicker.current?.querySelector('input:enabled')?.focus();
      return;
    }
    if (!addToCart(product, size, quantity)) return;
    if (checkout) {
      navigate('/' + section + '/cart');
    } else {
      toast.success(product.name + ' added to cart');
    }
  }

  if (product && product.section !== section) {
    return <Navigate replace to={'/' + product.section + '/products/' + category + '/' + product.id} />;
  }

  return (
    <div className="shop-container page-spacing">
      <Link to={collection} className="ui-link breadcrumb"><ArrowLeft size={16} aria-hidden="true" /> Back to products</Link>
      {loading ? <StatePanel kind="loading" title="Loading product…" />
        : error && ![404, 422].includes(error.status) ? <StatePanel heading kind="error" title="Product couldn’t load" message={error.message} action={reload} />
          : !product ? <StatePanel heading title="Product not found" to={collection} label="Browse the collection" />
            : <>
              <div className="product-detail">
                <div className="detail-media"><ProductImage product={product} priority /></div>
                <div className="detail-content">
                  <p className="eyebrow">{product.category_name || 'The shop'}</p>
                  <h1>{product.name}</h1>
                  <div className="price-line detail-price">
                    <strong>{formatPaise(product.price_paise)}</strong>
                    {product.discount_paise > 0 && <del>{formatPaise(product.list_price_paise)}</del>}
                  </div>
                  <p className={inStock ? 'availability' : 'availability unavailable'}>{inStock ? 'In stock' : 'Out of stock'}</p>
                  {product.description && <p className="detail-description">{product.description}</p>}
                  {sizes.length > 0 && <fieldset className="size-picker" ref={sizePicker} aria-describedby={sizeMissing ? 'size-missing' : undefined}>
                    <legend>Size</legend>
                    <div>
                      {sizes.map((entry) => (
                        <label key={entry.size}>
                          <input type="radio" name="size" value={entry.size} checked={entry.size === size} disabled={!entry.stock}
                            onChange={() => { choose({ size: entry.size }); setSizeMissing(false); }} />
                          <span>{entry.size}{!entry.stock && <span className="sr-only"> (sold out)</span>}</span>
                        </label>
                      ))}
                    </div>
                    {sizeMissing && <p id="size-missing" className="field-error" role="alert">Choose a size first.</p>}
                  </fieldset>}
                  {available > 0 && <div className="detail-quantity">
                    <p>Quantity</p>
                    <Quantity value={quantity} max={available} decrease={() => setQuantity(quantity - 1)}
                      increase={() => setQuantity(quantity + 1)} />
                  </div>}
                  <div className="detail-actions">
                    <button className="ui-button ui-primary" type="button" disabled={!available} onClick={() => addItem(false)}>
                      <ShoppingBag size={18} aria-hidden="true" /> Add to Cart
                    </button>
                    <button className="ui-button ui-secondary" type="button" disabled={!available} onClick={() => addItem(true)}>Buy Now</button>
                  </div>
                  <p className="detail-policy"><PackageCheck size={19} aria-hidden="true" /> Cash on Delivery</p>
                </div>
              </div>
              {!!otherProducts.length && <section className="similar-products" aria-labelledby="similar-products-title">
                <h2 id="similar-products-title">Similar products</h2>
                <div className="related-grid">
                  {otherProducts.map((item) => (
                    <Link className="related-card" key={item.id} to={collection + '/' + item.id}>
                      <span className="product-media"><ProductImage product={item} decorative /></span>
                      <span className="related-info"><strong>{item.name}</strong><span>{formatPaise(item.price_paise)}</span></span>
                    </Link>
                  ))}
                </div>
              </section>}
            </>}
    </div>
  );
}
