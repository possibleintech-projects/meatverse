import { CheckoutView } from '@/components/checkout/CheckoutView';
import { DisplayTitle } from '@/components/motion/DisplayTitle';
import { BackLink } from '@/components/shared/BackLink';
import { PageWidth } from '@/components/shared/PageWidth';
import { CHECKOUT_COPY } from '@/constants/checkout-copy';
import { ROUTES } from '@/constants/routes';
import { PAGE_SEO } from '@/constants/seo';
import { getShopState } from '@/lib/db/shop';
import { pageMetadata } from '@/lib/seo/page-metadata';

export const metadata = pageMetadata(PAGE_SEO.checkout);
export const dynamic = 'force-dynamic';

export default async function CheckoutPage() {
  const shop = await getShopState().catch(() => ({ isOpen: false }));

  return (
    <PageWidth className="py-6 md:py-16">
      <BackLink href={ROUTES.menu} label={CHECKOUT_COPY.backToOrder} />
      <p className="text-[0.625rem] font-semibold uppercase tracking-eyebrow text-lime md:text-xs">{CHECKOUT_COPY.checkoutEyebrow}</p>
      <DisplayTitle as="h1" className="text-3xl md:text-6xl" lines={[{ text: CHECKOUT_COPY.checkoutTitle1, accent: false }, { text: CHECKOUT_COPY.checkoutTitle2, accent: true }]} />
      <CheckoutView initialShop={shop} />
    </PageWidth>
  );
}
