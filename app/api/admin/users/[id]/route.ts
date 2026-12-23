import { NextResponse } from 'next/server'
import { requireAdminAction } from '@/lib/admin-auth'
import { createServiceClient } from '@/lib/supabase/server'

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireAdminAction()
  if (!session || session.role !== 'super_admin') {
    return NextResponse.json({ error: 'Forbidden: Super Admin only.' }, { status: 403 })
  }

  const { id } = await context.params
  const { fullName } = await req.json()
  if (!fullName || typeof fullName !== 'string') {
    return NextResponse.json({ error: 'Full name is required.' }, { status: 400 })
  }

  const service = createServiceClient()
  if (!service) {
    return NextResponse.json({ error: 'Service client unavailable.' }, { status: 500 })
  }

  const { error: authErr } = await service.auth.admin.updateUserById(id, {
    user_metadata: { full_name: fullName.trim() },
  })
  if (authErr) {
    return NextResponse.json({ error: authErr.message }, { status: 400 })
  }

  const { error: dbErr } = await service
    .from('profiles')
    .update({ full_name: fullName.trim() })
    .eq('id', id)

  if (dbErr) {
    return NextResponse.json({ error: dbErr.message }, { status: 400 })
  }

  return NextResponse.json({ ok: true })
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireAdminAction()
  if (!session || session.role !== 'super_admin') {
    return NextResponse.json({ error: 'Forbidden: Super Admin only.' }, { status: 403 })
  }

  const { id } = await context.params
  const currentUserId = 'userId' in session ? session.userId : session.id
  if (id === currentUserId) {
    return NextResponse.json({ error: 'You cannot delete your own Super Admin account.' }, { status: 400 })
  }

  const service = createServiceClient()
  if (!service) {
    return NextResponse.json({ error: 'Service client unavailable.' }, { status: 500 })
  }

  const { error } = await service.auth.admin.deleteUser(id)
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 })
  }

  await service.from('profiles').delete().eq('id', id)
  return NextResponse.json({ ok: true })
}