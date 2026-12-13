import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {tmpdir} from 'node:os';
import {mkdtempSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
import {fields,preset,presets,ratio,legible,validate,projectFile,nativeCode,importTheme,skinFiles,skinZip} from '../plugins/codex-palette/skills/codex-theme/scripts/theme-core.mjs';
const cli=fileURLToPath(new URL('../plugins/codex-palette/skills/codex-theme/scripts/theme.mjs',import.meta.url));
const invoke=(...args)=>spawnSync(process.execPath,[cli,...args],{encoding:'utf8'});
for(const [id] of presets)test('Theme round trip '+id,()=>{
  const s=preset(id);
  const code=nativeCode(s);
  assert.match(code,/^codex-theme-v1:\{/);
  assert.equal(nativeCode(importTheme(' '+code+'\n')),code);
  assert.deepEqual(importTheme(projectFile(s)),s);
  assert.ok(ratio(s.ink,s.surface)>=4.5);
  assert.ok(ratio(legible(s.accent),s.accent)>=4.5);
  assert.equal(invoke('--preset',id).stdout.trim(),code);
});
test('No CSS, invalid colors or out-of-range values',()=>{
  for(const patch of [{codeFont:'url(http://example.com)'},{uiFont:'0;display:none'},{blur:31},{size:11},{radius:-1},{side:105},{contrast:101},{photo:'file:///private'},{wall:'__proto__'},{name:' '},{variant:'abc'},{opaque:'true'},{name:'x\ny'},...fields.map(k=>({[k]:'#123'}))]){
    assert.throws(()=>validate({...preset(),...patch}));
  }
  for(const src of ['null','{}','codex-theme-v1:','{"theme":{}}',''.padStart(5000001,' ')])assert.throws(()=>importTheme(src));
});
test('Contrast uses WCAG relative luminance',()=>{
  assert.equal(ratio('#FFFFFF','#000000'),21);assert.equal(ratio('#eeeeee','#eeeeee'),1);
});
test('Explicit native values survive round trips',()=>{
  const s={...preset(),opaque:false,uiFont:'思源黑体',codeFont:'Fira Code',codeId:'github-dark',contrast:0};
  const r=importTheme(nativeCode(s));
  assert.equal(r.codeFont,s.codeFont);assert.equal(r.uiFont,s.uiFont);assert.equal(r.opaque,false);assert.equal(r.codeId,s.codeId);assert.equal(r.contrast,0);
});
test('Clean three-file ZIP with local theme data only',async()=>{
  const jpeg=Uint8Array.of(255,216,255,217), s={...preset(),name:'Test',uiFont:'Fancy Font'};
  const files=skinFiles(s,jpeg);
  assert.deepEqual(files.map(f=>f[0]),['theme.json','theme.css','background.jpg']);
  assert.equal(JSON.parse(new TextDecoder().decode(files[0][1])).name,'Test');
  assert.doesNotMatch(new TextDecoder().decode(files[1][1]),/Fancy Font|url\(/);
  assert.throws(()=>skinFiles(s,Uint8Array.of(1,2,3,4)));
  const blob=skinZip(s,jpeg);
  assert.deepEqual([...new Uint8Array(await blob.slice(0,4).arrayBuffer())],[80,75,3,4]);
});
test('Custom editor has escaped seed, cannot overwrite a file',()=>{
  const dir=mkdtempSync(join(tmpdir(),'palette-cli-test-'));
  const file=join(dir,'one.html'),out=join(dir,'one.txt'),name='</script><script>danger()</script>';
  const r=invoke('--name',name,'--editor',file,'--output',out,'--mode','native','--accent','#12abcd');
  assert.equal(r.status,0,r.stderr);
  assert.equal(importTheme(readFileSync(out,'utf8')).accent,'#12ABCD');
  const page=readFileSync(file,'utf8');
  assert.ok(!page.includes(name));
  const json=page.match(/<script id="initial" type="application\/json">(.+?)<\/script>/)[1];
  assert.equal(JSON.parse(json).name,name);
  assert.notEqual(invoke('--output',out).status,0);
  assert.equal(importTheme(readFileSync(out,'utf8')).accent,'#12ABCD');
  assert.notEqual(invoke('--surface','red').status,0);
});
