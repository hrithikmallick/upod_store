import { ArrowRight, PackageCheck, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import { sectionsOf } from '../content.js';
import { ContentLink } from './SectionTransition.jsx';
import { Rich } from './ShopUI.jsx';

const ICONS = { truck: Truck, package: PackageCheck, shield: ShieldCheck, star: Sparkles };

// A picture beside a heading, a text and up to two links.
function PhotoText({ section, first }) {
  const { id, eyebrow, heading, text, button, link, secondButton, secondLink, photo, photoAlt } = section;
  const Title = first ? 'h1' : 'h2';
  return (
    <section className="store-hero" aria-labelledby={id + '-title'}>
      <div className="store-hero-content">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <Title id={id + '-title'}><Rich text={heading} /></Title>
        {text && <p className="page-intro">{text}</p>}
        {(button || secondButton) && <div className="hero-actions">
          {button && <ContentLink className="ui-button ui-primary" to={link}>{button} <ArrowRight size={19} aria-hidden="true" /></ContentLink>}
          {secondButton && <ContentLink className="ui-link" to={secondLink}>{secondButton} <ArrowRight size={17} aria-hidden="true" /></ContentLink>}
        </div>}
      </div>
      <div className="store-hero-media">
        {photo && <img src={photo} alt={photoAlt} fetchPriority={first ? 'high' : undefined} />}
      </div>
    </section>
  );
}

function Services({ section }) {
  return (
    <section className="store-services" aria-label="Delivery and payment">
      {section.items.map(({ icon, text }, index) => {
        const Icon = ICONS[icon] ?? PackageCheck;
        return <span key={index}><Icon size={21} aria-hidden="true" /> {text}</span>;
      })}
    </section>
  );
}

const SHARED = { photoText: PhotoText, services: Services };

// Draws a page's sections in the order set in the admin panel. `own` holds the sections only that page has.
export default function Sections({ page, own }) {
  return sectionsOf(page).map((section, index) => {
    const Section = own[section.type] ?? SHARED[section.type];
    if (!Section) return null;
    const drawn = <Section key={section.id} section={section} first={page === 'store-home' && index === 0} />;
    // The home page spaces its sections itself. On the others, a section from the home page needs its own margins.
    return page === 'store-home' || own[section.type] ? drawn : <div key={section.id} className="shop-container shared-section">{drawn}</div>;
  });
}
