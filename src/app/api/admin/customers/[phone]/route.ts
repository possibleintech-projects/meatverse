import { fail, ok } from '@/lib/api/response';
import { requireAdmin } from '@/lib/auth/require-admin';
import { getCustomer } from '@/lib/db/customers';

export async function GET(_request: Request, { params }: { params: Promise<{ phone: string }> }) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { phone } = await params;
  try {
    const customer = await getCustomer(phone);
    if (!customer) return fail('Customer not found', 404);
    return ok(customer);
  } catch (error) {
    return fail('Could not load the customer', 500, error);
  }
}
