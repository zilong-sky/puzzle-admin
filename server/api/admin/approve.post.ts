import { db } from '@vercel/postgres'

export default defineEventHandler(async (event) => {
  const { id } = await readBody<{ id?: string | number }>(event) || {}
  if (id === undefined || id === null || id === '') {
    throw createError({ statusCode: 400, statusMessage: 'id required' })
  }
  const client = await db.connect()
  try {
    await client.sql`BEGIN`
    const { rows } = await client.sql`
      WITH next_seq AS (
        SELECT COALESCE(MAX(seq), 0) + 1 AS s FROM cloud_images WHERE status = 'approved'
      )
      UPDATE cloud_images
      SET status = 'approved',
          reviewed_at = NOW(),
          seq = (SELECT s FROM next_seq),
          code = 'CLOUD-' || LPAD((SELECT s FROM next_seq)::text, 4, '0')
      WHERE id = ${id as any} AND status = 'pending'
      RETURNING seq, code
    `
    if (rows.length === 0) {
      await client.sql`ROLLBACK`
      throw createError({ statusCode: 409, statusMessage: 'Not pending or not found' })
    }
    await client.sql`COMMIT`
    return { ok: true, seq: rows[0].seq, code: rows[0].code }
  } catch (err) {
    try { await client.sql`ROLLBACK` } catch {}
    throw err
  } finally {
    client.release()
  }
})
