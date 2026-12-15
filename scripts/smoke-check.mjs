import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const html = readFileSync('index.html', 'utf8');
const css = readFileSync('src/style.css', 'utf8');
const js = readFileSync('src/game.js', 'utf8');

assert.match(html, /href=["']src\/style\.css["']/i, 'index.html must load the game stylesheet');
assert.match(html, /src=["']src\/game\.js["']/i, 'index.html must load the game engine');
assert.ok(css.trim().length > 100, 'game stylesheet must not be empty');
assert.ok(js.trim().length > 1000, 'game engine must not be empty');

for (const symbol of [
  'function cityLifeBuild(',
  'function resetStreetNPCs(',
  'function cityLifeTick(',
  'function cityLifeMesh(',
  'function cityStreets(',
  'function cityBuyLot('
]) {
  assert.ok(js.includes(symbol), `Missing required game system: ${symbol}`);
}

assert.ok(js.includes('walkLine(p[0],p[1],q[0],q[1])'), 'pedestrian routes must be checked against world collision');
assert.ok(js.includes("n.pause>0?'idle':'walk'"), 'pedestrians must use an idle pose when paused');
assert.ok(js.includes('w=5.0,d=4.5'), 'building footprints must leave pedestrian clearance on sidewalks');
assert.ok(js.includes('The Quiet Ledger'), 'the vertical slice must include its corporate espionage contract');
assert.ok(js.includes('Copy corporate ledger') && js.includes('Clone boardroom access key') && js.includes('Upload evidence package'), 'the espionage contract must have its three-stage evidence objective');
assert.ok(js.includes('function main(){if(devRun)leaveDev();avatarMode=1;'), 'career gameplay must start in third-person view');
assert.ok(js.includes('Third-person camera sits behind the operative'), 'third-person camera must use a rear chase position');
assert.ok(js.includes("$('cross').hidden=mode!=='play'||avatarMode===2;"), 'third-person aiming reticle must remain visible');
assert.ok(js.includes('cycle third-/first-person camera'), 'camera switching must be documented in the controls');

console.log('BLACKLEDGER source smoke checks passed.');
