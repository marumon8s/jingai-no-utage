/* ☁ GitHub Pages版のクラウド機能（Firebase：Googleログイン＋Firestore）
   ゲーム本体が使っている claude.use("db"|"user"|"assets") と同じ形の窓口を、Firebaseで用意する。
   - ログインしたことがない端末では Firebase を一切読み込まない（起動を重くしない）
   - 設定画面を開いたときに裏で先読みし、ログインボタンを押したらすぐポップアップを出せるようにする
   - Claude上（window.claude がある）では何もしない */
(function(){
  "use strict";
  // ▼ Firebase コンソール「プロジェクトの設定 → マイアプリ」の firebaseConfig をここに貼る（null のままならクラウド機能はオフ）
  var FB_CONFIG = {
    apiKey: "AIzaSyD6zz39atyf3m8J6DW4hFoZi7m89xg-V6Y",
    authDomain: "jingai-no-utage.firebaseapp.com",
    projectId: "jingai-no-utage",
    storageBucket: "jingai-no-utage.firebasestorage.app",
    messagingSenderId: "163955530783",
    appId: "1:163955530783:web:7b18129a00edb2c6acc92a"
  };

  if (window.claude || !FB_CONFIG) return;
  var EMU = location.hostname === "localhost" || location.hostname === "127.0.0.1";   // 手元の動作確認用（エミュレーターにつなぐ）
  var FLAG = "fb_login", MIN_GAP = 30000;   // セーブは同じ場所へ30秒に1回まで（無料枠の書き込み回数を守る）
  var sdk = null, app = null, auth = null, fs = null, authReady = null, me = null, urgent = 0;
  var lastW = {};
  var BASE = (document.currentScript && document.currentScript.src) || location.href;

  function load(){
    if (sdk) return sdk;
    sdk = import(new URL("vendor/firebase.js", BASE).href).then(function(F){
      app = F.initializeApp(FB_CONFIG);
      auth = F.getAuth(app);
      fs = F.initializeFirestore(app, { ignoreUndefinedProperties: true });
      if (EMU) { try { F.connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true }); F.connectFirestoreEmulator(fs, "127.0.0.1", 8080); } catch (e) {} }
      authReady = new Promise(function(res){ var off = F.onAuthStateChanged(auth, function(u){ me = u; try { if (u) localStorage.setItem(FLAG, "1"); } catch (e) {} off(); res(u); }); });
      return F;
    });
    sdk.catch(function(){ sdk = null; });
    return sdk;
  }

  function wrapSnap(s){ var ok = s.exists(); return { id: s.id, exists: ok, data: function(){ return ok ? s.data() : undefined; } }; }
  function sleep(ms){ return new Promise(function(r){ var t = setTimeout(done, ms); function done(){ clearTimeout(t); document.removeEventListener("visibilitychange", vis); r(); } function vis(){ if (document.hidden) done(); } document.addEventListener("visibilitychange", vis); }); }

  function makeQuery(F, path, cons){
    var q = {
      where: function(f, op, v){ return makeQuery(F, path, cons.concat([F.where(f, op, v)])); },
      orderBy: function(f, d){ return makeQuery(F, path, cons.concat([F.orderBy(f, d || "asc")])); },
      limit: function(n){ return makeQuery(F, path, cons.concat([F.limit(n)])); },
      get: function(){ return F.getDocs(F.query.apply(null, [F.collection(fs, path)].concat(cons))).then(function(r){ var d = r.docs.map(wrapSnap); return { docs: d, empty: !d.length, size: d.length }; }); }
    };
    return q;
  }
  function makeDb(F){
    return {
      doc: function(path){
        var ref = F.doc(fs, path);
        return {
          get: function(){ return F.getDoc(ref).then(wrapSnap); },
          set: function(obj){
            var gap = /^data\/users\//.test(path) && !urgent ? (lastW[path] || 0) + MIN_GAP - Date.now() : 0;
            return (gap > 0 && !document.hidden ? sleep(gap) : Promise.resolve()).then(function(){ lastW[path] = Date.now(); return F.setDoc(ref, JSON.parse(JSON.stringify(obj))); });
          },
          delete: function(){ return F.deleteDoc(ref); }
        };
      },
      collection: function(path){ return makeQuery(F, path, []); }
    };
  }

  // 本体から見える窓口（ログインしていなければ null を返す＝今まで通り端末内だけで動く）
  var cache = {};
  function use(kind){
    if (kind === "assets") return Promise.resolve(null);   // 画像アップロードは開発者モード専用（公開版では使わない）
    if (cache[kind]) return cache[kind];
    var had = false; try { had = localStorage.getItem(FLAG) === "1"; } catch (e) {}
    if (!had) return Promise.resolve(null);
    cache[kind] = load().then(function(F){
      return Promise.race([authReady, new Promise(function(r){ setTimeout(function(){ r(null); }, 10000); })]).then(function(u){
        if (!u) return null;
        if (kind === "db") return makeDb(F);
        if (kind === "user") return { id: function(){ return Promise.resolve(u.uid); }, can: function(){ return Promise.resolve(true); } };
        return null;
      });
    }).catch(function(){ return null; });
    return cache[kind];
  }
  window.claude = { use: use, __firebase: true };

  // ===== 設定画面：Googleログインの行 =====
  function setup(){
    var after = document.getElementById("savenow"); if (!after) return;
    var row = document.createElement("div"); row.className = "srow"; row.id = "fbrow";
    row.innerHTML = '<span>☁ クラウドセーブ<small id="fbst" style="display:block;font-weight:400;font-size:11px;opacity:.7"></small></span><button id="fbbtn" class="sub" style="white-space:nowrap">…</button>';
    after.parentNode.parentNode.insertBefore(row, after.parentNode);
    var st = document.getElementById("fbst"), btn = document.getElementById("fbbtn");
    function show(){
      var had = false; try { had = localStorage.getItem(FLAG) === "1"; } catch (e) {}
      if (me) { st.textContent = "ログイン中（自動でバックアップ）"; btn.textContent = "ログアウト"; }
      else { st.textContent = had && !authReady ? "確認中…" : "Googleでログインすると、別の端末でも続きから遊べます"; btn.textContent = "ログイン"; }
    }
    show();
    function warm(){ load().then(function(){ return authReady; }).then(function(){ btn.dataset.ready = "1"; show(); }, function(){ st.textContent = "クラウドに接続できません（通信を確認してね）"; }); }
    var set = document.getElementById("set");
    if (set && window.MutationObserver) new MutationObserver(function(){ if (set.classList.contains("on")) warm(); }).observe(set, { attributes: true, attributeFilter: ["class", "style"] });
    try { if (localStorage.getItem(FLAG) === "1") warm(); } catch (e) {}
    function doLogin(F){
      var p = new F.GoogleAuthProvider(); p.setCustomParameters({ prompt: "select_account" });
      F.signInWithPopup(auth, p).then(function(r){ me = r.user; try { localStorage.setItem(FLAG, "1"); } catch (e) {} st.textContent = "ログインしました。読み込み直します…"; setTimeout(function(){ location.reload(); }, 400); },
        function(e){ var c = (e && e.code) || ""; show(); st.textContent = /popup-blocked/.test(c) ? "ポップアップが止められました。もう一度押してね" : /cancelled|closed/.test(c) ? "ログインをやめました" : /unauthorized-domain/.test(c) ? "このURLはFirebaseで許可されていません" : "ログインできませんでした（" + c + "）"; });
    }
    btn.onclick = function(){
      if (!auth) {   // 先読みが間に合っていないとき：読み込んでからそのままログインを試す
        btn.textContent = "準備中…";
        load().then(function(F){ return authReady.then(function(){ show(); if (!me) doLogin(F); }); }, function(){ show(); st.textContent = "クラウドに接続できません（通信を確認してね）"; });
        return;
      }
      sdk.then(function(F){
        if (me) {
          if (!confirm("ログアウトしますか？（この端末のデータはそのまま残ります）")) return;
          F.signOut(auth).then(function(){ try { localStorage.removeItem(FLAG); } catch (e) {} location.reload(); });
          return;
        }
        doLogin(F);
      });
    };
    // 「今すぐセーブ」は30秒待ちをせずにすぐ書く
    var f = window.__saveNow; if (f) window.__saveNow = function(){ urgent++; return f().finally(function(){ urgent--; }); };
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", setup); else setup();
})();
