'use client'

import { useState } from 'react'
import { createBrowserClient } from '@supabase/ssr'

const MAX_BYTES = 8 * 1024 * 1024 // 8 MB

export function ProductImageUploader({ onUploaded }: { onUploaded: (url: string) => void }) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!url || !key) {
    return <p className="text-xs text-rose-400">Missing Supabase public env vars.</p>
  }

  const supabase = createBrowserClient(url, key)

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setError(null)

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Use JPG, PNG, or WEBP.')
      return
    }
    if (file.size > MAX_BYTES) {
      setError('Image must be 8 MB or smaller.')
      return
    }

    setUploading(true)
    const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg'
    const path = `products/${crypto.randomUUID()}.${ext}`

    const { error: uploadError } = await supabase.storage
      .from('product-images')
      .upload(path, file, { cacheControl: '3600', upsert: false })

    setUploading(false)
    if (uploadError) {
      setError(uploadError.message)
      return
    }

    const { data } = supabase.storage.from('product-images').getPublicUrl(path)
    onUploaded(data.publicUrl)
  }

  return (
    <div className="space-y-2">
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        disabled={uploading}
        className="cursor-pointer text-xs text-zinc-400 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-zinc-800 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-white hover:file:bg-zinc-700"
      />
      {uploading && <p className="text-xs text-neutral-400">Uploading directly to storage...</p>}
      {error && <p className="text-xs text-rose-400">{error}</p>}
    </div>
  )
}