import { CustomerDetail } from '@/components/admin/customers/CustomerDetail';

export default async function AdminCustomerPage({ params }: { params: Promise<{ phone: string }> }) {
  const { phone } = await params;
  return <CustomerDetail phone={phone} />;
}
