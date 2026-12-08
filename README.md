# 函數波產生器與示波器 3D 實驗室｜電子實習版

本專案整理自 `3d (3).html`，供高一物理與電子實習使用。以四個教學分頁探索雙機操作、3D 標籤與李賽氏圖形。

- 桌面使用滑鼠拖曳與滾輪，觸控裝置使用單指旋轉與雙指縮放。
- 窄螢幕預設收合教學面板。用工具列上的面板按鈕開啟，並在面板內捲動操作。
- 語音導覽使用瀏覽器提供的語音。離線朗讀需要裝置有可離線使用的繁體中文語音，字幕可直接閱讀。

## 檔案結構

```text
3d-lab-03/
├── .nojekyll                 # GitHub Pages 直接提供靜態檔案
├── index.html                # 首頁與教學介面
├── manifest.webmanifest      # 安裝資訊、啟動網址和圖示
├── sw.js                     # 離線快取與版本更新
├── README.md
└── assets/
    ├── css/
    │   ├── tailwind.css      # 已編譯的 Tailwind 3.4.17 樣式
    │   └── lab.css           # 原版實驗室樣式與 RWD
    ├── js/
    │   ├── app.js            # 3D、儀器模擬、語音與教學內容
    │   ├── layout.js         # 面板狀態、版面測量與 3D 渲染尺寸
    │   └── pwa.js            # 註冊 Service Worker
    ├── icons/                # 安裝、遮罩與 Apple 觸控 PNG 圖示
    └── vendor/               # 本機套件與授權資訊
```

## 本機預覽

在此資料夾開啟終端機，用 Python 3 啟動靜態伺服器。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

用瀏覽器開啟 [本機實驗室](http://localhost:8000/)。3D 場景需要支援 WebGL 的瀏覽器，PWA 需要 HTTPS 或 localhost。

## 發佈到 GitHub Pages

1. 建立 GitHub 儲存庫，把本資料夾裡的所有檔案與 `assets/` 放在儲存庫根目錄，讓 `index.html` 與 `README.md` 位於同一層。請一併提交 `.nojekyll`。
2. 推送到 `main`。在儲存庫的 **Settings → Pages**，將來源選為 **Deploy from a branch**，並選擇 **main** 和 **/(root)** 後儲存。
3. 依 Pages 顯示的 HTTPS 網址開啟網站。專案網站通常使用 `https://<帳號>.github.io/<儲存庫>/`。

[GitHub Pages 發佈設定](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 安裝、離線與更新

首次連線開啟網站時，Service Worker 會儲存 3D、樣式、教學及訊號音所需檔案。待背景快取完成，即可離線重新開啟首頁。Chromium 可從網址列或選單安裝。iPhone／iPad 可在 Safari 的分享選單選擇「加入主畫面」，選單文字依系統版本而異。

發布更新時，在 `sw.js` 更換 `CACHE_NAME` 的版本後綴。增刪執行時需要的檔案時，也更新 `APP_FILES`。瀏覽器下載新版本後，關閉目前網站的所有分頁及安裝視窗再重開，即可載入更新。

[MDN 的 PWA 安裝說明](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable)

## 第三方套件

- Three.js 0.128.0 與同版 OrbitControls。授權見 [Three.js 授權](assets/vendor/three.LICENSE.txt)。
- Tone.js 14.8.49。授權見 [Tone.js 授權](assets/vendor/tone.LICENSE.txt)及[隨附的第三方聲明](assets/vendor/Tone.js.LICENSE.txt)。
- GSAP 3.12.2。授權見 [GreenSock Standard License](https://gsap.com/standard-license)。
- Tailwind CSS 3.4.17。授權見 [Tailwind 授權](assets/vendor/tailwind.LICENSE.txt)。
