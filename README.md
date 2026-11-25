# fernlight-yoga-website

Fernlight Yoga Studio 官網：一個虛擬的 before / after 作品集案例，展示和 Lovable 生成版相比，重新設計並開發的網站在易用性與美感上的差別。

- 設計稿：`design rf/`（Claude Design 產出的首頁與預約頁）
- 設計文件：[docs/2026-11-25-fernlight-website-design.md](docs/2026-11-25-fernlight-website-design.md)
- 實作計畫：[docs/superpowers/plans/2026-11-25-fernlight-website.md](docs/superpowers/plans/2026-11-25-fernlight-website.md)
- Google Sheet 與部署設定：[docs/google-sheet-setup.md](docs/google-sheet-setup.md)
- 開發規範（架構、Tailwind／shadcn、React／ESLint）：[CLAUDE.md](CLAUDE.md)

## 技術

Next.js 16（App Router）· TypeScript · Tailwind CSS 4 · shadcn/ui · React Hook Form + Zod · Google Sheets API · Vitest

## 本機開發

需要 Node 20 以上與 pnpm。

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm test       # 單元與元件測試
pnpm build      # 正式版建置
```

沒有設定 Google Sheet 時，網站會使用設計稿的示意資料，預約存在記憶體中，可以完整試用整個流程。
要接上真正的 Sheet，請依照 [docs/google-sheet-setup.md](docs/google-sheet-setup.md) 設定 `.env.local`。

`pnpm sheet:template` 會依照 `lib/data/sample.ts` 重新產生 `sheet-template/` 的 CSV 範本。

## 專案結構

| 路徑 | 內容 |
| --- | --- |
| `app/` | 頁面（`/`、`/book`）、Server Action、`/api/spots`、SEO 檔案 |
| `app/globals.css` | Tailwind 設定：設計 token、斷點、動畫（樣式全部用 Tailwind utility 寫在元件裡） |
| `components/ui/` | shadcn/ui 元件（Button、Card…），外觀用 variant 切換 |
| `components/home/` | 首頁 10 個區塊 |
| `components/book/` | 預約頁元件 |
| `hooks/` | 自訂 hooks |
| `lib/schedule/` | 課表型別、課程 ID、依 Denver 時區展開課表 |
| `lib/sheets/` | 讀寫 Google Sheet、解析工作表 |
| `lib/booking/` | 預約檢查（名額、重複、同時搶位）與儲存 |
| `sheet-template/` | Google Sheet 範本 |

## 分支規則

初始專案設定在 `main`。之後每個新功能都開一個獨立分支（例如 `feat/confirmation-email`），完成後再合併。
