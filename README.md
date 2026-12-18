# TRAVELER 旅行手帳（多趟權限版 v2・精簡雙分頁・Firebase 免費架構）

一個網站管理多趟旅行：
- **管理員（林鈺庭）**：可切換、管理全部旅行，編輯行程（含「行前重點備註」）與記帳，管理每趟旅伴專屬連結，並支援「行程 JSON 匯出／匯入（不覆蓋現有記帳）」。
- **旅伴專屬連結（`?trip=<tripId>&token=<token>`）**：不用註冊、不用登入，打開後**只看得到自己所屬的那一趟旅行**（無旅行切換列表，後端 `firestore.rules` 嚴格禁止跨趟讀取）；行程與「行前重點備註」為**唯讀**；同趟旅伴共用**記帳本**，可新增／編輯／刪除並自動標記記錄人，系統自動計算每人已付、應分攤與「誰該給誰多少錢」。
- **內建四趟最新行程**：阿里山家人行、沖繩母女行、森鄰水岸家庭一日遊、太平山＋宜蘭朋友行（依最新 v2 準據）。
- **兩種執行模式**：
  - 未填 `firebase-config.js`：自動進入**本機離線示範模式**（localStorage），可立即在瀏覽器測試全部功能。
  - 填妥 `firebase-config.js` 並套用 `firestore.rules`：自動啟用 **Firebase Spark 免費雲端多人即時同步**（零 Cloud Functions、免綁信用卡）。

## v2 介面
- 每趟旅行只有兩個分頁：**行程**、**記帳**。
- 「行程」分頁頂部有可收合的「📌 行前重點備註」，彙整交通票券、訂位／訂房編號、住宿、參觀地點與備註、打包重點、行前待辦與費用紀錄；管理員可按「編輯行前重點備註」修改，旅伴只能閱讀。
- 匯出／匯入行程 JSON 會包含行程與「行前重點備註」，永遠不會覆蓋記帳與旅伴專屬連結。

## 快速免費上線步驟（Firebase Spark + GitHub Pages）

1. 到 [Firebase Console](https://console.firebase.google.com) 建立專案（Spark 免費方案，不需綁信用卡）。
2. 新增網頁應用程式（`</>`），複製 `firebaseConfig` 貼進 `firebase-config.js`，並把 `ADMIN_EMAIL` 改成你的 Gmail。
3. 左側 **Authentication → Sign-in method** 啟用 **Google**（管理員用；若想用帳密也可加開 Email/Password）與 **匿名（Anonymous）**（旅伴專屬連結用）。
4. 左側 **Firestore Database → 建立資料庫**（位置選 `asia-east1` 台灣、正式版模式）。
5. 切到 Firestore **規則（Rules）** 分頁，貼上本資料夾 `firestore.rules` 的全部內容，將 `your.name@gmail.com` 換成你的 Gmail，按「發布」。
6. 將本資料夾全部檔案上傳到 GitHub Repository（Public）並開啟 **Settings → Pages**（Branch `main` / `root`）。
7. 回到 Firebase **Authentication → Settings → Authorized domains** 新增 `你的帳號.github.io`。
8. 開啟你的網址登入管理員帳號，按「**預載四趟行程**」即可開始使用！
