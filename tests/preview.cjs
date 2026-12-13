const {chromium}=require('playwright');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const out=process.env.OUT||require('node:os').tmpdir();
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true});
  try{
    const page=await browser.newPage({viewport:{width:1440,height:900},offline:true});
    page.setDefaultTimeout(2500);
    page.on('pageerror',e=>console.log(e));
    page.on('console',e=>console.log(e.text()));
    await page.goto(pathToFileURL(path.resolve('plugins/codex-palette/skills/codex-theme/assets/studio.html')).href);
    const snap=async name=>{
      console.log(name,await page.locator('.mini').boundingBox());
      await page.screenshot({path:path.join(out,name+'.png'),fullPage:true,animations:'disabled'});
    };
    await snap('desktop');
    await page.setViewportSize({width:390,height:844});
    await snap('mobile');
    await page.setViewportSize({width:1280,height:768});
    await page.click('[data-preset="mist"]');
    await page.click('#tryChat');
    await snap('chat');
  }finally{await browser.close()}
})();
