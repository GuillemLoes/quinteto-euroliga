# Quinteto histórico de Euroliga

Juego web de aficionados (no oficial): gira las ruletas de temporada y equipo, ficha jugadores reales de la Euroliga (2000-01 a 2025-26) y juega 32 partidos de liga regular, playoffs al mejor de 5 y la Final Four.

- `index.html`: la página del juego.
- `data.json`: plantillas y promedios por equipo y temporada.
- `scripts/`: scripts que generan `data.json` a partir de las páginas de Basketball Reference (`parse.py` lee las páginas descargadas, `pos.py` estima la posición, `build.py` escribe `data.json`).

Para probarlo en local: `python3 -m http.server` en esta carpeta y abrir http://localhost:8000.
