'use client'

import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { toast } from 'sonner'
import { colorHex, formatPeso } from '@/lib/catalog'
import type { Product } from '@/lib/types'
import { cn } from '@/lib/utils'
import { useCart } from './cart-provider'

export function ProductCard({ product, priority }: { product: Product; priority?: boolean }) {
  const router = useRouter()
  const { addItem, replaceWith, setOpen } = useCart()
  const [color, setColor] = useState(product.colors[0])
  const [size, setSize] = useState<string | null>(null)
  const [sizeError, setSizeError] = useState(false)
  const soldOut = product.stock <= 0

  function buildItem() {
    if (!size) {
      setSizeError(true)
      return null
    }
    return {
      productId: product.id,
      code: product.code,
      name: product.name,
      price: product.price,
      color,
      size,
      quantity: 1,
      image: product.image_url,
    }
  }

  function handleAdd() {
    const item = buildItem()
    if (!item) return
    addItem(item)
    toast.success(`${product.code} · ${color} / ${size} added`)
    setOpen(true)
  }

  function handleBuyNow() {
    const item = buildItem()
    if (!item) return
    replaceWith(item)
    router.push('/checkout')
  }

  const sizeGroupId = `size-${product.id}`

  return (
    <article className="group flex flex-col border border-foreground bg-card">
      <div className="relative aspect-square overflow-hidden border-b border-foreground bg-muted">
        {product.image_url ? (
          <Image
            src={product.image_url}
            alt={`${product.name} t-shirt`}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            priority={priority}
            unoptimized={product.image_url.startsWith('data:')}
          />
        ) : (
          <div className="flex h-full items-center justify-center font-mono text-xs text-muted-foreground">
            {'NO IMAGE'}
          </div>
        )}
        <span className="absolute left-0 top-0 bg-foreground px-2 py-1 font-mono text-xs text-background">
          {product.code}
        </span>
        {soldOut ? (
          <span className="absolute right-0 top-0 bg-signal px-2 py-1 font-mono text-xs text-signal-foreground">
            {'SOLD OUT'}
          </span>
        ) : product.stock <= 5 ? (
          <span className="absolute right-0 top-0 bg-signal px-2 py-1 font-mono text-xs text-signal-foreground">
            {`${product.stock} LEFT`}
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col gap-4 p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-lg font-extrabold uppercase leading-tight tracking-tight text-balance">
            {product.name}
          </h3>
          <p className="shrink-0 font-mono text-base font-bold">{formatPeso(product.price)}</p>
        </div>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 font-mono text-xs text-muted-foreground">
            {'COLOR / '}
            <span className="text-foreground">{color.toUpperCase()}</span>
          </legend>
          <div className="flex gap-2">
            {product.colors.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                aria-pressed={color === c}
                aria-label={c}
                className={cn(
                  'size-8 border border-foreground/30 transition-shadow',
                  color === c && 'ring-2 ring-foreground ring-offset-2 ring-offset-card',
                )}
                style={{ backgroundColor: colorHex(c) }}
              />
            ))}
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-2" aria-describedby={sizeError ? `${sizeGroupId}-err` : undefined}>
          <legend className="mb-2 font-mono text-xs text-muted-foreground">{'SIZE'}</legend>
          <div className="grid grid-cols-5 gap-1">
            {product.sizes.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  setSize(s)
                  setSizeError(false)
                }}
                aria-pressed={size === s}
                className={cn(
                  'h-9 border font-mono text-sm transition-colors',
                  size === s
                    ? 'border-foreground bg-foreground text-background'
                    : 'border-border bg-background hover:border-foreground',
                )}
              >
                {s}
              </button>
            ))}
          </div>
          {sizeError && (
            <p id={`${sizeGroupId}-err`} role="alert" className="font-mono text-xs text-signal">
              {'Select a size first.'}
            </p>
          )}
        </fieldset>

        <div className="mt-auto grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleAdd}
            disabled={soldOut}
            className="h-11 border border-foreground text-sm font-bold uppercase transition-colors hover:bg-foreground hover:text-background disabled:cursor-not-allowed disabled:opacity-40"
          >
            Add to cart
          </button>
          <button
            type="button"
            onClick={handleBuyNow}
            disabled={soldOut}
            className="h-11 bg-signal text-sm font-bold uppercase text-signal-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Buy now
          </button>
        </div>
      </div>
    </article>
  )
}
