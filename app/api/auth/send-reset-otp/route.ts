import crypto from 'node:crypto'
import { NextResponse } from 'next/server'
import { createClient, createServiceClient } from '@/lib/supabase/server'
import { sendOtpEmail } from '@/lib/email/send-otp' // i-match sa export name mo

export async function POST() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user || !user.email) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 })
  }

  const otp = crypto.randomInt(100000, 999999).toString()
  const otpHash = crypto.createHash('sha256').update(otp).digest('hex')
  const expiresAt = Date.now() + 10 * 60 * 1000 // 10 minutes

  const service = createServiceClient()
  if (!service) {
    return NextResponse.json({ error: 'Service client unavailable.' }, { status: 500 })
  }

  const { error: metaErr } = await service.auth.admin.updateUserById(user.id, {
    user_metadata: {
      ...user.user_metadata,
      reset_otp_hash: otpHash,
      reset_otp_expires_at: expiresAt,
    },
  })

  if (metaErr) {
    return NextResponse.json({ error: metaErr.message }, { status: 400 })
  }

  await sendOtpEmail(user.email, otp)
  return NextResponse.json({ ok: true, message: `OTP sent to ${user.email}` })
}