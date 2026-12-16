import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function ImageCarousel({ images, label }) {
  const [current, setCurrent] = useState(0);
  return (
    <section className="collection-photo" aria-label={label}>
      <img src={images[current]} alt="" decoding="async" />
      {images.length > 1 && (
        <div className="photo-controls">
          <button className="icon-button" type="button" aria-label="Previous image"
            onClick={() => setCurrent((index) => (index + images.length - 1) % images.length)}>
            <ChevronLeft size={19} aria-hidden="true" />
          </button>
          <span aria-live="polite" aria-atomic="true">{current + 1} / {images.length}</span>
          <button className="icon-button" type="button" aria-label="Next image"
            onClick={() => setCurrent((index) => (index + 1) % images.length)}>
            <ChevronRight size={19} aria-hidden="true" />
          </button>
        </div>
      )}
    </section>
  );
}