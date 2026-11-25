# Fernlight Yoga 官網 實作計畫

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**目標：** 把 `design rf/` 的兩個設計稿做成一個 Next.js 網站，課表等資料從 Google Sheet 讀取，預約寫回 Google Sheet。

**架構：** 使用 Next.js App Router。頁面在伺服器產生，並以 60 秒 ISR 重新產生。所有資料都經過 `getSiteData()` 取得：有設定 Google 服務帳戶時讀 Sheet，沒有設定時讀內建的示意資料，所以 Sheet 還沒準備好也能開發。預約透過 Server Action 呼叫 `bookClass()`，它只依賴一個 `BookingStore` 介面，方便用假資料測試。

**技術：** Next.js 16、React 19、TypeScript、Tailwind CSS 4、shadcn/ui、React Hook Form、Zod 4、googleapis、date-fns-tz、Vitest、Testing Library。

**設計文件：** `docs/2026-11-25-fernlight-website-design.md`（必讀）、`design rf/fernlight-handoff.md`（樣式與行為細節）、`design rf/Editorial.dc.html`、`design rf/Main.dc.html`（CSS、SVG、文案的原始來源）。

## 全域限制

- 專案放在 repo 根目錄（`fernlight yoga/`），`design rf/` 保持原樣不動。
- Node 20.19（本機版本），套件管理用 pnpm。
- 網站文案一律用英文，並從設計稿逐字複製；這份計畫和程式註解以外的說明文件用繁體中文。
- 時區固定 `America/Denver`。所有「今天」「已開始」的判斷都在這個時區計算，不用瀏覽器時區。
- 課程 ID 格式：`{type}-{yyyy-mm-dd}-{hhmm}`，例如 `vinyasa-2026-11-26-1200`。
- 可預約範圍：Denver 時間今天起 14 天；已開始的課不能預約。
- 每堂課人數上限取自 Sheet `studio` 工作表的 `capacity`，示意資料為 12。
- 樣式規則（交接文件第 3 節）：全部 `border-radius: 0`；沒有 border、分隔線和 box-shadow；hover 只疊 `::before` 漸層並改 `opacity`，transition 0.5–0.7s；hover 不改變尺寸；磚紅色只出現在 Pricing 區。
- 設計 token 直接沿用交接文件第 2 節的 oklch 值。
- 一定要加 `prefers-reduced-motion: reduce` 的規則，關閉所有 animation 和 transition。
- 焦點樣式 `outline: 2px solid var(--fern); outline-offset: 3px`；裝飾性 SVG 一律加 `aria-hidden="true"`。
- 資料快取 60 秒（`revalidate = 60`）；剩餘名額不快取。
- 服務帳戶金鑰只能出現在伺服器端環境變數：`GOOGLE_SERVICE_ACCOUNT_EMAIL`、`GOOGLE_PRIVATE_KEY`、`GOOGLE_SHEET_ID`。不可以加 `NEXT_PUBLIC_` 前綴。
- Commit 訊息用英文 Conventional Commits 格式。

## 審查重點

1. **訪客不在 Denver**（例如在台北，比 Denver 快 14–15 小時）：日期條的「今天」、課程是否已開始，都要以 Denver 時間為準。→ Task 2 測試 `expandSessions` 在 UTC 與 Denver 跨日時的結果，並加一個夏令時間切換日（2026-11-01）的測試。
2. **`?class=` 指向不存在、已取消或已開始的課**：不可以壞掉，要顯示完整選單，並提示「This class is no longer available」。→ Task 7 測試。
3. **Sheet 有格式錯誤的列，或整個連不上**：跳過壞掉的列並記錄 log；整個連不上時丟出錯誤，讓 ISR 繼續提供上一版頁面；開發時如果沒有環境變數，就用示意資料。→ Task 3 測試。
4. **重複送出或重複預約**：按鈕在送出中要 disabled；同一個 Email（不分大小寫、去掉前後空白）重複預約同一堂課要擋下。→ Task 8 測試。
5. **同時搶最後一個名額**：寫入後再數一次人數，超過上限的那筆改成 `waitlist`，並回傳 `full`。→ Task 8 測試。

---

## 檔案結構

```
app/
  layout.tsx                 字型、metadata 預設值、Analytics
  globals.css                Tailwind、設計 token、共用 class（btn、hover 疊層、動畫）
  page.tsx                   首頁，revalidate = 60
  book/page.tsx              預約頁外殼（伺服器端），revalidate = 60
  book/actions.ts            Server Action：submitBooking
  api/spots/route.ts         GET 剩餘名額，dynamic
  sitemap.ts / robots.ts / opengraph-image.tsx
components/
  site/Header.tsx, Footer.tsx, SectionHeading.tsx, Photo.tsx
  home/Hero.tsx, About.tsx, StudioRows.tsx, Schedule.tsx (DayView, WeekView, ViewToggle),
       ClassCards.tsx, ClassGlyph.tsx, Teachers.tsx, Pricing.tsx, KindWords.tsx, Faq.tsx, Contact.tsx
  book/BookingApp.tsx (client), WeekSwitch.tsx, DayStrip.tsx, ClassList.tsx,
       BookingPanel.tsx, LinkedClassSummary.tsx
  ui/                        shadcn 產生的 input、label、button、sonner（改成方角）
lib/
  schedule/types.ts          所有資料型別
  schedule/class-id.ts       buildClassId / parseClassId
  schedule/expand.ts         expandSessions、denverToday
  schedule/format.ts         formatTime（"6:30" + "am"）、日期顯示
  data/sample.ts             設計稿的示意資料
  data/content.ts            FAQ、評語、Studio 三組圖文、About 文案（寫死）
  data/get-site-data.ts      getSiteData()
  sheets/client.ts           googleapis 驗證與讀寫
  sheets/parse.ts            把工作表的列轉成型別，跳過壞列
  booking/schema.ts          Zod：bookingInputSchema
  booking/book.ts            bookClass()、BookingStore 介面
  booking/sheet-store.ts     BookingStore 的 Sheet 實作
  seo/json-ld.ts             buildStudioJsonLd()
public/images/               四張照片（使用者提供前留空）
sheet-template/*.csv         七個工作表的範本
docs/google-sheet-setup.md   服務帳戶與 Sheet 設定步驟（繁中）
tests/                       與 lib/ 對應的測試
```

---

### Task 1：建立專案、設計 token 與測試環境

**檔案：**
- 建立：整個 Next.js 專案、`app/globals.css`、`app/layout.tsx`、`vitest.config.ts`、`components/ui/*`、`.env.example`
- 測試：`tests/smoke.test.ts`

**介面：**
- 產出：Tailwind 色彩工具類別 `paper`、`paper-raised`、`paper-sunk`、`sand`、`ink`、`ink-soft`、`fern`、`forest`、`forest-ink`、`wheat`、`clay`、`brick-text`、`brick-fill-a`、`brick-fill-b`；字型 `font-serif`（Fraunces → Noto Serif TC）、`font-sans`（DM Sans → Noto Sans TC）；共用 class `.btn`、`.btn-sm`、`.go`、`.eyebrow`、`.hover-wash`（`::before` 漸層疊層）、`.wrap`（max-width 1080px，左右 padding 32px）、keyframes `rise`、`settle`、`float`。

- [ ] **步驟 1：** `cd "fernlight yoga" && git init`，然後在暫存資料夾執行 `pnpm create next-app@latest`（TypeScript、ESLint、Tailwind、App Router、不用 `src/`、import alias `@/*`），再把產生的檔案搬到根目錄。`.gitignore` 加入 `.env*.local`。
- [ ] **步驟 2：** `pnpm dlx shadcn@latest init`，base color 選 neutral。接著 `pnpm dlx shadcn@latest add input label button sonner`。在 `globals.css` 把 `--radius` 設為 `0`，並移除這些元件的 `border`、`shadow`、`rounded-*` class。
- [ ] **步驟 3：** 在 `globals.css` 的 `@theme` 中寫入交接文件第 2 節的 token，以及第 3 節的 `.stage::before` 漸層、按鈕、hover 疊層、焦點樣式和 reduced-motion 規則。數值直接從 `Editorial.dc.html` 的 `<style>` 複製。
- [ ] **步驟 4：** 在 `layout.tsx` 用 `next/font/google` 載入 Fraunces（300、400、600）與 DM Sans（400、500、600），並設定 `<html lang="en">`。
- [ ] **步驟 5：** 安裝 `vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/jest-dom`，在 `package.json` 加上 `"test": "vitest run"`。寫一個 `tests/smoke.test.ts`，內容為 `expect(1 + 1).toBe(2)`。
- [ ] **步驟 6：** 執行 `pnpm test && pnpm build`，兩個都要成功。
- [ ] **步驟 7：** 建立 `.env.example`，列出三個 Google 環境變數（值留空）。
- [ ] **步驟 8：** Commit：`chore: scaffold next.js app with design tokens`

---

### Task 2：資料型別、課程 ID、展開課表

**檔案：**
- 建立：`lib/schedule/types.ts`、`class-id.ts`、`expand.ts`、`format.ts`
- 測試：`tests/schedule/class-id.test.ts`、`tests/schedule/expand.test.ts`、`tests/schedule/format.test.ts`

**介面：**
- 產出（`types.ts`）：

```ts
export type DayKey = 'mon'|'tue'|'wed'|'thu'|'fri'|'sat'|'sun'
export type ClassType = { id: string; name: string; minutes: number; level: 1|2|3|4|5; levelLabel: string; blurb: string }
export type Teacher = { id: string; name: string; role: string; bio: string; photo?: string; initial: string; tone: 'forest'|'clay'|'sage' }
export type Slot = { day: DayKey; time: string; type: string; teacher: string }   // time "06:30"
export type ScheduleException = { date: string; time?: string; cancelled?: boolean; closed?: boolean }
export type Plan = { name: string; price: string; per: string; features: string[]; featured: boolean; tag?: string }
export type Studio = { name: string; tagline: string; street: string; city: string; region: string; postalCode: string;
  phone: string; email: string; hours: { label: string; value: string }[]; mapEmbedUrl: string; mapLink: string; capacity: number }
export type SiteData = { studio: Studio; classTypes: Record<string, ClassType>; teachers: Record<string, Teacher>;
  slots: Slot[]; exceptions: ScheduleException[]; plans: Plan[] }
export type Session = { id: string; date: string; time: string; startsAt: Date; type: ClassType; teacher: Teacher; started: boolean }
```

- 產出：`buildClassId(type: string, date: string, time: string): string`、`parseClassId(id: string): { type: string; date: string; time: string } | null`、`denverToday(now: Date): string`（回傳 `yyyy-mm-dd`）、`expandSessions(data: SiteData, from: string, days: number, now: Date): Session[]`（依日期、時間排序；排除 `closed` 的日期和 `cancelled` 的課；`started` 依 Denver 時間判斷）、`formatTime(time: string): { time: string; ampm: 'am'|'pm' }`。

- [ ] **步驟 1：撰寫會失敗的測試**

```ts
expect(buildClassId('vinyasa', '2026-11-26', '12:00')).toBe('vinyasa-2026-11-26-1200')
expect(parseClassId('yin-2026-11-28-1900')).toEqual({ type: 'yin', date: '2026-11-28', time: '19:00' })
expect(parseClassId('nonsense')).toBeNull()
expect(parseClassId('yin-2026-13-40-1900')).toBeNull()
// 2026-11-26 03:00 UTC 是 Denver 的 11/25 晚上 8 點
expect(denverToday(new Date('2026-11-26T03:00:00Z'))).toBe('2026-11-25')
// 用 sample 資料：11/26（四）展開出 4 堂課，第一堂是 06:30 gentle / elena
// exceptions 有 { date:'2026-11-26', closed:true } 時，當天沒有課
// exceptions 有 { date:'2026-11-26', time:'12:00', cancelled:true } 時，當天剩 3 堂
// now = Denver 11/26 12:30 時，06:30 和 12:00 兩堂 started === true，17:30 那堂是 false
// 夏令時間結束日 2026-11-01（日）：08:30 那堂的 startsAt 等於 2026-11-01T15:30:00Z
expect(formatTime('06:30')).toEqual({ time: '6:30', ampm: 'am' })
expect(formatTime('12:00')).toEqual({ time: '12:00', ampm: 'pm' })
```

- [ ] **步驟 2：** 執行 `pnpm test tests/schedule`，預期失敗（模組不存在）。
- [ ] **步驟 3：** 實作。時區轉換用 `date-fns-tz` 的 `fromZonedTime` / `formatInTimeZone`。日期逐日往後推時，用字串日期加天數，不要用本地 `Date`。
- [ ] **步驟 4：** 這時 `lib/data/sample.ts` 還不存在，所以先建立它，填入設計稿的示意資料：`Main.dc.html` 的 TYPES、TEACH、WEEK；`Editorial.dc.html` 的定價與聯絡資料；`capacity: 12`。執行 `pnpm test tests/schedule`，預期通過。
- [ ] **步驟 5：** Commit：`feat: schedule types, class ids and session expansion`

---

### Task 3：從 Sheet 或示意資料讀取網站資料

**檔案：**
- 建立：`lib/sheets/parse.ts`、`lib/sheets/client.ts`、`lib/data/get-site-data.ts`、`sheet-template/*.csv`
- 測試：`tests/sheets/parse.test.ts`、`tests/data/get-site-data.test.ts`

**介面：**
- 使用：Task 2 的型別、`sample.ts`。
- 產出：`parseSiteData(tabs: Record<string, string[][]>): { data: SiteData; warnings: string[] }`（每個工作表的第一列是欄位名稱）、`readTabs(names: string[]): Promise<Record<string, string[][]>>`（一次 `spreadsheets.values.batchGet`）、`appendRow(tab: string, row: string[]): Promise<void>`、`updateCell(tab: string, a1: string, value: string): Promise<void>`、`hasSheetConfig(): boolean`、`getSiteData(): Promise<SiteData>`（用 `unstable_cache` 包起來，`revalidate: 60`，`tags: ['site']`）。
- 工作表欄位名稱（同時也是 CSV 範本的第一列）：
  - `studio`：`key,value`
  - `class_types`：`id,name,minutes,level,level_label,blurb`
  - `teachers`：`id,name,role,bio,photo,tone`
  - `schedule`：`day,time,type,teacher`
  - `exceptions`：`date,time,cancelled,closed`
  - `pricing`：`name,price,per,features,featured,tag`（`features` 用 `|` 分隔）
  - `bookings`：`timestamp,class_id,date,time,class,teacher,name,email,status`

- [ ] **步驟 1：撰寫會失敗的測試。** 用從 CSV 範本讀出的陣列當輸入，`parseSiteData` 的結果要等於 `sample` 資料。另外測試這幾種狀況：
  - `schedule` 有一列 time 是 `"6:30am"`：該列被跳過，`warnings` 有 1 筆。
  - `type` 指向不存在的課程代號：該列被跳過。
  - `level` 是 `"7"`：該課程類型被跳過，而且引用它的課表列也被跳過。
  - `studio` 缺 `capacity`：丟出錯誤（沒有上限就不能安全預約）。
  - 測試 `getSiteData`：`hasSheetConfig()` 為 false 時回傳 sample；`readTabs` 丟錯時 `getSiteData` 也丟錯，不可以默默改用 sample。
- [ ] **步驟 2：** 執行 `pnpm test tests/sheets tests/data`，預期失敗。
- [ ] **步驟 3：** 實作 `parse.ts`，每種列用一個 Zod schema 驗證。
- [ ] **步驟 4：** 實作 `client.ts`。用 `google.auth.JWT` 驗證，scope 是 `https://www.googleapis.com/auth/spreadsheets`，`GOOGLE_PRIVATE_KEY` 裡的 `\n` 要換成真正的換行。
- [ ] **步驟 5：** 實作 `get-site-data.ts`，並由 sample 資料產生 `sheet-template/` 的七個 CSV（`bookings.csv` 只有欄位列）。
- [ ] **步驟 6：** 執行 `pnpm test`，預期通過。
- [ ] **步驟 7：** Commit：`feat: load site data from google sheet with sample fallback`

---

### Task 4：首頁上半部（Header、Hero、About、Studio）

**檔案：**
- 建立：`components/site/Header.tsx`、`SectionHeading.tsx`、`Photo.tsx`、`components/home/Hero.tsx`、`About.tsx`、`StudioRows.tsx`、`lib/data/content.ts`、`app/page.tsx`
- 測試：`tests/components/header.test.tsx`

**介面：**
- 使用：`getSiteData()`。
- 產出：`<SectionHeading eyebrow line1 line2 id />`（標題 60px，第二行 `margin-left: 56px`）；`<Photo src? alt className />`（`src` 不存在時顯示設計稿的 `.ph` 漸層色塊，存在時用 `next/image` 加上 `settle` 動畫和 hover 放大 1.04）。

- [ ] **步驟 1：撰寫會失敗的測試。** Header 要渲染 8 個錨點連結，`href` 依序為 `#about`、`#studio`、`#schedule`、`#classes`、`#teachers`、`#pricing`、`#faq`、`#contact`，再加一個「Book a class」連到 `/book`；寬度小於 900px 時有一個 `aria-expanded` 的選單按鈕。
- [ ] **步驟 2：** 執行測試，預期失敗。
- [ ] **步驟 3：** 依 `Editorial.dc.html` 實作這四個區塊。文案逐字複製；`.stage::before` 的漸層包在首頁最外層；About 的「$39」從 `plans` 中 `featured` 的那個方案取價格。
- [ ] **步驟 4：** 執行 `pnpm test`，預期通過。接著 `pnpm dev`，在瀏覽器（1280px 寬）和設計稿並排比對，Hero 大標題的位置、字級、漸層都要一致。
- [ ] **步驟 5：** Commit：`feat: home hero, about and studio sections`

---

### Task 5：首頁課表、課程卡、老師

**檔案：**
- 建立：`components/home/Schedule.tsx`、`ClassCards.tsx`、`ClassGlyph.tsx`、`Teachers.tsx`
- 測試：`tests/components/schedule.test.tsx`

**介面：**
- 使用：`expandSessions`、`buildClassId`、`formatTime`。
- 產出：`<ClassGlyph type="beginner"|"gentle"|"yin"|"vinyasa"|"power" />`。SVG 與 keyframes 從 `Editorial.dc.html` 的「symbol marks on class cards」段落和 `class="gl"` 的 SVG 複製。

- [ ] **步驟 1：撰寫會失敗的測試。**
  - 預設是日檢視，並選在 Denver 的今天。
  - 點「Week」切換按鈕後 `aria-pressed="true"`，畫面出現 7 欄。
  - 每張課程卡的連結是 `/book?class=<buildClassId(...)>`。
  - 已開始的課仍然顯示，但不顯示「Book this class」連結。
- [ ] **步驟 2：** 執行測試，預期失敗。
- [ ] **步驟 3：** 實作。Schedule 是 client component；伺服器把 `expandSessions(data, today, 7, now)` 的結果當 props 傳進來。底部說明文字的「Times shown are sample data」要刪掉。
- [ ] **步驟 4：** 執行 `pnpm test`，預期通過。在瀏覽器確認五個符號 hover 時的動畫位置沒有偏移。
- [ ] **步驟 5：** Commit：`feat: home schedule, class cards and teachers`

---

### Task 6：首頁下半部（Pricing、Kind words、FAQ、Contact、Footer）

**檔案：**
- 建立：`components/home/Pricing.tsx`、`KindWords.tsx`、`Faq.tsx`、`Contact.tsx`、`components/site/Footer.tsx`
- 測試：`tests/components/pricing.test.tsx`

- [ ] **步驟 1：撰寫會失敗的測試。**
  - `featured` 的方案套用磚紅漸層 class，其他方案用淡暖色底。
  - 每個「Choose」連到 `/book`。
  - FAQ 使用原生 `<details>`，標題文字包在 `<span>` 裡。
- [ ] **步驟 2：** 執行測試，預期失敗。
- [ ] **步驟 3：** 實作。FAQ 與評語從 `content.ts` 讀取。取消政策先保留 `[YOUR CANCELLATION POLICY]`，並在 `content.ts` 加上 `// TODO(店家提供)`。Contact 的地圖用 `<iframe src={studio.mapEmbedUrl} loading="lazy" title="Map to Fernlight Yoga Studio">`；網址是空的時候顯示設計稿的示意 SVG。
- [ ] **步驟 4：** 執行 `pnpm test && pnpm build`，預期通過。在瀏覽器把整個首頁和設計稿逐區比對。
- [ ] **步驟 5：** Commit：`feat: home pricing, testimonials, faq and contact`

---

### Task 7：預約頁介面

**檔案：**
- 建立：`app/book/page.tsx`、`components/book/*`、`lib/booking/schema.ts`
- 測試：`tests/booking/schema.test.ts`、`tests/components/booking-app.test.tsx`

**介面：**
- 使用：`expandSessions`、`parseClassId`、`buildClassId`。
- 產出：`bookingInputSchema`（Zod：`classId` 必須能被 `parseClassId` 解析；`name` 去掉前後空白後 1–80 字；`email` 去掉前後空白、轉小寫、符合 email 格式；`company` 是蜜罐欄位，必須是空字串）；`type BookingInput = z.infer<typeof bookingInputSchema>`；`<BookingApp sessions: Session[] spots: Record<string, number> initial: { classId?: string; type?: string; teacher?: string; day?: string } capacity: number />`。

- [ ] **步驟 1：撰寫會失敗的測試。**
  - schema：`' Priya '` → `'Priya'`；`'A@B.co '` → `'a@b.co'`；`'a@b'` 不通過；`company: 'x'` 不通過。
  - 沒有參數：日期條顯示 7 天，「This week」為選取狀態，第一天是 Denver 的今天。
  - `initial.classId` 是有效的課：只顯示 LinkedClassSummary 和面板；點「Choose a different class」後出現完整選單，原本選的課仍然是選取狀態。
  - `initial.classId` 不存在或已開始：顯示完整選單和「This class is no longer available」。
  - `initial.type='yin'`：列表只有 Yin & Restore。`initial.teacher='jonah'`：列表只有 Jonah 的課。
  - `initial.day` 超出 14 天範圍時忽略。
  - `spots[id] === 0` 的那一列是 `disabled`，文字為「Full」。
  - 姓名空白或 Email 不合法時，送出按鈕是 `disabled`。
  - 「Link to this class」的網址等於 `${origin}/book?class=${id}`，點擊後呼叫 `navigator.clipboard.writeText`。
- [ ] **步驟 2：** 執行測試，預期失敗。
- [ ] **步驟 3：** 實作。`page.tsx` 在伺服器讀 `searchParams` 並展開 14 天的課。`spots` 先全部填 `capacity`，Task 8 再接上真實數字。用 React Hook Form 搭配 `zodResolver(bookingInputSchema)`。切換日期時用 `key={day}` 讓列重新掛載，播放淡入動畫。送出時先呼叫一個假的 `onSubmit`，回傳成功畫面「See you on the mat, {firstName}.」。
- [ ] **步驟 4：** 執行 `pnpm test`，預期通過。在瀏覽器把整個流程走一遍，並和 `Main.dc.html` 比對。
- [ ] **步驟 5：** Commit：`feat: booking page ui with deep links`

---

### Task 8：預約寫入 Sheet 與剩餘名額

**檔案：**
- 建立：`lib/booking/book.ts`、`lib/booking/sheet-store.ts`、`app/book/actions.ts`、`app/api/spots/route.ts`
- 修改：`components/book/BookingApp.tsx`（改用真的 action，載入時抓名額）
- 測試：`tests/booking/book.test.ts`

**介面：**
- 使用：`bookingInputSchema`、`getSiteData`、`expandSessions`、`appendRow`、`readTabs`、`updateCell`。
- 產出：

```ts
export type BookingRecord = { row: number; classId: string; email: string; status: 'booked'|'waitlist'|'cancelled'; timestamp: string }
export interface BookingStore {
  list(classId?: string): Promise<BookingRecord[]>
  append(r: Omit<BookingRecord, 'row'> & { date: string; time: string; className: string; teacher: string; name: string }): Promise<void>
  setStatus(row: number, status: BookingRecord['status']): Promise<void>
}
export type BookResult =
  | { ok: true; session: { id: string; date: string; time: string; className: string; teacher: string } }
  | { ok: false; reason: 'invalid' | 'not_found' | 'started' | 'full' | 'duplicate' | 'rate_limited' | 'error' }
export async function bookClass(input: unknown, deps: { store: BookingStore; data: SiteData; now: Date }): Promise<BookResult>
export function countSpots(records: BookingRecord[], capacity: number): Record<string, number>
export async function submitBooking(input: unknown): Promise<BookResult>   // 'use server'
// GET /api/spots → { [classId]: number }，export const dynamic = 'force-dynamic'
```

- [ ] **步驟 1：撰寫會失敗的測試**（用記憶體版的 `BookingStore`）。
  - 正常預約 → `ok: true`，store 多一筆 `booked`。
  - 輸入不合法 → `invalid`；蜜罐欄位有值 → 回傳 `ok: true`，但不寫入任何資料（不讓機器人知道被擋）。
  - 課程 ID 不在課表中，或當天 closed / 該堂 cancelled → `not_found`。
  - 已開始 → `started`。
  - 已有 12 筆 `booked` → `full`；`cancelled` 和 `waitlist` 不計入人數。
  - 同一堂課已有 `Priya@X.com ` 的 `booked`，再用 `priya@x.com` 預約 → `duplicate`。
  - 寫入前有 11 筆，但寫入後重新讀取變成 13 筆（模擬別人同時寫入）→ 時間戳記較晚的那筆被 `setStatus` 改成 `waitlist`，回傳 `full`。
  - store 丟錯 → `error`。
  - `countSpots`：12 減去 `booked` 數，最小為 0。
- [ ] **步驟 2：** 執行 `pnpm test tests/booking`，預期失敗。
- [ ] **步驟 3：** 實作 `book.ts`。
- [ ] **步驟 4：** 實作 `sheet-store.ts`：`list` 讀取 `bookings!A2:I`，`row` 等於陣列 index + 2；`setStatus` 更新 `I{row}`。
- [ ] **步驟 5：** 實作 `actions.ts` 和 `api/spots/route.ts`。頻率限制：同一個 IP（取自 `x-forwarded-for`）60 秒內最多 5 次，存在記憶體 `Map` 中，超過回傳 `rate_limited`。沒有 Sheet 設定時，`bookClass` 改用記憶體 store，讓本機也能完整測試。
- [ ] **步驟 6：** 前端依各種 `reason` 顯示英文訊息：`full` → 「Sorry, this class just filled up.」，並重新抓名額；`duplicate` → 「You're already booked for this class.」；其他錯誤 → 「Something went wrong. Please try again.」。送出中按鈕 `disabled`。
- [ ] **步驟 7：** 執行 `pnpm test && pnpm build`，預期通過。
- [ ] **步驟 8：** Commit：`feat: write bookings to google sheet with capacity checks`

---

### Task 9：手機版、無障礙與動畫

**檔案：**
- 修改：`components/**`、`app/globals.css`

- [ ] **步驟 1：** 依設計文件第 8 節調整小於 900px 的版面：
  - 預約頁改成單欄，面板取消 sticky，課程列隱藏強度和名額欄。
  - Hero 和 Studio 改成上下排列，大標題縮小到約 56px。
  - 課表在手機上預設顯示日檢視。
  - Pricing、Classes、Teachers 改成單欄或雙欄。
- [ ] **步驟 2：** 加入捲動浮現動畫：`animation-timeline: view()`，用 `@supports` 包起來。
- [ ] **步驟 3：** 在瀏覽器用 375、768、1280 三種寬度檢查首頁和預約頁，不可以有橫向捲軸或文字重疊。只用鍵盤 Tab 也要能完成一次預約，並且每一步都看得到焦點框。
- [ ] **步驟 4：** 開啟「減少動態效果」模擬，確認所有動畫都停止。
- [ ] **步驟 5：** Commit：`feat: responsive layout, accessibility and motion polish`

---

### Task 10：SEO、Sheet 設定文件、上線前檢查

**檔案：**
- 建立：`lib/seo/json-ld.ts`、`app/sitemap.ts`、`app/robots.ts`、`app/opengraph-image.tsx`、`docs/google-sheet-setup.md`
- 修改：`app/layout.tsx`、`app/page.tsx`、`app/book/page.tsx`（metadata）
- 測試：`tests/seo/json-ld.test.ts`

**介面：**
- 產出：`buildStudioJsonLd(studio: Studio, plans: Plan[], siteUrl: string): object`（`@type: 'ExerciseGym'`，包含 address、telephone、email、openingHours、priceRange）。網站網址取自環境變數 `NEXT_PUBLIC_SITE_URL`，預設為 `http://localhost:3000`。

- [ ] **步驟 1：撰寫會失敗的測試。** 輸入 sample 的 studio，`address.addressLocality === 'Denver'`、`address.postalCode === '80202'`、`telephone === '(303) 555-0123'`、`priceRange === '$22–$119'`（從 plans 計算最低到最高）。
- [ ] **步驟 2：** 執行測試，預期失敗。實作後再執行，預期通過。
- [ ] **步驟 3：** 設定 metadata：
  - 首頁 title 為「Fernlight Yoga Studio · Small-group yoga in Denver」，description 取 Hero 的簡介。
  - `/book` 的 title 為「Book a class · Fernlight Yoga Studio」。
  - Open Graph 圖片用 `opengraph-image.tsx` 產生：米白漸層底，加上 Fraunces 字型的「Fernlight / Yoga Studio」。
  - JSON-LD 以 `<script type="application/ld+json">` 放在首頁。
  - sitemap 包含 `/` 和 `/book`。
- [ ] **步驟 4：** 加入 `@vercel/analytics` 的 `<Analytics />`。
- [ ] **步驟 5：** 撰寫 `docs/google-sheet-setup.md`（繁中）：
  1. 建立 Google Cloud 專案並啟用 Sheets API。
  2. 建立服務帳戶並下載 JSON 金鑰。
  3. 匯入 `sheet-template/` 的七個 CSV，每個 CSV 一個工作表。
  4. 把 Sheet 共用給服務帳戶的 Email，權限設為「編輯者」。
  5. 把三個環境變數填進 `.env.local` 和 Vercel。
  6. 部署到 Vercel 的步驟。
  7. 店家日常操作：改課表、加休息日、取消預約。
- [ ] **步驟 6：** 執行 `pnpm build && pnpm start`，對首頁和 `/book` 跑 Lighthouse（`npx lighthouse http://localhost:3000 --only-categories=performance,accessibility,seo --form-factor=mobile`）。三項都要 ≥ 90，未達標就修正後重跑，並把分數記錄在 `docs/lighthouse.md`。
- [ ] **步驟 7：** Commit：`feat: seo metadata, structured data and sheet setup guide`

---

## 需要使用者參與的步驟（不在任何 Task 內自動完成）

- 建立 Google Cloud 服務帳戶並把 Sheet 共用給它（依 `docs/google-sheet-setup.md`）。完成前，網站使用示意資料和記憶體預約，功能可以完整測試。
- 登入 Vercel 並部署。
- 提供四張照片與取消政策文字。
