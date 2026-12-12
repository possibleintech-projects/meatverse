import { OrderStatusView } from '@/components/checkout/OrderStatusView';
import { PageWidth } from '@/components/shared/PageWidth';
import { PAGE_SEO } from '@/constants/seo';
import { pageMetadata } from '@/lib/seo/page-metadata';

export const metadata = pageMetadata(PAGE_SEO.orderStatus);

export default async function OrderStatusPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <PageWidth className="py-12 md:py-16">
      <OrderStatusView orderId={id} />
    </PageWidth>
  );
}
