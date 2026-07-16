import { d as defineEventHandler, r as readBody, c as createError } from '../../../_/nitro.mjs';
import { sql } from '@vercel/postgres';
import { del } from '@vercel/blob';
import 'node:http';
import 'node:https';
import 'node:events';
import 'node:buffer';
import 'node:fs';
import 'node:path';
import 'node:crypto';

const delete_post = defineEventHandler(async (event) => {
  const { id } = await readBody(event) || {};
  if (!id) throw createError({ statusCode: 400, statusMessage: "id required" });
  const { rows } = await sql`SELECT blob_pathname FROM cloud_images WHERE id = ${id}`;
  if (rows.length === 0) throw createError({ statusCode: 404, statusMessage: "Not found" });
  const pathname = rows[0].blob_pathname;
  if (pathname) {
    try {
      await del(pathname, { token: process.env.BLOB_READ_WRITE_TOKEN });
    } catch {
    }
  }
  await sql`DELETE FROM cloud_images WHERE id = ${id}`;
  return { ok: true };
});

export { delete_post as default };
//# sourceMappingURL=delete.post.mjs.map
