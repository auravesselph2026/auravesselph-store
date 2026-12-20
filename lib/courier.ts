import 'server-only'
import type { Invoice } from './types'

export const PICKUP_ORIGIN = {
  name: 'AURA Vessel',
  contact: process.env.COURIER_PICKUP_CONTACT ?? '',
  street: process.env.COURIER_PICKUP_STREET ?? '',
  barangay: process.env.COURIER_PICKUP_BARANGAY ?? '',
  city: 'Marilao',
  province: 'Bulacan',
  region: 'Region III (Central Luzon)',
  country: 'PH',
}

export type CourierBooking = { tracking_number: string; waybill_url: string | null }

type CourierResult =
  | { ok: true; booking: CourierBooking }
  | { ok: false; reason: 'not_configured' | 'request_failed' | 'invalid_response'; detail?: string }

function pickString(source: unknown, keys: string[]): string | null {
  if (!source || typeof source !== 'object') return null
  for (const key of keys) {
    const value = (source as Record<string, unknown>)[key]
    if (typeof value === 'string' && value.trim()) return value.trim()
  }
  return null
}

function isSafeUrl(value: string | null) {
  if (!value) return null
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : null
  } catch {
    return null
  }
}

/** Sends a J&T Express pickup booking webhook for a freshly created invoice. */
export async function bookJntPickup(invoice: Invoice): Promise<CourierResult> {
  const apiUrl = process.env.COURIER_API_URL
  const apiKey = process.env.COURIER_API_KEY
  if (!apiUrl || !apiKey) return { ok: false, reason: 'not_configured' }

  const totalQty = invoice.items.reduce((sum, l) => sum + l.quantity, 0)
  const payload = {
    courier: 'JNT',
    service_type: 'pickup',
    reference_number: invoice.invoice_number,
    pickup: PICKUP_ORIGIN,
    receiver: {
      name: invoice.customer_name,
      mobile: invoice.mobile,
      street: invoice.street,
      barangay: invoice.barangay,
      city: invoice.city,
      province: invoice.province,
      region: invoice.region,
      country: 'PH',
    },
    parcel: {
      description: `Apparel (${totalQty} pc${totalQty === 1 ? '' : 's'})`,
      quantity: totalQty,
      declared_value: invoice.subtotal,
      weight_kg: Math.max(0.5, Math.round(totalQty * 0.3 * 10) / 10),
      items: invoice.items.map((l) => ({
        sku: `${l.code}-${l.color}-${l.size}`,
        name: l.name,
        quantity: l.quantity,
        unit_price: l.unit_price,
      })),
    },
    payment: {
      method: invoice.payment_method,
      cod_amount: invoice.payment_method === 'COD' ? invoice.total : 0,
    },
  }

  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
        'Idempotency-Key': invoice.id,
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10_000),
      cache: 'no-store',
    })
    if (!response.ok) {
      return { ok: false, reason: 'request_failed', detail: `HTTP ${response.status}` }
    }
    const body: unknown = await response.json().catch(() => null)
    const data = (body && typeof body === 'object' && 'data' in body ? (body as { data: unknown }).data : body) ?? null
    const tracking = pickString(data, ['tracking_number', 'trackingNumber', 'waybill_no', 'billcode'])
    const waybill = isSafeUrl(pickString(data, ['waybill_url', 'waybillUrl', 'label_url', 'labelUrl']))
    if (!tracking) return { ok: false, reason: 'invalid_response' }
    return { ok: true, booking: { tracking_number: tracking.slice(0, 64), waybill_url: waybill } }
  } catch (error) {
    return {
      ok: false,
      reason: 'request_failed',
      detail: error instanceof Error ? error.message : 'unknown error',
    }
  }
}
