import { Buffer } from 'node:buffer'
import process from 'node:process'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')

function createLocalEmailMiddleware(env) {
  const apiKey = env.RESEND_API_KEY || ''
  const recipientEmail = env.CONTACT_RECIPIENT_EMAIL || 'connect@madcons.com'
  const primaryFrom = env.RESEND_FROM_EMAIL || 'Madaarij Website <noreply@madcons.com>'
  const fallbackFrom = 'Madaarij Website <onboarding@resend.dev>'

  return async (req, res, next) => {
    const pathname = req.url?.split('?')[0]
    if (pathname !== '/api/send-email.php') {
      return next()
    }

    res.setHeader('Content-Type', 'application/json; charset=UTF-8')

    if (req.method === 'OPTIONS') {
      res.statusCode = 204
      return res.end()
    }

    if (req.method !== 'POST') {
      res.statusCode = 405
      return res.end(JSON.stringify({ success: false, error: 'Method not allowed.' }))
    }

    try {
      const chunks = []
      for await (const chunk of req) {
        chunks.push(chunk)
      }
      const rawBody = Buffer.concat(chunks).toString('utf8')
      const data = JSON.parse(rawBody || '{}')

      if (data.website) {
        res.statusCode = 200
        return res.end(JSON.stringify({ success: true, message: 'Message sent successfully.' }))
      }

      const name = String(data.name || '').replace(/[\r\n]+/g, ' ').trim()
      const email = String(data.email || '').replace(/[\r\n]+/g, '').trim()
      const phone = String(data.phone || '').replace(/[\r\n]+/g, ' ').trim()
      const message = String(data.message || '').trim()

      if (!name || name.length > 150) {
        res.statusCode = 400
        return res.end(JSON.stringify({ success: false, error: 'Please enter a valid full name.' }))
      }
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
        res.statusCode = 400
        return res.end(JSON.stringify({ success: false, error: 'Please enter a valid email address.' }))
      }
      if (!message || message.length > 5000) {
        res.statusCode = 400
        return res.end(JSON.stringify({ success: false, error: 'Please enter your message (up to 5000 characters).' }))
      }
      if (!apiKey) {
        res.statusCode = 500
        return res.end(JSON.stringify({ success: false, error: 'RESEND_API_KEY is not configured in .env.local.' }))
      }

      const displayPhone = phone || 'Not provided'
      const submittedAt = new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC'

      const payload = {
        from: primaryFrom,
        to: [recipientEmail],
        reply_to: email,
        subject: `New Inquiry from ${name} - Madaarij Website`,
        html: `
          <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;background:#FAF5EE;color:#0B132B;">
            <div style="background:#1C1E3D;color:#fff;padding:20px;border-bottom:4px solid #C88D2B;">
              <p style="margin:0;font-size:12px;color:#C88D2B;font-weight:bold;">MADAARIJ CONSULTING &amp; ADVISORY</p>
              <h2 style="margin:6px 0 0;">New Website Contact Inquiry</h2>
            </div>
            <div style="background:#fff;padding:20px;border:1px solid #E5D3B3;">
              <p><strong>Full Name:</strong> ${escapeHtml(name)}</p>
              <p><strong>Email:</strong> ${escapeHtml(email)}</p>
              <p><strong>Phone:</strong> ${escapeHtml(displayPhone)}</p>
              <p><strong>Submitted:</strong> ${escapeHtml(submittedAt)}</p>
              <hr style="border:none;border-top:1px solid #eee;margin:16px 0;" />
              <p><strong>Message:</strong></p>
              <p style="white-space:pre-wrap;">${escapeHtml(message)}</p>
            </div>
          </div>
        `,
        text: `Full Name: ${name}\nEmail: ${email}\nPhone: ${displayPhone}\nSubmitted: ${submittedAt}\n\nMessage:\n${message}`,
      }

      const sendToResend = async (bodyPayload) => {
        const response = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(bodyPayload),
        })
        const json = await response.json().catch(() => ({}))
        return { status: response.status, ok: response.ok, json }
      }

      let result = await sendToResend(payload)
      if (
        (result.status === 403 || result.status === 422) &&
        primaryFrom !== fallbackFrom &&
        String(result.json?.message || '').toLowerCase().includes('not verified')
      ) {
        result = await sendToResend({ ...payload, from: fallbackFrom })
      }

      if (!result.ok) {
        res.statusCode = result.status || 502
        return res.end(JSON.stringify({ success: false, error: result.json?.message || 'Failed to send email.' }))
      }

      res.statusCode = 200
      return res.end(JSON.stringify({ success: true, id: result.json?.id ?? null, message: 'Message sent successfully.' }))
    } catch (err) {
      res.statusCode = 500
      return res.end(JSON.stringify({ success: false, error: err instanceof Error ? err.message : 'Unexpected server error.' }))
    }
  }
}

function localEmailApiPlugin(env) {
  return {
    name: 'local-email-api',
    configureServer(server) {
      server.middlewares.use(createLocalEmailMiddleware(env))
    },
    configurePreviewServer(server) {
      server.middlewares.use(createLocalEmailMiddleware(env))
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react(), tailwindcss(), localEmailApiPlugin(env)],
  }
})
