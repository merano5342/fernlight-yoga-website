@AGENTS.md

# Fernlight Yoga Studio 官網

虛擬的 before / after 作品集案例：Denver 一間小型瑜伽教室的官網與線上預約。
所有回覆與文件用繁體中文（台灣）；程式碼、識別字與 commit message 用英文。

## 技術

| 項目 | 版本／說明 |
| --- | --- |
| Next.js | 16（App Router、Turbopack）。API 與慣例和舊版不同，寫程式前先查 `node_modules/next/dist/docs/` |
| React | 19，啟用 `eslint-plugin-react-hooks` 的新規則（含 React Compiler 規則） |
| TypeScript | strict |
| Tailwind CSS | 4（CSS-first 設定，沒有 `tailwind.config`），透過 `@tailwindcss/turbopack` loader 編譯 |
| shadcn/ui | style `radix-nova`，元件在 `components/ui/`，用 `pnpm dlx shadcn@latest add <name>` 加入 |
| 表單 | React Hook Form + Zod（`@hookform/resolvers`） |
| 資料 | Google Sheets API（`googleapis`）；未設定時用 `lib/data/sample.ts` 示意資料 |
| 時區 | 一律以 `America/Denver` 計算（`date-fns-tz`），見 `lib/schedule/expand.ts` |
| 測試 | Vitest + Testing Library（jsdom） |
| 套件管理 | pnpm |

## 指令

```bash
pnpm dev             # 開發伺服器
pnpm lint            # ESLint，必須 0 error 0 warning
pnpm test            # Vitest
pnpm build           # 正式版建置（含型別檢查）
pnpm sheet:template  # 依 sample.ts 重新產生 sheet-template/ 的 CSV
```

完成任何改動前都要跑 `pnpm lint`、`pnpm test`、`npx tsc --noEmit`，三者都要通過；動到畫面時再實際截圖確認桌機（1280）、平板（960）、手機（390）。

## 專案結構

| 路徑 | 內容 |
| --- | --- |
| `app/page.tsx` | 首頁，依序組合 `components/home/` 的 10 個區塊；ISR `revalidate = 60` |
| `app/book/page.tsx` | 預約頁（動態），讀 query：`class`、`type`、`teacher`、`day` |
| `app/book/actions.ts` | Server Action `submitBooking`：rate limit → `bookClass` → `revalidateTag(BOOKINGS_TAG)` |
| `app/api/spots/route.ts` | `GET` 剩餘名額，預約頁送出後用來刷新 |
| `app/error.tsx` | 錯誤頁（沿用 /book 的版面） |
| `app/globals.css` | Tailwind 進入點：設計 token、`@theme`（顏色、字體、斷點、動畫）、`@utility reveal`、base layer |
| `app/opengraph-image.tsx`、`robots.ts`、`sitemap.ts` | SEO |
| `components/ui/` | shadcn 元件：`button`、`card`、`input`、`label`。外觀一律用 variant 切換 |
| `components/site/` | 跨頁共用：`Header`、`Photo`、`SectionHeading`、`styles.ts`（重複的排版 class 字串） |
| `components/home/` | 首頁區塊：Hero、About、StudioRows、Schedule、ClassCards、Teachers、Pricing、KindWords、Faq、Contact |
| `components/book/` | 預約流程：`BookingClient`（接 Server Action）→ `BookingApp`（狀態）→ WeekSwitch、DayStrip、ClassList、BookingPanel、LinkedClassSummary |
| `hooks/` | 自訂 hooks（`useNow`、`useOrigin`） |
| `lib/data/` | `content.ts` 固定文案、`sample.ts` 示意資料、`get-site-data.ts`（`unstable_cache` 60 秒） |
| `lib/sheets/` | Google Sheet 讀寫與解析 |
| `lib/schedule/` | 型別、課程 ID、依 Denver 時區展開課表、日期格式 |
| `lib/booking/` | 預約檢查（名額、重複、同時搶位）、Zod schema、store（Sheet／記憶體） |
| `lib/seo/` | JSON-LD、網站網址 |
| `tests/` | 依 `lib/`、`components/` 分資料夾 |
| `design rf/` | 設計稿（Claude Design 產出）與 handoff 文件，是畫面的依據 |
| `docs/` | 設計文件、實作計畫、Google Sheet 設定、Lighthouse 紀錄 |

## 資料流程

- **網站內容**：`getSiteData()` → 有 Sheet 設定就讀 Sheet，否則回傳 `sampleData`。讀取失敗會拋錯，讓 ISR 繼續提供上一版頁面。
- **課表**：`expandSessions(data, today, days, now)` 把每週課表展開成實際日期的 `Session`，套用 exceptions。
- **預約**：`bookClass` 一定直接讀 Sheet 判斷名額，不用快取；顯示用的名額另有 10 秒快取，每次預約後清掉。
- **Store**：有 Sheet 用 `SheetStore`；沒有時本機與 preview 用記憶體，production 直接拒絕預約。
- **環境變數**：`GOOGLE_SERVICE_ACCOUNT_EMAIL`、`GOOGLE_PRIVATE_KEY`、`GOOGLE_SHEET_ID`、`NEXT_PUBLIC_SITE_URL`。設定方式見 `docs/google-sheet-setup.md`。

## 樣式規範（Tailwind + shadcn/ui）

- **只用 Tailwind utility**。不新增 `.css` 檔、不寫自訂 class 名稱、不用 `style={{}}`。
  - 唯一例外：執行時才算出的值（例如依序進場的 `animationDelay`），以及 `opengraph-image.tsx`（`ImageResponse` 只吃 inline style）。
- **設計 token 放在 `app/globals.css`**：顏色變數寫在 `:root`，再映射到 `@theme inline`（`bg-fern`、`text-ink-soft`…）；字體、斷點、動畫、keyframes 寫在 `@theme`。新的 token 加在這裡，不要在元件裡重複寫色碼。
- **斷點是桌機優先**，用 `max-*` variant：
  - `max-desk:` ≤1024px
  - `max-tab:` ≤900px
  - `max-phone:` ≤520px
  - 不要用 Tailwind 預設的 `sm/md/lg`。
- **按鈕一律用 `components/ui/button` 的 `Button`**，包括文字連結和 `<Link>`（用 `asChild`）。
  - 外觀靠 `variant`：`default`、`light`、`soft`、`secondary`、`toggle`、`choice`、`ghost`、`link`。
  - 尺寸靠 `size`：`default`、`sm`、`block`、`tab`、`icon`、`arrow`、`link`。
  - 需要新外觀時，在 `buttonVariants` 加 variant，不要在呼叫端堆一長串 class。
- **卡片與區塊一律用 `components/ui/card` 的 `Card`**，外觀靠 `variant`：`wash`、`slot`、`price`、`featured`、`panel`、`raised`、`linked`。要渲染成 `<a>`、`<aside>` 時用 `asChild`。
- **合併 class 一律用 `cn()`**（`@/lib/utils`，會處理 Tailwind 衝突）。重複出現的排版組合放 `components/site/styles.ts`。
- **設計語言**：
  - 外觀：直角（`--radius: 0`）、沒有邊框，hover 時用漸層色層淡入（`::before`），選取時加一層 `::after`。
  - 字體：標題用 Fraunces（`font-serif`），內文用 DM Sans（`font-sans`）。
- **捲動浮現**用 `reveal` utility。所有動畫都會在 `prefers-reduced-motion` 時關掉（globals.css）。

## React 與 ESLint 規範

設定是 `eslint-config-next`（core-web-vitals + typescript）。`pnpm lint` 必須完全乾淨，不准用 `eslint-disable` 繞過。

- **不要在 `useEffect` 裡同步呼叫 setState**（`react-hooks/set-state-in-effect`）。依情況改用：
  - **能從 props／state 算出來的值**：在 render 時直接計算，不要存成 state。
  - **換了某個 prop 就要重設的 state**：讓父層給元件加 `key`，讓它重新掛載。例：`<BookingPanel key={selected?.id} />`。
  - **只能在瀏覽器讀到的值**（時間、`window.location`、`matchMedia`）：用 `useSyncExternalStore`，並提供 server snapshot。現成的有 `hooks/use-now.ts`、`hooks/use-origin.ts`。
  - **使用者操作引起的變化**：寫在 event handler 裡，不要用 effect 監聽。
- **Effect 只用來同步外部系統**（訂閱、計時器、手動操作 DOM），而且要回傳 cleanup。
- **不在 render 期間讀寫 ref、呼叫不純的函式**（`Date.now()`、`Math.random()`），以符合 React Compiler 規則。
- **TypeScript**：不用 `any`（改用 `unknown` 或明確型別）；不留沒用到的變數。
- **Server／Client 邊界**：只在 server 跑的模組加 `import "server-only"`；需要互動的元件才加 `"use client"`，並盡量往葉節點放。

## 測試

- 元件測試用 role、文字、`data-testid` 或 `data-variant` 查元素，不要依賴 Tailwind class 名稱。
- 時間相關的測試用 `vi.useFakeTimers({ toFake: ["Date"] })` 搭配 `vi.setSystemTime`。

## Git

- Repo：`merano5342/fernlight-yoga-website`。
- 初始設定在 `main`；每個新功能或修正都開獨立分支（`feat/…`、`fix/…`、`refactor/…`），完成後合併回 `main`。
- `next dev` 會自動改寫 `AGENTS.md`，把它一起 commit 就能保持工作區乾淨。
