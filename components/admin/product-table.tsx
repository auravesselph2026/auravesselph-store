'use client'

export interface ProductRow {
  id: string
  product_code?: string | null
  code?: string | null
  name: string
  price: number
  is_live: boolean
}

interface ProductTableProps {
  products: ProductRow[]
  isPending: boolean
  activeActionId: string | null
  onToggleLive: (product: ProductRow) => void
  onDelete: (product: ProductRow) => void
}

export function ProductTable({
  products,
  isPending,
  activeActionId,
  onToggleLive,
  onDelete,
}: ProductTableProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-zinc-800/90 bg-zinc-900/70 shadow-xl shadow-black/20 backdrop-blur-md">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-zinc-800/90 bg-zinc-950/60 text-[11px] font-medium tracking-wider text-zinc-400 uppercase">
              <th className="px-5 py-3.5">SKU</th>
              <th className="px-5 py-3.5">Product</th>
              <th className="px-5 py-3.5">Price</th>
              <th className="px-5 py-3.5">Visibility</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/70">
            {products.map((product) => {
              const isToggling = isPending && activeActionId === `live-${product.id}`
              const isDeleting = isPending && activeActionId === `del-${product.id}`
              const displayCode = product.product_code || product.code || '—'

              return (
                <tr key={product.id} className="transition-colors hover:bg-white/[0.03]">
                  <td className="px-5 py-4 font-mono text-xs text-zinc-400">{displayCode}</td>
                  <td className="px-5 py-4 font-medium text-white">{product.name}</td>
                  <td className="px-5 py-4 font-mono text-xs text-zinc-200">
                    ₱{Number(product.price).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="px-5 py-4">
                    {product.is_live ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-400">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                        Live
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-800/70 px-2.5 py-1 text-[11px] font-medium text-zinc-400">
                        <span className="h-1.5 w-1.5 rounded-full bg-zinc-500" />
                        Hidden
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        disabled={isToggling || isDeleting}
                        onClick={() => onToggleLive(product)}
                        className="cursor-pointer rounded-lg border border-zinc-700 bg-zinc-950/70 px-3 py-1.5 text-xs font-medium text-zinc-200 transition-all hover:border-zinc-500 hover:bg-zinc-800 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isToggling ? 'Updating…' : product.is_live ? 'Hide' : 'Go Live'}
                      </button>

                      <button
                        type="button"
                        disabled={isToggling || isDeleting}
                        onClick={() => onDelete(product)}
                        className="cursor-pointer rounded-lg border border-rose-500/20 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 transition-all hover:border-rose-500/40 hover:bg-rose-500 hover:text-white active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isDeleting ? 'Removing…' : 'Delete'}
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}