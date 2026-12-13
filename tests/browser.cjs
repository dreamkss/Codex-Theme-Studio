const {chromium}=require('playwright');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const fs=require('node:fs');
const assert=require('node:assert/strict');
const {tmpdir}=require('node:os');
const out=process.env.OUT||fs.mkdtempSync(path.join(tmpdir(),'codex-palette-'));
const base=path.resolve('plugins/codex-palette/skills/codex-theme/');
async function main(){
  const {importTheme,nativeCode,presets,preset,ratio}=await import(pathToFileURL(path.join(base,'scripts/theme-core.mjs')));
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true});
  try{
    const page=await browser.newPage({viewport:{width:1440,height:900},offline:true,acceptDownloads:true});
    const errors=[];
    page.on('pageerror',err=>errors.push(err.message));
    page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())});
    page.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url())});
    page.on('dialog',d=>d.accept());
    page.setDefaultTimeout(4200);
    const click=selector=>page.locator(selector).click();
    const text=selector=>page.locator(selector).textContent();
    const saved=async(sel,file)=>{
      const full=path.join(out,file);
      const [download]=await Promise.all([page.waitForEvent('download'),click(sel)]);
      assert.equal(await download.failure(),null,'Failed '+file);await download.saveAs(full);
      console.log("Downloaded",file);
      assert.ok(fs.statSync(full).size>90);
      return full;
    };
    const snap=async name=>page.screenshot({path:path.join(out,name+'.png'),fullPage:true,animations:'disabled'});
    if(process.env.CUSTOM){
      await page.goto(pathToFileURL(process.env.CUSTOM).href);
      assert.equal(await text('#title'),'薄荷深蓝');
      assert.equal(await page.inputValue('#hex-accent'),'#78E9C4');
    }
    await page.goto(pathToFileURL(path.join(base,'assets/studio.html')).href);
    assert.equal(await text('#title'),'暮色群山');
    await snap('desktop');
    for(const [width,height] of [[320,650],[390,844],[768,920],[820,920],[1024,720],[1280,768],[1366,768],[1600,1000]]){
      await page.setViewportSize({width,height});
      const dims=await page.evaluate(()=>{
        const box=sel=>document.querySelector(sel).getBoundingClientRect();
        return {page:document.documentElement.scrollWidth,preview:box('.preview').width,inner:box('.mini').width,send:box('.send').right,edge:box('.preview').right};
      });
      assert.ok(dims.page<=width&&dims.inner<dims.preview&&dims.send<dims.edge,JSON.stringify({width,...dims}));
      if(width===390)await snap('mobile');
      if(width===1366)await snap('small');
    }
    await page.setViewportSize({width:1440,height:900});
    console.log('PASS desktop and mobile layout at 9 widths');
    for(const [id,name] of presets){
      await click('[data-preset="'+id+'"]');
      assert.equal(await text('#title'),name);
      await click('#export');
      await saved('#zip[href]',id+'.zip');
      await click('[data-out="native"]');
      const value=await page.inputValue('#themeCode');
      assert.equal(value,nativeCode(preset(id)));
      if(id==='dusk'){
        const file=await saved('#asText','native.txt');
        assert.equal(fs.readFileSync(file,'utf8').trim(),value);
        await click('#copyCode');
        await page.waitForSelector('#message:not(:empty)');
        assert.match(await text('#message'),/复制|选中/);
      }
      await click('#close');
    }
    console.log('PASS all native exports, clipboard and 6 wallpaper archives');
    await click('[data-preset="mist"]');await click('#tryChat');await snap('chat');
    await click('#expand');await page.keyboard.press('Escape');assert.equal(await page.locator('body.full').count(),0);
    await click('#fold');assert.ok(await page.locator('aside').isHidden());await click('#fold');
    await page.fill('#hex-ink','#F0F7F3');await page.locator('#hex-ink').blur();
    await click('#fix');assert.equal(await page.inputValue('#hex-ink'),'#000000');
    await click('#undo');assert.equal(await page.inputValue('#hex-ink'),'#F0F7F3');
    await click('#redo');assert.equal(await page.inputValue('#hex-ink'),'#000000');
    await click('[data-mode="native"]');await click('#translucent');
    await click('[data-tab="type"]');await page.getByLabel('界面字体',{exact:true}).selectOption('serif');
    await page.getByLabel('代码字体',{exact:true}).selectOption('*');await page.fill('#font','Fira Code');await click('#applyFont');
    await click('#export');const native=importTheme(await page.inputValue('#themeCode'));
    assert.equal(native.opaque,false);assert.equal(native.uiFont,'serif');assert.equal(native.codeFont,'Fira Code');
    await click('#close');await click('[data-tab="glass"]');
    await page.locator('[data-range="blur"]').press('End');assert.equal(await text('#val-blur'),'30 px');
    await snap('glass');
    console.log('PASS controls, contrast fix, undo/redo, font family, glass and zoom preview');
    await click('[data-tab="wallpaper"]');
    const photo=await page.locator('[data-preset="dunes"] canvas').screenshot();
    await page.setInputFiles('#upload',{name:'test.png',mimeType:'image/png',buffer:photo});
    await page.waitForSelector('#wall img');
    await click("#extract");
    await page.locator('[data-range="dim"]').press('End');
    await click('#save');await page.fill('#newName','线条 & <晴空>');await click('#confirmName');
    await click('#export');const backup=await saved('#backup','sample.palette.json');await saved('#zip[href]','custom.zip');
    const project=importTheme(fs.readFileSync(backup,'utf8'));
    assert.equal(project.blur,30);assert.equal(project.dim,75);assert.match(project.photo,/^data:image\/jpeg;base64,/);
    assert.ok(ratio(project.accent,project.surface)>=4.5);assert.ok(ratio(project.ink,project.surface)>=4.5);assert.notEqual(project.accent,native.accent);
    await click('#close');await page.reload();
    await click('#library');assert.equal(await text('.pick span'),project.name);
    await click('.pick');assert.equal(await text('#title'),project.name);
    await click('#reset');await click('#import');await page.fill('#pasted','{invalid');await click('#load');assert.ok(await text('#message'));
    await page.setInputFiles('#fromDisk',backup);await click('#load');
    await page.waitForSelector('#wall img');assert.equal(await text('#title'),project.name);
    await click('#import');await page.fill('#pasted',nativeCode(preset('mist')));await click('#load');
    await page.waitForSelector('#mini.native');
    assert.equal(await text('#title'),'导入的配色');
    await click('#library');await click('[aria-label="删除方案"]');assert.equal(await page.locator('.pick').count(),0);
    await click('#close');
    assert.deepEqual(errors,[]);
    console.log('PASS local photo, save and reopen, delete, native and JSON import, invalid input, no network or script errors');
    console.log('Output',out);
  }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
