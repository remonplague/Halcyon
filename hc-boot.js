/* HALCYON - avvio della skin (provemashup.forumfree.it). Codice di Skylark.
   Si carica per primo dal riquadro "in cima": i dati salvati, il tema (Notte o Giorno), l'ora
   e le porte chiuse: chi non ha un account vede solo la Barriera. */
(function () {
  /* i dati salvati prendono il prefisso "hc:", cosi' non si mescolano con quelli degli altri forum
     sulle pagine condivise di msg.forumfree.it */
  try {
    var P = /^um[:-]/;
    [window.Storage && Storage.prototype].forEach(function (S) {
      if (!S) return;
      ["getItem", "setItem", "removeItem"].forEach(function (m) {
        var o = S[m];
        S[m] = function (k) {
          var a = [].slice.call(arguments);
          if (typeof k === "string" && P.test(k)) a[0] = "hc:" + k;
          return o.apply(this, a);
        };
      });
    });
  } catch (e) {}
  var H = document.documentElement, t = null, h = new Date().getHours();
  try { t = localStorage.getItem("um:tema"); } catch (e) {}
  if (h < 5) h += 24;
  /* hc-skin spegne la base di emergenza scritta in "Colori e stili" */
  H.classList.add("um-on", "hc-skin", t === "candele" ? "um-candele" : "um-ossidiana");
  H.setAttribute("data-ora", h < 9 ? "alba" : h < 17 ? "giorno" : h < 21 ? "vespro" : "notte");
  var b = document.body;
  if (!b || !/(^|\s)guest(\s|$)/.test(b.className)) return;
  if (/[?&]act=(Login|Reg|Lost_?Pass|Activate|Privacy|Validate|Auth)/i.test(location.search)) return;
  H.classList.add("um-locked");
  var css = document.createElement("style");
  css.textContent =
    "html.um-locked body>*:not(#um-gate){display:none!important}" +
    "html.um-locked,html.um-locked body{overflow:hidden!important;margin:0!important;padding:0!important;background:#05060a!important}" +
    "#um-gate{position:fixed;inset:0;z-index:99999;display:grid;place-items:center;overflow:hidden;font-family:'Space Mono',monospace;color:#e6e8ef}" +
    "#um-gate:before{content:'';position:absolute;inset:-30px;background:url('https://images.unsplash.com/photo-1617870435601-4a5d43be4bd7?w=1600&q=60&auto=format&fit=crop') 50% 50%/cover;filter:grayscale(1) blur(2px) brightness(.38)}" +
    "#um-gate .ud{position:absolute;left:-20%;right:-20%;top:46%;height:160%;border-radius:50% 50% 0 0/36% 36% 0 0;border-top:1px solid rgba(242,196,107,.7);background:radial-gradient(60% 30% at 50% 0,rgba(242,196,107,.16),transparent 70%);box-shadow:0 -2px 40px rgba(242,196,107,.35);animation:udB 7s ease-in-out infinite}" +
    "@keyframes udB{0%,100%{opacity:1}46%{opacity:.5}50%{opacity:.08}54%{opacity:.7}}" +
    "#um-gate .ug{position:relative;z-index:1;width:min(480px,88vw);padding:40px 38px 32px;text-align:center;border:1px solid rgba(242,196,107,.4);background:rgba(6,7,11,.82);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);box-shadow:0 30px 80px rgba(0,0,0,.6);animation:ugIn .9s cubic-bezier(.2,.8,.2,1) both}" +
    "#um-gate svg{width:70px;height:70px;overflow:visible}" +
    "#um-gate svg .o{fill:none;stroke:rgba(230,232,239,.35);stroke-width:1}" +
    "#um-gate svg .s{fill:#f2c46b;filter:drop-shadow(0 0 6px #f2c46b)}" +
    "#um-gate svg .c{fill:none;stroke:#fff6d8;stroke-width:1.4}" +
    "#um-gate svg .p{animation:ugO 12s linear infinite;transform-origin:35px 35px}" +
    "@keyframes ugO{to{transform:rotate(360deg)}}" +
    "#um-gate small{display:block;margin-top:14px;font-size:10.5px;letter-spacing:.32em;text-transform:uppercase;color:#f2c46b}" +
    "#um-gate h1{margin:10px 0 0;font:800 58px/.95 'Syne','Arial Black',sans-serif;letter-spacing:-.02em;text-transform:uppercase;color:#f4f2ec;text-shadow:4px 4px 0 #8a6214}" +
    "#um-gate p{margin:20px 0 24px;font:italic 400 17px/1.55 'Newsreader',Georgia,serif;color:#d9dbe3}" +
    "#um-gate .ub{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}" +
    "#um-gate a{display:inline-flex;align-items:center;justify-content:center;min-width:140px;height:42px;font-size:11px;letter-spacing:.22em;text-transform:uppercase;text-decoration:none;color:#f4f2ec;border:1px solid rgba(244,242,236,.35)}" +
    "#um-gate a.on,#um-gate a:hover{background:#f2c46b;color:#0a0a0a;border-color:#f2c46b}" +
    "#um-gate .uv{display:block;margin-top:18px;font:400 18px/1 'VT323',monospace;letter-spacing:.06em;color:#7fe3ff}" +
    "@keyframes ugIn{from{opacity:0;transform:translateY(18px) scale(.98)}}@media (prefers-reduced-motion:reduce){#um-gate .ug,#um-gate .ud,#um-gate svg .p{animation:none}}";
  document.head.appendChild(css);
  var g = document.createElement("div");
  g.id = "um-gate";
  var y = new Date().getFullYear() - 30;
  g.innerHTML = '<i class="ud" aria-hidden="true"></i><div class="ug"><svg viewBox="0 0 70 70" aria-hidden="true"><circle class="o" cx="35" cy="35" r="18"/><circle class="o" cx="35" cy="35" r="30"/><g class="p"><circle cx="65" cy="35" r="2.4" fill="#7fe3ff"/><circle cx="17" cy="35" r="1.8" fill="#b48cf0"/></g><circle class="s" cx="35" cy="35" r="8"/><path class="c" d="M33 29.5 36 34 34.4 36.6 37.4 41"/></svg>' +
    "<small>la città accesa · " + y + "</small><h1>Halcyon</h1>" +
    "<p>La Barriera è chiusa.<br>La città si sta preparando, e si entra solo su invito.</p>" +
    '<div class="ub"><a class="on" href="/?act=Login">Entra</a><a href="https://accounts.forumfree.it/?act=Reg&amp;cid=1090818">Registrati</a></div><span class="uv">segnale: debole</span></div>';
  b.appendChild(g);
})();
