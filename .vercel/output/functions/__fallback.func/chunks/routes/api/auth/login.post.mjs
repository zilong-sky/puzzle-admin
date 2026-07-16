import { d as defineEventHandler, r as readBody, b as constantTimeEqual, c as createError, s as signSession, e as setCookie, f as useRuntimeConfig } from '../../../_/nitro.mjs';
import 'node:http';
import 'node:https';
import 'node:events';
import 'node:buffer';
import 'node:fs';
import 'node:path';
import 'node:crypto';

const login_post = defineEventHandler(async (event) => {
  const { password } = await readBody(event) || {};
  const config = useRuntimeConfig();
  if (!password || !config.adminPassword || !constantTimeEqual(password, config.adminPassword)) {
    throw createError({ statusCode: 401, statusMessage: "Invalid password" });
  }
  const exp = Date.now() + 7 * 864e5;
  const token = signSession({ admin: true, exp }, config.sessionSecret);
  setCookie(event, "admin_session", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: true,
    path: "/",
    maxAge: 7 * 86400
  });
  return { ok: true };
});

export { login_post as default };
//# sourceMappingURL=login.post.mjs.map
