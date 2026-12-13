// Six seeded landscapes. The thumbnail, live preview and exported wallpaper share one scene.
const scenes={
  dusk:{sky:['#383368','#9A6FA1','#F2A3A0','#FFCA9C','#F18A83'],sun:[1298,295,65,'#FFF3C4'],glow:'#FFB685',ridges:['#ED9084','#CB7083','#995B81','#704975','#503A6B','#352954','#221D3C','#161529']},
  mist:{sky:['#8AB6B8','#C1D8CD','#F6EBD4','#FFEFCA','#DEE2D2'],sun:[1227,270,59,'#FFFCE1'],glow:'#FFE7BB',ridges:['#A2BBBB','#90B3AE','#72A29E','#588E8A','#417271','#2F6262','#204D50','#133B40']},
  nights:{sky:['#061433','#0D3C5B','#338080','#76C7A1','#A4EAC2'],sun:[1180,167,22,'#E1F7F6'],glow:'#7ADFD6',ridges:['#49969A','#347B88','#286376','#1E5469','#164054','#102D42','#0A2035','#07152A']},
  dunes:{sky:['#EFAB8E','#F6BE98','#FFE0AD','#FFF1CA','#FFD4A6'],sun:[1270,302,86,'#FFF9E3'],glow:'#FFCB83',ridges:['#F6C288','#EEB080','#DF916B','#D87B58','#B95D42','#A04636','#72312E','#4E2430']},
  moon:{sky:['#070F29','#132654','#34599E','#81AAE6','#C4DEF7'],sun:[1270,244,61,'#F1FAFF'],glow:'#80B4FF',ridges:['#678BD3','#426AB5','#31589B','#274885','#1C3773','#112753','#0D1B3A','#080F27']},
  blossom:{sky:['#B993C5','#DFA8C3','#FFCECB','#FFF1DC','#F9D3CA'],sun:[1190,338,71,'#FFF6DD'],glow:'#FFCF9D',ridges:['#E8A0AE','#CE839E','#BD6A91','#995579','#75416A','#5A3457','#452942','#33203C']}
};
function landscape(id, width=1600){
  const canvas=document.createElement('canvas');
  canvas.width=width;canvas.height=Math.round(width*9/16);
  const c=canvas.getContext('2d',{alpha:false});
  c.scale(width/1600,canvas.height/900);
  const sc=scenes[id], [sx,sy,sr,light]=sc.sun;
  let seed=201003+(Object.keys(scenes).indexOf(id)+7)*7919;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const night=['moon','nights'].includes(id), sand=id==='dunes',lake=['mist','moon','nights'].includes(id);
  function grad(y1,y2,colors){
    const g=c.createLinearGradient(0,y1,0,y2);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
  }
  function disk(x,y,r,fill){c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill()}
  function glow(x,y,r,col,a){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,col);g.addColorStop(1,col+'00');
    c.globalAlpha=a;disk(x,y,r,g);c.globalAlpha=1;
  }
  c.fillStyle=grad(-10,686,sc.sky);c.fillRect(0,0,1600,900);
  glow(280,420,670,sc.sky[0],.34);
  glow(sx,sy+90,730,sc.glow,.51);
  if(night||id==='dusk'){
    for(let i=0;i<(night?670:130);i++){
      let x=rand()*1600,y=rand()**1.85*405,r=rand()**2*1.5+.42;
      c.globalAlpha=rand()*(1-y/438)*.92;
      disk(x,y,r,'#FFFBE2');
      if(i%21===0){c.fillStyle='#fff';c.fillRect(x-.5,y-r*3,1,r*6);c.fillRect(x-r*3,y-.5,r*6,1)}
    }
    c.globalAlpha=1;
  }
  if(id==='nights'){
    c.globalCompositeOperation='screen';
    for(let layer=0;layer<3;layer++){
      for(let x=-3;x<=1602;x+=2){
        const y=196+layer*54+86*Math.sin(x*.0049+layer*.9)+54*Math.cos(x*.0073+.5*layer)-.055*(x-760);
        const h=180+48*rand()+64*Math.cos(x*.03);
        const g=c.createLinearGradient(x-80,y-h,x,y);
        const tint=['#679AFF','#30F9D7','#93FF9D'][layer];
        g.addColorStop(0,tint+'00');g.addColorStop(.88,tint+'A6');g.addColorStop(1,tint+'00');
        c.globalAlpha=.22+rand()*.31;c.strokeStyle=g;c.lineWidth=2.9;
        c.beginPath();c.moveTo(x-80,y-h);c.lineTo(x,y);c.stroke()
      }
    }
    c.globalCompositeOperation='source-over';c.globalAlpha=1;
  }
  glow(sx,sy,sr*3.4,sc.glow,.52);glow(sx,sy,sr*1.6,light,.32);
  disk(sx,sy,sr,light);
  if(!night){
    for(let n=0;n<35;n++){
      const x=rand()*1800-120,y=100+rand()**.75*365,span=70+rand()*240;
      c.globalAlpha=.035+rand()*.12;
      c.beginPath();c.moveTo(x-span,y+20);
      for(let i=-1;i<=1;i+=.04)c.lineTo(x+i*span,y-i*18-(12+rand()*6)*Math.sin(Math.PI*(i+1)*.5));
      c.lineTo(x+span,y-18);c.fillStyle=light;c.fill();
    }
    c.globalAlpha=1;
  }
  // A continuous height curve with fractal detail for each ridge.
  function ridge(layer){
    const phases=Array.from({length:9},()=>rand()*Math.PI*2);
    const offset=[428,468,507,555,619,690,751,824][layer]+(lake?-26:0);
    const shape=x=>{
      let y=offset-(60+layer*10)*((x-900)/920)**2;
      y+=(sand?54:41)*Math.sin(x/(173+11*layer)+phases[0])+Math.sin(x/318+phases[1])*49;
      if(!sand)for(let i=1;i<8;i++){
        y+=(19+layer*1.25)*.6**(i-1)*Math.sin(x/83*(2.13**(i-1))+phases[i]);
      }
      return y;
    };
    const col=sc.ridges[layer];
    c.fillStyle=grad(offset-120,offset+145,[mix(col,sc.sky[3],layer>=6?.03:.11),col,mix(col,sc.ridges[7],.19)]);
    c.beginPath();c.moveTo(-4,920);
    for(let x=-4;x<=1606;x+=2)c.lineTo(x,shape(x));
    c.lineTo(1605,920);c.closePath();c.fill();
    if(!sand && layer>=4){
      const tree=(x,y,h)=>{
        c.beginPath();c.moveTo(x,y-h);
        for(let i=1;i<=6;i++){
          const w=h*i*.032*(.7+rand()*.55);
          c.lineTo(x+w,y-h+i*h/6);c.lineTo(x+w*.5,y-h+i*h/6);
        }
        for(let i=6;i>0;i--){
          const w=h*i*.032*(.7+rand()*.6);
          c.lineTo(x-w,y-h+i*h/6); c.lineTo(x-w*.42,y-h+(i-1)*h/6);
        }
        c.closePath();c.fill();
      };
      for(let x=-3;x<1605;){
        const h=(layer===7?88:layer===6?42:layer===5?18:7)*(.08+rand()**2)*(1+Math.max(0,x-1380)/178);
        tree(x,shape(x)+h*.14,h);x+=.8+rand()*layer*.6;
      }
    }
    if(layer<=3)glow(sx,sy+100,424+rand()*65,sc.glow,.13);
  }
  for(let i=0;i<(lake?5:8);i++)ridge(i);
  if(lake){
    const y=605;
    c.save();c.beginPath();c.rect(0,y,1600,300);c.clip();c.translate(0,2*y);c.scale(1,-1);
    c.drawImage(canvas,0,0,1600,900);c.restore();
    c.fillStyle=grad(y,900,[sc.ridges[2]+'63',sc.ridges[5]+'B2']);c.fillRect(0,y,1600,305);
    for(let i=0;i<1500;i++){
      const x=rand()*1600,v=rand()*300;
      c.globalAlpha=.09+rand()*.24;
      c.fillStyle=Math.abs(x-sx)<17+v*.32*rand()?light:rand()>.5?sc.ridges[0]:sc.ridges[4];
      c.fillRect(x,y+v,3+rand()*36,rand()*(.8+v/190));
    }
    c.globalAlpha=1;
    if(id!=='mist')ridge(7);
  }
  if(!night && !sand){
    c.strokeStyle=sc.ridges[6];c.globalAlpha=.75;c.lineCap='round';
    for(const [x,y,r] of [[595,224,11],[635,203,14],[688,226,8],[657,239,6],[567,244,6]]){
      c.beginPath();c.lineWidth=1.25+r/13;c.moveTo(x-r,y-r*.35);c.quadraticCurveTo(x-r*.3,y-r*.45,x,y);
      c.quadraticCurveTo(x+r*.6,y-r*.69,x+r,y-r*.64);c.stroke();
    }
    c.globalAlpha=1;
  }
  if(id==='blossom'){
    const branch=(x,y,l,angle,n)=>{
      const bx=x+Math.cos(angle)*l,by=y+Math.sin(angle)*l;
      c.strokeStyle='#542847';c.lineWidth=n**1.65*.82;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+bx)/2,y,bx,by);c.stroke();
      if(n>1){branch(bx,by,l*.81,angle+rand()*.58,n-1);branch(bx,by,l*.7,angle-rand()*.83,n-1)}
      if(n<4)for(let k=0;k<29;k++)disk(bx+rand()*88-44,by+rand()*64-32,2+rand()*8,['#F2A2BE','#F9C0D1','#FFD6DC','#D5759B'][k%4]);
    };
    branch(1630,98,141,3.4,6);branch(1645,184,121,2.42,5)
  }
  const buf=c.getImageData(0,0,canvas.width,canvas.height),d=buf.data;
  for(let i=0;i<d.length;i+=4){const v=(rand()+rand()-1)*8;d[i]+=v;d[i+1]+=v;d[i+2]+=v}
  c.putImageData(buf,0,0);
  return canvas;
}
