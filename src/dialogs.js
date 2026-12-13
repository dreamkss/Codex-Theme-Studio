let downloadLink=null;
function releaseLink(){
  if(!downloadLink)return;
  const url=downloadLink;
  downloadLink=null;
  setTimeout(()=>URL.revokeObjectURL(url),60000);
}
dialog.addEventListener('close',releaseLink);
const storeKey='codex-palette/library/v1';
function guard(fn){
  try{return fn()}catch(error){tell(error.message||'操作失败，请重试')}
}
function enter(field,button){
  $(field).onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$(button).click()};
}
function showModal(title,markup){
  releaseLink();
  $('modalTitle').textContent=title;$('message').textContent='';
  $('modal').innerHTML=markup;icons($('modal'));
  if(!dialog.open)dialog.showModal();
}
function loadSaved(){
  const items=JSON.parse(localStorage.getItem(storeKey)||'[]');
  ensure(Array.isArray(items),'无法读取本机方案');return items.map(validate);
}
function filename(s){
  return s.name.replace(/[^\p{L}\p{N} ._-]/gu,'_').replace(/^\.+|[. ]+$/g,'')||'Codex';
}
function download(data,name){
  const url=URL.createObjectURL(data instanceof Blob?data:new Blob([data],{type:'text/plain;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download=name;
  (dialog.open?$('modal'):document.body).append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
}
function backup(s){
  download(new Blob([projectFile(s)],{type:'application/json'}),filename(s)+'.palette.json');
  tell('已生成方案文件，可用「导入主题或方案」重新编辑。');
}
function nameDialog(save){
  showModal(save?'保存方案':'重命名方案',
    '<label for="newName">方案名称</label><input id="newName" maxlength="48" autocomplete="off">'+
    (save?'<p>保存在当前浏览器的本地存储中。换浏览器或搬动编辑器前，建议下载方案文件备份。方案会包含自选壁纸。</p>':'')+
    '<div class="foot">'+(save?'<button class="link" id="saveAs">'+icon('download')+'下载方案文件</button>':'')+
    '<button class="primary" id="confirmName">'+(save?'保存到本机':'确认')+'</button></div>');
  $('newName').value=state.name;$('newName').select();enter('newName','confirmName');
  const draft=()=>validate({...state,name:$('newName').value});
  if(save)bind('saveAs',()=>guard(()=>backup(draft())));
  bind('confirmName',()=>guard(()=>{
    const data=draft();
    if(save){
      try{
        const items=loadSaved();
        const idx=items.findIndex(s=>s.name===data.name);
        if(idx>=0){
          if(!confirm('本机已有同名方案，确定覆盖？'))return;
          items.splice(idx,1);
        }
        localStorage.setItem(storeKey,JSON.stringify([data,...items]));
      }catch{return tell('本地存储不可用或空间不足，请下载方案文件保留当前设置。')}
    }
    setState(data);dialog.close();tell(save?'已保存到「我的方案」':'方案已重命名');
  }));
}
function libraryDialog(){
  showModal('我的方案','<div id="savedList"></div><button class="outline" id="fromFile">'+icon('import')+'导入主题或方案</button>');
  bind('fromFile',importDialog);
  const list=$('savedList');
  try{
    const items=loadSaved();
    if(!items.length)list.innerHTML='<p>还没有方案。调好颜色后，点右上角「保存方案」即可收藏。</p>';
    for(const s of items){
      const row=document.createElement('div');row.className='savedrow';
      row.innerHTML='<button class="pick"><b></b><b></b><span></span></button><button class="icon" aria-label="删除方案">'+icon('trash')+'</button>';
      row.querySelector('span').textContent=s.name;
      row.querySelectorAll('b').forEach((b,i)=>b.style.background=i?s.accent:s.surface);
      row.firstChild.onclick=()=>{setState(s);dialog.close()};
      row.lastChild.onclick=()=>guard(()=>{
        if(!confirm('确定删除本机方案「'+s.name+'」？'))return;
        localStorage.setItem(storeKey,JSON.stringify(loadSaved().filter(o=>o.name!==s.name)));
        libraryDialog();
      });
      list.append(row);
    }
    icons(list);
  }catch{tell('浏览器未允许读取本地存储，仍可用文件导入或导出。')}
}
async function verifyPhoto(s){
  if(!s.photo)return;
  const img=wallpaper(s);
  try{await img.decode()}catch{throw Error('方案中的壁纸损坏，请重新选择文件')}
  ensure(img.naturalWidth<=2200&&img.naturalHeight<=2200,'方案中的壁纸尺寸过大');
}
function importDialog(){
  showModal('导入主题或方案','<p>粘贴 Codex 在「设置 → 外观」中复制的主题码，或选择之前导出的 TXT、拾色 JSON 文件。导入会更新预览，可撤销。</p>'+
    '<textarea id="pasted" aria-label="主题码" spellcheck="false" maxlength="5000000" placeholder="codex-theme-v1:…"></textarea>'+
    '<input type="file" id="fromDisk" aria-label="选择主题文件" accept=".txt,.json">'+
    '<div class="foot"><button id="load" class="primary">导入预览</button></div>');
  $('fromDisk').onchange=()=>{if($('fromDisk').files[0])$('pasted').value=''};
  $('pasted').oninput=()=>{$('fromDisk').value=''};
  bind('load',async e=>{
    const btn=e.currentTarget;btn.disabled=true;
    try{
      const file=$('fromDisk').files[0];
      ensure(!file||file.size<=5000000,'请选择 5 MB 以内的主题或方案');
      const s=importTheme(file?await file.text():$('pasted').value);
      await verifyPhoto(s);
      if(!dialog.open||!btn.isConnected)return;
      setState(s);dialog.close();tell('已载入预览，未更改 Codex 设置');
    }catch(error){tell(error.message)}finally{btn.disabled=false}
  });
}
async function skinArchive(s){
  const img=wallpaper(s,2560);
  if(s.photo)await img.decode();
  const output=canvasFor(img.width,img.height);
  const ctx=output.getContext('2d',{alpha:false});
  ctx.drawImage(img,0,0);
  ctx.fillStyle=rgba(s.surface,100-s.dim);ctx.fillRect(0,0,img.width,img.height);
  const jpg=await new Promise(resolve=>output.toBlob(resolve,'image/jpeg',.94));
  ensure(jpg,'壁纸编码失败');
  return skinZip(s,new Uint8Array(await jpg.arrayBuffer()));
}
async function copyCode(){
  const area=$('themeCode');
  try{
    await navigator.clipboard.writeText(area.value);
  }catch{
    area.select();
    if(!document.execCommand('copy'))return tell('已选中主题码，请按 Ctrl / ⌘ + C 复制。');
  }
  tell('已复制，请到 Codex 的「设置 → 外观」中导入。');
}
function exportDialog(mode){
  const s=state,native=mode==='native';
  const picker='<div class="segments"><button data-out="native">原生主题</button><button data-out="skin">Dream Skin 壁纸包</button></div>';
  const description=native?
    '<p>先在 Codex 的「设置 → 外观」中复制旧主题留作备份，再选择'+(s.variant==='dark'?'深色':'浅色')+'主题，点击「导入」并粘贴下方主题码。</p>'+
    '<textarea id="themeCode" aria-label="原生主题码" readonly spellcheck="false"></textarea>'+
    '<p>包括配色、字体、对比度与侧栏选项。壁纸、模糊、圆角与字号需单独导出壁纸包。</p>':
    '<p>在独立的 Codex Dream Skin 管理器中导入 ZIP，可使用壁纸、模糊、透明度和圆角。语义色和自定义字体请另行导入原生主题。</p>'+
    '<p>ZIP 内含壁纸原图经缩放、叠色后的副本。应用时管理器会使用本机调试接口。此处仅生成文件，不会启动管理器。</p>';
  const buttons=native?'<button class="outline" id="asText">下载 TXT</button><button class="primary" id="copyCode">'+icon('copy')+'复制主题码</button>':
    '<a class="primary" id="zip" aria-disabled="true">正在打包…</a>';
  showModal('导出主题',picker+description+'<div class="foot"><button class="link" id="backup">备份方案</button>'+buttons+'</div>');
  for(const b of every('[data-out]'))b.onclick=()=>exportDialog(b.dataset.out);
  press('out',mode);
  bind('backup',()=>backup(s));
  if(native){
    $('themeCode').value=nativeCode(s);$('themeCode').onclick=e=>e.target.select();
    bind('copyCode',copyCode);bind('asText',()=>download(nativeCode(s)+'\n',filename(s)+'.txt'));
  }else{
    const anchor=$('zip');
    skinArchive(s).then(blob=>{
      if(!anchor.isConnected||!dialog.open)return;
      downloadLink=URL.createObjectURL(blob);
      anchor.download=filename(s)+'.zip';anchor.href=downloadLink;
      anchor.removeAttribute('aria-disabled');
      anchor.innerHTML=icon('download')+'下载 ZIP';icons(anchor);
      anchor.onclick=()=>tell('请保留 ZIP 格式，在 Dream Skin 中导入。');
    }).catch(error=>{
      if(anchor.isConnected&&dialog.open){anchor.textContent='打包失败';tell(error.message)}
    });
  }
}
