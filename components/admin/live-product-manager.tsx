'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState, useTransition } from 'react'
import { ProductTable, type ProductRow } from '@/components/admin/product-table'

interface LiveProductManagerProps {
  initialProducts: ProductRow[]
  onToggleLiveAction: (id: string, nextLive: boolean) => Promise<void>
  onDeleteAction: (id: string) => Promise<void>
}

export function LiveProductManager({
  initialProducts,
  onToggleLiveAction,
  onDeleteAction,
}: LiveProductManagerProps) {
  const router = useRouter()
  const [products, setProducts] = useState<ProductRow[]>(initialProducts)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const [activeActionId, setActiveActionId] = useState<string | null>(null)

  useEffect(() => {
    setProducts(initialProducts)
  }, [initialProducts])

  useEffect(() => {
    function handleCreated(event: Event) {
      const customEvent = event as CustomEvent<ProductRow>
      if (!customEvent.detail) return

      setProducts((prev) => {
        const exists = prev.some((p) => p.id === customEvent.detail.id)
        if (exists) return prev
        return [customEvent.detail, ...prev]
      })
      router.refresh()
    }

    window.addEventListener('aura-product-created', handleCreated)
    return () => window.removeEventListener('aura-product-created', handleCreated)
  }, [router])

  function handleToggleLive(product: ProductRow) {
    if (!onToggleLiveAction) {
      setErrorMsg('Toggle action is not connected.')
      return
    }

    const nextLive = !product.is_live
    const previousProducts = products
    setErrorMsg(null)
    setActiveActionId(`live-${product.id}`)
    setProducts((prev) =>
      prev.map((item) => (item.id === product.id ? { ...item, is_live: nextLive } : item))
    )

    startTransition(async () => {
      try {
        await onToggleLiveAction(product.id, nextLive)
        router.refresh()
      } catch (err: unknown) {
        setProducts(previousProducts)
        setErrorMsg(err instanceof Error ? err.message : 'Failed to update product status.')
      } finally {
        setActiveActionId(null)
      }
    })
  }

  function handleDelete(product: ProductRow) {
    if (!onDeleteAction) {
      setErrorMsg('Delete action is not connected.')
      return
    }

    const previousProducts = products
    setErrorMsg(null)
    setActiveActionId(`del-${product.id}`)
    setProducts((prev) => prev.filter((item) => item.id !== product.id))

    startTransition(async () => {
      try {
        await onDeleteAction(product.id)
        router.refresh()
      } catch (err: unknown) {
        setProducts(previousProducts)
        setErrorMsg(err instanceof Error ? err.message : 'Failed to delete product.')
      } finally {
        setActiveActionId(null)
      }
    })
  }

  const liveCount = products.filter((p) => p.is_live).length

  return (
    <section aria-labelledby="catalog-heading" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-800/80 bg-zinc-900/50 px-5 py-4 backdrop-blur-md">
        <div>
          <h1 id="catalog-heading" className="text-lg font-semibold tracking-tight text-white">
            Catalog & Inventory
          </h1>
          <p className="text-xs text-zinc-400">Manage live storefront items in real time</p>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
            {liveCount} Live
          </span>
          <span className="rounded-full border border-zinc-700/80 bg-zinc-800/70 px-3 py-1 text-xs font-medium text-zinc-300">
            {products.length} Total SKUs
          </span>
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-300"
        >
          {errorMsg}
        </div>
      )}

      <ProductTable
        products={products}
        isPending={isPending}
        activeActionId={activeActionId}
        onToggleLive={handleToggleLive}
        onDelete={handleDelete}
      />
    </section>
  )
}