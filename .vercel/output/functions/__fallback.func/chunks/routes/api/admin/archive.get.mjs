import { d as defineEventHandler, a as getQuery } from '../../../_/nitro.mjs';
import { sql } from '@vercel/postgres';
import 'node:http';
import 'node:https';
import 'node:events';
import 'node:buffer';
import 'node:fs';
import 'node:path';
import 'node:crypto';

const archive_get = defineEventHandler(async (event) => {
  const q = getQuery(event);
  if (q.code) {
    const { rows: rows2 } = await sql`
      SELECT id, url, code, seq, uploader, fingerprint, uploaded_at, reviewed_at, status, reject_reason, width, height
      FROM cloud_images
      WHERE code = ${q.code}
      LIMIT 1
    `;
    return { items: rows2 };
  }
  if (q.status === "approved") {
    const { rows: rows2 } = await sql`
      SELECT id, url, code, seq, uploader, fingerprint, uploaded_at, reviewed_at, status, reject_reason, width, height
      FROM cloud_images
      WHERE status = 'approved'
      ORDER BY reviewed_at DESC
      LIMIT 100
    `;
    return { items: rows2 };
  }
  if (q.status === "rejected") {
    const { rows: rows2 } = await sql`
      SELECT id, url, code, seq, uploader, fingerprint, uploaded_at, reviewed_at, status, reject_reason, width, height
      FROM cloud_images
      WHERE status = 'rejected'
      ORDER BY reviewed_at DESC
      LIMIT 100
    `;
    return { items: rows2 };
  }
  const { rows } = await sql`
    SELECT id, url, code, seq, uploader, fingerprint, uploaded_at, reviewed_at, status, reject_reason, width, height
    FROM cloud_images
    WHERE status IN ('approved','rejected')
    ORDER BY reviewed_at DESC
    LIMIT 100
  `;
  return { items: rows };
});

export { archive_get as default };
//# sourceMappingURL=archive.get.mjs.map
