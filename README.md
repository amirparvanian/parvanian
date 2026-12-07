# Amir Parvanian — Ristrutturazioni a Torino

Sito statico bilingue (italiano/inglese), ricostruito mobile-first. Non richiede framework, Node.js, backend o build step.

## Esperienza video

- La pagina scorre normalmente: non c’è alcun blocco del touch, del wheel o dello scroll del body.
- La sezione iniziale resta sticky solo mentre lo scroll attraversa la sequenza, poi lascia passare alla sezione successiva.
- Il film non parte da solo. Il codice non chiama `play()`; ogni posizione di scroll seleziona direttamente il tempo corrispondente del film.
- Viene scelta una codifica H.264 più leggera e con keyframe frequenti sui telefoni; desktop usa il film originale.
- Se il browser non ha ancora decodificato il primo fotogramma, resta visibile il poster nitido, non un riquadro nero o sfocato.

## Pubblicazione su GitHub Pages

Estrai l’archivio mantenendo le cartelle. `index.html`, `styles.css` e `script.js` devono stare nella radice; i video devono restare in `assets/`.

Per aggiornare il repository `amirparvanian/parvanian` dal sito GitHub:

1. Alla radice del repository, sostituisci `index.html`, `styles.css` e `script.js` con quelli estratti.
2. Apri la cartella `assets/` nel repository e carica lì `scroll-film-mobile.mp4`. Il percorso finale deve essere `assets/scroll-film-mobile.mp4` (non un file nella radice). Se nel repository esiste un duplicato nella radice, quello non viene usato.
3. Conferma con **Commit changes** e attendi la pubblicazione di GitHub Pages.
4. Ricarica il sito svuotando la cache del browser.

Il rapporto dei tre controlli è in `QA-REPORT.md`. Il modulo prepara un messaggio WhatsApp; non salva i dati sul sito. Verificare il numero di telefono prima della pubblicazione.
