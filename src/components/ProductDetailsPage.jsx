import { useState } from 'react';
import { ArrowLeft, PackageCheck, ShoppingBag } from 'lucide-react';
import { Link, useParams, useNavigate, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import { formatPaise } from '../api.js';
import { maxQuantity } from '../cart.js';
import { useApi } from '../hooks.js';
import ProductImage from './ProductImage.jsx';
import { Quantity, StatePanel } from './ShopUI.jsx';

export default function ProductDetailsPage({ addToCart }) {
  const { category, productId } = useParams();
  const navigate = useNavigate();
  const isLifestyle = useLocation().pathname.startsWith('/lifestyle/');
  const prefix = isLifestyle ? 'lifestyle' : 'categories';
  const collection = '/' + prefix + '/products/' + category;
  const { data: product, error, loading, reload } = useApi('/products/' + encodeURIComponent(productId));
  const { data: related = [] } = useApi(product ? '/products?category=' + encodeURIComponent(product.category_slug) + '&page_size=5' : null);
  const [selection, setSelection] = useState(null);
  const available = product ? maxQuantity(product) : 0;
  const quantity = Math.min(selection?.id === productId ? selection.quantity : 1, available);
  const setQuantity = (amount) => setSelection({ id: productId, quantity: amount });
  const otherProducts = related.filter((item) => item.id !== product?.id).slice(0, 4);

  function addItem(checkout) {
    if (!product || !quantity || !addToCart(product, quantity)) return;
    if (checkout) {
      navigate('/' + (isLifestyle ? 'lifestyle' : 'cart') + '/cart');
    } else {
      toast.success(product.name + ' added to cart');
    }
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
                  <p className={available ? 'availability' : 'availability unavailable'}>{available ? 'In stock' : 'Out of stock'}</p>
                  {product.description && <p className="detail-description">{product.description}</p>}
                  {product.size && <p><strong>Size</strong> {product.size}</p>}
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
