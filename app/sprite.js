// Pixel sprite: outfits, body parts and drawing. Shared by widget and panel.
const P={o:'#0d0b0a',sk:'#7a4a2c',skS:'#603820',hr:'#141010',bd:'#24160f',mo:'#3a0f0a',eye:'#f1ede4',pu:'#140c08',ch:'#f2c230',mic:'#2d2d2d',micH:'#a7adb3'};
const OUT={
  dropout:{name:'College Dropout rugby',era:'2004 · maroon & yellow stripes, white collar',top:'#7a1f2b',topS:'#5e1520',alt:'#f2c32e',sleeve:'#7a1f2b',trim:'#f4f2ec',pants:'#4d6f9e',shoe:'#f2f0ea',sole:'#b9b6ad',x:['polo']},
  dhood:{name:'College Dropout hoodie',era:'2004 · orange & blue striped hoodie',top:'#ff6a1f',topS:'#d9531a',alt:'#2f4f9e',sleeve:'#ff6a1f',hoodc:'#2f4f9e',pants:'#2b2f3a',shoe:'#f2f0ea',sole:'#b9b6ad',x:['hood']},
  yeezy:{name:'Grey suit',era:'2008 · grey suit, white shirt, skinny tie',top:'#5d636b',topS:'#464b52',sleeve:'#5d636b',pants:'#4a4f56',shoe:'#141414',sole:'#2a2a2a',x:['suit']},
  tux:{name:'Cream tuxedo',era:'2010 · cream jacket, black shawl lapels, bow tie',top:'#eadfc8',topS:'#cfc2a6',sleeve:'#eadfc8',pants:'#16161c',shoe:'#111',sole:'#2a2a2a',x:['tux']},
  grad:{name:'Graduation',era:'2007 · shutter shades, varsity jacket',top:'#5a2a88',topS:'#3f1c62',sleeve:'#f0e6cc',pants:'#4d6f9e',shoe:'#f2f0ea',sole:'#c23a3a',x:['shutter','varsity']},
  donda:{name:'Donda all-black',era:'2021 · black puffer, silver grill',top:'#232326',topS:'#141416',sleeve:'#232326',pants:'#151515',shoe:'#151515',sole:'#3a3a3a',x:['puffer','grill','chunky']},
  // earned outfits. u = how to unlock: t 'streak' (days in a row) or 'hours' (total studied), n = how many
  bomber:{name:'Olive bomber',era:'Olive jacket, tan boots',top:'#5f7038',topS:'#445227',sleeve:'#5f7038',pants:'#262a33',shoe:'#c8803a',sole:'#f0e6cc',x:['zip'],u:{t:'streak',n:3}},
  gold:{name:'Gold tracksuit',era:'Gold tracksuit, chain',top:'#e3a92b',topS:'#b98516',sleeve:'#e3a92b',pants:'#e3a92b',shoe:'#f2f0ea',sole:'#c23a3a',x:['zip','chain'],u:{t:'streak',n:7}},
  king:{name:'King robe',era:'Crimson robe, fur trim, crown',top:'#9c2142',topS:'#6b142c',sleeve:'#9c2142',pants:'#f0e6cc',shoe:'#6b142c',sole:'#e3a92b',x:['robe','crown'],u:{t:'streak',n:30}},
  denim:{name:'Double denim',era:'Light denim jacket, dark jeans',top:'#6b9bd1',topS:'#4a76a8',sleeve:'#6b9bd1',pants:'#35557f',shoe:'#b5713a',sole:'#7a4a24',x:['denim'],u:{t:'hours',n:10}},
  winter:{name:'Winter parka',era:'Teal parka, red scarf, beanie',top:'#2f7f86',topS:'#215c61',sleeve:'#2f7f86',pants:'#39404d',shoe:'#8a5a34',sole:'#f0e6cc',x:['scarf','beanie','chunky'],u:{t:'hours',n:25}},
  gown:{name:'Cap and gown',era:'Blue graduation gown, gold tassel',top:'#2f49a8',topS:'#20337a',sleeve:'#2f49a8',pants:'#23262e',shoe:'#141414',sole:'#2a2a2a',x:['gown','cap'],u:{t:'hours',n:50}}
};
const OX=3,GW=30,GH=38;
function parts(f,o){
  o=o||OUT.dropout;const has=k=>o.x.includes(k);
  const R=[],b=f.bob,dx=f.dx||0,a=(x,y,w,h,c,no)=>{if(f.sit&&y+h>34)h=34-y;if(h>0)R.push([x+dx,y,w,h,c,no])}; // sitting: long robes stop at the knees
  const hop=f.legs===3?-3:0,lx=f.legs===1?8:9,rx=f.legs===2?16:15,ly=f.legs===1?-1:hop,ry=f.legs===2?-1:hop,sh=has('chunky')?3:2; // legs 3 = both feet in the air
  if(!f.sit){a(lx,26+ly,4,7,o.pants);a(rx,26+ry,4,7,o.pants);
  a(lx-1,35+ly-sh,6,sh,o.shoe);a(lx-1,35+ly,6,1,o.sole,1);a(rx-1,35+ry-sh,6,sh,o.shoe);a(rx-1,35+ry,6,1,o.sole,1)}
  const sl=o.sleeve,fa=f.arm,lh=f.lh||0,rh=f.rh||0; // lh/rh: hand moves down a pixel (typing, writing)
  const stripe=(x,y,w,h)=>{if(!o.alt)return;for(let yy=y;yy<y+h;yy++)if(Math.floor((yy-b-14)/2)%2!==0)a(x,yy,w,1,o.alt,1)};
  const sv=(x,y,w,h)=>{a(x,y,w,h,sl);stripe(x,y,w,h)};
  if(fa==='up'){sv(4,7+b,3,9);a(4,5+b,3,2,P.sk)}
  else if(fa==='out'){sv(0,15+b,7,3);a(-2,15+b,2,3,P.sk)}
  else if(fa==='diag'){sv(4,13+b,3,4);sv(2,10+b,3,4);a(1,8+b,3,2,P.sk)}
  else if(fa==='hip'){sv(3,15+b,3,4);sv(3,19+b,3,2);a(6,20+b,2,2,P.sk)}
  else if(fa==='point'){sv(3,12+b,3,4);sv(1,9+b,3,4);sv(-1,6+b,3,4);a(-2,4+b,3,2,P.sk)}
  else if(fa==='desk'){sv(4,15+b,3,6);sv(5,20+b+lh,5,2);a(9,20+b+lh,3,2,P.sk)}
  else if(fa==='hold'){sv(3,15+b,3,4);a(3,19+b,3,2,P.sk)}
  else if(fa==='half'){sv(4,15+b,3,4);sv(1,18+b+lh,4,3);a(-1,18+b+lh,2,3,P.sk)}
  else{sv(4,15+b,3,8);a(4,23+b,3,2,P.sk)}
  // torso
  if(has('puffer')){a(6,14+b,16,12,o.top);[17,20,23].forEach(y=>a(6,y+b,16,1,'#3d3d42',1));a(10,13+b,8,2,o.top)}
  else{a(7,14+b,14,12,o.top);stripe(7,14+b,14,12);if(!o.alt)a(18,14+b,3,12,o.topS,1);a(7,25+b,14,1,o.topS,1)}
  if(has('polo')){a(9,12+b,3,3,o.trim);a(16,12+b,3,3,o.trim);a(13,14+b,2,4,o.topS,1);a(13,15+b,1,1,'#fff',1);a(13,17+b,1,1,'#fff',1)}
  if(has('straps')){a(9,14+b,2,11,'#6b4a2b',1);a(17,14+b,2,11,'#6b4a2b',1);a(9,19+b,2,1,'#c9a24a',1);a(17,19+b,2,1,'#c9a24a',1)}
  if(has('hood')){a(9,13+b,10,2,o.hoodc||o.topS);if(o.hoodc){a(12,15+b,1,3,'#f4f2ec',1);a(15,15+b,1,3,'#f4f2ec',1)}}
  if(has('tux')){a(12,14+b,4,8,'#f8f8f6',1);a(11,14+b,1,8,'#151515',1);a(16,14+b,1,8,'#151515',1);a(10,15+b,1,6,'#151515',1);a(17,15+b,1,6,'#151515',1);a(12,14+b,1,2,'#111',1);a(15,14+b,1,2,'#111',1);a(13,14+b,2,1,'#111',1);a(14,22+b,1,1,'#3a3a3a',1)}
  if(has('suit')){a(12,14+b,4,6,'#f4f4f2',1);a(13,14+b,2,6,'#151515',1);a(11,14+b,1,7,o.topS,1);a(16,14+b,1,7,o.topS,1);a(10,15+b,1,4,o.topS,1);a(17,15+b,1,4,o.topS,1);a(14,22+b,1,1,'#222',1);a(18,17+b,2,1,'#f4f4f2',1)}
  if(has('pocket')){a(10,21+b,8,3,o.topS,1)}
  if(has('zip')){a(12,14+b,4,3,'#111',1);a(11,14+b,1,5,o.topS,1);a(16,14+b,1,5,o.topS,1);a(14,17+b,1,8,'#9a9a9a',1)}
  if(has('varsity')){a(10,14+b,8,1,'#f0e6cc',1);a(7,24+b,14,1,'#f0e6cc',1);a(9,17+b,3,4,'#f0e6cc',1);a(10,18+b,1,2,o.top,1)}
  if(has('chain')){[[11,15],[12,16],[13,17],[14,17],[15,16],[16,15]].forEach(([x,y])=>a(x,y+b,1,1,P.ch,1));a(13,18+b,2,2,P.ch,1)}
  if(has('puffer')){a(12,15+b,4,1,'#c9ccd0',1)}
  if(has('denim')){a(12,14+b,4,12,'#f4f4f2',1);a(11,14+b,1,12,o.topS,1);a(16,14+b,1,12,o.topS,1);a(8,17+b,2,2,o.topS,1);a(18,17+b,2,2,o.topS,1);a(10,20+b,1,1,'#e8c46a',1);a(10,23+b,1,1,'#e8c46a',1)}
  if(has('gown')){a(6,24+b,16,7,o.top);a(6,30+b,16,1,o.topS,1);a(13,16+b,2,15,o.topS,1);a(11,14+b,1,8,'#f2c230',1);a(16,14+b,1,8,'#f2c230',1);a(12,14+b,4,2,'#f4f4f2',1)}
  if(has('robe')){a(5,24+b,4,8,o.top);a(19,24+b,4,8,o.top);a(9,14+b,3,18,'#f4f1ea',1);a(16,14+b,3,18,'#f4f1ea',1);[17,21,25,29].forEach(y=>{a(10,y+b,1,1,'#222',1);a(17,y+1+b,1,1,'#222',1)});a(12,14+b,4,12,'#e3a92b',1);a(5,31+b,4,1,'#f4f1ea',1);a(19,31+b,4,1,'#f4f1ea',1)}
  if(has('scarf')){a(9,13+b,10,3,'#d9413a');a(16,16+b,3,6,'#d9413a');a(9,14+b,10,1,'#f0e6cc',1);a(16,20+b,3,1,'#f0e6cc',1);a(14,17+b,1,8,o.topS,1)}
  // head
  a(12,12+b,4,2,P.skS);a(7,7+b,1,3,P.sk);a(20,7+b,1,3,P.sk);a(8,3+b,12,10,P.sk);
  a(8,2+b,12,2,P.hr);a(8,4+b,1,2,P.hr,1);a(19,4+b,1,2,P.hr,1);a(18,4+b,1,1,P.hr,1);a(9,4+b,1,1,P.hr,1);
  a(18,5+b,1,7,P.skS,1);
  if(has('shutter')){a(8,6+b,12,3,'#f7f7f7');a(8,7+b,12,1,'#202020',1);a(13,6+b,2,3,'#202020',1)}
  else if(f.face==='sleepy'){a(9,6+b,3,1,P.hr,1);a(16,6+b,3,1,P.hr,1);a(10,8+b,2,1,P.pu,1);a(16,8+b,2,1,P.pu,1)}
  else if(f.face==='annoyed'){a(9,6+b,2,1,P.hr,1);a(11,7+b,2,1,P.hr,1);a(17,6+b,2,1,P.hr,1);a(15,7+b,2,1,P.hr,1);a(10,7+b,1,1,P.hr,1);a(17,7+b,1,1,P.hr,1);a(10,8+b,2,1,P.eye,1);a(16,8+b,2,1,P.eye,1);a(11,8+b,1,1,P.pu,1);a(16,8+b,1,1,P.pu,1)}
  else{
    a(9,6+b,2,1,P.hr,1);a(11,7+b,2,1,P.hr,1);a(17,6+b,2,1,P.hr,1);a(15,7+b,2,1,P.hr,1);
    a(10,8+b,1,1,P.eye,1);a(11,8+b,1,1,P.pu,1);a(16,8+b,1,1,P.pu,1);a(17,8+b,1,1,P.eye,1);
  }
  a(13,9+b,2,1,P.skS,1);
  a(8,9+b,1,4,P.bd,1);a(19,9+b,1,4,P.bd,1);a(9,11+b,1,2,P.bd,1);a(18,11+b,1,2,P.bd,1);a(10,12+b,8,1,P.bd,1);a(11,10+b,6,1,P.bd,1);
  if(f.mouth){a(12,11+b,4,2,P.mo,1);if(has('grill'))a(12,11+b,4,1,'#d8dde0',1)}else a(12,11+b,4,1,'#2a1410',1);
  // hats sit on top of the hair
  if(has('beanie')){a(8,1+b,12,3,'#d9413a');a(8,4+b,12,1,'#f0e6cc',1);a(13,0+b,2,1,'#f0e6cc')}
  if(has('cap')){a(9,2+b,10,2,'#20337a');a(6,1+b,16,1,'#2f49a8');a(21,2+b,1,4,'#f2c230',1);a(20,6+b,2,1,'#f2c230',1)}
  if(has('crown')){a(9,2+b,10,2,'#f2c230');[9,13,18].forEach(x=>a(x,0+b,1,2,'#f2c230'));a(11,3+b,1,1,'#d9413a',1);a(14,3+b,1,1,'#3aa0ff',1);a(17,3+b,1,1,'#d9413a',1)}
  // mood marks beside his head
  const m=(x,y,w,h,c)=>R.push([x,y,w,h,c]); // not moved by dx, so they never leave the canvas
  if(f.mark==='z'){m(22,3,4,1,'#cfe6ff');m(24,4,1,1,'#cfe6ff');m(23,5,1,1,'#cfe6ff');m(22,6,4,1,'#cfe6ff')}
  if(f.mark==='z2'){m(23,0,3,1,'#cfe6ff');m(24,1,1,1,'#cfe6ff');m(23,2,3,1,'#cfe6ff')}
  if(f.mark==='mad'){m(23,0,2,4,'#ff4b3a');m(23,5,2,2,'#ff4b3a')}
  if(f.mark==='spark'){m(23,2,1,3,'#ffd84a');m(22,3,3,1,'#ffd84a')}
  if(f.mark==='spark2'){m(2,3,1,3,'#ffd84a');m(1,4,3,1,'#ffd84a')}
  if(f.hat){a(8,0+b,12,4,'#f7f7f4');a(8,3+b,12,1,'#d5d9dd',1);a(12,0+b,1,2,'#d5d9dd',1);a(16,0+b,1,2,'#d5d9dd',1)}
  if(f.phones){a(8,1+b,12,1,'#2b2f3a');a(5,6+b,3,5,'#ff4b3a');a(20,6+b,3,5,'#ff4b3a')}
  if(f.sit){R.push([7+dx,30,6,3,o.pants],[15+dx,30,6,3,o.pants],[8+dx,32,4,2,o.pants,1],[16+dx,32,4,2,o.pants,1],[7+dx,33,6,2,o.shoe],[15+dx,33,6,2,o.shoe],[7+dx,35,6,1,o.sole,1],[15+dx,35,6,1,o.sole,1])}
  // ra = pose of his other arm in scenes and the newer dances; without it he holds the mic or the break's prop
  const p=f.prop,ra=f.ra;
  if(ra==='desk'){sv(21,15+b,3,6);sv(18,20+b+rh,5,2);a(16,20+b+rh,3,2,P.sk)}
  else if(ra==='hold'){sv(22,15+b,3,4);a(22,19+b,3,2,P.sk)}
  else if(ra==='half'){sv(21,15+b,3,4);sv(23,18+b+rh,4,3);a(27,18+b+rh,2,3,P.sk)}
  else if(ra==='out'){sv(21,15+b,7,3);a(28,15+b,2,3,P.sk)}
  else if(ra==='up'){sv(21,7+b,3,9);a(21,5+b,3,2,P.sk)}
  else if(ra==='hip'){sv(22,15+b,3,4);sv(22,19+b,3,2);a(20,20+b,2,2,P.sk)}
  else if(ra==='ear'){sv(22,14+b,3,5);sv(23,10+b,3,5);a(21,8+b,3,3,P.sk)}
  else if(ra==='chin'){sv(21,15+b,3,4);sv(19,13+b,4,3);a(16,12+b,3,2,P.sk)}
  else if(ra){sv(21,15+b,3,8);a(21,23+b,3,2,P.sk)}
  else if(!p||p==='mic'){sv(21,15+b,3,4);sv(21,11+b,3,5);a(20,9+b,3,2,P.sk);a(17,9+b,3,3,P.micH);a(20,10+b,1,1,P.mic,1);a(17,10+b,1,1,'#7d838a',1)}
  else if(p==='water'){sv(21,15+b,3,4);sv(21,10+b,3,6);a(20,8+b,3,3,P.sk);a(15,6+b,5,3,'#86d0f5');a(15,7+b,5,1,'#cdeffc',1);a(14,6+b,1,3,'#2b6cb0')}
  else if(p==='coffee'){sv(21,15+b,3,5);a(19,19+b,4,2,P.sk);a(18,14+b,4,5,'#f4f1ea');a(18,16+b,4,2,'#9b6a3c',1);a(17,13+b,6,1,'#f4f1ea');if(f.steam){a(19,10+b,1,2,'#ffffffaa',1);a(21,9+b,1,2,'#ffffffaa',1)}else{a(20,10+b,1,2,'#ffffffaa',1)}}
  else if(p==='reels'){sv(21,15+b,3,5);a(19,18+b,4,2,P.sk);a(18,12+b,4,7,'#1c1c1c');a(19,13+b,2,5,f.steam?'#ff4fa3':'#ff9fd0',1)}
  else if(p==='meal'){sv(21,15+b,3,5);a(19,20+b,4,2,P.sk);a(16,15+b,7,2,'#d9913b');a(16,17+b,7,1,'#5fae3a');a(16,18+b,7,1,'#5a2d16');a(16,19+b,7,1,'#d9913b');a(17,15+b,1,1,'#f6e3b5',1);a(20,15+b,1,1,'#f6e3b5',1)}
  else if(p==='book'){sv(21,15+b,3,4);a(20,19+b,3,2,P.sk);a(8,18+b,12,1,'#3a7bd5');a(8,19+b,12,5,'#3a7bd5');a(9,18+b,5,5,'#fbf6e6',1);a(14,18+b,5,5,'#efe6cc',1);a(10,19+b,3,1,'#b9ae92',1);a(10,21+b,3,1,'#b9ae92',1);a(15,19+b,3,1,'#b9ae92',1);if(!f.steam)a(15,21+b,3,1,'#b9ae92',1)}
  return R;
}
function draw(cv,R,s,flip){
  const c=cv.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);
  if(flip)c.setTransform(-1,0,0,1,cv.width,0);
  paint(c,R,s,OX);
}
// one layer: first the dark outlines, then the colors
function paint(c,R,s,ox){
  c.fillStyle=P.o;R.forEach(([x,y,w,h,,no])=>{if(!no)c.fillRect((x+ox-1)*s,(y-1+1)*s,(w+2)*s,(h+2)*s)});
  R.forEach(([x,y,w,h,col])=>{c.fillStyle=col;c.fillRect((x+ox)*s,(y+1)*s,w*s,h*s)});
}
// icons for panel rows: reuse prop rects, cropped
const ICON={water:[[3,1,4,1,'#2b6cb0'],[2,2,6,9,'#86d0f5'],[3,3,1,6,'#cdeffc',1]],coffee:[[1,2,8,1,'#f4f1ea'],[2,3,6,8,'#f4f1ea'],[2,6,6,3,'#9b6a3c',1],[4,0,1,1,'#bbb',1]],reels:[[2,0,6,11,'#1c1c1c'],[3,1,4,8,'#ff4fa3',1],[4,9,2,1,'#555',1]],meal:[[1,3,8,3,'#d9913b'],[1,6,8,1,'#5fae3a'],[1,7,8,2,'#5a2d16'],[1,9,8,2,'#d9913b'],[3,4,1,1,'#f6e3b5',1],[6,4,1,1,'#f6e3b5',1]],break:[[2,2,6,9,'#f4f1ea'],[2,5,6,2,'#3aa0ff',1]]};
function icon(cv,k){cv.width=10*4;cv.height=12*4;const c=cv.getContext('2d'),s=4;const R=ICON[k]||ICON.break;c.fillStyle=P.o;R.forEach(([x,y,w,h,,no])=>{if(!no)c.fillRect(x*s,y*s,w*s,(h+1)*s)});R.forEach(([x,y,w,h,col])=>{c.fillStyle=col;c.fillRect((x)*s,(y)*s,w*s,h*s)})}
// One dance per phase, picked by the break's kind (k), to match the outfit. t = how many frames each pose holds.
const DANCES={
  water:{t:1,f:[{bob:0,arm:'out',mouth:1,legs:0},{bob:1,arm:'diag',mouth:0,legs:1},{bob:0,arm:'up',mouth:1,legs:0},{bob:1,arm:'diag',mouth:0,legs:2},{bob:0,arm:'out',mouth:1,legs:0},{bob:1,arm:'down',mouth:0,legs:0}]}, // bounce
  coffee:{t:2,f:[{bob:0,arm:'hip',mouth:1,legs:0,dx:-1},{bob:1,arm:'hip',mouth:0,legs:1,dx:0},{bob:0,arm:'hip',mouth:1,legs:0,dx:1},{bob:1,arm:'out',mouth:0,legs:2,dx:0}]}, // smooth two-step
  reels:{t:1,f:[{bob:0,arm:'point',mouth:1,legs:0},{bob:1,arm:'hip',mouth:0,legs:1,dx:1},{bob:0,arm:'point',mouth:1,legs:0},{bob:1,arm:'hip',mouth:0,legs:2,dx:1},{bob:0,arm:'up',mouth:1,legs:1},{bob:0,arm:'up',mouth:0,legs:2},{bob:0,arm:'up',mouth:1,legs:1},{bob:1,arm:'diag',mouth:0,legs:0}]}, // disco point and shuffle
  meal:{t:2,f:[{bob:0,arm:'down',mouth:0,legs:1},{bob:2,arm:'down',mouth:1,legs:0},{bob:0,arm:'down',mouth:0,legs:2},{bob:2,arm:'diag',mouth:1,legs:0}]}, // heavy stomp
  robot:{t:4,f:[{bob:0,arm:'out',ra:'down',mouth:0,legs:0},{bob:0,arm:'half',ra:'half',mouth:0,legs:0},{bob:0,arm:'down',ra:'out',mouth:0,legs:0},{bob:1,arm:'hip',ra:'up',mouth:1,legs:0},{bob:0,arm:'up',ra:'hip',mouth:0,legs:0}]},
  jump:{t:1,f:[{bob:2,arm:'hold',ra:'hold',mouth:0,legs:0},{bob:3,arm:'hold',ra:'hold',mouth:0,legs:0},{bob:0,arm:'up',ra:'up',mouth:1,legs:3},{bob:0,arm:'up',ra:'up',mouth:1,legs:3},{bob:0,arm:'out',ra:'out',mouth:1,legs:3},{bob:2,arm:'out',ra:'out',mouth:0,legs:0}]},
  clap:{t:1,f:[{bob:0,arm:'desk',ra:'desk',mouth:1,legs:1},{bob:1,arm:'half',ra:'half',mouth:0,legs:0},{bob:0,arm:'half',ra:'half',mouth:0,legs:0},{bob:0,arm:'desk',ra:'desk',mouth:1,legs:2},{bob:1,arm:'half',ra:'half',mouth:0,legs:0},{bob:0,arm:'half',ra:'half',mouth:0,legs:0}]},
  wave:{t:1,f:[{bob:0,arm:'up',ra:'half',mouth:0,legs:0},{bob:0,arm:'point',ra:'half',mouth:0,legs:0},{bob:1,arm:'out',ra:'out',mouth:1,legs:0},{bob:1,arm:'half',ra:'out',mouth:1,legs:0},{bob:0,arm:'half',ra:'up',mouth:0,legs:0},{bob:0,arm:'half',ra:'up',mouth:0,legs:0},{bob:1,arm:'out',ra:'out',mouth:1,legs:0},{bob:1,arm:'point',ra:'half',mouth:1,legs:0}]},
  party:{t:1,f:[{bob:0,arm:'up',mouth:1,legs:1},{bob:1,arm:'point',mouth:1,legs:0,dx:1},{bob:0,arm:'up',mouth:1,legs:2},{bob:1,arm:'out',mouth:1,legs:0}]}
};
if(typeof module!=='undefined')module.exports={OUT}; // main.js reads the unlock rules from here