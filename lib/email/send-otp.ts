export async function sendOtpEmail(to: string, otp: string) {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) {
    throw new Error('Missing RESEND_API_KEY environment variable.')
  }

  const html = `
    <div style="background:#09090b;padding:32px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
      <div style="max-width:480px;margin:0 auto;background:#111114;border:1px solid #27272a;border-radius:16px;overflow:hidden;">
        <div style="background:#000000;padding:24px;text-align:center;border-bottom:1px solid #27272a;">
          <span style="display:inline-block;background:#ffffff;color:#09090b;font-weight:800;font-size:14px;padding:6px 10px;border-radius:8px;margin-right:8px;">AV</span>
          <span style="color:#ffffff;font-weight:700;letter-spacing:0.18em;font-size:16px;">AURA VESSEL</span>
        </div>
        <div style="padding:28px 24px;color:#e4e4e7;">
          <h2 style="margin:0 0 12px;font-size:18px;color:#ffffff;">Security Verification Code</h2>
          <p style="margin:0 0 20px;font-size:14px;color:#a1a1aa;">Hi, here is your one-time security code to confirm your password reset:</p>
          <div style="background:#18181b;border:1px solid #3f3f46;border-radius:12px;padding:18px;text-align:center;margin-bottom:20px;">
            <span style="font-size:32px;font-weight:700;letter-spacing:0.25em;color:#ffffff;">${otp}</span>
          </div>
          <p style="margin:0;font-size:12px;color:#71717a;">If you did not request this, please ignore this email or contact your Super Admin.</p>
        </div>
        <div style="padding:14px 24px;background:#09090b;text-align:center;font-size:11px;color:#52525b;">
          This is a system-generated message from AURA Vessel (auravesselph.com). Please do not reply.
        </div>
      </div>
    </div>
  `

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: 'AURA Vessel <no-reply@auravesselph.com>',
      to: [to],
      subject: `${otp} is your AURA Vessel security code`,
      html,
    }),
  })

  if (!res.ok) {
    const errText = await res.text()
    throw new Error(`Resend failed: ${errText}`)
  }
}