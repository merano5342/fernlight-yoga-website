# Fernlight 改版交接文件（給 React Codebase 實作用）

來源是畫布「Fernlight booking redesign」。首頁畫板 `Editorial.dc.html`，預約頁畫板 `Main.dc.html`。兩個檔案裡的 CSS、SVG 都可以直接搬進 React，`.dc.html` 的樣板語法（`sc-for`、`sc-if`、`{{ }}`）不用沿用。

## 1. 頁面與路由

| 路由 | 內容 | 對應畫板 |
| --- | --- | --- |
| `/` | 首頁，區塊依序為 Hero、About、Studio、Schedule、Classes、Teachers、Pricing、Kind words、FAQ、Contact | Editorial |
| `/book` | 獨立預約頁，可帶 query 預選課程 | Main |

導覽列連結：About、Studio、Schedule、Classes、Teachers、Pricing、FAQ、Contact，右側一顆「Book a class」連到 `/book`。

## 2. 設計 Token

```css
:root {
  --paper: oklch(0.985 0.01 88);
  --paper-raised: oklch(0.995 0.006 88);
  --paper-sunk: oklch(0.962 0.016 86);
  --sand: oklch(0.935 0.028 82);
  --ink: oklch(0.27 0.03 150);
  --ink-soft: oklch(0.46 0.03 140);
  --fern: oklch(0.45 0.07 150);
  --forest: oklch(0.30 0.045 150);
  --forest-ink: oklch(0.95 0.02 85);
  --wheat: oklch(0.80 0.05 85);
  --clay: oklch(0.72 0.09 60);
  /* 第二主色，只用在 Pricing，低飽和磚紅 */
  --brick-text: oklch(0.46 0.085 36);
  --brick-fill-a: oklch(0.53 0.085 38);
  --brick-fill-b: oklch(0.42 0.07 34);
  --serif: "Fraunces", "Noto Serif TC", Georgia, serif;
  --sans: "DM Sans", "Noto Sans TC", system-ui, sans-serif;
}
```

字體用 Google Fonts：Fraunces 300、400、600，DM Sans 400、500、600。大標題用 Fraunces 300，第二行用 400。

## 3. 風格規則（請照這些做，不要自行加回去）

- 全部方角，沒有 border-radius
- 沒有邊框、分隔線和陰影，分組靠色塊、漸層與留白
- hover 不出現底線或色條，一律是「背景顏色漸強」。做法是用 `::before` 疊一層漸層，只改 `opacity`，transition 約 0.5 到 0.7 秒
- hover 不可以改變 padding、寬度或讓文字換行。標題類文字用 `white-space: nowrap` 加省略號
- 主按鈕是深綠漸層 `linear-gradient(90deg, var(--fern), oklch(0.38 0.06 152))`，hover 疊 `--forest`
- 首頁最上方有滿版斜向漸層，方向由右上到左下，往下用 mask 淡出
- 磚紅色只出現在 Pricing 區，推薦方案是磚紅漸層底加淺色字，其餘方案是淡暖色底，價格與連結用 `--brick-text`
- Kind words 和 Contact 以外的區塊都是淺色底。Kind words 是整條深綠漸層，字為淺色

首頁最上方漸層：

```css
.stage::before {
  content: ""; position: absolute; left: 0; right: 0; top: 0; height: 1300px;
  background: linear-gradient(to bottom left, oklch(0.93 0.05 70), oklch(0.965 0.03 90) 40%, oklch(0.9 0.06 140));
  -webkit-mask-image: linear-gradient(to bottom, #000 55%, transparent);
  mask-image: linear-gradient(to bottom, #000 55%, transparent);
  pointer-events: none;
}
```

## 4. 版面

- 內容寬度 `max-width: 1080px`，左右 padding 32px
- 區塊之間上方 padding 110px
- 區塊標題用「小標籤加大襯線標題」，標題 60px，第二行 `margin-left: 56px`
- Hero 的大標題 108px，絕對定位疊在大圖左緣上
- Studio 的三組圖文用 12 欄 grid，圖在 1 到 7 欄，標題跨 5 到 12 欄並以 `margin-top: -34px` 壓在圖上，第二組鏡像（`.flip`）

## 5. 資料結構

課表與老師不要寫死在元件裡，放在兩個 JSON（或之後換成 Google Sheet 轉 CSV 也可以，型別相同）。

```ts
type ClassType = { name: string; minutes: number; level: 1 | 2 | 3 | 4 | 5; levelLabel: string }
type Slot = { time: string; type: string; teacher: string } // time 為 "06:30"
type Schedule = {
  capacity: number
  classTypes: Record<string, ClassType>
  week: Record<'mon'|'tue'|'wed'|'thu'|'fri'|'sat'|'sun', Slot[]>
  exceptions: { date: string; time?: string; cancelled?: boolean; closed?: boolean }[]
}
type Teacher = { name: string; role: string; photo?: string; bio: string }
```

畫板裡的課表只有星期一是原站真實資料，其他六天是示意。上線前請用店家真實班表取代。剩餘名額在畫板是假資料，實作時要由預約後端提供。

### 課程 ID 與連結規則

ID 格式為 `{type}-{yyyy-mm-dd}-{hhmm}`，例如 `vinyasa-2026-11-26-1200`。

| URL | 行為 |
| --- | --- |
| `/book` | 完整選單，預設從今天開始 |
| `/book?class=vinyasa-2026-11-26-1200` | 預選該堂課，選單收合，只需填姓名與 Email |
| `/book?type=yin` | 只顯示某種課 |
| `/book?teacher=jonah` | 只顯示某位老師的課 |
| `/book?day=2026-11-28` | 開在指定日期 |

## 6. 預約頁行為（`/book`）

狀態：`day`（0 到 13）、`selectedId`、`expanded`、`name`、`email`、`done`。

- 日期條一次顯示 7 天，上方有「This week / Next week」切換，共可選 14 天，並顯示日期範圍
- 選日期後下方列出當天課程，每列固定欄寬：時間、課名與老師、時長與強度、剩餘名額、勾選記號。滿班（剩 0）的列 `disabled`
- 選課後右側面板（`position: sticky`）出現姓名與 Email 欄位，欄位未填完或 Email 格式不對時按鈕 `disabled`
- 預約成功顯示確認文字，並提供「Book another class」
- 面板下方有「Link to this class」，顯示並可複製該堂課的連結
- 帶 `?class=` 進來時，左側只顯示「這堂課的資訊與老師簡介」，並有「Choose a different class」展開完整選單。展開後保留已選的課
- 切換日期時課程列重新播放淡入上浮動畫。做法是用 `key={day}` 讓列重新掛載
- 畫面窄於 900px：欄位改單欄，面板取消 sticky，課程列隱藏強度與名額欄

Email 驗證建議用表單驗證函式庫，畫板裡只是簡單判斷。送出要接預約 API，目前畫板沒有後端。

## 7. 首頁各區塊重點

- **Hero**：「Fernlight / Yoga Studio」大字、簡介、「Book your trial class」與「View schedule」、右側 `studio-room` 大圖
- **About**：標題與段落、三個理念、三個大數字（12、25、$39）
- **Studio**：三組跨框圖文（class-in-session、props-shelf、yin-setup），再接 Arrive、Settle、Flow、Rest 四步
- **Schedule**：右上角兩顆 icon 按鈕切換檢視。日檢視是星期分頁加課程卡，週檢視是七欄整週表。每堂課連到 `/book?class=...`。icon 按鈕要有 `aria-label` 與 `aria-pressed`
- **Classes**：五張課程卡，每張數字右側有一個細線符號（見第 9 節）
- **Teachers**：三位老師，目前是漸層色塊加大字母，有真實照片時換成圖片
- **Pricing**：四個方案，Intro Offer 為推薦方案
- **Kind words**：三則評語，目前是範例文字
- **FAQ**：用原生 `<details>`，標題文字要包在 `<span>` 裡，hover 的疊層才不會蓋住文字
- **Contact**：米白漸層底，左邊聯絡資訊與按鈕，右邊地圖

## 8. 動態（全部是 CSS）

- 進場：`rise` 淡入上浮，Hero 標題與簡介有延遲
- 圖片：載入時 `settle`（縮小淡入），hover 慢慢放大到 1.04
- 捲動浮現：用 `animation-timeline: view()` 加 `@supports` 包起來，不支援的瀏覽器就不做動畫
- 預約頁與 Hero 的色塊：緩慢上下漂浮
- 一定要加：

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation: none !important; transition: none !important; }
}
```

## 9. 課程符號 SVG

五個符號都是 1px 細線，viewBox `0 0 64 64`，顯示大小 72px，顏色 `--fern`，線條端點圓角。hover 時才動，並且要把可動元素設 `transform-box: fill-box; transform-origin: center`。注意：帶有 `transform` 屬性的內層元素不要設這個，否則位置會偏。

| 課程 | 符號 | hover 動畫 |
| --- | --- | --- |
| Beginner Basics | 兩圈同心圓，外圈有缺口並帶一顆小點 | 外圈旋轉 |
| Gentle Flow | 兩道細波浪 | 兩道往相反方向擺動 |
| Yin & Restore | 月牙輪廓加細十字星 | 月牙搖晃，星星閃爍 |
| Vinyasa Flow | 兩個交錯的傾斜橢圓軌道各帶一點 | 兩軌道反向旋轉 |
| Power Yoga | 中心小圓加 16 條長短放射線 | 放射線整組慢速旋轉 |

完整的 SVG 路徑與 keyframes 直接複製 `Editorial.dc.html` 裡「symbol marks on class cards」那段 CSS，以及 `class="gl"` 的五個 `<svg>`。

## 10. 建議的 React 元件切分

`Header`、`Hero`、`SectionHeading`、`AboutSection`、`StudioRows`、`ScheduleSection`（內含 `DayView`、`WeekView`、`ViewToggle`）、`ClassCards`、`ClassGlyph`、`TeacherGrid`、`Pricing`、`KindWords`、`Faq`、`ContactSection`、`BookPage`（內含 `WeekSwitch`、`DayStrip`、`ClassList`、`BookingPanel`、`LinkedClassSummary`）。

資料層：`useSchedule()` 負責讀取並展開成實際日期的課堂，`parseClassId()` 與 `buildClassId()` 負責連結規則。

## 11. 上線前要處理的事

1. 圖片：`studio-room`、`class-in-session`、`props-shelf`、`yin-setup` 要從原站專案取得並放進你的 assets
2. 地圖：畫板裡是示意 SVG，實作要換成真正的 Google Maps 嵌入。原站已有嵌入碼
3. 評語三則是範例文字，FAQ「取消政策」是 `[YOUR CANCELLATION POLICY]` 佔位，這兩處要向店家確認
4. 老師照片：原站是示意插圖，等店家提供
5. 預約送出、名額與確認信需要後端
6. 無障礙：按鈕全部用 `<button>` 或 `<a>`，焦點樣式是 `outline: 2px solid var(--fern)`。裝飾用 SVG 加 `aria-hidden="true"`
