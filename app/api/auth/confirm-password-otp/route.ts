import crypto from 'node:crypto'
import { NextResponse } from 'next/server'
import { createClient, createServiceClient } from '@/lib/supabase/server'

export async function POST(req: Request) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 })
  }

  const { password, confirmPassword, otp } = await req.json()

  if (!password || password.length < 8) {
    return NextResponse.json({ error: 'Password must be at least 8 characters.' }, { status: 400 })
  }
  if (password !== confirmPassword) {
    return NextResponse.json({ error: 'Passwords do not match.' }, { status: 400 })
  }
  if (!otp || typeof otp !== 'string') {
    return NextResponse.json({ error: 'OTP code is required.' }, { status: 400 })
  }

  const savedHash = user.user_metadata?.reset_otp_hash as string | undefined
  const expiresAt = Number(user.user_metadata?.reset_otp_expires_at ?? 0)
  const incomingHash = crypto.createHash('sha256').update(otp.trim()).digest('hex')

  if (!savedHash || Date.now() > expiresAt) {
    return NextResponse.json({ error: 'OTP has expired. Please request a new code.' }, { status: 400 })
  }
  if (incomingHash !== savedHash) {
    return NextResponse.json({ error: 'Invalid OTP code.' }, { status: 400 })
  }

  const service = createServiceClient()
  if (!service) {
    return NextResponse.json({ error: 'Service client unavailable.' }, { status: 500 })
  }

  const { error } = await service.auth.admin.updateUserById(user.id, {
    password,
    user_metadata: {
      ...user.user_metadata,
      must_change_password: false,
      reset_otp_hash: null,
      reset_otp_expires_at: null,
    },
  })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 })
  }

  return NextResponse.json({ ok: true })
}