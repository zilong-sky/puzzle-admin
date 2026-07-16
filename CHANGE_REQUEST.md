# 网页拼图后台（puzzle-admin）- 从零搭建

## 一、目标

为主项目 `nuxt-puzzle-game` 提供图片审核后台，独立部署到 Vercel，共用主项目的 Postgres + Blob。

## 二、项目位置与技术栈

- 路径：`E:\workspace\codex-ws\puzzle-admin`
- 仓库（待推送）：`https://github.com/zilong-sky/puzzle-admin.git`（由外部处理 push）
- 技术栈：**Nuxt 4** + TypeScript + Tailwind CSS + `@vercel/postgres` + `@vercel/blob`
- 主题：深色简洁风（bg-slate-900，主色 emerald-400）

## 三、初始化

```
mkdir puzzle-admin && cd puzzle-admin
npx nuxi@latest init . --package-manager npm --git-init false --no-install
npm i @vercel/postgres @vercel/blob
npm i -D tailwindcss postcss autoprefixer @nuxtjs/tailwindcss
```

配置 `nuxt.config.ts`:
```ts
export default defineNuxtConfig({
  compatibilityDate: '2025-01-01',
  modules: ['@nuxtjs/tailwindcss'],
  nitro: { preset: 'vercel' },
  runtimeConfig: {
    adminPassword: '',           // ADMIN_PASSWORD
    sessionSecret: '',           // SESSION_SECRET (随机 32 字节 hex)
  }
})
```

`.env.example`:
```
ADMIN_PASSWORD=change-me
SESSION_SECRET=64-char-hex-random-string
# 以下由 Vercel 自动注入（本地开发用 vercel env pull）
POSTGRES_URL=
BLOB_READ_WRITE_TOKEN=
```

## 四、认证（最简）

### server/utils/auth.ts
- `signSession(payload)`: HMAC-SHA256(sessionSecret) → base64url(payload).sig
- `verifySession(cookie)`: 校验签名+过期 → return payload or null
- Session payload: `{admin:true, exp: Date.now()+7*86400_000}`

### server/api/auth/login.post.ts
- body `{password}`; 常量时间比较 `password === adminPassword`
- 成功：`setCookie('admin_session', signed, {httpOnly:true, sameSite:'lax', secure:true, maxAge:7*86400})` → `{ok:true}`
- 失败：401

### server/api/auth/logout.post.ts
- `deleteCookie('admin_session')` → `{ok:true}`

### server/middleware/auth.ts
- 拦截所有 `/api/admin/*` 与 `/admin` 路径：无有效 session → 302 `/login`（对 API 返 401）

## 五、Server API

### server/api/admin/pending.get.ts
```sql
SELECT id, url, uploader, fingerprint, uploaded_at, width, height
FROM cloud_images WHERE status='pending' ORDER BY uploaded_at ASC
```

### server/api/admin/archive.get.ts
- 可选 query `?code=CLOUD-0001` 精确搜或 `?status=approved|rejected`
- 默认返回最近 100 条已审核

### server/api/admin/approve.post.ts
body `{id}`; 事务原子分配 seq+code：
```sql
BEGIN;
WITH next_seq AS (
  SELECT COALESCE(MAX(seq),0)+1 AS s FROM cloud_images WHERE status='approved'
)
UPDATE cloud_images
SET status='approved',
    reviewed_at=$1,
    seq=(SELECT s FROM next_seq),
    code='CLOUD-'||LPAD((SELECT s FROM next_seq)::text, 4, '0')
WHERE id=$2 AND status='pending'
RETURNING seq, code;
COMMIT;
```
返回 `{ok:true, seq, code}`

### server/api/admin/reject.post.ts
body `{id, reason}`; 
1. 查 `blob_pathname` 
2. `del(pathname, {token:...})` 从 Blob 删文件
3. UPDATE SET status='rejected', reject_reason=$reason, reviewed_at=now
返回 `{ok:true}`

### server/api/admin/delete.post.ts
body `{id}`; 硬删除（含 approved 的也可删）
1. 删 Blob 文件（若还在）
2. `DELETE FROM cloud_images WHERE id=$1`
返回 `{ok:true}`

## 六、页面

### pages/login.vue
- 居中密码输入框 + 登录按钮
- 提交 → `/api/auth/login` → 成功跳 `/`

### pages/index.vue（主审核页）
- 顶部：Logo「🧩 网页拼图审核后台」+ 待审核数量徽章 + 登出按钮 + 跳档案页链接
- 网格 grid-cols-2 md:grid-cols-4，每卡：
  - 图片（object-cover，aspect-square）
  - 上传者 · 时间 · 指纹前 8 位
  - 两个按钮：✅ 通过 | ❌ 驳回（弹 prompt 输入原因）
- 通过成功 toast 显示分配的 `code`

### pages/archive.vue
- 顶部搜索框（按 code 搜）+ 状态筛选 (all / approved / rejected)
- 表格：code / 图片缩略图 / 上传者 / 审核时间 / 状态 / 删除按钮

### layouts/default.vue
- Tailwind dark theme wrapper

## 七、README.md + SETUP.md

写清楚：
- 本地开发：`vercel link` → `vercel env pull .env.local` → 在 `.env.local` 手加 `ADMIN_PASSWORD` 和 `SESSION_SECRET`
- 部署：Vercel Import repo → 关联同一个 Postgres 数据库 → 关联同一个 Blob store → 添加环境变量 `ADMIN_PASSWORD` 和 `SESSION_SECRET`
- `SESSION_SECRET` 生成命令：`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

## 八、交付

1. 初始 commit：`chore: bootstrap puzzle-admin (nuxt4 + tailwind + auth + review APIs)`
2. **不要 push**（远端仓库暂不存在，push 会失败；本地 commit 好即可，push 由外部处理）
3. `git init` + `git add -A` + `git commit`
4. 打印 `git log --oneline` 确认

## 九、验收

- `npm run build` 通过
- 类型无错
- 全过程自主完成
