import { NextResponse } from 'next/server'

const CONTACT_TO_EMAIL = process.env.CONTACT_TO_EMAIL ?? 'contact@recursa.in'
const RESEND_FROM_EMAIL =
  process.env.RESEND_FROM_EMAIL ?? 'Recursa Website <onboarding@resend.dev>'

const NEEDS = new Set(['SaaS', 'Web', 'Mobile', 'IoT', 'AI & Automation', 'Not sure'])
const TIMELINES = new Set([
  'As soon as possible',
  'In 1–3 months',
  'In 3–6 months',
  'Just exploring',
])

function isString(value: unknown): value is string {
  return typeof value === 'string'
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

export async function POST(request: Request) {
  let payload: unknown
  try {
    payload = await request.json()
  } catch {
    return NextResponse.json({ error: 'Request body must be valid JSON.' }, { status: 400 })
  }

  if (!payload || typeof payload !== 'object') {
    return NextResponse.json({ error: 'A project brief is required.' }, { status: 400 })
  }

  const body = payload as Record<string, unknown>
  const need = isString(body.need) ? body.need.trim() : ''
  const timeline = isString(body.timeline) ? body.timeline.trim() : ''
  const name = isString(body.name) ? body.name.trim() : ''
  const email = isString(body.email) ? body.email.trim() : ''
  const message = isString(body.message) ? body.message.trim() : ''

  if (!NEEDS.has(need) || !TIMELINES.has(timeline)) {
    return NextResponse.json(
      { error: 'Choose a valid option for need and timeline.' },
      { status: 400 },
    )
  }
  if (!name || name.length > 100) {
    return NextResponse.json(
      { error: 'Name is required and must be 100 characters or fewer.' },
      { status: 400 },
    )
  }
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 })
  }
  if (!message || message.length > 3000) {
    return NextResponse.json(
      { error: 'Message is required and must be 3,000 characters or fewer.' },
      { status: 400 },
    )
  }

  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) {
    return NextResponse.json(
      { error: 'Email service is not configured. Please write to contact@recursa.in.' },
      { status: 500 },
    )
  }

  const textBody = [
    `New project enquiry from ${name}`,
    '',
    `Name: ${name}`,
    `Email: ${email}`,
    `Need: ${need}`,
    `Timeline: ${timeline}`,
    '',
    'Message:',
    message,
  ].join('\n')

  const htmlBody = `
    <div style="font-family: ui-sans-serif, system-ui, sans-serif; color: #0e1013; line-height: 1.6; max-width: 600px;">
      <h2 style="margin: 0 0 16px; font-size: 20px;">New Project Enquiry</h2>
      <table style="border-collapse: collapse; width: 100%; margin-bottom: 20px;">
        <tr><td style="padding: 6px 0; color: #666; width: 100px;">Name</td><td style="padding: 6px 0;"><strong>${escapeHtml(name)}</strong></td></tr>
        <tr><td style="padding: 6px 0; color: #666;">Email</td><td style="padding: 6px 0;"><a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></td></tr>
        <tr><td style="padding: 6px 0; color: #666;">Need</td><td style="padding: 6px 0;">${escapeHtml(need)}</td></tr>
        <tr><td style="padding: 6px 0; color: #666;">Timeline</td><td style="padding: 6px 0;">${escapeHtml(timeline)}</td></tr>
      </table>
      <div style="padding: 14px 16px; background: #f6f4ef; border-left: 3px solid #ff5a1f; white-space: pre-wrap;">${escapeHtml(message)}</div>
    </div>
  `.trim()

  try {
    const resendResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: RESEND_FROM_EMAIL,
        to: [CONTACT_TO_EMAIL],
        reply_to: email,
        subject: `Project Enquiry from ${name} (${need})`,
        text: textBody,
        html: htmlBody,
      }),
    })

    if (!resendResponse.ok) {
      const errorText = await resendResponse.text()
      console.error('Resend API error:', resendResponse.status, errorText)
      return NextResponse.json(
        { error: 'Could not send your message right now. Please email contact@recursa.in.' },
        { status: 502 },
      )
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('Resend request failed:', err)
    return NextResponse.json(
      { error: 'Could not send your message right now. Please email contact@recursa.in.' },
      { status: 502 },
    )
  }
}
