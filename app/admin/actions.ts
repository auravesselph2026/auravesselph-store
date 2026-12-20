'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { requireAdminAction } from '@/lib/admin-auth'
import { INVOICE_STATUSES } from '@/lib/catalog'
import {
  adminCreateProduct,
  adminDeleteProduct,
  adminSetLive,
  adminUpdateInvoiceStatus,
} from '@/lib/data'
import { isDemoMode } from '@/lib/supabase/env'
import { createClient } from '@/lib/supabase/server'
import type { InvoiceStatus } from '@/lib/types'
import { productSchema } from '@/lib/validation'

const MAX_IMAGE_BYTES = 4 * 1024 * 1024
const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp']

export type CreateProductState = { error?: string; success?: string } | null

export async function createProductAction(
  _prev: CreateProductState,
  formData: FormData,
): Promise<CreateProductState> {
  await requireAdminAction()

  const parsed = productSchema.safeParse({
    name: formData.get('name'),
    price: formData.get('price'),
    colors: formData.getAll('colors'),
    sizes: formData.getAll('sizes'),
    stock: formData.get('stock'),
    is_live: formData.get('is_live') === 'on',
    collection: formData.get('collection') ?? 'core',
  })
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Invalid product details.' }
  }

  const file = formData.get('image')
  let image: File | null = null
  if (file instanceof File && file.size > 0) {
    if (!IMAGE_TYPES.includes(file.type)) return { error: 'Image must be PNG, JPG, or WEBP.' }
    if (file.size > MAX_IMAGE_BYTES) return { error: 'Image must be 4 MB or smaller.' }
    image = file
  }

  try {
    const product = await adminCreateProduct(parsed.data, image)
    revalidatePath('/admin')
    revalidatePath('/')
    return { success: `${product.code} created.` }
  } catch (error) {
    console.error('Create product failed', error)
    return { error: 'Could not create product. Please try again.' }
  }
}

export async function toggleLiveAction(id: string, isLive: boolean) {
  await requireAdminAction()
  await adminSetLive(id, isLive)
  revalidatePath('/admin')
  revalidatePath('/')
}

export async function deleteProductAction(id: string) {
  await requireAdminAction()
  await adminDeleteProduct(id)
  revalidatePath('/admin')
  revalidatePath('/')
}

export async function updateInvoiceStatusAction(id: string, status: InvoiceStatus) {
  await requireAdminAction()
  if (!INVOICE_STATUSES.some((s) => s.value === status)) throw new Error('Invalid status')
  await adminUpdateInvoiceStatus(id, status)
  revalidatePath('/admin/orders')
}

export async function signOutAction() {
  if (!isDemoMode) {
    const supabase = await createClient()
    await supabase.auth.signOut()
  }
  redirect('/admin/login')
}
