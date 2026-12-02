# あなたが一人目の視聴者です

再生回数 0 回の YouTube 動画を、ブラウザの中で引いて見る静的サイトです。サーバーもデータベースも使いません。

## 手元で見る

```bash
python3 -m http.server 8741
```

ブラウザで http://127.0.0.1:8741 を開きます。

## 中身

- `index.html` `css/` `js/app.js` … 画面と抽選
- `data/videos.json` … 動画 5,000 本
- `assets/` … iMac とこすくまくん
- `fonts/` … Noto Sans JP（SIL Open Font License 1.1）

抽選はブラウザ内です。見た記録はこの端末の localStorage に残ります。再生は youtube-nocookie.com の埋め込みです。

## 公開するとき

ビルドはありません。このフォルダをそのまま置きます。

- GitHub Pages … リポジトリのルートを公開する
- Cloudflare Pages … ビルドコマンドなし、出力ディレクトリは `/`

まだ公開しない前提です。
