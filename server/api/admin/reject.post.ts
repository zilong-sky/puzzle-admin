import { sql } from '@vercel/postgres'
import { del } from '@vercel/blob'

export default defineEventHandler(async (event) => {
  const { id, reason } = await readBody<{ id?: string | number, reason?: string }>(event) || {}
  if (!id) throw createError({ statusCode: 400, statusMessage: 'id required' })

  const { rows } = await sql`
    SELECT blob_pathname FROM cloud_images WHERE id = ${id as any} AND status = 'pending'
  `
  if (rows.length === 0) throw createError({ statusCode: 404, statusMessage: 'Not found or not pending' })

  const pathname = rows[0].blob_pathname as string | null
  if (pathname) {
    try { await del(pathname, { token: process.env.BLOB_READ_WRITE_TOKEN }) } catch {}
  }
  await sql`
    UPDATE cloud_images
    SET status = 'rejected', reject_reason = ${reason || ''}, reviewed_at = NOW()
    WHERE id = ${id as any}
  `
  return { ok: true }
})
