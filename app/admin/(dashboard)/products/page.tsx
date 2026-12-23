import { AddProductForm } from '@/components/admin/add-product-form'
import { LiveProductManager } from '@/components/admin/live-product-manager'
import { requireAdminPage } from '@/lib/admin-auth'
import { adminListProducts, adminNextProductCode } from '@/lib/data'
import { toggleLiveAction, deleteProductAction } from '@/app/admin/actions'

export const dynamic = 'force-dynamic'

export default async function AdminProductsPage() {
  await requireAdminPage()
  const [products, nextCode] = await Promise.all([
    adminListProducts(),
    adminNextProductCode(),
  ])

  return (
    <div className="grid gap-8 lg:grid-cols-[360px_1fr]">
      <AddProductForm nextCode={nextCode} />
      <LiveProductManager
        initialProducts={products}
        onToggleLiveAction={toggleLiveAction}
        onDeleteAction={deleteProductAction}
      />
    </div>
  )
}