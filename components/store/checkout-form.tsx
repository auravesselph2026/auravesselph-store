'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Download, Printer } from 'lucide-react'
import { PAYMENT_LABELS, PH_REGIONS, SHIPPING_FEE, formatPeso } from '@/lib/catalog'
import type { Invoice, PaymentMethod } from '@/lib/types'
import { cn } from '@/lib/utils'
import { useCart } from './cart-provider'
import { InvoiceView } from './invoice-view'

type FieldErrors = Partial<Record<string, string[]>>

const inputClass =
  'h-11 w-full border border-input bg-card px-3 text-base outline-none transition-colors focus:border-foreground aria-invalid:border-signal'

function Field({
  id,
  label,
  error,
  children,
  className,
}: {
  id: string
  label: string
  error?: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <label htmlFor={id} className="font-mono text-xs text-muted-foreground">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="font-mono text-xs text-signal">
          {error}
        </p>
      )}
    </div>
  )
}

export function CheckoutForm() {
  const { items, subtotal, clear } = useCart()
  const [payment, setPayment] = useState<PaymentMethod>('COD')
  const [pending, setPending] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [invoice, setInvoice] = useState<Invoice | null>(null)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const customer = {
      customer_name: String(form.get('customer_name') ?? ''),
      mobile: String(form.get('mobile') ?? '').replace(/\s|-/g, ''),
      region: String(form.get('region') ?? ''),
      province: String(form.get('province') ?? ''),
      city: String(form.get('city') ?? ''),
      barangay: String(form.get('barangay') ?? ''),
      street: String(form.get('street') ?? ''),
      payment_method: payment,
    }

    setPending(true)
    setFormError(null)
    setFieldErrors({})
    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer,
          items: items.map((i) => ({
            product_id: i.productId,
            color: i.color,
            size: i.size,
            quantity: i.quantity,
          })),
        }),
      })
      const data = await response.json()
      if (!response.ok) {
        setFormError(data.error ?? 'Could not place your order.')
        const nested = data.fields?.customer ? undefined : data.fields
        setFieldErrors(nested ?? {})
        return
      }
      setInvoice(data.invoice)
      clear()
      window.scrollTo({ top: 0 })
    } catch {
      setFormError('Network error. Please try again.')
    } finally {
      setPending(false)
    }
  }

  if (invoice) {
    return (
      <div className="flex flex-col gap-6">
        <div className="no-print flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-1">
            <p className="font-mono text-xs text-signal">{'ORDER CONFIRMED'}</p>
            <h1 className="text-4xl font-black uppercase tracking-tighter">Salamat!</h1>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {'Keep your invoice number for tracking and follow-ups.'}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="flex h-11 items-center gap-2 border border-foreground px-4 text-sm font-bold uppercase hover:bg-foreground hover:text-background"
            >
              <Printer className="size-4" aria-hidden="true" />
              Print
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="flex h-11 items-center gap-2 bg-signal px-4 text-sm font-bold uppercase text-signal-foreground hover:opacity-90"
            >
              <Download className="size-4" aria-hidden="true" />
              Save PDF
            </button>
          </div>
        </div>
        <InvoiceView invoice={invoice} />
        <Link href="/" className="no-print self-start font-mono text-sm underline underline-offset-4">
          {'← Continue shopping'}
        </Link>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-start gap-4 py-16">
        <h1 className="text-4xl font-black uppercase tracking-tighter">Checkout</h1>
        <p className="text-muted-foreground">Your cart is empty.</p>
        <Link
          href="/"
          className="flex h-11 items-center bg-foreground px-5 text-sm font-bold uppercase text-background"
        >
          Browse the drop
        </Link>
      </div>
    )
  }

  const err = (name: string) => fieldErrors[name]?.[0]
  const describe = (name: string) => (err(name) ? { 'aria-invalid': true, 'aria-describedby': `${name}-error` } : {})

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
      <form onSubmit={handleSubmit} className="flex flex-col gap-8" noValidate={false}>
        <h1 className="text-4xl font-black uppercase tracking-tighter">Checkout</h1>

        <fieldset className="flex flex-col gap-4">
          <legend className="mb-4 border-b border-foreground pb-2 text-sm font-bold uppercase">
            Contact
          </legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="customer_name" label="FULL NAME" error={err('customer_name')}>
              <input id="customer_name" name="customer_name" required minLength={2} maxLength={80} autoComplete="name" className={inputClass} {...describe('customer_name')} />
            </Field>
            <Field id="mobile" label="MOBILE NUMBER" error={err('mobile')}>
              <input
                id="mobile"
                name="mobile"
                required
                inputMode="numeric"
                autoComplete="tel"
                placeholder="09XXXXXXXXX"
                pattern="09[0-9]{9}"
                maxLength={11}
                title="11-digit PH mobile number starting with 09"
                className={cn(inputClass, 'font-mono')}
                {...describe('mobile')}
              />
            </Field>
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-4">
          <legend className="mb-4 border-b border-foreground pb-2 text-sm font-bold uppercase">
            Delivery address
          </legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="region" label="REGION" error={err('region')}>
              <select id="region" name="region" required defaultValue="" className={inputClass} {...describe('region')}>
                <option value="" disabled>
                  Select region
                </option>
                {PH_REGIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </Field>
            <Field id="province" label="PROVINCE" error={err('province')}>
              <input id="province" name="province" required maxLength={60} autoComplete="address-level1" className={inputClass} {...describe('province')} />
            </Field>
            <Field id="city" label="CITY / MUNICIPALITY" error={err('city')}>
              <input id="city" name="city" required maxLength={60} autoComplete="address-level2" className={inputClass} {...describe('city')} />
            </Field>
            <Field id="barangay" label="BARANGAY" error={err('barangay')}>
              <input id="barangay" name="barangay" required maxLength={60} autoComplete="address-level3" className={inputClass} {...describe('barangay')} />
            </Field>
            <Field id="street" label="HOUSE NO. / STREET / BUILDING" error={err('street')} className="sm:col-span-2">
              <input id="street" name="street" required maxLength={160} autoComplete="street-address" className={inputClass} {...describe('street')} />
            </Field>
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-4">
          <legend className="mb-4 border-b border-foreground pb-2 text-sm font-bold uppercase">
            Payment method
          </legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {(Object.keys(PAYMENT_LABELS) as PaymentMethod[]).map((method) => (
              <label
                key={method}
                className={cn(
                  'flex cursor-pointer items-center gap-3 border p-4 transition-colors',
                  payment === method ? 'border-foreground bg-foreground text-background' : 'border-input bg-card',
                )}
              >
                <input
                  type="radio"
                  name="payment_method"
                  value={method}
                  checked={payment === method}
                  onChange={() => setPayment(method)}
                  className="accent-signal"
                />
                <span className="flex flex-col">
                  <span className="font-bold">{PAYMENT_LABELS[method]}</span>
                  <span className={cn('font-mono text-xs', payment === method ? 'opacity-70' : 'text-muted-foreground')}>
                    {method === 'COD' ? 'Pay the J&T rider' : 'Payment instructions sent via SMS'}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        {formError && (
          <p role="alert" className="border border-signal p-3 font-mono text-sm text-signal">
            {formError}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="h-14 bg-signal text-base font-bold uppercase text-signal-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {pending ? 'Placing order…' : `Place order · ${formatPeso(subtotal + SHIPPING_FEE)}`}
        </button>
      </form>

      <aside aria-label="Order summary" className="flex h-fit flex-col border border-foreground bg-card lg:sticky lg:top-20">
        <h2 className="border-b border-foreground p-4 text-sm font-bold uppercase">Order summary</h2>
        <ul className="flex flex-col">
          {items.map((item) => (
            <li key={`${item.productId}-${item.color}-${item.size}`} className="flex justify-between gap-2 border-b border-border p-4 text-sm">
              <div>
                <p className="font-mono text-xs text-muted-foreground">{item.code}</p>
                <p className="font-bold uppercase">{item.name}</p>
                <p className="font-mono text-xs">{`${item.color} / ${item.size} × ${item.quantity}`}</p>
              </div>
              <p className="font-mono">{formatPeso(item.price * item.quantity)}</p>
            </li>
          ))}
        </ul>
        <dl className="flex flex-col gap-1 p-4 font-mono text-sm">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Subtotal</dt>
            <dd>{formatPeso(subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">J&T Shipping</dt>
            <dd>{formatPeso(SHIPPING_FEE)}</dd>
          </div>
          <div className="flex justify-between border-t border-foreground pt-2 text-base font-bold">
            <dt>Total</dt>
            <dd>{formatPeso(subtotal + SHIPPING_FEE)}</dd>
          </div>
        </dl>
      </aside>
    </div>
  )
}
