# Corsones Consulting

Skypark is a solo parkour challenge in the central park south of Milepost Market. Select it on the map, walk to the gold sign and press Use. Climb four galleries with checkpoints every six jumps. Clear all 48 jumps to unlock the Cyclone minigun. If the hotbar is full, equip it at the office armory.

## Voice credits

The game uses a bundled mix of recordings from [AAron – Aussie Announcer](https://azzurrobatic.itch.io/aaron) by Azzurro Batic and [Military Voice Pack 2](https://void1gaming.itch.io/military-voice-pack-2) by VOiD1 Gaming. The mix includes 51 takes for 31 events. The short spoken cues are paired with more specific on-screen guidance. Dialogue works locally and requires no speech service. The two packs are included for in-game playback.

Street greetings and character reactions use [Super Dialogue Audio Pack by Dillon Becker](https://dillonbecker.itch.io/sdap) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Creature vocals are adapted from [Zombies & Ghouls by VoiceBosch](https://voicebosch.itch.io/zombies-and-ghouls-audio-pack). The adapted creature recordings are licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Audio was trimmed, filtered, level-matched and compressed for the game.

This repository contains the source for the browser-based city and business simulation.

## Combat controls

The sight widens with spread and tightens as your aim settles. An amber tick warns of low ammo, red marks an empty magazine, and the mint ring shows reload progress. Press **R** or tap **Reload** to reload early. With no rounds left in the gun or its reserves, **R** or **Swap** selects the next loaded weapon in your belt. A live mystery box trade takes priority while you are beside the prize.

To check the sight and reload controls against a running local build, set `GAME_URL` to its address and run `node scripts/sight-check.cjs` with Playwright installed. The check covers touch and keyboard swaps, shot spread, reload cancellation and caption placement.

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
- `src/van-routes.js` — van dispatch, stolen cargo, stop markers and smuggling progression.
- `src/district-view.js` — daylight, traffic, driving camera and storefront furnishings.
- `src/style.css` — HUD and menu styling.
- `assets/` and root-level model/texture files — game art and environment resources.
- `Download the full animation build.html` — preserved original single-file build.

## Briar District

The playable city spans 120 by 96 metres. Four avenues cross four streets. The office, west annex and optional east wing occupy the centre block. Briar Motors and its two display vehicles occupy the southeast block. The market and kiosks face Briar Street, with the parks and waterfront beyond them. Use **M** to choose any of the 15 destinations.

- `src/briar-plan.js` holds the street axes, building footprints, protected entrances and parks. The independent checks in `src/city-plan.mjs` read the same data and include the dealership forecourt. The road corridor includes a one-metre minimum setback on each side.
- `src/briar-world.js` and `src/briar-architecture.js` generate static geometry and solids. Streets have disjoint asphalt sections, raised curbs and explicit intersections. Streets terminate at the perimeter. Decorative background buildings across the water are outside the playable area.
- `src/briar-renderer.js` stores the static city in a GPU buffer and culls batches behind the camera. It bakes a 2048-pixel shadow map when buildings change. Sun direction is fixed. The district clock changes the sky, window lighting and streetlights. Reflections are approximations. Lower-memory devices use smaller texture atlases. A colored fallback draws while materials stream in.
- `src/briar-navigation.js` shares street dimensions with the minimap, route planner and vehicle collision checks. Doors and building fronts keep their collision boxes. Pedestrian routes are checked against solids. Moving people and passing traffic can temporarily obstruct a route.
- `src/briar-people.js` supplies shaped mesh profiles for the animated character rig. `node scripts/pack-cars.mjs` regenerates `src/briar-fleet.js` from NormalCar1, NormalCar2, SportsCar and SportsCar2 in this repository. The compact, sedan, coupe and luxury vehicles use these meshes. The bike, pickup and ice cream van retain their specialized geometry.

### Materials and design references

The [Poly Haven CC0 collection](https://polyhaven.com/license) supplied the following surfaces. Each has a color texture and an OpenGL normal map, converted to WebP for local delivery. The first four use 2048-pixel color textures. Other color maps and all normal maps use 1024 pixels.

- [Clean asphalt](https://polyhaven.com/a/clean_asphalt)
- [Concrete pavement](https://polyhaven.com/a/concrete_pavement)
- [Red brick](https://polyhaven.com/a/red_brick)
- [Sandstone blocks](https://polyhaven.com/a/sandstone_blocks_05)
- [Weathered brown planks](https://polyhaven.com/a/weathered_brown_planks)
- [Concrete wall](https://polyhaven.com/a/concrete_wall_004)
- [Grass and rock](https://polyhaven.com/a/aerial_grass_rock)
- [Grey roof](https://polyhaven.com/a/grey_roof_01)

Design references include [NACTO lane widths](https://nacto.org/publication/urban-street-design-guide/street-design-elements/lane-width/), [MDN WebGL best practices](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices) and [LearnOpenGL shadow mapping](https://learnopengl.com/Advanced-Lighting/Shadows/Shadow-Mapping). Dimensions are tuned for gameplay.

## Controls

The in-game HUD displays the current controls. Core movement uses WASD and mouse look. Career gameplay starts in third-person. Press B to cycle third-person, first-person, and front-facing outfit camera views. Shift sprints, C crouches, E interacts, G enters/exits vehicles, and M opens the map.

## Play a district job

1. Start a career and press **M → Businesses**. Briar Jewelers costs $650 of your starting $800.
2. Press **M** in gameplay and select **Briar Jewelers**. Open the office front door with **E** and follow the mint line. It shows a walking route, which can use gaps too narrow for a car.
3. Face the shop entrance, press **E**, and choose **Mission board → Start job**. The map tracks your destination automatically.
4. At Southline Gallery, use **E** at the door and again at the counter. Select **Display Case Job**. Collect $260 here or take the stolen brooch to Briar Books & Records for $365 total. The second stop also earns one extra reputation point.
5. Each stage adds 2.5% to sales at the originating business. Complete all six to reach 15%. Juniper Apothecary, Foundry Social Club, Switchyard Cafe and Briar Wash & Fold each have their own six jobs and sales bonuses.

Only one business job can be active. The current stop survives a reload. To abandon a route without payment, open **M → Cancel district job** and confirm. Earlier stages stay complete. Existing timed jobs from older saves remain collectible from their boards. All newly started business jobs require player actions.

After each job you can double-cross the crew. The original fee is banked. The bonus is about half of that fee, rounded to the nearest $5. You have 45 seconds to clear the red zone. Police respond and heat rises by 12. A citation or timeout forfeits the bonus. Replay scores after all six stages without increasing the sales cap.

## Contraband van routes

After seven paid contracts, buy the $7,200 ice cream van at Briar Motors. Open **Business missions → Start job → Start at depot**. Dispatch puts you in the van on East Broad. The route list shows each stop before departure.

- Follow the mint line, brake with **Space** inside the ring, then press **E** while still driving. Trade stolen goods in the order the buyer requests. A first-try handoff earns $25. A mistake costs the bonus and adds two heat once per stop.
- Fees and bonuses pay out after the last stop. Completed stops are saved. After a reload use **M → Resume at van depot** to drive from the depot to the next outstanding stop. Canceling forfeits the current route fee and bonuses.
- Each of the six routes adds $30 per minute to passive van racket income. At level six that’s $180 per minute, capped at $2,160 between collections. Open **Financial overview → Manage routes → Collect van income** to bank it. Finishing a new route also pays out income accrued at the previous level.

## Driving and city life

Set a destination on the map to follow mint arrows on the road. The minimap counts down to your next turn and marks the corner in gold. Brake when the arrows turn orange. Gold county gates are drive-through checkpoints. At a buyer, lose the police and stop in the ring to sell. Check your ledger for the base price and each bonus earned.

Select an owned vehicle at Briar Motors, find an open stretch of street and press **G**. Use **W/S** for throttle and reverse, **A/D** to steer, **Space** to brake and **G** to return to walking. Hold **B** or **Rear** at a stop or while reversing to see the parking view in cars, trucks and vans. Guidelines follow the steering and check up to 3.6 m of travel, including clearance for the front corners. Amber and red warn of nearby obstacles. Distances are estimates for the current steering angle. Park before entering a building or using a business counter. Seven vehicles circulate around the western blocks and yield to the player. Traffic is confined to that circuit. Street lighting and sky color follow the saved district clock.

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
node scripts/briar-check.cjs
node scripts/street-check.cjs
node scripts/district-check.cjs
node scripts/operations-check.cjs
node scripts/van-check.cjs
```

Set `GAME_URL` or `CHROME_BIN` to override the address or browser executable. Each test uses an isolated browser profile.

- Briar checks load all textures, verify WebGL state, sweep all eight roads, and check entrances, counters, both office doors, the full vehicle roster and sidewalk routes in a fresh and upgraded district.
- Street checks advance rendered frames in all camera modes, drive and brake, check the traffic circuit against static collisions, and verify storefront entrance and exit positions.
- District checks buy the first shop and use keyboard and menu interactions to complete its first follow-up across a reload. The test advances along route coordinates and checks collisions. Separate fixtures exercise 60 settlement paths, duplicate collection, cancellation, legacy timed jobs and the sales bonus.
- Operations checks simulate the extraction result and verify the Sundial reward, promotion responses, timeouts and reload behavior.
- Van checks simulate driving and braking on the first two routes. Later stages follow collision-checked route coordinates. The checks cover all 16 orders, retries, reloads, bonuses, income banking and the six-level cap.

## Publish the game on Cloudflare

The production Worker is `game`. Workers Builds watches `main` at the repository root. Leave the dashboard build command empty and set the deploy command to `npx wrangler deploy`. Wrangler runs the build from `wrangler.toml` before it uploads the static site. Keep development changes on `blackledger/vertical-slice` until they are ready for release.

For a local release check, use Node 24 and run these commands from the project root.

```bash
npm ci
npm run build
npx wrangler deploy --dry-run
npm run preview
```

The build checks the source and creates `dist/` with the entry page, its local scripts, stylesheet, 16 material files and a SHA-256 manifest. It excludes the original uploads, model archives, tests and build tooling. Add new runtime resources to the build if the game starts loading additional files.

After a production push, compare the public [release manifest](https://game.corsonesconsulting.workers.dev/release.json) with the local `dist/release.json`. Then open the [live game](https://game.corsonesconsulting.workers.dev/) in a fresh browser session. GitHub validation and the Cloudflare deployment are separate checks.

## Street encounters and contracts

Face a pedestrian within 1.85 metres in free roam. J greets them. The first three different people greeted per game day each add one reputation point. H shoves. Residents within 27 metres react, with at most two nearby witnesses chosen to push back per initial crowd. Red dots on the district map mark those witnesses. Move away to disengage. Repeated shoves raise heat and refresh a 20% customer demand loss lasting 30 game minutes. Clerks remain available for transactions. Street encounters are disabled indoors, in vehicles and during missions.

M cycles the mission map. Mint squares show exits, blue marks an entry-only door and dotted lines lead to available task stations or extraction. The planner samples collision geometry every 33 cm. Moving characters can temporarily obstruct the route.

The two rigged meshes, four hairstyles and face and eye textures under models come from the FBX, glTF and PNG files in this repository. Run Blender in background mode with scripts/pack-people.py to regenerate the binary meshes. Clothing, hats and glasses are built at runtime. The lightweight character models remain as a loading fallback. Run scripts/resident-check.cjs and scripts/mission-check.cjs with Node and Playwright against GAME_URL, optionally setting CHROME_BIN.

## Counters and getaways

Press E at a counter. Local menus show services, purchases and work for that location. The district map groups shops, services and businesses. Select a destination to mark it. Detailed accounts are under Business safe, then View accounts.

Eight stores offer a fictional robbery event. Confirming starts a 60-second real-time countdown. Cash is pending until the player leaves the red circle outdoors. Menus and reloads do not stop the clock. A store takes four minutes to reset. Each consecutive escape within the two-minute bonus window adds $25 to the next offer, up to $100. The stars show the streak. An expired escape forfeits pending cash and resets the streak.

A shove can knock pedestrians down temporarily. Fatal hits remove them for the current visit. Repeated H shoves within 2.5 seconds can knock down a pedestrian. Street incidents affect reputation and heat. Run scripts/counter-check.cjs and scripts/encounter-check.cjs with the same Playwright settings described above.

## First run, patrols and soundtrack

Choose Guided tutorial on the title screen to practice moving, switching views, opening the office, navigating the district map and visiting Milepost Market. T ends the tour. Finish active business jobs and pending raids before starting a tour.

Police appear on foot in free roam following a street incident. Patrol stars are separate from the store streak. A citation deducts $45 per patrol level up to the available balance and forfeits pending getaway cash. Patrol units are transient.

Equip a smoke canister or sound decoy to preview the arc and landing ring. Look down for a shorter toss. Press F or click to throw. On touchscreens, drag Throw to aim and release to toss. A blocked throw keeps the item. The spent slot counts down the effect. On the street, mint marks smoke and the dashed gold ring shows how far a decoy can attract searching officers.

When police lose sight of you, the minimap shows each searching officer’s view in orange. Slip behind them and crouch to shrink the detection halo. Moving vehicles and horns draw attention from farther away. Break sight with cover or smoke, then leave the dashed amber circle and crouch still or park quietly to clear the search twice as fast.

The Web Audio score uses original programmed melodies, bass, chords and percussion with separate location arrangements. Engines, tyre sounds, footsteps and sirens use the master channel. Music volume is adjustable separately. All sound starts after a user interaction.

Vehicle dimensions in metres are defined in src/briar-navigation.js. The mesh renderer scales the four car models from the packed data at runtime. Test the tour, patrol, soundtrack states and car extents with scripts/patrol-check.cjs.

### Running a business

Check rent and shop profit separately at a property. A hiring or upgrade preview shows the change in profit at current demand, estimated payback and the remaining balance. HQ's financial overview collects available rent, safe proceeds and van racket income together. Existing properties stay owned. New rates also apply to elapsed time that has yet to be calculated. Use the up and down arrows at a counter, Enter to choose and Escape to back out where a back action is available. Music volume is saved with your profile.

Run `node scripts/ledger-check.cjs` against the local server to check collections, investment previews and activity poses in both camera views.

### Getting around Briar

Press M to open or close the district map. Select any labelled building directly or use the category list. Recent stops appear beside HQ and Motors. Owned businesses show their available rent. During a district job the map follows the assignment.

The arrow under the minimap points along the route relative to the direction you face. While driving, the solid line ends in the street and the dotted section shows the walk to the door. Press G to switch to walking. Hold B while driving for a rear view. Delivery van orders retain their roadside service rings.

Run `node scripts/navigation-check.cjs` to check 45 route connections, map interaction, job priority and the driving display.

### North County

Press M and choose North County. Follow either inner northbound road across North Street. The west farm is at the first rural crossing and the east airfield at the second. Approach the outdoor desks on foot and press E.

Orchard Vale costs $450. Grow banned Emberbells, Goldwhisper or Void orchids. Time passes while the game is closed. Watering a batch once removes a quarter of its remaining time. Expand to four beds. Harvest and sell at the barn or select a delivery route and sell at Milepost Market for 40% extra. The contraband remains in your save.

Northwind sells the Kestrel helicopter ($3,600) and Skylark plane ($5,200). Choose Fly at the airfield. Takeoff and altitude are automatic. Steer with A/D, use W/S to change speed and press G for automatic landing. Press E over the farm to drop the stolen art before returning for $165 by helicopter or $215 by plane. Returning without a drop pays nothing. Flights stay over North County. Aircraft ownership is saved, flights are temporary.

Use scripts/county-check.cjs for road clearance, field and hangar access, growing, sales, purchase persistence and both flight modes.

## Crew scores and contract checks

Open **M → Crew scores** in Briar. Owning Briar Jewelers opens Borrowed Light. Visit the first property, choose a deal inside the marked shop and collect at the final property. High stakes adds a 60-second real-time limit and a patrol response. A citation or missed deadline removes only the bonus. The district map can cancel the run.

Contract panels show progress while you stay close with a clear line of sight. A contested hold pauses. In The Long Walk wait for the guide within three metres and in clear sight at the exit. One Last Ride requires the south Turnstile. Failed contracts can restart from the result screen.

With Playwright installed, set GAME_URL to a served build and CHROME_BIN to a Chromium executable. Run node scripts/gameplay-check.cjs for objective triggers, simulated combat outcomes, all three escort routes and payout rules. Run node scripts/scores-check.cjs for score branches and node scripts/finish-check.cjs for material and geometry checks. The eight finishes are generated locally from a fixed seed at startup.

## Blackout · Zombie survival

Choose **Blackout → Start survival** on the home screen. The endless mode uses Briar District, separate points, a five-slot inventory and a local best-round record. The office poster still starts the smaller Gnome of the Dead arcade game.

* **M** expands the map. The cyan question mark, compass direction and sky beam all mark the mystery box. Spend 950 points to roll without pausing. The weapon floats above the lid for 12 seconds. Press E or Use to take it, or R or Trade to replace a held gun. With a full bar, Use replaces the current gun. With the map open, tap a destination or press 1 for the mystery box and 2–5 for the nearest machine of each perk type. Street equipment remains available in the world.
* **E** interacts with the closest marked item. Collecting a duplicate refills it. When all five slots are full a new item replaces the selected slot.
* A round ends when all spawned and queued enemies are gone. Each break grants 12 seconds, full health, 200 points and a build credit. A barricade takes six hits. A pulse trap slows nearby enemies for 25 seconds. Further builds cost 200 points each.
* In Blackout co-op, equip a weapon and press **K** or tap **Crew → Need ammo**. Your teammates see a gold ring for 15 seconds. Press **K** again or switch weapons to cancel. On foot within 3 m, a teammate carrying that weapon can press **L** or tap **Crew → Give**. Up to one magazine moves between reserves. Loaded rounds stay put.
* In Blackout co-op, a downed player temporarily takes priority over your saved map pin. Follow the red route on foot. Hold **E** or **Revive** for two seconds in reach of your teammate. Your saved directions return after the rescue.
* Eight neon machines sell four perks. Press Use twice within three seconds to buy one for the current run. Flash Fizz speeds reloads, Pulse Pop boosts healing, Dash Lime speeds movement, and Knockout cuts shove cooldowns. Every kill has a 2% chance to drop a new weapon until one drops that round. Unclaimed loot expires after 32 seconds or at the next round. Power-ups appear every 28 kills.
* **G** enters or parks a nearby vehicle. In the campaign, taking a traffic vehicle alerts police. Taken cars last for the visit and leave garage ownership unchanged.

Patrols accelerate, turn and search before standing down. An officer in contact for two seconds can issue a citation. Fallen people use joint constraints and floor and wall contacts. The renderer keeps at most 18 fallen bodies at a time. Leaving the district resets transient characters.

For scripted browser coverage, use scripts/blackout-check.cjs for round transitions and purchases, scripts/endurance-check.cjs for randomized parking, late rounds and game over, and scripts/response-check.cjs for patrols, skeletal falls, vehicle ownership and NPC interactions.

## Blackout in North County

Follow either northbound road from Briar to Orchard Vale or Northwind Airfield. The M map shows the whole region. Each paid roll has a 15% chance to trigger a harmless burst and move the box to a different open location. In co-op the host keeps the whole pickup window open. The compass and cyan beam follow the active box. Fires, smoke and drifting ash are atmospheric and cause no damage.

The campaign map marks walk-in ground floors. The barn and hangar have open bays. In Blackout, doors are open across the district. The three new fictional weapons are Winterglass, Storm Choir and Sunfall. They are also in the campaign equipment catalog at HQ tiers one through three.

Run scripts/north-check.cjs for both county crossings, room access, box rotation and effects. Run scripts/pursuit-check.cjs for doorways with crowds, moving players and campaign restoration.
