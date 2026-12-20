import 'server-only'
import { demoStore } from './demo-store'
import {
  SHIPPING_FEE,
  formatInvoiceNumber,
  invoicePrefix,
  nextProductCode,
} from './catalog'
import { isDemoMode } from './supabase/env'
import { createAnonClient, createClient, createServiceClient } from './supabase/server'
import type {
  CustomerDetails,
  Invoice,
  InvoiceStatus,
  OrderLine,
  OrderRequestItem,
  Product,
} from './types'

const PRODUCT_COLUMNS = 'id, code, name, price, colors, sizes, stock, image_url, is_live, created_at'
const INVOICE_COLUMNS =
  'id, invoice_number, customer_name, mobile, region, province, city, barangay, street, payment_method, items, subtotal, shipping_fee, total, status, tracking_number, waybill_url, created_at'

export class OrderError extends Error {}

function normalizeProduct(row: Product): Product {
  return { ...row, price: Number(row.price) }
}

function normalizeInvoice(row: Invoice): Invoice {
  return {
    ...row,
    subtotal: Number(row.subtotal),
    shipping_fee: Number(row.shipping_fee),
    total: Number(row.total),
  }
}

/* ---------- Storefront ---------- */

export async function getLiveProducts(): Promise<Product[]> {
  if (isDemoMode) {
    return demoStore()
      .products.filter((p) => p.is_live)
      .sort((a, b) => a.code.localeCompare(b.code))
  }
  const supabase = createAnonClient()
  const { data, error } = await supabase
    .from('products')
    .select(PRODUCT_COLUMNS)
    .eq('is_live', true)
    .order('code')
  if (error) throw new Error(`Failed to load products: ${error.message}`)
  return (data as Product[]).map(normalizeProduct)
}

const ORDER_ERROR_MESSAGES: Record<string, string> = {
  invalid_items: 'Your cart is empty or invalid.',
  invalid_quantity: 'One of the quantities is invalid.',
  product_unavailable: 'One of the items is no longer available.',
  invalid_variant: 'One of the selected colors or sizes is not available.',
  insufficient_stock: 'Not enough stock for one of the items.',
  invalid_customer: 'Please check your delivery details.',
}

export async function placeOrder(
  customer: CustomerDetails,
  items: OrderRequestItem[],
): Promise<Invoice> {
  if (isDemoMode) return placeDemoOrder(customer, items)

  const supabase = createAnonClient()
  const { data, error } = await supabase.rpc('place_order', {
    p_customer: customer,
    p_items: items,
  })
  if (error) {
    const key = Object.keys(ORDER_ERROR_MESSAGES).find((k) => error.message.includes(k))
    if (key) {
      const code = error.message.split(':')[1]?.trim()
      throw new OrderError(
        key === 'insufficient_stock' && code
          ? `Not enough stock for ${code}.`
          : ORDER_ERROR_MESSAGES[key],
      )
    }
    throw new Error(`place_order failed: ${error.message}`)
  }
  return normalizeInvoice(data as Invoice)
}

function placeDemoOrder(customer: CustomerDetails, items: OrderRequestItem[]): Invoice {
  const store = demoStore()
  const lines: OrderLine[] = []
  const reserved = new Map<string, number>()

  for (const item of items) {
    const product = store.products.find((p) => p.id === item.product_id && p.is_live)
    if (!product) throw new OrderError(ORDER_ERROR_MESSAGES.product_unavailable)
    if (!product.colors.includes(item.color) || !product.sizes.includes(item.size)) {
      throw new OrderError(ORDER_ERROR_MESSAGES.invalid_variant)
    }
    const total = (reserved.get(product.id) ?? 0) + item.quantity
    if (total > product.stock) throw new OrderError(`Not enough stock for ${product.code}.`)
    reserved.set(product.id, total)
    lines.push({
      product_id: product.id,
      code: product.code,
      name: product.name,
      color: item.color,
      size: item.size,
      quantity: item.quantity,
      unit_price: product.price,
    })
  }

  for (const [id, qty] of reserved) {
    const product = store.products.find((p) => p.id === id)!
    product.stock -= qty
  }

  const prefix = invoicePrefix(lines)
  const seq = (store.counters.get(prefix) ?? 0) + 1
  store.counters.set(prefix, seq)
  const subtotal = lines.reduce((sum, l) => sum + l.unit_price * l.quantity, 0)

  const invoice: Invoice = {
    id: crypto.randomUUID(),
    invoice_number: formatInvoiceNumber(prefix, seq),
    ...customer,
    items: lines,
    subtotal,
    shipping_fee: SHIPPING_FEE,
    total: subtotal + SHIPPING_FEE,
    status: 'pending',
    tracking_number: null,
    waybill_url: null,
    created_at: new Date().toISOString(),
  }
  store.invoices.unshift(invoice)
  return invoice
}

/** Trusted server-side write of courier booking results. */
export async function saveCourierBooking(
  invoiceId: string,
  booking: { tracking_number: string; waybill_url: string | null },
) {
  if (isDemoMode) {
    const invoice = demoStore().invoices.find((i) => i.id === invoiceId)
    if (invoice) Object.assign(invoice, booking, { status: 'booked' })
    return true
  }
  const service = createServiceClient()
  if (!service) {
    console.error('SUPABASE_SERVICE_ROLE_KEY is not set; courier booking result not saved.')
    return false
  }
  const { error } = await service
    .from('invoices')
    .update({ ...booking, status: 'booked' })
    .eq('id', invoiceId)
  if (error) {
    console.error('Failed to save courier booking', error.message)
    return false
  }
  return true
}

/* ---------- Admin (callers must run requireAdmin first) ---------- */

export async function adminListProducts(): Promise<Product[]> {
  if (isDemoMode) return [...demoStore().products].sort((a, b) => b.code.localeCompare(a.code))
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('products')
    .select(PRODUCT_COLUMNS)
    .order('code', { ascending: false })
  if (error) throw new Error(error.message)
  return (data as Product[]).map(normalizeProduct)
}

export async function adminNextProductCode() {
  if (isDemoMode) return nextProductCode(demoStore().products.map((p) => p.code))
  const supabase = await createClient()
  const { data, error } = await supabase.from('products').select('code')
  if (error) throw new Error(error.message)
  return nextProductCode((data ?? []).map((r: { code: string }) => r.code))
}

export async function adminCreateProduct(
  input: Omit<Product, 'id' | 'code' | 'created_at' | 'image_url'>,
  image: File | null,
): Promise<Product> {
  const code = await adminNextProductCode()

  if (isDemoMode) {
    let image_url: string | null = null
    if (image) {
      const buffer = Buffer.from(await image.arrayBuffer())
      image_url = `data:${image.type};base64,${buffer.toString('base64')}`
    }
    const product: Product = {
      ...input,
      id: crypto.randomUUID(),
      code,
      image_url,
      created_at: new Date().toISOString(),
    }
    demoStore().products.push(product)
    return product
  }

  const supabase = await createClient()
  let image_url: string | null = null
  if (image) {
    const ext = image.type === 'image/png' ? 'png' : image.type === 'image/webp' ? 'webp' : 'jpg'
    const path = `${code.toLowerCase()}-${crypto.randomUUID().slice(0, 8)}.${ext}`
    const { error: uploadError } = await supabase.storage
      .from('product-images')
      .upload(path, image, { contentType: image.type, upsert: false })
    if (uploadError) throw new Error(`Image upload failed: ${uploadError.message}`)
    image_url = supabase.storage.from('product-images').getPublicUrl(path).data.publicUrl
  }

  const { data, error } = await supabase
    .from('products')
    .insert({ ...input, code, image_url })
    .select(PRODUCT_COLUMNS)
    .single()
  if (error) throw new Error(error.message)
  return normalizeProduct(data as Product)
}

export async function adminSetLive(id: string, isLive: boolean) {
  if (isDemoMode) {
    const product = demoStore().products.find((p) => p.id === id)
    if (product) product.is_live = isLive
    return
  }
  const supabase = await createClient()
  const { error } = await supabase.from('products').update({ is_live: isLive }).eq('id', id)
  if (error) throw new Error(error.message)
}

export async function adminDeleteProduct(id: string) {
  if (isDemoMode) {
    const store = demoStore()
    store.products = store.products.filter((p) => p.id !== id)
    return
  }
  const supabase = await createClient()
  const { error } = await supabase.from('products').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

export async function adminListInvoices(query: string): Promise<Invoice[]> {
  const q = query.trim().toUpperCase()
  if (isDemoMode) {
    return demoStore().invoices.filter(
      (i) => !q || i.invoice_number.includes(q) || i.items.some((l) => l.code.includes(q)),
    )
  }
  const supabase = await createClient()
  let request = supabase
    .from('invoices')
    .select(INVOICE_COLUMNS)
    .order('created_at', { ascending: false })
    .limit(200)
  if (q) {
    const safe = q.replace(/[^A-Z0-9-]/g, '')
    request = request.ilike('invoice_number', `%${safe}%`)
  }
  const { data, error } = await request
  if (error) throw new Error(error.message)
  return (data as Invoice[]).map(normalizeInvoice)
}

export async function adminGetInvoice(id: string): Promise<Invoice | null> {
  if (isDemoMode) return demoStore().invoices.find((i) => i.id === id) ?? null
  const supabase = await createClient()
  const { data } = await supabase.from('invoices').select(INVOICE_COLUMNS).eq('id', id).maybeSingle()
  return data ? normalizeInvoice(data as Invoice) : null
}

export async function adminUpdateInvoiceStatus(id: string, status: InvoiceStatus) {
  if (isDemoMode) {
    const invoice = demoStore().invoices.find((i) => i.id === id)
    if (invoice) invoice.status = status
    return
  }
  const supabase = await createClient()
  const { error } = await supabase.from('invoices').update({ status }).eq('id', id)
  if (error) throw new Error(error.message)
}
