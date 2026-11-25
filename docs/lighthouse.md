# Lighthouse 分數（2026-11-25，本機正式版建置，手機模式）

| 頁面 | 效能 | 無障礙 | 最佳做法 | SEO |
| --- | --- | --- | --- | --- |
| `/` | 97 | 100 | 96 | 100 |
| `/book` | 97 | 100 | 96 | 100 |

「最佳做法」扣分的唯一原因：本機沒有 Vercel Analytics 的 `/_vercel/insights/script.js`（只在部署到 Vercel 後才存在），瀏覽器記錄了一個 404。部署後就會消失。

重新測試：

```bash
pnpm build && PORT=3100 pnpm start
npx lighthouse http://localhost:3100 --only-categories=performance,accessibility,seo,best-practices --form-factor=mobile
```
