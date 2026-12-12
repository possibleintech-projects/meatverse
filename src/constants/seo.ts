import { ASSETS } from '@/constants/assets';
import { ROUTES } from '@/constants/routes';
import { CONTACT, SITE } from '@/constants/site';
import { STORY_PROLOGUE } from '@/constants/story';
import type { PageMetadataInput } from '@/types/seo';

const DEFAULT_SITE_URL = 'https://meatverse.in';
/** Canonical origin without a trailing slash. Override with NEXT_PUBLIC_SITE_URL at build time. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL).replace(/\/+$/, '');

/** Google Analytics 4 measurement ID, loaded directly with gtag.js. Override with NEXT_PUBLIC_GA_ID. */
export const GA4_ID = process.env.NEXT_PUBLIC_GA_ID || 'G-MHY0DNCDL6';

export const SEO_LOCALE = 'en_IN';
export const SEO_LANGUAGE = 'en-IN';
export const SEO_CURRENCY = 'INR';
export const SEO_PRICE_RANGE = '\u20B9';

/** Mirrors the --color-background design token, because browser chrome cannot read CSS variables. */
export const THEME_COLOR = '#000000';

/** Share image for pages that do not set their own. */
export const SEO_IMAGE = ASSETS.hero.scene;

export const CITY = 'Dindigul';
export const REGION = 'Tamil Nadu';
export const COUNTRY_CODE = 'IN';

export const SEO_KEYWORDS = [
  'fried chicken in Dindigul',
  'chicken wings in Dindigul',
  'popcorn chicken Dindigul',
  'zinger burger Dindigul',
  'shawaya Dindigul',
  'halal fast food Dindigul',
  'fried chicken Tamil Nadu',
  'chicken franchise Tamil Nadu',
  'Meatverse Dindigul',
  'Meatverse franchise Dindigul',
] as const;

export const SERVES_CUISINE = [
  'Fried Chicken',
  'Chicken Wings',
  'Burgers',
  'Shawaya',
  'Fast Food',
  'Halal',
] as const;

export const ADDRESS = {
  street: 'Sona Tower, 88, Palani Rd, New Agraharam, Begambur',
  postalCode: '624001',
} as const;

/** Taken from the Google Maps embed for the store. */
export const GEO = { latitude: 10.366855, longitude: 77.976353 } as const;

export const OPENING_HOURS = {
  days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
  opens: '17:00',
  closes: '22:30',
} as const;

/** Search phrase per menu category. The visible category name stays the brand name. */
export const CATEGORY_KEYWORD: Readonly<Record<string, string>> = {
  'wing-storm': 'Crispy Chicken Wings',
  'pop-blast': 'Popcorn Chicken',
  'comet-lollipop': 'Chicken Lollipop',
  zinger: 'Zinger Burgers',
  'fried-chicken': 'Fried Chicken',
  tendernauts: 'Chicken Tenders',
  nashville: 'Nashville Burgers',
  shawaya: 'Shawaya Chicken',
  'infused-shawaya': 'Infused Shawaya',
};

export const HOME_H1 = `${SITE.name}: fried chicken, wings and zinger burgers in ${CITY}`;

const LOCATION_LINE = `Palani Road, ${CITY}`;
const HOURS_LINE = 'Open daily 5 PM to 10:30 PM';

export const PAGE_SEO = {
  home: {
    title: `${SITE.name} | Fried Chicken, Wings & Zinger Burgers in ${CITY}`,
    description: `Halal fried chicken, crispy wings, popcorn chicken, zinger burgers and shawaya in ${CITY}. ${HOURS_LINE} on ${LOCATION_LINE}.`,
    path: ROUTES.home,
  },
  menu: {
    title: `Menu | Fried Chicken, Wings, Burgers & Shawaya in ${CITY}`,
    description: `The full ${SITE.name} menu with prices: wings, popcorn chicken, chicken lollipop, zinger and Nashville burgers, fried chicken, tenders and shawaya in ${CITY}.`,
    path: ROUTES.menu,
  },
  order: {
    title: `Order & Pay Online in ${CITY} | ${SITE.name}`,
    description: `Order fried chicken, zinger burgers and shawaya from ${SITE.name} ${CITY}. Pay with PhonePe and collect with your token.`,
    path: ROUTES.order,
  },
  checkout: {
    title: `Checkout | ${SITE.name}`,
    description: `Confirm your ${SITE.name} order and pay with PhonePe.`,
    path: ROUTES.checkout,
    noIndex: true,
  },
  orderStatus: {
    title: `Your token | ${SITE.name}`,
    description: `Track your ${SITE.name} order token.`,
    path: ROUTES.order,
    noIndex: true,
  },
  display: {
    title: `Token board | ${SITE.name}`,
    description: `Live preparing and ready tokens at ${SITE.name}.`,
    path: ROUTES.display,
    noIndex: true,
  },
  combos: {
    title: `Chicken Combos & Party Packs in ${CITY} | ${SITE.name}`,
    description: `Share-ready combos in ${CITY}: Party 12 wings, Mega Pop popcorn chicken, Family Bucket fried chicken, Tender Crew and full shawaya.`,
    path: ROUTES.combos,
  },
  about: {
    title: `About ${SITE.name} | Halal Fried Chicken & Shawaya in ${CITY}`,
    description: CONTACT.about,
    path: ROUTES.about,
  },
  story: {
    title: `The ${SITE.name} Story | Zarak, Zodiak & the Fight Against Blandness`,
    description: `How Zarak and Zodiak came from the planet ${SITE.name} to bring real taste to ${CITY} with Classic Shawaya, Infused Shawaya, crispy fried chicken, can desserts and boba — and how they won over the villain Gorvax.`,
    path: ROUTES.story,
    image: STORY_PROLOGUE.image,
  },
  franchise: {
    title: `Chicken Franchise in ${REGION} | ${SITE.name} Franchise`,
    description: `Explore the ${SITE.name} franchise: a fried chicken, wings and shawaya brand from ${CITY}, growing across ${REGION}. Get in touch to know more.`,
    path: ROUTES.franchise,
  },
  contact: {
    title: `Contact & Location | ${SITE.name}, ${LOCATION_LINE}`,
    description: `Find ${SITE.name} on ${LOCATION_LINE}. ${HOURS_LINE}. Call ${CONTACT.phone}, message us on WhatsApp or send an enquiry.`,
    path: ROUTES.contact,
  },
  register: {
    title: `Register | ${SITE.name}`,
    description: `Registration is not open yet. See the ${SITE.name} menu and visit us in ${CITY}.`,
    path: ROUTES.register,
    noIndex: true,
  },
  privacyPolicy: {
    title: `Privacy Policy | ${SITE.name}`,
    description: `Learn how ${SITE.name} handles information when you visit our website or contact us about our menu and services.`,
    path: ROUTES.privacyPolicy,
  },
  termsAndConditions: {
    title: `Terms & Conditions | ${SITE.name}`,
    description: `Read the terms for using the ${SITE.name} website, including menu information, enquiries and intellectual property.`,
    path: ROUTES.termsAndConditions,
  },
} as const satisfies Record<string, PageMetadataInput>;

export const BREADCRUMB_LABEL = { home: 'Home', menu: 'Menu' } as const;

/** Sitemap priority per page type. */
export const SITEMAP_PRIORITY = {
  home: 1,
  menu: 0.9,
  category: 0.8,
  combos: 0.7,
  contact: 0.7,
  about: 0.6,
  story: 0.6,
  franchise: 0.5,
} as const;
