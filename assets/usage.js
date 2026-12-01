/* ツールの利用回数を数える。ページを開いてから最初にツールを操作したとき（入力・選択・ボタン）に1回だけ、
   「どのツールが使われたか」だけを /api/use に送る。入力した内容は送らない。
   自分の閲覧（?mmc-internal=1 を開いたブラウザ）は数えない。 */
(function(){
  try { if (localStorage.getItem("mmc-internal") === "1") return; } catch (e) {}
  var m = location.pathname.match(/^\/tools\/([a-z0-9-]+)\//);
  if (!m) return;
  var tool = m[1], sent = false;
  function onAct(ev){
    if (sent || !ev.isTrusted) return;
    var t = ev.target;
    if (!t || !t.closest || !t.closest("main")) return;
    if (!t.closest("input,textarea,select,button,[role=button],[contenteditable],label")) return;
    sent = true;
    var body = JSON.stringify({ t: tool, e: "use" });
    try {
      if (navigator.sendBeacon && navigator.sendBeacon("/api/use", new Blob([body], { type: "text/plain" }))) return;
    } catch (e) {}
    try { fetch("/api/use", { method: "POST", body: body, keepalive: true, headers: { "Content-Type": "text/plain" } }); } catch (e) {}
  }
  ["input", "change", "click"].forEach(function(n){ document.addEventListener(n, onAct, true); });
})();
