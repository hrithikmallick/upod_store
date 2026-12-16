import { ArrowRight } from 'lucide-react';
import { SECTIONS } from '../sections.js';
import { SectionLink } from './SectionTransition.jsx';
import pottery from '../assets/img/hero.jpg';
import clothing from '../assets/img/lifestyle1.webp';

const photos = { lifestyle: pottery, casual: clothing };

// The way in from the main website: pick a side of the shop.
export default function ShopPage() {
  return (
    <div className="gateway">
      <h1 className="sr-only">Choose where to shop</h1>
      {Object.entries(SECTIONS).map(([key, { name, line }]) => (
        <SectionLink key={key} section={key} className={'gateway-side gateway-' + key}>
          <img src={photos[key]} alt="" fetchPriority="high" />
          <span className="gateway-text">
            <strong>{name}</strong>
            <span>{line}</span>
            <span className="gateway-enter">Enter <ArrowRight size={20} aria-hidden="true" /></span>
          </span>
        </SectionLink>
      ))}
    </div>
  );
}
