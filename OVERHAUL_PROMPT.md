# Prompt for Cloudflare / coding agent

You are taking over a browser-based first-person game project. Preserve the working gameplay while refactoring the project into a maintainable web deployment and replacing the weak outdoor city/NPC prototype with an asset-driven architecture.

## Source of truth
Start with `game_current_working_build.html`. Do NOT start from later experimental city reset/blockout versions. Make a backup before refactoring and keep the original playable.

## Non-negotiable gameplay to preserve
- Main menu and Developer Maxed Test Build.
- First-person movement, aiming, weapons, ammo/reload, equipment, missions, combat and extraction.
- Office interior, construction/upgrades, customization, bathroom/bedroom, phone/computer, deliveries and business progression.
- Player businesses/enterprises and their progression/economy.
- Vehicles and driving.
- Existing UI/HUD/minimap/save systems.
- Interaction animation pass: phone pickup, hand reach, doors, washing, controls/keypad, NPC handoff, pickup/place, reload motion.

## Refactor target
Split the monolithic HTML into a normal project, for example:
- `/index.html`
- `/src/game.js`
- `/src/world/city.js`
- `/src/world/collision.js`
- `/src/npc/npc-system.js`
- `/src/interaction/animations.js`
- `/src/systems/missions.js`
- `/src/systems/businesses.js`
- `/src/systems/vehicles.js`
- `/src/ui/ui.js`
- `/assets/models/...`
- `/assets/textures/...`
- `/assets/audio/...`

Do this incrementally. After every extracted subsystem, confirm the game still boots and Developer Maxed Test Build still launches.

## Assets/research direction
The repository may include Quaternius, Kenney and/or user-provided licensed/free assets. Inventory files first. Reuse actual models/textures when present rather than recreating them with placeholder boxes. Do not silently invent missing assets. Maintain a manifest with source, license and in-project path for each external asset.

Look specifically for these environment categories when present:
- modular downtown buildings
- roads/intersections/sidewalks
- storefronts/doors
- street furniture and props
- cars
- humanoid characters and animations

Uploaded/user-provided texture set names already associated with this project include:
- T_Dirt_BaseColor.png
- T_Dirt_Normal.png
- T_Dirt_ORM.png
- T_MarbleFloor_BaseColor.png
- T_MarbleFloor_Normal.png
- T_MarbleFloor_ORM.png
- T_MetalConcrete_BaseColor.png
- T_MetalConcrete_Normal.png
- T_MetalConcrete_ORM.png
- T_Ornaments_BaseColor.png
- T_Ornaments_Normal.png
- T_Ornaments_ORM.png
- T_Noise_Drips.png
- T_lit_interior_1.png
- T_lit_interior_2.png

Identify PBR sets correctly: BaseColor is albedo/color, Normal is normal data, and ORM is a packed material texture whose channel interpretation must be verified from the asset documentation/material files before wiring it up.

## Outdoor city overhaul
The outdoor city must be rebuilt from the road network outward, not by scattering buildings first.

1. Establish a deterministic world coordinate system.
2. Place modular road/intersection pieces on a grid.
3. Define sidewalks as a separate navigable graph.
4. Derive city parcels/blocks from the road grid.
5. Place buildings only inside parcels and orient storefronts toward sidewalks/roads.
6. Reserve specific parcels for player businesses.
7. Add true entrance points attached to actual door openings.
8. Add parks/plazas/alleys only after traversal is validated.
9. Add props, parked cars, lights, signs and vegetation after collision/nav validation.
10. Build the minimap from the same city data, never a separate approximate layout.

## Collision requirements
- Roads must never be blocked by building colliders.
- Sidewalks must never pass through building colliders.
- Building collision should come from explicit simple collision shapes, not display mesh bounds when that produces bad traversal.
- Doors/entrances must have clear traversal volumes.
- Add automated tests that sample every road centerline, intersection, sidewalk segment, business entrance and player spawn.
- Developer spawn must always land in a valid unblocked location.

## NPC overhaul
Replace the current synchronized/shared-route pedestrian behavior.

Create an NPC manager with:
- minimum spawn separation
- unique route/destination assignment
- sidewalk navigation graph
- independent speeds and animation phase offsets
- destination queues or avoidance so NPCs do not overlap
- local separation/steering
- crossing nodes at streets
- despawn/respawn away from player where appropriate

Behavior states should include at minimum:
- walk_to_destination
- idle
- wait
- browse/store customer
- store employee/clerk
- seated/park visitor when suitable assets exist
- walk-in seller
- delivery NPC
- cross_street

NPCs should not all animate, turn or pause at the same time. Dedicated interactive NPCs must remain persistent long enough for the player to interact with them.

## Business interactions
- Enterable businesses should have visible, functioning doors.
- Door interaction should animate and transition cleanly.
- Walk-in seller must physically arrive at a defined meeting point, wait, perform a handoff interaction, update inventory, then leave/despawn appropriately.
- Business upgrades should result in visible world changes where possible.

## Animation/interaction requirements
Keep or improve first-person animations for all meaningful interactions. Where suitable assets/rigged animations exist, replace procedural placeholders with proper animation clips. Cover phone, doors, pickup/place, handoff, switches/buttons, computer/terminal, vehicle enter/exit, delivery collection, reload, equip/unequip, weapon fire/recoil, washing/rest interactions, mission terminals and business interactions.

## Rendering/materials
Use the supplied textures and imported asset materials correctly. Ensure textures are served as static assets and do not embed huge binary assets into JavaScript. Add sensible fallback materials when an asset is missing, but log the missing asset clearly.

## Cloudflare deployment
Make the final project appropriate for static hosting on Cloudflare Pages if the game remains fully client-side. Keep paths relative and deployment-safe. Add a README with local preview/build/deploy instructions that match the actual project created. Do not require secrets for public game assets.

## Quality gates
Do not call the overhaul complete until all of these pass:
1. clean boot with no uncaught console errors
2. main menu visible
3. normal game starts
4. Developer Maxed Test Build starts
5. office traversal works
6. outdoor spawn works
7. every road/intersection traversal test passes
8. business entrances are reachable
9. NPC spawn positions are separated
10. NPCs visibly follow different behaviors/routes
11. missions can still launch
12. business UI/progression still opens
13. vehicles can still be entered/driven
14. reload/interaction animations still execute
15. save/load still functions

## Working style
Prioritize correctness over adding more content. Never delete a working subsystem merely to simplify the refactor. Make small commits/checkpoints. If a feature is temporarily broken during refactor, fix it before moving to the next subsystem. Document any asset that cannot be loaded and why.
