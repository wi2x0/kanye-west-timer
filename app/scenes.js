// What he does: small animated scenes and dance moves. Shared by widget and panel (needs sprite.js first).
// Each scene is do(t) -> { back, pose, front }: t counts 10 a second, back/front = rects drawn behind and in front of
// him, pose = see parts() in sprite.js. Coordinates are his own: x 0 = his middle, y 0 = top of his hair, y 46 = floor.
// Keep it small and clean: at most two things around him, x between -30 and 29, y between -4 and 46.
// when: 'study' (only while studying), 'break' (his free time: on breaks and while studying) or 'dance'.
// fav = break kinds it suits, say = lines he may drop meanwhile.
const SCW=64,SOX=32; // canvas of a scene, in cells (GH high)
const q=(...r)=>r; // one rect: x,y,w,h,color,noOutline
const wv=(t,p)=>Math.sin(t/p*2*Math.PI); // smooth swing, p = ticks for one round
const pickC=(i,a)=>a[((i%a.length)+a.length)%a.length];
const rnd=(a,b)=>{const v=Math.sin(a*12.9898+b*78.233)*43758.5453;return v-Math.floor(v)}; // steady "random" per frame
const LED=['#ff4fa3','#3aa0ff','#ffd84a','#3fbf6a','#ff8a3d','#b58cff'];
const steam=(x,y,t)=>[q(x+(t%16<8?0:1),y-3-(t%8>3?1:0),1,2,'#ffffffcc',1),q(x+2-(t%16<8?0:1),y-4,1,2,'#ffffff88',1)];
const desk=(x,w,c,d)=>[q(x+2,34,3,12,d),q(x+w-5,34,3,12,d),q(x,31,w,3,c),q(x,33,w,1,d,1)];
const stool=()=>[q(-7,39,14,3,'#6b4a3a'),q(-1,42,2,4,'#4b3328')];
const chair=(c,d,x)=>[q(x-11,17,21,20,c),q(x-9,16,17,1,c),q(x-11,36,21,8,d),q(x-15,28,5,16,c),q(x+9,28,5,16,c),q(x-15,43,5,1,d,1),q(x+9,43,5,1,d,1)];
const tv=(x,shows)=>[q(x+1,38,14,3,'#a8693a'),q(x+2,41,2,5,'#7a4a28'),q(x+12,41,2,5,'#7a4a28'),q(x,25,16,12,'#22252e'),...shows.map(([a,b,w,h,c])=>q(x+1+a,26+b,w,h,c,1))]; // screen 14 x 10
const note=(x,y,c)=>[q(x,y,1,4,c),q(x+1,y,2,1,c),q(x-1,y+3,2,2,c)];
const rise=(t,s,x,y,c,far)=>{const k=(t+s)%36;return k>far?[]:note(x+(k%12<6?0:1),y-(k>>1),c)};
const cup=(x,y,t)=>[q(x,y,5,5,'#fbf8ef'),q(x+5,y+1,1,2,'#fbf8ef'),...steam(x+1,y,t)];

const SCENES={
  desk:{name:'Studying at his desk',when:'study',say:['THIS PAGE IS MINE','WRITE IT DOWN','ALMOST GOT IT'],do(t){
    const c=t%150,think=c>95,idea=c>120,x=2+Math.round(1.5*(1+wv(t,7)));
    return{back:stool(),pose:{sit:1,nod:think?0:1,lh:[-9,27],rh:think?[1,20]:[x+1,27],mouth:idea?1:0},front:[
      ...desk(-22,43,'#c98b4c','#9a6533'),
      q(-20,28,10,3,'#e5483f'),q(-19,25,9,3,'#3aa0ff'),q(-20,22,10,3,'#3fbf6a'),q(-20,29,1,1,'#fff',1),q(-19,26,1,1,'#fff',1),q(-20,23,1,1,'#fff',1),
      q(13,29,6,2,'#3d4350'),q(15,21,2,8,'#3d4350'),q(11,17,9,4,'#ffcf3a'),q(12,21,7,1,'#fff3bd',1),
      q(-6,30,12,1,'#fffaf0'),...(think?[]:[q(x+3,22,1,5,'#ffcf3a'),q(x+3,22,1,1,'#ff8f8f',1)]),
      ...(idea?[q(10,2,4,4,'#ffe14a'),q(11,6,2,1,'#c9ccd0')]:think&&c%10<6?[q(10,5,1,1,'#fff'),q(12,4,1,1,'#fff'),q(14,3,1,1,'#fff')]:[])]}}},
  office:{name:'Working in his office',when:'study',say:['BIG MEETING ENERGY','SEND IT','BOSS MODE'],do(t){
    const c=t%160,call=c>105;
    return{back:stool(),pose:{sit:1,dx:4,nod:call?0:1,lh:call?[-6,27]:[-7,26+(t%4<2?0:1)],rh:call?[8,13]:[-1,26+(t%4<2?1:0)],mouth:call&&t%6<3?1:0},front:[
      ...desk(-22,43,'#6d5548','#4c3a31'),
      q(-19,20,2,10,'#c9cdd6'),q(-17,21,1,8,t%30<15?'#7fd0ff':'#9fe0ff',1),q(-18,30,14,1,'#c9cdd6'),
      ...cup(14,26,t),...(call?[q(11,10,2,6,'#22252e')]:[])]}}},
  board:{name:'Solving on the board',when:'study',say:['X EQUALS FOCUS','PROOF COMPLETE','CHECK THE MATH'],do(t){
    const n=Math.floor(t/9)%18,B='#2f4f9e',R='#e5483f',k=[[7,9,3,1,B],[8,8,1,3,B],[12,9,3,1,B],[17,8,4,1,R],[17,10,4,1,R],[23,8,3,3,'#3fbf6a'],[7,14,5,1,B],[7,16,3,1,B],[14,14,1,3,'#8a4fd0'],[16,14,4,1,'#8a4fd0'],[22,14,4,1,R],[7,20,8,1,'#8a4fd0'],[18,19,3,3,'#ffb020'],[23,20,3,1,B]],done=n>14;
    return{back:[q(8,26,2,20,'#a8693a'),q(23,26,2,20,'#a8693a'),q(4,5,25,20,'#ffffff'),q(4,24,25,1,'#cfd3d9',1),...k.slice(0,n).map(r=>q(...r,1))],
      pose:{dx:-13,hx:done?0:1,lh:done?[-25,5]:[-25,30],rh:done?[-5,5]:[-1+Math.round(wv(t,8)),12+(n%5)],mouth:done?1:0,bob:done&&t%6<3?1:0},front:done?[]:[q(3+Math.round(wv(t,8)),12+(n%5),2,1,R)]}}},
  record:{name:'Recording music',when:'study',say:['ONE MORE TAKE','RUN IT BACK','THAT IS THE ONE'],do(t){
    return{back:[],pose:{bob:t%8<4?0:1,hx:-1,phones:1,lh:[-14,21+Math.round(2*wv(t,30))],rh:[8,9],mouth:t%5<3?1:0},front:[
      q(-24,44,9,2,'#3d4350'),q(-20,14,1,30,'#8b93a1'),q(-20,13,6,1,'#8b93a1'),q(-16,8,5,8,'#d5d9e0'),q(-16,10,5,1,'#8b93a1',1),q(-16,12,5,1,'#8b93a1',1),q(-16,14,5,2,'#f2c13c',1),
      q(16,1,8,5,'#22252e'),q(17,2,6,3,t%14<9?'#ff3b30':'#6b1c18',1),...rise(t,0,17,30,'#ff4fa3',30),...rise(t,18,22,34,'#3aa0ff',30)]}}},
  produce:{name:'Producing a beat',when:'study',say:['TURN THE DRUMS UP','WAIT FOR THE DROP','THAT BASS THOUGH'],do(t){
    const p=t%6<3?1:0;
    return{back:[],pose:{nod:p,phones:1,lh:[-9,22+(t%4<2?2:0)],rh:[5,22+(t%6<3?0:2)]},front:[
      ...desk(-20,40,'#5b4a8a','#41346a'),q(-10,26,20,5,'#3a3f4c'),
      ...Array.from({length:12},(_,i)=>q(-9+(i%6)*3+(i%6>2?1:0),27+(i/6|0)*2,2,1,rnd(Math.floor(t/3),i)>.55?LED[i%6]:'#6a7284',1)),
      q(12,18,8,13,'#2b2f3b'),q(14-0,20,4,3,'#6a7284',1),q(14-p,25-p,4+2*p,4+2*p,'#6a7284',1),q(15,26,2,2,'#15181d',1)]}}},
  piano:{name:'Playing the keys',when:'study',say:['FEEL THIS ONE','SOFT ON THE KEYS'],do(t){
    const a=Math.round(3*wv(t,34)),b=Math.round(3*wv(t+9,26));
    return{back:[],pose:{bob:t%16<8?0:1,hx:Math.round(wv(t,40)),lh:[-11+a,24+(t%6<3?0:1)],rh:[7+b,24+(t%4<2?1:0)],mouth:t%40>28?1:0},front:[
      q(-15,33,2,13,'#3a3f4c'),q(13,33,2,13,'#3a3f4c'),q(-19,28,38,6,'#2b2f3b'),q(-18,28,36,3,'#ffffff',1),...Array.from({length:11},(_,i)=>q(-15+i*3,28,1,3,'#cfd3d9',1)),...Array.from({length:12},(_,i)=>i%7===2||i%7===6?null:q(-16+i*3,28,1,2,'#22252e',1)).filter(Boolean),
      ...rise(t,0,18,22,'#ff4fa3',34),...rise(t,18,-19,22,'#3aa0ff',34)]}}},
  dj:{name:'DJ set',when:'study',say:['HANDS UP','THIS ONE IS FOR THE LIBRARY'],do(t){
    const up=t%50>28,s=t%8;
    return{back:[],pose:{bob:t%6<3?0:1,phones:1,lh:[-14+Math.round(wv(t,8)),24],rh:up?[13,3+(t%6<3?0:2)]:[10,24],mouth:up?1:0},front:[
      q(-20,29,40,3,'#6b4fc0'),q(-18,32,36,14,'#4a3590'),...Array.from({length:6},(_,i)=>q(-15+i*5,37,3,3,LED[(i+(t>>2))%6],1)),
      ...[-18,6].flatMap((x,i)=>[q(x,27,12,2,'#22252e'),q(x+4,27,4,1,i?'#3aa0ff':'#ff4fa3',1),q(x+1+s,28,2,1,'#8b93a1',1)])]}}},
  design:{name:'Designing clothes',when:'study',say:['MORE COLOUR','CUT IT WIDER'],do(t){
    const c=['#ff8a3d','#3aa0ff','#8a4fd0','#3fbf6a'],i=Math.floor(t/60),a=pickC(i,c),b=pickC(i+1,c),n=t%60,done=n>46;
    return{back:[q(18,32,2,12,'#a8693a'),q(14,44,10,2,'#a8693a'),q(16,11,6,4,'#e8c9a0'),q(11,15,16,5,a),q(13,20,12,12,a),q(13,15,12,5,a,1),...(n>12?[q(13,20,12,3,b,1)]:[]),...(n>24?[q(13,26,12,3,b,1)]:[]),...(n>36?[q(18,15,2,17,'#fff',1)]:[])],
      pose:{dx:-9,bob:done&&t%6<3?1:0,lh:done?[-22,4]:[-19,24],rh:done?[3,5]:[3,17+Math.round(3*wv(t,18))],mouth:done?1:0},front:done?[q(25,7,1,3,'#ffd84a'),q(24,8,3,1,'#ffd84a')]:[]}}},

  eat:{name:'Eating',when:'break',fav:['meal'],say:['EXTRA SAUCE','SO GOOD','DO NOT TALK TO ME'],do(t){
    const c=t%44,left=[9,7,4][Math.floor(t/44)%3],k=c<8?0:c<13?(c-8)/5:c<20?1:c<25?1-(c-20)/5:0,x=Math.round(2-3*k),y=Math.round(26-8*k);
    return{back:stool(),pose:{sit:1,lh:[-10,27],rh:[x+2,y],mouth:c>13&&c<19?1:c>24&&t%6<3?1:0},front:[
      q(-1,34,3,12,'#9a6533'),q(-17,31,34,3,'#ffffff'),...Array.from({length:9},(_,i)=>q(-17+i*4,31+(i%2),2,1,'#e5483f',1)),q(-17,33,34,1,'#e5483f',1),
      q(x-4,y,left,2,'#e8a552'),q(x-4,y+2,left,1,'#5fae3a',1),q(x-4,y+3,left,1,'#6b3517',1),q(x-4,y+4,left,1,'#e8a552'),q(x-3,y,1,1,'#fff0cf',1),
      q(-16,25,6,6,'#e5483f'),...[0,1,2].map(i=>q(-15+i*2,22+(i%2),1,3,'#ffd84a')),q(11,24,5,7,'#3aa0ff'),q(11,26,5,2,'#fff',1),q(13,20,1,4,'#ff4fa3')]}}},
  cook:{name:'Cooking',when:'break',fav:['meal'],say:['CHEF MODE','WATCH THE FLIP'],do(t){
    const c=t%36,p=c>14&&c<30?(c-14)/16:0,y=27-Math.round(76*p*(1-p)),up=c>11&&c<15?1:0,fl=t%4<2?1:0;
    return{back:[],pose:{dx:-10,hat:1,lh:[-20,24],rh:[1,24-up],hx:p?1:0,mouth:p?1:0},front:[
      q(3,32,24,14,'#eef0f3'),q(3,31,24,2,'#8b93a1'),q(7,37,16,6,'#3d4350'),q(9,38,12,3,'#ff8a3d',1),q(6,34,2,1,'#8b93a1',1),q(22,34,2,1,'#8b93a1',1),
      q(12,30-fl,2,1+fl,'#ff8a3d',1),q(17,29+fl,2,2-fl,'#ffd84a',1),q(4,27-up,6,1,'#22252e'),q(10,27-up,12,3,'#22252e'),q(12,p?y-up:26-up,8,1,'#f2c078'),q(15,p?y-up:26-up,2,1,'#fff3d6',1)]}}},
  tv:{name:'Watching TV',when:'break',fav:['reels'],say:['ONE MORE EPISODE','NO SPOILERS','PASS THE REMOTE'],do(t){
    const ch=Math.floor(t/70)%3,k=t%70,c=t%30,e=c<8;
    return{back:[...tv(-30,[[[0,0,14,10,'#47b356'],[7,0,1,10,'#dff5df'],[1+(k>>1)%10,4+(k%12<6?0:2),2,2,'#fff'],[3+(k>>2)%8,6,1,3,'#e5483f']],
        [[0,0,14,10,'#ffa75f'],[0,7,14,3,'#3a86c0'],[5,1+(k/16|0),4,4,'#ffe14a'],[1+(k/8|0),6,3,1,'#fff']],
        [[0,0,14,10,'#1f1640'],[2,2,1,1,'#fff'],[10,1,1,1,'#fff'],[6,7,1,1,'#fff'],[12,6,1,1,'#fff'],[(k/6|0),4,3,2,'#e6e9ee'],[Math.max(0,(k/6|0)-1),4+(k%4>>1),1,1,'#ff8a3d']]][ch]),...chair('#9a5be0','#7a42ba',9)],
      pose:{sit:1,dx:9,hx:-1,lh:[1,30],rh:e?[11,20]:[13,30],mouth:e?1:c<18&&t%4<2?1:0},front:[q(4,31,9,8,'#ffffff'),q(5,31,2,8,'#e5483f',1),q(9,31,2,8,'#e5483f',1),q(4,29,3,2,'#ffe9a8'),q(8,28,3,3,'#ffe9a8')]}}},
  news:{name:'Reading the news',when:'break',fav:['coffee'],say:['INTERESTING...','PAGE TWO THOUGH','WAIT, WHAT?'],do(t){
    const c=t%90,flip=c>82,w=flip?[9,6,3,3,5,7,9][c-83]:9,pg=Math.floor(t/90)%3;
    return{back:chair('#e08a4a','#b9682e',0),pose:{sit:1,nod:1,lh:[-13,31],rh:[9,31],mouth:c>30&&c<38?1:0},front:[
      q(-10,25,10,13,'#fffaf0'),q(0,25,w,13,'#f0e8d4'),q(-9,27,8,2,'#3a3f4c',1),q(-9,30,4,4,LED[pg],1),q(-4,30,3,1,'#a59c88',1),q(-4,32,3,1,'#a59c88',1),q(-9,35,8,1,'#a59c88',1),
      ...(flip?[]:[q(1,27,7,1,'#a59c88',1),q(1,29,7,1,'#a59c88',1),q(1,31,7,5,LED[pg+3],1)])]}}},
  game:{name:'Playing video games',when:'break',fav:['reels'],say:['ONE MORE LEVEL','LAG. THAT WAS LAG.','NEW HIGH SCORE'],do(t){
    const k=t%24,j=k>6&&k<18?Math.round(5*Math.sin((k-6)/12*Math.PI)):0,ox=13-(k>>1)-1,win=t%130>112;
    return{back:[...tv(-30,win?[[0,0,14,10,'#ffd84a'],[5,2,4,4,'#ff8a3d'],[6,6,2,1,'#ff8a3d'],[5,7,4,1,'#ff8a3d']]:[[0,0,14,10,'#66c2ff'],[0,8,14,2,'#5fae3a'],[2+((t>>4)%8),1,3,1,'#fff'],[3,6-j,2,2,'#e5483f'],[ox,6,2,2,'#2f7f45']]),...chair('#2fa39b','#1f7d77',9)],
      pose:{sit:1,dx:9,hx:win?0:-1,bob:win&&t%6<3?-1:0,lh:win?[-4,10]:[2,30+(t%4<2?0:1)],rh:win?[18,10]:[12,30+(t%6<3?1:0)],mouth:win?1:0},front:win?[]:[q(4,31,10,4,'#ffffff'),q(3,32,2,4,'#ffffff'),q(13,32,2,4,'#ffffff'),q(5,32,2,1,'#22252e',1),q(11,32,1,1,'#e5483f',1),q(12,33,1,1,'#3aa0ff',1)]}}},
  hoop:{name:'Shooting hoops',when:'break',fav:['water'],say:['NOTHING BUT NET','FROM WAY OUT','BUCKETS'],do(t){
    const c=t%66,ball=(x,y)=>[q(Math.round(x),Math.round(y),5,5,'#f08530'),q(Math.round(x)+2,Math.round(y),1,5,'#a8521a',1),q(Math.round(x),Math.round(y)+2,5,1,'#a8521a',1)];
    let b,pose;
    if(c<30){const h=Math.abs(Math.sin(c*Math.PI/10));b=ball(0,41-13*h);pose={dx:-13,bob:1,lh:[-24,28],rh:[-1,25-Math.round(3*h)],nod:1}}
    else if(c<36){const u=(c-30)/6;b=ball(-3+2*u,24-22*u);pose={dx:-13,bob:c<33?2:0,lh:[-24,28],rh:[-3,Math.round(22-15*u)]}}
    else if(c<50){const u=(c-36)/14;b=ball(-1+18*u,2+8*u-26*u*(1-u));pose={dx:-13,ll:[0,c<41?2:0],rl:[0,c<41?2:0],bob:c<41?-2:0,lh:[-24,28],rh:[-2,6],mouth:1}}
    else{b=ball(17,Math.min(41,10+(c-50)*4));pose={dx:-13,bob:c%6<3?1:0,lh:[-25,5],rh:[-4,5],mouth:1}}
    return{back:[q(26,4,2,42,'#8b93a1'),q(23,1,2,13,'#ffffff')],pose,front:[...b,q(15,12,8,1,'#ff5a1f'),...[16,18,20,22].map(x=>q(x,13,1,c>49&&c<54?6:4,'#ffffffdd',1))]}}},
  gym:{name:'Lifting weights',when:'break',fav:['water'],say:['LIGHT WEIGHT','TWO MORE'],do(t){
    const k=t%48,cu=s=>{const z=(k+s)%48;return z<6?z/6:z<14?1:z<20?1-(z-14)/6:0},l=cu(0),r=cu(24),L=[-14+Math.round(l),Math.round(29-13*l)],R=[10-Math.round(r),Math.round(29-13*r)];
    const bell=([x,y],c)=>[q(x-3,y,3,6,c),q(x+4,y,3,6,c),q(x,y+2,4,1,'#d5d9e0',1),q(x,y+1,4,1,P.sk,1),q(x,y+3,4,1,P.skS,1)];
    return{back:[],pose:{lh:L,rh:R,face:l>.5||r>.5?'annoyed':'',mouth:l===1||r===1?2:0},front:[...bell(L,'#e5483f'),...bell(R,'#3aa0ff'),...(l===1&&t%6<3?[q(10,3,1,2,'#8fd0ff')]:[]),...(r===1&&t%6<3?[q(-12,3,1,2,'#8fd0ff')]:[])]}}},
  nap:{name:'Taking a nap',when:'break',fav:[],say:['ZZZ','FIVE MINUTES...'],do(t){
    const b=t%40<20?0:1,z=(s)=>{const k=(t+s)%50,y=12-Math.floor(k/3),x=11+Math.floor(k/12);return k>40?[]:[q(x,y,4,1,'#cfe6ff'),q(x+2,y+1,1,1,'#cfe6ff'),q(x+1,y+2,1,1,'#cfe6ff'),q(x,y+3,4,1,'#cfe6ff')]};
    return{back:chair('#5f86d8','#4468b4',0),pose:{sit:1,nod:b,hx:1,lh:[-9,31],rh:[5,31],mouth:b,face:'sleepy'},front:[q(-11,30+b,22,12-b,'#ff9a4d'),q(-11,30+b,22,2,'#ffffff',1),...[-8,-2,4].map(x=>q(x,35,3,2,'#ffd84a',1)),...[-5,1,7].map(x=>q(x,39,2,2,'#ffd84a',1)),...z(0),...z(25)]}}},

  dance:{name:'Phase dance',when:'dance',do(t){return{pose:DANCES.water(t)}}}, // the widget swaps in the dance of the current phase
  robot:{name:'The robot',when:'dance',do(t){return{pose:DANCES.robot(t)}}},
  jump:{name:'Jumping',when:'dance',do(t){return{pose:DANCES.jump(t)}}},
  clap:{name:'Clap and step',when:'dance',do(t){return{pose:DANCES.clap(t)}}},
  wave:{name:'Arm wave',when:'dance',do(t){return{pose:DANCES.wave(t)}}},
  slide:{name:'The slide',when:'dance',do(t){const s=wv(t,60),r=wv(t+15,60)>0,x=Math.round(13*s);return{pose:{dx:x,bob:t%8<4?0:1,lh:[(r?-13:-14)+x,r?26:16],rh:[(r?10:9)+x,r?16:26],ll:[t%8<4?-2:0,t%8<4?2:0],rl:[t%8<4?0:2,t%8<4?0:2],mouth:t%10<5?1:0}}}}
};
// One dance per phase, picked by the break's kind, to match the outfit; plus party (goals, new outfits) and the extra moves.
const R=Math.round;
const DANCES={
  water(t){const a=wv(t,12),u=t%6<3;return{bob:u?1:0,nod:u?0:1,lh:[-14,R(20+6*a)],rh:[10,R(20-6*a)],ll:[0,a>.3?2:0],rl:[0,a<-.3?2:0],mouth:t%12<6?1:0}}, // bounce
  coffee(t){const a=wv(t,28),x=R(3*a),s=t%14<7;return{dx:x,bob:t%7<3?1:0,lh:[-14+x,s?19:23],rh:[10+x,s?23:19],ll:[0,a>.2&&s?2:0],rl:[0,a<-.2&&s?2:0],hx:R(a)}}, // smooth two-step
  reels(t){const up=t%16<8;return{bob:t%4<2?1:0,lh:[-13,26],rh:up?[13,2]:[-5,26],hx:up?1:0,ll:[0,0],rl:[up?2:0,t%8<4?2:0],mouth:up?1:0}}, // disco point
  meal(t){const k=t%20;return{bob:k%10<4?2:0,nod:k%10<4?1:0,lh:[-13,k%10<4?28:23],rh:[9,k%10<4?28:23],ll:[-1,k>=6&&k<10?4:0],rl:[1,k>=16?4:0],mouth:k%10<4?1:0}}, // heavy stomp
  robot(t){const p=[[[-22,17],[8,30]],[[-13,18],[9,18]],[[-12,30],[18,17]],[[-13,28],[13,5]],[[-17,5],[9,28]]][Math.floor(t/7)%5];return{lh:p[0],rh:p[1],hx:Math.floor(t/7)%2?1:-1,mouth:Math.floor(t/7)%5===3?1:0}},
  jump(t){const k=t%16,u=k>4&&k<13?R(5*Math.sin((k-4)/9*Math.PI)):0;return{bob:u?-u:k>1?2:0,lh:u?[-17,6-u]:[-13,26],rh:u?[13,6-u]:[9,26],ll:[u?-2:0,u],rl:[u?2:0,u],mouth:u?1:0}},
  clap(t){const c=t%10<4;return{bob:c?1:0,lh:c?[-4,20]:[-13,18],rh:c?[0,20]:[9,18],ll:[t%20<10?-1:0,t%20<4?2:0],rl:[t%20<10?0:1,t%20>=10&&t%20<14?2:0],mouth:c?1:0}},
  wave(t){const y=s=>R(17+8*wv(t+s,24));return{bob:t%12<6?0:1,lh:[-23,y(0)],rh:[19,y(12)],hx:R(wv(t,24)),mouth:t%24<12?1:0}},
  party(t){const a=wv(t,10);return{bob:t%5<2?1:0,lh:[-15+R(3*a),4],rh:[11+R(3*a),4],ll:[0,a>.3?2:0],rl:[0,a<-.3?2:0],mouth:1}}
};
// what he holds when a break starts (by the break's kind), and the book of reading mode
const HOLD={
  water(t){const k=t%60,u=k>30&&k<48;return{pose:{lh:[-12,30],rh:u?[3,10]:[5,21],hx:u?1:0},front:u?[q(2,8,5,6,'#8fd8fb'),q(2,8,5,1,'#e2f6ff',1),q(4,11,4,2,P.sk)]:[q(5,16,5,7,'#8fd8fb'),q(5,17,5,1,'#e2f6ff',1),q(5,21,5,2,P.sk)]}},
  coffee(t){const u=t%70>44;return{pose:{lh:[-12,30],rh:u?[3,11]:[4,21]},front:u?[q(1,8,6,6,'#fbf8ef'),q(1,10,6,2,'#a8693a',1),q(3,12,5,2,P.sk)]:[q(3,16,6,7,'#fbf8ef'),q(3,18,6,2,'#a8693a',1),q(4,21,5,2,P.sk),...steam(4,16,t)]}},
  reels(t){const c=LED[Math.floor(t/18)%6];return{pose:{nod:1,lh:[-12,30],rh:[3,22]},front:[q(2,15,6,9,'#22252e'),q(3,16,4,6,c,1),q(4,17+(t%18<9?0:2),2,2,'#fff',1),q(3,22,6,2,P.sk)]}},
  meal(t){const u=t%40>26,y=u?11:20;return{pose:{lh:[-12,30],rh:[4,y],mouth:u&&t%6<3?1:0},front:[q(-1,y-1,8,2,'#e8a552'),q(-1,y+1,8,1,'#5fae3a',1),q(-1,y+2,8,1,'#6b3517',1),q(-1,y+3,8,1,'#e8a552'),q(5,y+1,3,3,P.sk)]}},
  book(t){return{pose:{nod:1,lh:[-13,24],rh:[9,24]},front:[q(-10,20,20,11,'#3a7bd5'),q(-9,19,9,11,'#fffaf0'),q(0,19,9,11,'#f3ead6'),...[21,23,25,27].map(y=>q(-8,y,7,1,'#b9ae92',1)),...[21,23,25,27].map((y,i)=>q(1,y,i===3?4:7,1,'#b9ae92',1)),...(t%80>74?[q(0,18,5,12,'#fffaf0')]:[]),q(-12,24,3,3,P.sk),q(9,24,3,3,P.sk)]}}
};
// draws a scene on a canvas SCW x GH cells big; over = extra pose fields (mood)
function drawScene(cv,s,o,sc,over){
  const c=cv.getContext('2d',{willReadFrequently:true});c.clearRect(0,0,cv.width,cv.height);
  if(s.back)paint(c,s.back,sc,SOX,OY);
  for(const l of parts(Object.assign({},s.pose,over),o))paint(c,l,sc,SOX,OY);
  if(s.front){const B=PEOPLE[o&&o.who||'ye'].body;paint(c,s.front.map(r=>r[4]===P.sk?[...r.slice(0,4),B.sk,r[5]]:r[4]===P.skS?[...r.slice(0,4),B.skS,r[5]]:r),sc,SOX,OY)} // fingers in the avatar's own skin colour
}
if(typeof module!=='undefined')module.exports={SCENES};
