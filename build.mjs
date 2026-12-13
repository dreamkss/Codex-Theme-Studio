import {readFile,writeFile} from 'node:fs/promises';
const root=new URL('./',import.meta.url);
const skill='plugins/codex-palette/skills/codex-theme/';
const read=file=>readFile(new URL(file,root),'utf8');
const logic=[
  (await read(skill+'scripts/theme-core.mjs')).replace(/^export /gm,''),
  ...await Promise.all(['landscapes','icons','app','controls','dialogs'].map(name=>read('src/'+name+'.js')))
].join('\n');
const svg=await read('plugins/codex-palette/assets/icon.svg');
const style=await read('src/style.css');
const html=(await read('src/studio.html')).replace('/*STYLE*/',()=>style)
  .replace('<!--ICON-->',()=>svg).replace('/*LOGIC*/',()=>"(function(){\n'use strict';\n"+logic+'\nstart();\n})();');
await writeFile(new URL(skill+'assets/studio.html',root),html);
console.log('Built '+skill+'assets/studio.html');

const {mkdir}=await import('node:fs/promises');
const {presets,preset,nativeCode}=await import(new URL(skill+'scripts/theme-core.mjs',root));
await writeFile(new URL('拾色.html',root),html);
await mkdir(new URL('预设/原生主题/',root),{recursive:true});
for(const [id,name] of presets){
  await writeFile(new URL('预设/原生主题/'+name+'.txt',root),nativeCode(preset(id))+'\n');
}
