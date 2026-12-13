const labels={surface:'背景色',ink:'正文色',accent:'强调色',added:'新增',removed:'删除',skill:'技能',
  size:'界面字号',dim:'背景蒙版',focus:'水平焦点',blur:'毛玻璃模糊',radius:'面板圆角',side:'侧边栏透明度',composer:'输入框透明度',message:'消息透明度',contrast:'界面对比度'};
const line='<div class="line"></div>';
function swatch(k){
  return '<label class="swatch" title="选择'+labels[k]+'"><input aria-label="'+labels[k]+'" type="color" data-color="'+k+'"></label>';
}
function row(k){
  return '<div class="field"><label for="hex-'+k+'">'+labels[k]+'</label><div class="colbox">'+swatch(k)+
    '<input id="hex-'+k+'" type="text" maxlength="7" autocomplete="off" spellcheck="false" data-hex="'+k+'" aria-label="'+labels[k]+'色值"></div></div>';
}
function slider(k){
  const [min,max]=ranges[k];
  return '<label class="range"><span class="row">'+labels[k]+'<span id="val-'+k+'" class="value"></span></span>'+
    '<input type="range" aria-label="'+labels[k]+'" data-range="'+k+'" min="'+min+'" max="'+max+'"></label>';
}
function syncFields(){
  press('variant',state.variant);
  for(const el of every('[data-range]')){
    const k=el.dataset.range,[min,max]=ranges[k];
    el.value=state[k];el.style.setProperty('--val',100*(state[k]-min)/(max-min)+'%');
    $('val-'+k).textContent=state[k]+(['size','blur','radius'].includes(k)?' px':k==='contrast'?'':'%');
  }
  for(const el of every('[data-color]')){
    const k=el.dataset.color;el.parentElement.style.background=state[k];
    if(el.value.toUpperCase()!==state[k])el.value=state[k];
    const hex=$('hex-'+k);
    if(hex&&hex!==document.activeElement)hex.value=state[k];
  }
  if($('status')){
    const score=ratio(state.ink,state.surface),ok=score>=4.5;
    $('status').classList.toggle('warn',!ok);
    $('status').innerHTML=icon(ok?'ok':'alert')+'正文与背景 '+score.toFixed(1)+' ∶ 1'+(ok?'　清晰':'　偏低 <button id="fix">自动调整</button>');
    if(!ok)bind('fix',()=>setState({ink:legible(state.surface)}));
    icons($('status'));
  }
}
function fontField(key,title,fonts){
  const f=document.createElement('label');f.className='selectlabel';f.textContent=title;
  const select=document.createElement('select');select.setAttribute('aria-label',title);
  const saved=state[key]||'';
  for(const [v,n] of fonts)select.add(new Option(n,v));
  if(!fonts.some(([v])=>v===saved))select.add(new Option(saved,saved));
  select.add(new Option('自定义本机字体…','*'));select.value=saved;
  select.onchange=()=>{
    if(select.value==='*'){
      select.value=saved;
      showModal(title,'<p>输入本机已安装的字体名，也可以用英文逗号分隔多个名称。留空恢复默认字体。</p><input id="font" maxlength="400" aria-label="字体名" placeholder="例如 Noto Sans CJK SC"><div class="foot"><button class="primary" id="applyFont">确定</button></div>');
      $('font').value=saved;$('font').focus();
      bind('applyFont',()=>guard(()=>{setState({[key]:$('font').value.trim()||null});dialog.close()}));
      enter('font','applyFont');
    }else setState({[key]:select.value||null});
  };
  f.append(select);settings.append(f);
}
function renderSettings(){
  settings.replaceChildren();
  const skin=state.mode==='skin';
  if(tab==='colors'){
    settings.innerHTML='<div class="segments"><button data-variant="light">'+icon('sun')+'浅色</button><button data-variant="dark">'+icon('moon')+'深色</button></div>'+
      '<div class="fields">'+['surface','ink','accent'].map(row).join('')+'</div>'+slider('contrast')+
      line+'<div><div class="section-title row">语义色<button class="link" id="tryChat">预览代码</button></div>'+
      '<div class="semantic">'+['added','removed','skill'].map(k=>'<div class="semantic-item">'+swatch(k)+labels[k]+'</div>').join('')+'</div></div>'+
      '<div id="status" class="check" title="仅计算正文与纯色背景，不包括壁纸与透明效果"></div>'+
      (skin?'<p class="legend" id="modeNote">壁纸效果需在 Dream Skin 中应用。仅更换配色和字体，可直接导出原生主题码。</p>':'<div class="row">半透明侧栏<button id="translucent" role="button" class="toggle" aria-label="半透明侧栏"></button></div>');
    if(!skin){
      attr($('translucent'),!state.opaque);bind('translucent',()=>setState({opaque:!state.opaque}));
    }
    bind('tryChat',()=>previewScene('chat'));
    for(const b of every('[data-variant]'))b.onclick=()=>{
      const variant=b.dataset.variant;
      if(state.variant===variant)return;
      const p=preset(variant==='dark'?'moon':'mist');
      setState({variant,...Object.fromEntries(fields.map(k=>[k,p[k]]))});
      tell('已切换配色，保留壁纸与字体设置，可撤销');
    };
  }else if(tab==='type'){
    settings.innerHTML='<div class="typecard"><b>山色入窗 Aa</b><div>让每行文字都清晰易读。</div><code>const theme = "Aurora";</code></div>';
    fontField('uiFont','界面字体',[['','跟随 Codex'],['system-ui','系统字体'],['serif','衬线体'],['sans-serif','无衬线体'],['monospace','等宽字体']]);
    fontField('codeFont','代码字体',[['','跟随 Codex'],['monospace','系统等宽字体'],['JetBrains Mono','JetBrains Mono'],['Fira Code','Fira Code'],['Consolas','Consolas'],['Menlo','Menlo']]);
    settings.insertAdjacentHTML('beforeend',(skin?slider('size'):'')+'<p class="legend">'+(skin?
      '壁纸包支持通用界面字体和字号。自定义字体与代码字体请另存原生主题，在 Codex 中导入。':'字体需要预先安装在本机。字号可在 Codex 的外观设置中调整。')+'</p>');
  }else if(tab==='wallpaper'){
    settings.innerHTML='<button class="drop" id="drop"><span>'+icon('import')+'选择或拖入图片</span></button>'+
      '<div class="row"><p class="legend">JPG、PNG 或 WebP，最大 10 MB</p><button class="link" id="removePhoto">恢复壁纸</button></div>'+
       '<button id="extract" class="outline">'+icon('sun')+'从壁纸提取配色</button>'+line+slider('dim')+slider('focus')+'<p class="legend">横向有裁剪时，水平焦点决定保留的画面。图片仅在本机处理，导出的壁纸包与方案文件会包含它。</p>';
    $('drop').prepend(wallpaper(state,520));$('removePhoto').disabled=!state.photo;
    bind('extract',extractColors);bind('drop',()=>$('upload').click());bind('removePhoto',()=>setState({photo:null}));
    $('drop').ondragover=e=>{e.preventDefault();e.currentTarget.classList.add('over')};
    $('drop').ondragleave=e=>e.currentTarget.classList.remove('over');
    $('drop').ondrop=e=>{e.preventDefault();e.currentTarget.classList.remove('over');loadPhoto(e.dataTransfer.files[0])};
  }else{
    settings.innerHTML=slider('blur')+slider('radius')+line+slider('side')+slider('composer')+slider('message')+
      '<p class="legend">这些效果随 Dream Skin 壁纸包导出。切换到对话预览，可以查看消息背景。</p><button class="link" id="seeChat">'+icon('chat')+'预览对话</button>';
    bind('seeChat',()=>previewScene('chat'));
  }
  icons(settings);
  for(const el of every('[data-color],[data-range],[data-hex]')){
    const {range,color,hex}=el.dataset,k=range||color||hex;
    el.oninput=()=>{
      let v=range?Number(el.value):el.value;
      if(hex){
        v=v.trim().replace(/^#?/,'#');
        const bad=!/^#[\da-fA-F]{6}$/.test(v);
        el.parentElement.classList.toggle('invalid',bad);el.setAttribute('aria-invalid',String(bad));
        if(bad)return;
      }
      setState({[k]:v},k);
    };
    el.onchange=()=>{editing=null};
    el.onblur=()=>{
      editing=null;
      if(hex){
        if(el.parentElement.classList.contains('invalid'))tell('请输入 6 位十六进制色值，已恢复有效颜色');
        el.parentElement.classList.remove('invalid');el.setAttribute('aria-invalid','false');el.value=state[k];
      }
    };
    if(hex)el.onkeydown=e=>{if(e.key==='Enter')el.blur()};
  }
}
function canvasFor(width,height){
  const c=document.createElement('canvas');c.width=width;c.height=height;return c;
}
async function loadPhoto(file){
  const before=state;
  try{
    ensure(file&&['image/png','image/jpeg','image/webp'].includes(file.type)&&file.size<=10485760,'请选择 10 MB 以内的 JPG、PNG 或 WebP 图片');
    const bmp=await createImageBitmap(file);
    try{
      ensure(bmp.width*bmp.height<=50000000,'图片像素过多，请选择较小的图片');
      const scale=Math.min(1,2200/Math.max(bmp.width,bmp.height));
      const c=canvasFor(Math.max(1,Math.round(bmp.width*scale)),Math.max(1,Math.round(bmp.height*scale))),ctx=c.getContext('2d');
      ctx.fillStyle=before.surface;ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(bmp,0,0,c.width,c.height);
      let photo=c.toDataURL('image/jpeg',.91);
      if(photo.length>=4500000)photo=c.toDataURL('image/jpeg',.76);
      ensure(state===before,'方案已切换，请重新选择图片');
      setState({photo,mode:'skin'});tell('壁纸已载入');
    }finally{bmp.close()}
  }catch(error){tell(error.name==='Error'?error.message:'无法读取图片，请重新选择')}
}

// Weight recurring saturated tones more heavily than black or white highlights.
async function extractColors(){
  const before=state,source=$('wall').firstElementChild;
  try{
    if(source instanceof HTMLImageElement)await source.decode();
    if(before!==state||tab!=='wallpaper')return;
    const ctx=canvasFor(64,48).getContext('2d');
    ctx.drawImage(source,0,0,64,48);
    const data=ctx.getImageData(0,0,64,48).data,groups=new Map();
    for(let i=0;i<data.length;i+=4){
      const r=data[i],g=data[i+1],b=data[i+2],key=((r>>5)<<6)|((g>>5)<<3)|(b>>5);
      const span=Math.max(r,g,b)-Math.min(r,g,b);
      const bucket=groups.get(key)||{weight:0,n:0,r:0,g:0,b:0};
      bucket.weight+=(18+span)**2;bucket.n++;bucket.r+=r;bucket.g+=g;bucket.b+=b;
      groups.set(key,bucket);
    }
    const lead=[...groups.values()].sort((x,y)=>y.weight-x.weight)[0];
    const tone='#'+[lead.r,lead.g,lead.b].map(sum=>Math.round(sum/lead.n).toString(16).padStart(2,'0')).join('');
    const dark=state.variant==='dark';
    const surface=mix(tone,dark?'#0C0D17':'#FFFFFF',dark ? .80 : .88);
    const ink=mix(tone,dark?'#FFFFFF':'#11111A',.88);
    let accent=tone;
    for(let i=1;i<=20&&ratio(accent,surface)<4.5;i++)accent=mix(tone,ink,i/20);
    setState({surface,ink,accent});
    tell('已提取背景色、正文色与强调色，可在「配色」中微调');
  }catch{tell('无法提取颜色，请尝试更换图片')}
}
