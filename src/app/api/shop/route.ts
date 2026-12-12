import { fail, ok } from '@/lib/api/response';
import { getShopState } from '@/lib/db/shop';

export async function GET() {
  try {
    return ok(await getShopState());
  } catch (error) {
    return fail('Could not load shop status', 500, error);
  }
}
