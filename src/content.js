import { api } from './api.js';
import defaults from './content.json';

// The texts, links and pictures set in the admin panel. content.json is the starting version,
// and what the shop shows if the content cannot be loaded.
const KEPT = 'upod:content';
const LONGEST_WAIT_MS = 1500;

let pages = defaults;

const find = (source, page, type) => source[page]?.sections.find((section) => section.type === type);

// One fixed section, such as the footer.
export const part = (page, type) => ({ ...find(defaults, page, type), ...find(pages, page, type) });

// The sections of a page that visitors see, in order.
export const sectionsOf = (page) => (pages[page] ?? defaults[page]).sections.filter((section) => section.visible !== false);

function kept() {
  try {
    return JSON.parse(localStorage.getItem(KEPT));
  } catch {
    return null;
  }
}

async function published() {
  const { data } = await api('/content');
  try {
    localStorage.setItem(KEPT, JSON.stringify(data));
  } catch {
    // Storage is blocked: the next visit waits for the server again.
  }
  return data;
}

// The admin panel opened this window and hands over the unpublished version.
const draft = () => new Promise((resolve) => {
  window.addEventListener('message', ({ origin, source, data }) => {
    if (origin === window.location.origin && source === window.opener && data?.upod === 'preview') resolve(data.pages);
  });
  window.opener.postMessage({ upod: 'preview-ready' }, window.location.origin);
});

// Waits for the content before the first paint, so visitors never see old text change, but never for long.
export async function loadContent() {
  const preview = new URLSearchParams(window.location.search).has('preview') && window.opener;
  const late = new Promise((resolve) => { setTimeout(resolve, preview ? 10_000 : LONGEST_WAIT_MS); });
  pages = await Promise.race([preview ? draft() : published().catch(() => null), late]) ?? kept() ?? defaults;
  const { title, description } = part('settings', 'store');
  document.title = title;
  document.querySelector('meta[name="description"]').content = description;
}
