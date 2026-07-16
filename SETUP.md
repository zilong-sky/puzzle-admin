# SETUP · puzzle-admin

本文档说明数据库建表 SQL、Vercel 环境准备与部署流程。

## 1. 数据库建表

在与主项目 `nuxt-puzzle-game` 共享的 Vercel Postgres 中执行下列 SQL（若主项目已建表，则本表结构应与主项目保持一致，仅列出本后台所依赖的字段）：

```sql
CREATE TABLE IF NOT EXISTS cloud_images (
  id            BIGSERIAL PRIMARY KEY,
  url           TEXT        NOT NULL,
  blob_pathname TEXT,
  uploader      TEXT,
  fingerprint   TEXT,
  width         INTEGER,
  height        INTEGER,
  status        TEXT        NOT NULL DEFAULT 'pending'
                CHECK (status IN ('pending','approved','rejected')),
  seq           INTEGER,
  code          TEXT UNIQUE,
  reject_reason TEXT,
  uploaded_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  reviewed_at   TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_cloud_images_status_uploaded
  ON cloud_images (status, uploaded_at);

CREATE INDEX IF NOT EXISTS idx_cloud_images_reviewed_at
  ON cloud_images (reviewed_at DESC);

CREATE UNIQUE INDEX IF NOT EXISTS uq_cloud_images_seq
  ON cloud_images (seq) WHERE seq IS NOT NULL;
```

字段说明：

- `blob_pathname`：`@vercel/blob` 上传时的 `pathname`，驳回/删除时用于精确定位 Blob 对象。
- `status`：`pending` / `approved` / `rejected`。
- `seq` + `code`：仅当审核通过时由 `/api/admin/approve` 事务原子分配，格式 `CLOUD-####`。

## 2. 本地开发

```bash
npm install
vercel link                     # 与包含 Postgres/Blob 的 Vercel Project 关联
vercel env pull .env.local      # 会自动拉取 POSTGRES_URL 与 BLOB_READ_WRITE_TOKEN

# 追加本后台需要的两个变量
echo ADMIN_PASSWORD=your-strong-password >> .env.local
node -e "console.log('SESSION_SECRET=' + require('crypto').randomBytes(32).toString('hex'))" >> .env.local

npm run dev
```

打开 http://localhost:3000/login 输入 `ADMIN_PASSWORD` 登录。

## 3. 部署到 Vercel

1. 在 Vercel Dashboard **Import** 本仓库（远端仓库地址：`https://github.com/zilong-sky/puzzle-admin.git`）。
2. 在 Project → Storage 中 **关联同一个 Postgres 数据库和同一个 Blob store**（与主项目 `nuxt-puzzle-game` 相同）。
3. 在 Project → Settings → Environment Variables 添加：
   - `ADMIN_PASSWORD` = 管理员密码
   - `SESSION_SECRET` = 生成命令：`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
   （`POSTGRES_URL` 与 `BLOB_READ_WRITE_TOKEN` 会由 Storage 关联自动注入，无需手动填写。）
4. 触发部署，`nuxt.config.ts` 已设置 `nitro.preset = 'vercel'`。

## 4. 审核事务原子性

`/api/admin/approve` 使用一次事务与 CTE，在同一次 UPDATE 内计算下一个 `seq` 并写入 `code`，避免并发下重号：

```sql
BEGIN;
WITH next_seq AS (
  SELECT COALESCE(MAX(seq),0)+1 AS s FROM cloud_images WHERE status='approved'
)
UPDATE cloud_images
SET status='approved',
    reviewed_at=NOW(),
    seq=(SELECT s FROM next_seq),
    code='CLOUD-'||LPAD((SELECT s FROM next_seq)::text, 4, '0')
WHERE id = $1 AND status='pending'
RETURNING seq, code;
COMMIT;
```

配合 `uq_cloud_images_seq` 唯一索引可作双保险。

## 5. 生成 SESSION_SECRET

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

输出 64 位十六进制字符串，作为 `SESSION_SECRET` 值。
