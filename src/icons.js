const glyphs={
  folder:'M3 7V5a2 2 0 0 1 2-2h5l3 3h6a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z M3 10h18',
  bookmark:'M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16l-6-4-6 4Z',
  download:'M12 3v12m-5-5 5 5 5-5M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4',
  import:'M12 15V3m-5 5 5-5 5 5M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4',
  pencil:'M4 16 16 4a2.83 2.83 0 1 1 4 4L8 20l-5 1 1-5ZM14 6l4 4',
  undo:'M9 5 4 10l5 5M4 10h11a6 6 0 0 1 6 6v3',
  redo:'m15 5 5 5-5 5m5-5H9a6 6 0 0 0-6 6v3',
  panel:'M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM9 4v16',
  square:'M12 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6M10 14l1-4 7-7a2.12 2.12 0 0 1 3 3l-7 7-4 1Z',
  search:'M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0ZM15.5 15.5 21 21',
  blocks:'M4 4h6v6H4zM15 3l6 2-2 6-6-2zM4 14h6v6H4zM14 14h6v6h-6z',
  plus:'M12 5v14M5 12h14',down:'m6 9 6 6 6-6',up:'M12 20V4m-7 7 7-7 7 7',
  gear:'m10 3 1-1h2l1 1 .5 2 2.2 1 2-.8L21 8l-1 2 .5 2 .5 2-2.2 4-2.1-.6-2.2 1L14 21h-4l-.5-2.6-2.2-1-2.1.6L3 14l.5-2L3 9l2.2-3.8 2 .8 2.2-1L10 3ZM15.4 12a3.4 3.4 0 1 1-6.8 0 3.4 3.4 0 0 1 6.8 0Z',
  terminal:'m5 6 6 6-6 6m8 0h6',more:'M5 12h.5m6.25 0h.5m6.25 0h.5',
  monitor:'M5 4h14a2 2 0 0 1 2 2v10H3V6a2 2 0 0 1 2-2ZM12 16v4M8 20h8',
  branch:'M6 3v13m3 3a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM21 6a3 3 0 1 1-6 0 3 3 0 1 1 6 0Zm-3 3c0 9-10 4-12 7',
  home:'M3 10l9-7 9 7v10H3V10ZM10 20v-6h4v6',
  chat:'M3 6a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H9l-6 3V6Z',
  expand:'M9 4H4v5m11-5h5v5M9 20H4v-5m11 5h5v-5',
  shuffle:'M3 6h3c6 0 6 12 12 12h3m-3-3 3 3-3 3M3 18h3c2 0 3-1 4-3m4-6c1-2 2-3 4-3h3m-3-3 3 3-3 3',
  reset:'M4 10a8 8 0 1 1 1 7M4 4v6h6',x:'M6 6l12 12M18 6 6 18',
  sun:'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  moon:'M20.7 14.6A9 9 0 1 1 9.4 3.3a8.6 8.6 0 0 0 11.3 11.3Z',
  check:'m5 12 5 5L20 7',ok:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM8 12l3 3 5-6',
  alert:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 7v6m0 3v.2',
  trash:'M4 6h16M9 6V3h6v3m3 0-1 15H7L6 6m4 4v7m4-7v7',
  copy:'M9 9h11v12H9ZM15 6V3H4v12h2'
};
function icon(key){return '<i data-icon="'+key+'"></i>'}
function icons(parent=document){
  parent.querySelectorAll('i[data-icon]:empty').forEach(i=>{
    i.setAttribute('aria-hidden','true');
    i.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+glyphs[i.dataset.icon]+'"/></svg>';
  });
}
