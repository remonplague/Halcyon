/* HALCYON - la citta' accesa, 1996-1997. Motore del forum (provemashup.forumfree.it).
   Codice di Skylark. GDR originale: supereroi, agenti, Case e una Barriera intorno a una stella caduta.
   Impaginazione da Oltre la Foschia, motore da Solaria v6; identita', sistema e funzioni nuove.
   Con localStorage "um:dev" = "1" il motore si ferma: serve per provare una copia nuova. */
(function () {
  "use strict";
  var W = window, d = document, H = d.documentElement;
  var UM = W.UM = W.UM || {};
  if (UM.started) return;
  try { if (localStorage.getItem("um:dev") === "1" && !UM.dev) return; } catch (e) {}
  UM.started = 1;
  /* da dove arrivano i file (jsDelivr, versione fissata): le immagini caricate su GitHub stanno accanto al codice */
  var BASE = (function () { try { var s = d.currentScript && d.currentScript.src; return s ? s.replace(/[^\/?#]*([?#].*)?$/, "") : ""; } catch (e) { return ""; } })();

  /* ---------- attrezzi ---------- */
  function $(s, r) { return (r || d).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function el(tag, cls, html) {
    var e = d.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function norm(s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[’']/g, " ").replace(/[^a-z0-9\s-]/g, " ").replace(/\s+/g, " ").trim();
  }
  function param(name, url) {
    var m = String(url || location.search).match(new RegExp("[?&]" + name + "=([^&#]*)"));
    return m ? decodeURIComponent(m[1]) : "";
  }
  function num(t) { var m = String(t || "").replace(/\./g, "").match(/-?\d+/); return m ? +m[0] : 0; }
  var ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV"];
  var store = {
    get: function (k, ttl) {
      try { var o = JSON.parse(localStorage.getItem("um:" + k)); if (o && (!ttl || Date.now() - o.t < ttl)) return o.v; } catch (e) {}
      return null;
    },
    set: function (k, v) { try { localStorage.setItem("um:" + k, JSON.stringify({ t: Date.now(), v: v })); } catch (e) {} },
    del: function (k) { try { localStorage.removeItem("um:" + k); } catch (e) {} },
    wipe: function (pre) { try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf("um:" + pre) === 0) localStorage.removeItem(k); }); } catch (e) {} }
  };
  /* le pagine del forum sono in windows-1252 */
  function getDoc(url) {
    return fetch(url, { credentials: "same-origin" })
      .then(function (r) { return r.arrayBuffer(); })
      .then(function (b) { return new DOMParser().parseFromString(new TextDecoder("windows-1252").decode(b), "text/html"); });
  }
  /* dadi uguali per tutti: il seme e' il numero del messaggio */
  function seeded(str) {
    var h = 1779033703 ^ str.length;
    for (var i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    return function () {
      h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
      var t = (h ^= h >>> 16) >>> 0;
      return t / 4294967296;
    };
  }
  function onScroll(fn) {
    var busy = false;
    W.addEventListener("scroll", function () {
      if (busy) return;
      busy = true;
      requestAnimationFrame(function () { busy = false; fn(); });
    }, { passive: true });
    fn();
  }
  function ready(fn) { if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", fn); else fn(); }
  function plural(n, a, b) { return n + " " + (n === 1 ? a : b); }
  /* ======================================================================
     IL MONDO: Halcyon, la citta' accesa, 1996-1997.
     Il nostro mondo, nel 1996: una citta'-stato sul Mediterraneo cresciuta intorno a una stella caduta.
     Tre Anelli intorno al Cuore, le Sette Case, gli Accesi, ANGEL, la Barriera e la Grande Cometa (testi originali, in italiano)
     ====================================================================== */
  /* le icone di tumblr non servono piu': ogni luogo ha la sua fotografia (Unsplash) */
  var SET = {};
  function scelte(set, ix) { return []; }
  function muro(set, da, n) { return []; }
  /* le fotografie: Unsplash (licenza libera), una per sezione */
  var FOTO = {
    bacheca: "photo-1563912966-72b4b2bb0e4a", faro: "photo-1573655349936-de6bed86f839", presentazioni: "photo-1601042879364-f3947d3f9c16",
    alleanze: "photo-1518811554972-31f9ca219d5b", tomo: "photo-1784708949605-4cf2b785395e", schedario: "photo-1786310988081-ef95af12bcf8",
    libro: "photo-1581553673739-c4906b5d0de8", attesa: "photo-1581553672347-95d9444c0d2c", ritratti: "photo-1626951239445-2cac7065acda",
    legami: "photo-1545519068-40ce2593de95", squadre: "photo-1535976082000-c88417f678f4", incarichi: "photo-1583521214690-73421a1829a9",
    guglia: "photo-1745180390336-4a6ed24abd0d", case: "photo-1762637447266-38b3eb04f72c", vespera: "photo-1585349781000-d086e113b2a2",
    seraph: "photo-1772760224872-db7c8f49404a", halo: "photo-1791782060424-ec94ef00ce2a", mirror: "photo-1758613655322-8dc7822353f0",
    sidereo: "photo-1727034393564-dc7b0275686d", lungomare: "photo-1697899245842-b75fee1ba17c",
    porto: "photo-1759793431168-ab4f211308c7", lowline: "photo-1552072092-7f9b8d63efcb", vecchia: "photo-1554797589-7241bb691973",
    mondo: "photo-1781041004619-66bb30a23859", ricordi: "photo-1569100922300-119f061159ea",
    chiacchiere: "photo-1562541996-dc329febcdbc", giochi: "photo-1670960612763-1b05cb98c39b",
    o_acceso: "photo-1640871979307-a9ae26aed90b", o_erede: "photo-1505567959736-13553ce10cb4", o_riflesso: "photo-1560732725-c8d3a9ba6c8e",
    o_umano: "photo-1581553673739-c4906b5d0de8"
  };
  function foto(k, w) { return FOTO[k] ? "https://images.unsplash.com/" + FOTO[k] + "?auto=format&fit=crop&w=" + (w || 1100) + "&q=70" : ""; }
  var CITY = {
    hero: "https://images.unsplash.com/photo-1617870435601-4a5d43be4bd7?auto=format&fit=crop&w=2000&q=70",
    schedario: [foto("schedario")],
    gate: foto("guglia")
  };

  /* ---------- i tre Anelli ---------- */
  var ANELLI = [
    { k: "oro", n: "L'Anello d'Oro", b: "Oro", c: "#f2c46b", t: "Il centro, vicino al Cuore: la luce più forte, gli affitti più alti, le Case e il potere." },
    { k: "argento", n: "L'Anello d'Argento", b: "Argento", c: "#c9d3e6", t: "Il mezzo: negozi, televisioni, università, la spiaggia sulla baia. La vita di tutti i giorni." },
    { k: "ferro", n: "L'Anello di Ferro", b: "Ferro", c: "#ff6a4d", t: "Il bordo, contro la Barriera: luce fioca, porto, officine, vicoli. Qui la città si arrangia." }
  ];
  var AK2 = {};
  ANELLI.forEach(function (a) { AK2[a.k] = a; });

  /* ---------- i luoghi di gioco ----------
     k chiave, n nome, b etichetta breve, g capitolo, an Anello, col colore, fx l'effetto sull'immagine, lv quanto e' strana l'aria (1-4),
     mo chi si incontra, giorno/notte le due facce, chi/cap/terra/oggi/teme/luoghi la scheda del luogo,
     ang/r la posizione sulla mappa (gradi da nord, distanza dal Cuore in %) */
  var REGNI = [
    /* l'Anello d'Oro */
    { k: "guglia", n: "La Guglia", b: "Guglia", g: "oro", an: "oro", col: "#f6d27a", fx: "sparks", lv: 4, ang: 0, r: 0,
      giorno: "il Consiglio dei Sette, gli uffici, il belvedere.", notte: "il Cuore incrinato, che pulsa piano sopra lo skyline.",
      mo: ["consiglieri", "guardie della Guglia", "turisti dell'Anello d'Oro"],
      chi: "Il Consiglio dei Sette", cap: "Il centro esatto della città",
      terra: "Il grattacielo Art Déco del 1931 costruito intorno al Cuore, la stella caduta nel 1888 da cui è nata la città. Per i turisti è il belvedere più alto della costa; per le Case è la fonte di tutto. Ai piani bassi il Consiglio dei Sette e il museo della Caduta; in cima, dove l'ascensore non arriva, il Cuore. Incrinato.",
      oggi: "Le visite al Cuore sono sospese da marzo. Ufficialmente per lavori.", teme: "Un'altra crepa.",
      luoghi: "la sala del Consiglio, il belvedere, il museo della Caduta, la cima" },
    { k: "case", n: "The Heights", b: "Heights", g: "oro", an: "oro", col: "#e8b04a", fx: "lights", lv: 2, ang: 300, r: 22,
      giorno: "ville con il cancello, attici, club privati.", notte: "il Casinò e i gala all'Hotel Belladonna.",
      mo: ["Eredi", "autisti", "ricattatori"],
      chi: "Le Sette Case", cap: "La collina a nord-ovest della Guglia",
      terra: "La collina dei soldi vecchi: le sette ville delle dinastie, una per astro, ognuna con il suo cancello e i suoi segreti. Poi il Casinò, l'Hotel Belladonna e i gala dove si decide il destino della città tra un brindisi e l'altro.",
      oggi: "Le Case danno feste per gli Accesi del loro astro. Li chiamano ospiti. Li trattano da satelliti.", teme: "Lo scandalo.",
      luoghi: "le sette ville, il Casinò, l'Hotel Belladonna, il country club" },
    { k: "vespera", n: "Vespera Plaza", b: "Vespera", g: "oro", an: "oro", col: "#5fe0e8", fx: "rain", lv: 2, ang: 60, r: 22,
      giorno: "torri di vetro e uffici sempre accesi.", notte: "VesperaNet non dorme mai.",
      mo: ["impiegati", "hacker", "guardie giurate"],
      chi: "La Vespera Corp", cap: "Il centro direzionale, a nord-est",
      terra: "Le torri della Vespera Corp: telefoni, televisione via cavo, VesperaNet, il primo internet della città. E, al trentesimo piano, un laboratorio dove le Schegge si comprano a peso d'oro.",
      oggi: "VesperaNet regala un modem a chi si abbona entro Natale. Il contratto è lunghissimo.", teme: "Gli hacker. E le Maschere.",
      luoghi: "la torre principale, la sala server, il trentesimo piano" },
    /* l'Anello d'Argento */
    { k: "seraph", n: "Seraph Mall", b: "Mall", g: "argento", an: "argento", col: "#ff8fb1", fx: "lights", lv: 1, ang: 100, r: 42,
      giorno: "vetrine, fontane e scale mobili.", notte: "un ascensore di servizio che scende più in basso del previsto.",
      mo: ["ragazzi del sabato", "commessi", "agenti in copertura"],
      chi: "La Seraph Holding, e chi sta sotto", cap: "Anello d'Argento, est",
      terra: "Tre piani di boutique, fontane danzanti, un negozio di dischi, la sala giochi e il primo multisala della città. Sotto le gallerie, dove le scale mobili non arrivano, c'è The Halo.",
      oggi: "Saldi di Natale: vetrine piene, parcheggio pieno, cabine telefoniche occupate.", teme: "I blackout.",
      luoghi: "le fontane, il negozio di dischi, la sala giochi, il food court" },
    { k: "halo", n: "The Halo", b: "ANGEL", g: "argento", an: "argento", col: "#f4f0e8", fx: "dust", lv: 2, ang: 112, r: 47,
      giorno: "non esiste. Chiedi pure in giro.", notte: "qui sotto la luce non si spegne mai.",
      mo: ["agenti", "handler", "analisti"],
      chi: "ANGEL", cap: "Sotto il Seraph Mall",
      terra: "Il quartier generale di ANGEL: sale briefing, laboratori, poligono, l'armadio delle coperture e il Registro degli Accesi. Ci si arriva da un ascensore del mall, se conosci il piano che non c'è.",
      oggi: "Il Registro ha superato i trecento nomi. Le Maschere non ci sono.", teme: "Una fuga di notizie.",
      luoghi: "la sala briefing, il laboratorio, il poligono, il Registro" },
    { k: "mirror", n: "Mirror District", b: "Mirror", g: "argento", an: "argento", col: "#b48cf0", fx: "sparks", lv: 3, ang: 255, r: 42,
      giorno: "casting, redazioni e studi televisivi.", notte: "le vetrine riflettono con un attimo di ritardo.",
      mo: ["modelle", "giornalisti", "paparazzi", "Riflessi"],
      chi: "Il Faro, HTV e la Casa di Venere", cap: "Anello d'Argento, ovest",
      terra: "Agenzie di moda, la redazione del Faro, Radio Halcyon, gli studi di HTV e i locali dove si va per farsi fotografare. Una voce fa il giro della città in poche ore. E negli specchi, da marzo, qualcuno guarda indietro.",
      oggi: "HTV trasmette in diretta il gala di fine anno. Le prove sono già cominciate.", teme: "Gli specchi.",
      luoghi: "la redazione del Faro, Radio Halcyon, gli studi di HTV, le passerelle" },
    { k: "sidereo", n: "L'Istituto Sidereo", b: "Istituto", g: "argento", an: "argento", col: "#a9c1f0", fx: "dust", lv: 2, ang: 40, r: 42,
      giorno: "aule, biblioteca e laboratori.", notte: "la cupola dell'Osservatorio segue la Cometa.",
      mo: ["studenti", "professori", "Accesi alle prime armi"],
      chi: "Il Rettorato, cioè le Case", cap: "Anello d'Argento, nord",
      terra: "L'università della città: astronomia, scienze, lettere e, per chi ha il sangue giusto, l'Arte delle Case. Da settembre accetta anche gli Accesi, in un corso tutto loro. In cima, l'Osservatorio.",
      oggi: "L'Osservatorio si prepara al 22 marzo, quando la Grande Cometa sarà più vicina.", teme: "Gli esami. E il cielo.",
      luoghi: "le aule, la biblioteca, l'Osservatorio, il campus" },
    { k: "lungomare", n: "The Boardwalk", b: "Boardwalk", g: "argento", an: "argento", col: "#ffb43a", fx: "lights", lv: 1, ang: 170, r: 42,
      giorno: "spiaggia, chioschi, sala giochi e hot dog.", notte: "la ruota panoramica accesa, skateboard e radio a tutto volume.",
      mo: ["studenti", "famiglie", "tu, di giorno"],
      chi: "Nessuno, ed è il bello", cap: "Sulla baia, a sud",
      terra: "Il lungomare di legno sulla baia: la ruota panoramica, le montagne russe, la sala giochi con i cabinati, i diner aperti tutta la notte e le case di chi fa una vita normale. Quella che devi proteggere.",
      oggi: "È inverno: le giostre sono chiuse, la sala giochi no.", teme: "Di essere scoperti.",
      luoghi: "la spiaggia, la ruota panoramica, la sala giochi, il diner, casa tua" },
    /* l'Anello di Ferro */
    { k: "porto", n: "The Docks", b: "Docks", g: "ferro", an: "ferro", col: "#7fb8d6", fx: "rain", lv: 2, ang: 205, r: 62,
      giorno: "gru, container e pescherecci.", notte: "container che si aprono solo dopo mezzanotte.",
      mo: ["portuali", "contrabbandieri", "il Sindacato"],
      chi: "La Capitaneria, e il Sindacato della Baia", cap: "Anello di Ferro, sud-ovest",
      terra: "Il porto sull'Atlantico: navi da tutto il mondo, traghetti per New York e Boston, pescherecci e il mercato notturno sul molo 9. Da qui passa tutto quello che entra ed esce dalla città, Schegge comprese. Il Sindacato della Baia le vende a chi non fa domande, anche fuori dalla Barriera.",
      oggi: "La Capitaneria ha raddoppiato i controlli: si dice che stanotte arrivi dall'estero un carico che non è merce.", teme: "Le navi senza bandiera.",
      luoghi: "il molo 9, i magazzini, il mercato notturno, il faro vecchio" },
    { k: "lowline", n: "Lowline", b: "Lowline", g: "ferro", an: "ferro", col: "#ff5a4a", fx: "embers", lv: 3, ang: 125, r: 62,
      giorno: "sottopassi, officine e serrande abbassate.", notte: "club senza insegna e il ring di Headlock.",
      mo: ["lottatori", "spacciatori di Schegge", "ravers"],
      chi: "Headlock, e la Corona di Piombo", cap: "Anello di Ferro, sud-est",
      terra: "Sottopassi, officine, rave nei capannoni e club senza insegna. Il circuito di Headlock fa combattere gli Accesi per soldi; la Corona di Piombo comanda tutto il resto.",
      oggi: "Stasera si combatte. Il favorito ha un Astro di Marte e nessuna paura.", teme: "La polizia. E gli Angeli.",
      luoghi: "il ring, i club, le officine, i sottopassi" },
    { k: "vecchia", n: "Old Town", b: "Old Town", g: "ferro", an: "ferro", col: "#d9905a", fx: "mist", lv: 4, ang: 320, r: 62,
      giorno: "mattoni rossi, ciottoli, botteghe e scale antincendio.", notte: "sotto la Porta di Saturno, gli specchi si incrinano da soli.",
      mo: ["streghe", "antiquari", "Riflessi"],
      chi: "La Casa di Saturno, le congreghe e San Michele", cap: "Anello di Ferro, nord-ovest, contro la Barriera",
      terra: "Il borgo coloniale del 1690, prima che arrivasse la stella: case di mattoni rossi, vicoli di ciottoli, la chiesa di San Michele, botteghe di erbe e tarocchi. E le Sette Porte, sette archi di pietra sparsi nel quartiere, ognuno con il simbolo di un pianeta: nessuno sa chi li abbia costruiti. Le streghe della città vivono qui dai tempi di Salem.",
      oggi: "Da marzo, nelle botteghe vicino alla Porta di Saturno, gli specchi si incrinano da soli. Qualcuno ne è uscito.", teme: "Gli specchi incrinati.",
      luoghi: "San Michele, le Sette Porte, le botteghe, i tetti" },
    /* fuori */
    { k: "mondo", n: "Il Mondo", b: "Missioni", g: "fuori", an: "", col: "#9fd08c", fx: "", lv: 1, ang: 35, r: 96,
      giorno: "New York, Boston, Tokyo, Parigi: dove ti manda ANGEL.", notte: "un treno della notte, un volo prenotato ieri sera.",
      mo: ["agenti in missione", "contatti", "rivali"], chi: "Nessuno, e tutti", cap: "Fuori dalla Barriera",
      terra: "ANGEL manda i suoi agenti ovunque ci sia una Scheggia da recuperare o qualcuno che ne sa troppo. Fuori dalla Barriera i poteri si affievoliscono, come una radio che perde il segnale; e il resto del mondo guarda Halcyon come un telefilm sugli alieni.",
      oggi: "Una Scheggia è stata venduta all'asta a Ginevra. Nessuno sa chi l'abbia comprata.", teme: "Le domande.",
      luoghi: "aeroporti, ambasciate, hotel, ovunque" },
    { k: "ricordi", n: "Flashback", b: "Flashback", g: "fuori", an: "", col: "#c9b8e8", fx: "dust", lv: 1, ang: 0, r: 0, nomap: 1,
      giorno: "la notte della Cometa, e prima.", notte: "ricordi che non sono tuoi.",
      mo: ["te, com'eri", "chi non c'è più"], chi: "Il tempo", cap: "Prima di adesso",
      terra: "Ricordi, sogni e notti passate: la notte della Cometa, l'infanzia sulle Heights, la vita prima della Scheggia.",
      oggi: "Ognuno ricorda il 25 marzo a modo suo.", teme: "Di dimenticare.", luoghi: "quello che ricordi" }
  ];
  var RK = {};
  REGNI.forEach(function (r, i) { r.imgs = FOTO[r.k] ? [foto(r.k)] : []; r.i = i; r.img = r.imgs[0] || ""; RK[r.k] = r; });
  var PERICOLO = ["", "Quieta", "Strana", "Carica", "Anomala"];
  var CONTINENTE = { k: "halcyon", n: "Halcyon", b: "Halcyon", col: "#f2c46b", img: CITY.hero };

  /* ---------- le Origini: che cosa e' un personaggio (campo Origine della scheda) ---------- */
  var PATRIE = [
    { k: "acceso", n: "Acceso", c: "#7fe3ff", re: /acces[oa]|scheggia|maschera|eroe|eroina/ },
    { k: "erede", n: "Erede", c: "#f2c46b", re: /erede|casa del|casa di|casa della|sangue/ },
    { k: "riflesso", n: "Riflesso", c: "#b48cf0", re: /riflesso|specchio/ },
    { k: "umano", n: "Umano", c: "#e6e1d6", re: /uman|comune|nessun potere|senza poter|agente|strega/ }
  ];
  var PK = {};
  PATRIE.forEach(function (p) { PK[p.k] = p; });
  /* le Origini con la loro immagine (lo Schedario in prima pagina) */
  var VIE = [
    { k: "acceso", n: "Accesi", s: "una Scheggia, un astro, un potere", c: "#7fe3ff", imgs: [foto("o_acceso")] },
    { k: "erede", n: "Eredi", s: "il sangue di una delle Sette Case", c: "#f2c46b", imgs: [foto("o_erede")] },
    { k: "riflesso", n: "Riflessi", s: "usciti da uno specchio, su approvazione", c: "#b48cf0", imgs: [foto("o_riflesso")] },
    { k: "umano", n: "Umani", s: "agenti, streghe, giornalisti, tu", c: "#e6e1d6", imgs: [foto("o_umano")] }
  ];

  /* le ore di Halcyon */
  var ORE = [
    { k: "alba", da: 5, a: 9, n: "l'alba sulla Barriera", luce: "rosa" },
    { k: "giorno", da: 9, a: 17, n: "il giorno", luce: "oro" },
    { k: "vespro", da: 17, a: 21, n: "il tramonto, quando la Barriera trema", luce: "ambra" },
    { k: "notte", da: 21, a: 29, n: "la notte, quando escono le Maschere", luce: "argento" }
  ];
  function oraDi(d) {
    var h = d.getHours(); if (h < 5) h += 24;
    for (var i = 0; i < ORE.length; i++) if (h >= ORE[i].da && h < ORE[i].a) return ORE[i];
    return ORE[3];
  }
  /* l'oroscopo di Radio Halcyon usa i dodici segni */
  var SEGNI = [
    ["ariete", "Ariete", "♈", "Fuoco", 3, 21], ["toro", "Toro", "♉", "Terra", 4, 20], ["gemelli", "Gemelli", "♊", "Aria", 5, 21],
    ["cancro", "Cancro", "♋", "Acqua", 6, 21], ["leone", "Leone", "♌", "Fuoco", 7, 23], ["vergine", "Vergine", "♍", "Terra", 8, 23],
    ["bilancia", "Bilancia", "♎", "Aria", 9, 23], ["scorpione", "Scorpione", "♏", "Acqua", 10, 23], ["sagittario", "Sagittario", "♐", "Fuoco", 11, 22],
    ["capricorno", "Capricorno", "♑", "Terra", 12, 22], ["acquario", "Acquario", "♒", "Aria", 1, 20], ["pesci", "Pesci", "♓", "Acqua", 2, 19]
  ];
  var DETTI = {
    Fuoco: "Stagione di fuoco: alla Casa del Sole e a quella di Marte si litiga volentieri.", Terra: "Stagione di terra: si lavora, si promette, si mantiene.",
    Aria: "Stagione d'aria: le voci girano più veloci di Radio Halcyon.", Acqua: "Stagione d'acqua: alla Casa della Luna dicono che i sogni siano più chiari."
  };
  function segnoDi(d) {
    var m = d.getMonth() + 1, g = d.getDate(), r = SEGNI[9];
    SEGNI.forEach(function (s) { if (m === s[4] && g >= s[5]) r = s; });
    if (r === SEGNI[9] && !(m === 12 && g >= 22) && !(m === 1 && g < 20)) {
      SEGNI.forEach(function (s) { var nx = SEGNI[(SEGNI.indexOf(s) + 1) % 12]; if (m === nx[4] && g < nx[5]) r = s; });
    }
    return { k: r[0], n: r[1], g: r[2], el: r[3] };
  }
  function stagioneDi(d) {
    var s = segnoDi(d);
    return { k: s.k, n: "Sole in " + s.n, g: s.g, el: s.el, fino: "", t: DETTI[s.el] };
  }
  /* ---------- il tempo del gioco: trent'anni fa. Il 2026 e' il 1996, il 2027 il 1997 ---------- */
  var SCARTO = 30;
  var ANNO = new Date().getFullYear() - SCARTO;
  function annoDi() { return ANNO; }
  /* la data di gioco: stesso giorno e mese di oggi, trent'anni fa (con il giorno della settimana di allora) */
  function oggiGioco(now) { now = now || new Date(); return new Date(now.getFullYear() - SCARTO, now.getMonth(), now.getDate(), now.getHours(), now.getMinutes()); }
  /* ---------- le Sette Case: una per astro, una per giorno della settimana ---------- */
  var CASE = [
    { k: "sole", n: "Sole", g: "☉", day: 0, giorno: "domenica", metal: "oro", c: "#f2c46b", art: "luce, fuoco, guarigione e canto", act: ["imporsi", "incantare"], motto: "Chi illumina, comanda.", sede: "la Ashford Tower", nota: "Gli Ashford: hanno acceso la città nel 1889 con la prima centrale elettrica, e la bolletta la pagate ancora a loro. Dicono di aver toccato la stella per primi. Si comportano di conseguenza." },
    { k: "luna", n: "Luna", g: "☽", day: 1, giorno: "lunedì", metal: "argento", c: "#c9d3e6", art: "sogni, maree, specchi e illusioni", act: ["intuire", "recitare"], motto: "Ciò che cambia, resta.", sede: "Villa Moreau, sulla baia", nota: "I Moreau: ospedali, cliniche del sonno e il porto degli yacht. Vedono quello che sarà e non lo dicono quasi mai. Da marzo hanno coperto tutti gli specchi di casa." },
    { k: "marte", n: "Marte", g: "♂", day: 2, giorno: "martedì", metal: "ferro", c: "#ff5a4a", art: "forza, guerra, ferro e sangue", act: ["combattere", "imporsi"], motto: "Il ferro non chiede.", sede: "il Kane Building", nota: "I Kane: sicurezza privata, cantieri navali e mezza polizia cittadina. Ora vogliono arruolare gli Accesi, e ANGEL non gradisce." },
    { k: "mercurio", n: "Mercurio", g: "☿", day: 3, giorno: "mercoledì", metal: "argento vivo", c: "#8fe3d1", art: "velocità, segnali, serrature e scambi", act: ["acrobazie", "hackerare"], motto: "Arriva prima la voce.", sede: "la Hart Telegraph Tower", nota: "Gli Hart: telegrafo, telefoni, poi la radio. Radio Halcyon è loro, anche se non lo dicono. Vespera Corp li fa impazzire." },
    { k: "giove", n: "Giove", g: "♃", day: 4, giorno: "giovedì", metal: "stagno", c: "#b48cf0", art: "tuono, aria, comando e fortuna", act: ["imporsi", "intuire"], motto: "Il cielo è nostro.", sede: "lo Sterling Building", nota: "Gli Sterling: la banca della città, lo Sterling Trust. Presiedono il Consiglio dei Sette dal 1889. Aurelio Sterling, il Principe, parla in televisione a Capodanno, e tutti ascoltano." },
    { k: "venere", n: "Venere", g: "♀", day: 5, giorno: "venerdì", metal: "rame", c: "#ff8fb1", art: "fascino, amore, bellezza e ciò che cresce", act: ["incantare", "recitare"], motto: "Ciò che è bello è un'arma.", sede: "la Maison Laurent", nota: "I Laurent: moda, profumi e la rivista più letta della costa. Vestono la città, la fotografano e la fanno innamorare. La sfilata di primavera è un segreto di Stato." },
    { k: "saturno", n: "Saturno", g: "♄", day: 6, giorno: "sabato", metal: "piombo", c: "#c2a878", art: "tempo, terra, confini e ombra", act: ["indagare", "osservare"], motto: "Tutto finisce. Noi aspettiamo.", sede: "l'Archivio Blackwood", nota: "I Blackwood: assicurazioni, immobili e l'Archivio di Old Town, la memoria della città. Gli specchi hanno cominciato a incrinarsi sotto la loro Porta, e non si fanno più vedere al Consiglio." }
  ];
  var CK = {};
  CASE.forEach(function (c) { CK[c.k] = c; });
  function casaDelGiorno(now) { return CASE[oggiGioco(now).getDay()]; }
  function casaOf(t) {
    var n = norm(t);
    if (!n) return null;
    for (var i = 0; i < CASE.length; i++) if (new RegExp("(^| )" + CASE[i].k + "( |$)").test(n)) return CASE[i];
    return null;
  }
  /* ---------- gli Astri degli Accesi: dieci famiglie di poteri, una per pianeta. Il satellite e' una sfumatura ---------- */
  var ASTRI = [
    { k: "sole", n: "Sole", g: "☉", c: "#f7c75a", fam: "Luce", act: ["imporsi", "combattere"], pot: "luce solida, calore, volo, guarigione abbagliante", es: "chi vola sopra la Guglia, chi brucia, chi guarisce con le mani", sat: ["Corona", "Eclisse"], limite: "il buio, le eclissi, la notte senza luna" },
    { k: "luna", n: "Luna", g: "☽", c: "#c7d0e6", fam: "Ombra e sogno", act: ["infiltrarsi", "recitare"], pot: "ombre solide, illusioni, vista nel buio, maree", es: "chi sparisce nell'ombra, chi entra nei sogni, chi muove il mare", sat: ["Luna nuova", "Luna piena"], limite: "la luce piena, le fasi della luna" },
    { k: "mercurio", n: "Mercurio", g: "☿", c: "#ffb43a", fam: "Velocità", act: ["acrobazie", "guidare"], pot: "supervelocità, riflessi, elettricità, messaggi", es: "chi corre più veloce di un'auto, chi ferma i proiettili, chi accende i neon", sat: ["Perielio", "Afelio"], limite: "la fame, la stanchezza, il freddo" },
    { k: "venere", n: "Venere", g: "♀", c: "#ff8fb1", fam: "Fascino e vita", act: ["incantare", "intuire"], pot: "emozioni, persuasione, piante, guarigione", es: "chi ti fa innamorare a comando, chi fa fiorire l'asfalto, chi sente cosa provi", sat: ["Stella del mattino", "Stella della sera"], limite: "l'indifferenza, la bruttezza, il ferro freddo" },
    { k: "marte", n: "Marte", g: "♂", c: "#ff5a4a", fam: "Forza", act: ["combattere", "imporsi"], pot: "superforza, pelle d'acciaio, armi evocate, furia", es: "chi solleva un autobus, chi non sanguina, chi impugna una lama di luce", sat: ["Fobos", "Deimos"], limite: "la rabbia che non si spegne" },
    { k: "giove", n: "Giove", g: "♃", c: "#b48cf0", fam: "Tempesta", act: ["combattere", "acrobazie"], pot: "fulmini, vento, volo, gravità", es: "chi chiama il temporale, chi vola sul vento, chi schiaccia a terra", sat: ["Io", "Europa", "Ganimede", "Callisto"], limite: "l'acqua salata, i luoghi chiusi" },
    { k: "saturno", n: "Saturno", g: "♄", c: "#c2a878", fam: "Tempo e materia", act: ["osservare", "congegnare"], pot: "rallentare il tempo, densità, pietra, anelli di forza", es: "chi ferma un secondo, chi diventa roccia, chi chiude tutti in un anello", sat: ["Titano", "Encelado", "Rea", "Giapeto"], limite: "il tempo che si riprende ciò che hai preso" },
    { k: "urano", n: "Urano", g: "♅", c: "#5fe0e8", fam: "Tecnologia", act: ["hackerare", "congegnare"], pot: "parlare con le macchine, elettronica, mutazioni, teletrasporto", es: "chi entra nei computer, chi cambia forma alle cose, chi salta da un punto all'altro", sat: ["Titania", "Oberon", "Miranda"], limite: "i campi magnetici, i blackout" },
    { k: "nettuno", n: "Nettuno", g: "♆", c: "#6aa8ff", fam: "Mente e acqua", act: ["intuire", "recitare"], pot: "telepatia, acqua, mutaforma, illusioni", es: "chi legge i pensieri, chi respira sott'acqua, chi prende la tua faccia", sat: ["Tritone", "Nereide"], limite: "la siccità, le menti vuote, gli specchi" },
    { k: "plutone", n: "Plutone", g: "♇", c: "#9d8cd6", fam: "Morte e rinascita", act: ["infiltrarsi", "osservare"], pot: "intangibilità, ombra, rigenerazione, voci dei morti", es: "chi passa attraverso i muri, chi torna dalla morte, chi parla con chi non c'è più", sat: ["Caronte"], limite: "il sale, la luce del Cuore, la vita che consuma" }
  ];
  var ASK = {};
  ASTRI.forEach(function (a) { ASK[a.k] = a; });
  function astroOf(t) {
    var n = norm(t);
    if (!n) return null;
    for (var i = 0; i < ASTRI.length; i++) {
      var a = ASTRI[i];
      if (new RegExp("(^| )" + a.k + "( |$)").test(n)) return a;
      for (var j = 0; j < a.sat.length; j++) if (n.indexOf(norm(a.sat[j])) >= 0) return a;
    }
    return null;
  }
  /* gli eventi del cielo e del calendario (date di gioco) */
  var FESTE = [
    [1, 1, "Capodanno: il discorso del Principe in diretta su HTV"], [3, 9, "L'eclissi totale di Sole, con la Cometa in pieno giorno"],
    [3, 22, "La Grande Cometa alla minima distanza"], [3, 25, "L'anniversario della notte della Cometa"], [4, 1, "La Grande Cometa al perielio"],
    [6, 24, "San Giovanni: fuochi sul porto"], [8, 12, "Le Perseidi, la pioggia di stelle"], [9, 29, "San Michele, patrono della città"],
    [10, 31, "La notte delle streghe a Old Town"], [12, 21, "Il solstizio d'inverno, la notte più lunga"]
  ];
  function prossimaFesta(d) {
    var best = null;
    FESTE.forEach(function (f) {
      var x = new Date(d.getFullYear(), f[0] - 1, f[1], 21, 0, 0);
      if (x < d - 6 * 3600e3) x = new Date(d.getFullYear() + 1, f[0] - 1, f[1], 21, 0, 0);
      if (!best || x < best.d) best = { d: x, n: f[2] };
    });
    return best;
  }
  /* la Grande Cometa: minima distanza il 22 marzo 1997, perielio il 1 aprile. Le date valgono nel tempo di gioco */
  var COMETA = { vicina: [1997, 3, 22], perielio: [1997, 4, 1], eclissi: [1997, 3, 9], prima: [1996, 3, 25], millennio: [2000, 1, 1], allineamento: [2000, 5, 5] };
  function giorniA(g, a) { var t = new Date(a[0], a[1] - 1, a[2], 12); return Math.round((t - g) / 864e5); }
  function cometaOggi(now) {
    var g = oggiGioco(now), v = giorniA(g, COMETA.vicina), p = giorniA(g, COMETA.perielio), m = giorniA(g, COMETA.millennio), pr = -giorniA(g, COMETA.prima);
    var fase = v > 60 ? ["In arrivo", "Si vede prima dell'alba, sopra la Barriera. Ogni settimana è più luminosa."]
      : v > 0 ? ["Vicinissima", "La coda attraversa mezzo cielo. Le Schegge hanno ricominciato a cadere."]
      : p > 0 ? ["Alla minima distanza", "Mai così vicina. Il Cuore pulsa, le Porte tremano, gli specchi anche."]
      : p > -60 ? ["Al perielio", "Brilla più di ogni stella. Poi comincerà ad andarsene."]
      : ["Si allontana", "Resterà nel cielo per mesi, sempre più fioca. Ma qualcosa è rimasto."];
    return { g: g, vicina: v, perielio: p, millennio: m, dalla: pr, fase: fase[0], nota: fase[1], luce: Math.max(1, Math.min(5, Math.round(5 - Math.abs(v) / 40))) };
  }
  var MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];

  /* ======================================================================
     IL SISTEMA: Orbite, regolamento casalingo basato su Blades in the Dark (Forged in the Dark).
     Tre attributi, dodici azioni da 0 a 4 (48 pallini in tutto, al massimo 28 a fine carriera),
     sei Ranghi, la Luce per crescere, Pressione, Esposizione, Cicatrici; dieci Ruoli, quattro Origini
     ====================================================================== */
  var ATTR = [
    ["stile", "Stile", "presenza, menzogna e persone", [
      ["incantare", "INC", "Incantare", "sedurre, convincere, farsi amare", "Per ottenere quello che vuoi con il fascino: un favore, un invito, un sì. Funziona su chi può ancora dirti di no, non su chi ti spara."],
      ["recitare", "REC", "Recitare", "mentire, travestirsi, reggere una copertura", "Per essere qualcun altro: una bugia detta bene, un travestimento, una Maschera, la tua vita di giorno quando qualcuno fa domande."],
      ["intuire", "INT", "Intuire", "leggere le persone e le stanze", "Per capire chi mente, chi ha paura, chi comanda davvero in una stanza. Fai una domanda su qualcuno: lo staff risponde."],
      ["imporsi", "IMP", "Imporsi", "intimidire, comandare, alzare la posta", "Per farti obbedire: una minaccia, un ordine in mezzo al caos, uno sguardo che chiude la discussione."]]],
    ["ingegno", "Ingegno", "dati, indizi e congegni", [
      ["hackerare", "HAC", "Hackerare", "computer, telecamere, telefoni, segnali", "Per entrare dove passano i dati: VesperaNet, una centralina telefonica, un archivio elettronico, un cercapersone."],
      ["indagare", "IND", "Indagare", "indizi, archivi, biblioteche, analisi", "Per scoprire qualcosa con il tempo e la testa: una scena del crimine, un giornale vecchio, un'analisi di laboratorio."],
      ["congegnare", "CON", "Congegnare", "costruire, riparare, sabotare", "Per mettere le mani su un meccanismo: aggiustare, inventare, scassinare, far saltare."],
      ["osservare", "OSS", "Osservare", "sorvegliare, notare, prevedere", "Per vedere quello che sta per succedere: un pedinatore, un'uscita, un'arma, una Scheggia che brilla in una tasca."]]],
    ["azione", "Azione", "corpo e velocità", [
      ["combattere", "COM", "Combattere", "colpire, disarmare, proteggere", "Per lo scontro corpo a corpo o con un potere: colpire, bloccare, disarmare, tenere qualcuno lontano da chi proteggi."],
      ["acrobazie", "ACR", "Acrobazie", "saltare, arrampicarsi, schivare, volare", "Per muovere il corpo nello spazio: tetti, cornicioni, fughe a piedi e, per chi ce l'ha, il volo."],
      ["guidare", "GUI", "Guidare", "auto, moto, motoscafi, inseguimenti", "Per qualsiasi cosa con un motore: inseguire, seminare, arrivare in tempo, parcheggiare dove non si può."],
      ["infiltrarsi", "INF", "Infiltrarsi", "muoversi senza farsi notare", "Per entrare e uscire senza essere visti: un gala sulle Heights, un magazzino al porto, The Halo."]]]
  ];
  var STATS = [];
  ATTR.forEach(function (A) { A[3].forEach(function (k) { STATS.push([k[0], k[1], k[2], k[3], A[0], k[4]]); }); });
  var SK = {};
  STATS.forEach(function (s) { SK[s[0]] = s; });
  /* nomi inglesi e varianti: "Sway: 2" vale come Incantare */
  var SK_ALIAS = { sway: "incantare", persuadere: "incantare", ammaliare: "incantare", consort: "intuire", command: "imporsi", comandare: "imporsi",
    hack: "hackerare", study: "indagare", studiare: "indagare", tinker: "congegnare", survey: "osservare", skirmish: "combattere", finesse: "acrobazie",
    prowl: "infiltrarsi", volare: "acrobazie", pilotare: "guidare" };
  function findAbil(word) {
    var w = norm(word);
    if (!w || w.length < 3) return null;
    if (SK_ALIAS[w]) w = SK_ALIAS[w];
    var s = SK[w];
    if (!s) for (var k in SK) if (k.indexOf(w) === 0) { s = SK[k]; break; }
    return s ? { n: s[2], s: s[0], k: s[0], d: s[3] } : null;
  }
  /* i Ranghi: dal totale dei pallini. Si parte con 8, il massimo e' 28 */
  var RANGHI = [
    { n: "Scintilla", da: 0, t: "appena acceso" }, { n: "Bagliore", da: 12, t: "qualcuno ti ha notato" }, { n: "Fiamma", da: 16, t: "la città sa il tuo nome, o la tua Maschera" },
    { n: "Stella", da: 20, t: "le Case ti invitano a cena" }, { n: "Nova", da: 24, t: "il Faro ti ha dedicato una prima pagina" }, { n: "Supernova", da: 28, t: "una leggenda di Halcyon" }
  ];
  var MAXPALL = 28;
  function rangoDi(tot) { var r = RANGHI[0]; RANGHI.forEach(function (x, i) { if (tot >= x.da) r = { n: x.n, t: x.t, i: i }; }); if (!r.i) r.i = 0; return r; }
  /* i dieci Ruoli: che cosa fai in squadra. Colore, simbolo, due azioni di partenza */
  var RUOLI = [
    { k: "face", n: "Face", c: "#ff8fb1", act: ["incantare", "recitare"], re: /^face|volto|seduttr|copertura/, t: "Il volto: fascino, coperture e infiltrazione sociale." },
    { k: "glitch", n: "Glitch", c: "#5fe0e8", act: ["hackerare", "osservare"], re: /glitch|hacker|rete|segnal/, t: "La rete: computer, segnali e sorveglianza." },
    { k: "ghost", n: "Ghost", c: "#9d8cd6", act: ["infiltrarsi", "acrobazie"], re: /ghost|ladr|scass|furtiv/, t: "L'ombra: furti, scassi e passi che nessuno sente." },
    { k: "striker", n: "Striker", c: "#ff5a4a", act: ["combattere", "imporsi"], re: /striker|colpo|lotta|combatt|guardia/, t: "Il colpo: combattimento, protezione e prove di forza." },
    { k: "driver", n: "Driver", c: "#ffb43a", act: ["guidare", "acrobazie"], re: /driver|pilot|autist|fuga/, t: "La fuga: guida, inseguimenti e uscite di scena." },
    { k: "gadget", n: "Gadget", c: "#a6d65a", act: ["congegnare", "indagare"], re: /gadget|congegn|inventor|ingegner/, t: "Il congegno: invenzioni, laboratorio ed esplosivi." },
    { k: "mastermind", n: "Mastermind", c: "#d6d6e0", act: ["intuire", "indagare"], re: /mastermind|mente|strateg|handler/, t: "La mente: piani, contatti e persone da leggere." },
    { k: "medium", n: "Medium", c: "#6aa8ff", act: ["intuire", "osservare"], re: /medium|veggent|sensitiv|sogn/, t: "Il velo: visioni, specchi, sogni e voci dall'altra parte." },
    { k: "guardian", n: "Guardian", c: "#f7c75a", act: ["combattere", "intuire"], re: /guardian|guarit|protett|scudo/, t: "Lo scudo: guarire, proteggere, tenere in piedi la squadra." },
    { k: "hunter", n: "Hunter", c: "#c7d0e6", act: ["osservare", "combattere"], re: /hunter|caccia|cacciatr|segug/, t: "La caccia: Riflessi, Accesi fuori controllo e piste notturne." }
  ];
  var RKK = {};
  RUOLI.forEach(function (r) { RKK[r.k] = r; });
  function ruoloOf(t) {
    var n = norm(t);
    if (!n) return null;
    for (var i = 0; i < RUOLI.length; i++) if (n.indexOf(RUOLI[i].k) === 0) return RUOLI[i];
    for (var j = 0; j < RUOLI.length; j++) if (RUOLI[j].re.test(n)) return RUOLI[j];
    return null;
  }
  /* i talenti: sei per Ruolo. Nella scheda basta scrivere il nome: la skin aggiunge effetto e frequenza */
  var TALENTI = {
    face: [["Tutti gli occhi su di me", "scena", "Quando prendi la scena, un alleato agisce non visto con un dado in più."], ["Seconda pelle", "sempre", "Più effetto quando reciti sotto travestimento, con una copertura o con la Maschera."], ["Il numero giusto", "giocata", "Una volta per giocata conosci già qualcuno alla festa, all'evento o in ufficio."], ["Sorriso disarmante", "resistere", "Un dado in più per resistere a figuracce, sospetti e scandali."], ["Pettegolezzo", "tempo libero", "Tra una giocata e l'altra metti in giro una voce: entro sera è sul Faro."], ["Mille facce", "giocata", "Una volta per giocata l'Esposizione che stavi per prendere finisce su un'identità di riserva."]],
    glitch: [["Backdoor", "giocata", "Una volta per giocata un sistema che hai già toccato è aperto, senza tiro."], ["Occhio nel cielo", "sempre", "Osservi attraverso le telecamere della città come se fossi sul posto."], ["Rumore bianco", "fine giocata", "A fine giocata togli 1 Esposizione a qualcuno: le sue tracce spariscono da VesperaNet."], ["Overclock", "giocata", "Una volta per giocata ti spingi oltre gratis quando hackeri."], ["Voce finta", "sempre", "Al telefono o in video puoi usare Hackerare al posto di Recitare."], ["Ping", "giocata", "Sai sempre dove si trova un telefono, un cercapersone o un modem che hai avuto in mano."]],
    ghost: [["Passo di velluto", "sempre", "Più effetto quando ti muovi senza farti vedere."], ["Mani di seta", "sempre", "Piccoli furti senza tiro, quando la posizione è controllata."], ["Via d'uscita", "sempre", "C'è sempre una finestra, un condotto o una porta di servizio: dimmi dove."], ["Nessun volto", "resistere", "Un dado in più per resistere quando qualcuno prova a riconoscerti."], ["Ombra lunga", "scena", "Quando pedini qualcuno, a fine scena sai dove va e con chi parla."], ["Già dentro", "giocata", "Una volta per giocata un flashback per essere già nel posto giusto non costa Pressione."]],
    striker: [["Guardia del corpo", "sempre", "Prendi tu una conseguenza al posto di un alleato vicino."], ["Tutto è un'arma", "sempre", "Qualsiasi oggetto in mano tua è un'arma, tacchi compresi."], ["Colpo di grazia", "sempre", "Più effetto contro un avversario già in difficoltà."], ["Nervi d'acciaio", "resistere", "Un dado in più per resistere alla paura e alle minacce."], ["Ring di Lowline", "sempre", "Conosci il circuito di Headlock: un dado in più a Imporsi con chi combatte per soldi."], ["Rialzati", "giocata", "Una volta per giocata ignori una ferita fino alla fine della scena."]],
    driver: [["Motore acceso", "sempre", "Si parte al volo: nessun tiro per salire e scappare."], ["Manovra impossibile", "giocata", "Una volta per giocata una manovra riesce come un critico."], ["Garage segreto", "sempre", "Hai un mezzo nascosto in ogni Anello della città."], ["Copilota", "sempre", "Un alleato a bordo con te agisce con un dado in più."], ["Scorciatoia", "scena", "Quando fuggi, scegli tu dove finisce l'inseguimento."], ["Sotto il cofano", "sempre", "Su qualsiasi veicolo puoi usare Guidare al posto di Congegnare."]],
    gadget: [["Prototipo", "giocata", "Una volta per giocata tiri fuori un gadget che non era nella borsa."], ["Ci vuole un minuto", "sempre", "Ripari o saboti in metà del tempo."], ["Kaboom", "sempre", "Più effetto con esplosivi, fumogeni e cortocircuiti."], ["Manuale d'uso", "sempre", "Un alleato che usa un tuo gadget lo fa con un dado in più."], ["Borsa senza fondo", "sempre", "Qualunque borsa tu porti, ha un posto in più."], ["Laboratorio", "tempo libero", "Tra una giocata e l'altra costruisci un gadget personale per un alleato."]],
    mastermind: [["Il piano", "sempre", "I tuoi flashback costano un punto di Pressione in meno."], ["Rubrica", "sempre", "Hai un contatto in ogni ambiente: dimmi chi chiami."], ["Leggere la stanza", "scena", "All'inizio di una scena fai una domanda allo staff, e la risposta è vera."], ["Scacco", "scena", "Quando un piano va storto, un alleato ritira un dado."], ["Lavagna", "giocata", "Una volta per giocata colleghi due indizi: lo staff ti dice se sono legati."], ["In cuffia", "scena", "Da remoto guidi un alleato: per un tiro usa il tuo Intuire al posto della sua azione."]],
    medium: [["Sesto senso", "sempre", "Più effetto quando Osservi per sentire Riflessi, Schegge o presenze."], ["Dall'altra parte", "giocata", "Una volta per giocata fai una domanda a uno specchio, a un sogno o a un morto recente: la risposta è vera, ma incompleta."], ["Sonnambula", "tempo libero", "Tra una giocata e l'altra sogni il prossimo guaio: lo staff ti dà un indizio."], ["Velo", "resistere", "Un dado in più per resistere a possessioni, illusioni e Riflessi."], ["Seduta", "scena", "Guidi un rito con almeno un alleato: tutti prendono un dado in più per la scena, finché il rito regge."], ["Nebbia", "giocata", "Una volta per giocata confondi la memoria di un testimone: ricorderà la scena in un altro modo."]],
    guardian: [["Mani calde", "sempre", "Curi una ferita leggera durante la scena, senza aspettare il tempo libero."], ["Faro", "scena", "Finché resti in piedi, gli alleati vicini prendono un dado in più per resistere alla paura."], ["Controluce", "giocata", "Una volta per giocata un lampo accecante: per un istante nessuno, tranne i tuoi, vede niente."], ["Scudo", "sempre", "Più effetto quando proteggi qualcuno che non sei tu."], ["Alba", "tempo libero", "Tra una giocata e l'altra togli 2 Pressione a un alleato invece che a te."], ["Ultima luce", "giocata", "Una volta per giocata riduci di un livello la conseguenza di un alleato."]],
    hunter: [["Bestiario", "sempre", "Sai sempre una debolezza della creatura che hai davanti: chiedila allo staff."], ["Notte piena", "sempre", "Di notte, un dado in più a Infiltrarsi e Osservare."], ["Traccia", "scena", "Segui qualsiasi pista, anche attraverso uno specchio."], ["Argento", "sempre", "Più effetto in combattimento contro Riflessi e Accesi fuori controllo."], ["Esca", "giocata", "Una volta per giocata attiri la preda dove vuoi tu."], ["Sangue freddo", "resistere", "Un dado in più per resistere all'orrore e al panico."]]
  };
  function talentOf(name) {
    var n = norm(name), out = null;
    Object.keys(TALENTI).some(function (k) {
      return TALENTI[k].some(function (t) { if (norm(t[0]) === n || (n.length > 4 && norm(t[0]).indexOf(n) === 0)) { out = { n: t[0], u: t[1], e: t[2], r: k }; return true; } return false; });
    });
    return out;
  }
  /* le quattro Origini: che cosa sei. Ognuna ha un dono e due azioni di partenza (gli Accesi le prendono dall'Astro, gli Eredi dalla Casa, i Riflessi da Recitare e Infiltrarsi) */
  var ORIGINI = [
    { k: "acceso", n: "Acceso", g: "✦", c: "#7fe3ff", campo: "Astro", t: "Una Scheggia ti ha trovato: un astro ti ha scelto. Hai un potere che non hai chiesto, un talismano, dei Colpi e, se vuoi, una Maschera.",
      dono: ["Il potere dell'Astro", "Il tuo potere non aggiunge dadi: cambia quello che puoi fare. Usato bene ti dà più effetto o una posizione migliore; spinto oltre costa Pressione."] },
    { k: "erede", n: "Erede", g: "♔", c: "#f2c46b", campo: "Casa", t: "Sei nato in una delle Sette Case: la magia della tua Casa ce l'hai nel sangue, insieme a un cognome che pesa e a una famiglia che decide per te.",
      dono: ["Sangue di Casa", "L'Arte della tua Casa funziona come un potere. E una volta per giocata il tuo nome ti apre una porta nell'Anello d'Oro, senza tiro."] },
    { k: "riflesso", n: "Riflesso", g: "◐", c: "#b48cf0", campo: "Mestiere (la vita che hai preso)", t: "Sei uscito da uno specchio con la faccia di qualcun altro. L'hai sostituito, o lo stai cercando; di sicuro vuoi restare. Si gioca solo su approvazione dello staff.",
      dono: ["Due facce", "Una volta per giocata copi un volto che hai visto riflesso. Non hai riflesso, il sale ti brucia e il primo specchio rotto ti chiama per nome."] },
    { k: "umano", n: "Umano", g: "◯", c: "#e6e1d6", campo: "Mestiere", t: "Nessun potere, nessun sangue speciale: agenti di ANGEL, giornalisti del Faro, poliziotti, streghe di Old Town, studenti. Il coraggio non si eredita.",
      dono: ["Nessuno ci fa caso", "Un dado in più per sparire tra la folla, e nessun potere ti sente arrivare. Parti con due pallini liberi in più al posto di quelli dell'Origine, e con un attrezzo migliore."] }
  ];
  var OKK = {};
  ORIGINI.forEach(function (o) { OKK[o.k] = o; });
  /* le squadre (Forged in the Dark): sei tipi */
  var SQUADRE = [
    ["Cellula ANGEL", "agenti con un handler, missioni assegnate e coperture da proteggere"], ["Maschere", "Accesi senza permesso: proteggono la città a modo loro"],
    ["Corte", "il seguito di un Erede: favori, feste e intrighi nell'Anello d'Oro"], ["Banda", "ladri, lottatori e contrabbandieri di Lowline e del porto"],
    ["Congrega", "streghe con un covo a Old Town e un rito da finire"], ["Redazione", "giornalisti e fotografi del Faro a caccia della prima pagina"]
  ];
  /* chi muove la citta': le persone che non si giocano ma giocano lo stesso */
  var PNG = [
    { n: "Aurelio Sterling", f: "Casa di Giove", c: "#b48cf0", t: "Lo chiamano il Principe. Presiede il Consiglio dei Sette, sorride in televisione e vuole il Registro degli Accesi sulla sua scrivania." },
    { n: "Ilaria Vespera", f: "Vespera Corp", c: "#5fe0e8", t: "Ha comprato più Schegge di chiunque altro. Nessuno sa che cosa ci stia costruendo al trentesimo piano." },
    { n: "Madre Seraphine", f: "ANGEL", c: "#f4f0e8", t: "Dirige ANGEL da The Halo. Protegge la città, dice. Gli Accesi che non si registrano li chiama problemi." },
    { n: "La Corona di Piombo", f: "Lowline", c: "#ff5a4a", t: "Nessuno l'ha mai vista in faccia. Comanda l'Anello di Ferro, il Sindacato del porto e il ring di Headlock." },
    { n: "Specchio", f: "I Riflessi", c: "#b48cf0", t: "Il primo Riflesso che ha parlato. Da settembre conduce il telegiornale della notte su HTV, e nessuno se n'è accorto." },
    { n: "L'Archivista", f: "Casa di Saturno", c: "#c2a878", t: "Custode dell'Archivio Blackwood, in Old Town. Sa chi ha incrinato il Cuore. Non lo dice." }
  ];

  /* ---------- il modello di scheda ---------- */
  var MODELLO = [
    "Nome: ",
    "Maschera: (il nome da eroe o in codice, se ce l'hai)",
    "Età: ",
    "Origine: Acceso / Erede / Umano / Riflesso (solo su approvazione)",
    "Astro: (per gli Accesi: Sole, Luna, Mercurio, Venere, Marte, Giove, Saturno, Urano, Nettuno, Plutone; e il satellite, se vuoi)",
    "Casa: (per gli Eredi: Sole, Luna, Marte, Mercurio, Giove, Venere, Saturno)",
    "Mestiere: (per Umani e Riflessi: agente di ANGEL, giornalista, strega, poliziotto, studente...)",
    "Ruolo: Face / Glitch / Ghost / Striker / Driver / Gadget / Mastermind / Medium / Guardian / Hunter",
    "Squadra: ",
    "Copertura: (che cosa fai di giorno, chi credono che tu sia)",
    "Anello: Oro / Argento / Ferro",
    "Prestavolto: ",
    "Ritratto: https://",
    "Citazione: ",
    "Interpretato da: ",
    "",
    "Incantare: 0",
    "Recitare: 0",
    "Intuire: 0",
    "Imporsi: 0",
    "Hackerare: 0",
    "Indagare: 0",
    "Congegnare: 0",
    "Osservare: 0",
    "Combattere: 0",
    "Acrobazie: 0",
    "Guidare: 0",
    "Infiltrarsi: 0",
    "",
    "Luce: 0",
    "Pressione: 0",
    "Esposizione: 0",
    "Cicatrici: nessuna",
    "Talenti: (uno del tuo Ruolo, per esempio Seconda pelle)",
    "Potere: (per Accesi ed Eredi: che cosa sai fare, in una riga)",
    "Colpi: (per gli Accesi: due attacchi o mosse con un nome)",
    "Limite: (la tua debolezza)",
    "Talismano: (l'oggetto che porti sempre)",
    "Moodboard: (fino a nove link di immagini, separati da spazi)",
    "",
    "Aspetto:",
    "Com'è, come si veste nel 1996, che cosa si nota per primo.",
    "",
    "Carattere:",
    "Pregi, difetti, paure, desideri.",
    "",
    "Storia:",
    "Da dove viene, dov'era la notte della Cometa, che cosa vuole.",
    "",
    "Poteri:",
    "Che cosa sa fare, come si sente quando lo fa, che prezzo paga.",
    "",
    "Segreti:",
    "Quello che non sa nessuno. O quasi.",
    "",
    "Legami:",
    "Persone importanti, alleati, nemici."
  ].join("\n");

  /* ======================================================================
     CONFIGURAZIONE: sezioni, foto, icone
     ====================================================================== */
  /* i numeri delle sezioni del forum (ForumFree) */
  var S = {
    bacheca: "65123903", faro: "65123904", presentazioni: "65123905", alleanze: "65123906",
    tomo: "65123907", schedario: "65123908", attesa: "65123928", libro: "65123929",
    ritratti: "65123909", legami: "65123910", squadre: "65123911", incarichi: "65123912",
    guglia: "65123913", case: "65123914", vespera: "65123915",
    seraph: "65123916", halo: "65123917", mirror: "65123918", sidereo: "65123919", lungomare: "65123920",
    porto: "65123921", lowline: "65123922", vecchia: "65123923",
    mondo: "65123924", ricordi: "65123925", chiacchiere: "65123926", giochi: "65123927"
  };
  var FORUM_CID = "1090818";

  var PH = {};

  /* ogni sezione: chiave, nome, riga breve, icona */
  var SEC = {}, BYID = {};
  [
    ["bacheca", "Bacheca", "Annunci, eventi e assenze. Lo staff legge tutto, anche quello che cancelli.", "bell"],
    ["faro", "Il Faro", "Il quotidiano di Halcyon: notizie, cronaca nera e prime pagine. Lo scrive lo staff, lo legge tutta la città.", "news"],
    ["presentazioni", "Arrivi", "Ogni storia comincia con un nome. Dicci il tuo: quello vero, per ora, resta tra noi.", "star"],
    ["alleanze", "Città amiche", "Affiliazioni e forum alleati: altre città, lo stesso cielo.", "seal"],
    ["tomo", "Il Codice di Halcyon", "Ambientazione, fazioni, sistema e regolamento. Si legge prima della prima notte.", "book"],
    ["schedario", "Il Registro", "I fascicoli dei personaggi: chi sei, cosa sai fare, chi ti cerca.", "scroll"],
    ["attesa", "Fascicoli in revisione", "I fascicoli da leggere e approvare. Il timbro arriva entro una settimana.", "quill"],
    ["libro", "Fascicoli approvati", "Timbrato e archiviato: da qui in poi esisti, anche per ANGEL.", "scroll"],
    ["ritratti", "Prestavolti", "Un volto per ogni nome. Alcuni ne hanno due, quando si mettono la Maschera.", "mask"],
    ["legami", "Legami e richieste", "Partner, rivali, amori e vecchi conti: cerca chi ti manca.", "heart"],
    ["squadre", "Le squadre", "Cellule, Maschere, corti, bande e congreghe: le squadre della città.", "users"],
    ["incarichi", "La bacheca degli incarichi", "Lavori, taglie, casi e favori: prendili, giocali, chiudili.", "pin"],
    ["guglia", "La Guglia", "La torre intorno al Cuore incrinato: il Consiglio dei Sette, i musei, le terrazze.", "tower"],
    ["case", "The Heights", "Le ville delle dinastie, il Casinò e l'Hotel Belladonna. Qui si brinda e si decide.", "crown"],
    ["vespera", "Vespera Plaza", "Torri di vetro, televisione via cavo e VesperaNet. Ti vedono. Sorridi.", "eye"],
    ["seraph", "Seraph Mall", "Boutique, fontane, dischi e sala giochi. E un ascensore che scende più in basso del previsto.", "star"],
    ["halo", "The Halo", "Il quartier generale di ANGEL, sotto il mall. Ufficialmente non esiste.", "shield"],
    ["mirror", "Mirror District", "Moda, il Faro, Radio Halcyon, HTV. E vetrine che riflettono con un attimo di ritardo.", "mask"],
    ["sidereo", "L'Istituto Sidereo", "L'università, il corso per Accesi e l'Osservatorio che segue la Cometa.", "book"],
    ["lungomare", "The Boardwalk", "Spiaggia, ruota panoramica, sala giochi e diner aperti fino all'alba: la vita che devi proteggere.", "sun"],
    ["porto", "The Docks", "Gru, container, pescherecci e il mercato notturno delle Schegge sul molo 9.", "ship"],
    ["lowline", "Lowline", "Sottopassi, club senza insegna e il ring di Headlock.", "swords"],
    ["vecchia", "Old Town", "Mattoni rossi, San Michele, le streghe, le Sette Porte e gli specchi che si incrinano da soli.", "castle"],
    ["mondo", "Il Mondo", "Missioni fuori dalla Barriera: New York, Boston, Tokyo, Parigi. Qui i poteri si affievoliscono.", "compass"],
    ["ricordi", "Flashback", "La notte della Cometa, e prima. Ricordi, sogni e vite passate.", "clock"],
    ["chiacchiere", "Fuori onda", "Fuori gioco: serie, musica, teorie e il gossip vero.", "chat"],
    ["giochi", "Giochi e contest", "Sondaggi, sfide e premi tra una giocata e l'altra.", "dice"]
  ].forEach(function (r) {
    var g = RK[r[0]];
    var imgs = g ? g.imgs : (FOTO[r[0]] ? [foto(r[0])] : []);
    SEC[r[0]] = { k: r[0], id: S[r[0]] || "", n: r[1], s: r[2], ic: r[3], imgs: imgs, img: imgs[0] || "", col: g ? g.col : "", regno: g || null };
    if (S[r[0]]) BYID[S[r[0]]] = SEC[r[0]];
  });
  var CATS = [
    { k: "soglia", n: "La Soglia", sub: "per chi arriva, e per chi legge il giornale", ids: ["bacheca", "faro", "presentazioni", "alleanze"] },
    { k: "schedario", n: "L'Archivio", sub: "il codice, i fascicoli, i volti, le squadre", ids: ["tomo", "attesa", "libro", "ritratti", "legami", "squadre", "incarichi"] },
    { k: "oro", n: "L'Anello d'Oro", sub: "il Cuore, le Case, il potere", ids: ["guglia", "case", "vespera"] },
    { k: "argento", n: "L'Anello d'Argento", sub: "negozi, televisioni, università e la spiaggia", ids: ["seraph", "halo", "mirror", "sidereo", "lungomare"] },
    { k: "ferro", n: "L'Anello di Ferro", sub: "il porto, i vicoli, la Barriera", ids: ["porto", "lowline", "vecchia"] },
    { k: "fuori", n: "Oltre", sub: "il mondo fuori dalla Barriera, e prima di adesso", ids: ["mondo", "ricordi"] },
    { k: "offgame", n: "Fuori onda", sub: "fuori dal personaggio", ids: ["chiacchiere", "giochi"] }
  ];
  var CATOF = {};
  CATS.forEach(function (c) { c.ids.forEach(function (k) { CATOF[k] = c; }); });
  CATOF.schedario = CATS[1];
  var GAMEK = {};
  REGNI.forEach(function (r) { GAMEK[r.k] = 1; });
  function secOf(id) { return BYID[id] || null; }
  function isGame(id) { var s = BYID[id]; return !!(s && GAMEK[s.k]); }
  function fHref(k) { return SEC[k] && SEC[k].id ? "/?f=" + SEC[k].id : "#"; }

  /* ---------- icone (disegnate per il forum, tratto sottile) ---------- */
  var IC = {
    /* le icone: una per ogni cosa della citta' */
    orbe: '<path d="M3.5 20.5h17M5.5 20.5V14a6.5 6.5 0 0 1 13 0v6.5M5.5 14h13M9 20.5V17a3 3 0 0 1 6 0v3.5M12 7.5V4.6"/><path d="m12 1.8.55 1.15 1.25.18-.9.88.2 1.24L12 4.66l-1.1.59.2-1.24-.9-.88 1.25-.18Z"/>',
    libro: '<path d="M4.5 4.5h10.5a3 3 0 0 1 3 3v12.5H7.5a3 3 0 0 1-3-3Z"/><path d="M4.5 17a3 3 0 0 1 3-3h10.5"/><path d="m11.2 5.8.8 1.7 1.8.25-1.3 1.25.3 1.8-1.6-.85-1.6.85.3-1.8-1.3-1.25 1.8-.25Z"/>',
    carta: '<circle cx="12" cy="12" r="9"/><path d="m6.5 15 3.5-5.2 4 2.6 3.6-4.6"/><circle cx="6.5" cy="15" r="1"/><circle cx="10" cy="9.8" r="1"/><circle cx="14" cy="12.4" r="1"/><circle cx="17.6" cy="7.8" r="1"/>',
    ruota: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.6"/><path d="M12 3v5.4M12 15.6V21M3 12h5.4M15.6 12H21M5.6 5.6l3.9 3.9M14.5 14.5l3.9 3.9M5.6 18.4l3.9-3.9M14.5 9.5l3.9-3.9"/>',
    penna: '<path d="M20 3.5C11 5 7 9.5 5.5 17L4 20.5"/><path d="M20 3.5c-1 5.4-4.2 9.4-12.6 10.4M8.6 11.6l3.4.2"/><path d="M17.5 15v4.6M15.2 17.3h4.6"/>',
    specchio: '<ellipse cx="12" cy="9.2" rx="5.6" ry="6.7"/><path d="M12 15.9V21M8.8 21h6.4M9.4 6.6a3.2 3.2 0 0 1 2.6-1.5"/>',
    cometa: '<circle cx="16.4" cy="7.6" r="3.1"/><path d="M14.2 9.8 3.8 20.2M12.4 7.3 4.6 12.8M16.7 10.7l-5.2 7.6"/>',
    legame: '<path d="m7 3.6.9 1.9 2.1.3-1.5 1.5.35 2.1L7 8.4l-1.85 1 .35-2.1L4 5.8l2.1-.3Z"/><path d="m17 13.6.9 1.9 2.1.3-1.5 1.5.35 2.1L17 18.4l-1.85 1 .35-2.1L14 15.8l2.1-.3Z"/><path d="M9.6 10.2 14.4 13.8" stroke-dasharray="1.6 1.8"/>',
    lunachat: '<path d="M4 5h16v11H9l-5 4Z"/><path d="M13.6 7.6a3 3 0 1 0 1.9 5 2.4 2.4 0 0 1-1.9-5Z"/>',
    atlas: '<rect x="6" y="2.5" width="12" height="19" rx="2.6"/><path d="M10.4 5h3.2M10.5 18.8h3"/><path d="m12 9.4.75 1.5 1.65.25-1.2 1.15.3 1.65-1.5-.8-1.5.8.3-1.65-1.2-1.15 1.65-.25Z"/>',
    posta: '<path d="M3 6h18v12H3Z"/><path d="m3 7 9 6.2L21 7"/><path d="m12 15.4.5 1 1.1.15-.8.8.2 1.1-1-.55-1 .55.2-1.1-.8-.8 1.1-.15Z"/>',
    pianeta: '<circle cx="12" cy="12" r="5.2"/><path d="M16.2 8.7c3-1.6 5.2-2 5.6-1.2.7 1.4-3.7 5-9.8 8.1S2.9 19.9 2.2 18.5c-.4-.8 1.2-2.6 4-4.4"/>',
    campana: '<path d="M6.2 16v-5a5.8 5.8 0 0 1 11.6 0v5l2 2H4.2Z"/><path d="M10 20.2a2 2 0 0 0 4 0"/><path d="M19.5 2.8v3M18 4.3h3"/>',
    firmamento: '<path d="M14.6 3.6a8.6 8.6 0 1 0 5.8 14.6 7 7 0 0 1-5.8-14.6Z"/><path d="m18.6 4.2.5 1.1 1.2.2-.9.8.2 1.2-1-.6-1.1.6.2-1.2-.9-.8 1.2-.2ZM21 10.5v2.4M19.8 11.7h2.4"/>',
    scintille: '<path d="m10 3 1.6 4.4L16 9l-4.4 1.6L10 15l-1.6-4.4L4 9l4.4-1.6Z"/><path d="m18 13 .8 2.2L21 16l-2.2.8L18 19l-.8-2.2L15 16l2.2-.8ZM17 3.5v3M15.5 5h3"/>',
    nota: '<path d="M9 18.5V6l11-2.5v12.5"/><circle cx="6.5" cy="18.5" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/><path d="M9 9.5 20 7"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/><circle cx="12" cy="12" r="6.4"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    corona: '<path d="M3.5 17.5 5 8l4.5 4.8L12 5.5l2.5 7.3L19 8l1.5 9.5Z"/><path d="M3.5 20.5h17"/><circle cx="12" cy="3.4" r=".9"/>',
    map: '<path d="M3.5 6.5 9 4l6 2.5 5.5-2.5v13L15 19.5 9 17l-5.5 2.5Z"/><path d="M9 4v13M15 6.5v13"/>',
    home: '<path d="M4 20.5V10l2-1.2V5h2.5v2.2h2V5h3v2.2h2V5H18v3.8l2 1.2v10.5Z"/><path d="M10 20.5v-4.2a2 2 0 0 1 4 0v4.2M3 20.5h18"/>',
    book: '<path d="M4.5 4.5h10.5a3 3 0 0 1 3 3v12.5H7.5a3 3 0 0 1-3-3Z"/><path d="M4.5 17a3 3 0 0 1 3-3h10.5M9 8h5.5M9 10.8h4"/>',
    seal: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5"/><path d="M12 9.3v5.4M9.3 12h5.4"/>',
    mask: '<path d="M2.8 9.2c0-2.2 1.6-3 3.6-3 2.4 0 3.8 1 5.6 2.4 1.8-1.4 3.2-2.4 5.6-2.4 2 0 3.6.8 3.6 3 0 4.4-2.4 6.4-5 6.4-2.2 0-3.4-1.6-4.2-3.4-.8 1.8-2 3.4-4.2 3.4-2.6 0-5-2-5-6.4Z"/><circle cx="7.6" cy="10.6" r="1.4"/><circle cx="16.4" cy="10.6" r="1.4"/>',
    quill: '<path d="M20 3.5C11 5 7 9.5 5.5 17L4 20.5"/><path d="M20 3.5c-1 5.4-4.2 9.4-12.6 10.4M8.6 11.6l3.4.2"/>',
    scroll: '<path d="M7 3.5h11a2 2 0 0 1 2 2v11.5M7 3.5a2 2 0 0 0-2 2v12.5a2.5 2.5 0 0 0 2.5 2.5H18a2 2 0 0 0 2-2V17h-9.5v1.5A2.5 2.5 0 0 1 8 21M7 3.5a2 2 0 0 1 2 2V7H5"/><path d="M11.5 9.5h5M11.5 12.5h5"/>',
    crown: '<path d="M3.5 17.5 5 8l4.5 4.8L12 5.5l2.5 7.3L19 8l1.5 9.5Z"/><path d="M3.5 20.5h17"/>',
    candle: '<path d="M9.5 10h5v11h-5Z"/><path d="M12 2.8c1.6 1.6 2 3.6 0 5.4-2-1.8-1.6-3.8 0-5.4Z"/>',
    key: '<circle cx="8" cy="8" r="4.2"/><path d="m11 11 9.5 9.5M17.4 17.4l2-2M14.8 14.8l2-2"/>',
    eye: '<path d="M2 12c2.6-4.4 6-6.6 10-6.6S19.4 7.6 22 12c-2.6 4.4-6 6.6-10 6.6S4.6 16.4 2 12Z"/><circle cx="12" cy="12" r="3"/><path d="M12 9v6"/>',
    heart: '<path d="M12 20.2C5 15.2 3 12 3 8.8 3 6.4 4.8 4.8 7 4.8c2 0 3.6 1.2 5 3.2 1.4-2 3-3.2 5-3.2 2.2 0 4 1.6 4 4 0 3.2-2 6.4-9 11.4Z"/>',
    users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 19.5c.4-3.4 2.6-5.2 6-5.2s5.6 1.8 6 5.2"/><circle cx="17" cy="9" r="2.4"/><path d="M15.8 14.4c2.8.2 4.6 1.8 5.2 4.6"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.2 2"/>',
    bell: '<path d="M6 16.5V11c0-3.6 2.4-6 6-6s6 2.4 6 6v5.5l1.8 1.8H4.2Z"/><path d="M10 20.5c.8 1 3.2 1 4 0"/>',
    sword: '<path d="M5 19 18.5 5.5M15 4h5v5M3.5 16.5l4 4M3 21l2-2"/>',
    swords: '<path d="M4 4l10.5 10.5M4 4h3.2L18 14.8M4 4v3.2L14.8 18M20 4 9.5 14.5M20 4h-3.2M20 4v3.2M15.5 16.5l3 3M8.5 16.5l-3 3M14.5 14.5l2.5 2.5-2 2M9.5 14.5 7 17l2 2"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8.2-8 9-4.5-.8-8-4-8-9V6Z"/><path d="M12 3v18M4.2 11.5h15.6"/>',
    tower: '<path d="M7 21V8.5L5.5 7V3.5h2.2V5h2V3.5h4.6V5h2V3.5h2.2V7L17 8.5V21Z"/><path d="M4 21h16M10.5 21v-3.5a1.5 1.5 0 0 1 3 0V21M11 11h2"/>',
    mountain: '<path d="M2.5 20 9 8.5l3.6 6 2.9-4.3L21.5 20Z"/><path d="m7.4 11.4 1.6 1.4 1.6-1.2"/>',
    tree: '<path d="M12 21v-4.5M12 3 6 11h2.8L5 16.5h14L15.2 11H18Z"/>',
    ship: '<path d="M3 15.5h18l-2.4 4H5.4Z"/><path d="M12 15.5V3.5M12 4.5l6.5 9H12M12 6.5 6.5 13.5H12"/>',
    river: '<path d="M3 7c3-2 6 2 9 0s6-2 9 0M3 12c3-2 6 2 9 0s6-2 9 0M3 17c3-2 6 2 9 0s6-2 9 0"/>',
    coin: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5.2"/><path d="M12 9.4v5.2"/>',
    hammer: '<path d="M13.5 6.5 9 2.8 5.5 6.3l4.4 4.2M9.9 10.5 19.5 20M13.5 6.5l3-3 4 4-3 3Z"/>',
    castle: '<path d="M4 21V9l2-1.5V5h2v2h2V5h4v2h2V5h2v2.5L20 9v12Z"/><path d="M10 21v-4a2 2 0 0 1 4 0v4M3 21h18M7.5 12.5h1M15.5 12.5h1"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
    flag: '<path d="M5.5 21V3.5M5.5 4.5H18l-2.8 4 2.8 4H5.5"/>',
    road: '<path d="M8.5 3 4 21M15.5 3 20 21M12 4.5v2.5M12 10v3M12 16.5V20"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5Z"/>',
    chat: '<path d="M4 5h16v11H10l-5 4v-4H4Z"/><path d="M8 9.5h8M8 12.5h5"/>',
    dice: '<path d="M12 2.8 20.5 8v8L12 21.2 3.5 16V8Z"/><path d="M3.5 8 12 12.6 20.5 8M12 12.6v8.6"/><path d="M9.6 6.4h4.8"/>',
    flask: '<path d="M9.5 3.5h5M10.5 3.5v5L5.2 18a2 2 0 0 0 1.8 2.9h10A2 2 0 0 0 18.8 18l-5.3-9.5v-5"/><path d="M7.5 14h9"/>',
    skull: '<path d="M12 3.5c-4.4 0-7.5 3-7.5 7.3 0 2.5 1.2 4.2 3 5.2V19h9v-3c1.8-1 3-2.7 3-5.2 0-4.3-3.1-7.3-7.5-7.3Z"/><circle cx="9.2" cy="11" r="1.6"/><circle cx="14.8" cy="11" r="1.6"/><path d="M10.5 19v-2M13.5 19v-2"/>',
    claws: '<path d="M5 20c2-5 2.5-10 1-16M10.5 20c1.5-5 1.8-10 .5-16M16 20c1-5 1.2-10 0-16"/>',
    flame: '<path d="M12 2.5c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3-1-6 1-9.5Z"/>',
    pin: '<path d="M12 21s-6.5-6.2-6.5-11.2a6.5 6.5 0 0 1 13 0C18.5 14.8 12 21 12 21Z"/><circle cx="12" cy="9.8" r="2.3"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="1.5"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/>',
    cloud: '<path d="M7 18.5h10a4 4 0 0 0 .4-8 5.5 5.5 0 0 0-10.6 1.4A3.3 3.3 0 0 0 7 18.5Z"/>',
    snow: '<path d="M12 2.5v19M3.8 7.2l16.4 9.6M3.8 16.8l16.4-9.6M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5"/>',
    bolt: '<path d="M13 2.5 5 13.5h6l-1 8 8-11h-6l1-8Z"/>',
    rain: '<path d="M7 15.5h10a4 4 0 0 0 .4-8 5.5 5.5 0 0 0-10.6 1.4A3.3 3.3 0 0 0 7 15.5ZM9 18l-1 3M13 18l-1 3M17 18l-1 3"/>',
    fog: '<path d="M4 9h16M2.5 13h19M5 17h14"/>',
    wind: '<path d="M3 9h11a3 3 0 1 0-3-3M3 15h15a3 3 0 1 1-3 3M3 12h8"/>',
    star: '<path d="M12 3 14 10l7 2-7 2-2 7-2-7-7-2 7-2Z"/>',
    moon: '<path d="M20 14.6A8.2 8.2 0 1 1 9.4 4a6.6 6.6 0 0 0 10.6 10.6Z"/>',
    search: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 6 6"/>',
    up: '<path d="m6 15 6-6 6 6"/>',
    right: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    arrow: '<path d="M4.5 12h15M13.5 6l6 6-6 6"/>',
    left: '<path d="M19.5 12h-15M10.5 6l-6 6 6 6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    refresh: '<path d="M20 12a8 8 0 1 1-2.4-5.7M20 4v5h-5"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="1.5"/><path d="M16 8V4.5H4.5V16H8"/>',
    mail: '<rect x="3" y="5.5" width="18" height="13" rx="1"/><path d="m3.6 6.4 8.4 6.6 8.4-6.6"/>',
    feather: '<path d="M20 4c-6 0-11 5-12 12l-3 4M8 16c4 0 8-2 10-6"/>',
    bag: '<path d="M5 9.5h14l-1.2 11H6.2Z"/><path d="M8.5 9.5V7a3.5 3.5 0 0 1 7 0v2.5M5 13h14"/>',
    tracks: '<ellipse cx="8" cy="15.5" rx="2.6" ry="3.2"/><circle cx="5" cy="10.5" r="1.1"/><circle cx="7.4" cy="9.2" r="1.1"/><circle cx="9.9" cy="9.6" r="1.1"/><ellipse cx="16.5" cy="8" rx="2.3" ry="2.8"/><circle cx="14" cy="3.8" r="1"/><circle cx="16.2" cy="2.8" r=".95"/><circle cx="18.4" cy="3.4" r=".95"/>',
    drop: '<path d="M12 3c3 4.2 6 7.6 6 11a6 6 0 0 1-12 0c0-3.4 3-6.8 6-11Z"/><path d="M9.2 14.5a2.8 2.8 0 0 0 2.4 2.8"/>',
    medal: '<circle cx="12" cy="14" r="6.5"/><path d="M9 3.5h6M12 3.5v4M9.5 12l2.5 4 2.5-4"/>',
    news: '<path d="M4 5.5h13v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z"/><path d="M17 9h3v9.5a2 2 0 0 1-2 2"/><path d="M7 9h7M7 12h7M7 15h4"/>',
    radio: '<rect x="3" y="8" width="18" height="12" rx="2"/><circle cx="15.5" cy="14" r="3"/><path d="M6.5 12h4M6.5 15h4M7 8 17 3.5"/>',
    phone: '<path d="M7.5 2.5h9a1.5 1.5 0 0 1 1.5 1.5v7.5H6V4a1.5 1.5 0 0 1 1.5-1.5Z"/><path d="M6 11.5h12l-.6 8.5a1.6 1.6 0 0 1-1.6 1.5H8.2a1.6 1.6 0 0 1-1.6-1.5Z"/><path d="M9 5.5h6v3.5H9ZM9 14.5h1M11.5 14.5h1M14 14.5h1M9 17h1M11.5 17h1M14 17h1"/>',
    orbit: '<circle cx="12" cy="12" r="2.6"/><ellipse cx="12" cy="12" rx="9.5" ry="4.2" transform="rotate(-25 12 12)"/><circle cx="20" cy="8.4" r="1.2"/>',
    ring: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5.6"/><circle cx="12" cy="12" r="2"/>',
    barrier: '<path d="M2.5 19a9.5 9.5 0 0 1 19 0"/><path d="M5.5 19a6.5 6.5 0 0 1 13 0" stroke-dasharray="1.6 2"/><path d="M2 19h20M12 13.5v-1.8"/>'
  };
  function icon(k, cls) { return '<svg class="um-i' + (cls ? " " + cls : "") + '" viewBox="0 0 24 24" aria-hidden="true">' + (IC[k] || "") + "</svg>"; }
  /* l'emblema del forum: il Cuore al centro, i tre Anelli come orbite, la Barriera tratteggiata e la Cometa */
  function emblem(cls) {
    var rays = "";
    for (var i = 0; i < 8; i++) {
      var a = i * Math.PI / 4, a1 = a - 0.16, a2 = a + 0.16;
      rays += "M" + (50 + Math.cos(a1) * 9.5).toFixed(1) + " " + (50 + Math.sin(a1) * 9.5).toFixed(1) + "L" + (50 + Math.cos(a) * (i % 2 ? 14 : 17)).toFixed(1) + " " + (50 + Math.sin(a) * (i % 2 ? 14 : 17)).toFixed(1) + "L" + (50 + Math.cos(a2) * 9.5).toFixed(1) + " " + (50 + Math.sin(a2) * 9.5).toFixed(1);
    }
    return '<svg class="um-emb' + (cls ? " " + cls : "") + '" viewBox="0 0 100 100" aria-hidden="true">' +
      '<circle class="um-emb-l um-emb-t" cx="50" cy="50" r="46"/>' +
      '<circle class="um-emb-l" cx="50" cy="50" r="38"/><circle class="um-emb-l" cx="50" cy="50" r="29"/><circle class="um-emb-l" cx="50" cy="50" r="21"/>' +
      '<path class="um-emb-l" d="' + rays + '"/><circle class="um-emb-l" cx="50" cy="50" r="6.5"/>' +
      '<g class="um-emb-s"><circle cx="50" cy="50" r="2.6"/><circle cx="76.9" cy="35.5" r="2.6"/><circle cx="24.5" cy="70.5" r="2.1"/><circle cx="71" cy="64.5" r="1.7"/>' +
      '<path d="M86 14 88.2 18.2 92.5 20.4 88.2 22.6 86 26.8 83.8 22.6 79.5 20.4 83.8 18.2Z"/></g>' +
      '<path class="um-emb-l um-emb-c" d="M84 23 62 41"/></svg>';
  }

  /* ======================================================================
     LA CORNICE: barra, la Carta del Cielo, ricerca, tema, l'ora di Tucana
     ====================================================================== */
  function me() {
    var a = $('.menuwrap a[class^="user"]');
    if (!a) return null;
    var m = a.className.match(/user(\d+)/);
    return { id: m ? m[1] : "", nick: ($(".nick", a) || a).textContent.trim(), href: a.getAttribute("href") };
  }
  function isAdmin() { return /(^|\s)admin(\s|$)/.test(d.body.className); }
  function theme(t) {
    if (t) { try { localStorage.setItem("um:tema", t); } catch (e) {} }
    else { try { t = localStorage.getItem("um:tema"); } catch (e) {} }
    t = t === "candele" ? "candele" : "ossidiana";
    H.classList.toggle("um-candele", t === "candele");
    H.classList.toggle("um-ossidiana", t !== "candele");
    $$(".um-theme").forEach(function (b) {
      b.innerHTML = icon(t === "candele" ? "moon" : "sun") + "<span>" + (t === "candele" ? "Notte" : "Giorno") + "</span>";
      var tt = t === "candele" ? "Eclissi: torna la notte (tema scuro)" : "Alba: arriva il giorno (tema chiaro)";
      if (b.hasAttribute("data-tip")) b.setAttribute("data-tip", tt); else b.title = tt;
    });
    return t;
  }
  /* l'eclissi: passando alla notte la Luna copre il Sole e il buio si allarga dal pulsante;
     passando al giorno l'anello di diamante si accende e la luce invade lo schermo */
  function eclipse(toDay, x, y) {
    if (RM) return;
    var fx = el("div", "hc-ecl " + (toDay ? "is-dawn" : "is-dusk"), '<span class="hc-ecl-w"></span><span class="hc-ecl-s"><i class="hc-ecl-sun"></i><i class="hc-ecl-moon"></i><i class="hc-ecl-cor"></i><i class="hc-ecl-dia"></i></span>');
    fx.style.setProperty("--x", Math.round(x) + "px");
    fx.style.setProperty("--y", Math.round(y) + "px");
    d.body.appendChild(fx);
    setTimeout(function () { if (fx.parentNode) fx.parentNode.removeChild(fx); }, 1400);
  }
  function switchTheme(btn) {
    var toDay = !H.classList.contains("um-candele"), r = btn && btn.getBoundingClientRect ? btn.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
    eclipse(toDay, r.left + r.width / 2, r.top + r.height / 2);
    setTimeout(function () { theme(toDay ? "candele" : "ossidiana"); }, RM ? 0 : 760);
  }
  function setOra() {
    var now = new Date(), o = oraDi(now);
    H.setAttribute("data-ora", o.k);
    return o;
  }

  function frame() {
    var u = me(), now = new Date();
    var logo = el("a", "um-logo", "<b>Halcyon</b><small>1996</small>");
    logo.href = "/";
    logo.title = "La prima pagina";
    var find = el("button", "um-find", "<span>Ricerca</span><kbd>Ctrl K</kbd>");
    find.type = "button";
    find.setAttribute("data-um-find", "");
    find.title = "Cerca un luogo, un personaggio, un capitolo";
    var mw = $(".menuwrap:not(.Ghost)");
    if (mw) {
      mw.classList.add("um-mw");
      mw.insertBefore(logo, mw.firstChild);
      mw.appendChild(find);
      /* il tema si cambia dalla colonna a sinistra: nella barra non serve un secondo pulsante */
    }
    /* la colonna di icone a sinistra (come in Oltre la Foschia, nelle Cronache e a Prythian) */
    var f0 = param("f") || "", here = function (k) { return SEC[k] && SEC[k].id === f0 ? " on" : ""; };
    var lr = el("nav", "", (u ? '<button type="button" class="um-lr-me" title="Con chi entri?"><i>' + esc(String(u.nick).charAt(0)) + "</i></button>" : '<a class="um-lr-me" href="/?act=Login" title="Entra"><i></i></a>') + '<span class="um-lr-sep"></span>' +
      '<a class="um-lr-i' + (H.classList.contains("um-p-home") || !location.search ? " on" : "") + '" href="/" title="La prima pagina">' + icon("orbit") + "</a>" +
      '<a class="um-lr-i' + here("tomo") + '" href="' + fHref("tomo") + '" data-um-book="" title="Il Codice di Halcyon">' + icon("libro") + "</a>" +
      '<button type="button" class="um-lr-i" data-um-open="carnet" title="La mappa: tutti i luoghi della città">' + icon("map") + "</button>" +
      '<a class="um-lr-i' + (/[?&]hc=osservatorio/.test(location.search) ? " on" : "") + '" href="/?hc=osservatorio" title="L\'Osservatorio: la Cometa, le Case, gli Astri">' + icon("cometa") + "</a><span class=\"um-lr-sep\"></span>" +
      '<a class="um-lr-i' + here("libro") + '" href="' + fHref("libro") + '" title="Il Registro: i fascicoli approvati">' + icon("scroll") + "</a>" +
      '<a class="um-lr-i' + here("attesa") + '" href="' + fHref("attesa") + '" title="Scrivi il fascicolo">' + icon("penna") + "</a>" +
      '<a class="um-lr-i' + here("ritratti") + '" href="' + fHref("ritratti") + '" title="Prestavolti: prenota un volto">' + icon("specchio") + "</a><span class=\"um-lr-sep\"></span>" +
      '<a class="um-lr-i' + here("faro") + '" href="' + fHref("faro") + '" title="Il Faro: il quotidiano di Halcyon">' + icon("news") + "</a>" +
      '<a class="um-lr-i' + here("legami") + '" href="' + fHref("legami") + '" title="Legami e richieste">' + icon("legame") + "</a>" +
      '<a class="um-lr-i' + here("chiacchiere") + '" href="' + fHref("chiacchiere") + '" title="Fuori onda">' + icon("lunachat") + "</a><span class=\"um-lr-sep\"></span>" +
      (u ? '<button type="button" class="um-lr-i um-lr-atlas" data-um-atlas title="Il Conchiglia: il telefono (Alt+A)">' + icon("phone") + '<em class="um-lr-n" hidden></em></button>' : "") +
      '<span class="um-lr-fill"></span>' +
      '<button type="button" class="um-lr-i um-lr-fx" data-um-fx title="Effetti nelle immagini: accesi">' + icon("scintille") + "</button>" +
      '<button type="button" class="um-lr-i um-lr-au" data-um-audio title="Radio notturna: spenta">' + icon("nota") + "</button><span class=\"um-lr-sep\"></span>" +
      '<button type="button" class="um-lr-i" data-um-top title="Torna su">' + icon("up") + "</button>" +
      '<button type="button" class="um-lr-i um-theme" title="Cambia tema"></button>' +
      '<button type="button" class="um-lr-i um-lr-dn" data-um-bottom title="In fondo">' + icon("up") + "</button>");
    lr.id = "um-lr";
    $$("[title]", lr).forEach(function (b) { b.setAttribute("data-tip", b.getAttribute("title")); b.setAttribute("aria-label", b.getAttribute("title")); b.removeAttribute("title"); });
    d.body.appendChild(lr);
    var lrPic = $(".um-lr-me i", lr);
    fxState(); audioState();
    lr.addEventListener("click", function (e) {
      if (e.target.closest("[data-um-fx]")) { e.preventDefault(); fxState(H.classList.contains("um-nofx")); return; }
      if (e.target.closest("[data-um-audio]")) { e.preventDefault(); audioToggle(); return; }
      if (e.target.closest("[data-um-top]")) { e.preventDefault(); scrollTo({ top: 0, behavior: "smooth" }); }
      else if (e.target.closest("[data-um-bottom]")) { e.preventDefault(); scrollTo({ top: d.documentElement.scrollHeight, behavior: "smooth" }); }
    });
    $$(".menuwrap.um-mw > ul.left > li > a").forEach(function (a) {
      if ($(".nick", a) || /^user\d/.test(a.className)) { a.parentNode.classList.add("um-li-me"); return; }
      var t = a.textContent.trim(), k = /messenger|messaggi/i.test(t) ? "posta" : /discussion/i.test(t) ? "pianeta" : /notific/i.test(t) ? "campana" : /amministr|pannello/i.test(t) ? "corona" : /moderaz/i.test(t) ? "seal" : "";
      if (!k) return;
      a.title = t.replace(/\d+/g, "").trim();
      a.classList.add("um-ffi");
      Array.prototype.slice.call(a.childNodes).forEach(function (n) { if (n.nodeType === 3 && n.nodeValue.trim()) { var sp = el("span", "um-fft", esc(n.nodeValue.trim())); n.replaceWith(sp); } });
      a.insertAdjacentHTML("afterbegin", icon(k));
    });
    /* chi gioca: il ritratto del primo personaggio tra le schede approvate, altrimenti l'avatar */
    var meA = $(".menuwrap.um-mw li.um-li-me > a");
    if (meA && u) {
      var av = $(".avatar img", meA), pic = el("span", "um-me-pic", av ? '<img src="' + esc(av.getAttribute("src")) + '" alt="">' : "");
      if (av && lrPic) lrPic.innerHTML = '<img src="' + esc(av.getAttribute("src")) + '" alt="">';
      var tx = el("span", "um-me-t", "<small>Ospite</small><b>" + esc(u.nick) + "</b>");
      meA.insertBefore(tx, meA.firstChild);
      meA.insertBefore(pic, meA.firstChild);
      /* il personaggio in uso lo dipinge whoInit (22-pop.js) */
    }
    var up = el("a", "", icon("up"));
    up.id = "um-up"; up.href = "#"; up.title = "Torna su";
    up.onclick = function (e) { e.preventDefault(); scrollTo({ top: 0, behavior: "smooth" }); };
    d.body.appendChild(up);

    /* la Mappa: tutti i luoghi del forum */
    var c = el("div", "um-carnet", "");
    c.id = "um-carnet";
    c.setAttribute("role", "dialog");
    c.setAttribute("aria-label", "La mappa di Halcyon");
    var groups = CATS.map(function (g, i) {
      return '<section class="um-cn-g"><h3><span>' + ROMAN[i + 1] + "</span>" + esc(g.n) + "<small>" + esc(g.sub) + "</small></h3><ul>" +
        g.ids.map(function (k) {
          var s = SEC[k];
          return '<li><a href="' + fHref(k) + '"' + (s.col ? ' style="--c:' + s.col + '"' : "") + ">" + icon(s.ic) + "<span>" + esc(s.n) + "</span></a></li>";
        }).join("") + "</ul></section>";
    }).join("");
    c.innerHTML = '<div class="um-cn-card"><button type="button" class="um-x" data-um-close title="Chiudi">' + icon("x") + "</button>" +
      '<header class="um-cn-h">' + emblem() + '<p class="um-k">tre Anelli, una Barriera</p><h2>La mappa di Halcyon</h2></header>' +
      '<form class="um-cn-s" action="https://www.google.com/search" method="get" target="_blank" rel="noopener">' + icon("search") +
      '<input type="search" name="q" placeholder="Cerca un luogo, un personaggio, un capitolo del Codice…" aria-label="Cerca nel forum" autocomplete="off"><input type="hidden" name="as_sitesearch" value="' + esc(location.hostname) + '"><kbd>Invio: cerca nei messaggi</kbd></form>' +
      '<div class="um-cn-r" hidden></div>' +
      '<div class="um-cn-l">' + groups + "</div>" +
      '<footer class="um-cn-f"><a href="/">' + icon("home") + "La prima pagina</a>" +
      '<a href="' + fHref("tomo") + '" data-um-book="">' + icon("book") + "Il Codice</a>" +
      '<a href="/?act=Members">' + icon("users") + "Gli iscritti</a>" +
      '<a href="/?act=Online">' + icon("eye") + "Chi c'è</a>" +
      (u ? '<a href="/?act=Msg&amp;CODE=01">' + icon("feather") + "Messaggi</a>" : '<a href="/?act=Login">' + icon("key") + "Entra</a>") +
      '<button type="button" class="um-theme"></button></footer></div>';
    d.body.appendChild(c);
    /* la ricerca nella Mappa: luoghi, personaggi e capitoli, mentre scrivi */
    var qIn = $(".um-cn-s input[name=q]", c), res = $(".um-cn-r", c), lst = $(".um-cn-l", c), REG = null;
    function find(q) {
      q = norm(q);
      if (!q) { res.hidden = true; lst.hidden = false; return; }
      if (!REG) { REG = []; registry().then(function (r) { REG = r.list || []; find(qIn.value); }).catch(function () {}); }
      var hits = [];
      Object.keys(SEC).forEach(function (k) { var s = SEC[k]; if (s.id && (norm(s.n).indexOf(q) >= 0 || norm(s.s).indexOf(q) >= 0)) hits.push(['<a href="' + fHref(k) + '"' + (s.col ? ' style="--c:' + s.col + '"' : "") + ">" + icon(s.ic) + "<span>" + esc(s.n) + "<small>" + esc(s.s) + "</small></span></a>", "Luoghi"]); });
      (REG || []).forEach(function (x) { if (norm(x.title).indexOf(q) >= 0 || norm(x.desc).indexOf(q) >= 0) hits.push(['<a href="/?t=' + x.tid + '">' + icon("scroll") + "<span>" + esc(x.title) + "<small>" + esc(x.desc || "dalle schede approvate") + "</small></span></a>", "Personaggi"]); });
      LIBRO.forEach(function (ch) { if (norm(ch.t + " " + ch.sub).indexOf(q) >= 0) hits.push(['<a href="' + fHref("tomo") + "#c-" + ch.id + '" data-um-book="' + ch.id + '">' + icon("book") + "<span>" + esc(ch.num + ". " + ch.t) + "<small>" + esc(ch.sub) + "</small></span></a>", "Nel Codice"]); });
      var by = {};
      hits.forEach(function (h) { (by[h[1]] = by[h[1]] || []).push(h[0]); });
      res.innerHTML = Object.keys(by).map(function (g) { return '<section><h3 class="um-k">' + g + "</h3>" + by[g].slice(0, 8).join("") + "</section>"; }).join("") +
        '<p class="um-cn-g2">' + (hits.length ? "" : "Nessun luogo, nessun nome. ") + "Premi <b>Invio</b> per cercare «" + esc(qIn.value) + "» in tutti i messaggi.</p>";
      res.hidden = false; lst.hidden = true;
    }
    qIn.addEventListener("input", function () { find(qIn.value); });
    function openCarnet(focus) {
      H.classList.add("um-carnet-on");
      if (focus) setTimeout(function () { qIn.focus({ preventScroll: true }); qIn.select(); }, 200);
    }

    function close() { H.classList.remove("um-carnet-on"); }
    d.addEventListener("click", function (e) {
      var o = e.target.closest("[data-um-open]");
      if (o) { e.preventDefault(); if (H.classList.contains("um-carnet-on")) close(); else openCarnet(innerWidth > 800); return; }
      if (e.target.closest("[data-um-find]")) { e.preventDefault(); openCarnet(true); return; }
      if (e.target.closest("[data-um-close]") || e.target === c) { close(); return; }
      var bk = e.target.closest("[data-um-book]");
      if (bk && param("f") !== S.tomo) { e.preventDefault(); close(); openBook(bk.getAttribute("data-um-book")); return; }
      var th = e.target.closest(".um-theme");
      if (th) { switchTheme(th); }
    });
    d.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { close(); closeBook(); return; }
      var typing = /input|textarea|select/i.test((e.target && e.target.tagName) || "") || (e.target && e.target.isContentEditable);
      if ((e.ctrlKey || e.metaKey) && !e.altKey && (e.key === "k" || e.key === "K")) { e.preventDefault(); if (H.classList.contains("um-carnet-on")) close(); else openCarnet(true); }
      else if (e.key === "/" && !typing && !H.classList.contains("um-carnet-on")) { e.preventDefault(); openCarnet(true); }
    });
    theme();
    setOra();
    setInterval(setOra, 60000);
    onScroll(function () { H.classList.toggle("um-scrolled", scrollY > 80); });
  }

  /* ======================================================================
     GLI EFFETTI: il cielo sopra Halcyon (uguale per tutti, cambia ogni sei ore),
     polvere di luce, scintille, pioggia e nebbia sulle immagini dei luoghi
     ====================================================================== */
  var RM = false;
  try { RM = W.matchMedia && W.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
  /* il cielo sopra Halcyon: [icona, nome, effetto sui luoghi]. Uguale per tutti, cambia ogni sei ore */
  var CIELO = {
    inverno: [["star", "Cielo limpido, stelle fitte", ""], ["snow", "Neve leggera", "snow"], ["fog", "Nebbia sulla baia", "mist"], ["moon", "Notte lunga e chiara", ""], ["wind", "Vento dal nord", ""]],
    primavera: [["rain", "Pioggia sottile", "rain"], ["sun", "Sole tra le nuvole", ""], ["star", "Stelle cadenti", "sparks"], ["wind", "Libeccio dal mare", ""], ["fog", "Foschia al mattino", "mist"]],
    estate: [["sun", "Sole pieno", ""], ["bolt", "Temporale sul mare", "rain"], ["star", "Notte di stelle cadenti", "sparks"], ["cloud", "Cielo velato", ""], ["wind", "Brezza calda", ""]],
    autunno: [["rain", "Pioggia", "rain"], ["fog", "Nebbia sul porto", "mist"], ["wind", "Vento di tramontana", ""], ["moon", "Luna alta", ""], ["sun", "Sole basso e d'oro", ""]]
  };
  function cielo(now) {
    var m = now.getMonth(), k = m === 11 || m < 2 ? "inverno" : m < 5 ? "primavera" : m < 8 ? "estate" : "autunno";
    var r = seeded("cielo" + now.toDateString() + Math.floor(now.getHours() / 6)), list = CIELO[k];
    var w = list[Math.floor(r() * list.length)];
    return { ic: w[0], n: w[1], t: "", fx: w[2] };
  }
  function luna(now) {
    var syn = 29.530588853, ph = ((now - Date.UTC(2000, 0, 6, 18, 14)) / 864e5 % syn + syn) % syn / syn;
    var names = ["Luna nuova", "Falce crescente", "Primo quarto", "Gibbosa crescente", "Luna piena", "Gibbosa calante", "Ultimo quarto", "Falce calante"];
    return { n: names[Math.round(ph * 8) % 8], p: Math.round((1 - Math.cos(2 * Math.PI * ph)) / 2 * 100), piena: Math.round(ph * 8) % 8 === 4 };
  }
  function isNight(now) { var h = now.getHours(); return h >= 21 || h < 6; }
  /* l'effetto di un luogo: quello suo, ma nei regni del Nord temperato e lungo le strade comanda il cielo di oggi */
  function fxOf(r, now) {
    if (!r) return "";
    var c = cielo(now || new Date());
    if (r.meteo && c.fx) return c.fx;
    return r.fx || "";
  }
  var FXN = { rain: "pioggia", snow: "neve", embers: "scintille di fuoco", lights: "luci al neon", ash: "cenere", sparks: "polvere di stelle", dust: "pulviscolo d'oro", mist: "nebbia" };

  /* le particelle su una tela: pioggia, neve, braci, lucciole, cenere, polvere (la nebbia e' solo CSS) */
  function zoneFx(cv, host, kind, k) {
    if (!cv || RM || !cv.getContext) return;
    var c = cv.getContext("2d"), P = [], Wd = 0, Ht = 0, on = true,
      n = { rain: 140, snow: 90, embers: 46, lights: 34, ash: 70, sparks: 50, dust: 60, mist: 0 }[kind] || 0;
    n = Math.round(n * (k || 1));
    if (!n) return;
    function size() { Wd = cv.width = cv.clientWidth || host.clientWidth; Ht = cv.height = cv.clientHeight || host.clientHeight; }
    size();
    W.addEventListener("resize", size);
    var up = kind === "embers" || kind === "sparks" || kind === "lights";
    function mk(fresh) { return { x: Math.random() * Wd, y: fresh ? Math.random() * Ht : up ? Ht + 10 : -10, r: 0.6 + Math.random() * 1.8, s: 0.3 + Math.random(), w: Math.random() * 6.28, a: 0.2 + Math.random() * 0.6 }; }
    for (var i = 0; i < n; i++) P.push(mk(true));
    if ("IntersectionObserver" in W) new IntersectionObserver(function (es) { on = es[0].isIntersecting; if (on) requestAnimationFrame(tick); }).observe(host);
    function tick() {
      if (!on) return;
      /* effetti spenti dalla colonna a sinistra: si aspetta, senza disegnare */
      if (H.classList.contains("um-nofx")) { setTimeout(function () { requestAnimationFrame(tick); }, 600); return; }
      c.clearRect(0, 0, Wd, Ht);
      for (var i = 0; i < P.length; i++) {
        var p = P[i];
        p.w += 0.02;
        if (kind === "rain") {
          p.x += -1.4 * p.s; p.y += 9 * p.s + 4;
          c.strokeStyle = "rgba(205,214,226," + (p.a * 0.45).toFixed(3) + ")"; c.lineWidth = 1;
          c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x + 3, p.y - 14 * p.s - 6); c.stroke();
        } else {
          var col, rr = p.r;
          if (kind === "snow") { p.y += 0.6 * p.s + 0.3; p.x += Math.sin(p.w) * 0.5; col = "236,240,245"; }
          else if (kind === "ash") { p.y += 0.4 * p.s + 0.2; p.x += Math.sin(p.w) * 0.6 + 0.2; col = "176,172,168"; }
          else if (kind === "dust") { p.x += 0.25 * p.s + 0.1; p.y += Math.sin(p.w) * 0.2; col = "240,200,120"; }
          else if (kind === "embers") { p.y -= 0.7 * p.s + 0.3; p.x += Math.sin(p.w * 1.5) * 0.6; col = "255,140,70"; }
          else if (kind === "sparks") { p.y -= 0.4 * p.s + 0.15; p.x += Math.sin(p.w) * 0.4; col = "255,236,190"; }
          else { p.y -= 0.25 * p.s + 0.08; p.x += Math.sin(p.w * 0.7) * 0.7; col = p.r > 1.6 ? "232,255,190" : "210,245,170"; rr = p.r * 1.3; }
          var al = p.a * (up ? 0.55 + 0.45 * Math.sin(p.w * 3) : 0.8);
          c.beginPath();
          c.fillStyle = "rgba(" + col + "," + Math.max(0, al).toFixed(3) + ")";
          c.shadowColor = "rgba(" + col + ",.9)"; c.shadowBlur = up ? 10 : 0;
          c.arc(p.x, p.y, rr, 0, 6.29); c.fill(); c.shadowBlur = 0;
        }
        if (p.y > Ht + 20 || p.y < -20 || p.x < -20 || p.x > Wd + 20) {
          P[i] = mk(false);
          if (kind === "dust") { P[i].x = -5; P[i].y = Math.random() * Ht; }
          if (kind === "rain" || kind === "snow" || kind === "ash") P[i].x = Math.random() * (Wd + 60);
        }
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  /* mette l'effetto su un'immagine: una tela per le particelle e un velo di nebbia */
  function fxOn(host, kind, k) {
    if (!host || !kind || $(".um-fx", host)) return;
    host.classList.add("um-fx-" + kind);
    host.insertAdjacentHTML("beforeend", '<canvas class="um-fx" aria-hidden="true"></canvas><i class="um-fog" aria-hidden="true"></i>');
    zoneFx($(".um-fx", host), host, kind, k);
  }
  /* l'aria di un luogo non si mostra con un indicatore: si racconta nella scheda del luogo */
  function pericolo() { return ""; }


  /* ======================================================================
     IL CONCHIGLIA: il telefono a conchiglia del 1996, come quello di Oltre la Foschia.
     Si apre dalla colonna a sinistra (o con Alt+A) e compare accanto alla colonna.
     Blocco con l'ora di Halcyon e l'oroscopo; poi le app: Frequenza (la tagboard) e Posta
     si aprono dentro lo schermo, Luoghi e Oroscopo sono pagine del telefono,
     il resto porta alle pagine del forum.
     ====================================================================== */
  var ATLAS_PV = (function () { try { return localStorage.getItem("hc:anteprima") ? "&anteprima=1" : ""; } catch (e) { return ""; } })();
  var ATLAS_MSG = "https://msg.forumfree.it/?act=Msg&CODE=01&c=" + FORUM_CID + ATLAS_PV, ATLAS_NEW = "https://msg.forumfree.it/?act=Msg&CODE=04&c=" + FORUM_CID + ATLAS_PV;
  var GIORNI = ["domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"];
  var EL_COL = { Fuoco: "#ff8a4c", Terra: "#8cc070", Aria: "#cfe0f5", Acqua: "#60aaff" };
  /* l'oroscopo dell'Osservatorio: uguale per tutti, cambia ogni giorno */
  var ORO = [
    "Le stelle ti chiedono pazienza: chi corre oggi inciampa domani.",
    "Una parola detta al Seraph Mall arriverà sul Faro. Scegli bene a chi parli.",
    "Giornata da biblioteca: quello che cerchi è scritto, ma non dove pensi.",
    "Un Erede ti noterà. Non è detto che sia un bene.",
    "Il tuo potere è inquieto: allenati, prima che decida lui per te.",
    "Qualcuno di un'altra Casa ti deve un favore. Oggi è il giorno per riscuoterlo.",
    "La luna favorisce i segreti: tienine uno, rivelane un altro.",
    "Gli esami all'Istituto Sidereo sono dalla tua parte. Approfittane.",
    "Attento ai patti stretti a Lowline dopo il tramonto.",
    "Una vecchia rivalità torna a galla, più bella di prima.",
    "Il cielo è limpido: di' la verità, almeno una volta.",
    "Non tutti quelli che ti sorridono nell'Anello d'Oro sono tuoi amici.",
    "Una porta che credevi chiusa è solo accostata. Spingila piano.",
    "Le stelle non obbligano, inclinano: oggi inclinano verso di te."
  ];
  var COLORI = ["oro", "argento", "cremisi", "blu notte", "verde bosco", "ambra", "viola", "bianco", "rame"];
  function oroscopo(sg, day) {
    var r = seeded("oro" + sg + day.toDateString());
    var pick = function (a) { return a[Math.floor(r() * a.length)]; };
    var all = SEGNI.map(function (x) { return x[1]; });
    return { t: pick(ORO), luck: 1 + Math.floor(r() * 5), love: 1 + Math.floor(r() * 5), power: 1 + Math.floor(r() * 5), good: pick(all), bad: pick(all), col: pick(COLORI), num: 1 + Math.floor(r() * 30) };
  }
  function atlas() {
    if (/(^|\s)guest(\s|$)/.test(d.body.className) || $("#um-atlas")) return;
    var btn = $("[data-um-atlas]");
    if (!btn) return;
    var APPS = [
      ["chat", "Frequenza", "radio", "#f2c46b"], ["posta", "Posta", "posta", "#9fb4d6"], ["notif", "Notifiche", "campana", "#ff8a6a"], ["luoghi", "Mappa", "map", "#8fd6a0"],
      ["oroscopo", "Oroscopo", "ruota", "#f6d488"], ["libro", "Codice", "libro", "#e6e1d6"], ["registro", "Registro", "scroll", "#e6e1d6"], ["volti", "Prestavolti", "specchio", "#ff8fb1"],
      ["bacheca", "Il Faro", "news", "#f6d488"], ["disc", "Discussioni", "pianeta", "#b48cf0"], ["profilo", "Profilo", "user", "#ff8fb1"], ["cerca", "Cerca", "search", "#bcb7ac"]
    ];
    var DOCK = [["chat", "Frequenza", "radio", "#f2c46b"], ["posta", "Posta", "posta", "#9fb4d6"], ["luoghi", "Mappa", "map", "#8fd6a0"], ["set", "Impostazioni", "gear", "#bcb7ac"]];
    var LINKS = { libro: fHref("tomo"), registro: fHref("libro"), volti: fHref("ritratti"), bacheca: fHref("faro") };
    function appBtn(a, dock) { return '<button type="button" class="ua-ap" data-app="' + a[0] + '" style="--c:' + a[3] + '"><i>' + icon(a[2]) + '<em class="ua-n" hidden></em></i>' + (dock ? "" : "<span>" + esc(a[1]) + "</span>") + "</button>"; }
    var box = el("div", "", '<div class="ua-veil" data-close></div>' +
      '<div class="ua-phone"><span class="ua-kb ua-kb-l"></span><span class="ua-kb ua-kb-r"></span><div class="ua-screen" data-v="lock">' +
      '<p class="ua-st"><b class="ua-time">--:--</b><span class="ua-isl"></span><span class="ua-sig"><i></i><i></i><i></i><em>HALCYON</em></span></p>' +
      '<section class="ua-v ua-lock" data-view="lock"><p class="ua-l-d"></p><p class="ua-l-t"></p><div class="ua-l-w"></div><div class="ua-l-n"></div><button type="button" class="ua-unl" data-go="home"><span></span>Tocca per aprire</button></section>' +
      '<section class="ua-v ua-home" data-view="home"><header class="ua-hi"><span class="ua-hi-av"></span><span class="ua-hi-t"><small></small><b></b></span><button type="button" class="ua-x" data-close title="Chiudi">' + icon("x") + '</button></header>' +
      '<div class="ua-wid"></div><div class="ua-grid">' + APPS.map(function (a) { return appBtn(a); }).join("") + '</div><nav class="ua-dock">' + DOCK.map(function (a) { return appBtn(a, 1); }).join("") + "</nav></section>" +
      '<section class="ua-v ua-app" data-view="app"><header class="ua-ah"><button type="button" class="ua-back" data-go="home" title="Indietro">' + icon("left") + '</button><span class="ua-at"><b></b><small></small></span><span class="ua-acts"></span><button type="button" class="ua-x" data-close title="Chiudi">' + icon("x") + '</button></header><div class="ua-body"></div></section>' +
      '<button type="button" class="ua-bar" data-go="home" title="Torna alla schermata principale"></button></div></div>');
    box.id = "um-atlas";
    box.hidden = true;
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", "Il Conchiglia");
    d.body.appendChild(box);
    var scr = $(".ua-screen", box), cur = "";
    function sess(k, v) { try { if (v === undefined) return sessionStorage.getItem("um:atlas-" + k); sessionStorage.setItem("um:atlas-" + k, v); } catch (e) {} return null; }
    function pad(n) { return ("0" + n).slice(-2); }
    function bar(re) { return $$(".menuwrap.um-mw a.um-ffi").filter(function (a) { return re.test(a.title || a.textContent); })[0] || null; }
    function cnt(a) { var m = a ? String(a.textContent).match(/\d+/) : null; return m ? +m[0] : 0; }
    function who() {
      var li = $(".menuwrap.um-mw li.um-li-me"), b = li ? $(".um-me-t b", li) : null, im = li ? $(".um-me-pic img", li) : null, a = li ? $("a", li) : null;
      return { n: b ? b.textContent.trim() : "", pic: im ? im.getAttribute("src") : "", href: a ? a.getAttribute("href") : "/?act=Profile" };
    }
    function mySign() { var k = sess("segno"), s = null; SEGNI.forEach(function (x) { if (x[0] === k) s = { k: x[0], n: x[1], g: x[2], el: x[3] }; }); return s || segnoDi(new Date()); }
    function tick() {
      var n = new Date();
      $$(".ua-time", box).forEach(function (x) { x.textContent = pad(n.getHours()) + ":" + pad(n.getMinutes()); });
      var m = cnt(bar(/messenger|messaggi/i)), nt = cnt(bar(/notific/i)), tot = m + nt;
      [["posta", m], ["notif", nt]].forEach(function (x) { $$('.ua-ap[data-app="' + x[0] + '"] .ua-n', box).forEach(function (e) { e.hidden = !x[1]; e.textContent = x[1]; }); });
      var b = $(".um-lr-n", btn); if (b) { b.hidden = !tot; b.textContent = tot; }
      return { m: m, nt: nt };
    }
    function lock() {
      var n = new Date(), s = mySign(), h = oroscopo(s.k, n), c = tick();
      var gg = oggiGioco(n);
      $(".ua-l-d", box).textContent = GIORNI[gg.getDay()] + " " + gg.getDate() + " " + MESI[gg.getMonth()] + " " + gg.getFullYear();
      $(".ua-l-t", box).textContent = pad(n.getHours()) + ":" + pad(n.getMinutes());
      $(".ua-l-w", box).innerHTML = '<p class="ua-wk"><span>' + s.g + "︎</span>Oroscopo · " + esc(s.n) + "</p><p>" + esc(h.t) + "</p>";
      $(".ua-l-n", box).innerHTML = (c.m ? '<p class="ua-nf" data-app="posta"><i>' + icon("posta") + "</i><span><b>Posta</b>" + plural(c.m, "messaggio nuovo", "messaggi nuovi") + "</span></p>" : "") +
        (c.nt ? '<p class="ua-nf" data-app="notif"><i>' + icon("campana") + "</i><span><b>Notifiche</b>" + plural(c.nt, "novità", "novità") + "</span></p>" : "");
    }
    function home() {
      var n = new Date(), m = who(), s = mySign(), h = oroscopo(s.k, n), lu = luna(n), sun = segnoDi(n);
      var hr = n.getHours();
      $(".ua-hi-t small", box).textContent = hr < 6 ? "Notte fonda" : hr < 13 ? "Buongiorno" : hr < 18 ? "Buon pomeriggio" : "Buonasera";
      $(".ua-hi-t b", box).textContent = m.n || "Senza nome";
      $(".ua-hi-av", box).innerHTML = m.pic ? '<img src="' + esc(m.pic) + '" alt="">' : "<i>" + esc((m.n || "?").charAt(0)) + "</i>";
      $(".ua-wid", box).innerHTML =
        '<button type="button" class="ua-w" data-app="luoghi"><span class="ua-wk">La Cometa</span><b>' + esc(cometaOggi(n).fase) + "</b><small>" + esc(lu.n) + " · regna " + esc(casaDelGiorno(n).g + " " + casaDelGiorno(n).n) + "</small></button>" +
        '<button type="button" class="ua-w" data-app="oroscopo" style="--c:' + EL_COL[s.el] + '"><span class="ua-wk">' + s.g + "︎ " + esc(s.n) + "</span><b>" + esc(h.good) + "</b><small>la stella favorevole di oggi</small></button>";
      tick();
    }
    function view(v) { scr.setAttribute("data-v", v); if (v === "lock") lock(); if (v === "home") { home(); cur = ""; } }
    function open(on) {
      if (on) {
        box.hidden = false; H.classList.add("um-atlas-on"); btn.classList.add("on");
        view(sess("aperto") ? "home" : "lock");
        requestAnimationFrame(function () { box.classList.add("is-on"); });
      } else {
        box.classList.remove("is-on"); H.classList.remove("um-atlas-on"); btn.classList.remove("on");
        setTimeout(function () { if (!box.classList.contains("is-on")) box.hidden = true; }, 300);
      }
    }
    function later(fn) { open(false); setTimeout(fn, 120); }
    function appView(t, sub, body, acts) {
      view("app");
      $(".ua-at b", box).textContent = t;
      $(".ua-at small", box).textContent = sub || "";
      $(".ua-acts", box).innerHTML = (acts || []).map(function (a) { return '<button type="button" data-act="' + a[0] + '" title="' + esc(a[2]) + '">' + icon(a[1]) + "</button>"; }).join("");
      var b = $(".ua-body", box);
      $$("iframe", b).forEach(function (f) { f.hidden = true; });
      $$(".ua-page", b).forEach(function (p) { p.remove(); });
      b.classList.remove("is-wait");
      if (body) b.insertAdjacentHTML("beforeend", '<div class="ua-page">' + body + "</div>");
    }
    var FR = {
      chat: { t: "Frequenza 96", s: "la radio pirata della città · la ascoltano tutti", url: "/?hc=frequenza", acts: [["reload", "refresh", "Aggiorna"]] },
      posta: { t: "Posta", s: "i messaggi privati", url: ATLAS_MSG, acts: [["new", "plus", "Nuovo messaggio"], ["full", "arrow", "Apri la Posta intera"]] }
    };
    function frame(k) {
      var A = FR[k]; cur = k;
      appView(A.t, A.s, "", A.acts);
      var b = $(".ua-body", box), f = $('iframe[data-k="' + k + '"]', b);
      if (f) { f.hidden = false; return; }
      f = el("iframe", "", null);
      f.setAttribute("data-k", k); f.title = A.t; f.loading = "lazy";
      b.classList.add("is-wait");
      f.addEventListener("load", function () { b.classList.remove("is-wait"); });
      f.src = A.url;
      b.appendChild(f);
    }
    function act(a) {
      var f = $('.ua-body iframe[data-k="' + cur + '"]', box);
      if (a === "full") return (location.href = ATLAS_MSG);
      if (!f) return;
      $(".ua-body", box).classList.add("is-wait");
      f.src = a === "new" ? ATLAS_NEW : FR[cur].url;
    }
    function luoghi() {
      var h = CATS.map(function (g, i) {
        var li = g.ids.filter(function (k) { return SEC[k] && (SEC[k].id || (SEC[k].regno && SEC[k].regno.lore)); }).map(function (k) {
          var s = SEC[k];
          return '<li><a href="' + (s.id ? fHref(k) : fHref("tomo")) + '"' + (s.col ? ' style="--c:' + s.col + '"' : "") + '><span class="ua-pl-i" style="background-image:url(\'' + esc(s.img) + '\')"></span><span><b>' + esc(s.n) + "</b><small>" + esc(s.s) + "</small></span></a></li>";
        }).join("");
        return li ? '<p class="ua-gh"><em>' + ROMAN[i + 1] + "</em>" + esc(g.n) + '</p><ul class="ua-pl">' + li + "</ul>" : "";
      }).join("");
      appView("Mappa", "tutta Halcyon, a portata di dito", h);
    }
    function horo(k) {
      if (k) sess("segno", k);
      var s = mySign(), n = new Date(), h = oroscopo(s.k, n);
      function st(v) { var o = ""; for (var i = 1; i <= 5; i++) o += '<i class="' + (i <= v ? "on" : "") + '"></i>'; return o; }
      appView("Oroscopo", "Radio Halcyon · " + GIORNI[n.getDay()] + " " + n.getDate() + " " + MESI[n.getMonth()],
        '<div class="ua-hz">' + SEGNI.map(function (x) { return '<button type="button" data-sign="' + x[0] + '"' + (x[0] === s.k ? ' aria-pressed="true"' : "") + ' title="' + esc(x[1]) + '" style="--c:' + EL_COL[x[3]] + '">' + x[2] + "︎</button>"; }).join("") + "</div>" +
        '<div class="ua-ho" style="--c:' + EL_COL[s.el] + '"><p class="ua-ho-g">' + s.g + '︎</p><p class="ua-ho-n">' + esc(s.n) + "<small>" + esc(s.el) + "</small></p><p class=\"ua-ho-t\">" + esc(h.t) + "</p>" +
        '<dl class="ua-ho-m"><div><dt>Fortuna</dt><dd>' + st(h.luck) + "</dd></div><div><dt>Amore</dt><dd>" + st(h.love) + "</dd></div><div><dt>Potere</dt><dd>" + st(h.power) + "</dd></div></dl>" +
        '<p class="ua-ho-f"><span><b>Favorevole</b>' + esc(h.good) + "</span><span><b>Avversa</b>" + esc(h.bad) + "</span><span><b>Colore</b>" + esc(h.col) + "</span><span><b>Numero</b>" + h.num + "</span></p></div>" + '<a class="ua-more" href="/?sol=firmamento#' + s.k + '">Apri il Firmamento ' + icon("right") + "</a>");
    }
    function settings() {
      var light = H.classList.contains("um-candele");
      var links = $$(".menuwrap.um-mw > ul.left > li > ul a, .menuwrap.um-mw > ul.right > li > ul a").map(function (a) {
        var t = a.textContent.replace(/\s+/g, " ").trim(), hr = a.getAttribute("href") || "";
        if (!t || !hr || hr === "#" || /^javascript:/i.test(hr)) return "";
        return '<li><a href="' + esc(hr) + '"><span><b>' + esc(t) + "</b></span>" + icon("right") + "</a></li>";
      }).filter(Boolean);
      appView("Impostazioni", "aspetto, account e ForumFree", '<div class="ua-set"><button type="button" class="ua-tg" data-act="tema" aria-pressed="' + light + '"><span><b>Giorno</b><small>il tema chiaro</small></span><i></i></button></div>' +
        (links.length ? '<p class="ua-gh">Account e forum</p><ul class="ua-ls">' + links.join("") + "</ul>" : ""));
    }
    btn.addEventListener("click", function () { open(box.hidden); });
    d.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !box.hidden) { e.preventDefault(); open(false); }
      if (e.altKey && !e.ctrlKey && !e.metaKey && (e.code === "KeyA" || /^a$/i.test(e.key))) { e.preventDefault(); open(box.hidden); }
    });
    box.addEventListener("click", function (e) {
      var t = e.target;
      if (t.closest("[data-close]")) return open(false);
      var g = t.closest("[data-go]");
      if (g) { sess("aperto", "1"); return view(g.getAttribute("data-go")); }
      var sg = t.closest("[data-sign]");
      if (sg) return horo(sg.getAttribute("data-sign"));
      var ac = t.closest("[data-act]");
      if (ac) {
        var a = ac.getAttribute("data-act");
        if (a === "tema") { switchTheme(ac); setTimeout(function () { ac.setAttribute("aria-pressed", String(H.classList.contains("um-candele"))); }, 500); return; }
        return act(a);
      }
      var ap = t.closest("[data-app]");
      if (!ap) return;
      e.preventDefault();
      var k = ap.getAttribute("data-app"), o;
      sess("aperto", "1");
      if (FR[k]) return frame(k);
      if (LINKS[k]) return later(function () { location.href = LINKS[k]; });
      if (k === "luoghi") return luoghi();
      if (k === "oroscopo") return horo();
      if (k === "set") return settings();
      if (k === "profilo") return later(function () { location.href = who().href; });
      if (k === "cerca") return later(function () { var c = $("[data-um-open=carnet]"); if (c) c.click(); });
      if (k === "notif") { o = bar(/notific/i); return later(function () { if (o) o.click(); }); }
      if (k === "disc") { o = bar(/discussion/i); return later(function () { if (o) location.href = o.getAttribute("href"); }); }
    });
    tick();
    setInterval(tick, 20000);
    UM.atlas = { open: function () { open(true); } };
  }
  /* la Frequenza dentro il telefono: solo la tagboard */
  function sussurri() {
    if (param("hc") !== "frequenza") return false;
    H.classList.add("um-tagonly");
    var t = $("div.tag");
    if (t) d.body.appendChild(t);
    return true;
  }
  /* ======================================================================
     IL CIELO DI HALCYON: i dodici segni dell'oroscopo di Radio Halcyon, il Sole e la Luna veri,
     le fasi, i solstizi. Serve all'Osservatorio, al telefono e alla prima pagina.
     ====================================================================== */
  var LORE = (function () {
    var AZIONI = STATS.map(function (s) { return { n: s[2] }; });
    function sg(k, n, sym, el, from, to, ruler, kw, light, shadow, hc) {
      return { k: k, n: n, sym: sym, el: el, from: from, to: to, ruler: ruler, kw: kw, light: light, shadow: shadow, hc: hc };
    }
    var SIGNS = [
      sg("ariete", "Ariete", "♈", "fuoco", [3, 21], [4, 19], "Marte", "inizio, slancio, sfida", "Coraggioso, diretto, impossibile da fermare.", "Impaziente, testardo, attacca prima di ascoltare.", "La notte della Cometa era in Ariete: molti Accesi giurano che non sia un caso."),
      sg("toro", "Toro", "♉", "terra", [4, 20], [5, 20], "Venere", "radici, piacere, lealtà", "Paziente, sensuale, leale fino all'ostinazione.", "Possessivo, lento a perdonare.", "Alla Casa di Venere dicono che un Toro non dimentichi mai un torto, né un favore."),
      sg("gemelli", "Gemelli", "♊", "aria", [5, 21], [6, 20], "Mercurio", "parola, curiosità, doppiezza", "Brillante, curioso, parla con chiunque.", "Incostante, con due verità sempre pronte.", "Nessuno fa arrivare una voce al Faro più in fretta di un Gemelli."),
      sg("cancro", "Cancro", "♋", "acqua", [6, 21], [7, 22], "Luna", "casa, memoria, protezione", "Protettivo, intuitivo, fedele.", "Lunatico, rancoroso, si chiude nel guscio.", "Figli della Luna: alla Villa delle Maree li vogliono tutti."),
      sg("leone", "Leone", "♌", "fuoco", [7, 23], [8, 22], "Sole", "regalità, cuore, gloria", "Generoso, magnetico, nato per stare al centro.", "Orgoglioso, ferito da ogni indifferenza.", "Il Sole governa il Leone e la Casa del Sole governa mezza città. Lo ricordano a tutti."),
      sg("vergine", "Vergine", "♍", "terra", [8, 23], [9, 22], "Mercurio", "cura, metodo, precisione", "Precisa, attenta, instancabile.", "Critica, ansiosa, implacabile con sé.", "I migliori gadget di The Halo portano la firma di una Vergine."),
      sg("bilancia", "Bilancia", "♎", "aria", [9, 23], [10, 22], "Venere", "armonia, giustizia, bellezza", "Elegante, diplomatica, vede tutte le parti.", "Indecisa, teme il conflitto più della menzogna.", "Al Consiglio dei Sette una Bilancia firma una pace e una condanna con lo stesso sorriso."),
      sg("scorpione", "Scorpione", "♏", "acqua", [10, 23], [11, 21], "Marte e Plutone", "segreto, passione, rinascita", "Intenso, magnetico, fedele fino alla fine.", "Geloso, vendicativo.", "Gli Accesi di Plutone nati in novembre tornano sempre. Anche quando non dovrebbero."),
      sg("sagittario", "Sagittario", "♐", "fuoco", [11, 22], [12, 21], "Giove", "viaggio, verità, libertà", "Ottimista, avventuroso, sincero fino alla brutalità.", "Imprudente, promette più di quanto mantenga.", "I Sagittari partono: un volo per Tokyo, un treno per New York. Tornano con una storia."),
      sg("capricorno", "Capricorno", "♑", "terra", [12, 22], [1, 19], "Saturno", "ambizione, disciplina, vetta", "Ambizioso, costruisce per durare.", "Freddo, calcolatore.", "Un Capricorno al Consiglio dei Sette è una certezza: la domanda è quando."),
      sg("acquario", "Acquario", "♒", "aria", [1, 20], [2, 18], "Saturno e Urano", "visione, ribellione, futuro", "Visionario, indipendente.", "Distaccato, ribelle per principio.", "Metà dei Glitch della città sono Acquario. L'altra metà mente."),
      sg("pesci", "Pesci", "♓", "acqua", [2, 19], [3, 20], "Giove e Nettuno", "sogno, empatia, mistero", "Empatico, sognatore, sente quello che gli altri nascondono.", "Sfuggente, si perde nelle illusioni altrui.", "I Medium dicono che i Pesci sentano i Riflessi prima che escano dallo specchio.")
    ];
    function signOfDate(m, d) {
      for (var i = 0; i < SIGNS.length; i++) {
        var s = SIGNS[i], a = s.from[0] * 100 + s.from[1], b = s.to[0] * 100 + s.to[1], x = m * 100 + d;
        if (a <= b ? x >= a && x <= b : x >= a || x <= b) return s;
      }
      return SIGNS[9];
    }
    function signByText(s) {
      s = norm(s);
      for (var i = 0; i < SIGNS.length; i++) if (s.indexOf(SIGNS[i].k) >= 0) return SIGNS[i];
      return null;
    }
    function jd(t) { return t / 864e5 + 2440587.5; }
    function norm360(x) { x = x % 360; return x < 0 ? x + 360 : x; }
    var RAD = Math.PI / 180;
    function sunLon(t) { var n = jd(t) - 2451545.0, L = norm360(280.46 + 0.9856474 * n), g = norm360(357.528 + 0.9856003 * n) * RAD; return norm360(L + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)); }
    function moonLon(t) { var dd = jd(t) - 2451545.0, L = norm360(218.316 + 13.176396 * dd), M = norm360(134.963 + 13.064993 * dd) * RAD, D = norm360(297.85 + 12.190749 * dd) * RAD; return norm360(L + 6.289 * Math.sin(M) + 1.274 * Math.sin(2 * D - M) + 0.658 * Math.sin(2 * D)); }
    function signOfLon(l) { return SIGNS[Math.floor(norm360(l) / 30) % 12]; }
    var SYN = 29.530588853, NEW0 = Date.UTC(2000, 0, 6, 18, 14);
    function moonAge(t) { var a = ((t - NEW0) / 864e5) % SYN; return a < 0 ? a + SYN : a; }
    var PHASES = [["Luna nuova", "nuova"], ["Falce crescente", "falce"], ["Primo quarto", "quarto1"], ["Gibbosa crescente", "gibbosa"], ["Luna piena", "piena"], ["Gibbosa calante", "gibbosa2"], ["Ultimo quarto", "quarto2"], ["Falce calante", "falce2"]];
    function moonPhase(t) { var a = moonAge(t), i = Math.floor(((a / SYN) * 8 + 0.5)) % 8, illum = (1 - Math.cos((2 * Math.PI * a) / SYN)) / 2; return { age: a, i: i, n: PHASES[i][0], k: PHASES[i][1], illum: illum, waxing: a < SYN / 2 }; }
    function nextFull(t) { var a = moonAge(t), dd = SYN / 2 - a; if (dd < 0.5) dd += SYN; return new Date(t + dd * 864e5); }
    function nextNew(t) { var a = moonAge(t), dd = SYN - a; if (dd < 0.5) dd += SYN; return new Date(t + dd * 864e5); }
    var TURNS = [[3, 20, "Equinozio di primavera", "Luce e buio pari: alla Casa di Saturno si firmano i patti."], [6, 21, "Solstizio d'estate", "Il giorno più lungo: la Casa del Sole accende la Ashford Tower."], [9, 22, "Equinozio d'autunno", "Si riapre l'Istituto Sidereo, e le Case cercano nuovi satelliti."], [12, 21, "Solstizio d'inverno", "La notte più lunga: la Barriera brilla come non mai."]];
    function nextTurn(now) {
      var y = now.getFullYear(), best = null;
      for (var k = 0; k < 2; k++) TURNS.forEach(function (x) { var t = new Date(y + k, x[0] - 1, x[1], 12); if (t > now && (!best || t < best.t)) best = { t: t, n: x[2], note: x[3] }; });
      return best;
    }
    function rng(seed) { var s0 = seed >>> 0; return function () { s0 = (s0 + 0x6d2b79f5) >>> 0; var t = s0; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
    var HA = ["Le stelle si allineano a tuo favore, ma non per molto:", "Venere ti guarda con un sopracciglio alzato:", "Marte attraversa la tua casa delle rivalità:", "La Luna è dalla tua parte, il che non vuol dire che lo sia chiunque altro:", "Mercurio ti porta notizie che non hai chiesto:", "Il Sole illumina un angolo che avresti preferito lasciare in ombra:", "Saturno ti ricorda che ogni scorciatoia ha un pedaggio:", "Giove allarga le possibilità, e i guai:", "La Cometa ti passa sopra la testa:", "Il cielo è limpido, la tua testa meno:"];
    var HB = ["un {S} incrocerà la tua strada al Seraph Mall", "qualcuno della Casa di {H} ti offrirà un favore che non puoi rifiutare", "una parola detta in fretta finirà sul Faro", "un vecchio rivale ha bisogno di te, e lo odia", "il tuo potere sarà più forte del solito, e più difficile da tenere", "un segreto cerca una via d'uscita", "il tuo cercapersone suonerà nel momento peggiore", "uno specchio ti guarderà un attimo più del dovuto", "una telefonata da una cabina cambierà la tua settimana", "un Angelo ti sta seguendo, o almeno ci prova"];
    var HC = ["Non fidarti di chi sorride troppo.", "Evita Lowline dopo mezzanotte.", "Indossa qualcosa d'argento.", "Registra la tua canzone preferita dalla radio: ti servirà.", "Copri gli specchi di casa, per sicurezza.", "Rispondi a quel messaggio in segreteria. Sì, quello.", "Paga il conto al diner del Boardwalk, per una volta.", "La risposta è nella biblioteca dell'Istituto, terzo scaffale.", "Di' la verità, una volta. Vedrai le facce.", "Qualcuno sta per innamorarsi: forse non di te."];
    var COLORI2 = ["oro", "argento", "rosso Marte", "blu notte", "verde salvia", "lilla", "nero inchiostro", "rame", "azzurro neon", "rosa shocking"];
    function horoscope(sign, date) {
      var dt = date || new Date(), key = dt.getFullYear() * 10000 + (dt.getMonth() + 1) * 100 + dt.getDate(), idx = SIGNS.indexOf(sign);
      var r = rng(key * 31 + (idx + 1) * 7919);
      function pick(a) { return a[Math.floor(r() * a.length)]; }
      var other = SIGNS[(idx + 1 + Math.floor(r() * 11)) % 12], house = CASE[Math.floor(r() * 7)];
      var good = AZIONI[Math.floor(r() * AZIONI.length)], bad = AZIONI[Math.floor(r() * AZIONI.length)];
      if (bad === good) bad = AZIONI[(AZIONI.indexOf(good) + 5) % AZIONI.length];
      return { text: pick(HA) + " " + pick(HB).replace("{S}", other.n).replace("{H}", house.n) + ". " + pick(HC), good: good, bad: bad, luck: 1 + Math.floor(r() * 5), love: 1 + Math.floor(r() * 5), power: 1 + Math.floor(r() * 5), color: pick(COLORI2), num: 1 + Math.floor(r() * 22), match: other };
    }
    function sunSvg() {
      var rr = "";
      for (var i = 0; i < 12; i++) { var a = i * Math.PI / 6; rr += '<path style="--i:' + i + '" d="M' + (40 + Math.cos(a) * 17).toFixed(1) + " " + (40 + Math.sin(a) * 17).toFixed(1) + "L" + (40 + Math.cos(a) * 27).toFixed(1) + " " + (40 + Math.sin(a) * 27).toFixed(1) + '"/>'; }
      return '<svg viewBox="0 0 80 80" aria-hidden="true"><g class="nx-sun-r">' + rr + '</g><circle class="nx-sun-d" cx="40" cy="40" r="12"/><circle class="nx-sun-c" cx="40" cy="40" r="5"/></svg>';
    }
    return {
      SIGNS: SIGNS, MESI: MESI, signOfDate: signOfDate, signByText: signByText,
      sunSign: function (t) { return signOfLon(sunLon(t || Date.now())); },
      moonSign: function (t) { return signOfLon(moonLon(t || Date.now())); },
      moonPhase: moonPhase, nextFull: nextFull, nextNew: nextNew, nextTurn: nextTurn,
      horoscope: horoscope, sunSvg: sunSvg
    };
  })();
  /* ======================================================================
     L'OSSERVATORIO (/?hc=osservatorio): la pagina dell'Istituto Sidereo, impaginata come Oltre la Foschia.
     Il cielo di oggi (nel tempo di gioco), la Grande Cometa e i suoi conti alla rovescia, le Sette Case
     e il giorno che reggono, i dieci Astri degli Accesi, "in che giorno sei nato?" e la luna dei prossimi trenta giorni.
     ====================================================================== */
  var FIRM_BG = "https://images.unsplash.com/photo-1619551847939-bc263f0ab0aa?w=1900&q=60&auto=format&fit=crop";
  function moonSvg(age, cls) {
    var SYN = 29.530588853, f = (age % SYN) / SYN, r = 10, k = Math.cos(2 * Math.PI * f), rx = Math.abs(k) * r, w = f < 0.5 ? 1 : 0;
    var p = "M12 " + (12 - r) + "A" + r + " " + r + " 0 0 " + w + " 12 " + (12 + r) + "A" + rx.toFixed(2) + " " + r + " 0 0 " + (k > 0 ? 1 - w : w) + " 12 " + (12 - r) + "Z";
    return '<svg class="nx-moon' + (cls ? " " + cls : "") + '" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="' + p + '"/></svg>';
  }
  /* l'orrery: il Cuore al centro, i pianeti sulle loro orbite (anche nella testata della prima pagina) */
  function orrery(cls) {
    var orb = [["mercurio", 16, "☿"], ["venere", 22, "♀"], ["luna", 28, "☽"], ["marte", 34, "♂"], ["giove", 40, "♃"], ["saturno", 46, "♄"], ["urano", 52, "♅"], ["nettuno", 57, "♆"], ["plutone", 62, "♇"]];
    var g = "", p = "";
    orb.forEach(function (o, i) {
      var c = (ASK[o[0]] || CK[o[0]] || {}).c || "#f4f0e8";
      g += '<circle class="hc-orb-o" cx="0" cy="0" r="' + o[1] + '"/>';
      p += '<g class="hc-orb-p" style="--d:' + (28 + i * 19) + "s;--a:" + (i * 47) + 'deg"><circle cx="' + o[1] + '" cy="0" r="' + (o[0] === "giove" || o[0] === "saturno" ? 2.6 : 1.8) + '" fill="' + c + '"/>' +
        (o[0] === "saturno" ? '<ellipse cx="' + o[1] + '" cy="0" rx="4.6" ry="1.4" fill="none" stroke="' + c + '" stroke-width=".5"/>' : "") +
        '<text x="' + o[1] + '" y="-4.6" text-anchor="middle">' + o[2] + "</text></g>";
    });
    return '<svg class="hc-orb' + (cls ? " " + cls : "") + '" viewBox="-70 -70 140 140" aria-hidden="true">' +
      '<circle class="hc-orb-b" cx="0" cy="0" r="68"/>' + g +
      '<g class="hc-orb-sun"><circle cx="0" cy="0" r="7.5"/><path d="M-1.6 -7.3 0 -11.5 1.6 -7.3M7.3 -1.6 11.5 0 7.3 1.6M-1.6 7.3 0 11.5 1.6 7.3M-7.3 -1.6 -11.5 0 -7.3 1.6"/><path class="hc-orb-crack" d="M-2.5 -6 .4 -1.2 -1 1.8 2.2 6.4"/></g>' +
      p + '<g class="hc-orb-comet"><path d="M58 -54 22 -18" /><circle cx="58" cy="-54" r="2.2"/></g></svg>';
  }
  function giorniTesto(n) { return n === 0 ? "oggi" : n === 1 ? "domani" : n > 0 ? "fra " + n + " giorni" : -n === 1 ? "ieri" : n + " giorni fa"; }
  function dataGioco(g) { return g.getDate() + " " + MESI[g.getMonth()] + " " + g.getFullYear(); }
  var GSET = ["domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"];
  function firmamento() {
    if (!/^(osservatorio|cometa|cielo|firmamento)$/.test(param("hc"))) return false;
    var cont = $(".container");
    if (!cont) return false;
    H.classList.add("um-p-firm");
    var L = LORE, now = new Date(), T = now.getTime(), CO = cometaOggi(now), G = CO.g, cd = casaDelGiorno(now);
    var sun = L.sunSign(T), msn = L.moonSign(T), ph = L.moonPhase(T), full = L.nextFull(T), turn = L.nextTurn(now), hs = L.horoscope(sun, now);
    function stars5(v) { var o = ""; for (var i = 1; i <= 5; i++) o += '<i class="' + (i <= v ? "on" : "") + '"></i>'; return '<span class="nx-st5">' + o + "</span>"; }
    var page = el("div", "nx-home nx-firm", "");
    page.id = "um-firm";
    var hero = '<section class="nx-hero nx-hero-firm" data-dot="L\'Osservatorio"><span class="nx-hero-bg" style="background-image:url(\'' + FIRM_BG + '\')"></span>' +
      '<span class="hc-firm-orb">' + orrery() + "</span>" +
      '<div class="nx-hero-in"><p class="nx-hero-k">L\'Osservatorio · Istituto Sidereo · Anello d\'Argento</p><h1>Il cielo di Halcyon</h1>' +
      '<p class="nx-hero-tag"><b>' + esc(GSET[G.getDay()] + " " + dataGioco(G)) + ".</b> Oggi regna " + esc(cd.g + " " + cd.n) + ". La Grande Cometa: " + esc(CO.fase.toLowerCase()) + ".</p>" +
      '<div class="nx-hero-cta"><a class="nx-btn is-main" href="#nx-cometa" data-um-go>La Cometa</a><a class="nx-btn" href="#nx-case" data-um-go>Le Sette Case</a><a class="nx-btn" href="#nx-astri" data-um-go>Gli Astri</a></div></div></section>';

    var dash = '<section class="nx-dash" id="nx-cometa" data-dot="Il cielo di oggi"><div class="nx-dash-in">' +
      '<div><p class="nx-k">Oggi, a Halcyon</p><b class="nx-big">' + esc(GSET[G.getDay()]) + '</b><p class="nx-yr"><b>' + G.getDate() + "</b> <i>" + esc(MESI[G.getMonth()]) + " " + G.getFullYear() + '</i></p><p class="nx-p">Il giorno di <b style="color:' + cd.c + '">' + esc(cd.g + " " + cd.n) + "</b>, metallo: " + esc(cd.metal) + ". " + esc(cd.motto) + "</p></div>" +
      '<div><p class="nx-k">La Grande Cometa</p><b class="nx-big">' + esc(CO.fase) + '</b><p class="nx-p">' + esc(CO.nota) + '</p><p class="hc-lcd"><span>minima distanza</span><b>' + (CO.vicina > 0 ? CO.vicina : 0) + '</b><small>giorni</small></p><p class="hc-lcd"><span>perielio</span><b>' + (CO.perielio > 0 ? CO.perielio : 0) + "</b><small>giorni</small></p></div>" +
      '<div><p class="nx-k">Il Sole e la Luna</p><div class="nx-fire-row">' + moonSvg(ph.age, "is-big") + '<div><b class="nx-big">' + esc(ph.n) + '</b><p class="nx-p">Sole in ' + esc(sun.n) + ", Luna in " + esc(msn.n) + ". Luna piena il " + full.getDate() + " " + esc(MESI[full.getMonth()]) + ".</p></div></div></div>" +
      '<div><p class="nx-k">Dalla notte della Cometa</p><b class="nx-big">' + CO.dalla + '</b><p class="nx-p">giorni dal 25 marzo 1996, quando il Cuore si è incrinato e sono cadute le prime Schegge.</p></div>' +
      '<div><p class="nx-k">Al Millennio</p><b class="nx-big">' + CO.millennio + '</b><p class="nx-p">giorni al 1 gennaio 2000. ' + esc(turn ? turn.n + " " + giorniTesto(Math.ceil((turn.t - now) / 864e5)) + "." : "") + "</p></div>" +
      '<div class="nx-orc"><p class="nx-k">L\'oroscopo di Radio Halcyon</p><blockquote>' + esc(hs.text) + "</blockquote><small>" + esc(sun.n) + " · Fortuna " + stars5(hs.luck) + " · azione favorevole: " + esc(hs.good.n) + "</small></div>" +
      "</div></section>";

    var caseHtml = '<section class="nx-cat" id="nx-case" data-dot="Le Sette Case">' + chapterOLF("case", "Le Sette Case", "sette astri, sette giorni, sette metalli") + '<div class="nx-pcs hc-houses">' +
      CASE.map(function (c) {
        var on = c.k === cd.k;
        return '<article class="nx-pc hc-house' + (on ? " is-today" : "") + '" style="--c:' + c.c + '"><div class="hc-house-g"><span>' + c.g + "</span><small>" + esc(c.giorno) + " · " + esc(c.metal) + "</small>" + (on ? "<em>regna oggi</em>" : "") + "</div>" +
          '<div class="nx-pc-b"><h3>La Casa ' + (c.k === "sole" ? "del " : c.k === "luna" ? "della " : "di ") + esc(c.n) + "</h3><p><b>" + esc(c.art) + ".</b> " + esc(c.nota) + '</p><p class="hc-motto">«' + esc(c.motto) + "»</p></div>" +
          '<div class="nx-pc-f"><span class="nx-pc-c">Sede: <b>' + esc(c.sede) + "</b></span></div></article>";
      }).join("") + "</div></section>";

    var astri = '<section class="nx-cat" id="nx-astri" data-dot="Gli Astri">' + chapterOLF("astri", "Gli Astri degli Accesi", "dieci pianeti, dieci famiglie di poteri") + '<div class="nx-pcs hc-astri">' +
      ASTRI.map(function (a) {
        return '<article class="nx-pc hc-astro" style="--c:' + a.c + '"><div class="hc-house-g"><span>' + a.g + "</span><small>" + esc(a.n) + "</small></div>" +
          '<div class="nx-pc-b"><h3>' + esc(a.fam) + "</h3><p><b>" + esc(a.pot) + ".</b> Per esempio: " + esc(a.es) + '.</p><p class="hc-sat"><span>Satelliti</span>' + a.sat.map(esc).join(" · ") + '</p><p class="hc-sat"><span>Limite</span>' + esc(a.limite) + "</p></div></article>";
      }).join("") + "</div></section>";

    var tools = '<section class="nx-cat" id="nx-trova" data-dot="Gli strumenti">' + chapterOLF("strumenti", "Gli strumenti dell'Osservatorio", "per chi vuole sapere sotto quale astro è nato") + '<div class="nx-tools">' +
      '<article class="nx-tool"><p class="nx-k">In che giorno sei nato?</p><h3>Il tuo astro di nascita</h3><p class="nx-p">Ogni giorno della settimana ha il suo astro e la sua Casa. Scrivi una data di nascita: l\'Osservatorio ti dice chi regnava quel giorno.</p>' +
      '<div class="nx-form"><label><span>Giorno</span><input type="number" min="1" max="31" value="14" data-fi="d"></label><label><span>Mese</span><select data-fi="m">' +
      MESI.map(function (m, i) { return '<option value="' + (i + 1) + '"' + (i === 1 ? " selected" : "") + ">" + esc(m) + "</option>"; }).join("") + '</select></label><label><span>Anno</span><input type="number" min="1900" max="1999" value="1976" data-fi="y"></label></div><div class="nx-tool-r" data-fi="out"></div></article>' +
      '<article class="nx-tool"><p class="nx-k">La Cometa, giorno per giorno</p><h3>Le date da segnare</h3><ul class="hc-dates">' +
      [["9 marzo 1997", "L'eclissi totale di Sole: dall'altra parte del mondo la Cometa si vede in pieno giorno", COMETA.eclissi], ["22 marzo 1997", "La Grande Cometa alla minima distanza dalla Terra", COMETA.vicina], ["25 marzo 1997", "Un anno dalla notte della Cometa", [1997, 3, 25]], ["1 aprile 1997", "La Cometa al perielio: il punto più vicino al Sole", COMETA.perielio], ["1 gennaio 2000", "Il Millennio. Qualcuno dice che i computer si fermeranno", COMETA.millennio], ["5 maggio 2000", "I pianeti allineati. Alla Casa di Saturno non ne parlano", COMETA.allineamento]].map(function (x) {
        var n = giorniA(G, x[2]);
        return "<li" + (n < 0 ? ' class="is-past"' : "") + "><b>" + esc(x[0]) + "</b><span>" + esc(x[1]) + "</span><em>" + esc(giorniTesto(n)) + "</em></li>";
      }).join("") + "</ul></article></div></section>";

    var moons = "";
    for (var i = 0; i < 30; i++) {
      var t = T + i * 864e5, p = L.moonPhase(t), dt = oggiGioco(new Date(t));
      moons += '<li class="' + (p.k === "piena" ? "is-full" : p.k === "nuova" ? "is-new" : "") + (i === 0 ? " is-today" : "") + '" title="' + esc(p.n) + '">' + moonSvg(p.age) + "<b>" + dt.getDate() + "</b><small>" + esc(["dom", "lun", "mar", "mer", "gio", "ven", "sab"][dt.getDay()]) + "</small></li>";
    }
    var luna2 = '<section class="nx-cat" data-dot="La luna">' + chapterOLF("luna", "La luna dei prossimi trenta giorni", "per i Medium, gli Hunter e gli Accesi della Luna") + '<ol class="nx-moons">' + moons + "</ol></section>";

    page.innerHTML = hero + dash + '<div class="nx-col">' + caseHtml + astri + tools + luna2 + "</div>";
    cont.insertBefore(page, cont.firstChild);
    page.addEventListener("click", function (e) {
      var a = e.target.closest("[data-um-go]");
      if (a) { var tg = d.getElementById(a.getAttribute("href").slice(1)); if (tg) { e.preventDefault(); scrollTo({ top: tg.getBoundingClientRect().top + scrollY - 60, behavior: "smooth" }); } }
    });
    var dI = $('[data-fi="d"]', page), mI = $('[data-fi="m"]', page), yI = $('[data-fi="y"]', page), out = $('[data-fi="out"]', page);
    function find() {
      var y = Math.max(1900, Math.min(2000, +yI.value || 1976)), m = +mI.value, dd = Math.max(1, Math.min(31, +dI.value || 1));
      var dt = new Date(y, m - 1, dd, 12), c = CASE[dt.getDay()], s = L.signOfDate(m, dd), a = ASK[c.k] || null;
      out.style.setProperty("--c", c.c);
      out.innerHTML = '<span class="nx-tool-g">' + c.g + "</span><div><b>" + esc(GSET[dt.getDay()]) + "</b><small>il giorno di " + esc(c.n) + " · " + esc(c.metal) + " · " + esc(s.n) + "</small>" +
        "<p>Sei nato sotto la Casa " + (c.k === "sole" ? "del " : c.k === "luna" ? "della " : "di ") + esc(c.n) + ": " + esc(c.art) + "." + (a ? " Se una Scheggia ti trovasse, forse ti darebbe la " + esc(a.fam.toLowerCase()) + "." : "") + "</p>" +
        '<a href="' + fHref("case") + '">The Heights ' + icon("arrow") + "</a></div>";
    }
    [dI, mI, yI].forEach(function (x) { x.addEventListener("input", find); x.addEventListener("change", find); });
    find();
    rightDots(page);
    fitTitles(page);
    return true;
  }
  /* ======================================================================
     LA PRIMA PAGINA: la testata con l'orrery, la striscia di oggi (Casa che regna, Cometa, Faro, giocate),
     la mappa della citta', i tre Anelli a mosaico, chi muove la citta', l'Archivio e le Sette Case
     ====================================================================== */
  function boardData() {
    var F = {};
    $$("ul.board li[id^=f]").forEach(function (li) {
      var id = li.id.slice(1), a = $(".bb h3 a", li), z = $(".zz", li);
      var o = {
        id: id, n: a ? a.textContent.trim() : "", href: "/?f=" + id,
        desc: (($(".bb .desc", li) || {}).textContent || "").trim(),
        topics: num(($(".topics em", li) || {}).textContent), replies: num(($(".replies em", li) || {}).textContent),
        fresh: /(^|\s)on(\s|$)/.test(li.className), last: null
      };
      if (z) {
        var w = $(".where a", z), who = $(".who a", z);
        if (w) o.last = { when: (($(".when", z) || {}).textContent || "").trim(), t: w.textContent.trim(), href: w.getAttribute("href"), who: who ? who.textContent.trim() : "", whoHref: who ? who.getAttribute("href") : "" };
      }
      F[id] = o;
      /* le sottosezioni (lo Schedario): ForumFree le elenca dentro la sezione madre */
      $$("dl.subs dd[id^=f]", li).forEach(function (dd) {
        var sa = $("a", dd), sid = dd.id.slice(1);
        if (!F[sid]) F[sid] = { id: sid, n: sa ? sa.textContent.trim() : "", href: "/?f=" + sid, desc: "", topics: 0, replies: 0, fresh: /(^|\s)on(\s|$)/.test(dd.className), last: null, parent: id };
      });
    });
    return F;
  }
  function statsData() {
    var o = { nums: [], online: [], legend: [] }, b = $("ul.stats li.bottom"), t = $("ul.stats li.top");
    if (b) {
      $$(".zz span", b).forEach(function (s) {
        var B = s.querySelector(":scope > b"), L = s.querySelector(":scope > span");
        if (B && L) o.nums.push([L.textContent.trim().replace(/:$/, ""), B.textContent.trim()]);
      });
      var lr = $(".lastreg dd a, .lastreg a", b);
      if (lr) o.last = { n: lr.textContent.trim(), href: lr.getAttribute("href") };
    }
    if (t) {
      o.online = $$("ol.users li a", t).map(function (a) { return { n: a.textContent.trim(), href: a.getAttribute("href") }; });
      $$("#online_legends > span", t).forEach(function (s) { var B = $("b", s); if (B) o.legend.push([B.textContent.trim(), s.textContent.replace(B.textContent, "").replace(/[,.]/g, "").trim()]); });
    }
    return o;
  }
  function parseWhen(s) {
    s = String(s || "");
    var now = new Date(), hm = s.match(/(\d{1,2}):(\d{2})/) || [], m, x;
    if (/oggi/i.test(s)) { x = new Date(now); x.setHours(+hm[1] || 0, +hm[2] || 0, 0, 0); return x; }
    if (/ieri/i.test(s)) { x = new Date(now); x.setDate(x.getDate() - 1); x.setHours(+hm[1] || 0, +hm[2] || 0, 0, 0); return x; }
    if ((m = s.match(/(\d{1,2})\/(\d{1,2})\/(\d{2,4})/))) { var y = +m[3]; if (y < 100) y += 2000; return new Date(y, +m[2] - 1, +m[1], +hm[1] || 0, +hm[2] || 0); }
    return new Date(0);
  }
  function short(s) { return String(s || "").replace(/,?\s*\d{1,2}:\d{2}$/, "").replace(/\/20(\d\d)/, "/$1"); }
  /* i testi della prima pagina li scrive lo staff nel riquadro homepage (#um-cfg) */
  function homeCfg() {
    var c = $("#um-cfg"), o = { intro: "", news: [], voci: [], evento: null, flash: [], png: {} };
    if (!c) return o;
    var i = $("[data-intro]", c);
    if (i) o.intro = i.innerHTML;
    $$("[data-news]", c).forEach(function (n) { o.news.push({ date: n.getAttribute("data-date") || "", title: n.getAttribute("data-title") || "", href: n.getAttribute("data-href") || "", text: n.textContent.trim() }); });
    $$("[data-voce]", c).forEach(function (n) { o.voci.push({ da: n.getAttribute("data-da") || "", html: n.innerHTML }); });
    $$("[data-flash]", c).forEach(function (n) { var t = n.textContent.trim(); if (t) o.flash.push(t); });
    $$("[data-png]", c).forEach(function (n) { o.png[norm(n.getAttribute("data-png"))] = { v: +n.getAttribute("data-v") || 0, m: +n.getAttribute("data-m") || 8, t: n.getAttribute("data-t") || "" }; });
    var b = $("[data-evento]", c);
    if (b) {
      var parts = b.getAttribute("data-evento").split("|"), dt = new Date(parts[0]);
      if (!isNaN(dt)) o.evento = { d: dt, n: parts[1] || "L'evento", href: parts[2] || "" };
    }
    return o;
  }


  /* ---------- pezzi riutilizzati ---------- */
  function clockSVG(v, max, cls) {
    max = max || 12; v = Math.max(0, Math.min(max, v || 0));
    var s = '<svg class="um-clock' + (cls ? " " + cls : "") + '" viewBox="0 0 40 40" aria-hidden="true">', r = 17;
    for (var i = 0; i < max; i++) {
      var a0 = (i / max) * 2 * Math.PI - Math.PI / 2 + 0.05, a1 = ((i + 1) / max) * 2 * Math.PI - Math.PI / 2 - 0.05;
      s += '<path class="' + (i < v ? "on" : "") + '" d="M' + (20 + r * Math.cos(a0)).toFixed(2) + " " + (20 + r * Math.sin(a0)).toFixed(2) + " A" + r + " " + r + " 0 0 1 " + (20 + r * Math.cos(a1)).toFixed(2) + " " + (20 + r * Math.sin(a1)).toFixed(2) + '"/>';
    }
    return s + "</svg>";
  }

  function lastFoot(o) {
    if (!o || !o.last) return '<span class="um-cd-0">Nessun messaggio, per ora.</span>';
    return '<a class="um-cd-lt" href="' + esc(o.last.href) + '">' + esc(o.last.t) + "</a><span>" + (o.last.who ? esc(o.last.who) + " · " : "") + esc(short(o.last.when)) + "</span>";
  }
;
  /* un muro di icone dentro un'immagine */
  function wall(imgs, n) {
    var a = (imgs || []).slice(0, 1);  /* una sola immagine per sezione */
    return '<span class="um-iw um-iw-' + a.length + '" aria-hidden="true">' + a.map(function (u, i) { return '<i style="--i:' + i + ";background-image:url('" + esc(u) + "')\"></i>"; }).join("") + "</span>";
  }

  /* ---------- come in Oltre la Foschia: testata, striscia, capitoli, mosaici, conti in fondo ---------- */
  var HERO_BG = "https://images.unsplash.com/photo-1649267883103-f6ad38563bea?w=2000&q=60&auto=format&fit=crop";
  /* lo skyline di Halcyon, disegnato: palazzi con le finestre accese, la Guglia Art Deco con il Cuore in cima,
     la sopraelevata con il treno della notte. Un solo SVG, finestre a motivo (leggero) */
  function skyline() {
    var r = seeded("halcyon-1996"), b = "", w = "", x = -10, W = 1600, Hh = 360;
    while (x < W) {
      var bw = 30 + Math.floor(r() * 72), bh = 60 + Math.floor(r() * 150), mid = x + bw / 2;
      if (Math.abs(mid - 1080) < 260) bh += 50;
      if (Math.abs(mid - 1080) < 70) { x += bw; continue; }
      var y = Hh - bh;
      b += '<rect x="' + x + '" y="' + y + '" width="' + bw + '" height="' + bh + '"/>';
      if (r() < 0.32) b += '<rect x="' + (x + Math.round(bw * 0.25)) + '" y="' + (y - 12) + '" width="' + Math.round(bw * 0.5) + '" height="12"/>';
      if (r() < 0.16) b += '<rect x="' + (x + Math.round(bw / 2) - 1) + '" y="' + (y - 34) + '" width="2" height="34"/>';
      w += '<rect x="' + (x + 4) + '" y="' + (y + 8) + '" width="' + (bw - 8) + '" height="' + (bh - 8) + '" fill="url(#hc-win' + "abc".charAt(Math.floor(r() * 3)) + ')"/>';
      x += bw + (r() < 0.3 ? 3 : 0);
    }
    var g = '<path class="hc-sk-g" d="M1040 360V120h80v240ZM1048 120V88h64v32ZM1058 88V62h44v26ZM1066 62V40h28v22ZM1074 40V22h12v18Z"/>' +
      '<path class="hc-sk-gw" d="M1050 130h60M1050 150h60M1050 170h60M1050 190h60M1050 210h60M1050 230h60M1050 250h60M1050 270h60M1050 290h60M1050 310h60"/>' +
      '<path class="hc-sk-gl" d="M1080 22V-6"/><circle class="hc-sk-halo" cx="1080" cy="30" r="22"/><circle class="hc-sk-core" cx="1080" cy="30" r="6"/><path class="hc-sk-crack" d="M1078 25l3 4-2 2 3 4"/>';
    var rail = '<path class="hc-sk-rail" d="M0 318H1600"/><path class="hc-sk-rail" d="M0 322H1600" stroke-dasharray="2 14"/><g class="hc-sk-train"><rect x="-140" y="306" width="120" height="11" rx="2"/><path d="M-134 310h12M-118 310h12M-102 310h12M-86 310h12M-70 310h12M-54 310h12"/></g>';
    return '<svg class="hc-sky" viewBox="0 0 1600 360" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs>' +
      '<pattern id="hc-wina" width="30" height="22" patternUnits="userSpaceOnUse"><rect x="2" y="3" width="4" height="6" fill="#ffd79a" opacity=".55"/><rect x="18" y="13" width="4" height="6" fill="#ffd79a" opacity=".35"/></pattern>' +
      '<pattern id="hc-winb" width="26" height="30" patternUnits="userSpaceOnUse"><rect x="12" y="4" width="4" height="6" fill="#9fe6ff" opacity=".4"/><rect x="3" y="19" width="4" height="6" fill="#ffe2b0" opacity=".5"/></pattern>' +
      '<pattern id="hc-winc" width="40" height="26" patternUnits="userSpaceOnUse"><rect x="6" y="5" width="4" height="6" fill="#ff8f9c" opacity=".45"/><rect x="26" y="15" width="4" height="6" fill="#ffd79a" opacity=".3"/></pattern>' +
      '</defs><g class="hc-sk-b">' + b + "</g><g>" + w + "</g>" + g + rail + "</svg>";
  }
  /* il segno di ogni capitolo: un astro */
  var CH_SIGN = { soglia: "☉", schedario: "☽", mappa: "⊙", oro: "♃", argento: "☿", ferro: "♂", fuori: "♆", offgame: "♀", minacce: "♄", case: "♄", astri: "✦", strumenti: "♅", luna: "☽", faro: "☿" };
  /* la forma del mosaico, capitolo per capitolo (griglia di 12 colonne, righe da 212px) */
  var MOSAIC = { oro: ["f6", "h6", "h6"], argento: ["f6", "s3", "s3", "s3", "s3"], ferro: ["f6", "h6", "h6"], fuori: ["f6", "f6"] };
  var ORACOLI = [
    "Chi vola sopra la Guglia di notte non ha paura di cadere. Ha paura di essere visto.",
    "Quando lo specchio del bagno si appanna da solo, non scriverci il tuo nome.",
    "Le Case danno feste agli Accesi. Chi entra come ospite esce come satellite.",
    "La Cometa torna a marzo. Il Cuore la sta aspettando.",
    "Al Seraph Mall c'è un piano che l'ascensore non segna. Non premere due volte.",
    "Il Faro sa sempre tutto un giorno prima. Chi glielo dice?",
    "Nell'Anello di Ferro la luce costa cara. Il buio, di più.",
    "Fuori dalla Barriera il potere si spegne come una radio in galleria.",
    "La Corona di Piombo non ha volto. Ne ha cento.",
    "Un Acceso registrato dorme tranquillo. Una Maschera dorme sui tetti.",
    "Vespera Corp regala modem. Nessuno regala niente.",
    "Il telegiornale della notte ha un conduttore che non sbatte mai le palpebre.",
    "Chi è nato di sabato sente le Porte di Old Town respirare.",
    "Nel 2000 i computer si fermeranno, dicono. Qualcuno spera che si fermi anche altro."
  ];
  function chapterOLF(k, t, sub) {
    return '<header class="nx-ch"><span class="nx-cl" aria-hidden="true">' + (CH_SIGN[k] || "✦") + '</span><div class="nx-ct"><h2>' + esc(t) + "</h2>" + (sub ? "<em>" + esc(sub) + "</em>" : "") + "</div>" +
      '<span class="nx-cord" aria-hidden="true"><span class="nx-cord-l"></span><i class="nx-bd b0"></i><i class="nx-bd b1"></i><i class="nx-bd b2"></i><i class="nx-bd b3"></i><i class="nx-bd b4"></i><i class="nx-bd b0"></i><i class="nx-bd b1"></i></span></header>';
  }
  function img1(imgs) { return (imgs && imgs[0]) || ""; }
  function shortDate(s) {
    var mi = String(s || "").toLowerCase().match(/(\d{1,2})\s+([a-zà]{3,})/);
    if (mi) { var k = MESI.map(function (x) { return x.slice(0, 3); }).indexOf(mi[2].slice(0, 3)); if (k >= 0) return ("0" + mi[1]).slice(-2) + "." + ("0" + (k + 1)).slice(-2); }
    var m = String(s || "").match(/(\d{1,2})\/(\d{1,2})/); if (m) return ("0" + m[1]).slice(-2) + "." + ("0" + m[2]).slice(-2); if (/oggi/i.test(s)) { var t = new Date(); return ("0" + t.getDate()).slice(-2) + "." + ("0" + (t.getMonth() + 1)).slice(-2); } return short(s); }
  /* le ultime giocate vere: dalle API di ForumFree (forum aperto), altrimenti dall'indice */
  function latestGames(F) {
    var key = "um:latest-g2";
    try { var hit = JSON.parse(sessionStorage.getItem(key) || "null"); if (hit && hit.t > Date.now() - 18e4) return Promise.resolve(hit); } catch (e) {}
    var ids = REGNI.map(function (r) { return SEC[r.k] && SEC[r.k].id; }).filter(Boolean);
    return Promise.all(ids.map(function (f) {
      return fetch("/api.php?f=" + f, { credentials: "same-origin" }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
        return (j.threads || []).map(function (x) { var inf = x.info || {}, l = inf.last || inf.start || {}; return { href: "/?t=" + x.id, t: String(x.title || "").replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"'), who: l.name || "", when: l.date || "", f: f, d: Date.parse(l.date || 0) || 0 }; });
      }).catch(function () { return null; });
    })).then(function (ls) {
      var ok = ls.some(function (x) { return x; }), all = [];
      if (ok) ls.forEach(function (x) { if (x) all = all.concat(x); });
      else Object.keys(F).forEach(function (id) { var o = F[id]; if (o.last && isGame(id)) all.push({ href: o.last.href, t: o.last.t, who: o.last.who, when: o.last.when, f: id, d: +parseWhen(o.last.when) }); });
      all.sort(function (a, b) { return b.d - a.d; });
      var wk = Date.now() - 7 * 864e5, act = all.filter(function (x) { return x.d > wk; }).length;
      /* finche' non si gioca, la colonna mostra le ultime voci del forum: non resta mai vuota */
      var kind = "g";
      if (!all.length) {
        kind = "f";
        Object.keys(F).forEach(function (id) { var o = F[id]; if (o.last) all.push({ href: o.last.href, t: o.last.t, who: o.last.who, when: o.last.when, f: id, d: +parseWhen(o.last.when) }); });
        all.sort(function (a, b) { return b.d - a.d; });
      }
      var res = { t: Date.now(), l: all.slice(0, 6), a: act, k: kind };
      try { sessionStorage.setItem(key, JSON.stringify(res)); } catch (e) {}
      return res;
    });
  }
  /* ---------- la mappa di Halcyon: il Cuore al centro, i tre Anelli, la baia, la Barriera.
     Ogni segnaposto e' una sezione; al passaggio la scheda del luogo con l'ultima giocata ---------- */
  function polar(ang, r) { var a = (ang - 90) * Math.PI / 180; return [50 + Math.cos(a) * r * 0.5, 50 + Math.sin(a) * r * 0.5]; }
  function cityMap(F, now) {
    var night = isNight(now), pins = "", rings = "";
    [[78, "ferro"], [56, "argento"], [32, "oro"]].forEach(function (x) {
      var A = AK2[x[1]];
      rings += '<circle class="hc-map-ring is-' + x[1] + '" cx="50" cy="50" r="' + (x[0] / 2) + '" style="--c:' + A.c + '"/>';
    });
    /* le strade: raggi dal Cuore e un viale per anello */
    var roads = "";
    for (var i = 0; i < 12; i++) { var p1 = polar(i * 30 + 15, 14), p2 = polar(i * 30 + 15, 88); roads += "M" + p1[0].toFixed(1) + " " + p1[1].toFixed(1) + "L" + p2[0].toFixed(1) + " " + p2[1].toFixed(1); }
    REGNI.forEach(function (r) {
      if (r.nomap) return;
      var s = SEC[r.k], o = s && s.id ? F[s.id] : null, p = polar(r.ang, r.r), A = AK2[r.an];
      pins += '<a class="hc-pin' + (r.k === "guglia" ? " is-core" : p[0] < 49 ? " is-l" : "") + (r.an ? "" : " is-out") + (o && o.fresh ? " is-new" : "") + '" href="' + (s && s.id ? fHref(r.k) : "#") + '" data-k="' + r.k + '" style="left:' + p[0].toFixed(2) + "%;top:" + p[1].toFixed(2) + "%;--c:" + r.col + '">' +
        "<i></i><span>" + esc(r.n) + "</span></a>";
    });
    var bay = "M30 92 Q36 76 50 74 Q64 76 70 92 Q60 100 50 100 Q40 100 30 92Z";
    return '<section class="nx-cat hc-mapw" id="hc-mappa" data-dot="La mappa">' + chapterOLF("mappa", "La mappa di Halcyon", "tre Anelli intorno al Cuore, e la Barriera") +
      '<div class="hc-map' + (night ? " is-night" : "") + '"><div class="hc-map-svg"><svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
      '<defs><radialGradient id="hc-core-g"><stop offset="0" stop-color="#fff6d8"/><stop offset=".25" stop-color="#f2c46b" stop-opacity=".9"/><stop offset="1" stop-color="#f2c46b" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="hc-city-g"><stop offset="0" stop-color="#f2c46b" stop-opacity=".22"/><stop offset=".45" stop-color="#c9d3e6" stop-opacity=".07"/><stop offset="1" stop-color="#ff6a4d" stop-opacity=".03"/></radialGradient></defs>' +
      '<circle cx="50" cy="50" r="46" class="hc-map-bar"/><circle cx="50" cy="50" r="44" fill="url(#hc-city-g)"/>' +
      '<path class="hc-map-bay" d="' + bay + '"/>' +
      '<path class="hc-map-road" d="' + roads + '"/>' + rings +
      '<circle cx="50" cy="50" r="9" fill="url(#hc-core-g)" class="hc-map-glow"/><path class="hc-map-crack" d="M48.6 46.2 50.4 49.4 49.2 51 51.4 54"/>' +
      '<text class="hc-map-lbl" x="50" y="31.8" text-anchor="middle">ORO</text><text class="hc-map-lbl" x="50" y="20.6" text-anchor="middle">ARGENTO</text><text class="hc-map-lbl" x="50" y="8.6" text-anchor="middle">FERRO</text>' +
      '<text class="hc-map-lbl is-sea" x="50" y="95" text-anchor="middle">LA BAIA</text>' +
      "</svg>" + pins + '<span class="hc-map-barl">la Barriera</span></div>' +
      '<aside class="hc-map-card" data-hc="mapcard"><p class="nx-k">Tocca un luogo</p><h3>Halcyon, ' + esc(night ? "di notte" : "di giorno") + '</h3><p class="nx-p">Più ti allontani dal Cuore, più la luce è fioca. Passa sui segnaposto per leggere i luoghi; i puntini che pulsano hanno giocate nuove.</p>' +
      '<ul class="hc-map-leg">' + ANELLI.map(function (A) { return '<li style="--c:' + A.c + '"><b>' + esc(A.n) + "</b><span>" + esc(A.t) + "</span></li>"; }).join("") + "</ul></aside></div></section>";
  }
  function mapBind(home, F, now) {
    var card = $('[data-hc="mapcard"]', home), night = isNight(now);
    if (!card) return;
    var keep = card.innerHTML;
    function show(k) {
      var r = RK[k], s = SEC[k], o = s && s.id ? F[s.id] : null, A = AK2[r.an];
      card.style.setProperty("--c", r.col);
      card.innerHTML = '<p class="nx-k">' + esc(A ? A.n : "Fuori dalla Barriera") + '</p><h3>' + esc(r.n) + '</h3><p class="hc-map-face"><i>' + (night ? "Di notte" : "Di giorno") + "</i>" + esc(night ? r.notte : r.giorno) + "</p>" +
        '<p class="nx-p">' + esc(r.terra) + "</p><dl><div><dt>Chi comanda</dt><dd>" + esc(r.chi) + "</dd></div><div><dt>Oggi</dt><dd>" + esc(r.oggi) + "</dd></div></dl>" +
        '<p class="hc-map-last">' + (o && o.last ? '<a href="' + esc(o.last.href) + '"><b>' + esc(o.last.t) + "</b> " + esc(o.last.who || "") + " · " + esc(shortDate(o.last.when)) + "</a>" : "Nessuna giocata, per ora.") + "</p>" +
        (s && s.id ? '<a class="nx-btn is-main" href="' + fHref(k) + '">Entra ' + icon("arrow") + "</a>" : "");
    }
    $$(".hc-pin", home).forEach(function (p) {
      p.addEventListener("mouseenter", function () { show(p.getAttribute("data-k")); });
      p.addEventListener("focus", function () { show(p.getAttribute("data-k")); });
    });
    var mw = $(".hc-map", home);
    if (mw) mw.addEventListener("mouseleave", function () { card.innerHTML = keep; card.style.removeProperty("--c"); });
  }
  /* ---------- chi muove la citta': le minacce, con il loro orologio (lo staff le aggiorna nel riquadro homepage:
     <i data-png="Il Principe Aurelio" data-v="3" data-m="8" data-t="che cosa sta facendo"></i>) ---------- */
  function threats(C) {
    var list = PNG.map(function (p) { var o = C.png[norm(p.n)] || {}; return { n: p.n, f: p.f, c: p.c, t: o.t || p.t, v: o.v != null ? o.v : 0, m: o.m || 8 }; });
    return '<section class="nx-cat hc-thr" id="hc-minacce" data-dot="Chi muove la città">' + chapterOLF("minacce", "Chi muove la città", "non si giocano, ma giocano lo stesso: i loro orologi avanzano") +
      '<div class="hc-thr-g">' + list.map(function (p) {
        return '<article class="hc-thr-c" style="--c:' + p.c + '">' + clockSVG(p.v, p.m, "hc-thr-clock") + '<div><p class="nx-k">' + esc(p.f) + "</p><h3>" + esc(p.n) + "</h3><p>" + esc(p.t) + '</p><small>' + p.v + "/" + p.m + (p.v >= p.m ? " · è successo" : p.v >= p.m - 2 ? " · manca poco" : "") + "</small></div></article>";
      }).join("") + "</div></section>";
  }
  /* ---------- il Faro: le prime pagine, dalla sezione del quotidiano (titolo e descrizione delle discussioni) ---------- */
  function faroNews() {
    if (!S.faro) return Promise.resolve([]);
    var hit = store.get("faro2", 3e5);
    if (hit) return Promise.resolve(hit);
    return getDoc("/?f=" + S.faro).then(function (doc) {
      var l = topicRows(doc).map(function (x) { return { tid: x.tid, t: x.title, s: x.desc }; }).sort(function (a, b) { return +b.tid - +a.tid; }).slice(0, 8);
      store.set("faro2", l);
      return l;
    }).catch(function () { return []; });
  }
  /* l'ultim'ora del Faro: una striscia ferma, solo in prima pagina, sotto la testata.
     Una notizia alla volta; le frecce sfogliano le altre (niente testo che scorre) */
  function ticker() {
    var home = $("#um-home");
    if (!home || $(".hc-tick", home)) return;
    var C = homeCfg(), base = C.flash.length ? C.flash : ["La Grande Cometa torna a marzo: l'Osservatorio apre la terrazza", "Il Registro di ANGEL supera i trecento Accesi. Le Maschere non ci sono", "Vespera Corp regala un modem a chi si abbona entro Natale", "Specchi incrinati a Old Town: le streghe consigliano di coprirli", "Lowline: stanotte si combatte"];
    var bar = el("div", "hc-tick", '<a class="hc-tick-k" href="' + (S.faro ? fHref("faro") : "/") + '">' + icon("news") + "<b>Il Faro</b><small>ultim&rsquo;ora</small></a>" +
      '<div class="hc-tick-w"><div class="hc-tick-in" aria-live="polite"></div></div>' +
      '<span class="hc-tick-n"><button type="button" data-d="-1" title="Notizia precedente">&lsaquo;</button><em></em><button type="button" data-d="1" title="Notizia successiva">&rsaquo;</button></span>' +
      '<span class="hc-tick-d">' + esc(dataGioco(oggiGioco()).replace(/^(\d+) (\w{3})\w* /, "$1 $2 ")) + "</span>");
    var hero = $(".nx-hero", home);
    if (hero && hero.nextSibling) home.insertBefore(bar, hero.nextSibling); else home.insertBefore(bar, home.firstChild);
    var list = base.slice(), i = 0, inn = $(".hc-tick-in", bar), cnt = $(".hc-tick-n em", bar);
    function show() {
      var x = list[i];
      inn.innerHTML = x && x.tid ? '<a href="/?t=' + x.tid + '">' + esc(x.t) + "</a>" : "<span>" + esc(x || "") + "</span>";
      cnt.textContent = (i + 1) + "/" + list.length;
    }
    bar.addEventListener("click", function (e) {
      var b = e.target.closest("[data-d]");
      if (!b) return;
      i = (i + +b.getAttribute("data-d") + list.length) % list.length;
      show();
    });
    show();
    faroNews().then(function (l) { if (l.length) { list = l.concat(base); i = 0; show(); } });
  }

  function homePage() {
    if (!/(^|\s)board(\s|$)/.test(d.body.id + " " + d.body.className) && !$("ul.board")) return;
    if (location.search && !/^\?(?:$|act=idx|anteprima=[01]$)/.test(location.search)) return;
    var F = boardData(), ST = statsData(), C = homeCfg(), now = new Date(), CO = cometaOggi(now), G = CO.g, cd = casaDelGiorno(now);
    H.classList.add("um-p-home");
    function has(k) { return SEC[k] && SEC[k].id && F[SEC[k].id]; }
    function fOf(k) { var s = SEC[k]; return (s && s.id && F[s.id]) || { id: "", href: fHref("tomo"), topics: 0, replies: 0, last: null, fresh: false, desc: "" }; }
    var home = el("div", "nx-home", "");
    home.id = "um-home";

    /* ---------- la testata: la citta' di notte, l'orrery dietro, l'Angelo della Guglia a destra ---------- */
    var hero = '<section class="nx-hero hc-hero" id="um-s0" data-dot="Halcyon"><span class="nx-hero-bg" style="background-image:url(\'' + HERO_BG + '\')"></span>' +
      '<span class="hc-hero-orb">' + orrery("is-hero") + '</span><span class="hc-hero-bar" aria-hidden="true"></span>' + skyline() +
      '<div class="nx-hero-in"><p class="nx-hero-k">' + esc(GSET[G.getDay()] + " " + dataGioco(G)) + " · costa est · la città accesa · GDR play by forum</p><h1>Halcyon</h1>" +
      '<p class="nx-hero-tag"><b>' + G.getFullYear() + ".</b> Una metropoli sull'Atlantico, due ore a nord di New York, costruita intorno a una stella caduta. Da marzo la stella è incrinata, la città è chiusa in una Barriera di luce e la gente ha cominciato a volare.</p>" +
      '<div class="nx-hero-cta"><a class="nx-btn is-main" href="' + fHref("attesa") + '">Scrivi il fascicolo</a><a class="nx-btn" href="' + fHref("tomo") + '" data-um-book="">Il Codice</a><a class="nx-btn is-ghost" href="/?hc=osservatorio">L\'Osservatorio &rarr;</a></div></div>' +
      '<a class="nx-scroll" href="#um-s1" data-um-go>Scorri<i></i></a></section>';

    /* ---------- la striscia ---------- */
    var online = ST.online.length, doy = Math.floor((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - Date.UTC(now.getFullYear(), 0, 0)) / 864e5), oi = doy % ORACOLI.length;
    var news = C.news.slice(0, 2);
    var dash = '<section class="nx-dash hc-dash" data-dot="Halcyon oggi"><div class="nx-dash-in">' +
      '<div class="hc-day" style="--c:' + cd.c + '"><p class="nx-k">Halcyon, oggi</p><b class="nx-big">' + esc(GSET[G.getDay()]) + '</b><p class="nx-yr"><b>' + G.getDate() + "</b> <i>" + esc(MESI[G.getMonth()]) + " " + G.getFullYear() + '</i></p><p class="nx-p">Regna <b>' + esc(cd.g + " " + cd.n) + "</b>: " + esc(cd.art) + ".</p></div>" +
      '<div class="hc-com"><p class="nx-k">La Grande Cometa</p><b class="nx-big">' + esc(CO.fase) + '</b><p class="hc-lcd"><span>alla minima distanza</span><b>' + ("00" + Math.max(0, CO.vicina)).slice(-3) + '</b><small>giorni</small></p><p class="nx-p">' + esc(CO.nota) + "</p></div>" +
      '<div class="nx-news"><p class="nx-k">Il Faro</p><div data-hc="faro">' + (news.length ? news.map(function (n) { return '<a class="nx-nw" href="' + esc(n.href || fHref("faro")) + '"><time>' + esc(shortDate(n.date)) + "</time><b>" + esc(n.title) + "</b><span>" + esc(n.text) + "</span></a>"; }).join("") : '<p class="nx-empty">La rotativa è ferma. Per ora.</p>') + "</div></div>" +
      '<div class="nx-latest"><p class="nx-k">Ultime giocate</p><div class="nx-lts" data-nx="latest"><p class="nx-empty">Un attimo…</p></div></div>' +
      '<div class="nx-now"><p class="nx-k">In città adesso</p><p class="nx-nb"><b data-nx="fae">…</b><span>fascicoli<br>approvati</span></p><p class="nx-nb"><b data-nx="case">…</b><span>Accesi<br>registrati</span></p>' +
        '<p class="nx-on"><i class="um-live"></i>' + (online ? ST.online.slice(0, 5).map(function (u) { return '<a href="' + esc(u.href) + '">' + esc(u.n) + "</a>"; }).join(", ") : "nessuno, per ora") + "</p></div>" +
      '<div class="nx-orc"><p class="nx-k">Radio Halcyon, 96.6 FM</p><blockquote>' + esc(ORACOLI[oi]) + "</blockquote><small>La voce della notte n. " + (oi + 1) + " · " + now.getDate() + " " + MESI[now.getMonth()] + "</small></div>" +
      "</div></section>";

    /* ---------- le sezioni ---------- */
    var vis = CATS.map(function (c) { return c.ids.filter(function (k) { return has(k); }); });
    var n = 0, ix = 0, out = "";
    function lastLnk(o) { return o && o.last ? '<a class="nx-pc-l" href="' + esc(o.last.href) + '"><b>' + esc(o.last.t) + "</b><small>" + esc(o.last.who || "") + " · " + esc(shortDate(o.last.when)) + "</small></a>" : '<span class="nx-pc-l is-0">Nessun messaggio, per ora.</span>'; }
    function card(k, i) {
      var s = SEC[k], o = fOf(k);
      return '<article class="nx-pc"><a class="nx-pc-ph" href="' + o.href + '"><span class="nx-pc-img" style="background-image:url(\'' + esc(img1(s.imgs)) + '\')"></span><span class="nx-pc-n">' + ("0" + i).slice(-2) + "</span></a>" +
        '<div class="nx-pc-b"><h3><a href="' + o.href + '">' + esc(s.n) + "</a></h3><p>" + esc(s.s || o.desc) + "</p></div>" +
        '<div class="nx-pc-f"><span class="nx-pc-c"><b>' + o.topics + "</b> " + (o.topics === 1 ? "discussione" : "discussioni") + " <i>/</i> <b>" + o.replies + "</b> " + (o.replies === 1 ? "risposta" : "risposte") + "</span>" + lastLnk(o) + "</div></article>";
    }
    function tile(k, i, g, catName) {
      var s = SEC[k], o = fOf(k), r = s.regno || {}, big = g === "f6";
      return '<li class="nx-li nx-g-' + g + '" style="' + (s.col ? "--c:" + s.col : "") + '"><a class="nx-gt' + (big ? " is-big" : "") + '" href="' + o.href + '" data-fx="' + esc(fxOf(r, now)) + '">' +
        '<span class="nx-gt-img" style="background-image:url(\'' + esc(img1(s.imgs)) + '\')"></span><span class="nx-gt-mist"></span>' +
        '<span class="nx-gt-top"><i>' + ("0" + i).slice(-2) + "</i>" + (big ? "<span>" + esc(catName) + "</span>" : "") + "</span>" +
        '<span class="nx-gt-cnt"><b>' + o.topics + "</b> " + (o.topics === 1 ? "giocata" : "giocate") + "</span>" +
        '<span class="nx-gt-b"><strong>' + esc(s.n) + '</strong><span class="nx-gt-fog"><em class="nx-gt-m"><i>Di giorno</i>' + esc(r.giorno || s.s) + '</em><em class="nx-gt-t"><i>Di notte</i>' + esc(r.notte || s.s) + "</em></span>" +
        '<span class="nx-gt-last">' + (o.last ? "<b>" + esc(o.last.t) + "</b> " + esc(o.last.who || "") + " · " + esc(shortDate(o.last.when)) : "nessuna giocata, per ora") + '<span class="nx-arr">' + icon("right") + "</span></span></span></a></li>";
    }
    var mapDone = false;
    CATS.forEach(function (c, ci) {
      var ids = vis[ci];
      if (!ids.length) return;
      var head = chapterOLF(c.k, c.n, c.sub);
      if ((c.k === "oro" || c.k === "argento" || c.k === "ferro") && !mapDone) { out += cityMap(F, now); mapDone = true; n++; }
      if (c.k === "soglia" || c.k === "offgame") {
        out += '<section class="nx-cat nx-cat-' + c.k + '" id="um-s' + (++n) + '" data-dot="' + esc(c.n) + '">' + head + '<div class="nx-pcs nx-pcs-' + Math.min(4, ids.length) + '">' + ids.map(function (k) { return card(k, ++ix); }).join("") + "</div></section>";
      } else if (c.k === "schedario") {
        var lo = has("libro") ? F[SEC.libro.id] : null, WAIT = has("attesa") ? F[SEC.attesa.id].topics : 0;
        out += '<section class="nx-cat nx-cat-sched" id="um-s' + (++n) + '" data-dot="' + esc(c.n) + '">' + head +
          '<div class="um-sch"><div class="um-sch-l"><a class="um-sch-img" href="' + fHref("libro") + '">' + wall(CITY.schedario, 1) + '<b>Il Registro</b><small>Fascicoli, volti, legami e squadre</small></a>' +
          '<ol class="um-sch-list">' + ids.map(function (k) { var s = SEC[k], o = F[s.id]; return '<li><a href="' + o.href + '"><em>' + ("0" + (++ix)).slice(-2) + "</em><b>" + esc(s.n) + "</b><span>" + (o.topics ? o.topics : "") + "</span>" + icon("right") + "</a></li>"; }).join("") + "</ol>" +
          '<p class="um-k um-sch-how"><b>■</b> Come si entra in città</p><ol class="um-steps"><li><b>I</b><span>Leggi il Codice<small>ambientazione, Origini, Ruoli e Orbite</small></span></li><li><b>II</b><span>Prenota un volto<small>nei Prestavolti</small></span></li><li><b>III</b><span>Scrivi il fascicolo<small>in revisione, dal modello: 8 pallini per cominciare</small></span></li></ol>' +
          (lo ? '<div class="um-sch-last"><p><b>' + lo.topics + "</b> " + (lo.topics === 1 ? "fascicolo" : "fascicoli") + " <i>/</i> <b>" + lo.replies + "</b> risposte</p>" + lastFoot(lo) + "</div>" : "") + "</div>" +
          '<div class="um-sch-r"><p class="um-k"><b>■</b> Il Registro</p><h3>Chi c\'è a Halcyon</h3><p class="um-sch-st" data-um-reg data-wait="' + WAIT + '"><b>' + (lo ? lo.topics : 0) + "</b> fascicoli approvati / <b>…</b> Origini / <b>" + WAIT + "</b> in revisione</p>" +
          '<div class="um-sch-h"><p class="um-k"><b>■</b> I volti</p><span data-um-volti></span></div><div class="um-wall" data-um-wall>' + [0, 1, 2, 3].map(function () { return '<span class="um-face um-face-0"><i></i><b>Il prossimo volto</b><small>ancora senza fascicolo</small></span>'; }).join("") + "</div>" +
          '<div class="um-sch-h"><p class="um-k"><b>■</b> Le Origini</p></div><div class="um-vie">' + VIE.map(function (v) { return '<span class="um-via" style="--c:' + v.c + '">' + wall(v.imgs, 1) + "<b>" + esc(v.n) + "</b><small>" + esc(v.s) + "</small></span>"; }).join("") + "</div>" +
          '<div class="um-cg">' + RUOLI.map(function (p, pi) { return '<span class="um-cgi" data-pk="' + p.k + '" style="--c:' + p.c + '"><b>' + ROMAN[pi + 1] + "</b>" + ruoloIcon(p.k) + "<span>" + esc(p.n) + "</span><i></i></span>"; }).join("") + "</div>" +
          '<p class="um-sch-f"><a href="' + fHref("libro") + '">Tutti i fascicoli ' + icon("right") + '</a><a href="' + fHref("ritratti") + '">Prenota un volto ' + icon("right") + "</a></p></div></div></section>";
      } else {
        var shape = MOSAIC[c.k] || ids.map(function () { return "s4"; });
        out += '<section class="nx-cat nx-cat-game nx-cat-' + c.k + '" id="um-s' + (++n) + '" data-dot="' + esc(c.n) + '">' + head + '<ul class="nx-mosaic">' + ids.map(function (k, j) { return tile(k, ++ix, shape[j] || "s4", c.n); }).join("") + "</ul></section>";
        if (c.k === "ferro") out += threats(C);
      }
    });
    if (!vis[2].length && !vis[3].length && !vis[4].length) out += '<section class="um-closed"><h3>La Barriera è chiusa</h3><p>La città si sta preparando. Si apre presto.</p></section>';

    /* ---------- in fondo: la citta' stanotte ---------- */
    var camp = '<section class="nx-camp" id="um-s' + (++n) + '" data-dot="Halcyon stanotte"><div class="nx-camp-top"><span><b data-nx="fae2">…</b> fascicoli / <b data-nx="case2">…</b> Accesi</span>' +
      '<span><i class="nx-lbl">Online:</i>' + (online ? ST.online.slice(0, 5).map(function (u) { return '<a href="' + esc(u.href) + '">' + esc(u.n) + "</a>"; }).join(", ") : "nessuno") + "</span>" +
      '<span><i class="nx-lbl">Ultima giocata:</i><em data-nx="lastwho">…</em></span></div>' +
      '<div class="nx-camp-mid"><div class="nx-me" data-um-new><p class="nx-me-k">Appena arrivato in città</p><p class="nx-empty">Il prossimo volto è ancora sotto la Barriera.</p></div>' +
      '<div class="nx-ld"><div class="nx-ld-col"><p class="nx-k">Ultime dalla città</p><div class="nx-ld-l" data-nx="ldgame"><p class="nx-empty">Un attimo…</p></div></div>' +
      '<div class="nx-ld-col"><p class="nx-k">Ultime dal forum</p><div class="nx-ld-l">' + (function () {
        var off = Object.keys(F).map(function (id) { return F[id]; }).filter(function (o) { return o.last && !isGame(o.id); }).sort(function (a, b) { return parseWhen(b.last.when) - parseWhen(a.last.when); }).slice(0, 5);
        return off.length ? off.map(function (o, i) { var s = secOf(o.id); return '<a class="nx-ld-r" href="' + esc(o.last.href) + '"><i>' + ("0" + (i + 1)).slice(-2) + "</i><span><b>" + esc(o.last.t) + "</b><small>" + esc(s ? s.n : o.n) + " · " + esc(o.last.who || "") + "</small></span></a>"; }).join("") : '<p class="nx-empty">Silenzio radio.</p>';
      })() + "</div></div></div></div>" +
      '<div class="nx-gods">' + CASE.map(function (x) { return '<a href="/?hc=osservatorio#nx-case" title="' + esc("La Casa " + (x.k === "sole" ? "del " : x.k === "luna" ? "della " : "di ") + x.n + " · " + x.giorno) + '" style="--c:' + x.c + '"' + (x.k === cd.k ? ' class="on"' : "") + ">" + x.g + "︎</a>"; }).join("") + "</div></section>";

    home.innerHTML = hero + dash + '<div class="nx-col">' + out + camp + "</div>";
    var cont = $(".container");
    cont.insertBefore(home, cont.firstChild);

    $$(".nx-gt[data-fx]", home).forEach(function (t) { var k = t.getAttribute("data-fx"); if (k) fxOn(t, k, t.classList.contains("is-big") ? 0.6 : 0.35); });
    home.addEventListener("click", function (e) {
      var a = e.target.closest("[data-um-go]"); if (!a) return;
      var t = d.getElementById(a.getAttribute("href").slice(1)); if (!t) return;
      e.preventDefault(); scrollTo({ top: t.getBoundingClientRect().top + scrollY - 60, behavior: "smooth" });
    });
    mapBind(home, F, now);
    rightDots(home);
    fitTitles(home);

    /* il Faro in prima pagina, se lo staff non ha scritto notizie nel riquadro */
    if (!news.length) faroNews().then(function (l) {
      var b = $('[data-hc="faro"]', home);
      if (b && l.length) b.innerHTML = l.slice(0, 2).map(function (x) { return '<a class="nx-nw" href="/?t=' + x.tid + '"><time>' + esc(shortDate(dataGioco(G))) + "</time><b>" + esc(x.t) + "</b><span>" + esc(x.s || "") + "</span></a>"; }).join("");
    });
    /* le ultime giocate */
    latestGames(F).then(function (res) {
      var l = res.l || [], lt = $('[data-nx="latest"]', home), ld = $('[data-nx="ldgame"]', home), lw = $('[data-nx="lastwho"]', home), fo = res.k === "f";
      if (lt && fo) { var lk = lt.parentNode && $(".nx-k", lt.parentNode); if (lk) lk.textContent = "Ultime dal forum"; }
      if (fo) { if (ld) ld.innerHTML = '<p class="nx-empty">Ancora nessuna giocata: <a href="' + fHref("lungomare") + '">apri la prima sul Boardwalk</a>.</p>'; if (lw) lw.textContent = "nessuna"; l = l.slice(0, 4); }
      if (lt) lt.innerHTML = l.length ? l.slice(0, 4).map(function (x) { return '<a class="nx-lt" href="' + esc(x.href) + '"><b>' + esc(x.t) + "</b><small><i>" + esc(x.who) + "</i> · " + esc(ago(x.d)) + "</small></a>"; }).join("") : '<p class="nx-empty">Silenzio radio, per ora.</p>';
      if (ld && !fo) ld.innerHTML = l.length ? l.slice(0, 5).map(function (x, i) { var s = secOf(x.f); return '<a class="nx-ld-r" href="' + esc(x.href) + '"><i>' + ("0" + (i + 1)).slice(-2) + "</i><span><b>" + esc(x.t) + "</b><small>" + esc(s ? s.n : "") + " · " + esc(x.who || "") + "</small></span></a>"; }).join("") : '<p class="nx-empty">Nessuna giocata.</p>';
      if (lw && !fo) lw.textContent = l[0] ? l[0].who : "nessuna";
    });
    if (S.attesa && $("[data-um-reg]", home)) getDoc("/?f=" + S.attesa).then(function (doc) {
      var w = topicRows(doc).length, stt = $("[data-um-reg]", home), li = $('.um-sch-list a[href$="f=' + S.attesa + '"] span', home);
      if (stt) { stt.setAttribute("data-wait", w); var bs = $$("b", stt); if (bs[2]) bs[2].textContent = w; }
      if (li && w) li.textContent = w;
    }).catch(function () {});
    /* il registro: volti, Origini, Ruoli e chi e' arrivato per ultimo */
    registry().then(function (reg) {
      var la = $('.um-sch-list a[href$="f=' + S.libro + '"] span', home); if (la && reg.list.length) la.textContent = reg.list.length;
      return Promise.all(reg.list.map(function (x) { return sheet(x.tid); })).then(function (cs) {
        cs = cs.filter(Boolean);
        var acc = cs.filter(function (c) { return c.ok === "acceso"; }).length, orig = {}, ru = {};
        cs.forEach(function (c) { if (c.ok) orig[c.ok] = 1; if (c.rk) ru[c.rk] = (ru[c.rk] || 0) + 1; });
        [["fae", cs.length], ["fae2", cs.length], ["case", acc], ["case2", acc]].forEach(function (x) { var e = $('[data-nx="' + x[0] + '"]', home); if (e) e.textContent = x[1]; });
        var stt = $("[data-um-reg]", home);
        if (stt) stt.innerHTML = "<b>" + cs.length + "</b> " + (cs.length === 1 ? "fascicolo approvato" : "fascicoli approvati") + " / <b>" + Object.keys(orig).length + "</b> Origini / <b>" + (stt.getAttribute("data-wait") || 0) + "</b> in revisione";
        $$(".um-cgi", home).forEach(function (a) { var v = ru[a.getAttribute("data-pk")]; if (v) { a.classList.add("on"); $("i", a).textContent = v; } });
        var last = cs.slice().sort(function (a, b) { return +b.tid - +a.tid; }).slice(0, 4);
        var vv = $("[data-um-volti]", home); if (vv) vv.textContent = cs.length + (cs.length === 1 ? " volto" : " volti");
        var wall2 = $("[data-um-wall]", home);
        if (wall2) wall2.innerHTML = last.map(function (c) {
          return '<a class="um-face" href="/?t=' + c.tid + '" style="--c:' + charCol(c) + '"><i>' + (c.ritratto ? '<img src="' + esc(c.ritratto) + '" alt="" loading="lazy">' : "") + "<em>" + esc(origName(c)) + "</em></i><b>" + esc(c.nome) + "</b><small>" + esc(subLine(c)) + "</small></a>";
        }).join("") + [0, 1, 2, 3].slice(last.length).map(function () { return '<span class="um-face um-face-0"><i></i><b>Il prossimo volto</b><small>ancora senza fascicolo</small></span>'; }).join("");
        var c0 = last[0], nw = $("[data-um-new]", home);
        if (nw && c0) nw.innerHTML = '<a class="nx-me-pic" href="/?t=' + c0.tid + '">' + (c0.ritratto ? '<img src="' + esc(c0.ritratto) + '" alt="">' : "") + '</a><div><p class="nx-me-k">Appena arrivato in città</p><a class="nx-me-n" href="/?t=' + c0.tid + '">' + esc(c0.nome) + "</a><small>" + esc(subLine(c0)) + "</small></div>";
      });
    }).catch(function () {});
  }
  /* i titoli dei luoghi non si spezzano a meta' parola: se una parola non ci sta, il titolo si stringe */
  function fitTitles(root) {
    function fit() {
      $$(".nx-gt-b strong, .nx-pc-b h3 a, .nx-dash .nx-big, .nx-dash .nx-fire-h", root).forEach(function (t) {
        t.style.fontSize = "";
        var sz = parseFloat(getComputedStyle(t).fontSize), box = t.closest(".nx-gt-b, .nx-pc-b, .nx-dash-in > div"), cs = box ? getComputedStyle(box) : null;
        var w = box ? box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - (t.querySelector("span") ? t.querySelector("span").offsetWidth + 10 : 0) : 0;
        if (!w) return;
        var words = t.textContent.split(/\s+/), probe = el("span", "", "");
        probe.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap;font:inherit;letter-spacing:inherit;text-transform:inherit";
        t.appendChild(probe);
        var widest = function () { var m = 0; words.forEach(function (x) { probe.textContent = x; m = Math.max(m, probe.offsetWidth); }); return m; };
        var guard = 0;
        while (widest() > w && sz > 15 && guard++ < 30) { sz -= 1; t.style.fontSize = sz + "px"; }
        probe.remove();
      });
    }
    fit();
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(fit);
    var tm = 0;
    W.addEventListener("resize", function () { clearTimeout(tm); tm = setTimeout(fit, 150); });
  }
  function ago(t) {
    if (!t) return "";
    var s = (Date.now() - t) / 1000;
    if (s < 3600) return "da poco";
    if (s < 86400) return Math.floor(s / 3600) + (s < 7200 ? " ora fa" : " ore fa");
    var dd = new Date(t);
    return ("0" + dd.getDate()).slice(-2) + "." + ("0" + (dd.getMonth() + 1)).slice(-2);
  }

  /* i puntini a destra, come in Oltre la Foschia: uno per capitolo, col nome al passaggio */
  function rightDots(home) {
    var parts = $$("[data-dot]", home);
    if (parts.length < 2) return;
    var r = el("nav", "nx-dots", parts.map(function (p, i) { return '<button type="button" data-i="' + i + '"><i></i><span>' + esc(p.getAttribute("data-dot")) + "</span></button>"; }).join(""));
    r.id = "um-dots";
    r.setAttribute("aria-label", "I capitoli della prima pagina");
    d.body.appendChild(r);
    r.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      var t = parts[+b.getAttribute("data-i")];
      if (t) scrollTo({ top: t.id === "um-s0" ? 0 : t.getBoundingClientRect().top + scrollY - 60, behavior: "smooth" });
    });
    var links = $$("button", r);
    onScroll(function () {
      var cur = 0;
      parts.forEach(function (p, i) { if (p.getBoundingClientRect().top < innerHeight * .42) cur = i; });
      links.forEach(function (a, i) { a.classList.toggle("on", i === cur); });
    });
  }
  /* ======================================================================
     GLI EFFETTI E LA MUSICA DELLE SFERE (colonna di sinistra)
     Gli effetti: le particelle e la nebbia sulle immagini dei luoghi; si spengono e il forum lo ricorda.
     La musica: un'atmosfera generata dal browser (nessun file da scaricare): un accordo lento,
     il vento tra le torri e qualche campanella di stelle. Spenta all'inizio, sempre.
     ====================================================================== */
  function fxState(on) {
    var off;
    if (on === undefined) { try { off = localStorage.getItem("um:nofx") === "1"; } catch (e) { off = false; } }
    else { off = !on; try { localStorage.setItem("um:nofx", off ? "1" : "0"); } catch (e) {} }
    H.classList.toggle("um-nofx", !!off);
    $$("[data-um-fx]").forEach(function (b) { b.classList.toggle("is-off", !!off); var t = off ? "Effetti nelle immagini: spenti" : "Effetti nelle immagini: accesi"; b.setAttribute("data-tip", t); b.setAttribute("aria-label", t); b.setAttribute("aria-pressed", String(!off)); });
  }
  var AU = null;
  function audioState() {
    $$("[data-um-audio]").forEach(function (b) { var on = !!(AU && AU.on); b.classList.toggle("on", on); var t = on ? "Musica delle sfere: accesa" : "Musica delle sfere: spenta"; b.setAttribute("data-tip", t); b.setAttribute("aria-label", t); b.setAttribute("aria-pressed", String(on)); });
  }
  function audioToggle() {
    var Ctx = W.AudioContext || W.webkitAudioContext;
    if (!Ctx) return;
    if (AU && AU.on) {
      AU.on = false;
      AU.master.gain.cancelScheduledValues(AU.ctx.currentTime);
      AU.master.gain.setTargetAtTime(0, AU.ctx.currentTime, 0.6);
      clearTimeout(AU.bell);
      setTimeout(function () { if (AU && !AU.on) AU.ctx.suspend(); }, 2500);
      return audioState();
    }
    if (!AU) {
      var ctx = new Ctx(), master = ctx.createGain(), verb = ctx.createConvolver(), dry = ctx.createGain(), wet = ctx.createGain();
      master.gain.value = 0;
      /* un riverbero fatto in casa: rumore che si spegne piano */
      var len = ctx.sampleRate * 4, ir = ctx.createBuffer(2, len, ctx.sampleRate);
      for (var ch = 0; ch < 2; ch++) { var dd = ir.getChannelData(ch); for (var i = 0; i < len; i++) dd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
      verb.buffer = ir;
      dry.gain.value = 0.55; wet.gain.value = 0.7;
      dry.connect(master); verb.connect(wet); wet.connect(master); master.connect(ctx.destination);
      var bus = ctx.createGain(); bus.connect(dry); bus.connect(verb);
      /* l'accordo: re, la, re, fa diesis, la, con un respiro lentissimo */
      [73.42, 110, 146.83, 185, 220].forEach(function (f, j) {
        var o = ctx.createOscillator(), g = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain(), flt = ctx.createBiquadFilter();
        o.type = j < 2 ? "sine" : "triangle"; o.frequency.value = f; o.detune.value = (j % 2 ? 4 : -4);
        flt.type = "lowpass"; flt.frequency.value = 900;
        g.gain.value = j < 2 ? 0.05 : 0.022;
        lfo.frequency.value = 0.03 + j * 0.013; lg.gain.value = g.gain.value * 0.8;
        lfo.connect(lg); lg.connect(g.gain);
        o.connect(flt); flt.connect(g); g.connect(bus);
        o.start(); lfo.start();
      });
      /* il vento tra le torri */
      var nb = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate), nd = nb.getChannelData(0), last = 0;
      for (var k = 0; k < nd.length; k++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; nd[k] = last * 3.5; }
      var ns = ctx.createBufferSource(), nf = ctx.createBiquadFilter(), ng = ctx.createGain(), nl = ctx.createOscillator(), nlg = ctx.createGain();
      ns.buffer = nb; ns.loop = true; nf.type = "bandpass"; nf.frequency.value = 420; nf.Q.value = 0.7; ng.gain.value = 0.05;
      nl.frequency.value = 0.07; nlg.gain.value = 220; nl.connect(nlg); nlg.connect(nf.frequency);
      ns.connect(nf); nf.connect(ng); ng.connect(bus); ns.start(); nl.start();
      AU = { ctx: ctx, master: master, bus: bus, on: false, bell: 0 };
    }
    /* le campanelle delle stelle: note della scala, ogni tanto, piano */
    var SCALE = [587.33, 659.25, 739.99, 880, 987.77, 1174.66, 1318.51];
    function bell() {
      if (!AU || !AU.on) return;
      var c = AU.ctx, t = c.currentTime, o = c.createOscillator(), g = c.createGain(), f = SCALE[Math.floor(Math.random() * SCALE.length)];
      o.type = "sine"; o.frequency.value = f;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.035, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 3.2);
      o.connect(g); g.connect(AU.bus); o.start(t); o.stop(t + 3.4);
      AU.bell = setTimeout(bell, 2600 + Math.random() * 5200);
    }
    AU.on = true;
    AU.ctx.resume();
    AU.master.gain.cancelScheduledValues(AU.ctx.currentTime);
    AU.master.gain.setTargetAtTime(0.9, AU.ctx.currentTime, 1.8);
    clearTimeout(AU.bell);
    AU.bell = setTimeout(bell, 1800);
    audioState();
  }
  /* ======================================================================
     LE FINESTRE DELLA BARRA (come in Oltre la Foschia)
     Account, Messenger, Discussioni, Amministrazione, Moderazione e ForumFree si aprono
     in una finestra al centro; le Notifiche di ForumFree prendono lo stesso vestito.
     Ogni finestra ha il suo pianeta: il Sole per te, Mercurio per i messaggi...
     ====================================================================== */
  var POPK = {
    account: ["☉", "Il mio account"],
    msg: ["☿", "Messenger"],
    disc: ["♃", "Discussioni"],
    notif: ["☽", "Notifiche"],
    admin: ["♄", "Amministrazione"],
    mod: ["♂", "Moderazione"],
    ff: ["✦", "Utenti e ForumFree"]
  };
  var PI = {
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
    img: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
    up: '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v4h16v-4"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3"/>',
    out: '<path d="M15 4h4v16h-4"/><path d="M10 17l5-5-5-5M15 12H3"/>',
    bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
    talk: '<path d="M4 5h16v11H9l-5 4z"/>',
    fire: '<path d="M12 3c1 4 5 6 5 11a5 5 0 0 1-10 0c0-3 2-4 2-7 2 1 3 3 3 5"/>',
    folder: '<path d="M3 6h7l2 2h9v11H3z"/>',
    book: '<path d="M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4z"/><path d="M20 4h-4a2 2 0 0 0-2 2"/><path d="M20 4v14h-6"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    pin: '<path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    move: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20v-1a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v1"/><path d="M16 4a3.5 3.5 0 0 1 0 7M19 14a5 5 0 0 1 3 5v1"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    star: '<path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    check: '<path d="M5 12l5 5 9-10"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    dot: '<path d="M12 7l5 5-5 5-5-5z"/>'
  };
  var PW = [
    [/esci|logout/, "out"], [/password/, "key"], [/avatar|album|logo|immagin|emotic/, "img"], [/upload/, "up"],
    [/firma|modifica (profilo|titolo|nome)|modifica$/, "edit"], [/profilo|utente|convalida/, "user"],
    [/impostaz|opzion|colori|skin|codice|script|grafica|tabs|men[uù]/, "gear"], [/email|newsletter|messagg|invia|rubrica|messenger/, "mail"],
    [/notific/, "bell"], [/attive|popolari/, "fire"], [/cartell|archivi/, "folder"], [/chiudi|apri discus|blocca/, "lock"],
    [/rilievo|annuncio|importante/, "pin"], [/spost|trasferisc|unisci|dividi/, "move"], [/elimin|cancell|ban\b/, "trash"],
    [/gruppi|staff|utenti|membri|livelli/, "users"], [/cerca|search/, "search"], [/online/, "eye"], [/preferit|top /, "star"],
    [/forumfree|crea il tuo|mobile|app|blog|forum|feed|rss/, "globe"], [/lette|approva/, "check"],
    [/discussion|post|iscrizion|sezion/, "talk"], [/pagine|wiki|guida|aiuto|categorie|regolam|support/, "book"]
  ];
  function pico(label) {
    var f = norm(label), k = "dot";
    for (var i = 0; i < PW.length; i++) if (PW[i][0].test(f)) { k = PW[i][1]; break; }
    return '<svg viewBox="0 0 24 24" aria-hidden="true">' + PI[k] + "</svg>";
  }
  function tx(e) { return e ? String(e.textContent || "").replace(/\s+/g, " ").trim() : ""; }

  var POP = null, PLAST = null;
  function closePop() {
    if (!POP) return;
    var p = POP;
    POP = null;
    p.classList.remove("is-open");
    d.body.classList.remove("sl-pop-on");
    setTimeout(function () { if (p.parentNode) p.parentNode.removeChild(p); }, 220);
    if (PLAST && PLAST.focus) PLAST.focus();
  }
  /* la finestra: intestazione con il pianeta, poi le voci del menu di ForumFree in tessere */
  function openPop(kind, uls, opt) {
    closePop();
    opt = opt || {};
    var info = POPK[kind] || ["✦", opt.title || ""];
    var groups = [{ h: "", items: [] }], links = [];
    function add(a, label) {
      links.push(a);
      var hr = a.getAttribute("href") || "#";
      groups[groups.length - 1].items.push('<a class="sl-pop-i" href="' + esc(/^javascript:/i.test(hr) ? "#" : hr) + '"' +
        (a.target ? ' target="' + esc(a.target) + '" rel="noopener"' : "") + ' data-i="' + (links.length - 1) + '"><i>' + pico(label) + "</i><span>" + esc(label) + "</span></a>");
    }
    function walk(u) {
      $$(":scope > li", u).forEach(function (x) {
        var sub = $(":scope > ul", x), a = $(":scope > a", x), label = a ? tx(a) : tx(x);
        if (sub) {
          groups.push({ h: label || "", items: [] });
          $$("a", sub).forEach(function (s) { if (tx(s)) add(s, tx(s)); });
          groups.push({ h: "", items: [] });
          return;
        }
        if (a && label) { add(a, label); return; }
        if (label) groups.push({ h: label, items: [] });
        else if (groups[groups.length - 1].items.length) groups.push({ h: "", items: [] });
      });
    }
    (opt.first || []).forEach(function (f) { add(f[0], f[1]); });
    uls.forEach(function (u) {
      if (u.h) groups.push({ h: u.h, items: [] });
      walk(u.ul || u);
    });
    var h = '<div class="sl-pop-bg" data-x="1"></div><div class="sl-pop-card" role="dialog" aria-modal="true" aria-labelledby="sl-pop-t">' +
      '<span class="sl-pop-ghost" aria-hidden="true">' + info[0] + '</span><i class="sl-pop-rod"></i><header class="sl-pop-h">' +
      (opt.ava ? '<span class="sl-pop-ava"><img src="' + esc(opt.ava) + '" alt=""></span>' : "") +
      '<span class="sl-pop-seal" aria-hidden="true">' + info[0] + '</span><div class="sl-pop-tt"><small>Halcyon · ' + esc(info[1]) + '</small><h2 id="sl-pop-t">' + esc(opt.who || info[1]) + "</h2></div>" +
      '<button type="button" class="sl-pop-x" data-x="1" aria-label="Chiudi">×</button></header><div class="sl-pop-body">';
    groups.forEach(function (g) {
      if (!g.items.length) return;
      h += '<section class="sl-pop-g">' + (g.h ? "<h3>" + esc(g.h) + "</h3>" : "") + '<div class="sl-pop-grid">' + g.items.join("") + "</div></section>";
    });
    h += '</div><i class="sl-pop-rod sl-pop-rod-b"></i></div>';
    var p = el("div", "sl-pop sl-pop-" + kind, h);
    d.body.appendChild(p);
    POP = p;
    PLAST = opt.trigger || null;
    d.body.classList.add("sl-pop-on");
    p.addEventListener("click", function (e) {
      if (e.target.closest("[data-x]")) { e.preventDefault(); closePop(); return; }
      var it = e.target.closest(".sl-pop-i");
      if (!it) return;
      var orig = links[+it.getAttribute("data-i")];
      if (!orig) return;
      var hr = orig.getAttribute("href") || "", special = !hr || /^(#|javascript:)/i.test(hr) || orig.getAttribute("onclick");
      if (special) {
        e.preventDefault();
        closePop();
        setTimeout(function () { orig.click(); }, 30);
      }
    });
    requestAnimationFrame(function () {
      p.classList.add("is-open");
      var f = $(".sl-pop-i", p);
      if (f) f.focus();
    });
  }
  function kindOf(li) {
    var a = $(":scope > a", li);
    if (!a) return "";
    if (li.classList.contains("um-li-me")) return "account";
    var t = norm((a.getAttribute("title") || "") + " " + tx(a));
    if (/messenger/.test(t)) return "msg";
    if (/amministraz/.test(t)) return "admin";
    if (/moderaz/.test(t)) return "mod";
    if (/discussioni/.test(t)) return "disc";
    return "";
  }
  function barPops() {
    var mw = $(".menuwrap.um-mw");
    if (!mw || mw.getAttribute("data-slpop")) return;
    mw.setAttribute("data-slpop", "1");
    $$(":scope > ul.left > li.menu", mw).forEach(function (li) {
      var kind = kindOf(li), top = $(":scope > a", li), ul = $(":scope > ul", li);
      if (!kind || !top || !ul) return;
      li.classList.add("sl-m", "sl-m-" + kind);
      top.setAttribute("aria-haspopup", "dialog");
      top.setAttribute("data-sl-tip", kind === "account" ? "Il mio account" : POPK[kind][1]);
      top.removeAttribute("title");
      top.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        var opt = { trigger: top };
        if (kind === "account") {
          var u = me(), av = $(".avatar img", top) || $(".um-me-pic img", top);
          opt.who = u ? u.nick : "";
          opt.ava = av ? av.getAttribute("src") : "";
          if (u) { var pa = d.createElement("a"); pa.setAttribute("href", "/?act=Profile&MID=" + u.id); opt.first = [[pa, "Il mio profilo"]]; }
        }
        if (kind === "msg") { var th = top.getAttribute("href"); if (th && !/^(#|javascript:)/i.test(th)) opt.first = [[top, "Apri il Messenger"]]; }
        openPop(kind, [ul], opt);
      }, true);
    });
    /* Notifiche: il pannello resta quello di ForumFree, con il vestito delle altre finestre */
    $$(":scope > ul.left > li.menu > a", mw).forEach(function (a) {
      if (/notific/i.test(tx(a)) && !a.closest(".um-li-me")) { a.setAttribute("data-sl-tip", "Notifiche"); a.removeAttribute("title"); a.parentNode.classList.add("sl-m-notif"); }
    });
    /* la stella dopo il nome: utenti, staff, ForumFree e aiuto (il menu a destra di ForumFree) */
    var right = $(":scope > ul.right", mw), uls = right ? $$(":scope > li.menu", right).filter(function (li) { return $(":scope > ul", li); }) : [];
    if (uls.length) {
      var star = el("button", "sl-ff", '<svg viewBox="0 0 24 24" aria-hidden="true">' + PI.star + "</svg>");
      star.type = "button";
      star.setAttribute("data-sl-tip", "Utenti e ForumFree");
      star.setAttribute("aria-label", "Utenti e ForumFree");
      var logo = $(".um-logo", mw);
      if (logo) logo.parentNode.insertBefore(star, logo.nextSibling); else mw.appendChild(star);
      star.addEventListener("click", function () {
        var groups = uls.map(function (li) {
          var ul = $(":scope > ul", li), users = !!$('a[href*="act=Members"]', ul);
          var h = li.classList.contains("rss") ? "Feed RSS" : li.classList.contains("help") ? "Aiuto" : users ? "Utenti" : "ForumFree";
          if (users) {
            ul = ul.cloneNode(true);
            ul.insertBefore(el("li", "", '<a href="/?act=Online">Chi \u00e8 online</a>'), ul.firstChild);
          }
          return { h: h, ul: ul, o: users ? 0 : h === "ForumFree" ? 2 : h === "Aiuto" ? 3 : 1 };
        }).sort(function (a, b) { return a.o - b.o; });
        openPop("ff", groups, { trigger: star });
      });
    }
    if (!d.body.getAttribute("data-slpop")) {
      d.body.setAttribute("data-slpop", "1");
      d.addEventListener("keydown", function (e) { if (e.key === "Escape" && POP) closePop(); });
    }
  }

  /* le Notifiche di ForumFree: intestazione con la Luna, schede come le altre finestre */
  function notifDress() {
    function dress(m) {
      var box = $("#notifications-modal", m) || $(".ff-modal", m);
      if (!box || box.getAttribute("data-sl")) return;
      box.setAttribute("data-sl", "1");
      m.classList.add("sl-nf");
      box.insertAdjacentHTML("afterbegin", '<span class="sl-pop-ghost" aria-hidden="true">' + POPK.notif[0] + '</span><i class="sl-pop-rod"></i>' +
        '<header class="sl-pop-h sl-nf-h"><span class="sl-pop-seal" aria-hidden="true">' + POPK.notif[0] + '</span><div class="sl-pop-tt"><small>Halcyon · Le stelle ti cercano</small><h2>Notifiche</h2></div></header>');
      box.insertAdjacentHTML("beforeend", '<i class="sl-pop-rod sl-pop-rod-b"></i>');
    }
    $$(".notifications-modal").forEach(dress);
    if (!W.MutationObserver) return;
    new MutationObserver(function () { $$(".notifications-modal:not(.sl-nf)").forEach(dress); }).observe(d.body, { childList: true });
  }

  /* i suggerimenti al passaggio del mouse: un'etichetta sola, per la colonna e per la barra */
  function tips() {
    var TIP = null;
    function show(t) {
      var s = t.getAttribute("data-tip") || t.getAttribute("data-sl-tip");
      if (!s) return;
      if (!TIP) { TIP = el("div", "sl-tip"); TIP.setAttribute("role", "tooltip"); d.body.appendChild(TIP); }
      TIP.textContent = s;
      TIP.classList.add("is-on");
      var r = t.getBoundingClientRect(), w = TIP.offsetWidth, h = TIP.offsetHeight, x, y;
      if (t.closest("#um-lr")) { x = r.right + 12; y = r.top + r.height / 2 - h / 2; TIP.classList.add("is-side"); }
      else { x = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), innerWidth - w - 8); y = r.bottom + 10; TIP.classList.remove("is-side"); }
      TIP.style.left = Math.round(x) + "px";
      TIP.style.top = Math.round(y) + "px";
    }
    function hide() { if (TIP) TIP.classList.remove("is-on"); }
    d.addEventListener("mouseover", function (e) {
      var t = e.target.closest ? e.target.closest("#um-lr [data-tip], .menuwrap.um-mw [data-sl-tip], #um-lr [data-sl-tip]") : null;
      if (t) show(t); else hide();
    });
    d.addEventListener("focusin", function (e) { var t = e.target.closest && e.target.closest("#um-lr [data-tip], .menuwrap.um-mw [data-sl-tip]"); if (t) show(t); });
    d.addEventListener("focusout", hide);
    W.addEventListener("scroll", hide, { passive: true });
    d.addEventListener("click", hide, true);
  }

  /* ---------- chi gioca: il personaggio in uso, scelto dal ritratto in alto a sinistra ---------- */
  function pgKey() { var u = me(); return u ? "um:pg:" + u.id : ""; }
  function pgGet() { try { return localStorage.getItem(pgKey()) || ""; } catch (e) { return ""; } }
  function pgSet(t) { try { localStorage.setItem(pgKey(), String(t)); } catch (e) {} }
  var MYC = null;
  function myChars() {
    if (MYC) return MYC;
    var u = me();
    if (!u) return Promise.resolve([]);
    MYC = registry().then(function (reg) {
      var mine = reg.byUser[u.id] || reg.byNick[norm(u.nick)] || [];
      return Promise.all(mine.map(function (x) {
        return sheet(x.tid).then(function (c) { if (c && !c.tid) c.tid = x.tid; return c; }).catch(function () { return null; });
      }));
    }).then(function (l) { return (l || []).filter(Boolean); }).catch(function () { return []; });
    return MYC;
  }
  function pgCurrent(list) {
    var t = pgGet();
    return list.filter(function (c) { return String(c.tid) === t; })[0] || list[0] || null;
  }
  function pgSub(c) { return subLine(c); }
  /* il ritratto nella colonna e nella barra prendono il personaggio in uso */
  function paintMe(c) {
    var lr = $("#um-lr"), b = lr && $(".um-lr-me", lr), pic = b && $("i", b), tx2 = $(".menuwrap.um-mw li.um-li-me .um-me-t"), mp = $(".menuwrap.um-mw li.um-li-me .um-me-pic");
    if (!c) return;
    if (b) {
      b.style.setProperty("--vc", charCol(c));
      b.setAttribute("data-tip", "Gioca come: " + c.nome);
      b.setAttribute("aria-label", "Gioca come " + c.nome + ": cambia personaggio");
      if (c.ritratto && pic) pic.innerHTML = '<img src="' + esc(c.ritratto) + '" alt="">';
    }
    if (tx2) { $("small", tx2).textContent = "Gioca come"; $("b", tx2).textContent = c.nome; }
    if (mp && c.ritratto) mp.innerHTML = '<img src="' + esc(c.ritratto) + '" alt="">';
  }
  function toast(h) {
    var t = el("div", "sl-toast", h);
    d.body.appendChild(t);
    requestAnimationFrame(function () { t.classList.add("is-on"); });
    setTimeout(function () { t.classList.remove("is-on"); setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 400); }, 2600);
  }
  var entraBox = null;
  /* "Con chi entri?": si apre solo dal ritratto, mai da solo entrando in una sezione */
  function entra() {
    if (entraBox) return;
    if (!me()) { location.href = "/?act=Login"; return; }
    myChars().then(function (list) {
      if (entraBox) return;
      var cur = pgCurrent(list);
      var cards = list.map(function (c) {
        return '<button type="button" class="sl-en-c' + (cur && cur.tid === c.tid ? " is-on" : "") + '" data-t="' + esc(c.tid) + '" style="--vc:' + esc(charCol(c)) + '">' +
          '<span class="sl-en-pic"' + (c.ritratto ? ' style="background-image:url(\'' + esc(c.ritratto) + '\')"' : "") + ">" + (c.ritratto ? "" : "<b>" + esc(String(c.nome).charAt(0)) + "</b>") + '<i class="sl-en-tag">In gioco</i></span>' +
          '<span class="sl-en-b"><small>' + esc(origName(c) || "Halcyon") + "</small><b>" + esc(c.nome) + "</b><em>" + esc(pgSub(c) || "fascicolo approvato") + "</em></span></button>";
      }).join("");
      cards += '<a class="sl-en-c is-new" href="' + fHref("attesa") + '"><span class="sl-en-pic"><b>+</b></span><span class="sl-en-b"><small>Un posto libero</small><b>Nuovo fascicolo</b><em>scrivi un altro personaggio</em></span></a>';
      entraBox = el("div", "sl-entra", '<div class="sl-en-bg" data-x="1"></div><div class="sl-en-card" role="dialog" aria-modal="true" aria-labelledby="sl-entra-t"><button type="button" class="sl-en-x" data-x="1" aria-label="Chiudi">×</button>' +
        '<header><span class="sl-en-k">La Barriera, stanotte</span><h2 id="sl-entra-t">Chi esce stanotte?</h2>' +
        "<p>Scegli chi gioca: ritratto e fascicolo lo seguono in ogni post che scrivi.</p></header>" +
        '<div class="sl-en-l">' + cards + "</div>" +
        "<footer><span>" + list.length + (list.length === 1 ? " personaggio" : " personaggi") + '</span><a href="' + fHref("libro") + '">Il Registro ' + icon("arrow") + "</a></footer></div>");
      d.body.appendChild(entraBox);
      requestAnimationFrame(function () { entraBox.classList.add("is-on"); });
      function close() {
        if (!entraBox) return;
        var b = entraBox;
        entraBox = null;
        b.classList.remove("is-on");
        d.removeEventListener("keydown", onKey);
        setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, 350);
      }
      function onKey(e) { if (e.key === "Escape") close(); }
      d.addEventListener("keydown", onKey);
      entraBox.addEventListener("click", function (e) {
        if (e.target.closest("[data-x]")) return close();
        var c = e.target.closest("button.sl-en-c[data-t]");
        if (!c) return;
        $$(".sl-en-c", entraBox).forEach(function (x) { x.classList.remove("is-on"); });
        c.classList.add("is-on", "is-pick");
        pgSet(c.getAttribute("data-t"));
        var pick = list.filter(function (x) { return String(x.tid) === c.getAttribute("data-t"); })[0];
        paintMe(pick);
        setTimeout(function () { close(); if (pick) toast("Ora giochi come <b>" + esc(pick.nome) + "</b>"); }, 520);
      });
    });
  }
  function whoInit() {
    var b = $("#um-lr .um-lr-me");
    if (!b || !me()) return;
    b.addEventListener("click", function (e) { e.preventDefault(); entra(); });
    myChars().then(function (l) { paintMe(pgCurrent(l)); });
  }
  /* nell'anteprima, i link al Messenger (msg.forumfree.it) si portano dietro l'anteprima: la skin nuova li segue */
  function carryPreview() {
    var on = false;
    try { on = !!localStorage.getItem("sol:anteprima"); } catch (e) {}
    if (!on) return;
    $$('a[href*="msg.forumfree.it"]').forEach(function (a) {
      var h = a.getAttribute("href") || "";
      if (/[?&]anteprima=/.test(h) || h.indexOf("#") > -1) return;
      a.setAttribute("href", h + (h.indexOf("?") > -1 ? "&" : "?") + "anteprima=1");
    });
  }
  function popsInit() {
    try { carryPreview(); } catch (e) {}
    try { barPops(); } catch (e) { if (W.console) console.warn("Halcyon: finestre", e); }
    try { notifDress(); } catch (e) {}
    try { tips(); } catch (e) {}
    try { whoInit(); } catch (e) {}
    try { cpHead(); } catch (e) {}
  }
  /* ---------- il Messenger e il pannello di controllo: una testata come i capitoli ---------- */
  function cpHead() {
    var cp = $(".container > .cp");
    if (!cp || $(".sl-cp-h")) return;
    var msg = d.body.id === "msg" || /[?&]act=Msg/i.test(location.search);
    var h = msg ? ["☿", "Halcyon · La posta", "Il Messenger", "I messaggi privati. Li leggono solo i due capi del filo."]
      : ["☉", "Halcyon · Il mio account", "Il pannello", "Profilo, avatar, firma e impostazioni: le cose che restano tue."];
    var head = el("header", "sl-cp-h", '<span class="sl-cp-g" aria-hidden="true">' + h[0] + '</span><div><small>' + esc(h[1]) + "</small><h1>" + esc(h[2]) + "</h1><p>" + esc(h[3]) + "</p></div>");
    cp.parentNode.insertBefore(head, cp);
    H.classList.add("sl-cp");
  }
  /* ======================================================================
     LE SEZIONI: la testata di ogni luogo (con il tempo, il pericolo e i mostri) e l'elenco delle giocate
     ====================================================================== */
  function proscenio(id, title, desc, small) {
    var s = secOf(id), r = s ? s.regno : null, cat = s ? CATOF[s.k] : null;
    var img = s ? s.img : CONTINENTE.img, col = s && s.col ? s.col : "";
    title = title || (s ? s.n : "");
    var crumbs = '<p class="um-crumbs"><a href="/">Halcyon</a>' + (cat ? "<i>◆</i><span>" + esc(cat.n) + "</span>" : "") + "<i>◆</i><b>" + esc(title) + "</b></p>";
    var info = "", now = new Date(), fx = r ? fxOf(r, now) : "";
    if (r && !small) {
      info = '<section class="um-info" style="--c:' + col + '"><header><b>■ ' + esc(r.n) + '</b><span class="um-k">' + esc(cat ? cat.n : "") + "</span>" + pericolo(r.lv) + "</header>" +
        '<div class="um-info-b"><div class="um-info-x"><p>' + esc(r.terra) + "</p><p>" + esc(r.oggi) + "</p></div>" +
        '<dl><div><dt>Chi comanda</dt><dd>' + esc(r.chi) + "</dd></div><div><dt>Dove</dt><dd>" + esc(r.cap) + "</dd></div>" +
        "<div><dt>Che cosa si teme</dt><dd>" + esc(r.teme) + "</dd></div><div><dt>Luoghi</dt><dd>" + esc(r.luoghi) + "</dd></div></dl></div>" +
        '<footer class="um-info-mo">' + icon("claws") + "<span>Si aggirano</span>" + r.mo.map(function (m) { return '<a href="' + fHref("tomo") + '#c-fazioni" data-um-book="bestiario">' + esc(m) + "</a>"; }).join("") +
        (fx ? '<em class="um-info-wx">' + icon({ rain: "rain", snow: "snow", mist: "fog", dust: "wind", embers: "flame", lights: "star", ash: "flame", sparks: "star" }[fx] || "cloud") + esc(FXN[fx]) + "</em>" : "") + "</footer></section>";
    }
    return '<section class="um-pros' + (small ? " um-pros-s" : "") + (r ? " um-pros-regno" : "") + '"' + (col ? ' style="--c:' + col + '"' : "") + (fx ? ' data-fx="' + fx + '"' : "") + ">" +
      '<div class="um-pros-img" style="--img:url(\'' + img + '\')"></div>' +
      '<div class="um-pros-t">' + crumbs + "<h1>" + esc(title) + "</h1>" +
      ((desc || (s && s.s)) ? '<p class="um-pros-p">' + esc(desc || s.s) + "</p>" : "") +
      (r ? '<p class="um-pros-l">' + esc(r.b) + (fx ? " ◆ " + esc(FXN[fx]) : "") + "</p>" : "") + "</div></section>" + info;
  }
  function forumPage() {
    var fo = $(".forum");
    if (!fo) return;
    var f = param("f"), s = secOf(f);
    H.classList.add("um-p-forum");
    H.setAttribute("data-um-sec", s ? s.k : f);
    if (isGame(f)) H.classList.add("um-game");
    var cont = $(".container"), nav = $(".container > ul.nav");
    var t = $(".mback_center h1, .mtitle h1, .mback .mtitle", fo) || $("h1");
    var title = s ? s.n : t ? t.textContent.trim() : d.title;
    var wrap = el("div", "", proscenio(f, title, "", false)), hero = wrap.firstChild, ref = nav ? nav.nextSibling : cont.firstChild;
    while (wrap.firstChild) cont.insertBefore(wrap.firstChild, ref);
    if (nav) nav.classList.add("um-nav-ff");
    var fx = hero.getAttribute("data-fx");
    if (fx) fxOn(hero, fx, 0.7);
    $$("ol.big_list > li", fo).forEach(function (li, i) {
      var aa = $(".aa", li);
      if (aa) aa.setAttribute("data-n", ROMAN[i + 1] || String(i + 1));
      if (!$(".bb h3 a", li)) li.classList.add("um-li-empty");
    });
    if (f === S.tomo) {
      var bk = el("div", "um-book-inline", "");
      cont.insertBefore(bk, hero.nextSibling);
      renderBook(bk, location.hash.replace(/^#c-/, ""));
      H.classList.add("um-p-book");
    }
    if (f === S.libro) landFilter(fo);
  }
  /* nei fascicoli approvati: sfoglia per Origine */
  function landFilter(fo) {
    var rows = $$("ol.big_list > li", fo).filter(function (li) { return $(".bb h3 a", li); });
    if (!rows.length) return;
    var cnt = {};
    rows.forEach(function (li) {
      var t = norm((($(".bb .desc", li) || {}).textContent || "") + " " + (($(".bb h3", li) || {}).textContent || ""));
      var p = PATRIE.filter(function (x) { return x.re.test(t); })[0];
      var key = p ? p.k : "altro";
      li.setAttribute("data-c", key);
      if (p) li.style.setProperty("--c", p.c);
      cnt[key] = (cnt[key] || 0) + 1;
    });
    var bar = el("div", "um-filter", '<span class="um-k">Sfoglia per Origine</span><button type="button" class="on" data-c="">Tutti <em>' + rows.length + "</em></button>" +
      PATRIE.filter(function (p) { return cnt[p.k]; }).map(function (p) { return '<button type="button" data-c="' + p.k + '" style="--c:' + p.c + '"><i class="um-dot"></i>' + esc(p.n) + " <em>" + cnt[p.k] + "</em></button>"; }).join("") +
      (cnt.altro ? '<button type="button" data-c="altro">Senza Origine <em>' + cnt.altro + "</em></button>" : ""));
    fo.parentNode.insertBefore(bar, fo);
    bar.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      var v = b.getAttribute("data-c");
      $$("button", bar).forEach(function (x) { x.classList.toggle("on", x === b); });
      rows.forEach(function (li) { li.style.display = !v || li.getAttribute("data-c") === v ? "" : "none"; });
    });
  }
  /* ======================================================================
     LO SCHEDARIO: lettura dei fascicoli, registro dei personaggi, la pagina del fascicolo
     (sistema: Orbite. Dodici azioni, Ranghi, Pressione, Esposizione, Cicatrici, talenti, poteri)
     ====================================================================== */
  var KEYS = {
    "nome": "nome", "nome completo": "nome", "maschera": "maschera", "nome in codice": "maschera", "nome da eroe": "maschera", "alias": "maschera", "nome di battaglia": "maschera",
    "eta": "eta", "origine": "patria", "natura": "patria", "astro": "astro", "pianeta": "astro", "satellite": "astro", "casa": "casa", "mestiere": "mestiere", "lavoro": "mestiere", "volto riflesso": "mestiere",
    "ruolo": "ruolo", "archetipo": "ruolo", "classe": "ruolo", "squadra": "squadra", "copertura": "copertura", "anello": "anello", "quartiere": "anello",
    "prestavolto": "volto", "volto": "volto", "ritratto": "ritratto", "immagine": "ritratto", "avatar": "ritratto",
    "giocatore": "giocatore", "interpretato da": "giocatore", "citazione": "citazione", "motto": "citazione",
    "luce": "luce", "pressione": "pressione", "stress": "pressione", "esposizione": "esposizione", "cicatrici": "cicatrici", "traumi": "cicatrici",
    "talenti": "talenti", "talento": "talenti", "abilita speciali": "talenti", "potere": "potere", "poteri in breve": "potere", "colpi": "colpi", "mosse": "colpi",
    "limite": "limite", "debolezza": "limite", "talismano": "talismano", "moodboard": "mood",
    "aspetto": "aspetto", "aspetto fisico": "aspetto", "carattere": "carattere", "storia": "storia", "poteri": "poteri", "segreti": "segreti", "legami": "legami", "note": "note"
  };
  var LONG = { aspetto: 1, carattere: 1, storia: 1, poteri: 1, segreti: 1, legami: 1, note: 1 };
  var TEXTS = [["aspetto", "Aspetto"], ["carattere", "Carattere"], ["storia", "Storia"], ["poteri", "Poteri"], ["segreti", "Segreti"], ["legami", "Legami"], ["note", "Note"]];

  function postBody(p) { return $("table.color > tbody > tr:last-child > td", p) || $("table.color td", p); }
  function textLines(node) {
    var c = node.cloneNode(true);
    $$(".um-raw", c).forEach(function (r) { r.remove(); });
    $$("img", c).forEach(function (i) { i.replaceWith(" " + (i.getAttribute("src") || "") + " "); });
    $$("a[href]", c).forEach(function (a) { if (/^https?:/.test(a.getAttribute("href")) && /^https?:\/\//.test(a.textContent.trim())) a.replaceWith(a.getAttribute("href")); });
    $$("br", c).forEach(function (b) { b.replaceWith("\n"); });
    $$("p,div,li,tr,h1,h2,h3,h4,blockquote,table", c).forEach(function (e) { e.append("\n"); });
    return c.textContent.split("\n");
  }
  function parseSheet(td, title) {
    var c = { st: {}, text: {} }, cur = null;
    textLines(td).forEach(function (raw) {
      var line = raw.replace(/ /g, " ").trim();
      var m = line.match(/^([^:]{2,32}?)\s*:\s*(.*)$/), key = null;
      if (m && !/https?$/i.test(m[1])) {
        var k = norm(m[1]).replace(/^[\s\-•*]+/, "");
        if (KEYS[k]) key = KEYS[k];
        else if (SK[k] || SK_ALIAS[k]) key = "st:" + (SK[k] ? k : SK_ALIAS[k]);
      }
      if (key) {
        cur = null;
        var val = m[2].trim();
        if (/^\(.*\)$/.test(val)) val = "";
        if (key.indexOf("st:") === 0) { var n0 = parseInt(val, 10); if (!isNaN(n0)) c.st[key.slice(3)] = Math.max(0, Math.min(4, n0)); return; }
        if (LONG[key]) { cur = key; c.text[key] = val ? [val] : []; return; }
        c[key] = val;
        return;
      }
      if (!cur) return;
      if (!line) { if (c.text[cur].length) c.text[cur].push(""); return; }
      c.text[cur].push(line);
    });
    if (c.ritratto) { var u = c.ritratto.match(/https?:\/\/\S+/); c.ritratto = u ? u[0] : ""; }
    if (!c.nome) c.nome = title || "Senza nome";
    return finish(c);
  }

  /* "Scherma 11, Atletica 10" -> [{n, v, s}] */
  function plainList(t) {
    return String(t || "").split(/\s*[,;|]\s*(?![^()]*\))/).map(function (x) { return x.trim(); }).filter(function (x) { return x && !/^(nessun[oa]?|-|—|\(.*\))$/i.test(x); });
  }
  function nOf(v, max) { var n = parseInt(String(v == null ? "" : v).replace(/[^\d-]/g, ""), 10); return isNaN(n) ? 0 : Math.max(0, Math.min(max, n)); }
  function finish(c) {
    c.st = c.st || {};
    var t = norm(c.patria || "");
    var o = PATRIE.filter(function (p) { return p.re.test(t); })[0];
    if (!o && c.astro) o = PK.acceso;
    if (!o && c.casa) o = PK.erede;
    c.ok = o ? o.k : "";
    c.pa = c.ok;
    var r = ruoloOf(c.ruolo);
    c.rk = r ? r.k : "";
    var a = astroOf(c.astro);
    c.ak = a ? a.k : "";
    var ca = casaOf(c.casa);
    c.ck = ca ? ca.k : "";
    var tot = 0;
    STATS.forEach(function (s) { tot += c.st[s[0]] || 0; });
    c.tot = tot;
    c.rg = rangoDi(tot);
    c.pr = nOf(c.pressione, 9);
    c.ex = nOf(c.esposizione, 4);
    c.lu = nOf(c.luce, 99);
    c.sc = plainList(c.cicatrici);
    c.tal = plainList(c.talenti).map(function (x) { return talentOf(x) || { n: x, u: "", e: "", r: "" }; });
    c.cp = plainList(c.colpi);
    c.mb = String(c.mood || "").match(/https?:\/\/\S+/g) || [];
    return c;
  }
  function ruoloIcon(k) { return '<svg class="um-i hc-ri" viewBox="0 0 24 24" aria-hidden="true">' + (RICON[k] || IC.star) + "</svg>"; }
  var RICON = {
    face: '<path d="M3 12c2-3 4.5-4 6-4 1 0 2 .6 3 1.4C13 8.6 14 8 15 8c1.5 0 4 1 6 4-2 3-5 5-9 5s-7-2-9-5z"/><path d="M3 12h18"/>',
    glitch: '<path d="M8 6 3 12l5 6M16 6l5 6-5 6"/><path d="M13.5 4.5 10.5 19.5"/>',
    ghost: '<path d="M2 9c3-2 6-2 10 0 4-2 7-2 10 0-.5 4-2.5 7-5 7-2 0-3-2-5-2s-3 2-5 2c-2.5 0-4.5-3-5-7z"/><circle cx="7.5" cy="11" r="1.3"/><circle cx="16.5" cy="11" r="1.3"/>',
    striker: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    driver: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.4"/><path d="M3.6 10.4c3 .9 5.3 1.4 6.1 1.6M20.4 10.4c-3 .9-5.3 1.4-6.1 1.6M12 14.4V21"/>',
    gadget: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
    mastermind: '<path d="M3.5 18 2.5 7.5l5 4 4.5-7 4.5 7 5-4-1 10.5z"/><path d="M3.5 21h17"/>',
    medium: '<path d="M2 12c2.6-4.4 6-6.6 10-6.6S19.4 7.6 22 12c-2.6 4.4-6 6.6-10 6.6S4.6 16.4 2 12Z"/><circle cx="12" cy="12" r="3"/><path d="M5 21c2-1.4 4.4-2 7-2s5 .6 7 2"/>',
    guardian: '<path d="M12 3l8 3v6c0 5-3.5 8.2-8 9-4.5-.8-8-4-8-9V6Z"/><path d="M12 9v6M9 12h6"/>',
    hunter: '<path d="M15.5 3.5A8.5 8.5 0 1 0 20.5 16a7 7 0 0 1-5-12.5Z"/><path d="M8 16 18.5 5.5M15 5h3.5v3.5"/>'
  };
  function astroCol(c) { var a = ASK[c.ak], h = CK[c.ck], r = RKK[c.rk], o = PK[c.ok]; return (a && a.c) || (h && h.c) || (r && r.c) || (o && o.c) || "var(--or)"; }
  function origName(c) {
    if (!c) return "";
    var o = PK[c.ok];
    if (!o) return c.patria || "";
    if (c.ok === "acceso" && ASK[c.ak]) return accW(c) + (c.ak === "sole" ? " del " : c.ak === "luna" ? " della " : " di ") + ASK[c.ak].n;
    if (c.ok === "acceso") return accW(c);
    if (c.ok === "erede" && CK[c.ck]) return "Erede " + (c.ck === "sole" ? "del " : c.ck === "luna" ? "della " : "di ") + CK[c.ck].n;
    if ((c.ok === "umano" || c.ok === "riflesso") && c.mestiere) return c.mestiere.replace(/\s*[(,].*$/, "").trim() || o.n;
    return o.n;
  }
  /* Acceso o Accesa: come e' scritto nel campo Origine */
  function accW(c) { return /accesa/.test(norm(c && c.patria)) ? "Accesa" : "Acceso"; }
  function profName(c) { var r = RKK[c.rk]; return r ? r.n : c.ruolo || ""; }
  function subLine(c) { return [c.maschera && !/^\(/.test(c.maschera) ? "«" + c.maschera + "»" : "", profName(c), origName(c)].filter(Boolean).join(" · "); }
  function hasStats(c) { return c && c.tot > 0; }
  /* il valore di un attributo: quante delle sue azioni hanno almeno un pallino (serve a resistere) */
  function attrVal(c, ak) { var A = ATTR.filter(function (x) { return x[0] === ak; })[0], v = 0; if (A && c) A[3].forEach(function (k) { if (c.st[k[0]]) v++; }); return v; }

  function topicRows(doc) {
    return $$("ol.big_list > li", doc).map(function (li) {
      var a = $(".bb h3 a", li) || $("h3 a", li);
      if (!a) return null;
      var t = param("t", a.getAttribute("href")) || ((li.className.match(/\bt(\d{5,})\b/) || [])[1]);
      var mm = li.className.match(/\bm(\d+)\b/), au = $(".xx a", li);
      return { tid: t, title: a.textContent.trim(), desc: (($(".bb .desc", li) || $(".bb h4", li) || {}).textContent || "").trim(), uid: mm ? mm[1] : "", nick: au ? au.textContent.trim() : "" };
    }).filter(function (x) { return x && x.tid; });
  }
  var regP = null;
  function registry(force) {
    if (!S.libro) return Promise.resolve({ byUser: {}, byNick: {}, list: [] });
    if (!force) { var r = store.get("reg3", 6e5); if (r) return Promise.resolve(r); }
    if (regP && !force) return regP;
    regP = getDoc("/?f=" + S.libro).then(function (doc) {
      var reg = { byUser: {}, byNick: {}, list: [] };
      function add(rows) {
        rows.forEach(function (x) {
          if (reg.list.some(function (y) { return y.tid === x.tid; })) return;
          reg.list.push(x);
          (reg.byUser[x.uid] = reg.byUser[x.uid] || []).push(x);
          (reg.byNick[norm(x.nick)] = reg.byNick[norm(x.nick)] || []).push(x);
        });
      }
      add(topicRows(doc));
      var steps = [];
      $$('a[href*="st="]', doc).forEach(function (a) { var s = +param("st", a.getAttribute("href")); if (s && steps.indexOf(s) < 0) steps.push(s); });
      return Promise.all(steps.slice(0, 8).map(function (s) { return getDoc("/?f=" + S.libro + "&st=" + s).catch(function () { return null; }); }))
        .then(function (docs) { docs.forEach(function (x) { if (x) add(topicRows(x)); }); store.set("reg3", reg); return reg; });
    }).catch(function () { return { byUser: {}, byNick: {}, list: [] }; });
    return regP;
  }
  var shP = {};
  function sheet(tid, force) {
    if (!force) { var s = store.get("s3:" + tid, 6e5); if (s) return Promise.resolve(s); }
    if (shP[tid] && !force) return shP[tid];
    shP[tid] = getDoc("/?t=" + tid).then(function (doc) {
      var p = $("li.post", doc), h1 = $(".mback_center h1", doc) || $(".mtitle h1", doc);
      var c = p ? parseSheet(postBody(p), h1 ? h1.textContent.trim() : "") : finish({ nome: "?", st: {}, text: {} });
      c.tid = tid;
      store.set("s3:" + tid, c);
      return c;
    }).catch(function () { return null; });
    return shP[tid];
  }

  /* ---------- pezzi della scheda ---------- */
  /* ogni riga scritta nella scheda è un paragrafo */
  function paras(lines) {
    return (lines || []).filter(function (l) { return l && l.trim(); }).map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("");
  }
  function charCol(c) { return astroCol(c); }
  function oval(c, cls) {
    var ini = String(c.nome || "?").trim().charAt(0);
    return '<span class="um-oval' + (cls ? " " + cls : "") + (c.ritratto ? "" : " um-oval-0") + '" style="--c:' + charCol(c) + '">' +
      (c.ritratto ? '<img src="' + esc(c.ritratto) + '" alt="" loading="lazy">' : "<b>" + esc(ini) + "</b>") + "</span>";
  }
  /* ---------- l'aura dietro il ritratto: una per Ruolo, come le classi del Grishaverse (SVG animato, leggero) ---------- */
  var FXR = (function () {
    function f(n) { return (Math.round(n * 10) / 10).toString(); }
    function pol(r, a) { a = (a - 90) * Math.PI / 180; return [r * Math.cos(a), r * Math.sin(a)]; }
    function ring(n, fn) { var s = ""; for (var i = 0; i < n; i++) s += fn(i, i * 360 / n); return s; }
    var S = 'fill="none" stroke="currentColor"';
    return {
      /* Face: petali e scintille che girano come flash dei fotografi */
      face: function () { return '<g class="fx-rot-slow">' + ring(10, function (i, a) { var p = pol(84, a); return '<path class="fx-glint" style="animation-delay:' + (i * .7) + 's" transform="translate(' + f(p[0]) + " " + f(p[1]) + ')" d="M0 -7 1.6 -1.6 7 0 1.6 1.6 0 7 -1.6 1.6 -7 0 -1.6 -1.6Z" fill="currentColor"/>'; }) + '</g><circle r="70" ' + S + ' stroke-width=".7" stroke-dasharray="2 5" class="fx-rot-rev"/>'; },
      /* Glitch: righe di scansione e cornici che saltano */
      glitch: function () { var s = ""; for (var i = 0; i < 9; i++) s += '<rect class="fx-scan" style="animation-delay:' + (i * .23).toFixed(2) + 's" x="-96" y="' + (-80 + i * 20) + '" width="' + (40 + (i * 37) % 120) + '" height="2" fill="currentColor"/>'; return s + '<rect x="-80" y="-80" width="160" height="160" ' + S + ' stroke-width=".8" class="fx-jit"/><rect x="-74" y="-86" width="160" height="160" ' + S + ' stroke-width=".5" opacity=".5" class="fx-jit2"/>'; },
      /* Ghost: fumo che gira lento */
      ghost: function () { return '<g class="fx-smoke">' + ring(6, function (i, a) { var p = pol(72, a), q = pol(96, a + 30); return '<path d="M' + f(p[0]) + " " + f(p[1]) + "Q" + f(q[0]) + " " + f(q[1]) + " " + f(pol(70, a + 60)[0]) + " " + f(pol(70, a + 60)[1]) + '" ' + S + ' stroke-width="6" stroke-linecap="round" opacity=".32" style="animation-delay:' + i + 's"/>'; }) + "</g>"; },
      /* Striker: un fulmine e i colpi che pulsano */
      striker: function () { return '<g class="fx-pulse">' + [60, 78, 94].map(function (r, i) { return '<circle r="' + r + '" ' + S + ' stroke-width="1.2" class="fx-ripple" style="animation-delay:' + (i * .9) + 's"/>'; }).join("") + '</g><path class="fx-flame" d="M8 -98 -6 -74h10l-4 18 16 -26H4l8 -16Z" fill="currentColor"/>'; },
      /* Driver: scie di velocita' */
      driver: function () { var s = ""; for (var i = 0; i < 8; i++) s += '<path class="fx-dash" style="animation-delay:' + (i * .31).toFixed(2) + 's" d="M-100 ' + (-70 + i * 20) + 'H' + (-40 + (i * 29) % 70) + '" ' + S + ' stroke-width="1.6" stroke-linecap="round"/>'; return s + '<circle r="88" ' + S + ' stroke-width=".7" stroke-dasharray="14 8" class="fx-rot"/>'; },
      /* Gadget: un ingranaggio e un anello che girano al contrario */
      gadget: function () { return '<g class="fx-rot">' + ring(18, function (i, a) { var p = pol(86, a), q = pol(96, a); return '<path d="M' + f(p[0]) + " " + f(p[1]) + "L" + f(q[0]) + " " + f(q[1]) + '" ' + S + ' stroke-width="3"/>'; }) + '<circle r="86" ' + S + ' stroke-width="1.2"/></g><circle r="72" ' + S + ' stroke-width=".7" stroke-dasharray="1 4" class="fx-rot-rev"/>'; },
      /* Mastermind: una scacchiera di punti collegati come un piano sulla lavagna */
      mastermind: function () { var pts = [[-70, -60], [-20, -88], [50, -70], [86, -10], [60, 60], [-10, 88], [-80, 40]], s = ""; pts.forEach(function (p, i) { var q = pts[(i + 2) % pts.length]; s += '<path class="fx-thread" d="M' + p[0] + " " + p[1] + "L" + q[0] + " " + q[1] + '" ' + S + ' stroke-width=".8"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.6" fill="currentColor" class="fx-twinkle" style="animation-delay:' + (i * .5) + 's"/>'; }); return s; },
      /* Medium: onde concentriche e un occhio */
      medium: function () { return '<g class="fx-pulse">' + [50, 68, 86].map(function (r, i) { return '<circle r="' + r + '" ' + S + ' stroke-width="1" class="fx-ripple" style="animation-delay:' + (i * 1.4) + 's"/>'; }).join("") + '</g><g class="fx-rot-slow">' + ring(3, function (i, a) { var p = pol(92, a); return '<circle class="fx-bubble" cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" r="3" ' + S + ' stroke-width=".9" style="animation-delay:' + i * 2 + 's"/>'; }) + "</g>"; },
      /* Guardian: raggi di sole che respirano */
      guardian: function () { return '<g class="fx-rot-slow">' + ring(24, function (i, a) { var p = pol(78, a), q = pol(i % 2 ? 90 : 98, a); return '<path d="M' + f(p[0]) + " " + f(p[1]) + "L" + f(q[0]) + " " + f(q[1]) + '" ' + S + ' stroke-width="' + (i % 2 ? 1 : 1.8) + '"/>'; }) + '</g><circle r="70" ' + S + ' stroke-width="1" class="fx-glow"/>'; },
      /* Hunter: le fasi della luna intorno, e le stelle */
      hunter: function () { return '<g class="fx-rot-slow">' + ring(8, function (i, a) { var p = pol(88, a), k = Math.cos(i / 8 * 2 * Math.PI) * 6; return '<g transform="translate(' + f(p[0]) + " " + f(p[1]) + ')"><circle r="6" ' + S + ' stroke-width=".9"/><path d="M0 -6A6 6 0 0 1 0 6A' + f(Math.abs(k)) + ' 6 0 0 ' + (k > 0 ? 0 : 1) + ' 0 -6Z" fill="currentColor"/></g>'; }) + "</g>" + ring(9, function (i, a) { var p = pol(70 + (i % 3) * 6, a + 20); return '<circle cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" r="1.1" fill="currentColor" class="fx-twinkle" style="animation-delay:' + (i * .6) + 's"/>'; }); }
    };
  })();
  function fxFor(c) {
    var k = c && c.rk && FXR[c.rk] ? c.rk : "";
    return k ? '<span class="hc-fxw hc-fx-' + k + '" aria-hidden="true"><svg class="hc-fx" viewBox="-100 -100 200 200" aria-hidden="true" focusable="false">' + FXR[k]() + "</svg></span>" : "";
  }
  /* ---------- le azioni in tessere, come nel Protocollo Angel di Spyiconic ---------- */
  function pips(n, max) { var s = ""; for (var i = 1; i <= max; i++) s += '<i class="' + (i <= n ? "on" : "") + '"></i>'; return s; }
  function statGrid(c, mini) {
    var cols = "";
    ATTR.forEach(function (A) {
      var rows = "", rating = 0;
      A[3].forEach(function (k) {
        var n = c.st[k[0]] || 0;
        if (n > 0) rating++;
        rows += mini
          ? '<span title="' + esc(k[2] + " " + n + " · " + k[3]) + '"><em>' + k[1] + "</em><u>" + pips(n, 4) + "</u></span>"
          : '<div class="hc-act' + (n ? "" : " is-zero") + '" title="' + esc(k[4]) + '"><span><b>' + k[2] + "</b><small>" + k[3] + "</small></span><u>" + pips(n, 4) + "</u><strong>" + n + "</strong></div>";
      });
      cols += mini
        ? '<div class="hc-at" data-a="' + A[0] + '"><b>' + A[1] + "<i>" + rating + "</i></b>" + rows + "</div>"
        : '<section class="hc-attr" data-a="' + A[0] + '"><header><b>' + A[1] + "</b><small>" + A[2] + '</small><span class="hc-rating" title="Valore dell&rsquo;attributo, per resistere: le azioni con almeno un pallino">' + rating + "</span></header>" + rows + "</section>";
    });
    return mini ? '<div class="hc-mini">' + cols + "</div>" : '<div class="hc-attrs">' + cols + "</div>";
  }
  function meters(pr, ex, mini) {
    function m(lbl, n, max, cls, note) {
      return '<div class="hc-meter ' + cls + (n >= max ? " is-full" : "") + '" title="' + lbl + ": " + n + "/" + max + '"><span>' + lbl + "</span><u>" + pips(n, max) + "</u><b>" + n + "<small>/" + max + "</small></b>" + (note && !mini ? "<em>" + note + "</em>" : "") + "</div>";
    }
    return '<div class="hc-meters' + (mini ? " is-mini" : "") + '">' +
      m("Pressione", pr, 9, "is-pr", pr >= 9 ? "Crollo: arriva una cicatrice" : "Si spende per spingersi oltre e per resistere") +
      m("Esposizione", ex, 4, "is-ex", ex >= 4 ? "Identità bruciata: tutti sanno chi sei" : "Quanto la tua vita di giorno è a rischio") + "</div>";
  }
  function rankBar(c) {
    var r = c.rg || rangoDi(c.tot || 0), w = Math.round(Math.min(MAXPALL, c.tot || 0) / MAXPALL * 100);
    return '<div class="hc-rank"><span class="hc-rank-n"><small>Rango ' + ROMAN[(r.i || 0) + 1] + "</small><b>" + esc(r.n) + "</b><em>" + esc(r.t) + '</em></span><span class="hc-rank-b"><i style="width:' + w + '%"></i>' + RANGHI.map(function (x, i) { return '<em style="left:' + Math.round(x.da / MAXPALL * 100) + '%" title="' + esc(x.n) + '"></em>'; }).join("") + '</span><span class="hc-rank-t"><b>' + (c.tot || 0) + "</b>/" + MAXPALL + " pallini" + (c.lu ? " · <b>" + c.lu + "</b> Luce" : "") + "</span></div>";
  }
  /* il fascicolo diventa una pagina dello Schedario */
  function goldPage(c, approved, author) {
    var col = charCol(c), o = PK[c.ok], O = OKK[c.ok], r = RKK[c.rk], a = ASK[c.ak], h = CK[c.ck];
    var chips = [["Origine", origName(c)], ["Ruolo", profName(c)], ["Squadra", c.squadra], ["Anello", c.anello], ["Età", c.eta], ["Copertura", c.copertura]]
      .filter(function (x) { return x[1] && !/\/|^\(/.test(x[1]); }).map(function (x) { return "<span><small>" + x[0] + "</small>" + esc(x[1]) + "</span>"; }).join("");
    var pow = "";
    if (O) pow += '<div class="hc-dono" style="--c:' + O.c + '"><p class="um-k">' + esc(O.n) + " · " + esc(O.dono[0]) + "</p><p>" + esc(O.dono[1]) + "</p></div>";
    if (a) pow += '<div class="hc-dono" style="--c:' + a.c + '"><p class="um-k">' + a.g + " " + esc(a.n) + " · " + esc(a.fam) + "</p><p>" + esc(a.pot) + ".</p></div>";
    if (h) pow += '<div class="hc-dono" style="--c:' + h.c + '"><p class="um-k">' + h.g + " Casa " + (h.k === "sole" ? "del " : h.k === "luna" ? "della " : "di ") + esc(h.n) + "</p><p>" + esc(h.art) + ". «" + esc(h.motto) + "»</p></div>";
    var kv = [["Potere", c.potere], ["Limite", c.limite], ["Talismano", c.talismano]].filter(function (x) { return x[1] && !/^\(/.test(x[1]); });
    if (kv.length) pow += '<dl class="hc-kv">' + kv.map(function (x) { return "<div><dt>" + x[0] + "</dt><dd>" + esc(x[1]) + "</dd></div>"; }).join("") + "</dl>";
    if (c.cp.length) pow += '<p class="um-k">I Colpi</p><div class="hc-colpi">' + c.cp.map(function (x) { return "<span>" + icon("bolt") + esc(x) + "</span>"; }).join("") + "</div>";
    var tal = c.tal.length ? '<div class="hc-tals">' + c.tal.map(function (t) { var rr = RKK[t.r]; return '<div class="hc-tal" style="--c:' + (rr ? rr.c : col) + '"><b>' + esc(t.n) + "</b>" + (t.u ? "<small>" + esc(t.u) + "</small>" : "") + (t.e ? "<p>" + esc(t.e) + "</p>" : "") + "</div>"; }).join("") + "</div>" : '<p class="um-empty">Nessun talento indicato.</p>';
    var scars = "";
    for (var i = 0; i < 4; i++) scars += '<span class="' + (c.sc[i] ? "on" : "") + '">' + (c.sc[i] ? esc(c.sc[i]) : "&mdash;") + "</span>";
    var texts = TEXTS.filter(function (t) { return c.text[t[0]] && c.text[t[0]].join("").trim(); });
    if (c.mb.length) texts.push(["mood", "Moodboard"]);
    var tabs = texts.length ? '<section class="um-gp-tx"><nav>' + texts.map(function (t, i) { return '<button type="button" class="' + (i ? "" : "on") + '" data-tx="' + t[0] + '">' + t[1] + "</button>"; }).join("") + "</nav>" +
      texts.map(function (t, i) { return '<div class="um-gp-tp' + (i ? "" : " on") + '" data-tx="' + t[0] + '">' + (t[0] === "mood" ? '<div class="hc-mood">' + c.mb.slice(0, 9).map(function (u) { return '<span style="background-image:url(\'' + esc(u) + '\')"></span>'; }).join("") + "</div>" : paras(c.text[t[0]])) + "</div>"; }).join("") + "</section>" : "";
    return '<article class="um-gp hc-gp' + (c.rk ? " hc-r-" + c.rk : "") + '" style="--c:' + col + ";--rc:" + (r ? r.c : col) + '">' +
      '<header class="um-gp-h"><span class="hc-portrait">' + fxFor(c) + oval(c, "um-oval-xl") + (r ? '<span class="hc-badge" title="' + esc(r.n + ": " + r.t) + '">' + ruoloIcon(r.k) + "</span>" : "") + "</span>" +
      '<div class="um-gp-t"><p class="um-k">' + (approved ? "Fascicolo approvato" : "Fascicolo in revisione") + " <i>✦</i> " + esc(o ? (c.ok === "acceso" ? accW(c) : o.n) : c.patria || "Origine da scegliere") + "</p>" +
      "<h2>" + esc(c.nome) + "</h2>" + (c.maschera && !/^\(/.test(c.maschera) ? '<p class="um-gp-ti">alias «' + esc(c.maschera) + "»</p>" : "") +
      '<div class="um-chips">' + chips + "</div>" +
      (c.citazione ? '<p class="um-gp-q">« ' + esc(c.citazione.replace(/^[«"“]|[»"”]$/g, "")) + " »</p>" : "") +
      (r ? '<p class="um-gp-v"><b>' + esc(r.n) + "</b> " + esc(r.t) + "</p>" : "") + rankBar(c) + "</div>" +
      (approved ? '<span class="um-wax" title="Timbrato dallo staff">' + emblem() + "<small>approvato</small></span>" : '<span class="um-wax um-wax-0" title="In revisione">' + emblem() + "<small>in revisione</small></span>") + "</header>" +
      '<div class="um-gp-g"><section class="um-gp-a"><h3 class="um-gp-k">Le azioni</h3>' + (hasStats(c) ? statGrid(c) : '<p class="um-empty">Nessuna azione indicata: si parte con 8 pallini.</p>') +
      meters(c.pr, c.ex) + '<div class="hc-scars" title="Alla quarta cicatrice il personaggio esce di scena"><span class="um-k">Cicatrici</span>' + scars + "</div></section>" +
      '<section class="um-gp-s"><h3 class="um-gp-k">Il potere</h3>' + (pow || '<p class="um-empty">Nessun potere: e va benissimo.</p>') + '<h3 class="um-gp-k um-gp-k2">I talenti</h3>' + tal + "</section></div>" + tabs +
      '<footer class="um-gp-f">' + [["Prestavolto", c.volto], ["Interpretato da", c.giocatore], ["Scritto da", author]].filter(function (x) { return x[1]; }).map(function (x) { return "<span><small>" + x[0] + "</small>" + esc(x[1]) + "</span>"; }).join("") + "</footer></article>";
  }

  function bindTabs(root) {
    root.addEventListener("click", function (e) {
      var b = e.target.closest(".um-gp-tx nav button");
      if (!b) return;
      var box = b.closest(".um-gp-tx"), k = b.getAttribute("data-tx");
      $$("nav button", box).forEach(function (x) { x.classList.toggle("on", x === b); });
      $$(".um-gp-tp", box).forEach(function (x) { x.classList.toggle("on", x.getAttribute("data-tx") === k); });
    });
  }
  /* ======================================================================
     LE GIOCATE: messaggi con il personaggio accanto, i dadi di Orbite (d6, Forged in the Dark),
     Pressione, Esposizione, Cicatrici, orologi e il Marsupio (i tag a portata di clic)
     ====================================================================== */
  function Giocata() { this.pg = {}; this.order = []; this.clocks = {}; }
  Giocata.prototype.get = function (c, key, name) {
    if (!this.pg[key]) {
      this.pg[key] = { key: key, c: c, name: name, pr: c ? c.pr || 0 : 0, ex: c ? c.ex || 0 : 0, sc: c ? (c.sc || []).slice() : [], luce: 0, known: !!c };
      this.order.push(key);
    }
    return this.pg[key];
  };
  function dieSVG(v, cls) {
    var P = { 1: [[50, 50]], 2: [[30, 30], [70, 70]], 3: [[28, 28], [50, 50], [72, 72]], 4: [[30, 30], [70, 30], [30, 70], [70, 70]], 5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]], 6: [[30, 26], [70, 26], [30, 50], [70, 50], [30, 74], [70, 74]] }[v] || [];
    return '<svg class="um-die hc-d6' + (cls ? " " + cls : "") + '" viewBox="0 0 100 100" aria-label="' + v + '"><rect x="6" y="6" width="88" height="88" rx="18"/>' + P.map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="8"/>'; }).join("") + "</svg>";
  }
  function rollHTML(title, meta, dice, res, note) {
    return '<span class="um-roll um-roll-' + res[0] + '"><span class="um-roll-h"><b>' + esc(title) + "</b>" + (meta ? "<em>" + meta + "</em>" : "") + "</span>" +
      '<span class="um-roll-d">' + dice + "</span>" +
      '<span class="um-roll-o"><strong>' + res[1] + "</strong><small>" + res[2] + "</small>" + (note ? '<small class="um-roll-n">' + note + "</small>" : "") + "</span></span>";
  }
  function clockHTML(name, v, m) {
    return '<span class="um-oro">' + clockSVG(v, m) + '<span><b>' + esc(name) + "</b><small>" + v + "/" + m + (v >= m ? " · è successo" : "") + "</small></span></span>";
  }
  var POS = { controllata: ["controllata", "Puoi ritentare, o accettare una conseguenza leggera."], rischiosa: ["rischiosa", "Arriva una conseguenza vera: un danno, una complicazione o una posizione peggiore."], disperata: ["disperata", "Arriva una conseguenza grave."] };
  var EFF = { scarso: "effetto scarso", standard: "effetto standard", grande: "effetto grande" };
  var TAG = /\[(tiro|resistere|pressione|esposizione|cicatrice|orologio|luce|pg)\b([^\]\n]{0,120})\]/gi;
  function applyTag(kind, args, ctx) {
    var p = ctx.p, c = p.c, tk = String(args || "").replace(/ /g, " ").trim(), m;
    kind = kind.toLowerCase();
    if (kind === "pg") return "";
    if (kind === "tiro" || kind === "resistere") {
      var pos = "rischiosa", eff = "standard", mod = 0, words = [];
      tk.split(/\s+/).filter(Boolean).forEach(function (t) {
        var x = norm(t);
        if (POS[x]) pos = x;
        else if (EFF[x]) eff = x;
        else if ((m = t.match(/^([+-]\d)d?$/i))) mod += +m[1];
        else if (x) words.push(t);
      });
      var name = words.join(" "), ab = findAbil(name), A = null, base = 0, label = name || "Tiro";
      if (kind === "resistere") {
        A = ATTR.filter(function (x) { return norm(x[1]) === norm(name) || x[0] === norm(name); })[0] || ATTR[0];
        base = c ? attrVal(c, A[0]) : 0;
        label = "Resistere con " + A[1];
      } else if (ab) { base = c ? c.st[ab.s] || 0 : 0; label = ab.n; }
      var n = base + mod, zero = n <= 0, k = zero ? 2 : Math.min(8, n), dice = [];
      for (var i = 0; i < k; i++) dice.push(1 + Math.floor(ctx.rnd() * 6));
      var best = zero ? Math.min.apply(null, dice) : Math.max.apply(null, dice), sixes = dice.filter(function (x) { return x === 6; }).length, crit = !zero && sixes >= 2;
      var shown = dice.map(function (v) { return dieSVG(v, (zero ? v === best : v === best) ? (best === 6 ? "hi" : best <= 3 ? "lo" : "mid") : "x"); }).join("");
      var meta = (kind === "resistere" ? A[1] + " " + base : (ab ? ab.n + " " + base : "nessuna azione")) + (mod ? " · " + (mod > 0 ? "+" : "") + mod + "d" : "") + (zero ? " · zero dadi: due, il più basso" : "");
      if (kind === "resistere") {
        var cost = crit ? -1 : 6 - best;
        if (p && c) p.pr = Math.max(0, Math.min(9, p.pr + cost));
        return rollHTML(label, meta, shown, [crit ? "crit" : cost <= 1 ? "ok" : "mix", crit ? "Critico: togli 1 Pressione" : cost <= 0 ? "Non costa niente" : "Costa " + cost + " Pressione", "La conseguenza si riduce o sparisce." + (p && c ? " Pressione " + p.pr + "/9." : "") + (p && p.pr >= 9 ? " Crollo: arriva una cicatrice." : "")], "");
      }
      var res = crit ? ["crit", "Critico", "Riesce con " + EFF[eff].replace("effetto ", "effetto più che ") + ": un vantaggio in più."]
        : best === 6 ? ["ok", "Riuscito", "Va come volevi, con " + EFF[eff] + "."]
        : best >= 4 ? ["mix", "Riuscito, ma…", "Ottieni quello che volevi, con una complicazione. Posizione " + POS[pos][0] + "."]
        : ["ko", "Fallito", POS[pos][1]];
      if (pos === "disperata" && p) p.luce += 1;
      return rollHTML(label, meta + " · " + POS[pos][0] + " · " + EFF[eff], shown, res, pos === "disperata" ? "Posizione disperata: +1 Luce, comunque vada." : "");
    }
    if (kind === "pressione") {
      m = tk.match(/([+-]?\s*\d+)\s*(.*)$/);
      var dp = m ? +m[1].replace(/\s/g, "") : 1, why = m ? m[2].trim() : tk;
      if (p) p.pr = Math.max(0, Math.min(9, p.pr + dp));
      return '<span class="um-chip hc-chip-pr">' + icon("bolt") + "Pressione " + (dp >= 0 ? "+" : "") + dp + (why ? " · " + esc(why) : "") + (c ? " <b>" + p.pr + "/9</b>" : "") + (p && p.pr >= 9 ? "<small>Crollo: il personaggio cede, arriva una cicatrice e la Pressione torna a zero.</small>" : "") + "</span>";
    }
    if (kind === "esposizione") {
      m = tk.match(/([+-]?\s*\d+)\s*(.*)$/);
      var de = m ? +m[1].replace(/\s/g, "") : 1, w2 = m ? m[2].trim() : tk;
      if (p) p.ex = Math.max(0, Math.min(4, p.ex + de));
      return '<span class="um-chip hc-chip-ex">' + icon("eye") + "Esposizione " + (de >= 0 ? "+" : "") + de + (w2 ? " · " + esc(w2) : "") + (c ? " <b>" + p.ex + "/4</b>" : "") + (p && p.ex >= 4 ? "<small>Identità bruciata: qualcuno sa chi sei davvero.</small>" : "") + "</span>";
    }
    if (kind === "cicatrice") {
      if (p && tk) p.sc.push(tk);
      return '<span class="um-chip hc-chip-sc">' + icon("drop") + "Cicatrice: " + esc(tk || "senza nome") + (p ? " <b>" + p.sc.length + "/4</b>" : "") + "</span>";
    }
    if (kind === "luce") {
      m = tk.match(/([+-]?\s*\d+)\s*(.*)$/);
      var dl = m ? +m[1].replace(/\s/g, "") : 1;
      if (p) p.luce += dl;
      return '<span class="um-chip hc-chip-lu">' + icon("star") + "Luce " + (dl >= 0 ? "+" : "") + dl + (m && m[2] ? " · " + esc(m[2]) : "") + "</span>";
    }
    if (kind === "orologio") {
      m = tk.match(/^(.*?)\s*(\d+)\s*\/\s*(\d+)\s*$/);
      if (!m) return '<span class="um-chip">' + icon("clock") + esc(tk) + "</span>";
      var nm = m[1].trim() || "Orologio", v = +m[2], mx = Math.min(12, Math.max(2, +m[3]));
      ctx.g.clocks[nm] = { v: Math.min(v, mx), m: mx };
      return clockHTML(nm, Math.min(v, mx), mx);
    }
    return "";
  }
  function runPost(post, g, live) {
    var c = post.c, key = c ? "s" + c.tid : "n" + norm(post.nick);
    post.p = g.get(c, key, c ? c.nome : post.nick);
    var td = post.td;
    if (!td) return;
    var rnd = seeded("hc" + post.id), ctx = { p: post.p, g: g, rnd: rnd, post: post };
    if (!live) {
      (td.textContent.match(TAG) || []).forEach(function (t) { var mm = t.match(/\[(\w+)\b([^\]]*)\]/); applyTag(mm[1], mm[2], ctx); });
      return;
    }
    var walker = d.createTreeWalker(td, NodeFilter.SHOW_TEXT, null), nodes = [];
    while (walker.nextNode()) if (/\[(tiro|resistere|pressione|esposizione|cicatrice|orologio|luce|pg)\b/i.test(walker.currentNode.nodeValue)) nodes.push(walker.currentNode);
    nodes.forEach(function (node) {
      var html = esc(node.nodeValue).replace(TAG, function (all, k, a) { return applyTag(k, a.replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"'), ctx); });
      var span = el("span", "um-w", html);
      node.parentNode.replaceChild(span, node);
    });
    post.after = { pr: post.p.pr, ex: post.p.ex };
  }

  /* ---------- i messaggi ---------- */
  function topicSection() {
    var a = $$('ul.nav a[href*="f="]');
    return a.length ? param("f", a[a.length - 1].getAttribute("href")) : "";
  }
  function readPost(li) {
    var nk = $(".nick a", li), m = li.className.match(/box_m(\d+)/), av = $(".details .avatar img", li);
    return {
      li: li, id: (li.id.match(/\d+/) || [""])[0], td: postBody(li), uid: m ? m[1] : "",
      nick: nk ? nk.textContent.trim() : "", userHref: nk ? nk.getAttribute("href") : "",
      avatar: av ? av.getAttribute("src") : "", group: (($(".u_group dd", li) || {}).textContent || "").trim(),
      posts: (($(".u_posts dd", li) || {}).textContent || "").trim(),
      when: (($(".when", li) || {}).textContent || "").replace(/Inviato il/i, "").trim(), tools: $(".mini_buttons.rt", li) || $(".mini_buttons", li)
    };
  }
  /* il messaggio come in Avatar, Excelsior e nelle Cronache: la testata, il personaggio a sinistra, il racconto a destra */
  function cardShell(post, cls, aside, label) {
    var li = post.li, tbl = $(":scope > table", li);
    var head = el("div", "um-ph", '<span class="um-ph-w">' + (label ? label + " <i>✦</i> " : "Inviato il ") + esc(post.when) + "</span>" +
      '<span class="um-ph-r"><span class="um-pc-tools"></span></span>');
    if (post.tools) $(".um-pc-tools", head).appendChild(post.tools);
    li.insertBefore(head, tbl);
    if (aside) { var w = el("aside", "um-pa " + cls, aside); li.insertBefore(w, tbl); }
    li.classList.add("um-post");
    if (!aside) li.classList.add("um-post-wide");
    return head;
  }
  function staffOf(post) { return /amministr|moderat|staff/i.test(post.group || "") ? '<em>' + esc(/moderat/i.test(post.group) ? "Mod" : "Staff") + "</em>" : ""; }
  function accLine(post) {
    return '<a class="um-pa-acc" href="' + esc(post.userHref) + '">' + (post.avatar ? '<img src="' + esc(post.avatar) + '" alt="">' : "") +
      "<span>Interpretato da <b>" + esc(post.nick) + "</b></span>" + staffOf(post) + "</a>";
  }
  function accountCard(post) {
    cardShell(post, "um-pa-acc-only",
      '<a class="um-pa-pic um-pa-sq" href="' + esc(post.userHref) + '">' + (post.avatar ? '<img src="' + esc(post.avatar) + '" alt="" loading="lazy">' : "<b>" + esc(post.nick.charAt(0)) + "</b>") + "</a>" +
      '<div class="um-pa-n"><a href="' + esc(post.userHref) + '">' + esc(post.nick) + "</a><small>" + esc(post.group || "Viandante") + "</small></div>" +
      '<p class="um-pa-m">' + esc(post.posts || "0") + " messaggi" + staffOf(post) + "</p>");
  }
  function slimCard(post, what) {
    cardShell(post, "", "", esc(what || "Scritto da") + ' <a href="' + esc(post.userHref) + '">' + esc(post.nick) + "</a>");
  }
  function gameCard(post, idx, place, sec) {
    var c = post.c, p = post.p, col = c ? charCol(c) : "";
    var st = c && p ? { pr: post.after ? post.after.pr : p.pr, ex: post.after ? post.after.ex : p.ex } : null;
    var aside;
    if (c) {
      var r = RKK[c.rk], A = AK2[["oro", "argento", "ferro"].filter(function (k) { return norm(c.anello).indexOf(k) >= 0; })[0]], sq = c.squadra && !/^\(/.test(c.squadra) ? c.squadra : "";
      var tags = [sq, A ? "Anello " + (A.k === "oro" ? "d'Oro" : A.k === "argento" ? "d'Argento" : "di Ferro") : "", (c.rg || rangoDi(c.tot)).n].filter(Boolean);
      aside =
        '<a class="um-pa-pic hc-pa-pic" href="/?t=' + c.tid + '"><i class="hc-clip" aria-hidden="true"></i>' + fxFor(c) + (c.ritratto ? '<img src="' + esc(c.ritratto) + '" alt="" loading="lazy">' : "<b>" + esc(c.nome.charAt(0)) + "</b>") +
          (c.rk ? '<span class="um-pa-crest hc-badge" title="' + esc(profName(c)) + '">' + ruoloIcon(c.rk) + "</span>" : "") + "</a>" +
        '<div class="hc-plate"><em>' + esc(origName(c) || "Halcyon") + '</em><a href="/?t=' + c.tid + '">' + esc(c.nome) + "</a>" +
          "<small>" + esc([c.maschera && !/^\(/.test(c.maschera) ? "«" + c.maschera + "»" : "", r ? r.n : "", c.copertura && !/^\(/.test(c.copertura) ? c.copertura : ""].filter(Boolean).join(" · ")) + "</small></div>" +
        (tags.length ? '<p class="hc-pa-tags">' + tags.map(function (x, i) { return '<span' + (i === 0 ? ' class="on"' : "") + ">" + esc(x) + "</span>"; }).join("") + "</p>" : "") +
        (hasStats(c) ? statGrid(c, true) : "") + (st ? meters(st.pr, st.ex, true) : "") +
        accLine(post);
    } else {
      aside =
        '<a class="um-pa-pic" href="' + esc(post.userHref) + '">' + (post.avatar ? '<img src="' + esc(post.avatar) + '" alt="" loading="lazy">' : "<b>" + esc(post.nick.charAt(0)) + "</b>") + "</a>" +
        '<div class="hc-plate"><em>Fuori registro</em><a href="' + esc(post.userHref) + '">' + esc(post.nick) + "</a><small>Nessun fascicolo approvato</small></div>" + accLine(post);
    }
    cardShell(post, "um-pa-game hc-post", aside);
    if (col) post.li.style.setProperty("--c", col);
    var tc = post.td && post.td.closest("table.color");
    if (tc) {
      post.td.classList.add("um-narr");
      /* la striscia di immagini in cima: il moodboard del personaggio, altrimenti il luogo */
      var mb = c && c.mb && c.mb.length >= 2 ? c.mb.slice(0, 5) : [];
      var rib = mb.length ? mb.map(function (u) { return '<span><img src="' + esc(u) + '" alt="" loading="lazy"></span>'; }).join("")
        : sec && sec.img ? '<span class="is-place" style="background-image:url(\'' + esc(sec.img) + '\')"><b>' + esc(sec.n) + "</b></span>" : "";
      if (rib) tc.parentNode.insertBefore(el("div", "hc-rib" + (mb.length ? "" : " is-one"), rib), tc);
      tc.parentNode.insertBefore(el("div", "um-pf hc-pf", '<span class="um-pf-n"><small>N°</small><b>' + idx + "</b></span><i></i>" + (place ? '<span class="um-pf-l">' + icon("pin") + esc(place) + "</span>" : "")), tc.nextSibling);
    }
  }


  /* le battute tra «caporali» o “virgolette” in chiaro, come nei romanzi */
  function voices(td) {
    if (!td) return;
    var w = d.createTreeWalker(td, NodeFilter.SHOW_TEXT, null), nodes = [], n;
    while ((n = w.nextNode())) if (/[«“"]/.test(n.nodeValue)) nodes.push(n);
    nodes.forEach(function (t) {
      var par = t.parentNode;
      if (!par || par.closest(".um-roll,.um-chip,.um-oro,a,code,pre,.quote,.code,.um-say")) return;
      var html = esc(t.nodeValue).replace(/(«[^»]{1,900}»|“[^”]{1,900}”|&quot;[^&\n]{1,900}?&quot;)/g, '<span class="um-say">$1</span>');
      if (html.indexOf("um-say") < 0) return;
      var sp = el("span", "", html);
      while (sp.firstChild) par.insertBefore(sp.firstChild, t);
      par.removeChild(t);
    });
  }
  function charOf(post, reg) {
    var list = reg.byUser[post.uid] || reg.byNick[norm(post.nick)] || [];
    var m = ((post.td && post.td.textContent) || "").match(/\[pg\s+([^\]]+)\]/i), pick = null;
    if (m) {
      var n = norm(m[1]);
      pick = list.filter(function (x) { var t = norm(x.title); return t === n || t.indexOf(n) >= 0 || n.indexOf(t) >= 0; })[0] || null;
    }
    if (!pick && list.length) {
      var nn = norm(post.nick);
      pick = list.filter(function (x) { return norm(x.title) === nn; })[0] || list[0];
    }
    return pick ? sheet(pick.tid) : Promise.resolve(null);
  }
  function prevPages(st) {
    var tid = param("t"), steps = $$('a[href*="st="]').map(function (a) { return +param("st", a.getAttribute("href")); }).filter(function (x) { return x > 0; });
    steps.push(st);
    var step = Math.min.apply(null, steps), list = [];
    for (var x = 0; x < st; x += step) list.push(x);
    return Promise.all(list.map(function (s) { return getDoc("/?t=" + tid + "&st=" + s).catch(function () { return null; }); }));
  }
  function statePanel(t, g, info) {
    var list = g.order.map(function (k) { return g.pg[k]; }).filter(function (p) { return p.known; });
    var clocks = Object.keys(g.clocks);
    var facts = [["pin", "Luogo", info.place || "—"], ["calendar", "Iniziata", info.first || "—"], ["feather", "Messaggi", String(info.count || 0)], ["clock", "Ultimo", info.last || "—"]];
    var box = el("section", "um-sum", '<header class="um-sum-h"><span class="um-badge">Riepilogo</span><h3>La scena</h3><small>Pressione ed Esposizione partono da quelle del fascicolo e cambiano con i tag dei messaggi.</small></header>' +
      '<div class="um-sum-f">' + facts.map(function (f) { return "<div>" + icon(f[0]) + "<span>" + f[1] + "</span><b>" + esc(f[2]) + "</b></div>"; }).join("") + "</div>" +
      (list.length ? '<div class="um-sum-who">' + list.map(function (p) {
        return '<a class="um-sum-p" href="/?t=' + p.c.tid + '" style="--c:' + charCol(p.c) + '"><span class="um-sum-pic">' + (p.c.ritratto ? '<img src="' + esc(p.c.ritratto) + '" alt="">' : "<b>" + esc(p.name.charAt(0)) + "</b>") + "</span>" +
          '<span class="um-sum-id"><b>' + esc(p.name) + "</b><small>" + esc([origName(p.c), profName(p.c)].filter(Boolean).join(" · ")) + "</small>" +
          "<em>" + (info.per[p.key] || 0) + " " + ((info.per[p.key] || 0) === 1 ? "messaggio" : "messaggi") + "</em></span>" +
          '<span class="um-sum-st"><span>Pressione ' + p.pr + "/9</span><span>Esposizione " + p.ex + "/4</span>" + (p.sc.length ? "<small>" + p.sc.length + (p.sc.length === 1 ? " cicatrice" : " cicatrici") + "</small>" : "") + (p.luce ? "<small>+" + p.luce + " Luce</small>" : "") + "</span></a>";
      }).join("") + "</div>" : "") +
      (clocks.length ? '<div class="um-sum-c"><span class="um-k">Gli orologi</span>' + clocks.map(function (k) { return clockHTML(k, g.clocks[k].v, g.clocks[k].m); }).join("") + "</div>" : ""));
    var list0 = $("ol.List, ol.list", t), host = list0 ? list0.closest(".skin_tbl") || list0 : null;
    if (host && host.parentNode) host.parentNode.insertBefore(box, host.nextSibling); else t.appendChild(box);
  }

  function topicHead(t, sec) {
    var h1 = $(".mback_center h1", t) || $(".mtitle h1", t);
    var title = h1 ? h1.textContent.trim() : d.title;
    var ds = $(".mback_center .desc, .mtitle .desc, .mback_center h2", t);
    var s = secOf(sec), r = s ? s.regno : null, fx = r ? fxOf(r, new Date()) : "";
    var hd = el("header", "um-th", '<div class="um-th-img" style="--img:url(\'' + (s ? s.img : CONTINENTE.img) + '\')"></div>' +
      '<div class="um-th-t"><p class="um-crumbs"><a href="/">Halcyon</a>' + (s ? '<i>◆</i><a href="' + fHref(s.k) + '">' + esc(s.n) + "</a>" : "") + "<i>◆</i><b>" + esc(title) + "</b></p>" +
      "<h1>" + esc(title) + "</h1>" + (ds && ds.textContent.trim() ? "<p>" + esc(ds.textContent.trim()) + "</p>" : "") + (r ? pericolo(r.lv, true) : "") + "</div>");
    if (s && s.col) hd.style.setProperty("--c", s.col);
    t.insertBefore(hd, t.firstChild);
    if (fx) fxOn(hd, fx, 0.5);
  }
  function addCopy(root) {
    $$(".um-pre", root).forEach(function (pre) {
      if (pre.previousElementSibling && pre.previousElementSibling.classList.contains("um-copy")) return;
      var b = el("button", "um-btn um-copy", icon("copy") + " Copia");
      b.type = "button";
      b.onclick = function () {
        var done = function () { b.innerHTML = icon("seal") + " Copiato"; setTimeout(function () { b.innerHTML = icon("copy") + " Copia"; }, 1600); };
        if (navigator.clipboard) navigator.clipboard.writeText(pre.textContent).then(done, function () {}); else { var r = d.createRange(); r.selectNodeContents(pre); getSelection().removeAllRanges(); getSelection().addRange(r); }
      };
      pre.parentNode.insertBefore(b, pre);
    });
  }
  function topicPage() {
    var t = $(".topic");
    if (!t) return;
    var sec = topicSection(), st = +param("st") || 0, s = secOf(sec);
    H.classList.add("um-p-topic");
    H.setAttribute("data-um-sec", s ? s.k : sec);
    topicHead(t, sec);
    var posts = $$("ol.List > li.post, ol.list > li.post", t).map(readPost);
    if ((sec === S.libro || sec === S.attesa) && posts.length) {
      H.classList.add("um-p-sheet");
      posts.forEach(function (p, i) {
        if (i === 0 && st === 0 && p.td) {
          var h1 = $(".mback_center h1", t) || $(".mtitle h1", t);
          var c = parseSheet(p.td, h1 ? h1.textContent.trim() : "");
          c.tid = param("t");
          if (sec === S.libro) store.set("s3:" + c.tid, c);
          var raw = el("div", "um-raw");
          raw.hidden = true;
          while (p.td.firstChild) raw.appendChild(p.td.firstChild);
          p.td.innerHTML = goldPage(c, sec === S.libro, p.nick);
          p.td.appendChild(raw);
          bindTabs(p.td);
          p.li.classList.add("um-post-sheet");
          slimCard(p, sec === S.libro ? "Fascicolo approvato · scritto da" : "Fascicolo in revisione · scritto da");
        } else accountCard(p);
      });
      return;
    }
    if (!isGame(sec)) { posts.forEach(accountCard); return; }
    H.classList.add("um-game");
    gameTopic(t, posts, st);
  }
  function gameTopic(t, posts, st) {
    var g = new Giocata(), SEC0 = secOf(topicSection()), INFO = { place: SEC0 ? SEC0.n : "", per: {}, count: posts.length, first: "", last: "" };
    t.classList.add("um-loading");
    registry().then(function (reg) {
      return (st > 0 ? prevPages(st) : Promise.resolve([])).then(function (docs) {
        var older = [];
        docs.forEach(function (doc) { if (doc) $$("li.post", doc).forEach(function (li) { older.push(readPost(li)); }); });
        var everyone = older.concat(posts);
        return Promise.all(everyone.map(function (p) { return charOf(p, reg).then(function (c) { p.c = c; }); })).then(function () {
          older.forEach(function (p) { runPost(p, g, false); });
          var place = SEC0 ? SEC0.n : "";
          posts.forEach(function (p, i) { runPost(p, g, true); voices(p.td); gameCard(p, st + i + 1, place, SEC0); });
          everyone.forEach(function (p) { if (p.p) INFO.per[p.p.key] = (INFO.per[p.p.key] || 0) + 1; });
          INFO.count = everyone.length;
          INFO.first = everyone.length && st === 0 ? short(everyone[0].when) : older.length ? short(older[0].when) : "";
          INFO.last = everyone.length ? short(everyone[everyone.length - 1].when) : "";
        });
      });
    }).catch(function (e) {
      if (W.console) console.warn("Halcyon:", e);
      posts.forEach(function (p) { if (!p.li.classList.contains("um-post")) accountCard(p); });
    }).then(function () {
      t.classList.remove("um-loading");
      statePanel(t, g, INFO);
      ventaglio(g);
    });
  }

  /* ---------- il Marsupio: i tag a portata di clic sopra la risposta ---------- */
  function insertAt(ta, text) {
    var s = ta.selectionStart != null ? ta.selectionStart : ta.value.length, e = ta.selectionEnd != null ? ta.selectionEnd : s;
    var before = ta.value.slice(0, s), pre = before && !/\s$/.test(before) ? " " : "";
    ta.value = before + pre + text + ta.value.slice(e);
    ta.focus();
    ta.selectionStart = ta.selectionEnd = s + pre.length + text.length;
    ta.dispatchEvent(new Event("input", { bubbles: true }));
  }
  /* il Marsupio: i tag a portata di clic sopra la risposta */
  function ventaglio(g) {
    var ta = $("form[name=REPLIER] textarea[name=Post]") || $("textarea[name=Post]");
    var u = me();
    if (!ta || !u || $(".um-vt")) return;
    var box = el("div", "um-vt", '<header class="um-vt-h">' + icon("bag") + '<b>Il Marsupio</b><small class="um-vt-s">Apro il Registro…</small>' +
      '<a href="' + fHref("tomo") + '#c-orbite" data-um-book="orbite">' + icon("book") + " Come si tira</a>" +
      '<button type="button" class="um-vt-t" title="Apri o chiudi">' + icon("down") + '</button></header><div class="um-vt-b"></div>');
    ta.parentNode.insertBefore(box, ta);
    var opt = { pos: "rischiosa", eff: "standard" }, list = [], cur = null;
    var body = $(".um-vt-b", box), sum = $(".um-vt-s", box);
    try { if (localStorage.getItem("um:vt") === "0") box.classList.add("um-vt-closed"); } catch (e) {}
    function seg(k, vals) {
      return '<div class="um-seg" data-k="' + k + '">' + Object.keys(vals).map(function (v) { return '<button type="button" data-v="' + v + '"' + (opt[k] === v ? ' class="on"' : "") + ">" + esc(vals[v]) + "</button>"; }).join("") + "</div>";
    }
    function render() {
      var p = g && cur ? g.pg["s" + cur.tid] : null;
      sum.textContent = cur ? cur.nome + " · " + (cur.rg ? cur.rg.n : "") + (p ? " · Pressione " + p.pr + "/9" : "") : "Nessun fascicolo approvato: i tiri partono da zero dadi.";
      var extra = [["[pressione +2 spingersi oltre]", "Spingersi oltre"], ["[esposizione +1]", "Esposizione +1"], ["[cicatrice Nome]", "Cicatrice"], ["[orologio Nome 1/4]", "Orologio"], ["[luce +1]", "Luce +1"]];
      ATTR.forEach(function (A) { extra.push(["[resistere " + A[1] + "]", "Resistere: " + A[1]]); });
      if (cur && list.length > 1) extra.push(["[pg " + cur.nome + "]", "Scrive: " + cur.nome.split(" ")[0]]);
      body.innerHTML =
        (list.length > 1 ? '<label class="um-vt-pg">Personaggio <select>' + list.map(function (x, i) { return '<option value="' + i + '"' + (x === cur ? " selected" : "") + ">" + esc(x.nome) + "</option>"; }).join("") + "</select></label>" : "") +
        '<div class="um-vt-o">' + seg("pos", { controllata: "Controllata", rischiosa: "Rischiosa", disperata: "Disperata" }) + seg("eff", { scarso: "Effetto scarso", standard: "Standard", grande: "Grande" }) + "</div>" +
        '<div class="um-vt-cols">' + ATTR.map(function (A) {
          return '<div class="um-vt-col"><small class="um-k">' + A[1] + (cur ? " " + attrVal(cur, A[0]) : "") + "</small>" + A[3].map(function (k) {
            var v = cur ? cur.st[k[0]] || 0 : 0;
            return '<button type="button" data-roll="' + k[2] + '" title="' + esc(k[3]) + '"><span>' + k[2] + "</span><b>" + v + "</b></button>";
          }).join("") + "</div>";
        }).join("") + "</div>" +
        '<div class="um-vt-q">' + extra.map(function (x) { return '<button type="button" data-ins="' + esc(x[0]) + '">' + esc(x[1]) + "</button>"; }).join("") + "</div>";
    }
    box.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      e.preventDefault();
      if (b.classList.contains("um-vt-t")) { box.classList.toggle("um-vt-closed"); try { localStorage.setItem("um:vt", box.classList.contains("um-vt-closed") ? "0" : "1"); } catch (er) {} return; }
      var sg = b.closest(".um-seg");
      if (sg) { opt[sg.getAttribute("data-k")] = b.getAttribute("data-v"); render(); return; }
      if (b.hasAttribute("data-roll")) return insertAt(ta, "[tiro " + b.getAttribute("data-roll") + " " + opt.pos + " " + opt.eff + "]");
      if (b.hasAttribute("data-ins")) return insertAt(ta, b.getAttribute("data-ins"));
    });
    box.addEventListener("change", function (e) {
      if (e.target.tagName === "SELECT") { cur = list[+e.target.value]; render(); }
    });
    registry().then(function (reg) {
      var mine = reg.byUser[u.id] || reg.byNick[norm(u.nick)] || [];
      return Promise.all(mine.map(function (x) { return sheet(x.tid); }));
    }).then(function (ls) { list = (ls || []).filter(Boolean); cur = pgCurrent(list); render(); })
      .catch(function () { render(); });
  }

  /* ======================================================================
     IL CODICE: il manuale come un libro, in una pagina (sezione del Codice) o in una finestra (#tomo).
     I segnaposto [[...]] diventano tavole costruite dai dati del gioco.
     ====================================================================== */
  var LIBRO = [
    { id: "invito", num: "I", t: "Benvenuti a Halcyon", sub: "Che cos'è questo gioco, e come si entra",
      html: "<blockquote>La città accesa. Una stella caduta, tre Anelli, una Barriera di luce, e da marzo la gente che vola.</blockquote>" +
        "<p><b>Halcyon</b> è una metropoli sulla costa est degli Stati Uniti, sull'Atlantico, a metà strada tra New York e Boston: grattacieli, metropolitana sopraelevata, il porto, il Boardwalk, e due ore di treno per Manhattan. È il nostro mondo, nel <b>1996</b>: cabine telefoniche, cercapersone, videocassette, MTV, il primo internet che fischia nel modem. Il gioco segue il calendario vero con trent'anni di differenza: nel 2026 si gioca il 1996, dal 1 gennaio 2027 il 1997.</p>" +
        "<p>Fino al 1888 era un borgo di pescatori con le case di mattoni rossi. Nel marzo di quell'anno, durante la grande bufera, una stella cadde nella baia: <b>il Cuore</b>. Le sette famiglie che comprarono la terra intorno al cratere fecero fortuna in pochi anni (la prima città degli Stati Uniti illuminata a giorno, la prima con il telefono in ogni casa) e si svegliarono con la magia nel sangue. Sono le <b>Sette Case</b>: oggi dinastie con banche, giornali, grattacieli e un posto fisso nel Consiglio della città. Il Cuore sta in cima alla <b>Guglia</b>, il grattacielo Art Déco costruito nel 1931 apposta per contenerlo.</p>" +
        "<p>Il <b>25 marzo 1996</b> una cometa è passata vicinissima alla Terra. Quella notte il Cuore si è incrinato. Sulla città è caduta una pioggia di <b>Schegge</b>, frammenti di luce che hanno scelto persone qualunque: una cameriera del Boardwalk, uno studente dell'Istituto, un ladro del porto. Chi è stato toccato si è svegliato con un potere legato a un astro: sono gli <b>Accesi</b>. Dalla crepa è nata anche la <b>Barriera</b>, una cupola di luce che di notte copre la città. Si attraversa, ma fuori i poteri si affievoliscono.</p>" +
        "<p>Sono passati nove mesi. Gli Accesi sono centinaia. <b>ANGEL</b> li registra, le <b>Case</b> li corteggiano, <b>Vespera Corp</b> compra le Schegge a peso d'oro, la <b>Corona di Piombo</b> li fa combattere a Lowline. Alcuni si sono messi una maschera e proteggono la città di notte: li chiamano <b>le Maschere</b>. E negli specchi, da marzo, qualcuno guarda indietro.</p>" +
        "<p>A marzo 1997 tornerà la <b>Grande Cometa</b>, più luminosa della prima. Nessuno sa che cosa farà al Cuore.</p>" +
        "<h3>Di giorno e di notte</h3><p>Ogni luogo di Halcyon ha due facce. <b>Di giorno</b> si vive: lezioni all'Istituto, turni al Seraph Mall, prove in redazione, appuntamenti sul Boardwalk, gala sulle Heights. <b>Di notte</b> si rischia: missioni, inseguimenti sui tetti, combattimenti a Lowline, Riflessi da cacciare. Puoi giocare entrambe, o solo una: una giocata tranquilla in un caffè vale quanto un colpo al trentesimo piano di Vespera.</p>" +
        "<h3>Come si entra</h3><ol><li>Leggi questo Codice, almeno i capitoli su città, Origini, Ruoli e Orbite.</li><li>Prenota un volto in <b>Prestavolti</b>.</li><li>Scrivi il <b>fascicolo</b> in Fascicoli in revisione, dal modello dell'ultimo capitolo.</li><li>Lo staff lo legge entro una settimana. Con il timbro, sei in città.</li></ol>" },
    { id: "citta", num: "II", t: "La città", sub: "Tre Anelli intorno al Cuore, e una Barriera",
      html: "<p>Halcyon è costruita a cerchi intorno alla Guglia, la torre che custodisce il Cuore. Più ti allontani dal centro, più la luce è fioca, gli affitti bassi e le domande poche. La città si divide in tre <b>Anelli</b>.</p>[[anelli]]" +
        "<h3>La Barriera</h3><p>Dalla notte della Cometa una cupola di luce copre la città. Di giorno quasi non si vede; al tramonto trema e per un istante si spegne; di notte è un velo di luce rossa che arriva fino al mare. Treni, auto, navi e aerei la attraversano senza problemi, e il resto d'America guarda Halcyon in televisione come un episodio di X-Files. Ma <b>fuori dalla Barriera i poteri si affievoliscono</b>, come una radio che perde il segnale: un Acceso in missione a New York ha sempre effetto scarso, finché non torna. I Riflessi, invece, non riescono a uscire.</p>" +
        "<h3>I luoghi</h3><p>Ogni luogo è una sezione di gioco, con la sua faccia di giorno e di notte.</p>[[luoghi]]" },
    { id: "fazioni", num: "III", t: "Chi muove la città", sub: "Le fazioni, e le persone che non si giocano ma giocano lo stesso",
      html: "<p>Halcyon non aspetta i personaggi: le fazioni hanno i loro piani, e i loro <b>orologi</b> avanzano in prima pagina. Quando un orologio si riempie, succede qualcosa. Lo staff li muove con gli eventi; voi li fermate, li aiutate o li usate.</p>" +
        "<ul><li><b>Il Consiglio dei Sette</b>: le Sette Case, che governano la città dalla Guglia con il sindaco come bella faccia. Vogliono il Registro degli Accesi, e chiamano gli Accesi del loro astro «satelliti».</li>" +
        "<li><b>ANGEL</b>: l'agenzia nata per proteggere il Cuore, con il quartier generale sotto il Seraph Mall. Registra gli Accesi, recupera le Schegge, manda gli agenti nel mondo. Protegge la città. A modo suo.</li>" +
        "<li><b>Le Maschere</b>: Accesi che non si registrano e proteggono la città di notte, con un nome inventato e una faccia coperta. Il Faro li ama, ANGEL li caccia.</li>" +
        "<li><b>Vespera Corp</b>: telefoni, televisione via cavo, VesperaNet. Compra Schegge e dati. Al trentesimo piano costruisce qualcosa.</li>" +
        "<li><b>La Corona di Piombo</b>: comanda l'Anello di Ferro, il Sindacato della Baia che traffica Schegge e il ring di Headlock dove gli Accesi combattono per soldi.</li>" +
        "<li><b>I Riflessi</b>: creature uscite dagli specchi incrinati. Copiano una persona e ne prendono il posto. Qualcuno è già in televisione.</li>" +
        "<li><b>Il Faro e Radio Halcyon</b>: il quotidiano della città e la radio della notte. Quello che scrivono diventa vero, o almeno famoso.</li></ul>" +
        "<h3>I volti</h3>[[png]]" },
    { id: "case", num: "IV", t: "Le Sette Case", sub: "Sette dinastie, sette astri, sette giorni",
      html: "<p>Le Sette Case sono le dinastie che nel 1888 comprarono la terra intorno al cratere: soldi vecchi, cognomi sui grattacieli, foto in prima pagina a ogni gala. Ognuna è legata a uno dei sette astri antichi, a un giorno della settimana e a un metallo, e ognuna ha nel sangue un'<b>Arte</b>: la magia che il Cuore ha dato alla famiglia, che non si impara e non si compra. Pensate a Succession, con i poteri. Il giorno della settimana nel tempo di gioco decide quale Casa <b>regna oggi</b>: in prima pagina e all'Osservatorio lo trovate sempre.</p>" +
        "<p>Gli Eredi sono nati in una Casa. Gli Accesi del loro astro, per le Case, sono «satelliti»: ospiti da corteggiare, protetti da comprare, rivali da tenere d'occhio. Urano, Nettuno e Plutone non hanno una Casa: sono pianeti scoperti dopo, e i loro Accesi non devono niente a nessuno.</p>[[case]]" },
    { id: "astri", num: "V", t: "Gli Accesi", sub: "Le Schegge, gli Astri e i poteri",
      html: "<p>Una Scheggia non si sceglie: ti trova. Di solito di notte, quasi sempre quando meno te lo aspetti. Si posa sulla pelle, brucia un attimo, sparisce. Il giorno dopo hai un potere, e un astro che ti chiama.</p>" +
        "<h3>Come funziona un potere</h3><p>In Orbite il potere <b>non aggiunge dadi</b>: cambia quello che puoi fare e come. Un'Accesa di Mercurio non tira Guidare per correre più veloce di un'auto: lo fa e basta, e tira Acrobazie per non schiantarsi. Un buon uso del potere ti dà <b>più effetto</b> o una <b>posizione migliore</b>; spingerlo oltre costa <b>Pressione</b>. Ogni Acceso ha due o tre <b>Colpi</b> con un nome, un <b>Limite</b> e di solito un <b>talismano</b>: l'oggetto che porta sempre e che, si dice, tiene insieme la Scheggia.</p>" +
        "<h3>Il Registro e le Maschere</h3><p>ANGEL chiede a ogni Acceso di registrarsi a The Halo: nome, astro, potere. In cambio offre protezione, un lavoro, a volte un addestramento. Chi non si registra rischia. Chi si mette una maschera e va sui tetti rischia di più, ma il Faro gli dedica le prime pagine. Puoi essere registrato, Maschera, o tutte e due le cose.</p>" +
        "<h3>I dieci Astri</h3><p>Ogni pianeta è una famiglia di poteri. Il satellite è una sfumatura: un Acceso di Giove legato a Io avrà un fulmine più caldo di uno legato a Europa. Le combinazioni coprono tutti gli eroi che vi vengono in mente, e quelli che dovete ancora inventare.</p>[[astri]]" },
    { id: "origini", num: "VI", t: "Chi puoi essere", sub: "Le quattro Origini",
      html: "<p>Ogni personaggio ha un'<b>Origine</b>, che dice che cosa è, e un <b>Ruolo</b>, che dice che cosa fa in squadra. L'Origine dà un dono e due pallini di partenza: gli Accesi li prendono dal loro Astro, gli Eredi dalla Casa, i Riflessi da Recitare e Infiltrarsi; gli Umani li mettono dove vogliono.</p>[[origini]]" +
        "<p>Non tutti devono avere un potere. Una giornalista del Faro, un agente di ANGEL senza Scheggia, una strega di Old Town che legge i tarocchi: sono personaggi completi, e spesso sono quelli che salvano gli altri.</p>" },
    { id: "ruoli", num: "VII", t: "I Ruoli", sub: "Che cosa fai quando la squadra si muove",
      html: "<p>Il Ruolo è il tuo posto in squadra: chi parla, chi entra, chi guida, chi colpisce, chi capisce. Ogni Ruolo dà due pallini di partenza e sei <b>talenti</b>: se ne sceglie uno all'inizio e uno nuovo ai Ranghi Fiamma e Nova. Nel fascicolo basta scrivere il nome del talento: la skin aggiunge da sola effetto e frequenza.</p>[[ruoli]]" },
    { id: "orbite", num: "VIII", t: "Orbite: il sistema", sub: "Dadi, azioni, posizione, effetto, Pressione",
      html: "<p><b>Orbite</b> è un regolamento casalingo basato su <i>Blades in the Dark</i> (Forged in the Dark). Si tira solo quando la posta è alta: per una chiacchierata al bar non serve nessun dado.</p>" +
        "<h3>Le dodici azioni</h3><p>Ogni personaggio ha dodici azioni, divise in tre attributi, da 0 a 4 pallini. Il valore di un <b>attributo</b> è quante delle sue azioni hanno almeno un pallino: serve per resistere.</p>[[azioni]]" +
        "<h3>Come si tira</h3><p>Scegli l'azione che descrive quello che fai, poi tira tanti dadi a sei facce quanti sono i pallini (con il Marsupio basta un clic: il tag <code>[tiro Combattere rischiosa standard]</code> tira da solo, uguale per tutti). Conta il dado più alto.</p>[[dadi]]" +
        "<p>Con <b>zero pallini</b> si tirano due dadi e si tiene il più basso. Puoi aggiungere un dado se un alleato ti aiuta (lui prende 1 Pressione) o se <b>ti spingi oltre</b> (2 Pressione). La <b>posizione</b> (controllata, rischiosa, disperata) dice quanto fa male se va storto; l'<b>effetto</b> (scarso, standard, grande) dice quanto ottieni se va bene. Le decidete insieme, o lo staff negli eventi.</p>" +
        "<h3>Resistere</h3><p>Quando arriva una conseguenza puoi <b>resistere</b>: tiri l'attributo giusto (Stile per le figuracce, Ingegno per gli inganni, Azione per i colpi) e la conseguenza si riduce o sparisce. Costa 6 Pressione meno il dado più alto; con un critico ne togli 1.</p>" +
        "<h3>Pressione, Cicatrici, Esposizione</h3><p>La <b>Pressione</b> va da 0 a 9. Si spende per spingersi oltre, per aiutare e per resistere. Quando arriva a 9 il personaggio crolla: esce dalla scena, prende una <b>Cicatrice</b> (un trauma con un nome: Insonne, Paranoico, Spietato…) e torna a zero. Alla quarta Cicatrice il personaggio lascia il gioco attivo: un finale, non una punizione.</p><p>L'<b>Esposizione</b> va da 0 a 4: quanto la tua vita di giorno è a rischio. Sale quando ti fai vedere, quando usi il potere in pubblico, quando il Faro scrive di te. A 4 qualcuno sa chi sei davvero.</p>" +
        "<h3>Flashback e orologi</h3><p>Con un <b>flashback</b> puoi dire che avevi già preparato qualcosa: costa da 0 a 2 Pressione, secondo quanto è improbabile. Gli <b>orologi</b> (<code>[orologio Allarme 2/6]</code>) misurano i pericoli e i progetti lunghi: si riempiono a spicchi.</p>" +
        "<h3>I tag</h3><p><code>[tiro Azione posizione effetto]</code> · <code>[resistere Stile]</code> · <code>[pressione +2 motivo]</code> · <code>[esposizione +1]</code> · <code>[cicatrice Nome]</code> · <code>[orologio Nome 1/4]</code> · <code>[luce +1]</code> · <code>[pg Nome]</code> per scegliere chi scrive. I dadi escono uguali per tutti e non si possono ritirare cambiando il messaggio.</p>" },
    { id: "crescita", num: "IX", t: "Crescere", sub: "Otto pallini all'inizio, ventotto alla fine",
      html: "<h3>Il fascicolo nuovo</h3><p>Si parte con <b>8 pallini</b>: 2 nelle azioni del Ruolo, 2 in quelle dell'Origine (o dell'Astro, o della Casa), 4 liberi. All'inizio nessuna azione può avere più di 2 pallini. Si parte con Pressione 0, Esposizione 0, un talento del Ruolo e, per gli Accesi, due Colpi.</p>" +
        "<h3>La Luce</h3><p>La <b>Luce</b> è l'esperienza. A fine giocata ogni personaggio ne segna da 1 a 3: una per aver giocato, una se ha affrontato qualcosa di difficile o una posizione disperata, una se ha messo in gioco la sua Origine, i suoi Legami o i suoi Segreti. Gli eventi dello staff possono darne di più. Si scrive nel fascicolo, nel campo Luce.</p><p>Con <b>4 Luce</b> si compra un pallino. Nessuna azione va oltre 4. Il massimo in carriera è <b>28 pallini</b> su 48: nessuno sa fare tutto.</p>" +
        "<h3>I Ranghi</h3><p>Il totale dei pallini decide il <b>Rango</b>. Il Rango non dà dadi: dice quanto la città ti conosce, e sblocca talenti e Colpi.</p>[[ranghi]]" },
    { id: "squadre", num: "X", t: "Squadre e incarichi", sub: "Giocare insieme, anche senza master",
      html: "<p>Una <b>squadra</b> è un gruppo di personaggi con un nome, un covo e un obiettivo. Si registra nella sezione delle squadre, con la sua <b>Fama</b> (da 0 a 6) e il suo <b>Calore</b> (da 0 a 9: quanto la cercano polizia, ANGEL o la Corona). Ogni squadra ha un tipo.</p>[[squadre]]" +
        "<h3>La bacheca degli incarichi</h3><p>Lavori, taglie, casi e favori: li pubblica lo staff, ma anche voi, a nome dei vostri personaggi o dei PNG che conoscete. Chi prende un incarico apre la giocata nel luogo giusto, la gioca e la chiude. Non serve aspettare nessuno: è il modo più semplice per avere sempre qualcosa da fare.</p>" +
        "<h3>Il tempo libero</h3><p>Tra una giocata e l'altra ogni personaggio può fare due cose: <b>ricaricarsi</b> (togliere Pressione), <b>curarsi</b>, <b>allenarsi</b>, <b>lavorare a un progetto</b> (un orologio), <b>coprire le tracce</b> (togliere Esposizione) o <b>vivere</b> la sua vita di giorno. Si può giocare in un post solitario o in una giocata tranquilla.</p>" },
    { id: "regolamento", num: "XI", t: "Il regolamento", sub: "Poche regole, chiare, per giocare bene insieme",
      html: "<h3>Account e personaggi</h3><ul><li>Un account per persona, fino a <b>quattro personaggi</b> tra fascicoli approvati e in revisione.</li><li>Solo personaggi originali. Gli eroi Marvel e DC possono ispirare, ma non si copiano: niente nomi, costumi o storie riconoscibili.</li><li>Tutti i personaggi sono maggiorenni.</li><li>Si sceglie chi scrive dal ritratto in alto a sinistra, o con il tag <code>[pg Nome]</code>.</li></ul>" +
        "<h3>Prestavolti</h3><ul><li>Volti di persone reali e maggiorenni: attori, modelli, musicisti. Niente disegni.</li><li>Un volto per personaggio, in tutto il forum: si prenota prima di scrivere.</li></ul>" +
        "<h3>Le giocate</h3><ul><li>Nessun minimo di caratteri. Sette giorni per rispondere; se ti assenti, scrivilo in Bacheca.</li><li>Le giocate si portano avanti liberamente; lo staff narra gli eventi e muove le fazioni.</li><li>I Riflessi, Oltre e le missioni nel mondo si giocano con lo staff o con il suo permesso.</li></ul>" +
        "<h3>Consenso e rispetto</h3><ul><li>Nessuno decide per il personaggio di un altro: ferite gravi, morti, relazioni e tradimenti si concordano.</li><li>Temi forti (violenza, lutto, dipendenze) si giocano con un avviso in cima alla discussione. Niente contenuti sessuali espliciti.</li><li>Fuori gioco si resta gentili. Il forum è per tutti: chiunque ami, qualunque cosa sia.</li></ul>" },
    { id: "scheda", num: "XII", t: "Il fascicolo", sub: "Il modello da copiare",
      html: "<p>Il fascicolo si apre in <b>Fascicoli in revisione</b>, con il titolo uguale al nome del personaggio. Il primo messaggio è il fascicolo: righe <code>Campo: valore</code>, poi le parti del racconto. La skin legge i campi da sola e li impagina; i campi che non ti servono si cancellano.</p>[[modello]]" +
        "<p>Per l'Origine scrivi solo il campo che ti riguarda (Astro, Casa o Mestiere). Le azioni si scrivono con il numero dei pallini; il totale deve fare 8. Per i talenti basta il nome.</p>" }
  ];
  function wTab(cls, items) { return '<div class="hc-bk ' + cls + '">' + items.join("") + "</div>"; }
  function wAnelli() {
    return wTab("hc-bk-an", ANELLI.map(function (A) {
      var ls = REGNI.filter(function (r) { return r.an === A.k; });
      return '<article style="--c:' + A.c + '"><h4>' + esc(A.n) + "</h4><p>" + esc(A.t) + "</p><p class=\"hc-bk-l\">" + ls.map(function (r) { return "<span>" + esc(r.n) + "</span>"; }).join("") + "</p></article>";
    }));
  }
  function wRegni() {
    return '<div class="um-bk-corti">' + REGNI.map(function (r) {
      var A = AK2[r.an];
      return '<article class="um-bk-c" style="--c:' + r.col + ";--img:url('" + r.img + "')\"><div class=\"um-bk-ci\"><i></i><span>" + esc(A ? A.b : r.b) + "</span></div>" +
        '<div class="um-bk-cb"><h4>' + esc(r.n) + "</h4>" +
        "<dl><div><dt>Di giorno</dt><dd>" + esc(r.giorno) + "</dd></div><div><dt>Di notte</dt><dd>" + esc(r.notte) + "</dd></div>" +
        "<div><dt>Il luogo</dt><dd>" + esc(r.terra) + "</dd></div><div><dt>Chi comanda</dt><dd>" + esc(r.chi) + "</dd></div>" +
        "<div><dt>Si incontrano</dt><dd>" + esc(r.mo.join(", ")) + "</dd></div></dl></div></article>";
    }).join("") + "</div>";
  }
  function wCase() {
    return wTab("hc-bk-case", CASE.map(function (c) {
      return '<article style="--c:' + c.c + '"><span class="hc-bk-g">' + c.g + "</span><h4>La Casa " + (c.k === "sole" ? "del " : c.k === "luna" ? "della " : "di ") + esc(c.n) + "</h4><p class=\"um-k\">" + esc(c.giorno) + " · " + esc(c.metal) + " · " + esc(c.sede) + "</p><p><b>L'Arte:</b> " + esc(c.art) + ".</p><p>" + esc(c.nota) + "</p><p class=\"hc-bk-m\">«" + esc(c.motto) + "» · pallini di partenza: " + c.act.map(function (k) { return SK[k][2]; }).join(", ") + "</p></article>";
    }));
  }
  function wAstri() {
    return wTab("hc-bk-astri", ASTRI.map(function (a) {
      return '<article style="--c:' + a.c + '"><span class="hc-bk-g">' + a.g + "</span><h4>" + esc(a.n) + " · " + esc(a.fam) + "</h4><p><b>Poteri:</b> " + esc(a.pot) + ".</p><p><b>Per esempio:</b> " + esc(a.es) + ".</p><p><b>Satelliti:</b> " + a.sat.map(esc).join(", ") + ". <b>Limite tipico:</b> " + esc(a.limite) + ".</p><p class=\"hc-bk-m\">pallini di partenza: " + a.act.map(function (k) { return SK[k][2]; }).join(", ") + "</p></article>";
    }));
  }
  function wOrigini() {
    return wTab("hc-bk-or", ORIGINI.map(function (o) {
      return '<article style="--c:' + o.c + '"><span class="hc-bk-g">' + o.g + "</span><h4>" + esc(o.n) + "</h4><p>" + esc(o.t) + '</p><p class="hc-bk-d"><b>' + esc(o.dono[0]) + ".</b> " + esc(o.dono[1]) + "</p><p class=\"hc-bk-m\">nel fascicolo: " + esc(o.campo) + "</p></article>";
    }));
  }
  function wRuoli() {
    return '<div class="um-bk-voc">' + RUOLI.map(function (r, i) {
      return '<details class="um-bk-v hc-bk-ru" style="--c:' + r.c + '"' + (i ? "" : " open") + '><summary><span class="um-bk-vn">' + ruoloIcon(r.k) + "</span><b>" + esc(r.n) + "</b><small>" + esc(r.t) + "</small></summary>" +
        '<div class="um-bk-vb"><p class="hc-bk-m">pallini di partenza: ' + r.act.map(function (k) { return SK[k][2]; }).join(", ") + '</p><dl class="um-bk-vd">' + (TALENTI[r.k] || []).map(function (t) { return "<div><dt>" + esc(t[0]) + " <small>" + esc(t[1]) + "</small></dt><dd>" + esc(t[2]) + "</dd></div>"; }).join("") + "</dl></div></details>";
    }).join("") + "</div>";
  }
  function wAzioni() {
    return '<div class="um-bk-az">' + ATTR.map(function (A) {
      return "<section><h4>" + esc(A[1]) + "<small>" + esc(A[2]) + "</small></h4><dl>" + A[3].map(function (k) { return "<div><dt>" + esc(k[2]) + " <small>" + esc(k[3]) + "</small></dt><dd>" + esc(k[4]) + "</dd></div>"; }).join("") + "</dl></section>";
    }).join("") + "</div>";
  }
  function wDadi() {
    return wTab("hc-bk-dadi", [["6", "6, 6", "Critico", "Riesce con un vantaggio in più."], ["6", "6", "Riuscito", "Va come volevi."], ["4", "4 o 5", "Riuscito, ma…", "Ottieni quello che volevi, con una complicazione."], ["2", "1, 2 o 3", "Fallito", "Va storto: arriva una conseguenza, secondo la posizione."]].map(function (x) {
      return '<article><span class="hc-bk-dd">' + dieSVG(+x[0], x[0] === "6" ? "hi" : x[0] === "2" ? "lo" : "mid") + "</span><h4>" + esc(x[1]) + "</h4><p><b>" + esc(x[2]) + "</b> " + esc(x[3]) + "</p></article>";
    }));
  }
  function wRanghi() {
    return wTab("hc-bk-rg", RANGHI.map(function (r, i) {
      var nx = RANGHI[i + 1];
      return "<article><span class=\"hc-bk-g\">" + ROMAN[i + 1] + "</span><h4>" + esc(r.n) + "</h4><p class=\"um-k\">" + (i === 0 ? "8" : r.da) + (nx ? "–" + (nx.da - 1) : "") + " pallini</p><p>" + esc(r.t) + "." + (r.n === "Fiamma" || r.n === "Nova" ? " Un talento nuovo." : "") + (r.n === "Stella" ? " Un Colpo nuovo per gli Accesi." : "") + "</p></article>";
    }));
  }
  function wPng() {
    return wTab("hc-bk-png", PNG.map(function (p) { return '<article style="--c:' + p.c + '"><p class="um-k">' + esc(p.f) + "</p><h4>" + esc(p.n) + "</h4><p>" + esc(p.t) + "</p></article>"; }));
  }
  function wSquadre() {
    return wTab("hc-bk-sq", SQUADRE.map(function (q) { return "<article><h4>" + esc(q[0]) + "</h4><p>" + esc(q[1]) + ".</p></article>"; }));
  }
  function wModello() { return '<pre class="um-pre">' + esc(MODELLO) + "</pre>"; }
  function chapterHTML(ch) {
    var W = { anelli: wAnelli, luoghi: wRegni, case: wCase, astri: wAstri, origini: wOrigini, ruoli: wRuoli, azioni: wAzioni, dadi: wDadi, ranghi: wRanghi, png: wPng, squadre: wSquadre, modello: wModello };
    return ch.html.replace(/<p>\s*\[\[(\w+)\]\]\s*<\/p>|\[\[(\w+)\]\]/g, function (m, a, b) { var k = a || b; return W[k] ? W[k]() : ""; });
  }
  /* il Codice come un dossier di ANGEL (come il Manuale di Spyiconic): intestazione con i timbri,
     i capitoli in schede numerate, a sinistra "in questo capitolo", a destra le sezioni numerate */
  var INTRO_T = { invito: "La città accesa", citta: "Gli Anelli", fazioni: "Le fazioni", case: "Le dinastie", astri: "Le Schegge", origini: "Le quattro Origini", ruoli: "I dieci Ruoli", orbite: "Che cos'è Orbite", squadre: "Le squadre", scheda: "Il modello" };
  function bookSections(ch) {
    var html = chapterHTML(ch), parts = html.split(/<h3>/), out = [];
    var intro = parts.shift();
    if (intro.replace(/<[^>]+>/g, "").trim() || /<div|<pre|<article|<details/.test(intro)) out.push({ t: INTRO_T[ch.id] || "In breve", h: intro });
    parts.forEach(function (p) { var i = p.indexOf("</h3>"); out.push({ t: p.slice(0, i).replace(/<[^>]+>/g, ""), h: p.slice(i + 5) }); });
    return out;
  }
  function renderBook(root, want) {
    var idx = Math.max(0, LIBRO.map(function (c) { return c.id; }).indexOf(want));
    root.innerHTML = '<div class="um-book hc-book"><header class="hc-bk-head"></header><nav class="hc-bk-tabs">' +
      LIBRO.map(function (c, i) { return '<a href="#c-' + c.id + '" data-c="' + c.id + '"><b>' + ("0" + (i + 1)).slice(-2) + "</b><span>" + esc(c.t) + "<small>" + esc(c.sub || "") + "</small></span></a>"; }).join("") + "</nav>" +
      '<div class="hc-bk-body"><aside class="hc-bk-side"><p class="um-k">In questo capitolo</p><ol></ol></aside><article class="um-book-p hc-bk-page"></article></div></div>';
    var page = $(".hc-bk-page", root), head = $(".hc-bk-head", root), side = $(".hc-bk-side ol", root);
    function show(i, scroll) {
      var ch = LIBRO[i], secs = bookSections(ch), words = chapterHTML(ch).replace(/<[^>]+>/g, " ").split(/\s+/).length;
      head.innerHTML = '<div class="hc-bk-tags"><span class="on">Codice di Halcyon</span><span>Capitolo ' + ("0" + (i + 1)).slice(-2) + " di " + LIBRO.length + "</span><span>" + Math.max(1, Math.round(words / 200)) + " min di lettura</span><span>" + secs.length + (secs.length === 1 ? " sezione" : " sezioni") + "</span></div>" +
        "<h2>" + esc(ch.t) + "</h2>" + (ch.sub ? "<p>" + esc(ch.sub) + "</p>" : "") +
        '<span class="hc-bk-stamp" aria-hidden="true">ANGEL<small>riservato · 1996</small></span>';
      side.innerHTML = secs.map(function (x, k) { return '<li><a href="#hc-s' + k + '" data-s="' + k + '"><b>' + ("0" + (k + 1)).slice(-2) + "</b>" + esc(x.t) + "</a></li>"; }).join("");
      page.innerHTML = secs.map(function (x, k) {
        return '<section class="hc-bk-sec" id="hc-s' + k + '"><h3><b>' + ("0" + (k + 1)).slice(-2) + "</b>" + esc(x.t) + "</h3>" + x.h + "</section>";
      }).join("") +
        '<footer class="um-book-f">' + (i > 0 ? '<button type="button" class="um-btn" data-go="' + (i - 1) + '">' + icon("left") + esc(LIBRO[i - 1].t) + "</button>" : "<span></span>") +
        (i < LIBRO.length - 1 ? '<button type="button" class="um-btn um-btn-o" data-go="' + (i + 1) + '">' + esc(LIBRO[i + 1].t) + icon("arrow") + "</button>" : "") + "</footer>";
      $$(".hc-bk-tabs a", root).forEach(function (a) { a.classList.toggle("on", a.getAttribute("data-c") === ch.id); });
      addCopy(page);
      if (root.classList.contains("um-book-inline")) { try { history.replaceState(null, "", "#c-" + ch.id); } catch (e) {} }
      if (scroll) { var top = head.getBoundingClientRect().top; if (root.closest("#um-bookov")) root.closest(".um-bookov-b").scrollTop = 0; else if (top < 60 || top > innerHeight) scrollTo({ top: scrollY + top - 90, behavior: "smooth" }); }
    }
    root.addEventListener("click", function (e) {
      var a = e.target.closest("[data-c]"), b = e.target.closest("[data-go]"), sct = e.target.closest("[data-s]");
      if (a) { e.preventDefault(); show(LIBRO.map(function (c) { return c.id; }).indexOf(a.getAttribute("data-c")), true); }
      else if (b) { e.preventDefault(); show(+b.getAttribute("data-go"), true); }
      else if (sct) { e.preventDefault(); var t = $("#hc-s" + sct.getAttribute("data-s"), root); if (t) t.scrollIntoView({ behavior: "smooth", block: "start" }); }
    });
    show(idx, false);
  }
  function openBook(id) {
    var ov = $("#um-bookov");
    if (!ov) {
      ov = el("div", "", '<div class="um-bookov-in"><button type="button" class="um-x" data-um-bookx title="Chiudi">' + icon("x") + '</button><div class="um-bookov-b"></div></div>');
      ov.id = "um-bookov";
      d.body.appendChild(ov);
      ov.addEventListener("click", function (e) { if (e.target === ov || e.target.closest("[data-um-bookx]")) closeBook(); });
    }
    renderBook($(".um-bookov-b", ov), id || "");
    H.classList.add("um-book-on");
  }
  function closeBook() { H.classList.remove("um-book-on"); }

  /* ======================================================================
     AVVIO
     ====================================================================== */
  /* i crediti in fondo, come in Oltre la Foschia: il nome grande, poi chi ha fatto cosa */
  function footer() {
    var f = $(".footer");
    var credit = el("div", "um-cred", '<p class="um-cred-big" aria-hidden="true">Halcyon</p>' +
      '<div class="um-cred-l"><span>Skin e codice per <b>Halcyon</b>, la città accesa<br>GDR play by forum · 1996, dal 2027 il 1997</span>' +
      "<span>sistema Orbite, da <i>Blades in the Dark</i> (J. Harper, CC BY 3.0)<br>ambientazione originale</span>" +
      "<span>Foto Unsplash · font Google Fonts<br>date astronomiche vere: Hyakutake 1996, Hale-Bopp 1997</span></div>");
    if (f) f.parentNode.insertBefore(credit, f); else d.body.appendChild(credit);
  }
  function firmPage() { try { return firmamento(); } catch (e) { if (W.console) console.warn("Halcyon: Firmamento", e); return false; } }
  function start() {
    if (!d.body || H.classList.contains("um-locked")) return;
    H.classList.add("um-on");
    /* dentro il Conchiglia: la pagina della Frequenza mostra solo la tagboard */
    if (sussurri()) { theme(); H.classList.add("um-ready"); return; }
    try { var an = $("#um-cfg [data-anno]"); if (an && +an.getAttribute("data-anno")) ANNO = +an.getAttribute("data-anno"); } catch (e) {}
    try { frame(); } catch (e) { if (W.console) console.warn("Halcyon: cornice", e); }
    try { footer(); } catch (e) {}
    try { atlas(); } catch (e) { if (W.console) console.warn("Halcyon: Atlas", e); }
    popsInit();
    $$(".big_list > li[id^=f]").forEach(function (li) { var s = secOf(li.id.slice(1)); if (s && s.col) li.style.setProperty("--c", s.col); });
    if (firmPage()) { theme(); H.classList.add("um-ready"); return; }
    var run = [homePage, forumPage, topicPage];
    if (/[?&]act=Post/i.test(location.search) && isGame(param("f"))) run.push(function () { ventaglio(null); });
    run.forEach(function (fn) { try { fn(); } catch (e) { if (W.console) console.warn("Halcyon", e); } });
    try { ticker(); } catch (e) { if (W.console) console.warn("Halcyon: Faro", e); }
    theme();
    if (/^#tomo/.test(location.hash) && param("f") !== S.tomo) openBook(location.hash.replace(/^#tomo-?/, ""));
    H.classList.add("um-ready");
  }
  UM.registry = registry;
  UM.sheet = sheet;
  UM.openBook = openBook;
  UM.refresh = function () { store.wipe("s3:"); store.del("reg3"); location.reload(); };
  ready(start);
})();
