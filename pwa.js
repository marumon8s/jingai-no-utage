/* 📱 設定画面の「ホーム画面に追加」
   - Android など（Chrome/Edge）：ブラウザの「インストール」画面をそのまま出す
   - iPhone/iPad：ページからは追加できない仕様なので、手順を絵つきで案内する
   - すでにホーム画面から開いているときは行ごと出さない */
(function(){
  "use strict";
  var standalone = (window.matchMedia && matchMedia("(display-mode: standalone), (display-mode: fullscreen)").matches) || navigator.standalone === true;
  if (standalone || window.claude && !window.claude.__firebase) return;
  var ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var promptEv = null;
  addEventListener("beforeinstallprompt", function(e){ e.preventDefault(); promptEv = e; });
  addEventListener("appinstalled", function(){ var r = document.getElementById("pwarow"); if (r) r.remove(); });

  function guide(){
    var m = document.createElement("div");
    m.style.cssText = "position:fixed;inset:0;z-index:9500;display:flex;align-items:center;justify-content:center;background:rgba(8,4,18,.8);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)";
    var step = function(n, t){ return '<div style="display:flex;gap:10px;align-items:flex-start;margin:8px 0"><b style="flex:0 0 24px;height:24px;border-radius:50%;background:#e0b85c;color:#241606;display:flex;align-items:center;justify-content:center;font-size:13px">' + n + '</b><div style="font-size:13.5px;line-height:1.6">' + t + '</div></div>'; };
    var ico = function(s){ return '<span style="display:inline-block;padding:0 6px;border:1px solid rgba(220,200,142,.6);border-radius:6px;font-family:system-ui;font-weight:700">' + s + '</span>'; };
    m.innerHTML = '<div style="width:min(92vw,440px);background:linear-gradient(180deg,#2a1d44,#160f2a);border:1px solid rgba(220,200,142,.55);border-radius:18px;padding:16px;font-family:var(--serif,serif);color:#f3e9d2">'
      + '<h3 style="margin:0 0 6px;letter-spacing:.15em;font-weight:500">📱 ホーム画面に追加</h3>'
      + '<p style="margin:0 0 6px;font-size:12.5px;opacity:.8;line-height:1.6">' + (ios ? "iPhoneではゲームから直接は追加できないので、Safariのメニューから追加してね。追加したアイコンから開くと、アドレスバーなしの全画面で遊べます。" : "ブラウザのメニューから追加できます。追加したアイコンから開くと全画面で遊べます。") + '</p>'
      + (ios
        ? step(1, "アドレスバーの横の " + ico("…") + " を押して「共有」を選ぶ（古いiOSでは画面下の " + ico("□↑") + " ）")
          + step(2, "下にスクロールして「ホーム画面に追加」")
          + step(3, "「Webアプリとして開く」がオンなのを確かめて「追加」")
        : step(1, "ブラウザのメニュー " + ico("⋮") + " を開く")
          + step(2, "「ホーム画面に追加」または「アプリをインストール」を選ぶ"))
      + '<p style="margin:8px 0 0;font-size:12px;opacity:.75;line-height:1.6">※ ホーム画面から開いたゲームは、ブラウザとセーブの保存場所が別になります。続きから遊ぶときは「☁ クラウドセーブ」にログインするか、「📦 引き継ぎコード」で移してね。</p>'
      + '<div style="text-align:right;margin-top:12px"><button class="gold" style="padding:8px 20px;font-size:14px">わかった</button></div></div>';
    m.addEventListener("click", function(e){ if (e.target === m || e.target.tagName === "BUTTON") m.remove(); });
    document.body.appendChild(m);
  }

  function setup(){
    var anchor = document.getElementById("codeout"); if (!anchor) return;
    var row = document.createElement("div"); row.className = "srow"; row.id = "pwarow";
    row.innerHTML = '<span>📱 ホーム画面に追加<small style="display:block;font-weight:400;font-size:11px;opacity:.7">全画面で遊べるようになります</small></span><button id="pwabtn" class="sub" style="white-space:nowrap">追加する</button>';
    var codeRow = anchor.parentNode; codeRow.parentNode.insertBefore(row, codeRow.nextSibling);
    document.getElementById("pwabtn").onclick = function(){
      if (promptEv) { var e = promptEv; promptEv = null; e.prompt(); e.userChoice.then(function(c){ if (c && c.outcome === "accepted") row.remove(); }, function(){}); return; }
      guide();
    };
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", setup); else setup();
})();
