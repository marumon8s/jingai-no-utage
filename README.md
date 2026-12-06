# 人外の宴〜IDEA CRISIS〜

ガチャ＆ATBバトルゲーム。GitHub Pages で公開しています。

## クラウドセーブ（Firebase）

- `cloud.js` … Googleログイン＋Firestore で、ゲーム本体の `claude.use("db"|"user")` と同じ窓口を用意する。`FB_CONFIG` が `null` のあいだは何もしない（端末内セーブのみ）。
- `firestore.rules` … Firebase コンソール「Firestore Database → ルール」に貼る。
- 公開版 index.html を差し替えるときは、`<title>` の直後に `<script src="cloud.js"></script>` を入れ直すこと（ソーシャル画面の「claude.aiにログイン」の文言も差し替え）。
