# 小説本棚サイト（GitHub Pages + Notion + Googleドライブ）

## 構成

```text
Book.htmlでタイトル・作成日・作者名と小説PDFを登録
        ↓ PDFをGoogleドライブ「小説PDF」フォルダへ保存し、閲覧用URLを発行
Notion「小説目録」にタイトル・作成日・作者名・GoogleドライブURL・公開状態を登録
        ↓ GitHub Actionsが毎日／手動で取得
data/novels.json を生成
        ↓ GitHub Pagesへ公開
Book.html の本をクリック
        ↓
GoogleドライブのPDFプレビューを開く
```

Notionのトークンはブラウザへ出さず、GitHub ActionsのSecretだけで使います。

## Notion

作成済みデータベース：小説目録

- データベースID：`4390b3bf048581baa226d04abf157c5c`
- data source ID：`4390b3bf-0485-8141-856d-000b298305af`
- 列：タイトル、作成日、作者名、GoogleドライブURL、GoogleドライブファイルID、公開状態、更新日、作品ID（旧NolaノベルURL・小説PDF列は未使用）
- Googleドライブ保存先：「小説PDF」フォルダ（ID `1MtR_rTBxZTNwfO_BaRiVPGILKeWqWxb-`）

Webサイトへ出す作品は「公開状態」を「公開」にします。URLは `https://drive.google.com/` のPDFだけを受け付けます。公開するPDFは「リンクを知っている全員が閲覧可能」に設定します。

## GitHub側で必要な設定

1. Webサイト用リポジトリを作成する（無料プランでGitHub Pagesを使う場合は公開リポジトリ）。
2. このフォルダのファイルをリポジトリへ入れる。既存サイトへ組み込む場合は、公開するHTML・CSS・画像・動画を workflow の「Prepare public files」で `_site` へコピーする。
3. Notionの開発者向け接続に「小説目録」へのアクセスを許可する。既存の「Website Form Saver」を使う場合は、Content accessへ「小説目録」を追加する。
4. GitHubリポジトリの Settings → Secrets and variables → Actions に、Secret `NOTION_TOKEN` を登録する。トークンはチャットやコードへ書かない。
5. 必要なら Actions variable `NOTION_NOVEL_DATA_SOURCE_ID` を登録する。未設定時は上記data source IDを使う。
6. Settings → Pages → Build and deployment → Source を「GitHub Actions」にする。
7. Actionsから workflow を手動実行し、公開URLを確認する。

## 公開しないもの

GitHub Pagesはインターネット公開です。次はリポジトリへ入れないでください。

- `.env`
- Notion APIトークン
- ローカル中継サーバー用の秘密情報
- 未公開原稿や、友達の許可がない作品情報

現在のお問い合わせフォームはMac上の中継サーバー前提のため、GitHub Pages版ではそのまま動きません。公開版ではフォームを外すか、別のフォームサービス／公開用サーバーへ切り替えます。

## 友達から受け取る情報

作品ごとに次を確認します。

- 小説のPDFファイル
- 表示するタイトル
- 表示する作者名
- 作成日
- Webサイトへタイトルを載せ、Googleドライブのリンクを知っている人がPDFを閲覧・ダウンロードできる形で公開する許可
