# 澎湖崇慧青少年志工隊－組織章程與名冊運作簡報（去個資公開版）

本儲存庫整理《澎湖崇慧青少年志工隊》成員名冊之分析方法、去個資轉換腳本、完整組織分析報告，以及專為前賢長輩設計的**線上動態簡報**（透過 GitHub Pages 部署）。

- **線上動態簡報**：[https://sidstraw.github.io/penghu-chonghui-youth-roster-briefing/](https://sidstraw.github.io/penghu-chonghui-youth-roster-briefing/)
- **隱私原則**：本儲存庫與線上簡報**100% 排除個人資料**（零姓名、零電話、零 LINE ID、零出生年月日、零緊急聯絡人與推薦人姓名），僅公開組織章程與去個資統計結果。

---

## 專案目錄結構

```text
.
├── docs/                           # GitHub Pages 發布目錄
│   ├── index.html                  # 長輩友善 9 頁動態簡報（大字體切換、列印模式、自動輪詢）
│   ├── data.json                   # 去個資最新統計快照（零個人資料）
│   └── config.json                 # 即時輪詢設定檔（填入 Apps Script Web App 網址即啟用）
├── apps-script/
│   ├── Code.gs                     # 去個資輪詢 API（doGet() 僅讀《簡報資料來源》回傳統計 JSON）
│   └── DEPLOY_GUIDE.md             # 修改 Apps Script 前之備份步驟與 Web App 部署教學
├── scripts/
│   └── analyze_deidentified.py     # 本機匯出檔去個資轉換腳本（產出與 API 同格式之 data.json）
└── reports/
    ├── methodology.md              # 分析方法、去個資邊界、指標公式與輪詢架構說明
    └── full-report.md              # 完整組織章程與現況盤點報告（去個資版）
```

---

## 快速啟用「即時輪詢（Polling）」

1. 請先依照 [`apps-script/DEPLOY_GUIDE.md`](./apps-script/DEPLOY_GUIDE.md) **備份原始試算表內既有的 Apps Script**。
2. 於試算表的 Apps Script 中新增 `BriefingApi.gs`，貼入 [`apps-script/Code.gs`](./apps-script/Code.gs) 並部署為 Web App。
3. 將部署後的 `https://script.google.com/macros/s/.../exec` 網址填入 `docs/config.json` 的 `webAppUrl` 欄位（或直接在線上簡報右上角點擊「⚙️ 連線設定」貼上），簡報即會每 60 秒自動輪詢最新去個資統計。

---

## 本機重新產出去個資快照

若希望透過本機匯出的試算表更新靜態快照：

```bash
python3 scripts/analyze_deidentified.py \
  --input /path/to/exported.xlsx \
  --output docs/data.json
```

此腳本在程式層級僅讀取《簡報資料來源》與《下拉選單設定》，絕不讀取《總名冊》之個人聯絡與身分識別欄位。
