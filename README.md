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
- `src/district-jobs.js` — neighborhood jobs, route selection, walking paths and payouts.
- `src/van-routes.js` — van dispatch, customer tickets, stop markers and vending progression.
- `src/district-view.js` — daylight, traffic, driving camera and storefront furnishings.
- `src/style.css` — HUD and menu styling.
- `assets/` and root-level model/texture files — game art and environment resources.
- `Download the full animation build.html` — preserved original single-file build.

## Controls

The in-game HUD displays the current controls. Core movement uses WASD and mouse look. Career gameplay starts in third-person; press B to cycle third-person, first-person, and front-facing outfit camera views. Shift sprints, C crouches, E interacts, G enters/exits vehicles, and M opens the map.

## Play a district job

1. Start a career and press **M → City properties**. Briar Jewelers costs $650 of your starting $800.
2. Press **M** in gameplay and select **Briar Jewelers**. Open the office front door with **E** and follow the mint line. It shows a walking route, which can use gaps too narrow for a car.
3. Face the shop entrance, press **E**, and choose **Mission board → Start job**. The map tracks your destination automatically.
4. At Southline Gallery, use **E** at the door and again at the counter. Select **Display Case Job**. Collect $260 here or take the mounting guide request to Briar Books & Records for $365 total. The second stop also earns one extra reputation point.
5. Each stage adds 2.5% to sales at the originating business. Complete all six to reach 15%. Juniper Apothecary, Foundry Social Club, Switchyard Cafe and Briar Wash & Fold each have their own six jobs and sales bonuses.

Only one business job can be active. The current stop survives a reload. To abandon a route without payment, open **M → Cancel district job** and confirm. Earlier stages stay complete. Existing timed jobs from older saves remain collectible from their boards. All newly started business jobs require player actions.

## Ice cream routes

After seven paid consulting contracts, buy the $7,200 ice cream van at Briar Motors. Open **Business missions → Start job → Start at depot**. Dispatch puts you in the van on East Broad. The route list shows each stop before departure.

- Follow the mint line, brake with **Space** inside the ring, then press **E** while still driving. Select the flavors in order from bottom to top. A first-try order earns $25. A wrong scoop resets that order and costs only that stop’s tip.
- Fees and tips pay out after the last stop. Completed stops are saved. After a reload use **M → Resume at van depot** to drive from the depot to the next outstanding stop. Canceling forfeits the current route fee and tips.
- Each of the six routes adds $90 per minute to passive vending income. At level six that’s $540 per minute, capped at $6,480 between collections. Open **Financial overview → Manage routes → Collect van income** to bank it. Finishing a new route also pays out income accrued at the previous level.

## Driving and city life

Select an owned vehicle at Briar Motors, find an open stretch of street and press **G**. Use **W/S** for throttle and reverse, **A/D** to steer, **Space** to brake and **G** to return to walking. Park before entering a building or using a business counter. Three vehicles circulate around the market and slow for nearby pedestrians and the player. Traffic is confined to that circuit. Street lighting and sky color follow the saved district clock.

## Validation

The repository includes a lightweight Node-based source check:

```bash
node --check src/game.js
node scripts/smoke-check.mjs
```

GitHub Actions runs both checks for pushes to `main` and `blackledger/**` branches and for pull requests targeting `main`.

## Rival promotions

Open **Office computer → Operations** to review a promotion. You have 150 in-game minutes to respond. A $250 campaign cuts pressure by up to 12 points and earns one reputation point. Extract successfully from **The Quiet Ledger** to get the same benefit for free once per extraction. Unused Sundial intel carries over between sessions. Ignoring a promotion or letting it expire adds up to six pressure points.

## Browser regression tests

With the server running on port 8000, install Playwright and Chromium for testing, then run the checks from the repository root.

```bash
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node scripts/street-check.cjs
node scripts/district-check.cjs
node scripts/operations-check.cjs
node scripts/van-check.cjs
```

Set `GAME_URL` or `CHROME_BIN` to override the address or browser executable. Each test uses an isolated browser profile.

- Street checks advance rendered frames in all camera modes, drive and brake, check the traffic circuit against static collisions, and verify storefront entrance and exit positions.
- District checks buy the first shop and use keyboard and menu interactions to complete its first follow-up across a reload. The test advances along route coordinates and checks collisions. Separate fixtures exercise 60 settlement paths, duplicate collection, cancellation, legacy timed jobs and the sales bonus.
- Operations checks simulate the extraction result and verify the Sundial reward, promotion responses, timeouts and reload behavior.
- Van checks simulate driving and braking on the first two routes. Later stages follow collision-checked route coordinates. The checks cover all 16 orders, retries, reloads, tips, income banking and the six-level cap.

## Publish the game on Cloudflare

The production Worker is `game`. Workers Builds watches `main` at the repository root. Leave the dashboard build command empty and set the deploy command to `npx wrangler deploy`. Wrangler runs the build from `wrangler.toml` before it uploads the static site. Keep development changes on `blackledger/vertical-slice` until they are ready for release.

For a local release check, use Node 24 and run these commands from the project root.

```bash
npm ci
npm run build
npx wrangler deploy --dry-run
npm run preview
```

The build checks the source and creates `dist/` with the entry page, its local scripts and stylesheet, and a SHA-256 manifest. It excludes the original uploads, model archives, tests and build tooling. Add new runtime resources to the build if the game starts loading additional files.

After a production push, compare the public [release manifest](https://game.corsonesconsulting.workers.dev/release.json) with the local `dist/release.json`. Then open the [live game](https://game.corsonesconsulting.workers.dev/) in a fresh browser session. GitHub validation and the Cloudflare deployment are separate checks.
