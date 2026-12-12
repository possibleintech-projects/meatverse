import { OrderMenu } from '@/components/checkout/OrderMenu';
import { DisplayTitle } from '@/components/motion/DisplayTitle';
import { BackLink } from '@/components/shared/BackLink';
import { PageWidth } from '@/components/shared/PageWidth';
import { CHECKOUT_COPY } from '@/constants/checkout-copy';
import { COPY } from '@/constants/copy';
import { ROUTES } from '@/constants/routes';
import { PAGE_SEO } from '@/constants/seo';
import { getPublicMenu } from '@/lib/db/menu';
import { getShopState } from '@/lib/db/shop';
import { pageMetadata } from '@/lib/seo/page-metadata';

export const metadata = pageMetadata(PAGE_SEO.order);

export default async function OrderPage() {
  const [menu, shop] = await Promise.all([getPublicMenu(), getShopState().catch(() => ({ isOpen: false }))]);

  return (
    <PageWidth className="py-12 md:py-16">
      <BackLink href={ROUTES.menu} label={COPY.backToMenu} />
      <p className="text-xs font-semibold uppercase tracking-eyebrow text-lime">{CHECKOUT_COPY.orderEyebrow}</p>
      <DisplayTitle as="h1" lines={[{ text: CHECKOUT_COPY.orderTitle1, accent: false }, { text: CHECKOUT_COPY.orderTitle2, accent: true }]} />
      <p className="mt-4 max-w-xl text-sm text-muted md:text-base">{CHECKOUT_COPY.orderBody}</p>
      <OrderMenu menu={menu} initialShop={shop} />
    </PageWidth>
  );
}
