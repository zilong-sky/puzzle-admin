import { d as defineEventHandler } from '../../../_/nitro.mjs';
import { sql } from '@vercel/postgres';
import 'node:http';
import 'node:https';
import 'node:events';
import 'node:buffer';
import 'node:fs';
import 'node:path';
import 'node:crypto';

const pending_get = defineEventHandler(async () => {
  const { rows } = await sql`
    SELECT id, url, uploader, fingerprint, uploaded_at, width, height
    FROM cloud_images
    WHERE status = 'pending'
    ORDER BY uploaded_at ASC
  `;
  return { items: rows };
});

export { pending_get as default };
//# sourceMappingURL=pending.get.mjs.map
