import { signSession, constantTimeEqual } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  const { password } = await readBody<{ password?: string }>(event) || {}
  const config = useRuntimeConfig()
  if (!password || !config.adminPassword || !constantTimeEqual(password, config.adminPassword)) {
    throw createError({ statusCode: 401, statusMessage: 'Invalid password' })
  }
  const exp = Date.now() + 7 * 86400_000
  const token = signSession({ admin: true, exp }, config.sessionSecret)
  setCookie(event, 'admin_session', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: true,
    path: '/',
    maxAge: 7 * 86400
  })
  return { ok: true }
})
