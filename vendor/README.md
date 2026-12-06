# vendor/firebase.js

Firebase JS SDK 13.4.0（app / auth / firestore-lite）を1ファイルにまとめたもの。`cloud.js` が、ログインした端末でだけ読み込む。

作り直すとき:

```sh
npm i firebase@13.4.0 esbuild
npx esbuild tools/firebase-entry.js --bundle --format=esm --minify --legal-comments=eof --target=es2019 --outfile=vendor/firebase.js
```
