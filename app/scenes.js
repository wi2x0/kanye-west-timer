// What he does: animated scenes and extra dance moves. Shared by widget and panel (needs sprite.js first).
// Each scene is do(t) -> { back, pose, front }: t = frame counter (about 7 a second), back/front = rects drawn behind
// and in front of him, pose = the frame for parts(). Coordinates are his own: he stands at x 4-24, y 2-35, the floor
// is y 36, and a scene can use x -21 to 48. when: 'study', 'break' or 'dance'. say = lines he may drop meanwhile.
const SCW=72,SOX=22;
const q=(...r)=>r; // one rect: x,y,w,h,color,noOutline
const pickC=(i,a)=>a[((i%a.length)+a.length)%a.length];
const rnd=(a,b)=>{const v=Math.sin(a*12.9898+b*78.233)*43758.5453;return v-Math.floor(v)}; // steady "random" per frame
const LED=['#ff4fa3','#3aa0ff','#ffd84a','#3fbf6a','#ff8a3d','#b58cff'];
const steam=(x,y,t)=>[q(x+(t%8<4?0:1),y-2-(t%4>1?1:0),1,2,'#ffffffaa',1),q(x+2-(t%8<4?0:1),y-3,1,2,'#ffffff77',1)];
const table=(x,w,c,d)=>[q(x,23,w,3,c),q(x,25,w,1,d,1),q(x+2,26,w-4,7,d),q(x+2,33,3,3,d),q(x+w-5,33,3,3,d)];
const couch=(c,d)=>[q(1,14,26,18,c),q(3,16,22,1,d,1),q(13,17,1,14,d,1),q(1,29,26,5,d),q(-3,21,5,14,c),q(26,21,5,14,c),q(-3,34,5,1,d,1),q(26,34,5,1,d,1)];
const tvset=(shows)=>[q(-21,28,17,3,'#8f5a2c'),q(-19,31,2,5,'#6b4120'),q(-8,31,2,5,'#6b4120'),q(-21,13,17,13,'#15181d'),q(-14,26,3,2,'#15181d'),...shows];
const note=(x,y,c)=>[q(x,y,1,4,c),q(x+1,y,2,1,c),q(x-1,y+3,2,2,c)];

const SCENES={
  desk:{name:'Studying at his desk',when:'study',say:['THIS PAGE IS MINE','WRITE IT DOWN','ALMOST GOT IT'],do(t){
    const c=t%98,think=c>63,idea=c>80,ink=Math.min(6,Math.floor(c/10));
    return{back:[],pose:{bob:0,arm:'desk',ra:think?'chin':'desk',rh:c%4<2?0:1,mouth:idea?1:0,legs:0},front:[
      ...table(-16,58,'#b5793f','#8a5628'),
      q(-13,20,12,3,'#d9413a'),q(-12,17,10,3,'#3aa0ff'),q(-13,14,10,3,'#3fbf6a'),q(-13,21,1,1,'#fff',1),q(-12,18,1,1,'#fff',1),q(-13,15,1,1,'#fff',1),
      q(35,21,7,2,'#39404d'),q(38,11,1,10,'#39404d'),q(32,8,9,4,'#ffcf3a'),q(33,12,7,1,'#fff6c8',1),q(31,13,11,8,'#ffe98a40',1),
      q(6,22,8,2,'#fbf6e6'),q(14,22,8,2,'#efe6cc'),...(ink?[q(7,22,ink,1,'#4a5a8a',1)]:[]),
      ...(think?[]:[q(16+(c%4<2?0:1),17,1,4,'#ffcf3a')]),
      ...(idea?[q(25,1,4,4,'#ffe14a'),q(26,5,2,1,'#c9ccd0')]:think&&c%8<5?[q(25,3,1,1,'#fff'),q(27,3,1,1,'#fff'),q(29,3,1,1,'#fff')]:[])]}}},
  office:{name:'Working in his office',when:'study',say:['BIG MEETING ENERGY','SEND IT','BOSS MODE'],do(t){
    const cl=Math.floor(t/7)%22,bars=[3,5,4,7,6].map((h,i)=>Math.max(1,Math.round(h*(.6+.4*rnd(Math.floor(t/9),i)))));
    return{back:[q(-20,2,20,17,'#8fd0ff'),q(-20,10,4,9,'#5b6f8f',1),q(-15,7,4,12,'#46597a',1),q(-10,11,5,8,'#5b6f8f',1),q(-4,8,4,11,'#46597a',1),q(-14,9,1,1,'#ffe98a',1),q(-12,12,1,1,'#ffe98a',1),q(-3,10,1,1,'#ffe98a',1),q(-8,13,1,1,'#ffe98a',1),
        q(Math.max(-20,-23+cl),4,Math.min(5,cl+2,24-cl-1),2,'#fff',1),q(-10,2,1,17,'#e8e2d0',1),q(4,9,20,18,'#2b2f3a')],
      pose:{bob:0,arm:'desk',ra:'desk',lh:t%2,rh:(t+1)%2,mouth:t%60>50?t%2:0,legs:0},front:[
      ...table(-16,62,'#5b4636','#403024'),
      q(7,22,14,1,'#e6e9ec'),...[8,11,14,17].map(x=>q(x+(t%2),22,1,1,'#8b929b',1)),
      q(28,8,17,12,'#22262e'),q(29,9,15,10,'#12324a',1),...bars.map((h,i)=>q(31+i*2.5|0,18-h,2,h,LED[i],1)),q(30,10,6,1,'#cdeffc',1),q(35,20,3,3,'#22262e'),
      q(-6,19,4,4,'#f4f1ea'),q(-7,20,1,2,'#f4f1ea',1),...steam(-6,19,t),q(-14,21,6,2,'#fbf8ef'),q(-14,22,6,1,'#c9c2ae',1)]}}},
  board:{name:'Solving on the board',when:'study',say:['X EQUALS FOCUS','PROOF COMPLETE','CHECK THE MATH'],do(t){
    const n=Math.floor(t/5)%20,k=[[29,5,3,1,'#2f4f9e'],[30,4,1,3,'#2f4f9e'],[34,5,3,1,'#2f4f9e'],[39,4,4,1,'#d9413a'],[39,6,4,1,'#d9413a'],[29,10,1,3,'#2f4f9e'],[31,9,1,1,'#2f4f9e'],[32,10,1,3,'#2f4f9e'],[35,11,3,1,'#2f4f9e'],[40,9,3,4,'#3fbf6a'],[29,16,1,3,'#8a4fd0'],[30,15,6,1,'#8a4fd0'],[31,17,4,1,'#8a4fd0'],[38,16,2,1,'#d9413a'],[41,15,4,4,'#ffb020']];
    return{back:[q(30,21,2,15,'#8f5a2c'),q(43,21,2,15,'#8f5a2c'),q(28,1,20,20,'#fbfbf8'),q(28,20,20,1,'#c9ccd0',1),...k.slice(0,n).map(r=>q(...r,1))],
      pose:{bob:n<15?t%4<2?0:1:0,arm:n<15?'hip':'up',ra:n<15?'out':'up',mouth:n>=15?1:0,legs:0},front:n<15?[q(28,14+(t%4<2?0:1),2,1,'#d9413a')]:[]}}},
  record:{name:'Recording music',when:'study',say:['ONE MORE TAKE','RUN IT BACK','THAT IS THE ONE'],do(t){
    return{back:[...[0,1,2].flatMap(i=>[0,1,2].map(j=>q(-20+i*5,2+j*5,4,4,(i+j)%2?'#4a357a':'#36275c'))),q(33,2,12,6,'#22262e'),q(34,3,10,4,t%10<6?'#ff3b30':'#5a1512',1),q(36,4,2,2,t%10<6?'#ffd0cc':'#7a2a26',1)],
      pose:{bob:t%4<2?0:1,arm:pickC(Math.floor(t/7),['hip','diag','hip','out']),ra:'ear',phones:1,mouth:t%3<2?1:0,legs:0},front:[
      q(-13,34,9,2,'#22262e'),q(-9,8,1,26,'#5d6670'),q(-9,7,8,1,'#5d6670'),q(-2,6,5,8,'#c9ccd0'),q(-2,8,5,1,'#8b929b',1),q(-2,10,5,1,'#8b929b',1),q(-2,12,5,2,'#e3a92b',1),
      ...[0,1,2,3,4].map(i=>{const h=3+Math.floor(rnd(t,i)*14);return q(32+i*3,35-h,2,h,LED[i])})]}}},
  produce:{name:'Producing a beat',when:'study',say:['TURN THE DRUMS UP','WAIT FOR THE DROP','THAT BASS THOUGH'],do(t){
    const p=t%4<2?1:0,sp=x=>[q(x,9,12,27,'#2b2f3a'),q(x+3-p,12-p,6+2*p,6+2*p,'#51586a',1),q(x+5,14,2,2,'#15181d',1),q(x+2-p,22-p,8+2*p,8+2*p,'#51586a',1),q(x+4,24,4,4,'#15181d',1)];
    return{back:[...sp(-21),...sp(37)],pose:{bob:p,arm:'desk',ra:'desk',lh:t%3?0:1,rh:t%2,phones:1,mouth:0,legs:0},front:[
      q(-4,27,3,9,'#40464f'),q(29,27,3,9,'#40464f'),q(-6,22,40,6,'#39404d'),
      ...Array.from({length:24},(_,i)=>q(-4+(i%12)*3,23+(i/12|0)*2,2,1,rnd(Math.floor(t/2),i)>.55?LED[i%6]:'#565e6d',1)),
      q(25,13,11,8,'#c9ccd0'),q(26,14,9,6,'#1b1330',1),...[0,1,2,3,4,5,6,7,8].map(i=>{const h=1+Math.floor(rnd(t,i+40)*5);return q(26+i,17-(h>>1),1,h,'#ff4fa3',1)})]}}},
  piano:{name:'Playing the keys',when:'study',say:['FEEL THIS ONE','SOFT ON THE KEYS'],do(t){
    const a=Math.floor(rnd(t>>1,1)*5),b=Math.floor(rnd(t>>1,2)*5),n=(s,x,c)=>{const y=17-((t+s)%18);return y<0?[]:note(x+((t+s)%6<3?0:1),y,c)};
    return{back:[],pose:{bob:t%8<4?0:1,arm:'desk',ra:'desk',lh:t%4<2?0:1,rh:t%2,mouth:t%20>12?1:0,legs:0},front:[
      q(-4,27,3,9,'#22262e'),q(30,27,3,9,'#22262e'),q(-9,22,46,6,'#1b1b1f'),q(-8,23,44,4,'#f7f7f4',1),...Array.from({length:14},(_,i)=>q(-5+i*3,23,1,4,'#c4c7cb',1)),...Array.from({length:14},(_,i)=>i%7===2||i%7===6?null:q(-6+i*3,23,2,2,'#1b1b1f',1)).filter(Boolean),
      q(-1+a*3,25,2,2,'#ffd84a',1),q(16+b*3,25,2,2,'#3aa0ff',1),...n(0,30,'#ff4fa3'),...n(7,38,'#3aa0ff'),...n(12,-10,'#ffd84a'),...n(3,-17,'#3fbf6a')]}}},
  dj:{name:'DJ set',when:'study',say:['HANDS UP','THIS ONE IS FOR THE LIBRARY'],do(t){
    const s=t%6,up=t%28>17;
    return{back:[0,1,2,3].flatMap(i=>{const x=[-19,-9,31,41][i],c=LED[(i+(t>>2))%6];return[q(x,0,5,3,'#2b2f3a'),q(x+1,3,3,16,c+'55',1),q(x,9,5,10,c+'33',1)]}),
      pose:{bob:t%4<2?0:1,arm:up?'up':'desk',ra:'desk',lh:0,rh:t%2,phones:1,mouth:up?1:0,legs:0},front:[
      q(-14,23,56,3,'#3b2a66'),q(-13,26,54,10,'#2a1b4d'),...Array.from({length:9},(_,i)=>q(-11+i*6,30,3,2,LED[(i+(t>>1))%6],1)),
      q(-12,20,14,3,'#15151a'),q(-7,21,4,1,'#ff4fa3',1),q(-11+s*2,20,1,1,'#fff',1),q(26,20,14,3,'#15151a'),q(31,21,4,1,'#3aa0ff',1),q(27+s*2,20,1,1,'#fff',1),
      q(8,22,12,2,'#565e6d'),q(9+(t%5),22,1,1,'#ffd84a',1),q(18-(t%4),22,1,1,'#3fbf6a',1)]}}},
  design:{name:'Designing clothes',when:'study',say:['MORE COLOUR','CUT IT WIDER'],do(t){
    const c=['#ff8a3d','#3aa0ff','#8a4fd0','#3fbf6a'],i=Math.floor(t/35),a=pickC(i,c),b=pickC(i+1,c),n=t%35;
    return{back:[q(-20,24,18,3,'#b5793f'),q(-19,27,2,9,'#8a5628'),q(-5,27,2,9,'#8a5628'),q(-19,14,4,10,'#d9413a'),q(-14,17,4,7,'#ffd84a'),q(-9,15,4,9,'#3aa0ff'),q(-18,14,2,1,'#fff',1),q(-13,17,2,1,'#fff',1),q(-8,15,2,1,'#fff',1),
        q(39,24,2,10,'#8f5a2c'),q(35,34,10,2,'#8f5a2c'),q(38,6,4,4,'#e0b98c'),q(33,10,14,5,a),q(35,15,10,3,a),q(34,18,12,6,a),q(35,14,10,5,a,1),...(n>8?[q(35,14,10,2,b,1)]:[]),...(n>15?[q(34,20,12,2,b,1)]:[]),...(n>22?[q(39,10,2,14,'#f7f7f4',1)]:[]),...(n>28?[q(30,5,1,3,'#ffd84a'),q(29,6,3,1,'#ffd84a')]:[])],
      pose:{bob:n>28?1:0,arm:n>28?'up':'hip',ra:'out',mouth:n>28?1:0,legs:n%8<4?0:2},front:[q(30,15+(n%4<2?0:1),2,1,'#e6e9ec')]}}},

  eat:{name:'Eating',when:'break',fav:['meal'],say:['EXTRA SAUCE','SO GOOD','DO NOT TALK TO ME'],do(t){
    const c=t%26,left=[10,7,4][Math.floor(t/26)%3],bite=c>7&&c<13,burger=(x,y,w)=>[q(x,y,w,2,'#e09a45'),q(x,y+2,w,1,'#5fae3a',1),q(x,y+3,w,1,'#6b3517',1),q(x,y+4,w,1,'#e09a45'),q(x+1,y,1,1,'#f6e3b5',1)];
    return{back:[],pose:{bob:0,arm:'desk',ra:bite?'chin':'desk',mouth:bite?1:c>=13&&c%4<2?1:0,legs:0},front:[
      q(12,27,5,9,'#8a5628'),q(-9,24,46,3,'#f7f7f4'),...Array.from({length:12},(_,i)=>q(-9+i*4,24+(i%2),2,1,'#d9413a',1)),q(-9,26,46,1,'#d9413a',1),
      q(5,22,15,2,'#cfe6ff'),...(bite?burger(14-left/2|0,9,left):burger(13-left/2|0,17,left)),
      q(24,18,7,6,'#d9413a'),...[0,1,2,3].map(i=>q(24+i*2,14+(i%2),1,4,'#ffd84a')),q(25,20,5,1,'#fff',1),
      q(-5,16,5,8,'#3aa0ff'),q(-5,18,5,2,'#fff',1),q(-3,12,1,4,'#ff4fa3')]}}},
  cook:{name:'Cooking',when:'break',fav:['meal'],say:['CHEF MODE','WATCH THE FLIP'],do(t){
    const c=t%24,p=c>9&&c<20?(c-9)/11:0,y=19-Math.round(56*p*(1-p)),fl=t%2;
    return{back:[],pose:{bob:c>8&&c<12?0:1,arm:'half',ra:'half',hat:1,mouth:p?1:0,legs:0},front:[
      q(-15,25,62,2,'#6b7480'),q(-14,27,60,9,'#e6e9ec'),q(-9,29,18,6,'#39404d'),q(-7,30,14,3,'#ff8a3d',1),...[14,20,26,32].map(x=>q(x,29,3,2,'#6b7480',1)),
      q(-13,17,13,7,'#d9413a'),q(-14,17,15,1,'#a82c26',1),q(-13,18,13,1,'#ff9a8f',1),...steam(-9,15,t),q(-3+(t%4<2?0:-2),11,1,8,'#b5793f'),
      q(31,24-fl,2,1+fl,'#ff8a3d',1),q(35,23+fl,2,2-fl,'#ffd84a',1),q(39,24-fl,2,1+fl,'#ff8a3d',1),q(29,20,3,1,'#22262e'),q(32,20,12,3,'#22262e'),
      q(34,p?y:19,8,p&&c%4<2?2:1,'#f2c078'),q(37,p?y:19,2,1,'#fff3d6',1)]}}},
  tv:{name:'Watching TV',when:'break',fav:['reels'],say:['ONE MORE EPISODE','NO SPOILERS','PASS THE REMOTE'],do(t){
    const ch=Math.floor(t/42)%4,k=t%42,c=t%16;
    const show=[[q(-20,14,15,11,'#3fa04a',1),q(-13,14,1,11,'#dff5df',1),q(-19+(k%14),18+(k%6<3?0:2),2,2,'#fff',1),q(-17+(k%12),20,1,3,'#d9413a',1),q(-9-(k%7),16,1,3,'#2f4f9e',1)],
      [q(-20,14,15,11,'#ff9f5a',1),q(-20,21,15,4,'#2f6f9e',1),q(-14,15+(k/9|0),4,4,'#ffe14a',1),q(-19+(k/4|0),20,3,1,'#fff',1)],
      [q(-20,14,15,11,'#1d2a55',1),q(-15,16,5,5,'#e0b98c',1),q(-16,21,7,2,'#d9413a',1),q(-20,23,15,2,'#fff',1),q(-19+(k%10),23,4,1,'#d9413a',1)],
      [q(-20,14,15,11,'#120a24',1),...[0,1,2,3,4,5].map(i=>q(-19+Math.floor(rnd(i,3)*13),15+Math.floor(rnd(i,5)*9),1,1,'#fff',1)),q(-19+(k/3|0),18,3,2,'#c9ccd0',1),q(-20+(k/3|0),18+(k%2),1,1,'#ff8a3d',1)]][ch];
    return{back:[...tvset(show),q(-22,12,20,15,pickC(ch,['#7fe08a22','#ffb06a22','#6a8aff22','#b58cff22']),1),...couch('#8a4fd0','#6a37a8'),q(39,8,1,26,'#5d6670'),q(35,34,9,2,'#5d6670'),q(35,4,9,6,'#ffcf3a')],
      pose:{sit:1,bob:6,arm:'desk',ra:c<5?'chin':'desk',mouth:c<5?1:c<11?c%2:0},front:[q(9,23,9,7,'#f7f7f4'),q(10,23,2,7,'#d9413a',1),q(14,23,2,7,'#d9413a',1),q(9,21,3,2,'#ffe9a8'),q(13,20,3,3,'#ffe9a8'),q(16,21,2,2,'#ffe9a8')]}}},
  news:{name:'Reading the news',when:'break',fav:['coffee'],say:['INTERESTING...','PAGE TWO THOUGH','WAIT, WHAT?'],do(t){
    const c=t%56,flip=c>51,w=flip?[10,6,3,6][c-52]:10,pg=Math.floor(t/56)%3;
    return{back:[...couch('#b8723f','#8f5528'),q(34,24,13,2,'#8a5628'),q(39,26,3,10,'#8a5628'),q(37,19,6,5,'#f4f1ea'),q(43,20,1,2,'#f4f1ea'),...steam(38,19,t)],
      pose:{sit:1,bob:6,arm:'hold',ra:'hold',mouth:c>20&&c<26?1:0},front:[
      q(4,20,10,13,'#f4eedd'),q(14,20,w,13,'#e9e1cb'),q(5,21,8,2,'#2b2f3a',1),q(5,24,4,4,LED[pg],1),...[24,26].map(y=>q(10,y,3,1,'#9a927c',1)),...[29,31].map(y=>q(5,y,8,1,'#9a927c',1)),
      ...(flip?[]:[...[22,24,26].map(y=>q(15,y,7,1,'#9a927c',1)),q(15,28,7,4,LED[pg+3],1)]),q(2,25,3,2,P.sk),q(13+w-1,25,3,2,P.sk)]}}},
  game:{name:'Playing video games',when:'break',fav:['reels'],say:['ONE MORE LEVEL','LAG. THAT WAS LAG.','NEW HIGH SCORE'],do(t){
    const k=t%16,j=k>4&&k<12?[1,3,4,4,4,3,1][k-5]:0,ox=-6-k,win=t%80>70;
    return{back:[...tvset([q(-20,14,15,11,win?'#ffd84a':'#5ab8ff',1),...(win?[q(-15,16,5,4,'#ff8a3d',1),q(-13,20,1,2,'#ff8a3d',1),q(-15,22,5,1,'#ff8a3d',1)]:[q(-20,23,15,2,'#5fae3a',1),q(-18+(t>>3)%10,15,3,1,'#fff',1),q(-17,21-j,2,2,'#d9413a',1),...(ox>-20?[q(ox,21,2,2,'#2f6f3a',1)]:[])])]),...couch('#2f7f86','#215c61')],
      pose:{sit:1,bob:win?5:6,dx:win?0:[0,0,1,1,0,0,-1,-1][t%8],arm:win?'up':'desk',ra:win?'up':'desk',lh:t%2,rh:(t+1)%2,mouth:win||t%9<3?1:0},front:win?[]:[q(9,27,10,3,'#f0f2f4'),q(8,28,2,3,'#f0f2f4'),q(18,28,2,3,'#f0f2f4'),q(10,28,2,1,'#22262e',1),q(16,28,1,1,'#d9413a',1),q(17,29,1,1,'#3aa0ff',1)]}}},
  hoop:{name:'Shooting hoops',when:'break',fav:['water'],say:['NOTHING BUT NET','FROM WAY OUT','BUCKETS'],do(t){
    const c=t%44,ball=(x,y)=>[q(Math.round(x),Math.round(y),4,4,'#e8792b'),q(Math.round(x)+1,Math.round(y),1,4,'#8f4315',1)];
    let b,pose;
    if(c<21){const h=Math.abs(Math.sin(c*Math.PI/7));b=ball(26,32-11*h);pose={bob:1,arm:'hip',ra:'half',rh:h>.6?0:1,legs:c%14<7?1:2,mouth:0}}
    else if(c<25){b=ball(20,c<23?6:2);pose={bob:c<23?2:0,arm:'down',ra:'up',legs:0,mouth:0}}
    else if(c<35){const p=(c-25)/9;b=ball(22+13*p,3+5*p-13*p*(1-p));pose={bob:0,arm:'down',ra:'up',legs:c<29?3:0,mouth:0}}
    else{b=ball(35,Math.min(32,9+(c-35)*4));pose={bob:c%2,arm:'up',ra:'up',legs:0,mouth:1}}
    return{back:[q(45,3,2,33,'#5d6670'),q(42,1,2,13,'#f7f7f4')],pose,front:[...b,q(33,11,9,1,'#ff5a1f'),...[34,36,38,40].map(x=>q(x,12,1,c>35&&c<39?6:4,'#ffffffcc',1)),q(34,14,7,1,'#ffffff99',1)]}}},
  gym:{name:'Lifting weights',when:'break',fav:['water'],say:['LIGHT WEIGHT','TWO MORE'],do(t){
    const c=t%22,up=c>9&&c<20,mid=c===9||c>=20,y=up?4:mid?11:18;
    return{back:[],pose:{bob:up?0:mid?1:2,arm:up?'up':'hold',ra:up?'up':'hold',mouth:up||mid?1:0,face:up?'annoyed':'',legs:0},front:[
      q(-10,y+2,48,1,'#c9ccd0'),q(-13,Math.max(0,y-3),3,11,'#d9413a'),q(-16,Math.max(0,y-1),3,7,'#3aa0ff'),q(38,Math.max(0,y-3),3,11,'#d9413a'),q(41,Math.max(0,y-1),3,7,'#3aa0ff'),
      q(4,y+1,3,2,P.sk),q(21,y+1,3,2,P.sk),...(up&&t%4<2?[q(25,8,1,2,'#8fd0ff'),q(2,9,1,2,'#8fd0ff')]:[])]}}},
  nap:{name:'Taking a nap',when:'break',fav:[],say:['ZZZ','FIVE MINUTES...'],do(t){
    const b=t%28<14?0:1,z=(s,x)=>{const k=(t+s)%36,y=14-(k>>1);return y<0||k>30?[]:[q(x+(k>>3),y,4,1,'#cfe6ff'),q(x+2+(k>>3),y+1,1,1,'#cfe6ff'),q(x+1+(k>>3),y+2,1,1,'#cfe6ff'),q(x+(k>>3),y+3,4,1,'#cfe6ff')]};
    return{back:[q(-20,2,15,15,'#1d2a55'),q(-13,4,3,1,'#ffe98a',1),q(-14,5,2,1,'#ffe98a',1),q(-15,6,2,4,'#ffe98a',1),q(-14,10,2,1,'#ffe98a',1),q(-13,11,3,1,'#ffe98a',1),q(-18,4,1,1,'#fff',1),q(-18,13,1,1,'#fff',1),q(-8,7,1,1,'#fff',1),q(-9,14,1,1,'#fff',1),...couch('#46597a','#33435f')],
      pose:{sit:1,bob:6+b,arm:'desk',ra:'desk',mouth:b,face:'sleepy'},front:[q(2,22+b,24,12-b,'#ff8a3d'),q(2,22+b,24,2,'#f7f7f4',1),...[4,10,16,22].map(x=>q(x,27,2,2,'#ffd84a',1)),...[7,13,19].map(x=>q(x,31,2,2,'#ffd84a',1)),...z(0,25),...z(18,25)]}}},

  dance:{name:'Phase dance',when:'dance',do(t){return{pose:frameOf(DANCES.water,t)}}}, // the widget swaps in the dance of the current phase
  robot:{name:'The robot',when:'dance',do(t){return{pose:frameOf(DANCES.robot,t)}}},
  jump:{name:'Jumping',when:'dance',do(t){return{pose:frameOf(DANCES.jump,t)}}},
  clap:{name:'Clap and step',when:'dance',do(t){return{pose:frameOf(DANCES.clap,t)}}},
  wave:{name:'Arm wave',when:'dance',do(t){return{pose:frameOf(DANCES.wave,t)}}},
  slide:{name:'The slide',when:'dance',do(t){const s=Math.sin(t/7);return{pose:{bob:t%4<2?0:1,dx:Math.round(13*s),arm:Math.cos(t/7)>0?'hip':'out',ra:Math.cos(t/7)>0?'out':'hip',legs:t%4<2?1:2,mouth:t%6<3?1:0}}}}
};
const frameOf=(d,t)=>d.f[Math.floor(t/d.t)%d.f.length];
// draws a scene on a canvas SCW x GH cells big; over = extra pose fields (mood)
function drawScene(cv,s,o,sc,over){
  const c=cv.getContext('2d',{willReadFrequently:true});c.clearRect(0,0,cv.width,cv.height);
  if(s.back)paint(c,s.back,sc,SOX);
  paint(c,parts(Object.assign({},s.pose,over),o),sc,SOX);
  if(s.front)paint(c,s.front,sc,SOX);
}
if(typeof module!=='undefined')module.exports={SCENES};
