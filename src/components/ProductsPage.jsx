import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Heart, Search, SlidersHorizontal, X } from 'lucide-react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { api, formatPaise } from '../api.js';
import { useApi, useDebounced } from '../hooks.js';
import { SECTIONS, categoriesIn } from '../sections.js';
import ProductImage from './ProductImage.jsx';
import { PageHeading, StatePanel } from './ShopUI.jsx';

const WISHLIST = 'upod:wishlist';
const MAX_SAVED = 50; // the most products the API returns by id

function loadWishlist() {
  try {
    return JSON.parse(localStorage.getItem(WISHLIST)).filter(Number.isInteger);
  } catch {
    return [];
  }
}

// Loads the listing for a category and search, one page at a time.
function useProductList(query) {
  const [list, setList] = useState({ query: null });
  const [request, setRequest] = useState({ query, page: 1, attempt: 0 });
  // After a new query, start at page 1 again
  const page = list.query === query && request.query === query ? request.page : 1;

  useEffect(() => {
    let live = true;
    api(`/products?${query}&page=${page}`).then(
      ({ data, meta }) => live && setList((previous) => {
        const loaded = page > 1 && previous.query === query ? previous.products : [];
        const loadedIds = new Set(loaded.map((product) => product.id));
        return { query, page, total: meta.total, products: [...loaded, ...data.filter((product) => !loadedIds.has(product.id))] };
      }),
      (error) => live && setList((previous) => ({ ...(previous.query === query && previous), query, error })),
    );
    return () => { live = false; };
  }, [query, page, request.attempt]);

  const { products = [], total = 0, page: loadedPage = 0, error } = list.query === query ? list : {};
  const load = (nextPage) => {
    setList((previous) => ({ ...previous, error: undefined }));
    setRequest((previous) => ({ query, page: nextPage, attempt: previous.attempt + 1 }));
  };
  return {
    products, total, error,
    loading: loadedPage < page && !error,
    retry: () => load(page),
    loadMore: () => load(loadedPage + 1),
  };
}

export default function ProductsPage() {
  const { section, category } = useParams();
  const navigate = useNavigate();
  const [wishlist, setWishlist] = useState(loadWishlist);
  const [savedOnly, setSavedOnly] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [selectedSizes, setSelectedSizes] = useState([]);
  const [priceLimit, setPriceLimit] = useState(null);
  const search = useDebounced(searchText.trim());
  const { products, total, loading, error, retry, loadMore } = useProductList(
    String(new URLSearchParams({ section, ...(category !== 'all' && { category }), ...(search && { q: search }), ...(savedOnly && { ids: wishlist.join(',') || '0' }) })),
  );
  const { data: allCategories = [] } = useApi('/categories');
  const categories = categoriesIn(allCategories, section);
  const categoryTitle = category === 'all' ? 'All products'
    : allCategories.flatMap((entry) => [entry, ...entry.subcategories]).find((entry) => entry.slug === category)?.name || 'Products';
  const sizeNames = [...new Set(products.flatMap((product) => product.sizes.map((entry) => entry.size)))];
  const maxPrice = products.reduce((max, product) => Math.max(max, Math.ceil(product.price_paise / 10000) * 100), 5000);
  const limit = priceLimit ?? maxPrice;
  const filtered = products.filter((product) => product.price_paise <= limit * 100
    && (!selectedSizes.length || product.sizes.some((entry) => entry.stock > 0 && selectedSizes.includes(entry.size))));
  const filterCount = selectedSizes.length + Number(priceLimit !== null) + Number(savedOnly);
  const clearFilters = () => { setSelectedSizes([]); setPriceLimit(null); setSavedOnly(false); };

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST, JSON.stringify(wishlist));
    } catch {
      // Storage is blocked: saved products last until the page closes.
    }
  }, [wishlist]);

  // An old link, or a category the shop has since moved to the other side.
  const listed = allCategories.find((entry) => entry.slug === category);
  const other = section === 'casual' ? 'lifestyle' : 'casual';
  if (listed && !listed.section_counts[section] && listed.section_counts[other]) {
    return <Navigate replace to={'/' + other + '/products/' + category} />;
  }

  const filters = (
    <>
      <label className="saved-filter">
        <input type="checkbox" checked={savedOnly} onChange={(event) => setSavedOnly(event.target.checked)} />
        Saved products ({wishlist.length})
      </label>
      {sizeNames.length > 0 && <fieldset className="size-filter">
        <legend>Size</legend>
        <div className="size-options">
          {sizeNames.map((size) => (
            <label key={size}>
              <input type="checkbox" checked={selectedSizes.includes(size)}
                onChange={() => setSelectedSizes((previous) => previous.includes(size) ? previous.filter((entry) => entry !== size) : [...previous, size])} />
              <span>{size}</span>
            </label>
          ))}
        </div>
      </fieldset>}
      <label className="range-filter">
        <span>Maximum price</span>
        <input type="range" min="0" max={maxPrice} step="100" value={limit}
          onChange={(event) => setPriceLimit(Number(event.target.value))} />
      </label>
      <p className="range-value"><span>₹0</span><span>{formatPaise(limit * 100)}</span></p>
      {filterCount > 0 && <button className="ui-button ui-secondary" type="button" onClick={clearFilters}>Clear filters</button>}
    </>
  );

  return (
    <div className="shop-container page-spacing">
      <Link to={'/' + section} className="ui-link breadcrumb"><ArrowLeft size={16} aria-hidden="true" />{SECTIONS[section].name}</Link>
      <PageHeading title={categoryTitle} />
      <div className="catalog-toolbar">
        <div className="catalog-search">
          <label htmlFor="catalog-search">Search products</label>
          <div className="search-field">
            <Search size={19} aria-hidden="true" />
            <input id="catalog-search" type="search" placeholder="Search this collection" value={searchText}
              onChange={(event) => setSearchText(event.target.value)} />
            {searchText && <button className="icon-button" type="button" aria-label="Clear search"
              onClick={() => { setSearchText(''); document.getElementById('catalog-search')?.focus(); }}><X size={17} aria-hidden="true" /></button>}
          </div>
        </div>
        <label className="catalog-select">
          <span>Category</span>
          <select value={category} onChange={(event) => navigate('/' + section + '/products/' + event.target.value)}>
            <option value="all">All products</option>
            {categories.map((entry) => (
              <optgroup key={entry.slug} label={entry.name}>
                <option value={entry.slug}>{entry.name}</option>
                {entry.subcategories.map((sub) => <option key={sub.slug} value={sub.slug}>{sub.name}</option>)}
              </optgroup>
            ))}
            {!categories.some((entry) => entry.slug === category || entry.subcategories.some((sub) => sub.slug === category)) && category !== 'all'
              && <option value={category}>{categoryTitle}</option>}
          </select>
        </label>
      </div>
      <details className="mobile-filters">
        <summary><SlidersHorizontal size={18} aria-hidden="true" /> Filters{filterCount ? ' (' + filterCount + ')' : ''}</summary>
        <div className="filter-controls">{filters}</div>
      </details>
      <div className="catalog-layout">
        <aside className="desktop-filters filter-controls" aria-label="Product filters">
          <h2>Filters{filterCount ? ' (' + filterCount + ')' : ''}</h2>
          {filters}
        </aside>
        <section className="catalog-results" aria-label="Product results" aria-busy={loading}>
          <p className="results-count" role="status">Showing {filtered.length} of {total} results</p>
          {error && <StatePanel kind="error" title="Products couldn’t load" message={error.message} label="Try again" action={retry} />}
          {!loading && !error && !filtered.length && (
            <StatePanel title="No products found"
              message={products.length ? 'No loaded products match these filters.' : search ? 'Try another search or browse the full collection.' : 'This category has no products available.'}
              action={filterCount ? clearFilters : search ? () => setSearchText('') : undefined}
              label={filterCount ? 'Clear filters' : 'Clear search'} />
          )}
          <div className="product-grid">
            {filtered.map((product) => {
              const saved = wishlist.includes(product.id);
              const destination = '/' + section + '/products/' + category + '/' + product.id;
              const toggle = () => setWishlist((previous) => saved ? previous.filter((id) => id !== product.id) : [...previous, product.id].slice(-MAX_SAVED));
              return (
                <article className="product-card" key={product.id}>
                  <div className="product-media">
                    <ProductImage product={product} />
                    {product.discount_paise > 0 && product.list_price_paise > 0 &&
                      <span className="sale-label">{Math.round(product.discount_paise / product.list_price_paise * 100)}% off</span>}
                    {!product.stock && <span className="sale-label sold-out">Sold out</span>}
                    <button type="button" className="icon-button wishlist-button" aria-pressed={saved}
                      aria-label={'Wishlist: ' + product.name} onClick={toggle}>
                      <Heart size={19} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
                    </button>
                  </div>
                  <div className="product-card-content">
                    <h2><Link to={destination}>{product.name}</Link></h2>
                    <div className="price-line"><strong>{formatPaise(product.price_paise)}</strong>
                      {product.discount_paise > 0 && <del>{formatPaise(product.list_price_paise)}</del>}</div>
                    {product.description && <p>{product.description}</p>}
                    <button type="button" className="ui-link product-action" onClick={() => navigate(destination)}>
                      Details <span className="sr-only"> for {product.name}</span><ArrowRight size={17} aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
          {loading && <StatePanel kind="loading" title="Loading products…" />}
          {!loading && !error && products.length < total && <div className="load-products">
            <button className="ui-button ui-secondary" onClick={loadMore}>Load more</button>
          </div>}
        </section>
      </div>
    </div>
  );
}
