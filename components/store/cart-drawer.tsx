'use client'

import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { Minus, Plus, X } from 'lucide-react'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { MAX_QTY_PER_LINE, SHIPPING_FEE, formatPeso } from '@/lib/catalog'
import { cartKey, useCart } from './cart-provider'

export function CartDrawer() {
  const router = useRouter()
  const { items, isOpen, setOpen, subtotal, setQuantity, removeItem } = useCart()

  return (
    <Sheet open={isOpen} onOpenChange={setOpen}>
      <SheetContent side="right" className="w-full gap-0 rounded-none bg-background p-0 sm:max-w-md">
        <SheetHeader className="border-b border-foreground p-4">
          <SheetTitle className="text-xl font-black uppercase tracking-tight">Your cart</SheetTitle>
          <SheetDescription className="font-mono text-xs">
            {items.length === 0 ? 'Nothing here yet.' : `${items.length} line item${items.length === 1 ? '' : 's'}`}
          </SheetDescription>
        </SheetHeader>

        <ul className="flex flex-1 flex-col overflow-y-auto">
          {items.map((item) => {
            const key = cartKey(item)
            return (
              <li key={key} className="flex gap-3 border-b border-border p-4">
                <div className="relative size-20 shrink-0 border border-foreground bg-muted">
                  {item.image && (
                    <Image
                      src={item.image}
                      alt=""
                      fill
                      sizes="80px"
                      className="object-cover"
                      unoptimized={item.image.startsWith('data:')}
                    />
                  )}
                </div>
                <div className="flex flex-1 flex-col gap-1">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-mono text-xs text-muted-foreground">{item.code}</p>
                      <p className="font-bold uppercase leading-tight">{item.name}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(key)}
                      className="p-1 text-muted-foreground hover:text-foreground"
                      aria-label={`Remove ${item.name} ${item.color} ${item.size}`}
                    >
                      <X className="size-4" />
                    </button>
                  </div>
                  <p className="font-mono text-xs">{`${item.color} / ${item.size}`}</p>
                  <div className="mt-auto flex items-center justify-between">
                    <div className="flex items-center border border-foreground">
                      <button
                        type="button"
                        className="flex size-8 items-center justify-center disabled:opacity-30"
                        onClick={() => setQuantity(key, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                        aria-label="Decrease quantity"
                      >
                        <Minus className="size-3" />
                      </button>
                      <span className="w-8 text-center font-mono text-sm" aria-live="polite">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        className="flex size-8 items-center justify-center disabled:opacity-30"
                        onClick={() => setQuantity(key, item.quantity + 1)}
                        disabled={item.quantity >= MAX_QTY_PER_LINE}
                        aria-label="Increase quantity"
                      >
                        <Plus className="size-3" />
                      </button>
                    </div>
                    <p className="font-mono text-sm font-bold">{formatPeso(item.price * item.quantity)}</p>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>

        <div className="flex flex-col gap-3 border-t border-foreground p-4">
          <dl className="flex flex-col gap-1 font-mono text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Subtotal</dt>
              <dd>{formatPeso(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">J&T Shipping</dt>
              <dd>{items.length ? formatPeso(SHIPPING_FEE) : '—'}</dd>
            </div>
            <div className="flex justify-between border-t border-border pt-2 text-base font-bold">
              <dt>Total</dt>
              <dd>{formatPeso(items.length ? subtotal + SHIPPING_FEE : 0)}</dd>
            </div>
          </dl>
          <button
            type="button"
            disabled={items.length === 0}
            onClick={() => {
              setOpen(false)
              router.push('/checkout')
            }}
            className="h-12 bg-signal font-bold uppercase text-signal-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Checkout
          </button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
