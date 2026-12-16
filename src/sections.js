// The two sides of the shop. Every shop address starts with one of these keys.
export const SECTIONS = {
  lifestyle: { name: 'Lifestyle', line: 'For your home, your kitchen and every day, with bags and accessories.' },
  casual: { name: 'Casual Wear', line: 'Oversized tees, shirts, denim and sneakers.' },
};

const LAST = 'upod:section';
const first = (pathname) => pathname.split('/')[1];

// The section an address belongs to, or undefined on shared pages such as Home and Track order.
export const sectionOf = (pathname) => (Object.hasOwn(SECTIONS, first(pathname)) ? first(pathname) : undefined);

export function rememberSection(section) {
  try {
    localStorage.setItem(LAST, section);
  } catch {
    // Storage is blocked: the address still keeps the section on a refresh.
  }
}

export function lastSection() {
  try {
    const saved = localStorage.getItem(LAST);
    return Object.hasOwn(SECTIONS, saved) ? saved : 'lifestyle';
  } catch {
    return 'lifestyle';
  }
}

// Track order belongs to neither side, so it keeps the look the customer came from.
export const themeOf = (pathname) => sectionOf(pathname) ?? (first(pathname) === 'track' ? lastSection() : 'lifestyle');

// Categories with something to sell in this section, with their count for it.
export const categoriesIn = (categories, section) => categories
  .map((category) => ({ ...category, product_count: category.section_counts[section] }))
  .filter((category) => category.product_count > 0);
