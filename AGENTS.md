# Codex 工作指南 - puzzle-admin

## 项目速览
- 网页拼图审核后台，Nuxt 4 + Tailwind + Vercel 部署
- 生产地址 https://puzzle-admin-ashy.vercel.app，密码见 `ADMIN_PASSWORD` 环境变量
- 与主项目 `nuxt-puzzle-game` **共用同一个 Postgres + Blob**（在 Vercel Storage 里同时关联两个项目）
- 审核通过时事务原子分配 `seq` + `code=CLOUD-####`

## Windows 环境常见坑（务必规避）

### ⚠️ 中文文件禁用 heredoc/echo
Windows Codex 沙箱走 PowerShell，heredoc/echo 输出中文会被强制转 GBK 编码写入文件，UTF-8 项目读到就是乱码。
**修法**：写含中文的文件时**只用 `apply_patch` / `write` 工具**，绝不 `echo "中文" > file` 或 heredoc。

### ⚠️ Nuxt runtimeConfig 环境变量必须显式绑定
Nuxt 只自动映射 `NUXT_` 前缀的环境变量。自定义名字（如 `ADMIN_PASSWORD`）必须在 `nuxt.config.ts` 里显式写：
```ts
runtimeConfig: {
  adminPassword: process.env.ADMIN_PASSWORD || '',
  sessionSecret: process.env.SESSION_SECRET || '',
}
```

## 工作流约定
- 用户交付方式：写 `CHANGE_REQUEST.md`，Codex `exec` 一次性执行
- 完成条件：`npm run build` 通过 + git commit + push origin main
- 部署：push 后 Vercel 自动部署，或 `vercel --prod --yes --token=$VERCEL_TOKEN`

## 关键实现
- `server/utils/auth.ts` HMAC-SHA256 签名 cookie session
- `server/middleware/auth.ts` 拦截 `/api/admin/*` 和管理页面
- `server/api/admin/approve.post.ts` 用事务 + CTE 原子分配 seq/code
- `server/api/admin/reject.post.ts` 驳回时同步删除 Blob 文件

## 数据库
表结构见 `SETUP.md`，与主项目一致，时间字段全部 `BIGINT`(ms)。

## Vercel 部署坑：不要用本地 prebuilt

**症状**：部署后所有 SSR 路由 500，日志报 `Cannot find package 'vue-bundle-renderer'` 或 `@vue/shared`。

**根因**：`vercel --prod` 在有 `.output` 目录时会尝试上传本地 prebuilt，但本地 `.output/server/node_modules` 不完整，云端 serverless function 加载时找不到依赖。

**正确做法**：
```bash
rm -rf .vercel/output .output
vercel --prod --yes --force
```
`--force` 让 Vercel 云端从源码重新 install + build，依赖树完整。

**日常验证**：部署完立即 `curl -sS -o /dev/null -w "%{http_code}\n" https://xxx/login`，200 才算成功。
