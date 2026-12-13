// Shared by the static editor and the offline CLI. No dependency on a host app.
export const prefix = 'codex-theme-v1:';
export const presets = [
  ['dusk','暮色群山','dark','#221E38','#FCF7FF','#CFB7FF','#78E8BA','#FF979B','#DBACFF',60],
  ['mist','青岚山水','light','#F0F7F3','#152E2D','#0C7569','#10754C','#BB4458','#6E52B1',48],
  ['nights','极光之夜','dark','#0B222D','#E3FAFC','#6CEBD1','#67E9AA','#FF949D','#9EBFFF',62],
  ['dunes','奶油沙丘','light','#FFF6E8','#43302A','#A74627','#257047','#B33B4B','#804898',46],
  ['moon','深海月光','dark','#101B34','#F0F7FF','#8CBDFF','#56DFAD','#FFA0AC','#BDA5FF',65],
  ['blossom','樱花信笺','light','#FFF2F5','#482637','#AD3965','#24735B','#C13736','#8058BE',50],
];
export const defaults = { blur:16, radius:18, side:26, composer:22, message:18, dim:12, focus:50, size:14, contrast:60 };
export const ranges = {blur:[0,30],radius:[0,28],side:[0,95],composer:[0,95],message:[0,95],dim:[0,75],focus:[0,100],size:[12,20],contrast:[0,100]};
export const fields=['surface','ink','accent','added','removed','skill'];
export function preset(id='dusk'){
  const p=presets.find(p=>p[0]===id);
  if(!p) throw Error('找不到配色方案');
  const [wall,name,variant,surface,ink,accent,added,removed,skill,contrast]=p;
  return {...defaults,wall,name,variant,surface,ink,accent,added,removed,skill,contrast,codeId:'codex',
    uiFont:null,codeFont:null,opaque:true,photo:null,mode:'skin'};
}
export function rgb(h){return h.slice(1).match(/../g).map(x=>parseInt(x,16))}
export function mix(a,b,t){
  const end=rgb(b);
  return '#'+rgb(a).map((v,i)=>Math.round(v*(1-t)+end[i]*t).toString(16).padStart(2,'0')).join('').toUpperCase()
}
export function ratio(a,b){
  const lum=h=>rgb(h).reduce((total,x,i)=>{
    const v=x/255;
    return total+[.2126,.7152,.0722][i]*(v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
  },.05);
  const x=lum(a),y=lum(b); return Math.max(x/y,y/x);
}
export function legible(bg){return ratio(bg,'#FFFFFF')>=ratio(bg,'#000000')?'#FFFFFF':'#000000'}
export function palette(s){
  const dark=s.variant==='dark',base=s.surface;
  return {panel:mix(base,dark?'#080813':'#FFFFFF',.13+s.contrast*.003),
    elevated:mix(base,'#FFFFFF',.015+s.contrast*.00125),
    muted:mix(base,s.ink,.68),line:mix(base,s.ink,.09+s.contrast*.0018)};
}
function ensure(ok,message){if(!ok)throw Error(message)}
export function validate(src){
  ensure(src&&typeof src==='object'&&!Array.isArray(src),'无法识别主题');
  const s=preset(src.wall);
  for(const k of Object.keys(s)) if(Object.hasOwn(src,k))s[k]=src[k];
  ensure(typeof s.name==='string'&&s.name.trim()&&s.name.length<=48&&!/[\u0000-\u001f\u007f]/.test(s.name),'主题名需为 1–48 个字符');
  s.name=s.name.trim();
  ensure(['dark','light'].includes(s.variant)&&['skin','native'].includes(s.mode),'主题模式无效');
  ensure(typeof s.opaque==='boolean','侧栏设置无效');
  ensure(typeof s.codeId==='string'&&/^[a-z0-9._-]{1,80}$/i.test(s.codeId),'代码主题 ID 无效');
  for(const k of fields){
    ensure(typeof s[k]==='string'&&/^#[0-9a-f]{6}$/i.test(s[k]),'颜色需要 6 位十六进制值');
    s[k]=s[k].toUpperCase();
  }
  for(const k of ['uiFont','codeFont']){
    ensure(s[k]===null||(typeof s[k]==='string'&&s[k].trim()&&s[k].length<=400&&/^[\p{L}\p{N} ._,'"-]+$/u.test(s[k])),'字体仅支持本机字体名或字体列表');
  }
  for(const [k,[min,max]] of Object.entries(ranges)){
    ensure(Number.isInteger(s[k])&&s[k]>=min&&s[k]<=max,'参数超出范围 · '+k);
  }
  ensure(s.photo===null||(typeof s.photo==='string'&&s.photo.length<4500000&&/^data:image\/jpeg;base64,[a-zA-Z0-9+/]+=*$/.test(s.photo)),'壁纸数据无效或过大');
  return s;
}
export function nativeCode(data){
  const s=validate(data);
  const {accent,contrast,ink,surface,variant}=s;
  return prefix+JSON.stringify({codeThemeId:s.codeId,theme:{accent,contrast,fonts:{code:s.codeFont,ui:s.uiFont},ink,
    opaqueWindows:s.opaque,semanticColors:{diffAdded:s.added,diffRemoved:s.removed,skill:s.skill},surface},variant});
}
export function importTheme(text){
  ensure(typeof text==='string'&&text.length<=5000000,'内容为空或超出大小限制');
  text=text.trim();
  let d;
  try { d=JSON.parse(text.startsWith(prefix)?text.slice(prefix.length):text) } catch { throw Error('请粘贴完整的 Codex 主题码，或选择拾色方案文件') }
  if(d?.format==='palette-studio/1'){
    ensure(d.settings?.wall&&d.settings?.surface&&d.settings?.name,'方案缺少字段');
    return validate(d.settings);
  }
  const t=d?.theme;
  ensure(t&&t.semanticColors&&t.fonts&&typeof d.codeThemeId==='string','缺少 Codex 主题字段');
  return validate({...preset(d.variant==='dark'?'moon':'mist'),name:'导入的配色',mode:'native',variant:d.variant,codeId:d.codeThemeId,
    accent:t.accent,ink:t.ink,surface:t.surface,opaque:t.opaqueWindows,contrast:t.contrast,codeFont:t.fonts.code,uiFont:t.fonts.ui,
    added:t.semanticColors.diffAdded,removed:t.semanticColors.diffRemoved,skill:t.semanticColors.skill});
}
export function projectFile(s){return JSON.stringify({format:'palette-studio/1',settings:validate(s)},null,2)}
export const rgba=(hex,pct)=>'rgba('+rgb(hex).join(', ')+', '+((100-pct)/100).toFixed(2)+')';
const utf=s=>new TextEncoder().encode(s);
const crcTable=Array.from({length:256},(_,n)=>{
  for(let k=0;k<8;k++)n=n&1?0xEDB88320^(n>>>1):n>>>1;
  return n>>>0;
});
function crc32(bytes){let n=-1; for(const b of bytes)n=(n>>>8)^crcTable[(n^b)&255];return (n^-1)>>>0}
export function skinFiles(data,jpeg){
  const s=validate(data),p=palette(s);
  ensure(jpeg instanceof Uint8Array&&jpeg.length>=4&&jpeg.length<=10485760&&jpeg[0]===255&&jpeg[1]===216&&jpeg.at(-2)===255&&jpeg.at(-1)===217,'壁纸需要有效的 JPEG 文件');
  const id='palette-'+crc32(utf(JSON.stringify({...s,photo:null}))).toString(16)+'-'+crc32(jpeg).toString(16);
  const theme={schemaVersion:1,id,name:s.name,image:'background.jpg',appearance:s.variant,
    art:{focusX:s.focus/100,focusY:.5,safeArea:'none',taskMode:'full'},
    colors:{background:s.surface,panel:p.panel,panelAlt:p.elevated,accent:s.accent,accentAlt:mix(s.accent,s.ink,.25),
      text:s.ink,muted:p.muted,secondary:s.skill,highlight:s.accent,line:p.line}};
  const blur='backdrop-filter: blur('+s.blur+'px);';
  const block=(part,v)=>'[data-ds-part="'+part+'"] { '+v+' }';
  const r='border-radius: '+s.radius+'px;';
  const font=['system-ui','serif','sans-serif','monospace','ui-monospace','ui-rounded'].includes(s.uiFont)?'font-family: '+s.uiFont+';':'';
  const css=[block('root','color: '+s.ink+'; font-size: '+s.size+'px; '+font),
    block('sidebar','background-color: '+rgba(p.panel,s.side)+'; '+blur),
    block('composer','background-color: '+rgba(p.elevated,s.composer)+'; '+blur+' '+r+' border-color: '+p.line+'; border-width: 1px; border-style: solid;'),
    block('message','background-color: '+rgba(p.panel,s.message)+'; '+r+' font-size: '+s.size+'px;'),
    block('dialog','background-color: '+p.panel+'; '+r)].join('\n');
  return [['theme.json',utf(JSON.stringify(theme,null,2))],['theme.css',utf(css)],['background.jpg',jpeg]];
}
// ZIP "store", fixed file names. All theme values stay inside validated JSON and CSS.
export function skinZip(data,jpeg){
  const files=skinFiles(data,jpeg),local=[],central=[];
  let offset=0,centralLen=0;
  function header(size,entries){
    const b=new Uint8Array(size),v=new DataView(b.buffer);
    for(const [addr,value,bits] of entries) v[bits===32?'setUint32':'setUint16'](addr,value,true);
    return b;
  }
  for(const [key,bytes] of files){
    const filename=utf(key),n=filename.length,c=crc32(bytes),l=bytes.length;
    const meta=[[4,20],[12,33],[14,c,32],[18,l,32],[22,l,32],[26,n]];
    local.push(header(30,[[0,0x04034B50,32],...meta]),filename,bytes);
    central.push(header(46,[[0,0x02014B50,32],[4,20],...meta.map(([a,v,k])=>[a+2,v,k]),[42,offset,32]]),filename);
    offset+=30+n+l;centralLen+=46+n;
  }
  return new Blob([...local,...central,header(22,[[0,0x06054B50,32],[8,files.length],[10,files.length],[12,centralLen,32],[16,offset,32]])],{type:'application/zip'});
}
