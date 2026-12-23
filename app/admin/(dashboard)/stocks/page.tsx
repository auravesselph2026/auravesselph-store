import Link from 'next/link'
import { redirect } from 'next/navigation'
import { requireAdminPage } from '@/lib/admin-auth'
import { createClient } from '@/lib/supabase/server' // palitan kung iba ang export name
import { canAccess } from '@/lib/auth/rbac'

export default async function StocksPage() {
  const session = await requireAdminPage()
  if (!canAccess(session.role, 'stocks')) redirect('/admin')

  const supabase = await createClient()
  const { data: products } = await supabase
    .from('products')
    .select('id, name, collection, stock_qty, price, is_live')
    .order('stock_qty', { ascending: true })

  const items = products ?? []
  const totalUnits = items.reduce((sum, p) => sum + Number(p.stock_qty ?? 0), 0)
  const lowStock = items.filter((p) => p.stock_qty > 0 && p.stock_qty <= 5).length
  const outOfStock = items.filter((p) => p.stock_qty <= 0).length
  const healthy = items.filter((p) => p.stock_qty > 5).length

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="font-mono text-[11px] font-medium tracking-widest text-amber-400 uppercase">
            Inventory Control
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-white">Stocks & Restock Monitor</h1>
          <p className="mt-1 text-xs text-zinc-400">
            Track real-time stock quantities, low-stock warnings, and storefront availability.
          </p>
        </div>
        {canAccess(session.role, 'products') && (
          <Link
            href="/admin/products"
            className="w-fit rounded-xl bg-white px-4 py-2 text-xs font-semibold text-zinc-950 transition hover:bg-zinc-200"
          >
            + Add New SKU
          </Link>
        )}
      </div>

      {/* Stock Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5">
          <p className="text-xs text-zinc-400">Total Units on Hand</p>
          <p className="mt-2 text-2xl font-bold text-white">{totalUnits}</p>
        </div>
        <div className="rounded-2xl border border-emerald-500/20 bg-zinc-900/70 p-5">
          <p className="text-xs text-zinc-400">Healthy Stock (&gt; 5)</p>
          <p className="mt-2 text-2xl font-bold text-emerald-400">{healthy}</p>
        </div>
        <div className="rounded-2xl border border-amber-500/20 bg-zinc-900/70 p-5">
          <p className="text-xs text-zinc-400">Low Stock (1–5)</p>
          <p className="mt-2 text-2xl font-bold text-amber-300">{lowStock}</p>
        </div>
        <div className="rounded-2xl border border-rose-500/20 bg-zinc-900/70 p-5">
          <p className="text-xs text-zinc-400">Out of Stock</p>
          <p className="mt-2 text-2xl font-bold text-rose-400">{outOfStock}</p>
        </div>
      </div>

      {/* Inventory Table with Health Bar */}
      <section className="overflow-hidden rounded-2xl border border-zinc-800/90 bg-zinc-900/70">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-zinc-800 bg-zinc-950/60 text-[10px] tracking-wider text-zinc-500 uppercase">
              <tr>
                <th className="px-5 py-3.5">Product</th>
                <th className="px-5 py-3.5">Collection</th>
                <th className="px-5 py-3.5">Visibility</th>
                <th className="px-5 py-3.5">Stock Health</th>
                <th className="px-5 py-3.5 text-right">Qty</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {items.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-zinc-500">
                    No products in inventory yet.
                  </td>
                </tr>
              ) : (
                items.map((item) => {
                  const pct = Math.min(100, Math.round((Number(item.stock_qty) / 30) * 100))
                  const barColor =
                    item.stock_qty <= 0
                      ? 'bg-rose-500'
                      : item.stock_qty <= 5
                        ? 'bg-amber-400'
                        : 'bg-emerald-400'
                  const badge =
                    item.stock_qty <= 0
                      ? 'Out of Stock'
                      : item.stock_qty <= 5
                        ? 'Low Stock'
                        : 'In Stock'

                  return (
                    <tr key={item.id} className="text-zinc-300 hover:bg-zinc-800/30">
                      <td className="px-5 py-3.5 font-medium text-white">{item.name}</td>
                      <td className="px-5 py-3.5 capitalize text-zinc-400">{item.collection}</td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium ${
                            item.is_live
                              ? 'bg-emerald-500/10 text-emerald-400'
                              : 'bg-zinc-800 text-zinc-400'
                          }`}
                        >
                          {item.is_live ? 'Live' : 'Hidden'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="h-1.5 w-24 overflow-hidden rounded-full bg-zinc-800">
                            <div className={`h-full rounded-full ${barColor}`} style={{ width: `${pct}%` }} />
                          </div>
                          <span className="text-[10px] text-zinc-400">{badge}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono font-semibold text-white">
                        {item.stock_qty}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}