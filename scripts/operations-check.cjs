const assert = require('node:assert/strict');
const {chromium} = require('playwright');

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_BIN,
    args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader']
  });
  try {
    const page = await browser.newPage({viewport:{width:1280,height:720}});
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(process.env.GAME_URL || 'http://localhost:8000/');
    const click = name => page.getByRole('button',{name,exact:true}).click();
    const status = () => page.evaluate(() => {
      const L = living();
      return [profile.bank,L.rivalPressure.print,L.frontRep,L.intel,!!L.event];
    });
    await page.evaluate(() => {
      profile.bank=700;
      cityState().lots.print=true;
      const L=living();
      L.day=2;
      L.minute=480;
      L.rivalPressure.print=24;
      livingEvent();
      computer();
    });
    await click('Operations');
    assert.deepEqual(await status(),[700,24,1,0,true]);
    await click('Fund counter-campaign · $250');
    assert.deepEqual(await status(),[450,12,2,0,false]);
    // Seed the extraction boundary, leaving the real payout and report code in place.
    const finishLedger = win => page.evaluate(win => {
      mi=missions.findIndex(m=>m.name==='The Quiet Ledger');
      activeJob={mission:mi,title:missions[mi].name,price:500,name:'Test client'};
      mode='play';
      finish(win);
    },win);
    await finishLedger(false);
    assert.equal((await status())[3],0);
    await finishLedger(true);
    assert.match(await page.locator('#text').innerText(),/Sundial intel secured/);
    const bank=(await status())[0];
    await page.evaluate(()=>{livingEvent();livingTick(40);save();});
    await page.reload();
    await page.evaluate(()=>computer());
    await click('Operations');
    assert.match(await page.locator('#text').innerText(),/104 game min left/);
    await click('Use Sundial intel · Free');
    assert.deepEqual(await status(),[bank,0,3,0,false]);
    await page.evaluate(()=>{livingEvent();operationsBoard();});
    await click('Ignore rival promotion');
    assert.deepEqual(await status(),[bank,6,3,0,false]);
    await page.evaluate(()=>{livingEvent();livingTick(131);livingTick(1);});
    assert.deepEqual(await status(),[bank,12,3,0,false]);
    await page.evaluate(()=>{
      profile.bank=0;
      living().minute=480;
      livingEvent();
      resolveRivalOffer('pay');
      operationsBoard();
    });
    assert.deepEqual(await status(),[0,12,3,0,true]);
    assert.equal(await page.getByText('Fund counter-campaign · $250').count(),0);
    assert.deepEqual(errors,[]);
    console.log('Operations browser checks passed.');
  } finally {
    await browser.close();
  }
})();
