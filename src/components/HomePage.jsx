import { ArrowRight, PackageCheck } from 'lucide-react';
import { useApi } from '../hooks.js';
import { ContentLink, SectionLink } from './SectionTransition.jsx';
import Sections from './Sections.jsx';
import { StatePanel } from './ShopUI.jsx';

function Categories({ section }) {
  const { data, loading, error, reload } = useApi('/categories');
  const categories = (data ?? []).filter((category) => category.product_count).slice(0, 4);
  return (
    <section className="home-categories" aria-labelledby="home-categories-title">
      <div className="section-heading">
        <h2 id="home-categories-title">{section.heading}</h2>
        {section.button && <ContentLink className="ui-link" to={section.link}>{section.button} <ArrowRight size={17} aria-hidden="true" /></ContentLink>}
      </div>
      {loading && <StatePanel kind="loading" title="Loading categories…" />}
      {error && <StatePanel kind="error" title="Categories couldn’t load" action={reload} />}
      {categories.length > 0 && <div className="home-category-grid">
        {categories.map((category) => (
          <SectionLink key={category.id} section={category.section}
            to={'/' + category.section + '/products/' + category.slug} className="home-category">
            <div className="home-category-media">
              {category.image
                ? <img src={category.image} alt="" loading="lazy" decoding="async" />
                : <PackageCheck size={38} strokeWidth={1} aria-hidden="true" />}
            </div>
            <span>{category.name}<ArrowRight size={17} aria-hidden="true" /></span>
          </SectionLink>
        ))}
      </div>}
      {!loading && !error && !categories.length && <StatePanel title="No categories are available" to="/shop" label="Go to the shop" />}
    </section>
  );
}

export default function HomePage() {
  return <div className="shop-container store-home"><Sections page="store-home" own={{ categories: Categories }} /></div>;
}
