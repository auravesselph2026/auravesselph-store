import { NextResponse } from 'next/server'
import { requireAdminAction } from '@/lib/admin-auth'
import { createServiceClient } from '@/lib/supabase/server'

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireAdminAction()
  if (!session || session.role !== 'super_admin') {
    return NextResponse.json({ error: 'Forbidden: Super Admin only.' }, { status: 403 })
  }

  const { id } = await context.params
  const { tempPassword } = await req.json()
  if (!tempPassword || typeof tempPassword !== 'string' || tempPassword.length < 8) {
    return NextResponse.json({ error: 'Temporary password must be at least 8 characters.' }, { status: 400 })
  }

  const service = createServiceClient()
  if (!service) {
    return NextResponse.json({ error: 'Service client unavailable.' }, { status: 500 })
  }

  const { error } = await service.auth.admin.updateUserById(id, {
    password: tempPassword,
    user_metadata: { must_change_password: true },
  })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 })
  }

  return NextResponse.json({ ok: true })
}