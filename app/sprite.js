// Pixel sprite: outfits, body and drawing. Shared by widget and panel; main.js reads the unlock rules.
// His own coordinates: x = 0 is just right of his middle (he is symmetric around x -0.5), y = 0 the top of his hair,
// y 46 the floor. A rect is [x, y, w, h, color, noOutline]. To mirror x of a thing w wide: -w - x.
const P={o:'#14100e',sk:'#80502f',skS:'#623a22',hr:'#1a1310',bd:'#2b1b13',lip:'#96564a',mo:'#3a0f0a',eye:'#f6f1e8',pu:'#160d09',ch:'#f2c13c',chS:'#b9861c'};

// ---- clothing details used by several outfits (t = painter for the upper body) ----
const inside=t=>(x,y,w,h,c)=>t(x,y,w,h,c,1); // a detail on the clothes: no outline of its own
const vneck=(t,deep,fill,lapel,lw)=>{const d=inside(t);for(let i=0;i<deep;i++){const w=Math.max(1,Math.round(4*(1-i/deep)));d(-w,15+i,w*2,1,fill);if(lapel){d(-w-lw,15+i,lw,1,lapel);d(w,15+i,lw,1,lapel)}}};
const chain=(t,low,pend)=>{const d=inside(t);[[-4,15],[-4,16],[-3,17],[-3,18],[-2,19],[2,15+4],[3,15],[3,16],[2,17],[2,18],[1,19]].forEach(([x,y])=>{if(y<=low)d(x,y,1,1,P.ch)});if(low>19)for(let y=20;y<=low;y++){d(-2+Math.min(1,y-20),y,1,1,P.ch);d(1-Math.min(1,y-20),y,1,1,P.ch)}if(pend)d(-1,low+1,2,2,P.ch)};
const speck=(t,list,c)=>list.forEach(([x,y,w,h])=>t(x,y,w||1,h||1,c,1));
const zip=(t,c)=>t(-1,16,1,14,c,1);

// ---- outfits: every one is a real look, drawn from photos. y = year, what = what he wore ----
// top/topS = colour and shade, sl = sleeve (default top), short = sleeve ends after n steps, cuff, hand (gloves), pants/pantsS, shoe, sole
// back/body/legs/head = extra drawing. u = how to unlock: t 'streak' (days in a row) or 'hours' (total studied), n = how many.
const OUT={
  dropout:{name:'Pink polo',y:'2004',what:'Pink polo with the collar up, brown designer backpack, light jeans',top:'#ee74a8',topS:'#d4558c',short:6,pants:'#8fb2d9',pantsS:'#7396c0',shoe:'#f7f5ef',sole:'#c9c5ba',
    back(t){t(-10,17,20,12,'#6d4527')},
    body(t){t(-7,13,4,4,'#f593bd');t(3,13,4,4,'#f593bd');const d=inside(t);d(-1,16,2,5,'#d4558c');d(-1,18,1,1,'#fff');[-7,5].forEach(x=>{d(x,17,2,12,'#6d4527');d(x,19,1,1,'#d9ac5c');d(x+1,22,1,1,'#d9ac5c');d(x,25,1,1,'#d9ac5c')});chain(t,19,1)}},
  dhood:{name:'Striped rugby shirt',y:'2004',what:'Orange and blue rugby shirt, white collar, green shirt under it, chain',top:'#f26f2d',topS:'#f26f2d',band:['#f26f2d','#2d4c9e'],cuff:'#f4f2ec',pants:'#4d6a99',pantsS:'#3d5680',shoe:'#f7f5ef',sole:'#c9c5ba',
    body(t){const d=inside(t);[19,25].forEach(y=>d(-8,y,16,3,'#2d4c9e'));d(-8,28,16,2,'#8ccf69');t(-6,14,4,3,'#f4f2ec');t(2,14,4,3,'#f4f2ec');d(-1,16,2,4,'#f4f2ec');chain(t,20,1)}},
  grammy:{name:'Lavender tuxedo',y:'2006',what:'Grammys: lavender tux, white satin lapels, white gloves and shoes',top:'#bba4cc',topS:'#a48bb8',cuff:'#fbfafd',hand:'#fbfafd',pants:'#bba4cc',pantsS:'#a48bb8',shoe:'#fbfafd',sole:'#cfc8d6',
    body(t){vneck(t,10,'#ffffff','#fbfafd',3);const d=inside(t);for(let i=0;i<5;i++)d(-1-(i<2?1:0),15+i,i<2?4:2,1,P.sk);d(-5,16,1,8,'#dcd2e4');d(4,16,1,8,'#dcd2e4');d(-1,26,1,1,'#7d6492');d(4,21,2,1,'#fff')}},
  grad:{name:'LED jacket',y:'2008',what:'Grammys with Daft Punk: black jacket with LED lines, white shutter shades',top:'#292b36',topS:'#1f2029',pants:'#22232b',pantsS:'#191a20',shoe:'#363843',sole:'#7fd0ff',shades:1,
    body(t){const d=inside(t);t(-5,14,3,3,'#363843');t(2,14,3,3,'#363843');d(-1,17,1,13,'#15161c');[18,20,22,24,26].forEach((y,i)=>{d(-7+(i>>1),y,5,1,'#d6f0ff');d(2,y,5-(i>>1),1,'#d6f0ff');d(-7+(i>>1),y,1,1,'#5fb4ff');d(6-(i>>1),y,1,1,'#5fb4ff')})},
    head(h){h(-7,6,14,4,'#ffffff');const d=inside(h);d(-6,7,5,1,'#23242c');d(1,7,5,1,'#23242c');d(-6,9,5,1,'#23242c');d(1,9,5,1,'#23242c');d(-1,9,2,1,P.sk)}},
  pastelle:{name:'Blue varsity jacket',y:'2008',what:'American Music Awards: two-blue varsity jacket, red shoulders, camo cap',top:'#2b3bb8',topS:'#2433a0',cuff:'#1a2263',pants:'#363a4a',pantsS:'#2a2d3b',shoe:'#a7abb3',sole:'#eef0f2',
    body(t){const d=inside(t);d(-8,22,16,6,'#3f86ea');d(-8,28,16,2,'#1a2263');t(-5,14,10,2,'#1a2263');d(-8,16,2,6,'#ea3a31');d(6,16,2,6,'#ea3a31');zip(t,'#1a2263');d(2,18,4,1,'#f7c92f');d(2,20,3,1,'#f7c92f');d(-6,24,1,3,'#ea3a31');d(5,24,1,3,'#ea3a31')},
    head(h){h(-6,-1,12,3,'#7c7a4c');h(-7,1,14,3,'#7c7a4c');h(-8,4,14,1,'#5d5b38');const d=inside(h);[[-5,-1,3],[1,0,3],[-6,2,2],[-1,2,3],[4,2,2]].forEach(([x,y,w])=>d(x,y,w,1,'#45432a'));[[-2,0,2],[3,1,2],[-4,3,3]].forEach(([x,y,w])=>d(x,y,w,1,'#b1aa77'))}},
  yeezy:{name:'Grey suit and heart pin',y:'2008',what:'808s era: grey check suit, white shirt, red heart pin, thick glasses',top:'#9296a0',topS:'#7e828c',pants:'#9296a0',pantsS:'#7e828c',shoe:'#e6e7ea',sole:'#b9bbc2',
    body(t){speck(t,[[-7,18],[-5,22],[-7,25],[-3,27],[5,19],[3,25],[6,23],[5,28],[-6,28]],'#b3b7bf');vneck(t,8,'#ffffff','#868a95',2);const d=inside(t);d(-1,16,1,7,'#d9dbe0');d(4,18,1,1,'#f0243f');d(6,18,1,1,'#f0243f');d(4,19,3,1,'#f0243f');d(5,20,1,1,'#f0243f');d(-1,25,1,1,'#4c4f57')},
    head(h){const d=inside(h);[-6,1].forEach(x=>{d(x,6,5,1,'#15161a');d(x,9,5,1,'#15161a');d(x,6,1,4,'#15161a');d(x+4,6,1,4,'#15161a')});d(-1,7,2,1,'#15161a')}},
  gold:{name:'Red suit, gold chains',y:'2010',what:'VMAs, first "Runaway" show: red suit, black top, gold chains, red shoes',top:'#ee3b34',topS:'#cf2b28',pants:'#ee3b34',pantsS:'#cf2b28',shoe:'#ee3b34',sole:'#a51d1d',u:{t:'streak',n:7},
    body(t){const d=inside(t);d(-3,15,6,15,'#1c1b20');vneck(t,3,P.sk);d(-5,15,2,8,'#d3302b');d(3,15,2,8,'#d3302b');d(-4,23,1,7,'#d3302b');d(3,23,1,7,'#d3302b');chain(t,22,1);chain(t,18)}},
  tux:{name:'Cream dinner jacket',y:'2010',what:'"Runaway" film: cream jacket, black shawl collar, black bow tie',top:'#eee1ca',topS:'#d8c9ad',pants:'#23232b',pantsS:'#19191f',shoe:'#1c1c22',sole:'#3b3b44',
    body(t){vneck(t,10,'#ffffff','#1c1c22',2);const d=inside(t);d(-3,15,2,2,'#1c1c22');d(1,15,2,2,'#1c1c22');d(-1,15,2,1,'#33333d');d(-1,19,1,1,'#1c1c22');d(-1,22,1,1,'#1c1c22');d(-1,26,1,1,'#6d6350');d(4,20,2,1,'#ffffff')}},
  celine:{name:'Silk scarf blouse',y:'2011',what:'Coachella: printed silk blouse, open neck, gold chains, blue bracelets',top:'#fbf6e9',topS:'#ebe3cf',cuff:'#2f86e8',pants:'#9fb9d8',pantsS:'#86a1c3',shoe:'#f2ede0',sole:'#c8bfa9',
    body(t){const d=inside(t);d(-7,17,3,8,'#d98a80');d(4,17,3,8,'#d98a80');[[-7,18],[-5,20],[-7,22],[-5,24],[4,18],[6,20],[4,22],[6,24]].forEach(([x,y])=>d(x,y,1,1,'#fbe9df'));d(-4,17,1,10,'#29479f');d(3,17,1,10,'#29479f');d(-7,25,4,2,'#2f9a59');d(3,25,4,2,'#2f9a59');d(-8,28,16,1,'#29479f');vneck(t,8,P.sk);chain(t,21,1);chain(t,18)}},
  king:{name:'Leather kilt',y:'2011',what:'Watch the Throne tour: black tee with white stars, gold chains, leather kilt',top:'#26262d',topS:'#1d1d23',short:7,band:null,pants:'#2b2b33',pantsS:'#1d1d23',shoe:'#26262d',sole:'#f0433a',u:{t:'streak',n:30},
    body(t){const d=inside(t);[[-7,17],[-6,20],[5,20],[6,17],[-7,23],[6,23],[-5,26],[4,26]].forEach(([x,y])=>{d(x,y,1,1,'#ffffff')});chain(t,23,1);chain(t,19)},
    legs(g){g(-8,29,16,9,'#42424e');const d=inside(g);[-6,-3,0,3,6].forEach(x=>d(x,30,1,8,'#25252c'));d(-8,29,16,1,'#5d5d6b')}},
  bomber:{name:'Green bomber',y:'2013',what:'Green bomber with orange lining, black tee, ripped light jeans, tan boots',top:'#587560',topS:'#46604e',cuff:'#3b5242',pants:'#aecbe6',pantsS:'#93b3d1',shoe:'#d9ab6c',sole:'#a9773a',tall:1,u:{t:'streak',n:3},
    body(t){const d=inside(t);d(-3,15,6,15,'#1f1f25');d(-4,15,1,15,'#f07f33');d(3,15,1,15,'#f07f33');vneck(t,2,P.sk);d(-8,28,4,2,'#3b5242');d(4,28,4,2,'#3b5242');d(-7,24,2,1,'#3b5242');d(5,24,2,1,'#3b5242')},
    legs(g){const d=inside(g);d(-6,34,4,2,P.sk);d(-6,33,4,1,'#e9f3fb');d(2,36,4,1,P.sk);d(2,35,4,1,'#e9f3fb');d(-6,38,3,1,'#e9f3fb')}},
  denim:{name:'Painted denim',y:'2015',what:'Glastonbury: paint-splattered denim jacket and jeans, torn vest, beige high-tops',top:'#6f93ba',topS:'#5b7da3',pants:'#7f9fc2',pantsS:'#6787ab',shoe:'#dcc7a2',sole:'#f4ecdb',tall:1,u:{t:'hours',n:10},arm:[[3,'#f4efe2'],[4,'#f4efe2'],[8,'#e6d9a8'],[9,'#f4efe2']],
    body(t){const d=inside(t);d(-3,15,6,14,'#d9d2c4');speck(t,[[-2,20,2],[0,23,2],[-2,26,3]],P.sk);vneck(t,4,P.sk);d(-4,15,1,14,'#4b6b90');d(3,15,1,14,'#4b6b90');speck(t,[[-8,17,3,2],[-6,21,2,1],[-8,24,2,3],[-5,27,1,2],[4,16,3,1],[5,19,3,2],[4,23,2,2],[6,27,2,2]],'#f4efe2');speck(t,[[-6,18,1,1],[-7,22,2,1],[6,22,2,1],[4,26,2,1]],'#e6d9a8')},
    legs(g){speck(g,[[-7,32,2,2],[-4,35,2,2],[-6,39,3,1],[2,33,3,1],[4,36,2,2],[1,39,2,2]],'#f4efe2');speck(g,[[-5,33,1,1],[-7,37,2,1],[3,38,2,1],[5,31,1,2]],'#e6d9a8')}},
  gown:{name:'Doctor gown',y:'2015',what:'His honorary doctorate in Chicago: black gown, velvet panels, white hood, cap',top:'#2a2a33',topS:'#22222a',pants:'#2a2a33',pantsS:'#1c1c22',shoe:'#1c1c22',sole:'#3b3b44',u:{t:'hours',n:50},arm:[[5,'#121217'],[6,'#121217'],[9,'#121217'],[10,'#121217']],wide:1,
    body(t){const d=inside(t);d(-4,16,3,14,'#121217');d(1,16,3,14,'#121217');t(-7,14,5,3,'#ffffff');t(2,14,5,3,'#ffffff');for(let i=0;i<7;i++){d(-7+i,16+i,3,1,'#ffffff');d(4-i,16+i,3,1,'#ffffff')}},
    legs(g){g(-9,29,18,11,'#2a2a33');const d=inside(g);d(-4,29,3,11,'#121217');d(1,29,3,11,'#121217');d(-1,29,2,11,'#1c1c22')},
    head(h){h(-6,0,12,3,'#2a2a33');h(-9,-1,18,2,'#3a3a45');const d=inside(h);d(-1,-1,2,1,'#f2c13c');d(7,1,1,4,'#f2c13c');h(6,5,3,3,'#f2c13c')}},
  pablo:{name:'Red Pablo long sleeve',y:'2016',what:'Madison Square Garden album launch: red long sleeve, small orange print, black cap',top:'#bf2c33',topS:'#a32129',pants:'#33343d',pantsS:'#26272e',shoe:'#e8dfca',sole:'#bfb296',
    body(t){const d=inside(t);d(-4,15,8,1,'#a32129');d(2,18,4,1,'#ff9860');d(3,20,2,1,'#ff9860');d(2,22,4,1,'#ff9860')},
    head(h){h(-6,-1,12,3,'#26272e');h(-7,1,14,3,'#26272e');h(-7,4,14,1,'#3d3e48')}},
  mint:{name:'Mint suit and slides',y:'2018',what:'2 Chainz wedding: mint designer suit, no shirt, gold necklaces, slides with socks',top:'#c4dccb',topS:'#aac6b3',pants:'#c4dccb',pantsS:'#aac6b3',shoe:'#a7bfe0',sole:'#8d867b',slide:'#a39b8f',
    body(t){vneck(t,11,P.sk,'#d6eadc',2);chain(t,18);const d=inside(t);d(-3,18,1,1,P.ch);d(2,18,1,1,P.ch);d(-2,20,4,1,P.ch);speck(t,[[-7,20],[-6,24],[6,21],[5,26],[-4,28]],'#aac6b3');d(-1,27,1,1,'#7f9a88')}},
  sunday:{name:'Sunday Service purple',y:'2019',what:'Coachella Easter service: big purple tee, pink-purple trousers, lavender hair',top:'#a78dcd',topS:'#9279ba',short:9,pants:'#d29bc8',pantsS:'#b981b0',shoe:'#d6c6ad',sole:'#a99a82',hair:'#c3a9ea',wide:1,
    body(t){const d=inside(t);d(-4,15,8,1,'#8168a9');d(-9,28,18,1,'#9279ba')}},
  winter:{name:'All red round jacket',y:'2021',what:'First Donda listening party: shiny red round jacket, red trousers, orange shoes',top:'#e8262d',topS:'#c41a22',puff:1,pants:'#cf2229',pantsS:'#b0181f',shoe:'#ff7a2f',sole:'#c9501a',tall:1,u:{t:'hours',n:25},arm:[[3,'#ff6d68'],[7,'#c41a22'],[10,'#ff6d68']],
    body(t){t(-6,13,12,3,'#e8262d');const d=inside(t);d(-1,14,1,16,'#a5141b');[[-8,18,4],[-7,23,5],[2,19,4],[3,25,4]].forEach(([x,y,w])=>d(x,y,w,1,'#ff6d68'));[[-9,21,6],[1,22,7],[-8,27,6],[1,28,7]].forEach(([x,y,w])=>d(x,y,w,1,'#c41a22'))}},
  donda:{name:'Black spiked jacket',y:'2021',what:'Second Donda listening party: black spiked jacket, black vest, cargos, big boots',top:'#2c2c34',topS:'#24242b',pants:'#2f2f37',pantsS:'#222229',shoe:'#26262d',sole:'#50505b',tall:1,big:1,puff:1,arm:[[2,'#9ea3ad'],[5,'#9ea3ad'],[8,'#9ea3ad'],[11,'#9ea3ad']],
    body(t){const d=inside(t);d(-4,15,8,15,'#17171c');d(-2,18,4,1,'#f2f2f4');d(-5,15,1,15,'#3f3f4a');d(4,15,1,15,'#3f3f4a');[17,20,23,26].forEach((y,i)=>{[-9+(i%2),-7+(i%2),6-(i%2),8-(i%2)].forEach(x=>d(x,y,1,1,'#b9bec8'))})},
    legs(g){const d=inside(g);d(-7,35,3,4,'#26262d');d(4,35,3,4,'#26262d');d(-7,35,3,1,'#454550');d(4,35,3,1,'#454550')}}
};

// ---- the avatars. Kanye is here, the others are in people.js ----
// def = outfit when nothing else fits, fit = first outfit per kind of break, body = skin, leg positions and widths,
// back(h,o) = hair behind the shoulders, head(h,o,f) = the whole head (Kanye's is in parts() below)
const PEOPLE={ye:{name:'Kanye West',short:'YE',def:'dropout',fit:{},hi:'LOCK IN.',lines:null,body:{sk:P.sk,skS:P.skS,lw:6,lx:[-7,1],fx:[-9,1],fw:8,slim:0}}};
const whoOf=k=>OUT[k]&&(OUT[k].who||'ye');
// the outfit an avatar wears for a break: Kanye's is rule.o, the others' are in rule.fits
function fitOf(r,who){const w=PEOPLE[who]?who:'ye',k=r&&(w==='ye'?r.o:(r.fits||{})[w]);return Object.hasOwn(OUT,k)&&whoOf(k)===w?k:PEOPLE[w].fit[r&&r.k]||PEOPLE[w].def}

// ---- the body, as a list of layers from back to front ----
const GW=36,GH=57,OX=18,OY=9; // canvas of just him, in cells
// pose: bob (upper body down), nod/hx (head), dx (all of him), sit, lh/rh (hand, top left corner of a 4 x 4 box, in scene coordinates: dx is not added), ll/rl ([sideways, up] of a foot), mouth, face, phones, hat, mark
function parts(f,o){
  o=o||OUT.dropout;const me=PEOPLE[o.who||'ye'],B=me.body,sl=B.slim,lw=o.lw||B.lw,dx=f.dx||0,sit=f.sit?7:0,b=(f.bob||0)+sit,L=[];
  const layer=(oy,ox)=>{const l=[];L.push(l);return(x,y,w,h,c,no)=>{if(w>0&&h>0)l.push([x+dx+(ox||0),y+oy,w,h,c,no])}};
  if(o.back)o.back(layer(b));
  if(me.back)me.back(layer(b+(f.nod||0),f.hx||0),o);
  const feet=(g,x,up)=>{const y=43-up-(o.tall?3:0),w=B.fw+(o.big?1:0);g(x-(o.big&&x<0?1:0),y,w,45-up-y,o.shoe);g(x-(o.big&&x<0?1:0),45-up-(o.big?1:0),w,o.big?2:1,o.sole,1);if(o.slide)g(x+1,43-up,6,1,o.slide,1)};
  // dress or long coat: gets wider from the waist (top) to the hem, and follows the feet. len = hem, w = width there
  const skirt=(g,ll,rl)=>{const k=o.skirt,top=29+b,hem=Math.max(top+5,k.len-Math.min(ll[1],rl[1])),w0=B.waist?6:7,half=y=>{const u=Math.min(1,Math.max(0,(y-top)/(hem-1-top)));return Math.round(w0+(k.w/2-w0)*(k.mermaid?u*u*u:Math.sqrt(u)))};
    for(let y=top;y<hem;y++){const u=(y-top)/(hem-top),l=half(y)-Math.round(Math.min(0,ll[0])*u),r=half(y)+Math.round(Math.max(0,rl[0])*u);g(-l,y,l+r,1,k.c);g(r-3,y,3,1,k.cS,1)}
    if(k.draw)k.draw(inside(g),top,hem,half)};
  if(!sit){
    const g=layer(0),ll=f.ll||[0,0],rl=f.rl||[0,0],top=Math.min(33,29+b);
    [[B.lx[0],B.fx[0],ll,B.lx[0]+lw-1],[B.lx[1],B.fx[1],rl,B.lx[1]]].forEach(([x,s,[off,up],shade])=>{const knee=36-Math.round(up/2);g(x+Math.round(off/2),top,lw,knee-top+1,o.pants);g(x+off,knee,lw,Math.max(1,43-up-knee),o.pants);g(shade+off,knee,1,Math.max(1,43-up-knee),o.pantsS,1);g(shade+Math.round(off/2),top,1,knee-top,o.pantsS,1);feet(g,s+off,up)});
    g(B.lx[0],top,B.lx[1]+lw-B.lx[0],3,o.pants);
    if(o.legs)o.legs((x,y,w,h,c,no)=>g(x,y+(y<32?b:0),w,h,c,no));
  }
  // upper body
  const t=layer(b),wide=o.puff?2:o.wide?1:0;
  if(o.skirt&&!sit)skirt((x,y,w,h,c,no)=>t(x,y-b,w,h,c,no),f.ll||[0,0],f.rl||[0,0]); // same layer as the top, so there is no dark line at the waist
  t(-7+sl,15,14-2*sl,1,o.top);
  if(B.waist){t(-7,16,14,7,o.top);t(-6,23,12,7,o.top);t(5,17,2,6,o.topS,1);t(4,23,2,7,o.topS,1)}
  else{t(-8-wide+sl,16,16+2*(wide-sl),14,o.top);t(5+wide-sl,17,3,13,o.topS,1)}
  t(-3+(B.waist||0),13,6-2*(B.waist||0),3,B.skS);
  if(o.body)o.body(t);
  if(sit){const g=layer(0);[[B.lx[0]-2,B.fx[0]],[B.lx[1],B.fx[1]]].forEach(([x,s])=>{g(x,35,lw+2,6,o.pants);g(x+1,40,lw,3,o.pantsS);feet(g,s,0)});
    if(o.skirt){const k=o.skirt,s=layer(0),h=k.len>40?9:6;s(-9,34,18,h,k.c);s(6,35,3,h-1,k.cS,1);for(const x of[-5,-1,3])s(x,36,1,h-2,k.cS,1)}}
  // head
  const h=layer(b+(f.nod||0),f.hx||0),d=inside(h),hr=o.hair||P.hr;
  if(me.head)me.head(h,o,f);else{
  h(-5,0,10,1,hr);h(-6,1,12,1,hr);h(-7,2,14,4,hr);h(-8,7,1,3,P.skS);h(7,7,1,3,P.skS);
  h(-7,5,14,7,P.sk);h(-6,12,12,2,P.sk);d(-7,4,14,1,hr);d(-7,5,1,2,hr);d(6,5,1,2,hr);d(6,7,1,5,P.skS);d(5,12,1,2,P.skS);
  if(f.face==='annoyed'){d(-6,5,2,1,P.hr);d(-4,6,2,1,P.hr);d(4,5,2,1,P.hr);d(2,6,2,1,P.hr);[-5,2].forEach(x=>{d(x,7,3,2,P.eye);d(x<0?-4:2,7,2,2,P.pu)})}
  else{d(-6,6,4,1,P.hr);d(2,6,4,1,P.hr);
    if(f.face==='sleepy')[-5,2].forEach(x=>d(x,8,3,1,P.pu));
    else[-5,2].forEach(x=>{d(x,7,3,2,P.eye);d(x+1,7,1,2,P.pu);d(x,7,1,1,P.skS);d(x+2,7,1,1,P.skS)})}
  d(-1,8,2,2,P.skS);d(-2,10,4,1,P.skS);
  d(-7,8,1,4,P.bd);d(6,8,1,4,P.bd);d(-6,11,2,2,P.bd);d(4,11,2,2,P.bd);d(-4,11,8,1,P.bd);d(-6,13,12,1,P.bd);d(-1,13,2,1,P.bd);
  if(f.mouth){d(-3,12,6,1,P.mo);d(-2,13,4,1,P.mo);if(f.mouth>1)d(-2,12,4,1,'#fff')}else d(-2,12,4,1,P.lip);
  }
  if(o.head)o.head(h);
  if(f.phones){h(-7,-1,14,2,'#2f3340');h(-10,6,3,5,'#ff5a3d');h(7,6,3,5,'#ff5a3d')}
  if(f.hat){h(-6,-1,12,3,'#ffffff');h(-8,-4,16,4,'#ffffff');d(-6,1,12,1,'#d7dce2');d(-3,-4,1,3,'#d7dce2');d(2,-4,1,3,'#d7dce2')}
  // arms: shoulder and hand are given, the elbow is worked out
  for(const s of[-1,1]){
    const a=layer(0),n=o.puff||o.wide?4:3,sx=s<0?-7-n-(wide?1:0)+sl:6+(wide?1:0)-sl,sy=17+b,g=s<0?f.lh:f.rh;let[hx,hy]=g?[g[0]-dx+(s<0?0:4-n),g[1]]:[s<0?-8-n-wide+sl:7+wide-sl,30+(f.bob||0)*.5+sit*.6];
    let vx=hx-sx,vy=hy-sy,D=Math.hypot(vx,vy)||1;if(D>13.2){hx=sx+vx*13.2/D;hy=sy+vy*13.2/D;vx=hx-sx;vy=hy-sy;D=13.2}
    const l=Math.min(6.7,Math.hypot(D/2,4)),p=Math.sqrt(Math.max(0,l*l-D*D/4));let nx=-vy/D,ny=vx/D;if(s*nx+.7*ny<0){nx=-nx;ny=-ny}
    const ex=sx+vx/2+nx*p,ey=sy+vy/2+ny*p,seen=new Set(),N=14;
    for(let i=0;i<=N;i++){const u=i/N*2,[x,y]=u<=1?[sx+(ex-sx)*u,sy+(ey-sy)*u]:[ex+(hx-ex)*(u-1),ey+(hy-ey)*(u-1)],X=Math.round(x),Y=Math.round(y),bare=o.short&&i>o.short;
      const extra=(o.arm||[]).find(z=>z[0]===i),c=bare?B.sk:i>=N-2&&o.cuff?o.cuff:extra?extra[1]:o.band?o.band[Math.floor(i/3)%2]:o.sl||o.top;
      a(X,Y,n,n,c)}
    a(Math.round(hx),Math.round(hy)+1,n,3,o.hand||B.sk);
  }
  if(me.over)me.over(layer(b+(f.nod||0),f.hx||0),o);
  if(o.over)o.over(layer(b));
  // mood marks beside his head
  if(f.mark){const m=layer(sit),W='#cfe6ff',Y='#ffd84a',R='#ff4b3a';
    if(f.mark==='z'){m(11,2,4,1,W);m(13,3,1,1,W);m(12,4,1,1,W);m(11,5,4,1,W)}
    if(f.mark==='z2'){m(13,-1,3,1,W);m(14,0,1,1,W);m(13,1,3,1,W)}
    if(f.mark==='mad'){m(11,0,2,4,R);m(11,6,2,2,R)}
    if(f.mark==='spark'){m(12,1,1,3,Y);m(11,2,3,1,Y)}
    if(f.mark==='spark2'){m(-14,3,1,3,Y);m(-15,4,3,1,Y)}}
  return L;
}
// ---- drawing: s = screen pixels per cell (whole or not, edges always land on whole pixels) ----
// one layer: first the dark outlines, then the colours
function paint(c,R,s,ox,oy){
  const box=(x,y,w,h)=>{const X=Math.round((x+ox)*s),Y=Math.round((y+oy)*s);c.fillRect(X,Y,Math.round((x+w+ox)*s)-X,Math.round((y+h+oy)*s)-Y)};
  c.fillStyle=P.o;for(const[x,y,w,h,,no]of R)if(!no)box(x-1,y-1,w+2,h+2);
  for(const[x,y,w,h,col]of R){c.fillStyle=col;box(x,y,w,h)}
}
// just him, on a canvas GW x GH cells big
function draw(cv,f,o,s){const c=cv.getContext('2d');c.clearRect(0,0,cv.width,cv.height);for(const l of parts(f,o))paint(c,l,s,OX,OY)}
// icons for the panel's break rows
const ICON={water:[[3,1,4,1,'#2b6cb0'],[2,2,6,9,'#86d0f5'],[3,3,1,6,'#cdeffc',1]],coffee:[[1,2,8,1,'#f4f1ea'],[2,3,6,8,'#f4f1ea'],[2,6,6,3,'#9b6a3c',1],[4,0,1,1,'#bbb',1]],reels:[[2,0,6,11,'#1c1c1c'],[3,1,4,8,'#ff4fa3',1],[4,9,2,1,'#555',1]],meal:[[1,3,8,3,'#d9913b'],[1,6,8,1,'#5fae3a'],[1,7,8,2,'#5a2d16'],[1,9,8,2,'#d9913b'],[3,4,1,1,'#f6e3b5',1],[6,4,1,1,'#f6e3b5',1]],break:[[2,2,6,9,'#f4f1ea'],[2,5,6,2,'#3aa0ff',1]]};
function icon(cv,k){cv.width=10*4;cv.height=12*4;const c=cv.getContext('2d'),s=4;const R=ICON[k]||ICON.break;c.fillStyle=P.o;R.forEach(([x,y,w,h,,no])=>{if(!no)c.fillRect(x*s,y*s,w*s,(h+1)*s)});R.forEach(([x,y,w,h,col])=>{c.fillStyle=col;c.fillRect((x)*s,(y)*s,w*s,h*s)})}
if(typeof module!=='undefined')module.exports={OUT,PEOPLE,P,inside,fitOf};
