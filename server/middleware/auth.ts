import { verifySession } from '../utils/auth'

export default defineEventHandler((event) => {
  const url = event.path || ''
  const isApi = url.startsWith('/api/admin/')
  const isAdminPage = url === '/' || url.startsWith('/archive')
  if (!isApi && !isAdminPage) return

  const config = useRuntimeConfig()
  const cookie = getCookie(event, 'admin_session')
  const session = verifySession(cookie, config.sessionSecret)
  if (session) return

  if (isApi) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  }
  return sendRedirect(event, '/login', 302)
})
