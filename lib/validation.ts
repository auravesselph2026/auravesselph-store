import { z } from 'zod'
import { MAX_QTY_PER_LINE, PH_REGIONS, SIZES } from './catalog'

const text = (max: number) => z.string().trim().min(1, 'Required').max(max)

export const customerSchema = z.object({
  customer_name: text(80).min(2, 'Enter your full name'),
  mobile: z
    .string()
    .trim()
    .regex(/^09\d{9}$/, 'Use the format 09XXXXXXXXX'),
  region: z.enum(PH_REGIONS, { message: 'Select a region' }),
  province: text(60),
  city: text(60),
  barangay: text(60),
  street: text(160),
  payment_method: z.enum(['COD', 'GCASH']),
})

export const orderItemSchema = z.object({
  product_id: z.string().min(1).max(64),
  color: text(20),
  size: z.enum(SIZES),
  quantity: z.number().int().min(1).max(MAX_QTY_PER_LINE),
})

export const checkoutSchema = z.object({
  customer: customerSchema,
  items: z.array(orderItemSchema).min(1).max(20),
})

export const productSchema = z.object({
  name: text(80),
  price: z.coerce.number().positive().max(100000),
  colors: z.array(text(20)).min(1, 'Pick at least one color').max(7),
  sizes: z.array(z.enum(SIZES)).min(1, 'Pick at least one size'),
  stock: z.coerce.number().int().min(0).max(100000),
  is_live: z.boolean(),
  collection: z.enum(['core', 'christmas', 'collaboration']).default('core'),
})
