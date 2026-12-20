import { NextResponse } from 'next/server'
import { bookJntPickup } from '@/lib/courier'
import { OrderError, placeOrder, saveCourierBooking } from '@/lib/data'
import { checkoutSchema } from '@/lib/validation'

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 })
  }

  const parsed = checkoutSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Please check your details.', fields: parsed.error.flatten().fieldErrors },
      { status: 422 },
    )
  }

  let invoice
  try {
    invoice = await placeOrder(parsed.data.customer, parsed.data.items)
  } catch (error) {
    if (error instanceof OrderError) {
      return NextResponse.json({ error: error.message }, { status: 409 })
    }
    console.error('Checkout failed', error)
    return NextResponse.json({ error: 'Something went wrong placing your order.' }, { status: 500 })
  }

  const courier = await bookJntPickup(invoice)
  if (courier.ok) {
    const saved = await saveCourierBooking(invoice.id, courier.booking)
    if (saved) Object.assign(invoice, courier.booking, { status: 'booked' })
  } else if (courier.reason !== 'not_configured') {
    console.error('Courier booking failed', invoice.invoice_number, courier.reason, courier.detail)
  }

  return NextResponse.json({
    invoice,
    courier: courier.ok ? 'booked' : courier.reason,
  })
}
