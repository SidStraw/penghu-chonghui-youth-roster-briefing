# Apps Script 備份與去個資輪詢 API 部署指南

本指南說明如何在修改原始 Google 試算表的 Apps Script 之前**先完成安全備份**，接著新增去個資的 `doGet()` 輪詢端點，讓線上簡報能夠定時自動同步最新統計數據。

---

## 第一步：編輯前必做！完整備份現有 Apps Script

1. 開啟原始 Google 試算表。
2. 點選上方選單：**擴充功能 → Apps Script**。
3. 在左側檔案清單中，逐一點開所有既有的 `.gs`（例如 `程式碼.gs`）與 `.html` 檔案。
4. 將每個檔案的原始碼複製存檔至本機（或本儲存庫的備份資料夾，注意切勿把含個資或金鑰的硬編碼內容推上公開儲存庫）。
5. 建議同時在試算表上方點選 **檔案 → 建立副本**，為整份試算表含 Apps Script 留存一份雲端快照（例如命名為 `澎湖崇慧青少年界_成員名冊_修改前備份_YYYYMMDD`）。

---

## 第二步：新增去個資輪詢 API 腳本（不覆蓋原有程式碼）

1. 在 Apps Script 編輯器左側點選 **「+」→ 指令碼**，命名為 `BriefingApi`（系統會建立 `BriefingApi.gs`）。
   > 這樣做不會動到你原本在 `程式碼.gs` 中的任何函式或觸發條件。
2. 將本目錄下的 [`Code.gs`](./Code.gs) 完整內容複製並貼入 `BriefingApi.gs`，按下儲存（`Cmd + S` 或 `Ctrl + S`）。
   > 請保留檔案第一行的 `/** @OnlyCurrentDoc */`。這行註記會把整個專案的授權範圍限縮為「僅限目前這份試算表」（`spreadsheets.currentonly`）；若移除，Apps Script 會要求「存取你所有的 Google 試算表」這種敏感權限，在非專案擁有者的帳號授權時可能直接出現 **This app is blocked** 而無法部署。
3. （選擇性）在上方函式選單選擇 `testBuildPayload` 並按「執行」，於執行記錄確認回傳的 JSON **完全沒有姓名、電話、LINE ID、出生年月日或聯絡人資料**。

---

## 第三步：部署為網頁應用程式（Web App）

1. 點選 Apps Script 編輯器右上角 **「部署」→「新增部署作業」**。
2. 類型選擇齒輪圖示 → **「網頁應用程式」**。
3. 欄位設定如下：
   - **說明**：`去個資簡報輪詢 API v1`
   - **執行身分**：`我`（試算表維護者）
   - **誰可以存取**：`所有人`（因僅回傳去個資後的彙整統計 JSON，供 GitHub Pages 線上簡報輪詢讀取）
4. 點選 **「部署」**，首次部署需完成 Google 授權核准。
5. 複製產生的 **網頁應用程式網址**（格式如 `https://script.google.com/macros/s/AKfycb.../exec`）。

---

## 第四步：將輪詢網址接上線上簡報

有兩種方式可啟用即時輪詢（預設每 60 秒自動輪詢一次，亦可手動點擊「立即更新」）：

### 方式 A（推薦，所有長輩打開即自動同步）
編輯本儲存庫的 `public/config.json`，將 `webAppUrl` 填入剛剛複製的網址，執行 `pnpm build` 更新 `docs/` 後推送至 GitHub：

```json
{
  "webAppUrl": "https://script.google.com/macros/s/你的部署ID/exec",
  "pollIntervalSeconds": 60
}
```

### 方式 B（免改程式碼，直接測試或分享）
直接在簡報網址後方加上 `?api=` 參數分享：
`https://sidstraw.github.io/penghu-chonghui-youth-roster-briefing/?api=https://script.google.com/macros/s/你的部署ID/exec`

簡報右下角會顯示目前的資料來源（「即時資料」或「離線快照」）與更新時間，點選即可手動強制重新整理。
