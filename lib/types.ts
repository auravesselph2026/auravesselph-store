export type Product = {
  id: string
  code: string
  name: string
  price: number
  colors: string[]
  sizes: string[]
  stock: number
  image_url: string | null
  is_live: boolean
  created_at: string
}

export type OrderLine = {
  product_id: string
  code: string
  name: string
  color: string
  size: string
  quantity: number
  unit_price: number
}

export type PaymentMethod = 'COD' | 'GCASH'

export type InvoiceStatus =
  | 'pending'
  | 'booked'
  | 'shipped'
  | 'delivered'
  | 'cancelled'

export type Invoice = {
  id: string
  invoice_number: string
  customer_name: string
  mobile: string
  region: string
  province: string
  city: string
  barangay: string
  street: string
  payment_method: PaymentMethod
  items: OrderLine[]
  subtotal: number
  shipping_fee: number
  total: number
  status: InvoiceStatus
  tracking_number: string | null
  waybill_url: string | null
  created_at: string
}

export type CartItem = {
  productId: string
  code: string
  name: string
  price: number
  color: string
  size: string
  quantity: number
  image: string | null
}

export type CustomerDetails = {
  customer_name: string
  mobile: string
  region: string
  province: string
  city: string
  barangay: string
  street: string
  payment_method: PaymentMethod
}

export type OrderRequestItem = {
  product_id: string
  color: string
  size: string
  quantity: number
}
