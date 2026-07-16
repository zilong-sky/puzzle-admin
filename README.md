# puzzle-admin

网页拼图（`nuxt-puzzle-game`）审核后台，独立部署到 Vercel，与主项目共享 Postgres + Blob 存储。

- 技术栈：Nuxt 4 · TypeScript · Tailwind CSS · `@vercel/postgres` · `@vercel/blob`
- 深色简洁主题（bg-slate-900 / emerald-400）
- 单密码 Cookie session 登录
- 三个页面：`/login`（登录）· `/`（待审核）· `/archive`（档案）

## 快速开始

```bash
npm install
vercel link                 # 关联到与主项目同一个 Vercel Project 或独立 Project（但共享 Postgres/Blob）
vercel env pull .env.local  # 拉取 POSTGRES_URL / BLOB_READ_WRITE_TOKEN
# 手动向 .env.local 追加：
#   ADMIN_PASSWORD=your-strong-password
#   SESSION_SECRET=$(node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
npm run dev
```

访问 http://localhost:3000/login 输入密码登录。

## 部署

1. 在 Vercel 新建 Project 导入本仓库。
2. 关联主项目使用的 **同一个 Postgres 数据库** 和 **同一个 Blob store**。
3. 在环境变量中添加：
   - `ADMIN_PASSWORD`：管理员密码
   - `SESSION_SECRET`：`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` 生成的 64 位 hex
4. 触发部署。

## 详细建表 SQL 与部署步骤

参见 [`SETUP.md`](./SETUP.md)。

## 审核 API

| 方法 | 路径 | 说明 |
| ---- | ---- | ---- |
| POST | `/api/auth/login` | 用密码换取 7 天 Cookie session |
| POST | `/api/auth/logout` | 清除 session |
| GET  | `/api/admin/pending` | 待审核列表 |
| GET  | `/api/admin/archive` | 已审档案，支持 `?code=` 或 `?status=approved|rejected` |
| POST | `/api/admin/approve` | 事务原子分配 `seq` 与 `CLOUD-####` 编号 |
| POST | `/api/admin/reject`  | 从 Blob 删除源文件并标记 `rejected` |
| POST | `/api/admin/delete`  | 硬删除（含 Blob）任意状态记录 |

所有 `/api/admin/*` 与 `/`、`/archive` 页面均通过 `server/middleware/auth.ts` 校验 session。
