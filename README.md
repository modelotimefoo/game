# BLACKLEDGER — browser game source

This repository contains the source for the browser-based city and business simulation.

## Run locally

The project is static and does not require a package install. From the repository root, start a local web server:

```bash
python3 -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000) in a browser with WebGL enabled. Serve the files over HTTP rather than opening `index.html` directly so browser asset loading works consistently.

## Source layout

- `index.html` — game markup and entry point.
- `src/game.js` — game logic, WebGL rendering, city simulation, missions, business progression, and controls.
- `src/style.css` — HUD and menu styling.
- `assets/` and root-level model/texture files — game art and environment resources.
- `Download the full animation build.html` — preserved original single-file build.

## Controls

The in-game HUD displays the current controls. Core movement uses WASD and mouse look. Career gameplay starts in third-person; press B to cycle third-person, first-person, and front-facing outfit camera views. Shift sprints, C crouches, E interacts, G enters/exits vehicles, and M opens the map.

## Validation

The repository includes a lightweight Node-based source check:

```bash
node --check src/game.js
node scripts/smoke-check.mjs
```

GitHub Actions runs both checks for pushes to `main` and `blackledger/**` branches and for pull requests targeting `main`.

The playable career slice starts in third-person, includes enterable and staffed Briar District storefronts (books, pharmacy, barber, and gallery) with visible clerks and customers, counter interactions, paid local services, and varied shopper pedestrian behavior, a consolidated headquarters finance dashboard for cash flow, property income, business safes, payroll, operating margins, staffing, rotating local market demand synchronized to the in-game clock, rival pressure from expansion, and paid customer-retention campaigns, named local competitors, and timed rival promotions with counter-campaign decisions, and ledger activity, and a corporate evidence-gathering contract at Sundial Capital Annex. Existing business, mission, vehicle, and save systems are preserved. The smoke check verifies the HTML entry-point references, source presence, key game systems, pedestrian route/collision safeguards, and the espionage objective stages. It is not a substitute for a full interactive browser playtest.
