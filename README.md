# Halcyon — la città accesa

Skin e motore del GDR play by forum **Halcyon** su ForumFree (provemashup.forumfree.it).
Ambientazione originale: una metropoli sulla costa est degli Stati Uniti, tra New York e Boston, nel nostro mondo, nel 1996 (dal 2027 il 1997).
Una stella caduta nel 1888, il Cuore, dentro la Guglia; una cometa il 25 marzo 1996; le Schegge che danno i poteri;
tre Anelli (Oro, Argento, Ferro), le Sette Case (dinastie), ANGEL, le Maschere, i Riflessi e una Barriera di luce.

## File

| File | Che cosa fa |
| --- | --- |
| `hc-boot.js` | Si carica per primo: prefisso `hc:` per i dati salvati, tema Notte/Giorno, la Barriera per chi non ha un account |
| `hc.css` | Tutta la grafica: base Oltre la Foschia / Solaria + strato Halcyon (sezione 14 in fondo) |
| `hc.js` | Il motore: prima pagina, mappa, Osservatorio, nastro del Faro, Conchiglia (il telefono), fascicoli, dadi di Orbite, il Codice |
| `forumfree/` | I quattro riquadri HTML e la base di emergenza per "Colori e stili" |

## Come si aggiorna

1. Carica i file nuovi su GitHub.
2. Copia il codice del commit e scrivilo (tre volte) nel riquadro `1-in-cima.html` al posto di quello vecchio.
3. Incolla il riquadro in ForumFree: Amministrazione → Grafica → Codice HTML, riquadro "in cima".

## Il sistema: Orbite

Forged in the Dark (da *Blades in the Dark*, J. Harper, CC BY 3.0). Dodici azioni in tre attributi
(Stile, Ingegno, Azione), d6, posizione ed effetto, Pressione 0–9, Esposizione 0–4, Cicatrici 0–4,
Luce come esperienza. Si parte con 8 pallini, massimo 28 su 48; i Ranghi vanno da Scintilla a Supernova.

I tag nei messaggi: `[tiro Azione posizione effetto]`, `[resistere Attributo]`, `[pressione +N motivo]`,
`[esposizione +N]`, `[cicatrice Nome]`, `[orologio Nome v/m]`, `[luce +N]`, `[pg Nome]`.

## Configurazione dello staff (riquadro homepage)

- `<i data-flash>…</i>`: notizie del nastro "Il Faro, ultim'ora".
- `<i data-png="Nome" data-v="3" data-m="8" data-t="…"></i>`: gli orologi di chi muove la città.

Con `localStorage["hc:um:dev"] = "1"` il motore non parte (per provare una copia nuova).

## Visibilità

Tutte le sezioni sono invisibili e con divieto d'accesso per utenti e visitatori (si vedono solo da admin/staff),
finché lo staff non decide di aprire. Chi non ha un account vede solo la Barriera (hc-boot.js).
