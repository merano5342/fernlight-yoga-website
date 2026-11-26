# Google Sheet 設定與上線步驟

這份文件說明怎麼把網站接上你自己的 Google Sheet，以及怎麼部署到 Vercel。
還沒設定之前，網站會自動使用設計稿的示意資料，預約也只存在記憶體裡（重新啟動就會清空），方便本機開發與展示。

---

## 一、建立 Google Sheet

三種做法擇一，**最簡單的是 A**：

**A. 匯入範本檔（推薦）**
1. 下載專案裡的 `sheet-template/fernlight-sheet.xlsx`。
2. 打開你的 Google 試算表 →「檔案」→「匯入」→「上傳」→ 選這個檔案。
3.「匯入位置」選 **「取代試算表」** →「匯入資料」。7 個工作表會一次建好，已填入欄位名稱和示意資料。

**B. 什麼都不做，讓網站自己建**
只要把（甚至是空白的）試算表分享給服務帳戶（第三步），網站第一次讀取時會自動：
- 建立缺少的工作表，填入欄位名稱與示意資料；
- 空白的工作表填入欄位名稱與示意資料；
- 第一列是資料而不是欄位名稱的工作表，在最上面**插入**一列欄位名稱（不會覆蓋你的資料）。
做了哪些修補，會記錄在 Vercel 的 Logs（搜尋 `[google-sheet]`）。

**C. 手動逐一匯入 CSV**
建立 7 個工作表 `studio`、`class_types`、`teachers`、`schedule`、`exceptions`、`pricing`、`bookings`，每個分別匯入 `sheet-template/` 裡同名的 CSV（匯入位置選「取代目前的工作表」）。

試算表網址中 `/d/` 和 `/edit` 之間的那串文字就是 **Sheet ID**。
例：`https://docs.google.com/spreadsheets/d/`**`1AbCdEf...xyz`**`/edit`

> 第一列是欄位名稱，請不要修改。

---

## 二、建立 Google 服務帳戶（約 10 分鐘）

服務帳戶是給程式使用的 Google 帳號，網站透過它讀寫你的 Sheet。

1. 打開 [Google Cloud Console](https://console.cloud.google.com/)，用你的 Google 帳號登入。
2. 上方專案選單 →「新增專案」，名稱例如 `fernlight-website` → 建立。
3. 左側選單「API 和服務」→「程式庫」→ 搜尋 **Google Sheets API** → 點進去按「啟用」。
   **一定要在服務帳戶所屬的同一個專案啟用**。漏掉這步，Vercel Logs 會出現「Google Sheets API has not been used in project … or it is disabled」。
4. 左側選單「API 和服務」→「憑證」→「建立憑證」→「服務帳戶」。
   名稱填 `fernlight-sheet`，其他保持預設，一路按「完成」。
5. 在憑證頁面點剛建立的服務帳戶 →「金鑰」分頁 →「新增金鑰」→「建立新的金鑰」→ 選 **JSON** → 建立。
   瀏覽器會下載一個 `.json` 檔，**請妥善保管，不要上傳到 GitHub 或傳給別人**。
6. 打開這個 JSON 檔，找到兩個值：
   - `client_email`：長得像 `fernlight-sheet@fernlight-website.iam.gserviceaccount.com`
   - `private_key`：以 `-----BEGIN PRIVATE KEY-----` 開頭的一長串文字

---

## 三、把 Sheet 共用給服務帳戶

回到你的 Google Sheet → 右上角「共用」→ 貼上上一步的 `client_email` → 權限選 **「編輯者」** → 取消勾選「通知對方」→ 共用。

---

## 四、填入環境變數

### 本機開發

在專案根目錄建立 `.env.local`（這個檔案已被 Git 忽略，不會上傳）：

```
GOOGLE_SERVICE_ACCOUNT_EMAIL=fernlight-sheet@fernlight-website.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nMIIE...\n-----END PRIVATE KEY-----\n"
GOOGLE_SHEET_ID=1AbCdEf...xyz
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

`GOOGLE_PRIVATE_KEY` 直接複製 JSON 檔裡 `private_key` 的值（包含 `\n`）。前後有沒有雙引號都可以，網站會自動處理。

重新執行 `pnpm dev`，首頁課表就會改讀你的 Sheet。

### Vercel（正式網站）

Vercel 專案 →「Settings」→「Environment Variables」，新增同樣四個變數。
`NEXT_PUBLIC_SITE_URL` 填正式網址，例如 `https://fernlight-yoga.vercel.app`，或你自己的網域。

---

## 五、部署到 Vercel

1. 到 [vercel.com](https://vercel.com/) 用 GitHub 登入。
2.「Add New…」→「Project」→ 選擇 `fernlight-yoga-website` 這個 repo →「Import」。
3. Framework 會自動偵測為 Next.js，不用改設定。
4. 展開「Environment Variables」，填入第四步的四個變數 →「Deploy」。
   **正式網站沒有設定這些變數時，預約功能會直接回覆錯誤**，不會假裝預約成功，避免學員以為訂到了、店家卻收不到。
5. 之後每次推送到 `main`，Vercel 都會自動重新部署；推送到其他分支會產生預覽網址。

---

## 六、店家日常操作

| 想做的事 | 怎麼做 |
| --- | --- |
| 改固定課表 | 在 `schedule` 新增、刪除或修改列。`day` 填 `mon`～`sun`，`time` 用 24 小時制 `06:30` |
| 某天某堂課取消 | 在 `exceptions` 新增一列：`date` 填 `2026-12-24`，`time` 填 `19:00`，`cancelled` 填 `TRUE` |
| 某天整天休息 | 在 `exceptions` 新增一列：只填 `date`，`closed` 填 `TRUE` |
| 新增老師 | 在 `teachers` 新增一列。`id` 用小寫英文（例如 `sara`），`tone` 填 `forest`、`clay` 或 `sage` 決定色塊顏色 |
| 新增課程類型 | 在 `class_types` 新增一列。`level` 是 1–5 的強度 |
| 改價格 | 修改 `pricing`。`features` 用 `|` 分隔多個項目，`featured` 填 `TRUE` 的方案會用磚紅色強調 |
| 改地址、電話、人數上限 | 修改 `studio` 的 `value` 欄。`hours` 的格式是 `Mon–Fri=6 AM–8 PM|Sat–Sun=7:30 AM–6 PM` |
| 取消某位學員的預約 | 在 `bookings` 找到那一列，把 `status` 改成 `cancelled`，名額會立刻釋出 |
| 查看預約 | 直接看 `bookings`。可以用 Google Sheet 的篩選功能依 `date` 或 `class_id` 篩選 |

修改後最多 **1 分鐘**網站就會更新。剩餘名額則是即時的。

### 注意事項

- 填錯格式的列（例如時間寫成「早上六點」）會被網站略過，不會讓整個網站壞掉。
- `bookings` 工作表請不要調整欄位順序、不要排序，也不要在中間插入或刪除列（要整理時可以用「篩選」檢視，不會改變列的順序）。
- 如果網站一段時間沒更新，請確認 Sheet 仍有共用給服務帳戶。
- `bookings` 會越來越長。建議每隔幾個月，把已經過去的預約剪下貼到另一個工作表（例如 `bookings_2026`），只保留未來的預約，網站讀取會比較快。
- 預約頁顯示的剩餘名額最多延遲 10 秒；真正送出預約時一定會以 Sheet 最新資料檢查。

---

## 七、照片與地圖

**照片**：放在 `public/images/`（`studio-room.jpg`、`class-in-session.jpg`、`props-shelf.jpg`、`yin-setup.jpg`）。
要換照片時，用同樣檔名覆蓋即可；路徑設定在 `lib/data/content.ts` 的 `photos`。
老師照片填在 `teachers` 工作表的 `photo` 欄（完整網址，或 `/images/xxx.jpg`）。

**地圖**：聯絡區直接嵌入 Google 地圖，不需要 API 金鑰。
- `studio` 的 `map_embed_url` 留空：網站會用地址自動產生地圖。
- 想指定精準的店家標記：在 Google 地圖搜尋店家 →「分享」→「嵌入地圖」→ 複製 `src="…"` 引號裡的網址，貼到 `map_embed_url`。
