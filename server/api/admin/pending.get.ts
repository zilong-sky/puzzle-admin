import { sql } from '@vercel/postgres'

export default defineEventHandler(async () => {
  const { rows } = await sql`
    SELECT id, url, uploader, fingerprint, uploaded_at, width, height, piece_count
    FROM cloud_images
    WHERE status = 'pending'
    ORDER BY uploaded_at ASC
  `
  return { items: rows }
})
