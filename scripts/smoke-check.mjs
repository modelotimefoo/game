import './keys-payout-check.mjs';
import './streets-check.mjs';
import './traffic-check.mjs';
import './city-plan-check.mjs';
import { Script } from 'node:vm';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const html = readFileSync('index.html', 'utf8');
for(const file of ['keys.js','motion.js','relics.js','rides.js','falls.js','blackout.js','finishes.js','scores.js','county.js','county-art.js','ledger.js','briar-events.js','briar-score.js','counters.js','mission-atlas.js','street-life.js','residents.js','briar-fleet.js','briar-people.js','briar-plan.js', 'briar-renderer.js', 'briar-architecture.js', 'briar-world.js', 'briar-navigation.js','district-jobs.js','district-view.js','van-routes.js']){
 const script='src/'+file;
 assert.ok(html.includes(script)&&html.indexOf(script)<html.indexOf('src/game.js'),script+' must load before the engine');
 const source=readFileSync(script,'utf8');
 assert.ok(source.length>100);
 new Script(source,{filename:script});
}
const css = readFileSync('src/style.css', 'utf8');
const js = readFileSync('src/counters.js','utf8')+readFileSync('src/street-life.js','utf8')+readFileSync('src/game.js','utf8')+readFileSync('src/briar-navigation.js','utf8')+readFileSync('src/briar-world.js','utf8');

assert.match(html, /href=["']src\/style\.css["']/i, 'index.html must load the game stylesheet');
assert.match(html, /src=["']src\/game\.js["']/i, 'index.html must load the game engine');
assert.ok(css.trim().length > 100, 'game stylesheet must not be empty');
assert.ok(js.trim().length > 1000, 'game engine must not be empty');

for (const symbol of [
  'function cityLifeBuild(',
  'function resetStreetNPCs(',
  'function cityLifeTick(',
  'function cityLifeMesh(',
  'function buildBriar(',
  'function cityBuyLot('
]) {
  assert.ok(js.includes(symbol), `Missing required game system: ${symbol}`);
}

assert.ok(js.includes('walkLine(p[0],p[1],q[0],q[1])'), 'pedestrian routes must be checked against world collision');
assert.ok(js.includes("n.pause>0?'idle':'walk'"), 'pedestrians must use an idle pose when paused');
assert.ok(!js.includes('clearInteractionLayouts'), 'Never delete solids to clear a doorway');
assert.ok(js.includes('The Quiet Ledger'), 'the vertical slice must include its corporate espionage contract');
assert.ok(js.includes('Copy corporate ledger') && js.includes('Clone boardroom access key') && js.includes('Upload evidence package'), 'the espionage contract must have its three-stage evidence objective');
assert.ok(js.includes('function districtInteriorMesh(d)'), 'visitable storefronts must have dedicated interior geometry');
assert.ok(js.includes('function leaveDistrictInterior()'), 'storefront interiors must have a working street exit');
assert.ok(js.includes("kind:'districtShop'"), 'storefront counters must be interactable');
assert.ok(js.includes('CityRender.attach()')&&js.includes('CityRender.draw('));
assert.ok(js.includes("if(districtInterior){const d=districtBuildings.find(q=>q.id===districtInterior);if(d)districtInteriorMesh(d);return;}"), 'entering a store must rebuild the scene as an interior');
assert.ok(js.includes('function main(){if(devRun)leaveDev();avatarMode=0;'), 'career gameplay must start in first-person view');
assert.ok(js.includes('Third-person camera sits behind the operative'), 'third-person camera must use a rear chase position');
assert.ok(js.includes("$('cross').hidden=mode!=='play'||avatarMode===2||driving;"), 'third-person aiming reticle must remain visible on foot');
assert.ok(js.includes('cycle third-/first-person camera'), 'camera switching must be documented in the controls');

assert.ok(js.includes('function cityFinancePanel()'), 'the headquarters must provide a consolidated financial overview');
assert.ok(js.includes("['Financial overview',cityFinancePanel]"), 'the finance dashboard must be reachable from headquarters navigation');
assert.ok(js.includes('Recent ledger'), 'the financial overview must show recent transactions');
assert.ok(js.includes('avatarRig(d.x-.65,front+3.68,0,0'), 'each visitable storefront interior must be staffed by a visible clerk');
assert.ok(js.includes("i%3===0?'shopper'"), 'street pedestrian routes must include shopper behavior');
assert.ok(js.includes("avatarRig(d.x+1.92,front+2.04,0,-1.9,"), 'store interiors must show customer footfall alongside clerks');
assert.ok(js.includes('Briar Books neighborhood directory') && js.includes('Union Barber professional trim') && js.includes('Southline Gallery art commission'), 'local storefronts must offer paid services recorded in the economy ledger');
assert.ok(js.includes("frontRep(2)") && js.includes("frontRep(3)"), 'local shop services must feed public-facing reputation progression');
assert.ok(js.includes('function businessEconomyMetrics(l,r)'), 'owned businesses must calculate demand, sales, wages, and operating costs');
assert.ok(js.includes('r.staff*1.8'), 'staffing must create recurring payroll costs');
assert.ok(js.includes('r.arrears+=-m.net'), 'unprofitable operating periods must accrue business arrears');
assert.ok(js.includes('r.stash=Math.min(safeCapacity(r),r.stash+m.net-paid)'), 'positive operating cash flow must repay arrears before becoming collectable profit');
assert.ok(js.includes('Hire staff ·'), 'business safe management must support paid staffing expansion');
assert.ok(js.includes('Manage operations'), 'the headquarters finance dashboard must expose live business margins and staffing');

assert.ok(js.includes('function businessMarketPulse('), 'business demand must respond to a rotating local market cycle');
assert.ok(js.includes('Community event nearby') && js.includes('Competitor promotion'), 'market conditions must include positive and negative demand events');
assert.ok(js.includes('m.pulse.label') && js.includes('m.pulse.nextChange'), 'business operations and finance views must explain current market conditions');

assert.ok(js.includes('gameMinute=minute??(L.day*1440+L.minute)'), 'market cycles must follow the saved in-game calendar rather than wall-clock time');
assert.ok(js.includes('nextChange:(cycle+1)*30-gameMinute'), 'market pulse countdown must use in-game minutes');

assert.ok(js.includes('rivalPressure:{}'), 'saved business state must initialize rival pressure');
assert.ok(js.includes('function launchLoyaltyCampaign('), 'owned fronts must offer a paid customer-retention action');
assert.ok(js.includes('L.rivalPressure[id]=clamp((L.rivalPressure[id]||0)+8,0,60)'), 'front renovations must attract competitive pressure');
assert.ok(js.includes('(1-rivals*.004)'), 'rival pressure must reduce operating demand');
assert.ok(js.includes('Rival pressure:'), 'front and operations panels must surface competitive pressure');

assert.ok(js.includes("const rivalCompanies={print:'Northstar Press'"), 'owned business categories must have named rival companies');
assert.ok(js.includes("resolveRivalOffer('pay')") && js.includes("resolveRivalOffer('ignore')"), 'rival offers must have accept and decline outcomes');
assert.ok(js.includes('Fund counter-campaign · $250'), 'operations board must expose a paid rival response');
assert.ok(js.includes('Rival promotion gains ground'), 'declining rival offers must increase pressure');
assert.ok(js.includes("e.kind==='rival_offer'"), 'rival promotion events must resolve separately from generic events');
console.log('BLACKLEDGER source smoke checks passed.');
