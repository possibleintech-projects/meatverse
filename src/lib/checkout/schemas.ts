import { z } from 'zod';
import { CHECKOUT_LIMITS } from '@/constants/orders';
import { INDIAN_MOBILE, normalisePhone } from '@/lib/checkout/phone';

export const createOrderSchema = z.object({
  customerName: z.string().trim().min(1).max(CHECKOUT_LIMITS.nameMax),
  customerPhone: z
    .string()
    .trim()
    .optional()
    .transform((value) => (value ? normalisePhone(value) : ''))
    .refine((value) => value === '' || INDIAN_MOBILE.test(value), 'Enter a 10-digit mobile number'),
  notes: z.string().trim().max(CHECKOUT_LIMITS.notesMax).optional(),
  lines: z
    .array(
      z.object({
        itemId: z.uuid(),
        qty: z.number().int().min(1).max(CHECKOUT_LIMITS.maxQty),
        addonIds: z.array(z.uuid()).max(20),
      }),
    )
    .min(1)
    .max(CHECKOUT_LIMITS.maxLines),
});

export const orderIdSchema = z.object({ orderId: z.uuid() });

/** Counter orders: the name is optional; a blank one is saved as "Walk-in" (orders.customer_name is required). */
export const cashOrderSchema = createOrderSchema.extend({
  customerName: z
    .string()
    .trim()
    .max(CHECKOUT_LIMITS.nameMax)
    .optional()
    .transform((value) => value || CHECKOUT_LIMITS.walkInName),
  cashReceived: z.boolean().default(true),
});
