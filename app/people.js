// The other avatars: Adele and Playboi Carti. Same grid and rules as sprite.js (load that first). Shared by widget and panel,
// main.js reads the names. Every outfit is a real look, drawn from photos. Clothes only: no letters, logos or album art.
// Extra outfit fields here: do / hair / hairS / hairL (hair style, colour, shade, light), skirt (see parts()), over(t) = drawn on
// top of the arms, lw = trouser leg width.
(function(S){
const {OUT,PEOPLE,P,inside}=S;
const each=(list,f)=>list.forEach(a=>f(...a));
// steady sparkles: n points in a box, always at the same place
const dots=(d,n,x,y,w,h,cols,seed)=>{for(let i=0;i<n;i++){const r=k=>{const v=Math.sin(i*12.9898+k*78.233+(seed||0)*3.7)*43758.5453;return v-Math.floor(v)};d(x+Math.floor(r(1)*w),y+Math.floor(r(2)*h),1,1,cols[i%cols.length])}};

// ================= Adele =================
const A={sk:'#f3caa9',skS:'#dca686',lip:'#c5455b',blush:'#eea48e',liner:'#2a1a18',eye:'#fbf8f2',pu:'#4d7a5a'};
const BLONDE=['#dba75c','#b67f3e','#f2cd86'],RED=['#93452a','#6d2f1b','#b9653f'],HONEY=['#c98f4d','#a06b33','#e6b876'],COPPER=['#d1904b','#a9672f','#eeb877'];
const hairOf=o=>o.hair||BLONDE;
PEOPLE.adele={name:'Adele',short:'ADELE',def:'a_vegas',fit:{water:'a_floral',coffee:'a_olive',reels:'a_gold',meal:'a_burg'},
  hi:'HI. SHALL WE STUDY?',
  lines:['RIGHT, LET US CRACK ON','ONE MORE PAGE','PHONE AWAY, DARLING','TEA AFTER THIS BIT','YOU ARE DOING BRILLIANTLY','PROPER FOCUS NOW','LOVELY WORK, THAT','HEAD DOWN, CHIN UP','TAKE IT SLOW, GET IT RIGHT'],
  body:{sk:A.sk,skS:A.skS,lw:4,lx:[-5,1],fx:[-6,1],fw:5,slim:1,waist:1},
  back(h,o){const[c,s]=hairOf(o),k=o.do||'long';
    if(k==='long'){h(-9,3,18,13,s);h(-10,11,20,8,s);h(-9,19,18,2,s)}
    if(k==='bob')h(-9,3,18,10,s);
    if(k==='up'){h(-4,-3,8,4,c);inside(h)(-3,-3,3,1,hairOf(o)[2])}},
  over(h,o){if((o.do||'long')!=='long')return;const d=inside(h),[c,s,l]=hairOf(o); // long hair falls over the shoulders
    each([[-9,1],[5,-1]],(x,m)=>{h(x,12,4,8,c);h(m>0?x+1:x,20,3,2,c);d(x,10,4,3,c);d(m>0?x:x+3,11,1,8,s);d(m>0?x+2:x+1,13,1,3,l);d(m>0?x+1:x+2,17,1,4,l)})},
  head(h,o,f){const d=inside(h),[c,s,l]=hairOf(o),k=o.do||'long';
    h(-5,-1,10,1,c);h(-7,0,14,4,c);h(-6,4,12,8,A.sk);h(-5,12,10,2,A.sk);d(5,6,1,6,A.skS);d(4,12,1,2,A.skS);
    // side parting, light strands
    d(-7,2,14,2,c);d(-6,4,3,1,c);d(-6,5,1,2,c);d(2,4,4,1,c);d(4,5,2,1,c);d(-2,0,6,1,l);d(-5,1,3,1,l);d(3,2,3,1,l);d(-3,-1,1,4,s);
    if(k==='long'){h(-9,3,3,15,c);h(6,3,3,15,c);each([[-9,6],[-8,10],[-9,14],[7,5],[6,9],[8,13]],(x,y)=>d(x,y,1,3,l));each([[-7,8],[-7,13],[8,8],[6,14]],(x,y)=>d(x,y,1,3,s))}
    if(k==='bob'){h(-9,3,3,10,c);h(6,3,3,10,c);h(-8,2,2,1,c);h(6,2,2,1,c);each([[-9,5],[-8,9],[7,6],[8,10]],(x,y)=>d(x,y,1,2,l));each([[-7,7],[6,9]],(x,y)=>d(x,y,1,3,s))}
    if(k==='up'){h(-7,3,1,5,c);h(6,3,1,5,c);h(-7,8,1,2,A.skS);h(6,8,1,2,A.skS)}
    if(k==='side'){h(-8,3,2,7,c);h(6,3,1,6,c);h(-9,9,4,11,c);each([[-8,10],[-7,14]],(x,y)=>d(x,y,1,4,s));d(-9,12,1,3,l)}
    // face: winged liner is always there
    const sleepy=f.face==='sleepy',mad=f.face==='annoyed';
    if(mad){d(-5,5,2,1,s);d(-3,6,1,1,s);d(3,5,2,1,s);d(2,6,1,1,s)}else{d(-5,5,3,1,s);d(2,5,3,1,s)}
    [-5,2].forEach(x=>{if(sleepy){d(x,8,3,1,A.liner);return}if(!mad)d(x,6,3,1,A.liner);d(x,7,3,2,A.eye);d(x+1,7,1,2,A.pu)});
    d(-6,sleepy?7:6,1,1,A.liner);d(5,sleepy?7:6,1,1,A.liner);
    d(-1,9,2,1,A.skS);d(-5,10,2,1,A.blush);d(3,10,2,1,A.blush);
    if(f.mouth){d(-2,11,4,2,'#5a1420');d(-2,f.mouth>1?12:11,4,1,'#ffffff');d(-2,13,4,1,A.lip)}else{d(-2,11,4,1,A.lip);d(-1,12,2,1,A.lip)}
    if(o.ears)o.ears(d)}};
// bare neck and shoulders above the dress
const bare=(t,rows,w)=>{const d=inside(t);d(-(w||6),15,2*(w||6),rows,A.sk);d(-2,15,4,1,A.skS)};
const drop=(c)=>d=>{d(-7,10,1,3,c);d(6,10,1,3,c)};
const BLK='#25252c',BLS='#1a1a20';

const ADELE={
  a_green:{name:'Green satin coat',y:'2009',what:'Her first Grammys: bright green satin coat over a black dress, brooch, black tights',top:BLK,topS:BLS,sl:'#74c42c',cuff:'#5da31f',pants:'#2b2b33',pantsS:'#1f1f26',shoe:'#17171c',sole:'#3b3b44',do:'side',hair:RED,
    skirt:{len:38,w:20,c:BLK,cS:BLS,draw(d,top,hem,half){for(let y=top;y<hem-2;y++){const w=half(y);d(-w,y,4,1,'#74c42c');d(w-4,y,4,1,'#5da31f')}}},
    body(t){const d=inside(t);d(-7,16,4,14,'#74c42c');d(3,16,4,14,'#5da31f');t(-6,14,3,2,'#8ad63f');t(3,14,3,2,'#8ad63f');d(-2,15,4,2,A.sk);d(-1,18,2,2,'#dfe5ea');d(-3,24,6,2,'#3d3d47')}},
  a_lace:{name:'Vintage black lace',y:'2011',what:'The BRIT Awards: vintage knee-length black dress with sparkly lace, black pumps',top:BLK,topS:BLS,sl:'#474751',pants:'#eec5a5',pantsS:'#d9a785',shoe:'#17171c',sole:'#3b3b44',do:'up',hair:HONEY,arm:[[1,'#2b2b33'],[4,'#2b2b33'],[7,'#2b2b33'],[10,'#2b2b33']],
    skirt:{len:37,w:15,c:BLK,cS:BLS},ears:drop('#dfe9f2'),
    body(t){const d=inside(t);d(-6,15,12,4,'#474751');dots(d,16,-6,16,12,6,['#9a9aa8','#6b6b78'],1);d(-2,15,4,1,A.sk)}},
  a_floral:{name:'Red flower dress',y:'2013',what:'Grammys: red lace dress full of flowers, long sleeves, matching red shoes',top:'#b3202f',topS:'#8f1623',pants:'#eec5a5',pantsS:'#d9a785',shoe:'#b3202f',sole:'#7a1220',do:'up',arm:[[2,'#ef8d7d'],[5,'#7a1220'],[8,'#ef8d7d'],[11,'#7a1220']],
    skirt:{len:38,w:24,c:'#b3202f',cS:'#8f1623',draw(d,top,hem){[[-9,3],[-4,2],[2,3],[6,2],[-7,6],[-1,5],[4,6]].forEach(([x,y],i)=>{if(top+y+1<hem){d(x,top+y,2,2,i%2?'#ef8d7d':'#e35f5b');d(x+2,top+y+1,1,1,'#5f0d18')}})}},ears:drop('#ef8d7d'),
    body(t){const d=inside(t);[[-5,17],[0,18],[4,17],[-3,21],[2,22],[-5,25],[1,26]].forEach(([x,y],i)=>{d(x,y,2,2,i%2?'#ef8d7d':'#e35f5b');d(x+1,y+2,1,1,'#5f0d18')});d(-3,14,6,1,'#8f1623')}},
  a_fringe:{name:'Green fringe dress',y:'2015',what:'Saturday Night Live: long dark green dress with rows of fringe',top:'#4d5334',topS:'#3c4128',pants:'#3c4128',pantsS:'#2f3320',shoe:'#1f2016',sole:'#3b3b2c',do:'bob',hair:HONEY,arm:[[4,'#6f774a'],[8,'#6f774a']],
    skirt:{len:42,w:16,c:'#4d5334',cS:'#3c4128',draw(d,top,hem,half){for(let y=top+2;y<hem;y++){const w=half(y),k=(y-top)%4;if(k===0)d(-w,y,2*w,1,'#7d8653');else if(k<3)for(let x=-w+1+(k%2);x<w;x+=2)d(x,y,1,1,'#3a3f27')}}},
    body(t){const d=inside(t);d(-3,15,6,1,A.sk);[19,24,28].forEach(y=>{d(y<23?-7:-6,y,y<23?14:12,1,'#7d8653');for(let x=-5;x<6;x+=2)d(x,y+1,1,2,'#3a3f27')})}},
  a_hat:{name:'Navy coat and hat',y:'2015',what:'A walk in New York: long navy coat with gold buttons, wide black hat, dark glasses',top:'#27304f',topS:'#1d243d',pants:'#1b1c22',pantsS:'#121318',shoe:'#17171c',sole:'#3b3b44',tall:1,do:'bob',hair:HONEY,
    skirt:{len:41,w:17,c:'#27304f',cS:'#1d243d',draw(d,top,hem){d(-1,top,1,hem-top,'#151b30')}},
    body(t){t(-5,14,4,3,'#303b60');t(1,14,4,3,'#303b60');const d=inside(t);d(-1,17,1,13,'#151b30');[18,21,24].forEach(y=>{d(-4,y,1,1,'#f0c14a');d(2,y,1,1,'#f0c14a')})},
    ears(d){d(-6,6,5,3,'#121318');d(1,6,5,3,'#121318');d(-1,6,2,1,'#121318');d(-5,6,1,1,'#5a5f70');d(2,6,1,1,'#5a5f70')},
    hat(h){h(-6,-3,12,4,'#1c1d24');h(-10,1,20,2,'#1c1d24');const d=inside(h);d(-6,-1,12,1,'#3a3c48')}},
  a_deco:{name:'Red and gold stars',y:'2016',what:'The BRIT Awards: sequin dress with gold stars and red, gold and silver stripes',top:'#8f1d28',topS:'#70141e',pants:'#eec5a5',pantsS:'#d9a785',shoe:'#5b1420',sole:'#3a0c14',do:'bob',hair:COPPER,arm:[[3,'#d9a441'],[6,'#4c5a3c'],[9,'#d9a441']],
    skirt:{len:39,w:17,c:'#8f1d28',cS:'#70141e',draw(d,top,hem,half){[[-6,'#d9a441'],[-3,'#c93a3a'],[-1,'#e9edf2'],[2,'#c93a3a'],[4,'#d9a441']].forEach(([x,c])=>d(x,top+1,1,hem-top-1,c));const w=half(hem-1);d(-w,hem-1,2*w,1,'#c3c9d2')}},
    body(t){const d=inside(t);[[-5,18],[3,18],[-1,21]].forEach(([x,y])=>{d(x,y,3,1,'#f4c95a');d(x+1,y-1,1,3,'#f4c95a')});d(-6,24,12,1,'#d9a441');d(-6,27,12,1,'#4c5a3c');d(-3,14,6,1,'#70141e')}},
  a_tour:{name:'Midnight sparkle gown',y:'2016',what:'The 25 tour: long dark blue gown with hundreds of tiny sparkles',top:'#1f2645',topS:'#171c35',pants:'#1f2645',pantsS:'#171c35',shoe:'#12141f',sole:'#3b3b44',do:'bob',arm:[[2,'#7f97e6'],[6,'#cfdcff'],[10,'#7f97e6']],
    skirt:{len:43,w:20,c:'#1f2645',cS:'#171c35',draw(d,top,hem){dots(d,26,-6,top,13,hem-top,['#7f97e6','#cfdcff','#4d62ad'],2)}},ears:drop('#cfdcff'),
    body(t){const d=inside(t);d(-3,15,6,1,A.sk);dots(d,20,-6,16,12,13,['#7f97e6','#cfdcff','#4d62ad'],3)}},
  a_glasto:{name:'Glastonbury sequins',y:'2016',what:'Headlining Glastonbury: long black dress, wide sleeves, gold and copper sequins down the front',top:BLK,topS:BLS,pants:BLK,pantsS:BLS,shoe:'#17171c',sole:'#3b3b44',do:'bob',hair:COPPER,wide:1,
    skirt:{len:43,w:20,c:BLK,cS:BLS,draw(d,top,hem){dots(d,34,-4,top,8,hem-top,['#d58b48','#f2dba6','#b84c3c'],4);for(let y=top+1;y<hem;y+=3){d(-7,y,1,1,'#d58b48');d(6,y,1,1,'#d58b48')}}},
    body(t){const d=inside(t);d(-1,15,2,4,A.sk);each([[-3,15],[2,15],[-3,17],[2,17],[-3,19],[2,19]],(x,y)=>d(x,y,1,1,'#f7f1e2'));dots(d,24,-3,19,6,11,['#d58b48','#f2dba6','#b84c3c'],5)}},
  a_olive:{name:'Olive green gown',y:'2017',what:'Grammys: long olive green gown with a crystal pattern and pleats',top:'#74822f',topS:'#5d6923',pants:'#74822f',pantsS:'#5d6923',shoe:'#4a541c',sole:'#3b431a',do:'up',hair:COPPER,arm:[[3,'#93a34a'],[7,'#93a34a']],
    skirt:{len:43,w:18,c:'#74822f',cS:'#5d6923',draw(d,top,hem,half){[-5,-2,1,4].forEach(x=>d(x,top+1,1,hem-top-1,'#5d6923'));for(let y=top+2;y<hem-1;y+=4){d(-3,y,2,1,'#a5b45c');d(2,y+1,2,1,'#a5b45c')}}},ears:drop('#dfe5c0'),
    body(t){const d=inside(t);d(-3,14,6,1,'#5d6923');[17,19,21].forEach((y,r)=>{for(let x=-6+(r%2);x<6;x+=2)d(x,y,1,1,'#b9c777')});d(-6,24,12,1,'#5d6923');[25,27].forEach(y=>d(-4,y,8,1,'#a5b45c'))}},
  a_puff:{name:'White cloud stole',y:'2021',what:'A friend’s wedding: black gown under a huge white puffed stole, gold earrings',top:BLK,topS:BLS,pants:BLK,pantsS:BLS,shoe:'#17171c',sole:'#3b3b44',do:'up',hair:HONEY,short:0.5,
    skirt:{len:43,w:18,c:BLK,cS:BLS},ears:drop('#f2c13c'),body(t){bare(t,3)},
    over(t){t(-12,17,24,5,'#faf8f2');t(-11,15,7,8,'#faf8f2');t(4,15,7,8,'#faf8f2');t(-5,18,10,6,'#faf8f2');const d=inside(t);each([[-10,18,4],[-6,21,4],[-1,19,3],[4,21,4],[7,17,3],[1,22,3]],(x,y,w)=>d(x,y,w,1,'#d9d5c8'));each([[-9,16,3],[6,15,3],[-3,18,3]],(x,y,w)=>d(x,y,w,1,'#ffffff'))}},
  a_saturn:{name:'Saturn earrings',y:'2021',what:'"One Night Only" at the observatory: black gown, square neck, puffed sleeves, gold Saturn earrings',top:BLK,topS:BLS,pants:BLK,pantsS:BLS,shoe:'#17171c',sole:'#3b3b44',do:'up',short:4,
    skirt:{len:43,w:24,c:BLK,cS:BLS,mermaid:1,draw(d,top,hem,half){for(let y=hem-6;y<hem;y+=2){const w=half(y);d(-w+1,y,2*w-2,1,'#3d3d48')}}},
    ears(d){[-8,6].forEach(x=>{d(x,11,3,1,'#f2c13c');d(x+1,10,1,3,'#ffe08a')})},body(t){bare(t,3,4)},
    over(t){[-11,6].forEach(x=>{t(x,15,5,7,'#2f2f38');t(x+1,14,3,1,'#2f2f38');const d=inside(t);d(x+1,16,1,5,'#454552');d(x+3,17,1,4,'#1a1a20')})}},
  a_prive:{name:'Black velvet and tulle',y:'2022',what:'BRIT Awards red carpet: black velvet gown, deep neckline with sparkling tulle',top:BLK,topS:BLS,pants:BLK,pantsS:BLS,shoe:'#17171c',sole:'#3b3b44',do:'bob',hair:['#a97a45','#80572c','#cda066'],
    skirt:{len:43,w:21,c:BLK,cS:BLS,draw(d,top,hem){d(-5,top+3,1,hem-top-3,'#3a3a45');d(4,top+2,1,hem-top-2,'#3a3a45')}},ears:drop('#dfe9f2'),
    body(t){const d=inside(t);for(let i=0;i<5;i++){const w=Math.max(1,4-i);d(-w,15+i,2*w,1,A.sk)}for(let i=0;i<6;i++){d(-6+i,15+i,2,1,'#6a6a78');d(4-i,15+i,2,1,'#6a6a78')}t(-9,14,4,3,'#565663');t(5,14,4,3,'#565663');each([[-8,14],[-6,16],[6,14],[8,15],[-4,18],[3,18]],(x,y)=>d(x,y,1,1,'#e6e9f2'))}},
  a_gold:{name:'Golden green sequins',y:'2022',what:'Singing at the BRIT Awards: green and gold sequin dress, open shoulders, big sleeves',top:'#6f6d28',topS:'#57551d',pants:'#6f6d28',pantsS:'#57551d',shoe:'#d2b04a',sole:'#8d7429',do:'long',wide:1,arm:[[0,A.sk],[1,A.sk],[4,'#d9cf66'],[7,'#d9cf66'],[10,'#d9cf66']],
    skirt:{len:43,w:21,c:'#6f6d28',cS:'#57551d',draw(d,top,hem){dots(d,34,-7,top,15,hem-top,['#d9cf66','#fff2a6','#4a4818'],6)}},ears:drop('#ffe08a'),
    body(t){bare(t,2);const d=inside(t);d(-8,17,16,1,'#8f8c38');for(let x=-7;x<8;x+=2)d(x,18,1,1,'#d9cf66');dots(d,22,-6,19,12,11,['#d9cf66','#fff2a6','#4a4818'],7);d(-6,24,12,1,'#4a4818')}},
  a_leopard:{name:'Leopard coat',y:'2022',what:'NBA All-Star Game: long leopard coat, black top, black boots',top:BLK,topS:BLS,sl:'#d3bc97',pants:'#26262d',pantsS:'#1a1a20',shoe:'#17171c',sole:'#3b3b44',tall:1,do:'long',hair:HONEY,arm:[[2,'#4a382b'],[5,'#4a382b'],[8,'#4a382b'],[11,'#4a382b']],
    skirt:{len:41,w:18,c:'#d3bc97',cS:'#bda27b',draw(d,top,hem,half){d(-2,top,4,hem-top,'#1f1f26');for(let y=top;y<hem;y+=2)for(let x=-8+(y%4);x<9;x+=3)if(x<-3||x>2)if(Math.abs(x)<half(y)-1)d(x,y,1,1,'#4a382b')}},
    body(t){const d=inside(t);d(-7,16,4,14,'#d3bc97');d(3,16,4,14,'#bda27b');t(-7,14,5,3,'#d3bc97');t(2,14,5,3,'#d3bc97');each([[-6,15],[-4,14],[4,15],[6,14],[-6,18],[-4,20],[-7,22],[-5,24],[-6,27],[4,18],[6,20],[3,22],[5,24],[4,27]],(x,y)=>d(x,y,1,1,'#4a382b'))}},
  a_hyde:{name:'Hyde Park velvet',y:'2022',what:'Hyde Park, London: black velvet gown with open shoulders, gold belt, sparkling skirt',top:BLK,topS:BLS,pants:BLK,pantsS:BLS,shoe:'#17171c',sole:'#3b3b44',do:'up',arm:[[0,A.sk],[1,A.sk],[2,A.sk]],
    skirt:{len:43,w:20,c:'#34343e',cS:BLS,draw(d,top,hem){dots(d,30,-7,top+1,15,hem-top-1,['#8a8a99','#5a5a68','#c9ccd6'],8)}},ears:drop('#f2c13c'),
    body(t){const d=inside(t);d(-7,15,3,3,A.sk);d(4,15,3,3,A.sk);d(-1,15,2,3,A.sk);d(-6,24,12,1,'#f2c13c');d(-1,23,2,3,'#ffe08a')}},
  a_vegas:{name:'Vegas opening night',y:'2022',what:'First night of "Weekends with Adele": black velvet, open shoulders, satin belt, gold detail',top:BLK,topS:BLS,pants:BLK,pantsS:BLS,shoe:'#17171c',sole:'#3b3b44',do:'long',short:7,arm:[[0,A.sk],[1,A.sk]],
    skirt:{len:43,w:21,c:BLK,cS:BLS,draw(d,top,hem){d(-1,top,2,hem-top,'#5b5b69');d(-3,top+1,1,hem-top-1,'#43434f');d(2,top+2,1,hem-top-2,'#43434f')}},ears:drop('#f2c13c'),
    body(t){bare(t,3);const d=inside(t);d(-6,23,12,4,'#5b5b69');d(-6,24,12,1,'#7a7a8a');d(-1,23,3,3,'#f2c13c');d(0,24,1,1,'#fff0b8')}},
  a_burg:{name:'Burgundy velvet',y:'2023',what:'Grammys: burgundy velvet gown with big ruffles on the shoulders',top:'#84173a',topS:'#640f2a',pants:'#84173a',pantsS:'#640f2a',shoe:'#4d0b20',sole:'#350716',do:'long',arm:[[6,'#a92b52']],
    skirt:{len:43,w:18,c:'#84173a',cS:'#640f2a',draw(d,top,hem){d(-4,top+2,1,hem-top-3,'#b8395f');d(-1,top+5,1,hem-top-6,'#a92b52');d(2,top+1,1,hem-top-1,'#640f2a')}},ears:drop('#dfe9f2'),
    body(t){bare(t,3,4);const d=inside(t);d(-6,24,12,1,'#4d0b20');d(-4,19,1,4,'#a92b52')},
    over(t){[[-12,-1],[6,1]].forEach(([x,s])=>{t(x,14,6,5,'#84173a');t(s<0?x-1:x+4,12,3,4,'#84173a');const d=inside(t);d(x+1,15,4,1,'#b8395f');d(x+1,17,4,1,'#640f2a');d(s<0?x-1:x+6,12,1,3,'#b8395f')})}},
  a_munich:{name:'Munich navy gown',y:'2024',what:'Opening night in Munich: long navy gown with long sleeves and a soft sparkle',top:'#26304f',topS:'#1c243e',pants:'#26304f',pantsS:'#1c243e',shoe:'#12141f',sole:'#3b3b44',do:'long',hair:COPPER,
    skirt:{len:43,w:22,c:'#26304f',cS:'#1c243e',draw(d,top,hem){dots(d,14,-6,top+1,12,hem-top-1,['#5a6a9c','#8fa0d2'],9);d(3,top+4,1,hem-top-4,'#121829')}},ears:drop('#dfe9f2'),
    body(t){const d=inside(t);d(-6,15,12,1,A.sk);dots(d,10,-6,17,12,12,['#5a6a9c','#8fa0d2'],10);d(-6,24,12,1,'#1c243e')}}
};
for(const o of Object.values(ADELE)){const g=o.head,hat=o.hat;o.who='adele';if(hat)o.head=h=>{hat(h);if(g)g(h)}}

// ================= Playboi Carti =================
const C={sk:'#6f4532',skS:'#543222',lip:'#8b5247',eye:'#f1ece2',pu:'#150c08',bd:'#22140e',ice:'#e3ebf4'};
const BLACK=['#1d1614','#332824'],GOLDEN=['#d9ae63','#a87b3a'],CRIMSON=['#a81e33','#6f1220'],RUST=['#6a2f28','#45201c'];
PEOPLE.carti={name:'Playboi Carti',short:'CARTI',def:'c_blue',fit:{water:'c_blue',coffee:'c_plaid',reels:'c_fur',meal:'c_jersey'},
  hi:'NIGHT SHIFT. LET US GO',
  lines:['NEXT PAGE. GO.','NIGHT SHIFT MODE','TOO FOCUSED','PHONE OFF. BOOK ON.','NO SLEEPY PAGES','VAMPIRE STUDY HOURS','DIFFERENT LEVEL','RUN THAT CHAPTER BACK','STAY SHARP'],
  body:{sk:C.sk,skS:C.skS,lw:5,lx:[-6,1],fx:[-8,1],fw:7,slim:1},
  back(h,o){const[c,s]=o.hair||BLACK;if(o.do==='long'){h(-9,4,18,16,s)}else if(o.do!=='short')h(-8,4,16,9,s)},
  head(h,o,f){const d=inside(h),[c,s]=o.hair||BLACK,k=o.do||'mid';
    h(-6,0,12,4,c);h(-5,-1,10,1,c);h(-6,4,12,8,C.sk);h(-5,12,10,2,C.sk);d(5,6,1,6,C.skS);d(4,12,1,2,C.skS);
    d(-3,0,1,4,s);d(0,-1,1,4,s);d(3,0,1,4,s);
    if(k==='short'){h(-7,2,1,5,c);h(6,2,1,5,c);each([[-8,-1],[-5,-3],[-1,-3],[3,-3],[6,-1]],(x,y)=>h(x,y,2,4,c));each([[-5,-3],[3,-3]],(x,y)=>d(x,y,1,4,s));each([[-6,4,2],[-2,4,2],[2,4,1],[5,4,2]],(x,y,n)=>d(x,y,1,n,c))}
    else{const L=k==='long'?17:9;
      each([[-9,3,L],[-7,2,L+1],[6,2,L+1],[7,3,L]],(x,y,n)=>h(x,y,x===-9||x===7?2:1,n,c));h(-8,3+L,1,2,c);h(7,3+L,1,1,c);h(-7,4+L-1,1,2,c);
      each([[-8,4],[7,4]],(x,y)=>d(x,y,1,L-1,s));each([[-6,4,3,0],[-4,4,2,1],[-1,4,2,0],[2,4,3,1],[4,4,2,0]],(x,y,n,z)=>d(x,y,1,n,z?s:c))}
    if(f.face==='annoyed'){d(-5,5,2,1,C.pu);d(-3,6,1,1,C.pu);d(3,5,2,1,C.pu);d(2,6,1,1,C.pu);[-5,2].forEach(x=>{d(x,7,3,2,C.eye);d(x+1,7,1,2,C.pu)})}
    else{d(-5,6,3,1,C.bd);d(2,6,3,1,C.bd);if(f.face==='sleepy')[-5,2].forEach(x=>d(x,8,3,1,C.pu));else[-5,2].forEach(x=>{d(x,7,3,2,C.eye);d(x+1,7,1,2,C.pu);d(x,7,1,1,C.skS);d(x+2,7,1,1,C.skS)})}
    d(-1,8,2,2,C.skS);d(-2,10,4,1,C.bd);d(1,9,1,1,C.ice);
    if(f.mouth){d(-2,11,4,3,'#2c0c0a');d(-2,11,4,1,C.ice)}else d(-2,12,4,1,C.lip);
    d(-1,13,2,1,C.bd);if(o.ears)o.ears(d)}};
const ice=(t,low,pend)=>{const d=inside(t);each([[-4,15],[-3,16],[-3,17],[-2,18],[3,15],[2,16],[2,17],[1,18]],(x,y)=>{if(y<=low)d(x,y,1,1,C.ice)});if(pend){d(-1,low+1,2,3,C.ice);d(-1,low+2,1,1,'#a9c4e6')}};
const CARTI={
  c_patch:{name:'Patchwork anorak',y:'2016',what:'VFILES fashion show in New York: patchwork anorak, dark jeans, black and red sneakers',top:'#7b5b3c',topS:'#5f452c',cuff:'#33291f',pants:'#2b3348',pantsS:'#1f2536',shoe:'#c4272e',sole:'#f4f1ea',tall:1,do:'short',arm:[[1,'#2f3e63'],[2,'#2f3e63'],[4,'#c9a86e'],[5,'#c9a86e'],[7,'#7d2a2e'],[8,'#7d2a2e'],[10,'#41583f'],[11,'#41583f']],
    body(t){t(-6,13,12,3,'#4a3a2c');const d=inside(t);d(-2,14,4,2,'#ece4d2');[[-7,17,'#2f3e63'],[-3,17,'#c9a86e'],[1,17,'#7d2a2e'],[5,17,'#41583f'],[-7,21,'#7d2a2e'],[-3,21,'#41583f'],[1,21,'#2f3e63'],[5,21,'#c9a86e'],[-7,25,'#c9a86e'],[-3,25,'#2f3e63'],[1,25,'#7b5b3c'],[5,25,'#7d2a2e']].forEach(([x,y,c])=>{const w=x===5?2:4;d(x,y,w,4,c);d(x,y+1,w,1,'#00000033')});d(-7,29,14,1,'#33291f')}},
  c_blue:{name:'Blue heart sweater',y:'2017',what:'BET Hip Hop Awards: big blue sweater with a red heart, dark jeans, suede boots',top:'#4365d8',topS:'#3551b4',pants:'#434a5b',pantsS:'#333948',shoe:'#b98d5b',sole:'#7d5c37',tall:1,wide:1,do:'short',cuff:'#3551b4',
    body(t){const d=inside(t);d(-3,14,6,2,'#3551b4');d(-3,19,2,1,'#ea3340');d(1,19,2,1,'#ea3340');d(-3,20,6,2,'#ea3340');d(-2,22,4,1,'#ea3340');d(-1,23,2,1,'#ea3340');t(-7,28,14,2,'#f4eee2');ice(t,17)}},
  c_plaid:{name:'Black and yellow tartan coat',y:'2018',what:'Paris Fashion Week: long black and yellow tartan coat, red glasses',top:'#23242b',topS:'#1a1b21',pants:'#1f2026',pantsS:'#16171b',shoe:'#17171c',sole:'#3b3b44',do:'mid',arm:[[2,'#c9a83a'],[6,'#c9a83a'],[10,'#c9a83a']],
    skirt:{len:39,w:19,c:'#23242b',cS:'#1a1b21',draw(d,top,hem,half){[-6,-2,2,6].forEach(x=>d(x,top,1,hem-top,'#c9a83a'));for(let y=top+2;y<hem;y+=4)d(-half(y),y,2*half(y),1,'#c9a83a')}},
    body(t){const d=inside(t);t(-5,14,4,3,'#23242b');t(1,14,4,3,'#23242b');[-6,-2,2,6].forEach(x=>d(x,16,1,14,'#c9a83a'));[19,23,27].forEach(y=>d(-7,y,14,1,'#c9a83a'));[18,22,26].forEach(y=>d(0,y,1,1,'#e8e2d2'))},
    ears(d){[-6,1].forEach(x=>{d(x,6,5,1,'#1a1012');d(x,9,5,1,'#1a1012');d(x,7,5,2,'#d8364a');d(x,7,1,1,'#ff8a98')});d(-1,7,2,1,'#1a1012')}},
  c_poncho:{name:'Silver poncho',y:'2018',what:'Closing the Louis Vuitton show in Paris: shiny silver poncho, blue and grey trousers',top:'#c3c8cf',topS:'#a3a9b3',cuff:'#8e95a1',pants:'#73839f',pantsS:'#5a6984',shoe:'#5f6470',sole:'#f1f1ee',lw:6,do:'mid',wide:1,
    skirt:{len:37,w:22,c:'#c3c8cf',cS:'#a3a9b3',draw(d,top,hem){dots(d,24,-9,top,18,hem-top,['#f4f7fa','#8e95a1','#dfe4ea'],11)}},
    body(t){t(-6,12,12,4,'#ced3d9');const d=inside(t);d(-3,13,6,1,'#8e95a1');dots(d,30,-7,17,14,12,['#f4f7fa','#8e95a1','#dfe4ea'],12);d(2,18,4,4,'#e0653a');d(3,19,2,2,'#4a6fd0')}},
  c_drip:{name:'Grey denim jacket',y:'2019',what:'A listening party in Atlanta: grey denim jacket, painted white tee, black jeans, blond locs',top:'#6d727c',topS:'#595e68',pants:'#212229',pantsS:'#17181d',shoe:'#17171c',sole:'#3b3b44',tall:1,wide:1,do:'mid',hair:GOLDEN,
    body(t){const d=inside(t);d(-4,15,8,15,'#f6f4ee');each([[-3,19,3,2,'#5f94d6'],[0,21,3,2,'#ea6b3c'],[-2,24,4,2,'#5f94d6'],[-3,26,2,2,'#ea6b3c']],(x,y,w,h,c)=>d(x,y,w,h,c));d(-5,15,1,15,'#878c97');d(4,15,1,15,'#878c97');d(-7,19,2,1,'#4a4e57');d(5,19,2,1,'#4a4e57');ice(t,18,1)}},
  c_coach:{name:'Red baggy pants',y:'2019',what:'Coachella: white tee with a round print, bright red baggy pants, black boots',top:'#f4f2ec',topS:'#dad6ca',short:5,pants:'#cf2438',pantsS:'#a5182a',shoe:'#1c1c22',sole:'#3b3b44',tall:1,lw:6,do:'mid',hair:['#b98a55','#7d5630'],
    legs(g){const d=inside(g);[33,36,39].forEach((y,i)=>{d(-6+(i%2),y,4,1,'#a5182a');d(2-(i%2),y,4,1,'#a5182a')});d(-6,29,13,1,'#8b1222')},
    body(t){const d=inside(t);d(-3,14,6,1,'#dad6ca');d(-2,18,4,1,'#d83a40');d(-3,19,1,4,'#d83a40');d(2,19,1,4,'#d83a40');d(-2,23,4,1,'#d83a40');d(-2,19,4,4,'#4c9fa8');d(-1,20,2,2,'#d83a40')}},
  c_gov:{name:'Band tee and leather',y:'2019',what:'Governors Ball: white tee with a yellow round print, black leather pants with a white stripe',top:'#f6f4ee',topS:'#dcd8cc',short:4,pants:'#24242b',pantsS:'#3d3d48',shoe:'#17171c',sole:'#3b3b44',do:'mid',hair:RUST,
    legs(g){const d=inside(g);d(-6,31,1,12,'#f6f4ee');d(5,31,1,12,'#f6f4ee');d(-6,29,13,1,'#0f0f13');d(3,30,1,3,C.ice)},
    body(t){const d=inside(t);d(-4,17,8,1,'#f0b52e');d(-3,19,6,6,'#22222a');d(-2,20,4,4,'#f0b52e');d(-1,21,2,2,'#f3d3a8')}},
  c_wlr:{name:'All black, red locs',y:'2020',what:'Album party on Christmas Eve in Atlanta: black hoodie, black leather jacket, crimson red locs',top:'#25252c',topS:'#1b1b21',pants:'#202027',pantsS:'#16161b',shoe:'#17171c',sole:'#3b3b44',tall:1,do:'long',hair:CRIMSON,
    body(t){t(-6,13,12,3,'#34343d');const d=inside(t);d(-3,16,6,14,'#34343d');d(-4,16,1,14,'#6f7380');d(3,16,1,14,'#6f7380');d(-1,18,2,1,C.ice);d(-6,23,2,1,'#6f7380');d(4,21,2,1,'#6f7380')}},
  c_miami:{name:'Purple windbreaker',y:'2021',what:'Rolling Loud Miami: purple hooded windbreaker, shiny dark olive pants',top:'#5b3aa8',topS:'#472b88',cuff:'#33206a',pants:'#5a5a48',pantsS:'#434334',shoe:'#17171c',sole:'#3b3b44',tall:1,lw:6,puff:1,do:'mid',
    legs(g){const d=inside(g);each([[-5,32,2],[-4,36,2],[2,33,2],[3,37,2]],(x,y,w)=>d(x,y,w,1,'#a2a285'))},
    body(t){const d=inside(t);d(-1,16,1,13,'#33206a');each([[-7,18,4],[-6,22,3],[2,20,4],[3,25,3],[-5,26,3]],(x,y,w)=>d(x,y,w,1,'#7f5bd2'));d(-7,28,14,2,'#33206a')},
    head(h){h(-8,-1,16,3,'#5b3aa8');h(-9,1,3,13,'#5b3aa8');h(6,1,3,13,'#5b3aa8');const d=inside(h);d(-6,-1,8,1,'#7f5bd2');d(-7,2,1,11,'#33206a');d(6,2,1,11,'#33206a')}},
  c_vest:{name:'Black sleeveless jacket',y:'2022',what:'Wireless Festival in London: black sleeveless denim jacket over black, silver chain',top:'#2b2c34',topS:'#1f2027',sl:'#1b1b21',pants:'#212229',pantsS:'#17181d',shoe:'#17171c',sole:'#3b3b44',tall:1,big:1,do:'short',
    body(t){const d=inside(t);t(-10,16,4,3,'#2b2c34');t(6,16,4,3,'#2b2c34');t(-5,14,4,3,'#3a3c47');t(1,14,4,3,'#3a3c47');d(-1,17,1,13,'#14151a');[19,23,27].forEach(y=>d(1,y,1,1,'#aeb4bf'));d(-6,20,3,3,'#3a3c47');d(3,20,3,3,'#3a3c47');ice(t,16)}},
  c_fur:{name:'Green fur jacket',y:'2023',what:'"Different Day" video: acid green fur jacket, green cap, washed baggy jeans, huge black boots',top:'#8a9426',topS:'#6c741b',pants:'#6f7c8c',pantsS:'#586473',shoe:'#1c1c22',sole:'#3b3b44',tall:1,big:1,lw:6,do:'mid',arm:[[1,'#a9b43c'],[3,'#6c741b'],[5,'#a9b43c'],[7,'#6c741b'],[9,'#a9b43c'],[11,'#6c741b']],
    body(t){t(-5,13,4,3,'#8a9426');t(1,13,4,3,'#8a9426');const d=inside(t);d(-1,16,2,3,'#f1ede3');dots(d,34,-7,16,14,13,['#a9b43c','#6c741b','#c0ca55'],13);d(-1,19,1,11,'#4c5212');[20,23,26].forEach(y=>d(1,y,1,1,'#2b2e10'));ice(t,17)},
    legs(g){const d=inside(g);each([[-5,33,2],[2,34,2],[-4,38,2]],(x,y,w)=>d(x,y,w,1,'#93a0af'))},
    head(h){h(-6,-2,12,5,'#99a34a');h(-7,0,14,4,'#99a34a');const d=inside(h);d(-7,3,14,1,'#7b8436');each([[-4,-1],[0,0],[4,-1]],(x,y)=>d(x,y,1,3,'#7b8436'));h(7,2,3,2,'#99a34a')}},
  c_jersey:{name:'Backwards jersey',y:'2024',what:'His throwback phase: blue basketball jersey worn backwards over a white tee, red cap, leather pants',top:'#2f55b8',topS:'#25449a',sl:'#f6f4ee',short:6,pants:'#26262d',pantsS:'#3a3a45',shoe:'#c8995c',sole:'#8d6533',tall:1,big:1,lw:6,do:'long',
    body(t){const d=inside(t);d(-7,16,2,6,'#f6f4ee');d(5,16,2,6,'#f6f4ee');d(-5,15,1,8,'#d8343f');d(4,15,1,8,'#d8343f');d(-1,20,3,1,'#f6f4ee');d(1,21,1,1,'#f6f4ee');d(0,22,2,1,'#f6f4ee');d(1,23,1,1,'#f6f4ee');d(-1,24,3,1,'#f6f4ee');d(-7,28,14,1,'#d8343f');ice(t,18)},
    head(h){h(-7,-2,14,5,'#d42a35');h(-8,2,12,2,'#d42a35');const d=inside(h);d(-5,-2,6,1,'#ef6069');d(-8,3,12,1,'#a81d27');d(-1,-1,3,2,'#f6f4ee')}},
  c_bet:{name:'Colour camo jacket',y:'2025',what:'BET Awards: camo jacket in purple, orange and white, black tee, black cap, big belt buckle',top:'#f1efe8',topS:'#8455b8',sl:'#8455b8',cuff:'#f1efe8',pants:'#23242b',pantsS:'#17181d',shoe:'#17171c',sole:'#3b3b44',tall:1,big:1,lw:6,do:'long',arm:[[1,'#ea8a3c'],[3,'#f1efe8'],[5,'#4a6fd0'],[7,'#ea8a3c'],[9,'#f1efe8'],[11,'#4a6fd0']],
    body(t){t(-6,13,3,3,'#f1efe8');t(3,13,3,3,'#f1efe8');const d=inside(t);d(-3,15,6,15,'#1b1b21');dots(d,14,4,16,3,13,['#ea8a3c','#f1efe8','#4a6fd0'],14);dots(d,8,-7,16,2,13,['#8455b8','#ea8a3c','#4a6fd0'],15);ice(t,18,1)},
    legs(g){const d=inside(g);d(-6,29,13,1,'#0f0f13');d(-2,28,4,3,C.ice);d(-1,29,2,1,'#8d97a5')},
    head(h){h(-7,-2,14,4,'#22232a');h(-8,2,15,2,'#22232a');inside(h)(-7,-1,14,1,'#33343d')}},
  c_evil:{name:'Horned cap and jersey',y:'2025',what:'"EVIL J0RDAN" video: black cap with two points, black and red striped jersey, white pants',top:'#22232a',topS:'#191a20',sl:'#c9303c',pants:'#f3f1ea',pantsS:'#d5d1c4',shoe:'#22232a',sole:'#f3f1ea',tall:1,lw:6,do:'mid',arm:[[3,'#f3f1ea'],[4,'#22232a'],[8,'#f3f1ea'],[9,'#22232a']],
    body(t){const d=inside(t);d(-7,16,14,3,'#c9303c');d(-7,19,14,1,'#f3f1ea');d(-7,23,14,1,'#f3f1ea');d(-7,24,14,2,'#3a3c47');d(-7,26,14,1,'#f3f1ea');t(-5,13,10,3,'#c9303c');each([[-4,14],[-1,14],[2,14]],(x,y)=>d(x,y,1,1,'#f3f1ea'))},
    head(h){h(-7,-1,14,4,'#1f2026');h(-7,-3,3,3,'#1f2026');h(4,-3,3,3,'#1f2026');const d=inside(h);d(-6,-2,1,2,'#3a3c47');d(5,-2,1,2,'#3a3c47');d(-7,2,14,1,'#33343d')}}
};
for(const o of Object.values(CARTI))o.who='carti';
Object.assign(OUT,ADELE,CARTI);
if(typeof module!=='undefined')module.exports=S;
})(typeof module!=='undefined'?require('./sprite.js'):{OUT,PEOPLE,P,inside,fitOf});
