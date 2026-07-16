import { createHmac, timingSafeEqual } from 'node:crypto'

export type SessionPayload = { admin: true, exp: number }

function b64url(buf: Buffer | string) {
  return Buffer.from(buf).toString('base64').replace(/=+$/,'').replace(/\+/g,'-').replace(/\//g,'_')
}
function b64urlDecode(s: string) {
  s = s.replace(/-/g,'+').replace(/_/g,'/')
  while (s.length % 4) s += '='
  return Buffer.from(s, 'base64')
}

export function signSession(payload: SessionPayload, secret: string) {
  const body = b64url(JSON.stringify(payload))
  const sig = b64url(createHmac('sha256', secret).update(body).digest())
  return `${body}.${sig}`
}

export function verifySession(cookie: string | undefined, secret: string): SessionPayload | null {
  if (!cookie) return null
  const parts = cookie.split('.')
  if (parts.length !== 2) return null
  const [body, sig] = parts
  const expected = createHmac('sha256', secret).update(body).digest()
  const got = b64urlDecode(sig)
  if (expected.length !== got.length) return null
  if (!timingSafeEqual(expected, got)) return null
  try {
    const payload = JSON.parse(b64urlDecode(body).toString('utf8')) as SessionPayload
    if (!payload.admin || typeof payload.exp !== 'number') return null
    if (Date.now() > payload.exp) return null
    return payload
  } catch {
    return null
  }
}

export function constantTimeEqual(a: string, b: string) {
  const ba = Buffer.from(a)
  const bb = Buffer.from(b)
  if (ba.length !== bb.length) return false
  return timingSafeEqual(ba, bb)
}
