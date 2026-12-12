import { fail, ok } from '@/lib/api/response';
import { getPublicMenu } from '@/lib/db/menu';

export async function GET() {
  try {
    return ok(await getPublicMenu());
  } catch (error) {
    return fail('Could not load the menu', 500, error);
  }
}
