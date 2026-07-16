import { sql } from '@vercel/postgres'

export default defineEventHandler(async (event) => {
  const q = getQuery(event) as { code?: string, status?: string }
  if (q.code) {
    const { rows } = await sql`
      SELECT id, url, code, seq, uploader, fingerprint, uploaded_at, reviewed_at, status, reject_reason, width, height, piece_count
      FROM cloud_images
      WHERE code = ${q.code}
      LIMIT 1
    `
    return { items: rows }
  }
  if (q.status === 'approved') {
    const { rows } = await sql`
      SELECT id, url, code, seq, uploader, fingerprint, uploaded_at, reviewed_at, status, reject_reason, width, height, piece_count
      FROM cloud_images
      WHERE status = 'approved'
      ORDER BY reviewed_at DESC
      LIMIT 100
    `
    return { items: rows }
  }
  if (q.status === 'rejected') {
    const { rows } = await sql`
      SELECT id, url, code, seq, uploader, fingerprint, uploaded_at, reviewed_at, status, reject_reason, width, height, piece_count
      FROM cloud_images
      WHERE status = 'rejected'
      ORDER BY reviewed_at DESC
      LIMIT 100
    `
    return { items: rows }
  }
  const { rows } = await sql`
    SELECT id, url, code, seq, uploader, fingerprint, uploaded_at, reviewed_at, status, reject_reason, width, height, piece_count
    FROM cloud_images
    WHERE status IN ('approved','rejected')
    ORDER BY reviewed_at DESC
    LIMIT 100
  `
  return { items: rows }
})
