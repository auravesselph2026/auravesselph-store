import { PAYMENT_LABELS, formatPeso } from '@/lib/catalog'
import type { Invoice } from '@/lib/types'

export function InvoiceView({ invoice }: { invoice: Invoice }) {
  const issued = new Date(invoice.created_at).toLocaleString('en-PH', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Manila',
  })

  return (
    <article
      id="digital-invoice"
      aria-labelledby="invoice-heading"
      className="flex flex-col border border-foreground bg-card text-card-foreground"
    >
      <header className="flex flex-col gap-4 border-b border-foreground p-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <p className="text-2xl font-black uppercase tracking-tighter">Aura Vessel</p>
          <p className="font-mono text-xs text-muted-foreground">{'Marilao, Bulacan, Philippines'}</p>
        </div>
        <div className="flex flex-col gap-1 sm:items-end">
          <h2 id="invoice-heading" className="font-mono text-xs text-muted-foreground">
            {'DIGITAL INVOICE'}
          </h2>
          <p className="font-mono text-lg font-bold">{invoice.invoice_number}</p>
          <p className="font-mono text-xs text-muted-foreground">{issued}</p>
        </div>
      </header>

      <section className="grid gap-6 border-b border-foreground p-6 sm:grid-cols-2">
        <div className="flex flex-col gap-1 text-sm leading-relaxed">
          <h3 className="mb-1 font-mono text-xs text-muted-foreground">{'DELIVER TO'}</h3>
          <p className="font-bold">{invoice.customer_name}</p>
          <p className="font-mono">{invoice.mobile}</p>
          <p>{invoice.street}</p>
          <p>{`Brgy. ${invoice.barangay}, ${invoice.city}`}</p>
          <p>{`${invoice.province}, ${invoice.region}`}</p>
        </div>
        <div className="flex flex-col gap-1 text-sm leading-relaxed">
          <h3 className="mb-1 font-mono text-xs text-muted-foreground">{'PAYMENT & SHIPPING'}</h3>
          <p className="font-bold">{PAYMENT_LABELS[invoice.payment_method]}</p>
          <p>{'J&T Express · Pickup from Marilao, Bulacan'}</p>
          <p className="font-mono">
            {invoice.tracking_number ? `Tracking: ${invoice.tracking_number}` : 'Tracking: being assigned'}
          </p>
        </div>
      </section>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <caption className="sr-only">Order items</caption>
          <thead>
            <tr className="border-b border-foreground font-mono text-xs text-muted-foreground">
              <th scope="col" className="p-3 pl-6 text-left font-normal">ITEM</th>
              <th scope="col" className="p-3 text-left font-normal">VARIANT</th>
              <th scope="col" className="p-3 text-right font-normal">QTY</th>
              <th scope="col" className="p-3 pr-6 text-right font-normal">AMOUNT</th>
            </tr>
          </thead>
          <tbody>
            {invoice.items.map((line) => (
              <tr key={`${line.product_id}-${line.color}-${line.size}`} className="border-b border-border">
                <td className="p-3 pl-6">
                  <p className="font-mono text-xs text-muted-foreground">{line.code}</p>
                  <p className="font-bold uppercase">{line.name}</p>
                </td>
                <td className="p-3 font-mono">{`${line.color} / ${line.size}`}</td>
                <td className="p-3 text-right font-mono">{line.quantity}</td>
                <td className="p-3 pr-6 text-right font-mono">{formatPeso(line.unit_price * line.quantity)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <dl className="ml-auto flex w-full max-w-xs flex-col gap-1 p-6 font-mono text-sm">
        <div className="flex justify-between">
          <dt className="text-muted-foreground">Subtotal</dt>
          <dd>{formatPeso(invoice.subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted-foreground">Shipping</dt>
          <dd>{formatPeso(invoice.shipping_fee)}</dd>
        </div>
        <div className="flex justify-between border-t border-foreground pt-2 text-base font-bold">
          <dt>{invoice.payment_method === 'COD' ? 'Amount due on delivery' : 'Total'}</dt>
          <dd>{formatPeso(invoice.total)}</dd>
        </div>
      </dl>
    </article>
  )
}
