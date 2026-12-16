// What the admin panel can edit: every page, its sections, and the fields of each section.
// The names match src/content.json, and the data-* attributes in the main website's HTML.

// The main website's address. A local shop opens the local copy, and the local copy uses the local shop.
export const LANDING_URL = ['localhost', '127.0.0.1'].includes(window.location.hostname)
  ? 'http://127.0.0.1:8789' : 'https://upodhoukon.com';

const field = (kind) => (label, options) => ({ kind, label, ...options });
const text = field('text');
const long = field('long');
const link = field('link');
const image = field('image');
const choice = (label, options) => ({ kind: 'choice', label, options });
const list = (label, entry, fields) => ({ kind: 'list', label, entry, fields });

const optional = { optional: true };
const COLOR_STARS = 'Put *stars* around words to color them.';
const BOLD_STARS = 'Put *stars* around words to make them bold.';
const heading = text('Heading');
const button = (label = 'Button') => ({ button: text(label), link: link(label + ' link') });
const optionalButton = { button: text('Button', optional), link: link('Button link', optional) };
const links = list('Links', 'Link', { label: text('Name'), link: link('Link') });
const photos = list('Pictures', 'Picture', { photo: image('Picture') });
const framed = { heading, text: long('Text'), photos };

// `many`: the section can be added more than once. `fixed` pages keep their sections, and only the fields change.
const shared = {
  photoText: {
    name: 'Picture and text', many: true,
    fields: {
      eyebrow: text('Small line above the heading', optional),
      heading: long('Heading', { hint: 'Press Enter for a new line. ' + COLOR_STARS }),
      text: long('Text', optional),
      ...optionalButton,
      secondButton: text('Second link', optional),
      secondLink: link('Second link address', optional),
      photo: image('Picture'),
      photoAlt: text('Picture description, for people who cannot see it', optional),
    },
  },
  services: {
    name: 'Service row', many: true,
    fields: {
      items: list('Services', 'Service', {
        icon: choice('Icon', { truck: 'Truck', package: 'Package', shield: 'Shield', star: 'Star' }),
        text: text('Text'),
      }),
    },
  },
};

export const PAGES = {
  'landing-home': {
    group: 'Main website', name: 'Home page', landing: true, path: '/',
    sections: {
      hero: { name: 'Opening picture', fields: { heading, ...button(), photos: { ...photos, label: 'Pictures. With more than one, they change every 4 seconds' } } },
      instagram: { name: 'Instagram', many: true, fields: { ...button(), photos: list('Pictures', 'Picture', { photo: image('Picture'), link: link('Opens') }) } },
      map: {
        name: 'Map', many: true,
        fields: {
          eyebrow: text('First line'), heading: text('Second line'), text: long('Text'), ...button(),
          photo: image('Picture'), photoAlt: text('Picture description', optional),
        },
      },
      cultures: {
        name: 'Cards that turn over', many: true,
        fields: {
          heading: text('Heading', { hint: COLOR_STARS }),
          text: long('Text', { hint: BOLD_STARS }),
          cards: list('Cards', 'Card', { heading: text('Front'), text: long('Back'), photo: image('Picture'), photoAlt: text('Picture description', optional) }),
        },
      },
      values: {
        name: 'Our value', many: true,
        fields: {
          eyebrow: text('Label'), headingAccent: text('Heading, red part'), heading: text('Heading, dark part'), text: long('Text'),
          steps: list('Steps', 'Step', { number: text('Number'), heading, text: long('Text') }),
        },
      },
      styles: {
        name: 'Style circle',
        fields: {
          heading: text('Middle, name'), text: text('Middle, line'),
          firstName: text('Left part'), firstHeading: text('Left part, heading'), firstText: text('Left part, line'),
          secondName: text('Right part'), secondHeading: text('Right part, heading'), secondText: text('Right part, line'),
        },
      },
      categories: { name: 'Shop links with pictures', many: true, fields: { cards: list('Cards', 'Card', { photo: image('Picture'), ...button() }) } },
      about: { name: 'About us', many: true, fields: { heading, text: long('Text'), photo: image('Picture') } },
      arrivals: {
        name: 'New arrivals', many: true,
        fields: { heading, ...button('Link'), items: list('Products', 'Product', { name: text('Name'), photo: image('Picture'), link: link('Opens') }) },
      },
      photosText: { name: 'Two pictures, then text', many: true, fields: framed },
      textPhotos: { name: 'Text, then two pictures', many: true, fields: framed },
      testimonials: { name: 'What customers say', many: true, fields: { heading, quotes: list('Quotes', 'Quote', { text: long('Quote'), name: text('Name') }) } },
      contact: { name: 'Contact form', hint: 'The phone, email and address are on the Contact details page.', fields: { heading, text: long('Text') } },
    },
  },
  'landing-about': {
    group: 'Main website', name: 'About page', landing: true, path: '/About.html',
    sections: {
      places: {
        name: 'Heritage places', many: true,
        fields: {
          heading, text: long('Text'),
          places: list('Places', 'Place', {
            name: text('Name'), craft: text('Craft'), text: long('Text on the card'), photo: image('Picture'),
            title: text('Window heading'),
            color: choice('Window color', { orange: 'Orange', green: 'Green', pink: 'Pink', yellow: 'Yellow' }),
            products: list('Famous products', 'Product', { name: text('Name') }),
            famous: long('Why famous?'), history: long('Historical significance'), impact: long('Cultural impact'),
          }),
        },
      },
      numbers: {
        name: 'Numbers', many: true,
        fields: { numbers: list('Numbers', 'Number', { number: text('Number', { digits: true }), label: text('Label') }) },
      },
    },
  },
  'landing-menu': {
    group: 'Main website', name: 'Menu and footer', landing: true, path: '/', fixed: true,
    sections: {
      menu: { name: 'Menu', fields: { logo: image('Logo'), links } },
      footer: {
        name: 'Footer', hint: 'The email address and phone number are on the Contact details page.',
        fields: {
          text: long('Text'),
          social: list('Social media', 'Account', {
            icon: choice('Icon', {
              facebook: 'Facebook', instagram: 'Instagram', twitter: 'Twitter', 'twitter-x': 'X', youtube: 'YouTube',
              pinterest: 'Pinterest', whatsapp: 'WhatsApp', linkedin: 'LinkedIn',
            }),
            link: link('Link', { ...optional, hint: 'Without a link the icon does nothing.' }),
          }),
          linksHeading: text('First list, heading'), links: { ...links, label: 'First list, links' },
          helpHeading: text('Second list, heading'), help: { ...links, label: 'Second list, links' },
          contactHeading: text('Contact, heading'),
          emailText: text('Line above the email address'), phoneText: text('Line above the phone number'),
          copyright: text('Last line', { hint: BOLD_STARS }),
        },
      },
    },
  },
  contact: {
    group: 'Main website', name: 'Contact details', landing: true, path: '/#contact-us', fixed: true,
    sections: {
      details: {
        name: 'Contact details',
        fields: {
          phone: text('Phone'), email: text('Email'), address: long('Address'),
          footerPhone: text('Phone in the footer'), footerEmail: text('Email in the footer'),
        },
      },
    },
  },
  'store-home': {
    group: 'Shop', name: 'Shop home page', path: '/',
    sections: {
      ...shared,
      categories: {
        name: 'Categories', hint: 'Shows the first four categories that have products. Their order and pictures are set under Categories.',
        fields: { heading, ...optionalButton },
      },
    },
  },
  'store-sides': {
    group: 'Shop', name: 'Lifestyle and Casual Wear', path: '/shop', fixed: true,
    sections: Object.fromEntries([['lifestyle', 'Lifestyle'], ['casual', 'Casual Wear']].map(([key, name]) => [key, {
      name, fields: { name: text('Name'), line: text('Line under the name'), photo: image('Picture on the page where visitors choose a shop') },
    }])),
  },
  'store-lifestyle': {
    group: 'Shop', name: 'Lifestyle page', path: '/lifestyle',
    sections: {
      intro: {
        name: 'Heading and pictures', hint: 'The name and the line are on the page “Lifestyle and Casual Wear”.',
        fields: { eyebrow: text('Small line above the heading', optional), ...optionalButton, photos },
      },
      categories: { name: 'Categories', hint: 'Lists the Lifestyle categories that have products. Change them under Categories.', fields: {} },
      ...shared,
    },
  },
  'store-casual': {
    group: 'Shop', name: 'Casual Wear page', path: '/casual',
    sections: {
      intro: {
        name: 'Opening picture', hint: 'The name and the line are on the page “Lifestyle and Casual Wear”.',
        fields: { ...optionalButton, photo: image('Picture') },
      },
      newest: { name: 'New products', hint: 'Shows the eight newest Casual Wear products.', fields: { heading } },
      categories: { name: 'Categories', hint: 'Lists the Casual Wear categories that have products. Change them under Categories.', fields: {} },
      ...shared,
    },
  },
  'store-menu': {
    group: 'Shop', name: 'Menu and footer', path: '/', fixed: true,
    sections: {
      header: { name: 'Menu', fields: { brand: text('Shop name'), track: text('Track order link'), cart: text('Cart link') } },
      footer: { name: 'Footer', fields: { links, note: text('Note', optional) } },
    },
  },
  'store-texts': {
    group: 'Shop', name: 'Cart, checkout and order tracking', path: '/track', fixed: true,
    sections: {
      cart: { name: 'Cart', fields: { heading, emptyHeading: text('Empty cart, heading'), emptyText: text('Empty cart, text') } },
      checkout: { name: 'Checkout', fields: { heading, text: text('Text'), payment: long('Payment note', { hint: BOLD_STARS }) } },
      confirmation: { name: 'Order received', fields: { heading, text: long('Text') } },
      track: {
        name: 'Track your order',
        fields: {
          heading, text: text('Text'), placed: text('Pending confirmation'), confirmed: text('Confirmed'), processing: text('Processing'),
          shipped: text('Shipped'), delivered: text('Delivered'), cancelled: text('Cancelled'),
        },
      },
    },
  },
  settings: {
    group: 'Both websites', name: 'Search and browser titles', path: '/', fixed: true,
    sections: Object.fromEntries([['store', 'Shop'], ['landing-home', 'Main website, home page'], ['landing-about', 'Main website, About page']].map(([key, name]) => [key, {
      name, fields: { title: text('Title in the browser tab and in search results'), description: long('Description in search results', optional) },
    }])),
  },
};

export const blank = (fields) => Object.fromEntries(Object.entries(fields).map(([key, { kind, options }]) => [
  key, kind === 'list' ? [] : kind === 'choice' ? Object.keys(options)[0] : '',
]));

// Every picture address in some content, however deep it is.
export function picturesIn(value) {
  if (typeof value === 'string') return /^(images|\/img|\/api\/media)\/.+/.test(value) ? [value] : [];
  return value && typeof value === 'object' ? Object.values(value).flatMap(picturesIn) : [];
}

// Where the admin panel can show a picture from. The main website's own pictures live at its address.
export const pictureUrl = (value) => (!value || value.startsWith('/') ? value : encodeURI('https://upodhoukon.com/' + value));

// Fields that still need something, as readable paths. They stop publishing, not saving a draft.
export function missing(fields, value, path) {
  return Object.entries(fields).flatMap(([key, { kind, label, entry, digits, optional: may, fields: inner }]) => {
    if (kind === 'list') return (value[key] ?? []).flatMap((item, index) => missing(inner, item, [...path, entry + ' ' + (index + 1)]));
    const content = value[key]?.trim();
    const here = [...path, label].join(', ');
    if (digits && content && !/^\d+$/.test(content)) return [here + ' (digits only)'];
    return may || content ? [] : [here];
  });
}
