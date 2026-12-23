'use client'

import { useActionState, useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { createProductAction, type CreateProductState } from '@/app/admin/actions'
import { COLLECTION_OPTIONS, COLOR_OPTIONS, SIZES } from '@/lib/catalog'
import { ProductImageUploader } from '@/components/admin/product-image-uploader'

const inputClass =
  'h-10 w-full rounded-xl border border-zinc-800 bg-zinc-950/80 px-3.5 text-sm text-zinc-100 placeholder:text-zinc-600 transition-all outline-none focus:border-zinc-500 focus:ring-2 focus:ring-white/10'

function getNextProductCode(currentCode: string): string {
  const match = currentCode.match(/^(.*?)(\d+)$/)
  if (!match) return currentCode
  const [, prefix, digits] = match
  const nextNumber = String(Number(digits) + 1).padStart(digits.length, '0')
  return `${prefix}${nextNumber}`
}

interface DraftProductSnapshot {
  code: string
  name: string
  price: number
  is_live: boolean
  collection: string
}

export function AddProductForm({ nextCode }: { nextCode: string }) {
  const formRef = useRef<HTMLFormElement>(null)
  const draftRef = useRef<DraftProductSnapshot | null>(null)
  const lastDispatchedSuccessRef = useRef<string | null>(null)
  const [currentCode, setCurrentCode] = useState(nextCode)
  const [imageUrl, setImageUrl] = useState('')
  const [state, action, pending] = useActionState<CreateProductState, FormData>(createProductAction, null)

  useEffect(() => {
    setCurrentCode(nextCode)
  }, [nextCode])

  function handleSubmitCapture(event: React.FormEvent<HTMLFormElement>) {
    const formData = new FormData(event.currentTarget)
    draftRef.current = {
      code: currentCode,
      name: String(formData.get('name') ?? '').trim(),
      price: Number(formData.get('price') ?? 0),
      is_live: formData.get('is_live') === 'on',
      collection: String(formData.get('collection') ?? 'core'),
    }
  }

  useEffect(() => {
    if (state?.success && state.success !== lastDispatchedSuccessRef.current) {
      lastDispatchedSuccessRef.current = state.success
      toast.success(state.success)

      const draft = draftRef.current
      if (draft) {
        window.dispatchEvent(
          new CustomEvent('aura-product-created', {
            detail: {
              id: `temp-${Date.now()}`,
              code: draft.code,
              product_code: draft.code,
              name: draft.name,
              price: draft.price,
              is_live: draft.is_live,
              collection: draft.collection,
              image_url: imageUrl,
            },
          })
        )
        setCurrentCode((prev) => getNextProductCode(prev))
        draftRef.current = null
      }

      setImageUrl('')
      formRef.current?.reset()
    }
  }, [state, imageUrl])

  return (
    <section
      aria-labelledby="add-heading"
      className="flex h-fit flex-col overflow-hidden rounded-2xl border border-zinc-800/90 bg-zinc-900/70 text-zinc-100 shadow-xl shadow-black/20 backdrop-blur-md lg:sticky lg:top-6"
    >
      <div className="flex items-center justify-between border-b border-zinc-800/80 px-5 py-4">
        <div>
          <h2 id="add-heading" className="text-sm font-semibold tracking-tight text-white">
            Create Product
          </h2>
          <p className="text-xs text-zinc-400">Publish a new SKU to the catalog</p>
        </div>
        <span className="rounded-full border border-indigo-400/20 bg-indigo-500/10 px-3 py-1 font-mono text-[11px] font-medium text-indigo-300">
          {currentCode}
        </span>
      </div>

      <form ref={formRef} action={action} onSubmit={handleSubmitCapture} className="flex flex-col gap-4 p-5">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="name" className="text-xs font-medium text-zinc-300">
            Product Title
          </label>
          <input
            id="name"
            name="name"
            placeholder="e.g. Aura Core Heavy Tee"
            required
            maxLength={80}
            className={inputClass}
          />
        </div>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 text-xs font-medium text-zinc-300">Collection</legend>
          <div className="grid grid-cols-3 gap-2">
            {COLLECTION_OPTIONS.map((col) => (
              <label
                key={col.value}
                className="flex cursor-pointer items-center justify-center rounded-xl border border-zinc-800 bg-zinc-950/70 px-2 py-2 text-center text-[11px] font-medium text-zinc-300 transition-all hover:border-zinc-600 has-checked:border-white has-checked:bg-white has-checked:text-zinc-950"
              >
                <input
                  type="radio"
                  name="collection"
                  value={col.value}
                  defaultChecked={col.value === 'core'}
                  className="sr-only"
                />
                {col.label}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="price" className="text-xs font-medium text-zinc-300">
              Price (PHP)
            </label>
            <input
              id="price"
              name="price"
              type="number"
              min="1"
              step="0.01"
              placeholder="1190"
              required
              className={inputClass}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="stock" className="text-xs font-medium text-zinc-300">
              Stock Qty
            </label>
            <input
              id="stock"
              name="stock"
              type="number"
              min="0"
              step="1"
              required
              defaultValue={20}
              className={inputClass}
            />
          </div>
        </div>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 text-xs font-medium text-zinc-300">Colorways</legend>
          <div className="flex flex-wrap gap-2">
            {COLOR_OPTIONS.map((c) => (
              <label
                key={c.name}
                className="flex cursor-pointer items-center gap-2 rounded-full border border-zinc-800 bg-zinc-950/70 px-3 py-1.5 text-xs font-medium text-zinc-300 transition-all hover:border-zinc-600 has-checked:border-white has-checked:bg-white has-checked:text-zinc-950"
              >
                <input
                  type="checkbox"
                  name="colors"
                  value={c.name}
                  defaultChecked={c.name === 'Black' || c.name === 'White'}
                  className="sr-only"
                />
                <span
                  className="h-2.5 w-2.5 rounded-full border border-black/20"
                  style={{ backgroundColor: c.hex }}
                  aria-hidden="true"
                />
                {c.name}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 text-xs font-medium text-zinc-300">Available Sizes</legend>
          <div className="grid grid-cols-5 gap-2">
            {SIZES.map((s) => (
              <label
                key={s}
                className="flex cursor-pointer items-center justify-center rounded-xl border border-zinc-800 bg-zinc-950/70 py-2 font-mono text-xs font-medium text-zinc-300 transition-all hover:border-zinc-600 has-checked:border-white has-checked:bg-white has-checked:text-zinc-950"
              >
                <input type="checkbox" name="sizes" value={s} defaultChecked className="sr-only" />
                {s}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-zinc-300">
            Artwork / Mockup (PNG, JPG, WEBP · Direct Upload)
          </span>
          <input type="hidden" name="image_url" value={imageUrl} />
          <div className="rounded-xl border border-dashed border-zinc-700 bg-zinc-950/50 p-3">
            <ProductImageUploader onUploaded={(url) => setImageUrl(url)} />
            {imageUrl && (
              <div className="mt-2.5 flex items-center gap-2.5 rounded-lg border border-zinc-800 bg-zinc-900/80 p-2">
                <img
                  src={imageUrl}
                  alt="Uploaded mockup preview"
                  className="h-10 w-10 rounded-md object-cover"
                />
                <span className="truncate text-[11px] text-emerald-400">Image ready to publish</span>
              </div>
            )}
          </div>
        </div>

        <label className="flex cursor-pointer items-center justify-between rounded-xl border border-zinc-800/80 bg-zinc-950/50 px-3.5 py-2.5 text-xs font-medium text-zinc-200">
          <span>Publish live immediately</span>
          <input type="checkbox" name="is_live" defaultChecked className="h-4 w-4 rounded accent-indigo-500" />
        </label>

        {state?.error && (
          <p role="alert" className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
            {state.error}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="mt-1 h-11 cursor-pointer rounded-xl bg-white text-xs font-semibold text-zinc-950 shadow-sm transition-all hover:bg-zinc-200 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending ? 'Saving SKU…' : `Create ${currentCode}`}
        </button>
      </form>
    </section>
  )
}