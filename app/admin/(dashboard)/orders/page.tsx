import { Search } from 'lucide-react'
import { InvoiceLedger } from '@/components/admin/invoice-ledger'
import { requireAdminPage } from '@/lib/admin-auth'
import { adminListInvoices } from '@/lib/data'

export const dynamic = 'force-dynamic'

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  await requireAdminPage()
  const { q = '' } = await searchParams
  const query = q.slice(0, 40)
  const invoices = await adminListInvoices(query)

  return (
    <section aria-labelledby="ledger-heading" className="flex flex-col gap-4">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-1">
          <h1 id="ledger-heading" className="text-2xl font-black uppercase tracking-tighter">
            Invoice & order ledger
          </h1>
          <p className="font-mono text-xs text-muted-foreground">
            {`${invoices.length} result${invoices.length === 1 ? '' : 's'}${query ? ` for "${query}"` : ''}`}
          </p>
        </div>
        <form role="search" className="flex w-full max-w-md">
          <label htmlFor="q" className="sr-only">Search by invoice number or product code</label>
          <input
            id="q"
            name="q"
            defaultValue={query}
            placeholder="AV-1226-008-BLK-001 or AV-1226-012"
            className="h-10 flex-1 border border-foreground bg-card px-3 font-mono text-sm outline-none"
          />
          <button type="submit" className="flex h-10 items-center gap-2 bg-foreground px-4 text-sm font-bold uppercase text-background">
            <Search className="size-4" aria-hidden="true" />
            Search
          </button>
        </form>
      </div>
      <InvoiceLedger invoices={invoices} />
    </section>
  )
}
