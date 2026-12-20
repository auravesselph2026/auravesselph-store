import type { InvoiceStatus, OrderLine } from './types'

export const SIZES = ['S', 'M', 'L', 'XL', '2XL'] as const
export const SHIPPING_FEE = 100
export const MAX_QTY_PER_LINE = 10
export const PRODUCT_CODE_PREFIX = 'AV-1226-'

export const COLLECTION_OPTIONS = [
  { value: 'core', label: 'Core Drops' },
  { value: 'christmas', label: 'Christmas Collection' },
  { value: 'collaboration', label: 'Collaborations' },
] as const

export type ProductCollection = (typeof COLLECTION_OPTIONS)[number]['value']

export const COLOR_OPTIONS: { name: string; hex: string; code: string }[] = [
  { name: 'Black', hex: '#141414', code: 'BLK' },
  { name: 'White', hex: '#f7f7f5', code: 'WHT' },
  { name: 'Red', hex: '#c8202a', code: 'RED' },
  { name: 'Gray', hex: '#8a8d91', code: 'GRY' },
  { name: 'Navy', hex: '#1d2a4a', code: 'NVY' },
  { name: 'Olive', hex: '#5b6236', code: 'OLV' },
  { name: 'Cream', hex: '#e8e0cc', code: 'CRM' },
]

export function colorHex(name: string) {
  return COLOR_OPTIONS.find((c) => c.name.toLowerCase() === name.toLowerCase())?.hex ?? '#999999'
}

export function colorCode(name: string) {
  const known = COLOR_OPTIONS.find((c) => c.name.toLowerCase() === name.toLowerCase())
  if (known) return known.code
  return name.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase()
}

export function invoicePrefix(lines: Pick<OrderLine, 'code' | 'color'>[]) {
  if (lines.length === 1) return `${lines[0].code}-${colorCode(lines[0].color)}`
  return `${lines[0].code}-MULTI`
}

export function formatInvoiceNumber(prefix: string, seq: number) {
  return `${prefix}-${String(seq).padStart(3, '0')}`
}

export function nextProductCode(existingCodes: string[]) {
  const max = existingCodes.reduce((acc, code) => {
    if (!code.startsWith(PRODUCT_CODE_PREFIX)) return acc
    const n = Number.parseInt(code.slice(PRODUCT_CODE_PREFIX.length), 10)
    return Number.isFinite(n) && n > acc ? n : acc
  }, 0)
  return `${PRODUCT_CODE_PREFIX}${String(max + 1).padStart(3, '0')}`
}

export const peso = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  minimumFractionDigits: 2,
})

export function formatPeso(value: number) {
  return peso.format(value)
}

export const PH_REGIONS = [
  'NCR (National Capital Region)',
  'CAR (Cordillera Administrative Region)',
  'Region I (Ilocos Region)',
  'Region II (Cagayan Valley)',
  'Region III (Central Luzon)',
  'Region IV-A (CALABARZON)',
  'MIMAROPA Region',
  'Region V (Bicol Region)',
  'Region VI (Western Visayas)',
  'Region VII (Central Visayas)',
  'Region VIII (Eastern Visayas)',
  'Region IX (Zamboanga Peninsula)',
  'Region X (Northern Mindanao)',
  'Region XI (Davao Region)',
  'Region XII (SOCCSKSARGEN)',
  'Region XIII (Caraga)',
  'BARMM (Bangsamoro)',
  'NIR (Negros Island Region)',
] as const

export const INVOICE_STATUSES: { value: InvoiceStatus; label: string }[] = [
  { value: 'pending', label: 'Pending' },
  { value: 'booked', label: 'Rider booked' },
  { value: 'shipped', label: 'In transit' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
]

export const PAYMENT_LABELS = {
  COD: 'Cash on Delivery',
  GCASH: 'GCash / QR Ph',
} as const
