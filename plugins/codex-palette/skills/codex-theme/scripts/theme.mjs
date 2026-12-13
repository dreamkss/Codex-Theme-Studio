#!/usr/bin/env node
import {readFile,writeFile} from 'node:fs/promises';
import {parseArgs} from 'node:util';
import {fields,preset,presets,ranges,validate,importTheme,nativeCode,ratio} from './theme-core.mjs';

const strings=['preset','name','variant','mode','input','editor','output','ui-font','code-font','opaque',...fields,...Object.keys(ranges)];
const help=[
  'node theme.mjs [--preset dusk] [--variant light|dark] [--mode native|skin]',
  '  --surface "#221E38" --ink "#FCF7FF" --accent "#CFB7FF" --contrast 60',
  '  --added HEX --removed HEX --skill HEX --ui-font FONT --code-font FONT --opaque true|false',
  '  --input FILE       Import native theme text or Palette JSON',
  '  --editor FILE.html Create a standalone editor with these settings',
  '  --output FILE.txt  Save the native code instead of printing it',
  '  --list             Show the available palettes',
  '  --check            Print the foreground / background contrast ratio only',
  '  --name TEXT        Name the editor project',
  '  --blur 0…30 --radius 0…28 --side 0…95 --composer 0…95 --message 0…95 --size 12…20 --dim 0…75 --focus 0…100'
].join('\n');
const opts=Object.fromEntries(strings.map(k=>[k,{type:'string'}]));
for(const key of ['list','check','help'])opts[key]={type:'boolean'};
async function run(){
  const {values:v}=parseArgs({options:opts,allowPositionals:false});
  if(v.help)return console.log(help);
  if(v.list)return console.log(presets.map(([id,name,type])=>[id,name,type].join('  ')).join('\n'));
  if(v.input&&v.preset)throw Error('请选择已有方案或预设中的一种');
  if(v.output&&!/\.txt$/i.test(v.output))throw Error('主题码文件应为 .txt');
  if(v.editor&&!/\.html$/i.test(v.editor))throw Error('预览文件应为 .html');
  const raw=v.input?importTheme(await readFile(v.input,'utf8')):preset(v.preset||(v.variant==='light'?'mist':'dusk'));
  for(const k of ['name','variant','mode',...fields])if(k in v)raw[k]=v[k];
  for(const k of Object.keys(ranges))if(k in v){
    if(!/^\d+$/.test(v[k]))throw Error('请输入整数 · '+k);
    raw[k]=Number(v[k]);
  }
  if('opaque' in v){
    if(!['true','false'].includes(v.opaque))throw Error('--opaque 需要 true 或 false');
    raw.opaque=v.opaque==='true';
  }
  if('ui-font' in v)raw.uiFont=v['ui-font']||null;
  if('code-font' in v)raw.codeFont=v['code-font']||null;
  const s=validate(raw);
  if(v.check)return console.log(ratio(s.ink,s.surface).toFixed(2)+' ∶ 1');
  const create={encoding:'utf8',flag:'wx',mode:0o600};
  if(v.editor){
    const template=await readFile(new URL('../assets/studio.html',import.meta.url),'utf8');
    const marker='<script id="initial" type="application/json">null</script>';
    if(!template.includes(marker))throw Error('找不到编辑器模板');
    const json=JSON.stringify(s).replaceAll('<','\\u003c');
    await writeFile(v.editor,template.replace(marker,()=>marker.replace('null',()=>json)),create);
  }
  if(v.output)await writeFile(v.output,nativeCode(s)+'\n',create);
  else if(!v.editor)console.log(nativeCode(s));
}
run().catch(error=>{console.error(error.message);process.exitCode=1});
