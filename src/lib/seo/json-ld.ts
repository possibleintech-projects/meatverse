import { ASSETS } from '@/constants/assets';
import { categoryPath, ROUTES } from '@/constants/routes';
import {
  ADDRESS,
  CITY,
  COUNTRY_CODE,
  GEO,
  OPENING_HOURS,
  REGION,
  SEO_CURRENCY,
  SEO_IMAGE,
  SEO_LANGUAGE,
  SEO_PRICE_RANGE,
  SERVES_CUISINE,
  SITE_URL,
} from '@/constants/seo';
import { CONTACT, SITE } from '@/constants/site';
import { absoluteUrl } from '@/lib/seo/url';
import type { MenuCategory, MenuItem } from '@/types/menu';
import type { BreadcrumbItem, JsonLdNode } from '@/types/seo';

const SCHEMA_CONTEXT = 'https://schema.org';
const RESTAURANT_ID = `${SITE_URL}/#restaurant`;

export function restaurantJsonLd(): JsonLdNode {
  return {
    '@context': SCHEMA_CONTEXT,
    '@type': 'FastFoodRestaurant',
    '@id': RESTAURANT_ID,
    name: SITE.name,
    slogan: SITE.tagline,
    description: CONTACT.about,
    url: SITE_URL,
    image: [absoluteUrl(SEO_IMAGE)],
    logo: absoluteUrl(ASSETS.brand.icon),
    telephone: CONTACT.phoneHref.replace('tel:', ''),
    email: CONTACT.email,
    priceRange: SEO_PRICE_RANGE,
    servesCuisine: [...SERVES_CUISINE],
    hasMenu: absoluteUrl(ROUTES.menu),
    hasMap: CONTACT.addressHref,
    sameAs: [CONTACT.instagramHref],
    address: {
      '@type': 'PostalAddress',
      streetAddress: ADDRESS.street,
      addressLocality: CITY,
      addressRegion: REGION,
      postalCode: ADDRESS.postalCode,
      addressCountry: COUNTRY_CODE,
    },
    geo: { '@type': 'GeoCoordinates', latitude: GEO.latitude, longitude: GEO.longitude },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: [...OPENING_HOURS.days],
        opens: OPENING_HOURS.opens,
        closes: OPENING_HOURS.closes,
      },
    ],
    areaServed: [
      { '@type': 'City', name: CITY },
      { '@type': 'AdministrativeArea', name: REGION },
    ],
  };
}

function menuItemJsonLd(item: MenuItem): JsonLdNode {
  return {
    '@type': 'MenuItem',
    name: item.name,
    ...(item.note ? { description: item.note } : {}),
    offers: { '@type': 'Offer', price: item.priceInr, priceCurrency: SEO_CURRENCY },
  };
}

function menuSectionJsonLd(category: MenuCategory): JsonLdNode {
  return {
    '@type': 'MenuSection',
    name: category.name,
    description: category.hook,
    url: absoluteUrl(categoryPath(category.slug)),
    image: absoluteUrl(category.photo),
    hasMenuItem: [...category.items, ...(category.addons ?? [])].map(menuItemJsonLd),
  };
}

export function menuJsonLd(categories: readonly MenuCategory[]): JsonLdNode {
  return {
    '@context': SCHEMA_CONTEXT,
    '@type': 'Menu',
    name: `${SITE.name} menu`,
    url: absoluteUrl(ROUTES.menu),
    inLanguage: SEO_LANGUAGE,
    provider: { '@id': RESTAURANT_ID },
    hasMenuSection: categories.map(menuSectionJsonLd),
  };
}

export function categoryJsonLd(category: MenuCategory): JsonLdNode {
  return {
    '@context': SCHEMA_CONTEXT,
    ...menuSectionJsonLd(category),
  };
}

export function breadcrumbJsonLd(items: readonly BreadcrumbItem[]): JsonLdNode {
  return {
    '@context': SCHEMA_CONTEXT,
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}
