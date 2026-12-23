# こまりごとラボ（旧 MMCreate）公式サイト

> 2026-12-22 方針変更：ものを売るサイトから、思いついたツールを並べる「ツールの星空」（ポートフォリオ）へ。トップ `index.html` は星空＋検索。
> 新しいツールを足したら、`index.html` の `TOOLS` に1行追加（g=星座、x・y=画面に対する位置、u=URL、t=検索用のことば）。星座は `GROUPS`。
> 追加したら `python3 scripts/build_links.py` を実行する（トップの「一覧で見る」の中身と、各ツールの「同じ星座のツール」を作り直す）。`sitemap.xml` にも追加する。
> 以前のトップ（シート販売・Web制作・アプリ紹介）は git の履歴（367e901 以前）に残っている。下の説明の「トップの一覧」「#apps」は旧トップの話。

1ページの静的サイト（HTML/CSSのみ、ビルド不要）。

- ソース：GitHub `mmcreate7/mmcreate-site`
- 公開：Cloudflare Pages（mmcreate7@gmail.com のアカウント、プロジェクト `komarigoto-lab`）。`main` に push すると自動デプロイ
- 本番URL：https://komarigoto-lab.pages.dev/
- 旧URL https://mmcreate-site.vercel.app/ は `vercel.json` で新URLへ転送するだけにしている（Vercel Hobby は商用利用不可のため 2026-11-13 に移転）
- 商品・価格を変えたら `index.html` の該当箇所を直して push する
- ツールは `tools/<名前>/index.html`。新しいツールは `assets/tool.css`（共通デザイン）と `assets/analytics.js`（計測）を読み込み、トップの一覧・関連ツール・`sitemap.xml` にも追加する
- 公開中のツール：電卓（calculator）、割り勘計算（warikan）、日数計算（days）、年齢・和暦早見表（age）、育休給付金の計算（ikukyu）、時給・月給・年収の換算（salary）、ポイント還元込みの比較（point）、文字数カウント（moji）、音声文字起こし（mojiokoshi）、やる気スイッチ診断（yaruki）、Ameba Owndの引っ越しツール（ownd-hikkoshi）、家事按分の計算（kaji-anbun）、掲載費の元が取れるか計算（keisaihi）、ドレミけんハモ（kenhamo・鍵盤ハーモニカで曲をつくり、うたを重ねる。2026-12-23）、年収の壁 今年あといくら働ける？（nenshu-kabe・2026年分の金額。毎年の税制改正・被扶養者の基準の変更を12月に確認して更新）、パソコン・備品の減価償却（genka-shokyaku・2026-12-15 公開。少額減価償却資産の特例の金額と期限（2029年3月31日まで）、10万円・20万円の線（令和9年度改正で見直しが要望・検討中。2026-12-15 時点で未決定）は、毎年12月の税制改正大綱と翌春の改正法で確認し、`MAX`・`CHANGE`・`limit`・`calc` の金額と本文・出典の日付を更新。照合表は AI企業フォルダ deliverables/developer/減価償却_照合表_2026-12-15.md）
- 外部のツール（ツール一覧にカードだけ置き、別のサイトへリンク）：フリマ利益ノート（https://furima-rieki-note.pages.dev/ ・本体は別リポジトリ `mmcreate7/furima-rieki`、2026-11-26 掲載）
- 公開中のアプリ（トップの「アプリ」セクション `#apps`）：こそだてノート（https://kosodate-note.pages.dev/ ・無料テスト版。アイコンは `assets/apps/kosodate-note.png`）。アプリ本体は別リポジトリ `mmcreate7/kosodate-note`。マイ棚（https://mytana-app.pages.dev/ ・無料テスト版。アイコンは `assets/apps/mytana.png`、本体は `mmcreate7/mytana`、LPは `apps/mytana/`。LPの画面写真は著作権に配慮し、架空のコレクションのイラストで撮影している。実物のフィギュア写真は使わない）。正式版（iOS）が出たら、この欄の説明とボタンを差し替える
- アプリのLP：`apps/<アプリ名>/index.html`（こそだてノートは `apps/kosodate-note/`、2026-11-26 追加）。画面写真は `img/`（紹介動画の `capture.py` と同じデモデータで撮影）、OGP画像は `img/ogp.jpg`（1200×630）、紹介動画は `promo.mp4`。アプリの機能やフォームURLが変わったらLPも直す
- 新しいアプリを載せるときは、`#apps` に `.app` のブロックを1つ追加し、アイコン（192px程度）を `assets/apps/` に置く
- 育休給付金の上限額・下限額は毎年8月1日に変わる。厚労省「基本手当日額等の適用について」を確認し、`tools/ikukyu/index.html` の DAILY_MAX・DAILY_MIN と本文・出典の日付を更新する（次回 2027年8月）

## 困りごと募集フォーム（2026-11-16 追加）
- ページ：`request/index.html`（https://komarigoto-lab.pages.dev/request/）。トップのナビ・ツール一覧の下・お問い合わせ欄からリンク
- 方針：いただいた困りごとは **基本的に無料のツールにして本サイトで公開する**。費用なし・売り込みなし、紹介は個人がわからない形で
- 仕組み：サーバーなし。送信ボタンでメールアプリが開き、mmcreate7@gmail.com 宛てに件名「【困りごと】…」で届く。届いた声は voice-research の悩み台帳に入れる
- 受信数を増やしたくなったら、Googleフォーム等の受付サービスに切り替える（オーナー承認が必要）
- （ブランチ feature/request-form・未公開）Formspree で「ページ内で送信完了」にする下書き。`<form id="f" action="FORM_ENDPOINT_HERE">` を Formspree のフォームURL（`https://formspree.io/f/…`）に書き換えると切り替わる。書き換えるまでは従来どおりメールアプリで送る。メールで送る方法は予備として残す。迷惑送信よけに隠し欄 `_gotcha` を入れてある

## アクセス解析（2026-11-13 Cloudflare Web Analytics に移行）
- 無料。見る場所：Cloudflare ダッシュボード → Analytics → Web analytics → komarigoto-lab.pages.dev（日別の訪問・ページビュー、ページ別、流入元、国、端末）
- 計測コードは各ページの `</head>` 直前。新しいページを作ったら同じコードを入れる
- 自分の閲覧は数えない：各ブラウザで一度だけ `https://komarigoto-lab.pages.dev/?mmc-internal=1` を開く（`?mmc-internal=0` で解除）。内蔵ブラウザは設定済み
- 11/13 に Vercel 側で数えた分は、Vercel のダッシュボード（mmcreate-site → Analytics）に残っている

## ツールの利用回数（2026-12-01 追加）
- 何を数えるか：各ツールのページを開いてから、最初にツールを操作したとき（入力・選択・ボタン）に1回。ページを開いただけでは数えない。送るのは「どのツールか」だけで、入力内容・IPアドレスは保存しない
- 仕組み：`assets/usage.js`（各ツールの `</body>` 直前で読み込み）→ `functions/api/use.js`（Cloudflare Pages Functions）→ D1 データベース `komarigoto-usage`（Pages の設定 → Bindings で変数名 `DB`）。費用は無料枠の範囲
- 自分の閲覧は数えない（Web Analytics と同じ `?mmc-internal=1` の設定を見る）
- 見る場所：Cloudflare ダッシュボード → Storage & databases → D1 → komarigoto-usage → Console で次のSQLを実行
  - 直近7日のツール別：`SELECT tool, SUM(n) AS uses FROM usage WHERE day >= date('now','+9 hours','-6 days') GROUP BY tool ORDER BY uses DESC;`
  - 日別：`SELECT day, tool, n FROM usage ORDER BY day DESC, n DESC LIMIT 100;`
- 新しいツールを作ったら、`<script src="../../assets/usage.js" defer></script>` を入れ、`functions/api/use.js` の TOOLS にツール名（フォルダ名）を足す。フッターの注記「このページでは、ページの閲覧状況（Cloudflare Web Analytics）と、ツールが使われた回数を数えています（入力した内容は送りません）。」も入れる
- 外部のツール（フリマ利益ノート）とアプリ（こそだてノート・マイ棚）は対象外

## 管理画面（2026-12-20 追加）
- URL：https://komarigoto-lab.pages.dev/admin/ （パスワード保護・検索に出ない）
- 見られるもの：PV・訪問・ツールの利用回数（今日／7日／28日）、日別の推移、流入元、ツール一覧（ツールごとのPV・利用回数・使われた率）
- 仕組み：`admin/index.html` → `functions/api/admin/stats.js`。パスワードは `functions/_admin-auth.js`（`functions/admin/_middleware.js` と `functions/api/admin/_middleware.js` から呼ぶ）
- ツール一覧は `sitemap.xml` の `/tools/…/`・`/apps/…/` から自動で作る。新しいツールを sitemap に足せば管理画面にも出る。外部のツール・アプリは `stats.js` の `EXTERNAL` に足す
- Cloudflare Pages の設定 → Variables and Secrets（オーナーが設定）
  - `ADMIN_PASSWORD`（Secret）… 管理画面のパスワード。未設定のあいだは管理画面は開けない
  - `CF_API_TOKEN`（Secret）… PV用。Custom token、権限 Account / Account Analytics / Read
  - `CF_ACCOUNT_ID` … CloudflareのアカウントID
  - 追加・変更したら再デプロイで反映
