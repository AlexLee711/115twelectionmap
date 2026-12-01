# 115年地方選舉開票地圖

115年（2026）九合一地方選舉開票結果的互動地圖：縣市長、縣市議員、鄉鎮市長、村里長與公投第22案。
純靜態網站，沒有後端，可以直接放在 GitHub Pages、Netlify、Cloudflare Pages 等任何靜態網站服務。

## 用 GitHub Pages 發布

1. 在 GitHub 建立一個新的 repository（例如 `election-map-2026`），設為 Public。
2. 把這個資料夾裡的所有檔案（`index.html`、`dash-shim.js`、`data/`、`README.md`）上傳到 repository 的根目錄。
   網頁上傳：repository 頁面 → Add file → Upload files，把整個資料夾內容拖進去，再按 Commit changes。
3. 到 Settings → Pages，Source 選 "Deploy from a branch"，Branch 選 `main`、資料夾選 `/ (root)`，按 Save。
4. 等一兩分鐘，網址會出現在同一頁，格式是 `https://<你的帳號>.github.io/<repository 名稱>/`。

## 本機預覽

資料檔是用 fetch 讀取的，直接雙擊 index.html 會讀不到，要用一個本機伺服器：

```
python3 -m http.server 8000
```

然後打開 http://localhost:8000 。

## 分享特定畫面

網址後面的 `#…` 會記住目前看的位置，例如：

- 高雄市議員第7選舉區：`#mode=council&county=64000&dist=7`
- 臺東市各村里長：`#mode=village&county=10014&town=臺東市`
- 公投、以鄉鎮市區顯示：`#mode=referendum&level=town`

## 檔案

- `index.html`：頁面與所有繪圖程式。
- `dash-shim.js`：讀取資料檔、記錄目前畫面（網址 #）並重繪的小程式。
- `data/`：開票資料與地圖界線（JSON）。`data/vil/` 是各縣市的村里界線，只有點進村里時才載入。

## 資料來源與授權

- 開票資料：中央選舉委員會「全國投開票所一覽表」（縣表3-1、3-2、3-3、3-5 與公投資料夾）。
- 議員應選與婦女保障名額：中選會 115年8月20日 中選務字第1153150253號公告。
- 議員候選人性別：改作自維基百科「2026年中華民國直轄市議員及縣市議員選舉選舉區投票結果列表」，依 CC BY-SA 4.0 授權；
  其中 3 位依官方資料或查證更正，各縣市男女人數已與中選會性別統計表核對一致。
- 地圖界線：taiwan-atlas（MIT 授權，源自內政部國土測繪中心）。
- 當選標記為依公職人員選舉罷免法計算，正式結果以中選會公告為準。
- 外部載入：d3 7.9.0（cdnjs）、Noto Sans TC / Noto Serif TC（Google Fonts）。
