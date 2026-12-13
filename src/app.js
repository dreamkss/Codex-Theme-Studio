const $=id=>document.getElementById(id);
const every=selector=>Array.from(document.querySelectorAll(selector));
const bind=(id,fn)=>{$(id).onclick=fn};
const attr=(el,state)=>el.setAttribute('aria-pressed',String(state));
const press=(group,value)=>every('[data-'+group+']').forEach(el=>attr(el,el.dataset[group]===value));
const undo=[],redo=[];
let state=preset(),tab='colors',scene='home',editing=null,backgroundKey=null,timer;
const mini=$('mini'),settings=$('settings'),dialog=$('dialog');
function tell(text){
  if(dialog.open){$('message').textContent=text;return}
  clearTimeout(timer);$('notice').textContent=text;
  timer=setTimeout(()=>$('notice').textContent='',3000);
}
function track(list,s){
  list.push(s);
  if(list.length>60)list.shift();
  // Share the same image string across edits, and limit old photo memory.
  const photos=new Set();
  for(let i=list.length-1;i>=0;i--){
    if(list[i].photo)photos.add(list[i].photo);
    if(photos.size>4){list.splice(0,i+1);break}
  }
}
function setState(changes,key=null){
  const next=validate({...state,...changes});
  if(Object.keys(next).every(k=>next[k]===state[k]))return;
  if(!key||editing!==key)track(undo,state);
  editing=key;redo.length=0;state=next;paint(!key);
}
function travel(from,to){
  if(!from.length)return;
  track(to,state);state=from.pop();editing=null;paint(true);
}
function wallpaper(s,width){
  if(!s.photo)return landscape(s.wall,width);
  const img=new Image();img.alt='';img.src=s.photo;return img;
}
function paint(rebuild){
  const s=state,p=palette(s),skin=s.mode==='skin';
  if(!skin&&['glass','wallpaper'].includes(tab))tab='colors';
  const variables={
    ...p,accent:s.accent,ink:s.ink,surface:s.surface,skill:s.skill,added:s.added,removed:s.removed,
    accentText:legible(s.accent),scale:skin?s.size/14:1,ui:s.uiFont||'system-ui, sans-serif',
    code:s.codeFont||'ui-monospace, monospace',shade:rgba(s.surface,100-s.dim),edge:p.line,
    side:rgba(p.panel,skin?s.side:s.opaque?0:35),box:rgba(p.elevated,skin?s.composer:0),
    msg:rgba(p.panel,skin?s.message:0),blur:(skin?s.blur:0)+'px',radius:(skin?s.radius:16)+'px',
    focus:s.focus+'%',textShadow:rgba(s.surface,32)
  };
  for(const [k,v] of Object.entries(variables))document.documentElement.style.setProperty('--'+k,v);
  if(skin&&backgroundKey!==(s.photo||s.wall)){
    $('wall').replaceChildren(wallpaper(s,1920));backgroundKey=s.photo||s.wall;
  }
  mini.classList.toggle('skin',skin);mini.classList.toggle('native',!skin);
  $('title').textContent=s.name;$('codeInk').textContent=s.ink;$('codeBg').textContent=s.surface;
  $('undo').disabled=!undo.length;$('redo').disabled=!redo.length;
  press('mode',s.mode);press('preset',s.photo?'':s.wall);press('tab',tab);
  if(rebuild)renderSettings();
  syncFields();
}
function previewScene(next){
  scene=next;press('scene',scene);mini.classList.toggle('inchat',scene==='chat');
  $('home').hidden=scene!=='home';$('chat').hidden=scene!=='chat';
}
function expand(){
  const active=document.body.classList.toggle('full');
  $('expand').innerHTML=icon(active?'x':'expand');icons($('expand'));
  $('expand').title=active?'退出放大预览 (Esc)':'放大预览';
  $('expand').setAttribute('aria-label',$('expand').title);
  for(const el of every('header,.stagehead,.collection,.inspector'))el.inert=active;
  $('expand').focus({preventScroll:true});
}
function pickTab(t){
  tab=t;
  if((t==='glass'||t==='wallpaper')&&state.mode!=='skin'){
    tell('已切换至壁纸主题，导出后可用 Dream Skin 加载');
    setState({mode:'skin'});
  }else paint(true);
}
function start(){
  const initial=JSON.parse($('initial').textContent);
  if(initial)state=validate(initial);
  for(const [key,name] of presets){
    const b=document.createElement('button');b.className='thumb';b.dataset.preset=key;
    b.innerHTML='<div>'+icon('check')+'</div><span></span>';
    b.lastChild.textContent=name;b.firstChild.prepend(landscape(key,360));
    b.onclick=()=>setState({...preset(key),mode:state.mode});
    $('gallery').append(b);
  }
  icons();
  for(const b of every('[data-scene]'))b.onclick=()=>previewScene(b.dataset.scene);
  for(const b of every('[data-tab]'))b.onclick=()=>pickTab(b.dataset.tab);
  for(const b of every('[data-mode]'))b.onclick=()=>setState({mode:b.dataset.mode});
  bind('fold',()=>mini.classList.toggle(matchMedia('(max-width:970px)').matches?'force':'folded'));
  bind('simulate',()=>previewScene(scene==='home'?'chat':'home'));
  bind('expand',expand);
  bind('undo',()=>travel(undo,redo));bind('redo',()=>travel(redo,undo));
  bind('reset',()=>setState({...preset(state.wall),mode:state.mode}));
  bind('shuffle',()=>{
    const options=presets.filter(row=>row[2]===state.variant&&row[0]!==state.wall);
    const p=preset(options[Math.floor(Math.random()*options.length)][0]);
    const amount=.33+Math.random()*.6;
    const edit={};
    for(const k of ['accent','surface','ink','skill'])edit[k]=mix(state[k],p[k],amount);
    setState(edit);
  });
  bind('rename',()=>nameDialog(false));bind('save',()=>nameDialog(true));bind('library',libraryDialog);
  bind('export',()=>exportDialog(state.mode));bind('import',importDialog);bind('close',()=>dialog.close());
  $('upload').onchange=e=>{const file=e.target.files[0];e.target.value='';if(file)loadPhoto(file)};
  document.addEventListener('keydown',e=>{
    if(dialog.open||e.target.matches('input,select,textarea'))return;
    if(e.key==='Escape'&&document.body.classList.contains('full'))expand();
    if(!(e.ctrlKey||e.metaKey)||!['z','y'].includes(e.key.toLowerCase()))return;
    e.preventDefault();
    if(e.shiftKey||e.key.toLowerCase()==='y')travel(redo,undo);else travel(undo,redo);
  });
  previewScene('home');paint(true);
}
