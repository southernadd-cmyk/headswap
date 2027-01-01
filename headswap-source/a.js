const ART=__ART__;
const $=q=>document.querySelector(q), TAU=Math.PI*2, INK='#15120f';
const rnd=(a=1,b=0)=>b+Math.random()*(a-b), pick=a=>a[Math.random()*a.length|0], clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y), ang=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
const shuffle=a=>{a=a.slice();for(let i=a.length;i--;){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const store={get(k){if(!HUB.canSave)return null;k=HUB.key(k);try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){if(!HUB.canSave)return;k=HUB.key(k);try{v===null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};

/* ---------- settings ---------- */
const OPT={
  sw:{label:'Switches',v:[1,2],t:['One','Two']},
  time:{label:'Time',v:[0,.25,1],t:['Stops while you pick','Slows while you pick','Never stops']},
  scan:{label:'Arrow speed',v:[5,4,3,2,1.5,1,.7],t:['5 seconds','4 seconds','3 seconds','2 seconds','1.5 seconds','1 second','0.7 seconds']},
  rep:{label:'Ignore repeat presses',v:[.05,.1,.2,.3,.6,1,2],t:['Off','0.1 seconds','0.2 seconds','0.3 seconds','0.6 seconds','1 second','2 seconds']},
  hurt:{label:'Damage you take',v:[1,.5,0],t:['Normal','Half','None']},
  fx:{label:'Shake and effects',v:[1,0],t:['Full','Calm']},
  snd:{label:'Sound',v:[1,0],t:['On','Off']},
  talk:{label:'Speech',v:[1,0],t:['On','Off']}
};
const cfg={sw:1,time:0,scan:2,rep:.3,hurt:1,fx:matchMedia('(prefers-reduced-motion: reduce)').matches?0:1,snd:1,talk:1,hub:{},diff:1,who:0,seen:{},best:{},found:{},v:3};
{const s=store.get('headswap')||{};if(s.v!==3&&s.seen)delete s.seen.remix;Object.assign(cfg,s,{v:3,found:s.found||{}})} /* the Remix card changed, so show it again */
const save=()=>store.set('headswap',cfg);
const optText=k=>OPT[k].t[Math.max(0,OPT[k].v.indexOf(cfg[k]))];
const optNext=k=>{const o=OPT[k];cfg[k]=o.v[(o.v.indexOf(cfg[k])+1)%o.v.length];save()};

/* ---------- artwork: 12 bytes of palette, then 2 bits per pixel. A remix is one artwork's shape in another's palette ---------- */
const raw={},artC={},sprC={};
for(const k in ART)raw[k]=Uint8Array.from(atob(ART[k]),c=>c.charCodeAt(0));
const px=(d,i)=>(d[12+(i>>2)]>>(6-2*(i&3)))&3;
const cols=p=>[0,1,2,3].map(c=>[raw[p][c*3],raw[p][c*3+1],raw[p][c*3+2]]);
function paint(d,cl,skip){
  const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d'),im=g.createImageData(32,32);
  for(let i=0;i<1024;i++){if(skip&&skip[i])continue;const p=cl[px(d,i)];im.data.set([p[0],p[1],p[2],255],i*4)}
  g.putImageData(im,0,0);return c}
const art=(k,p=k)=>artC[k+p]||(artC[k+p]=paint(raw[k],cols(p)));
function sprite(k,p=k){
  if(sprC[k+p])return sprC[k+p];
  const d=raw[k],skip=new Uint8Array(1024),bg=px(d,31),st=[];
  for(let i=0;i<32;i++)st.push(i,992+i,i*32,i*32+31);
  while(st.length){const i=st.pop();if(skip[i]||px(d,i)!==bg)continue;skip[i]=1;const x=i&31;if(x)st.push(i-1);if(x<31)st.push(i+1);if(i>31)st.push(i-32);if(i<992)st.push(i+32)}
  return sprC[k+p]=paint(d,cols(p),skip)}
const mixc=(h,t,a)=>{const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255].map((v,i)=>Math.round(lerp(v,t[i],a)))};
const floorOf=(k,h)=>paint(raw[k],[mixc(h,[0,0,0],0),mixc(h,[255,255,255],.22),mixc(h,[0,0,0],.09),mixc(h,[0,0,0],.045)]);

/* ---------- sound ---------- */
let AC=null,noiseB=null;
function audio(){if(!cfg.snd)return null;if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)();noiseB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=noiseB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch(e){return null}}if(AC.state==='suspended')AC.resume();return AC}
function tone(f,d=.12,o={}){const a=cfg.snd&&AC;if(!a||a.state!=='running')return;const t=a.currentTime+(o.at||0),g=a.createGain(),s=a.createOscillator();s.type=o.w||'square';s.frequency.setValueAtTime(f,t);if(o.to)s.frequency.exponentialRampToValueAtTime(o.to,t+d);g.gain.setValueAtTime(o.v||.08,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(g).connect(a.destination);s.start(t);s.stop(t+d)}
function hiss(d=.25,f=900,v=.25,at=0,to){const a=cfg.snd&&AC;if(!a||a.state!=='running')return;const t=a.currentTime+at,s=a.createBufferSource(),q=a.createBiquadFilter(),g=a.createGain();s.buffer=noiseB;s.loop=true;q.type='lowpass';q.frequency.setValueAtTime(f,t);if(to)q.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(q).connect(g).connect(a.destination);s.start(t);s.stop(t+d)}
const sfx={
  tick:i=>tone(330+60*(i%6),.06,{v:.05,w:'triangle'}), glint:()=>{tone(880,.07,{v:.05,w:'triangle'});tone(1320,.1,{v:.05,w:'triangle',at:.07})},
  ok:()=>tone(520,.09,{to:780,v:.07}), whoosh:()=>hiss(.22,500,.18,0,2600),
  punch:()=>{hiss(.12,1400,.4);tone(170,.16,{to:50,v:.25,w:'sine'})}, boom:()=>{hiss(.5,1100,.45,0,90);tone(120,.45,{to:32,v:.35,w:'sine'})},
  rip:()=>{hiss(.25,5200,.22,0,700);tone(180,.18,{to:900,v:.09,w:'sawtooth'});tone(1040,.16,{at:.2,v:.07})},
  remix:()=>{hiss(.25,5200,.22,0,700);[392,523,659,988].forEach((f,i)=>tone(f,.14,{at:.08+i*.06,v:.08}))},
  glitch:()=>{tone(700,.08,{to:240,v:.06});tone(500,.1,{to:160,at:.09,v:.06})}, ouch:()=>{tone(220,.3,{to:70,v:.16,w:'sawtooth'});hiss(.2,700,.3)},
  clang:()=>{tone(1250,.18,{to:900,v:.09,w:'triangle'});tone(1870,.12,{v:.05,w:'triangle'})}, heal:()=>[523,784].forEach((f,i)=>tone(f,.16,{at:i*.09,v:.07,w:'triangle'})),
  land:()=>tone(90,.12,{to:50,v:.14,w:'sine'}), warn:()=>{tone(300,.09,{v:.05});tone(300,.09,{at:.14,v:.05})},
  meow:()=>{tone(620,.13,{to:980,v:.05,w:'sawtooth'});tone(980,.16,{to:520,at:.13,v:.05,w:'sawtooth'})},
  win:()=>[523,659,784,1047,1319].forEach((f,i)=>tone(f,.22,{at:i*.11,v:.08})), lose:()=>[392,330,262,196].forEach((f,i)=>tone(f,.25,{at:i*.16,v:.08}))
};

/* ---------- elements: decided by a head's colours ---------- */
const EL={
  fire:{n:'Fire',c:'#e8432e',beats:'earth',next:'water',pals:['Jupiter','Moderator','Swordy','Rose','Angrybirby'],d:'M12 2C13 7 19 9 19 15a7 7 0 0 1-14 0C5 11 8 10 8.500 6.500 10.500 8 11 9.500 11 11 12.500 8.500 12.500 5 12 2Z'},
  water:{n:'Water',c:'#2f7de0',beats:'fire',next:'earth',pals:['Ever Lovin','Mana','Cloudy','Pale Tower','Melt Man'],d:'M12 2C15 7 19 11 19 15a7 7 0 0 1-14 0C5 11 9 7 12 2Z'},
  earth:{n:'Earth',c:'#2b9c4a',beats:'water',next:'fire',pals:['Everything','Otoro','Watcher','Melony','Healtreey'],d:'M20 3C9 3 4 8 4 14c0 2 .8 4 2 5l5-7-3 9c7 1 12-5 12-18Z'}
};
const ELS=Object.keys(EL);for(const k in EL)EL[k].path=new Path2D(EL[k].d);

/* ---------- weapons: decided by a head's shape ---------- */
const W_={
  blit:{a:'Blit',n:'Bare fists',verb:'Punch',d:'Shoves them back.',b:'#ffc21a',pre:'line'},
  boom:{a:'Boombox',n:'Boombox',verb:'Shockwave',d:'Hits every robot around you.',pre:'self'},
  hot:{a:'Hot Damn',n:'Hot Damn',verb:'Hot dogs',d:'Five hot dogs, shared between three robots.',pre:'line'},
  lava:{a:'Eruption',n:'Eruption',verb:'Lava',d:'Hits a group and leaves lava behind.',pre:'blob',r:135},
  cats:{a:'Gato',n:'Gato',verb:'Cats!',d:'Four cats. Bitten robots attack a move later.',pre:'line',acc:'ears'},
  sword:{a:'Swordy',n:'Swordy',verb:'Slice',d:'Three damage to everything on the way.',pre:'beam',w:85},
  squid:{a:'Kraken',n:'Kraken',verb:'Tentacles',d:'Slams up to four robots standing close together.',pre:'line'},
  pizza:{a:'Pizza Time',n:'Pizza Time',verb:'Pizza',d:'Hits everything in its path twice.',pre:'beam',w:80,len:470},
  wave:{a:'Wave',n:'Wave',verb:'Tidal wave',d:'Washes a whole crowd away from you.',pre:'beam',w:200},
  laser:{a:'Moderator',n:'Moderator',verb:'Laser eye',d:'Burns through everything in a line.',pre:'beam',w:70},
  cloud:{a:'Cloudy',n:'Cloudy',verb:'Lightning',d:'Three damage, then two, then one as it jumps.',pre:'line'},
  psy:{a:'Psychic',n:'Psychic',verb:'Fling',d:'Throws a robot into its nearest friend.',pre:'line'},
  tree:{a:'Healtreey',n:'Healtreey',verb:'Drain',d:'Hurts two robots and heals you half a heart.',pre:'line',ch:2},
  glove:{a:'Mageglovey',n:'Mageglovey',verb:'Snatch',d:'Pulls off any head, however healthy.',pre:'line',ch:1},
  fuse:{a:'Cherrybomb'},coolcat:{a:'Cool Cat',n:'Cool Cat'},eye:{a:'Eye',n:'Eye'},ear:{a:'Ear',n:'Ear'},dead:{a:'Chaos Flow',n:'Dead Air'}
};
const POOL=[['boom','hot','lava','cats','laser','sword'],['boom','hot','lava','cats','sword','squid','pizza','wave','cloud','psy'],['boom','lava','cats','laser','sword','squid','pizza','wave','cloud','psy','hot']];
const headOf=(c,el=pick(ELS))=>({c,p:pick(EL[el].pals),els:[el],mix:0,n:0});
/* ---------- remixing: the head you rip brings its attack, and the head you were wearing adds its trick ---------- */
const TR={
  boom:{a:'Loud',d:'Stops their attacks.'},hot:{a:'Saucy',d:'Never pops anyone.'},lava:{a:'Molten',d:'Leaves lava behind.'},cats:{a:'Scratchy',d:'They attack a move later.'},
  sword:{a:'Sharp',d:'One more damage.'},squid:{a:'Grabby',d:'Stuns them for a move.'},pizza:{a:'Cheesy',d:'Knock one out to get the charge back.'},wave:{a:'Soggy',d:'Shoves them into the walls.'},
  laser:{a:'Piercing',d:'Goes through shields.'},cloud:{a:'Electric',d:'Jumps to one more robot.'},psy:{a:'Haunted',d:'The one you pick hits its friends next.'},tree:{a:'Leafy',d:'Heals you half a heart.'},glove:{a:'Sticky',d:'Anyone left on one health glitches.'}
};
const NOUN={boom:'boombox',hot:'hot dogs',lava:'volcano',cats:'cats',sword:'sword',squid:'kraken',pizza:'pizza',wave:'wave',laser:'laser',cloud:'cloud',psy:'mind',tree:'tree',glove:'glove'};
/* some pairs make something else entirely. who: which robots it hits. tr: what it does to them */
const SEC={
  'boom+wave':{a:'Night Moon',n:'Sonic tsunami',d:'Hits every robot and shoves them into the walls.',who:'all',hits:[1],tr:['wave'],ch:2,fx:'tsunami'},
  'hot+lava':{a:'Din-Din',n:'Barbecue',verb:'Flaming sausages',d:'Nine flaming hot dogs, shared by everyone. Never pops.',who:'swarm',num:9,k:99,tr:['hot','burn2'],fx:'swarm',sp:'Hot Damn'},
  'cats+laser':{a:'The Cat',n:'Laser cats',d:'Four cats, each with its own laser.',who:'multi',hits:[2],w:58,tr:[],fx:'lasercats'},
  'boom+sword':{a:'Boysdocry',n:'Loudmouth',verb:'AAAAAH!',d:'Screams at everyone near you and stops their attacks.',who:'ring',r:360,hits:[3],tr:['boom'],fx:'scream'},
  'cats+hot':{a:'Ebi',n:'Cat food',verb:'Prawns',d:'Eight prawns for four robots. Never pops, and they attack a move later.',who:'swarm',num:8,k:4,tr:['hot','cats'],fx:'swarm'},
  'laser+sword':{a:'Rune',n:'Crystal blade',verb:'Slice and back',d:'Cuts through and back again. Nothing can hit you this move.',who:'dash',hits:[3,2],w:88,tr:['ghost'],fx:'blade'},
  'boom+lava':{a:'Lay Off Me',n:'Stampede',d:'Elephants hit every robot, shield or no shield.',who:'all',hits:[2],tr:['laser'],ch:2,fx:'stampede'},
  'squid+wave':{a:'Atlantis',n:'Atlantis',verb:'Whirlpool',d:'Drags a big crowd into a whirlpool.',who:'pull',r:380,hits:[2],tr:[],fx:'whirl'},
  'hot+pizza':{a:'Burgery',n:'Big burger',d:'A giant burger. Hits everything in its path twice.',who:'boomer',w:125,hits:[2,2],tr:[],fx:'burger'},
  'cats+glove':{a:'Key',n:'Cat burglar',d:'Scratches every robot. Never pops, and anyone left on one health glitches.',who:'all',hits:[1],tr:['hot','glove'],ch:2,fx:'burglar',sp:'Gato'},
  'cloud+sword':{a:'Ride',n:'Joyride',d:'Runs over five robots. Nothing can hit you this move.',who:'path',num:5,hits:[2],tr:['ghost'],fx:'ride'},
  'squid+sword':{a:'Otoro',n:'Sashimi',d:'Slices in three directions at once.',who:'fan',angs:[0,.5,-.5],w:78,hits:[3],tr:[],fx:'sashimi',sp:'Swordy'},
  'boom+cloud':{a:'Exe',n:'System crash',d:'Freezes every robot. They take double damage next move.',who:'all',hits:[0],tr:['open'],ch:2,fx:'crash'},
  'lava+squid':{a:'Drink Me',n:'Bad potion',d:'Drags a crowd together and leaves them in lava.',who:'pull',r:310,hits:[2],tr:['lava'],fx:'whirl'},
  'lava+tree':{a:'The Sun',n:'Heatwave',d:'Sets every robot on fire for three moves.',who:'all',hits:[0],tr:['burn3'],ch:2,fx:'heat'},
  'glove+hot':{a:'Hand',n:'Sausage fingers',verb:'Slap!',d:'One enormous slap, straight through a shield. Never pops.',who:'solo',hits:[6],tr:['hot','laser'],fx:'slap'},
  'cats+psy':{a:'Mori',n:'Nine lives',verb:'Ghost cats',d:'Six ghost cats that never pop. Nothing can hit you this move.',who:'swarm',num:6,k:3,tr:['hot','ghost'],fx:'swarm',sp:'Gato'},
  'laser+pizza':{a:'Node',n:'Disco ball',verb:'Disco!',d:'Beams in eight directions.',who:'fan',angs:[0,1,2,3,4,5,6,7].map(i=>i*Math.PI/4),w:62,hits:[2],tr:[],fx:'disco'},
  'laser+tree':{a:'Sprout',n:'Grow light',d:'Burns a line, and heals you for every robot it hits.',who:'line',w:74,hits:[2],tr:[],per:.5,fx:'grow'},
  'pizza+squid':{a:'Everything',n:'Everything bagel',verb:'Bagels',d:'Traps five robots in bagels for three moves.',who:'near',num:5,hits:[1],tr:['stun3'],fx:'bagel'},
  'cloud+wave':{a:'Sock Cloud',n:'Sock storm',d:'Rains wet socks on every robot of the same colour as the one you pick.',who:'same',hits:[3],tr:[],fx:'socks'},
  'tree+wave':{a:'Melony',n:'Watermelon',d:'Stuns everyone near you and heals you a heart.',who:'ring',r:360,hits:[1],tr:['squid'],heal:1,ch:2,fx:'melon',round:1},
  'cloud+psy':{a:'Optimist',n:'Brainstorm',d:'Jumps through six robots without getting weaker.',who:'chain',num:6,hits:[3],tr:[],fx:'brain'},
  'glove+psy':{a:'Illuminate',n:'Hypnosis',d:'Every robot hits its friends next.',who:'all',hits:[0],tr:['turn'],ch:2,fx:'hypno'},
  'pizza+psy':{a:'Say What',n:'Flying saucer',verb:'Beam up',d:'Beams a crowd into one spot. They take double damage next move.',who:'pull',r:320,hits:[0],tr:['open'],fx:'saucer'},
  'glove+tree':{a:'Warm Vibe',n:'Heart thief',d:'Rips the heart out of one robot and gives it to you.',who:'solo',hits:[4],tr:[],heal:1,ch:2,fx:'heart',round:1}
};
const PRE={all:'all',ring:'self',multi:'rays',fan:'rays',line:'beam',dash:'beam',boomer:'beam',pull:'blob'};
for(const k in SEC){const s=SEC[k];s.sec=1;s.verb=s.verb||s.n;s.pre=PRE[s.who]||'line';W_[k]=s}
const NSEC=Object.keys(SEC).length,secOf=(a,b)=>a+'+'+b in SEC?a+'+'+b:b+'+'+a in SEC?b+'+'+a:null;
const tricksOf=h=>W_[h.c].tr||h.tr||[];
/* c: attack. b: the head it came from. q: colours to pass on. tr: tricks picked up along the way */
function fuse(old,h){const A=old.b||old.c,B=h.b||h.c,s=secOf(A,B),q=old.q||old.p,tr=[...new Set([...(old.tr||[]),...(h.tr||[]),A].reverse())].filter(t=>t!==B&&TR[t]).slice(0,mods.mem?3:2);
  const c=s||B;return{c,b:B,p:s?W_[s].a:q,q,els:[...new Set([...old.els,...h.els])],mix:Math.min(4,old.mix+h.mix+1+mods.remix+(A===B?1:0)),dbl:A===B&&!s?1:0,tr,n:chargesFor(c)}}
const nameOf=h=>W_[h.c].sec||!(h.mix&&NOUN[h.c])?W_[h.c].n:([h.dbl?'double':'',...(h.tr||[]).map(t=>TR[t].a.toLowerCase()),NOUN[h.c]].filter(Boolean).join(' ')).replace(/^./,c=>c.toUpperCase());
const descOf=h=>[W_[h.c].d,...(W_[h.c].sec||h.c==='glove'?[]:(h.tr||[]).map(t=>TR[t].d))].join(' ');
// A pin belongs to the player's book, independent of the current run.
const tracking=()=>Object.hasOwn(SEC,cfg.pin)&&!cfg.found[cfg.pin]?cfg.pin:null;
function discover(c){
  cfg.found[c]=1;
  if(cfg.pin===c)delete cfg.pin;
  save()
}
const found=()=>Object.keys(cfg.found).filter(k=>SEC[k]).length;
const artOf=h=>art(W_[h.c].a,h.p);
const elNames=h=>h.els.map(e=>EL[e].n).join(' + ');

/* ---------- fighters, difficulty, upgrades ---------- */
const WHO=[
  {n:'Blit',d:'The all-rounder.',a:'Blit',hearts:0,coat:'#e33a34',pants:'#2f9d78'},
  {n:'Rose',d:'Two hearts fewer, but dodges twice as often.',a:'Rose',hearts:-2,coat:'#2d2b35',pants:'#e33a34',dodge:0},
  {n:'Teddy',d:'Two more hearts and double punches. Can’t dodge.',a:'Teddy',hearts:2,coat:'#3c78d8',pants:'#f0c64a',dodge:99,fist:1}
];
const DIFF=[
  {n:'Easy',d:'Slower attacks. Retry as often as you like.',hearts:6,wt:3,num:.75,hp:0,sp:.9,cd:1,tries:99,any:1,rec:4,max:4,x:1,heal:1.5,ramp:0},
  {n:'Normal',d:'Two retries. Mashing won’t get you far.',hearts:5,wt:2,num:1,hp:0,sp:1,cd:2,tries:2,rec:3,max:5,x:1.5,heal:.5,ramp:1},
  {n:'Hard',d:'More robots, more health. One retry.',hearts:5,wt:2,num:1.2,hp:1,sp:1.12,cd:2,tries:1,rec:3,max:5,x:2,heal:.5,ramp:1.3},
  {n:'Brutal',d:'Four hearts, faster attacks, no retries.',hearts:4,wt:1.8,num:1.25,hp:1,sp:1.2,cd:2,tries:0,rec:2,max:6,x:3,heal:1,ramp:1.2}
];
const UPS=[
  {n:'Extra battery',d:'Every head lasts one more attack.',f:m=>m.charge++,max:2},
  {n:'Heavy hands',d:'Your punches do one more damage.',f:m=>m.fist++,max:2},
  {n:'Mega punch',d:'Punches also hit robots standing close by.',f:m=>m.mega=1},
  {n:'Head bomb',d:'Thrown heads hit harder and wider.',f:m=>{m.bomb+=60;m.bombd+=2},max:2},
  {n:'Big heart',d:'One more heart, and heals one.',f:m=>{run.max++;run.hp=Math.min(run.max,run.hp+2)},max:3},
  {n:'Hot start',d:'Start every fight wearing a random head.',f:m=>m.hot=1},
  {n:'Slow burn',d:'Fire burns for one more move.',f:m=>m.burn++,max:2},
  {n:'Deep roots',d:'Earth stuns for one more move.',f:m=>m.root=1},
  {n:'Rip tide',d:'Water shoves further, and hitting a wall hurts more.',f:m=>m.tide=1},
  {n:'Counterpunch',d:'Robots that miss you take two damage.',f:m=>m.counter=1},
  {n:'Quick feet',d:'You can dodge again one move sooner.',f:m=>m.feet=1},
  {n:'Overclock',d:'Overload fills twice as fast.',f:m=>m.clock=1},
  {n:'Soft touch',d:'Going one over their health still leaves them glitching.',f:m=>m.soft=1},
  {n:'Underdog',d:'Weak hits do full damage.',f:m=>m.under=1},
  {n:'Rip wave',d:'Ripping a head hits robots close by for two.',f:m=>m.shock=1},
  {n:'Louder',d:'Every head does one more damage.',f:m=>m.dmg++,max:2,rare:1},
  {n:'Perfect match',d:'Strong hits do triple damage, not double.',f:m=>m.match=1,rare:1},
  {n:'Chain reaction',d:'Robots that pop hurt robots close by.',f:m=>m.chain=1,rare:1},
  {n:'Remix master',d:'Remixing adds two damage, not one.',f:m=>m.remix=1,rare:1},
  {n:'Good memory',d:'Remixes keep three tricks, not two.',f:m=>m.mem=1,rare:1},
  {n:'Secret sauce',d:'Secret remixes last two more attacks.',f:m=>m.sauce=1,rare:1},
  {n:'Rip and repair',d:'Every head you rip off heals half a heart.',f:m=>m.juice=1,rare:1},
  {n:'Static shield',d:'The first hit in every fight does nothing.',f:m=>m.guard=1,rare:1},
  {n:'Last stand',d:'On your last heart, you do double damage.',f:m=>m.last=1,rare:1}
];
const freshMods=()=>({charge:0,fist:0,mega:0,bomb:0,bombd:0,hot:0,burn:0,root:0,tide:0,counter:0,feet:0,clock:0,soft:0,under:0,shock:0,dmg:0,match:0,chain:0,remix:0,juice:0,guard:0,last:0,mem:0,sauce:0});

/* ---------- robots ---------- */
const KIND={
  walk:{n:'Grunt',d:'Walks up and hits you.',hp:[2,3,5],s:.8,v:105,far:106},
  fast:{n:'Runner',d:'Reaches you in a move or two.',hp:[1,2,4],s:.72,v:200,far:106},
  shoot:{n:'Shooter',d:'Shoots from across the street.',hp:[2,3,5],s:.8,v:85,far:310},
  shield:{n:'Shield',d:'The shield blocks one whole hit. Lots of small hits, or a thrown head, get past it.',hp:[2,3,4],s:.84,v:88,far:106,sh:1},
  bomb:{n:'Fuse',d:'Blows up when hit, hurting everyone near it. Punch it to send it flying into a crowd first.',hp:[1,1,1],s:.76,v:115,far:106,c:'fuse'},
  medic:{n:'Medic',d:'Keeps away from you and wakes up glitching robots when its green number runs out. It has three repairs. Its head is the only one that heals you.',hp:[2,3,4],s:.8,v:95,far:0,c:'tree'},
  thief:{n:'Snatcher',d:'Steals the head you’re wearing. Knock it out to take the head back.',hp:[2,3,4],s:.78,v:180,far:106,c:'glove'},
  big:{n:'Bruiser',d:'Hits for two hearts. Shoving it does nothing, so dodge it or stun it.',hp:[5,7,11],s:1.1,v:74,far:114,hurt:2},
  hop:{n:'Channel hopper',d:'Changes element after every move: fire, then water, then earth.',hp:[4,4,7],s:.84,v:100,far:106},
  champ:{n:'Champion',d:'A shielded bruiser with a lot of health.',hp:[8,11,17],s:1.22,v:80,far:118,hurt:2,sh:1},
  coolcat:{n:'Cool Cat',d:'Its roar hits you anywhere for two hearts. Hit it hard enough while it charges to stop the roar, or dodge when the number says 1.',hp:[22],s:1.8,v:45,far:300,boss:1,need:4,c:'coolcat'},
  eye:{n:'Eye',d:'',hp:[15],s:1.35,v:70,far:330,boss:1,c:'eye'},
  ear:{n:'Ear',d:'',hp:[15],s:1.35,v:85,far:136,boss:1,hurt:2,c:'ear'},
  dead:{n:'Dead Air',d:'Changes element every three moves, and its broadcast hits you anywhere. At two thirds and one third health it swaps every weapon in the room, yours too.',hp:[72],s:1.95,v:34,far:320,boss:1,need:6,c:'dead'}
};
const ACTS=[
  {n:'Caelum streets',f:['City','Vibe'],c:['#ffd52e','#46c9d8'],size:8,boss:'coolcat',bn:'Cool Cat',bf:'City',bc:'#ff9a4d'},
  {n:'Brandmark market',f:['Selected','Cloudy'],c:['#ff9cc2','#f7b267'],size:11,boss:'eye',bn:'Eye and Ear',bf:'Selected',bc:'#8fd0ff'},
  {n:'The Static',f:['Gate','Lost Realm'],c:['#b3a4ff','#7fd18b'],size:14,boss:'dead',bn:'Dead Air',bf:'Glimpse',bc:'#ff7f5c'}
];
const THEME=[
  [{n:'Shields up',t:['shield','shield','walk']},{n:'Short fuses',t:['bomb','bomb','fast']},{n:'Firing line',t:['shoot','shoot','walk']},{n:'Rush hour',t:['fast','fast','walk']}],
  [{n:'Repair crew',t:['medic','walk','shield'],cap:{medic:2}},{n:'Light fingers',t:['thief','fast','shoot'],cap:{thief:3}},{n:'Heavy mob',t:['big','walk','big'],cap:{big:3}},{n:'Shield wall',t:['shield','shield','shoot']},{n:'Runaway fuses',t:['bomb','big','bomb'],cap:{big:2}}],
  [{n:'Channel hoppers',t:['hop','hop','shoot']},{n:'Hard to kill',t:['medic','big','shield'],cap:{medic:2,big:3}},{n:'Chaos crew',t:['thief','bomb','fast'],cap:{thief:3}},{n:'Bunker',t:['shield','medic','shoot'],cap:{medic:2}},{n:'Static storm',t:['hop','bomb','big'],cap:{big:3}}]
];
const COATS=['#f7f3e6','#2d2b35','#e8503f','#3c78d8','#f39a2b','#8d5ad8','#2fae78','#f27fb0'],PANTS=['#2d2b35','#f7f3e6','#4a6fa5','#a33b3b','#6a6a74'],SKIN=['#d24b3e','#57a7c9','#9aa3ad','#e2b04a','#7f6bb3'];
function lookFor(t){const c=pick(COATS),L={coat:c,pants:pick(PANTS.filter(p=>p!==c)),skin:pick(SKIN),trim:pick(COATS.filter(p=>p!==c)),acc:pick(['ant','ant','bolt']),cape:Math.random()<.2,skirt:Math.random()<.25};
  if(t==='medic')Object.assign(L,{coat:'#ffffff',trim:'#ffffff',pants:'#9aa3ad',plus:1,skirt:1,cape:0,acc:'none'});
  if(t==='thief')Object.assign(L,{coat:'#2d2b35',pants:'#2d2b35',trim:'#ffe21f',skin:'#ffffff',acc:'none',cape:0});
  if(t==='bomb')Object.assign(L,{coat:'#3a3a44',pants:'#3a3a44',trim:'#ff4433',acc:'fuse',cape:0,skirt:0});
  if(t==='big')Object.assign(L,{acc:'horns',cape:0});if(t==='champ')Object.assign(L,{acc:'crown',cape:1});if(t==='hop')Object.assign(L,{acc:'bolt'});
  if(KIND[t].boss)Object.assign(L,{coat:'#23202a',pants:'#23202a',skin:'#e8503f',trim:'#ff4433',acc:t==='coolcat'?'ears':t==='dead'?'horns':'ant',cape:t==='dead',skirt:0});
  return L}

/* ---------- world ---------- */
const cv=$('#cv'),C=cv.getContext('2d');
let bossT=1,W=1100,Hh=640,SC=1,T=0,mode='menu',hero=null,run=null,mods=freshMods(),D=DIFF[1],foes=[],fx=[],bits=[],words=[],queue=[],opening=0,spawnT=0,chain=0,actT=0,clearT=0,shake=0,budget=0,actId=0,maxLive=5,floorC=null,menu=null,taught={},snap=null,demo={h:null,t:9,p:0};
const scan={list:[],i:0,t:0,loops:0,dwell:1};
function resize(){const r=$('#stage').getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);if(cv.width===Math.floor(r.width*d)&&cv.height===Math.floor(r.height*d))return;cv.width=Math.max(1,r.width*d);cv.height=Math.max(1,r.height*d);
  const s=Math.max(Math.min(r.width,r.height)/640,Math.max(r.width,r.height)/1500);W=r.width/s;Hh=r.height/s;SC=s*d;if(menu&&menu.pic)drawPic()}
addEventListener('resize',resize);if(window.ResizeObserver)new ResizeObserver(resize).observe($('#stage'));
const topY=e=>Math.max(205,215*e.s);
const inB=e=>{const m=e.boss?100:60;e.x=clamp(e.x,m,W-m);e.y=clamp(e.y,topY(e),Hh-(e.boss?64:46))};
const alive=()=>foes.filter(e=>!e.dead);
const live=()=>foes.filter(e=>!e.dead&&e.st!=='drop');
const others=e=>live().filter(f=>f!==e).sort((a,b)=>dist(a,e)-dist(b,e));
const fit=e=>others(e).filter(f=>f.st!=='glitch');
const word=(x,y,t,c='#fff',s=34)=>words.push({x:clamp(x,90,W-90),y:Math.max(60,y),t,c,s,l:0,d:.95});
const banner=(t,s)=>{words.push({big:1,t,sub:s,l:0,d:1.9});speak(t+'. '+s);TALK.banner=TALK.id;TALK.by=T+8};
const kick=n=>{if(cfg.fx)shake=Math.max(shake,n)};
const charge=n=>{run.over=Math.min(100,run.over+n*(mods.clock?2:1))};
const bare=()=>({c:'blit',p:WHO[run.who].a,els:[],mix:0,n:0});
const chargesFor=c=>c==='glove'?1:(W_[c].ch||3)+mods.charge+(W_[c].sec&&mods.sauce?2:0);

function mkFoe(t){const k=KIND[t],a=run.act,first=!run.act&&!run.stop,hp=(k.boss?Math.round(k.hp[0]*[.8,1.15,1.3,1.35][run.diff]):first?1:k.hp[a]+(run.diff>1&&(a||run.diff>2)&&t!=='bomb'?D.hp:0));
  const c=k.c||pick(POOL[a].filter(h=>!alive().some(f=>f.head.c===h))),e={t,k,boss:!!k.boss,hp,mhp:hp,s:k.s,v:k.v*rnd(1.08,.94)*D.sp*(1+.07*a*D.ramp),vx:0,vy:0,x:0,y:0,z:560,st:'drop',tm:0,wt:k.boss?(t==='coolcat'||t==='dead'?3:D.wt):Math.max(1.1,D.wt-.22*a*D.ramp),ph:rnd(9),walk:rnd(9),face:1,look:lookFor(t),head:headOf(c),cool:.2,flash:0,slam:0,shield:k.sh||0,burn:0,bt:0,stun:0,slow:0,open:0,hop:0,took:0};
  if(W_[c].acc)e.look.acc=W_[c].acc;return e}
function spawn(t){
  const e=mkFoe(t);let best=-1e9;
  if(e.boss){e.x=t==='ear'?W*.2:hero.x>W/2?W*.22:W*.78;e.y=t==='eye'?Hh*.5:Hh*.78}
  else for(let n=0;n<16;n++){const p={x:rnd(W-80,80),y:rnd(Hh-60,215)},dh=dist(p,hero),near=Math.min(999,...alive().map(f=>dist(p,f)));const hid=alive().some(b=>b.boss&&Math.abs(b.x-p.x)<95*b.s&&b.y>p.y&&b.y-p.y<215*b.s),sc=(dh<260?-900:-Math.abs(dh-400)*.6)+Math.min(near,230)-(hid?1500:0);if(sc>best){best=sc;e.x=p.x;e.y=p.y}}
  inB(e);foes.push(e);return e}

/* ---------- damage rules. foretell() uses the same ones, so what the arrow shows is what happens ---------- */
const rel=(h,f)=>{const x=f.head.els[0];if(!h.els.length||!x)return 0;if(h.els.some(q=>EL[q].beats===x))return 1;return h.els.length===1&&EL[x].beats===h.els[0]?-1:0};
function calc(base,h,f,i=0){let d=base;if(i===0)d+=h.c==='blit'?0:mods.dmg+h.mix+(tricksOf(h).includes('sword')?1:0);const r=rel(h,f);if(r>0)d*=mods.match?3:2;else if(r<0&&!mods.under)d=Math.max(1,Math.ceil(d/2));if(f.open>0)d*=2;if(mods.last&&hero.hp<=1)d*=2;return d}
const segD=(p,a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,q=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(p.x-a.x-dx*q,p.y-a.y-dy*q)};
const edge=(a,len)=>({x:hero.x+Math.cos(a)*len,y:hero.y+Math.sin(a)*len});
const beam=(e,w,len=1700)=>{const p=edge(ang(hero,e),len);return live().filter(f=>f===e||segD(f,hero,p)<w+(f.boss?45:0))};
const area=(c,r)=>live().filter(f=>dist(f,c)<r+(f.boss?50:0));
const pizzaLen=e=>clamp(dist(hero,e)+150,300,470), swordEnd=e=>{const p=edge(ang(hero,e),dist(hero,e)+(e.boss?0:130));p.x=clamp(p.x,60,W-60);p.y=clamp(p.y,205,Hh-46);return p};
const landing=e=>{const a=ang(hero,e);return{x:clamp(e.x+Math.cos(a)*250,60,W-60),y:clamp(e.y+Math.sin(a)*250,205,Hh-46)}};
const BOOM=3,BR=155;
const raysFor=(k,e)=>k.who==='multi'?[e,...fit(e).slice(0,3)].map(f=>ang(hero,f)):k.angs.map(q=>ang(hero,e)+q);
/* secret remixes */
function planSec(k,e,add,share){const L=live(),hits=l=>l.forEach(f=>add(f,...k.hits)),jump=(n,r)=>{const l=[e];while(l.length<n){const c=fit(l[l.length-1]).find(f=>!l.includes(f)&&dist(f,l[l.length-1])<r);if(!c)break;l.push(c)}return l};
  switch(k.who){
    case'all':return hits(L);
    case'ring':return hits(L.filter(f=>f===e||dist(f,hero)<k.r));
    case'swarm':return share(k.num,[e,...fit(e).slice(0,k.k-1)]);
    case'multi':case'fan':{const A=raysFor(k,e).map(q=>edge(q,1700));return hits(L.filter(f=>f===e||A.some(p=>segD(f,hero,p)<k.w+(f.boss?45:0))))}
    case'line':return hits(beam(e,k.w));
    case'dash':{const p=swordEnd(e);return hits(L.filter(f=>f===e||segD(f,hero,p)<k.w+(f.boss?40:0)))}
    case'boomer':return hits(beam(e,k.w,pizzaLen(e)+60));
    case'pull':return hits(area(e,k.r));
    case'near':return hits([e,...fit(e).slice(0,k.num-1)]);
    case'same':return hits(L.filter(f=>f===e||f.head.els[0]===e.head.els[0]));
    case'chain':return hits(jump(k.num,420));
    case'path':return hits(jump(k.num,2000));
    case'solo':return hits([e])}}
/* who gets hit, and how many times, if head h is used on robot e */
function plan(h,e){
  const P=[],add=(f,...hits)=>P.push({f,hits}),share=(n,l)=>{const m=new Map;for(let i=0;i<n;i++){const f=l[i%l.length];m.set(f,(m.get(f)||0)+1)}m.forEach((k,f)=>add(f,...Array(k).fill(1)))};
  const sec=W_[h.c].sec;if(sec)planSec(W_[h.c],e,add,share);else switch(h.c){
    case'blit':add(e,1+mods.fist);if(mods.mega)others(e).forEach(f=>dist(f,e)<150&&f.st!=='glitch'&&add(f,1+mods.fist));break;
    case'boom':live().forEach(f=>dist(f,hero)<350&&add(f,2));if(!P.some(p=>p.f===e))add(e,1);break;
    case'hot':share(5,[e,...fit(e).slice(0,2)]);break;
    case'cats':share(4,[e,...fit(e).slice(0,3)]);break;
    case'lava':area(e,135).forEach(f=>add(f,2));break;
    case'sword':{const p=swordEnd(e);live().forEach(f=>(f===e||segD(f,hero,p)<88+(f.boss?40:0))&&add(f,3));break}
    case'squid':[e,...fit(e).filter(f=>dist(f,e)<300).slice(0,3)].forEach(f=>add(f,2));break;
    case'pizza':beam(e,80,pizzaLen(e)).forEach(f=>add(f,1,1));break;
    case'wave':beam(e,200).forEach(f=>add(f,1));break;
    case'laser':beam(e,68).forEach(f=>add(f,2));break;
    case'cloud':{let c=e,d=3;const l=[e];add(e,3);while(--d){c=fit(c).find(f=>!l.includes(f)&&dist(f,c)<360);if(!c)break;l.push(c);add(c,d)}break}
    case'psy':{const o=fit(e)[0];add(e,3);if(o)add(o,3);break}
    case'tree':add(e,2);if(fit(e)[0])add(fit(e)[0],2);break}
  if(!sec&&(h.tr||[]).includes('cloud')){const o=fit(e).find(f=>!P.some(p=>p.f===f));if(o){add(o,2);P.zap=P[P.length-1]}}
  P.forEach(p=>p.main=p.f===e);return P}
const SOFT={blit:1,hot:1,cats:1},softOf=h=>!!SOFT[h.c]||tricksOf(h).includes('hot');
const twinUp=e=>(e.t==='eye'||e.t==='ear')&&foes.some(f=>f!==e&&f.boss&&!f.dead&&f.st!=='glitch');
const actionFor=e=>typeof e==='string'?e:e.st==='glitch'?'rip':hero.head.c==='blit'?'blit':hero.head.n<=0?'throw':hero.head.c==='glove'&&!e.boss&&e.t!=='bomb'?'grab':hero.head.c==='glove'?'laser':hero.head.c;
const oldHead=(e)=>hero.head.c!=='blit'&&hero.head.n<=0?others(e).find(f=>f.st!=='glitch'):null;
function foretell(e){
  const R=new Map,booms=[],a=actionFor(e),h=hero.head;
  const sim=(f,d,soft,pierce,exec)=>{let r=R.get(f);if(!r){r={d:0,hp:f.hp,sh:f.shield,g:f.st==='glitch',res:''};R.set(f,r)}
    if(r.res==='Pop'||r.res==='Boom')return;if(r.g){if(!soft&&!f.boss&&r.hp<=0)r.res='Pop';return}
    if(f.t==='bomb'){r.res='Boom';booms.push(a==='blit'?landing(f):f);return}
    if(r.sh>0){r.sh--;if(!pierce){r.res='Block';return}}
    r.hp-=d;r.d+=d;if(exec&&!f.boss&&r.hp===1)r.hp=0;if(r.hp<=0){if(soft||f.boss||r.hp>=-mods.soft){r.hp=0;r.g=true;r.res='Glitch'}else r.res='Pop'}else r.res='-'+r.d};
  const toss=q=>area(q,140+mods.bomb).forEach(f=>sim(f,calc(3+mods.bombd,h,f),0,1));
  if(a==='menu'||a==='dodge')return R;
  if(a==='over')live().forEach(f=>sim(f,2,1,1));
  else if(a==='rip'||a==='grab'){if(mods.shock)others(e).forEach(f=>dist(f,e)<170&&sim(f,2,1));const q=a==='rip'&&oldHead(e);if(q)toss(q);R.set(e,{d:0,res:'Rip'})}
  else if(a==='throw')toss(e);
  else{const u=a==='laser'&&h.c==='glove'?{...h,c:'laser'}:h,t=tricksOf(u);plan(u,e).forEach(p=>p.hits.forEach((b,i)=>sim(p.f,calc(b,u,p.f,i),softOf(u),t.includes('laser'),t.includes('glove'))))}
  for(let i=0;i<booms.length;i++)area(booms[i],BR).forEach(f=>sim(f,BOOM,0,1));
  return R}

function hit(e,d,o={}){
  if(e.dead||e.st==='drop')return;const from=o.from||hero;e.flash=.12;
  if(e.st==='glitch'){if(!e.boss&&!o.soft)burst(e);return}
  if(e.t==='bomb'){if(o.launch)launch(e);else detonate(e);return}
  if(e.shield>0){e.shield--;puff(e.x,e.y,70*e.s,40,'#dfe8f0');sfx.clang();if(!o.pierce){word(e.x,e.y-190*e.s,'Block!','#fff',30);return}word(e.x,e.y-190*e.s,'Smash!','#fff',30)}
  e.hp-=d;if(o.exec&&!e.boss&&e.hp===1)e.hp=0;
  const els=o.els||[],first=e.aid!==actId;e.aid=actId;
  if(!o.quiet)word(e.x+rnd(16,-16),e.y-150*e.s-rnd(26),'-'+d,d>=4?'#ffe21f':'#fff',26+Math.min(16,d*2));
  const heavy=e.boss||e.t==='big'||e.t==='champ';
  if(o.k!==0){const a=ang(from,e),sh=o.push||(els.includes('water')&&first?(mods.tide?900:640):0),v=heavy?(e.boss?0:60):sh||(o.k||170);e.vx+=Math.cos(a)*v;e.vy+=Math.sin(a)*v;
    if((sh||D.any)&&!heavy)calm(e)}
  if(first&&els.length){if(els.includes('fire'))e.burn=Math.max(e.burn,1+mods.burn);if(els.includes('water'))e.slow=2;
    if(els.includes('earth')&&!e.boss){e.stun=Math.max(e.stun,1+mods.root);if(!heavy)calm(e)}}
  if(e.boss&&e.st==='aim'&&e.k.need){e.took+=d;if(e.took>=e.k.need&&e.hp>0){calm(e);e.cool=1;e.open=2;charge(18);word(e.x,e.y-190*e.s,'Stopped!','#ffe21f',46);sfx.glitch()}}
  if(e.hp<=0){if(e.boss)return downBoss(e);if(o.soft||e.hp>=-mods.soft)glitch(e);else burst(e)}else{sfx.punch();if(e.t==='dead')phase(e)}}
const calm=e=>{if(e.st==='wind'||e.st==='aim'||e.st==='mend'){e.st='walk';e.tm=0;e.cool=.4}};
function glitch(e){e.hp=0;e.st='glitch';e.tm=0;e.burn=e.stun=e.open=e.slow=0;sfx.glitch()}
function downBoss(e){glitch(e);if(twinUp(e)){word(e.x,e.y-190*e.s,'Down!','#ffe21f',46);return}
  foes.forEach(f=>{if(!f.boss&&!f.dead)burst(f,1)});queue=[];word(e.x,e.y-190*e.s,'Rip it!','#ffe21f',54)}
function phase(e){const p=e.hp<=e.mhp/3?2:e.hp<=e.mhp*2/3?1:0;if(p<=(e.phase||0))return;e.phase=p;e.shield=1;calm(e);e.cool=1;kick(14);sfx.remix();word(e.x,e.y-190*e.s,'Channel change!','#ffe21f',44);
  const pool=POOL[2];foes.forEach(f=>{if(!f.dead&&f!==e&&f.t!=='bomb')f.head=headOf(pick(pool))});if(hero.head.c!=='blit'&&hero.head.n>0){const c=pick(pool.filter(c=>c!==hero.head.c)),q=hero.head.q||hero.head.p;hero.head={...hero.head,c,b:c,p:q,tr:(hero.head.tr||[]).filter(t=>t!==c)};hero.pop=.35}
  queue.push('hop',run.diff>1?'big':'walk');hud()}
function burst(e,quiet){
  if(e.dead)return;e.dead=1;run.popped++;chain++;run.score+=100*Math.min(chain,9);charge(3);const h=104*e.s;
  shards(e.x,e.y,h+e.z,e.head,e.s*1.3);puff(e.x,e.y,h*.6+e.z,58*e.s+16,'#ffe21f');sfx.boom();kick(7);
  if(!quiet)word(e.x,e.y-h-60,chain>1?'x'+chain:pick(['Pop!','Bam!','Zap!']),'#fff');
  if(mods.chain&&!quiet)area(e,140).forEach(f=>{if(f!==e&&f.st!=='glitch')hit(f,1,{from:e})})}
function detonate(e){if(e.dead)return;e.dead=1;run.popped++;chain++;run.score+=100*Math.min(chain,9);charge(3);puff(e.x,e.y,30,BR,'#ff8a1f');kick(12);sfx.boom();word(e.x,e.y-130,'Boom!','#ffe21f',42);
  area(e,BR).forEach(f=>{if(f!==e)hit(f,BOOM,{from:e,pierce:1})});if(dist(e,hero)<BR-20)ouch(1,e)}
function launch(e){const p=landing(e),x0=e.x,y0=e.y;e.st='fly';word(e.x,e.y-170,'Punt!','#ffe21f',40);fx.push({t:0,block:1,step(dt){this.t+=dt;const q=Math.min(1,this.t/.34);e.x=lerp(x0,p.x,q);e.y=lerp(y0,p.y,q);e.z=Math.sin(q*Math.PI)*90;if(q<1)return true;e.z=0;detonate(e);return false}})}
function shards(x,y,z,h,s=1){const a=artOf(h).getContext('2d').getImageData(0,0,32,32).data,n=cfg.fx?8:4,st=32/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const p=((j*st+st/2|0)*32+(i*st+st/2|0))*4,dx=(i-n/2+.5)/n,dy=(j-n/2+.5)/n;bits.push({x:x+dx*64*s,y,z:z-dy*64*s,vx:dx*420+rnd(70,-70),vy:rnd(90,-90),vz:rnd(420,120)-dy*160,c:`rgb(${a[p]},${a[p+1]},${a[p+2]})`,s:64*s/n+2,l:rnd(1.3,.8)})}}
function puff(x,y,z,r,c){const n=11,sp=[...Array(n*2)].map((_,i)=>(i%2?.62:1)*rnd(1.08,.92));fx.push({t:0,step(dt){this.t+=dt;return this.t<.38},over(g){const p=Math.min(1,this.t/.12),f=this.t/.38,R=r*(.4+.7*p);g.save();g.translate(x,y-z);g.globalAlpha=f>.6?1-(f-.6)/.4:1;for(const[q,col]of[[1,c],[.55,'#fff']]){g.beginPath();sp.forEach((m,i)=>{const a=i/n*Math.PI;g.lineTo(Math.cos(a)*R*m*q,Math.sin(a)*R*m*q)});g.closePath();g.fillStyle=col;g.fill();if(q===1){g.lineWidth=5;g.strokeStyle=INK;g.stroke()}}g.restore()}})}
function lob(x0,y0,z0,to,dur,draw,land,delay=0){fx.push({t:-delay,block:1,step(dt){this.t+=dt;if(this.t<dur)return true;land(to.x,to.y);return false},over(g){if(this.t<0)return;const p=this.t/dur,x=lerp(x0,to.x,p),y=lerp(y0,to.y,p),z=lerp(z0,10,p)+Math.sin(p*Math.PI)*130;g.fillStyle='rgba(21,18,15,.25)';g.beginPath();g.ellipse(x,y,18,7,0,0,TAU);g.fill();g.save();g.translate(x,y-z);draw(g,this.t);g.restore()}})}
const spr=(g,h,s,r=0)=>{const w=W_[h.c];g.rotate(r);g.imageSmoothingEnabled=false;if(w.round){g.save();g.beginPath();g.arc(0,0,s*.42,0,TAU);g.lineWidth=9;g.strokeStyle=INK;g.stroke();g.clip();g.drawImage(artOf(h),-s/2,-s/2,s,s);g.restore();return}g.drawImage(w.sp?sprite(w.sp,h.q||h.p):sprite(w.a,h.p),-s/2,-s/2,s,s)};
const at=(t,f)=>fx.push({t:0,block:1,step(dt){this.t+=dt;if(this.t<t)return true;f();return false}});
function dashTo(x,y,dur,cb){hero.dash={x0:hero.x,y0:hero.y,x:clamp(x,60,W-60),y:clamp(y,205,Hh-46),t:0,dur,cb};hero.face=x<hero.x?-1:1;sfx.whoosh()}
const beside=e=>{const a0=ang(e,hero),r=e.boss?140:100;for(const o of[0,.7,-.7,1.4,-1.4,2.1,-2.1,Math.PI]){const a=a0+o,p={x:clamp(e.x+Math.cos(a)*r,60,W-60),y:clamp(e.y+Math.sin(a)*r+4,205,Hh-46)};if(dist(p,e)>r*.86)return p}return{x:e.x+(e.x>W/2?-r:r),y:e.y}};
/* every weapon lands its hits through here, so tricks work on all of them */
function strike(p,i,h,o={}){const f=p.f;if(f.dead||i>=p.hits.length)return;const t=tricksOf(h),was=f.st==='glitch',q={els:h.els,...o},one=f.sid!==actId;f.sid=actId;
  if(t.includes('hot'))q.soft=1;if(t.includes('laser'))q.pierce=1;if(t.includes('glove'))q.exec=1;if(t.includes('wave')&&q.k!==0)q.push=Math.max(q.push||0,900);
  if(run.trial==='tsunami'&&h.c==='boom+wave'&&f.t==='shield')run.connected=true;
  const piercing=run.trial==='stampede'&&h.c==='boom+lava'&&f.trialShield&&f.shield>0&&q.pierce, hp=f.hp, exposed=f.open>0;
  hit(f,calc(p.hits[i],h,f,i),q);const up=!f.dead&&f.st!=='glitch';
  if(piercing&&f.shield===0&&f.hp<hp&&!f.trialPierced){
    f.trialPierced=true;
    run.connected=foes.filter(e=>e.trialShield&&e.trialPierced).length===2;
  }
  // Each challenge records actual combat events, never forecast damage.
  if(run.trial==='crystal'&&h.c==='laser+sword'&&f.hp<hp){
    if(!f.trialMark)run.trialMiss=true;
    else if(++f.trialHits===2)run.trialCount=(run.trialCount||0)+1;
    run.connected=run.trialCount===2&&!run.trialMiss;
  }
  if(run.trial==='crash'&&h.c==='boom+cloud'&&f.trialMark&&exposed&&f.hp<hp&&f.hp<=0&&!f.trialFollow){
    f.trialFollow=true;run.trialCount=(run.trialCount||0)+1;run.connected=run.trialCount===2;
  }
  if(run.trial==='catfood'&&h.c==='cats+hot'&&f.trialMark&&f.st==='glitch')f.trialSoftened=true;
  if(run.trial==='grow'&&h.c==='laser+tree'&&f.hp<hp){
    if(!f.trialMark)run.trialMiss=true;
    else f.trialHits++;
  }
  if(run.trial==='bagel'&&h.c==='pizza+squid'&&!f.trialMark&&f.hp<hp){
    if(run.turns===1)run.trialMiss=true;
    if(run.turns===2&&run.trialBagelReady&&f.st==='glitch')run.trialBagelLoose=true;
  }
  if(!was&&!up&&t.includes('pizza')&&h.ref!==actId&&hero.head===h){h.ref=actId;h.n++;word(hero.x,hero.y-235,'Charge back!','#ffe21f',32);hud()}
  if(!one)return;
  if(t.includes('lava')&&(h.lvId!==actId||h.lv<3)){h.lv=h.lvId===actId?h.lv+1:1;h.lvId=actId;const c=[tint(h),h.els.includes('fire')?'#ffd21f':'#ffffff'];at(.2,()=>puddle(f.x,f.y,c))}
  if(!up||f.t==='bomb')return;
  if(t.includes('boom')&&!f.boss){calm(f);f.cool=Math.max(f.cool,1)}
  if(t.includes('cats')){f.tm=Math.max(0,f.tm-1);f.cool+=1}
  if(t.includes('squid')&&!f.boss)f.stun+=1;if(t.includes('stun3')&&!f.boss){f.stun=3;calm(f);
    if(run.trial==='bagel'&&h.c==='pizza+squid'&&run.turns===1&&f.trialMark){
      f.trialTrapped=true;
      run.trialBagelReady=foes.filter(e=>e.trialMark&&e.trialTrapped&&e.stun>=3).length===5;
    }}
  if(t.includes('burn2'))f.burn=Math.max(f.burn,2);if(t.includes('burn3'))f.burn=Math.max(f.burn,3);
  if(t.includes('open'))f.open=Math.max(f.open,1+budget);
  if(t.includes('turn')||(t.includes('psy')&&p.main))turn(f)}
/* a turned robot spends its next attack on whoever's nearest to it */
function turn(f){if(f.boss||f.t==='bomb')return;f.turned=1;f.st='wind';f.tm=Math.max(0,f.wt-1);f.cool=0;word(f.x,f.y-190*f.s,'Turned!','#d9b8ff',36)}
const bolt=(p,z,h)=>{hiss(.12,7000,.3,0,900);const l=[...Array(8)].map((_,k)=>[lerp(p.x,z.x,k/7)+(k%7?rnd(22,-22):0),lerp(p.y-80,z.y-80,k/7)+(k%7?rnd(22,-22):0)]);fx.push({t:0,block:1,step(dt){this.t+=dt;return this.t<.25},over(g){g.lineJoin='round';for(const[w,c]of[[24,INK],[14,tint(h)],[5,'#fff']]){g.lineWidth=w;g.strokeStyle=c;g.beginPath();l.forEach(p=>g.lineTo(...p));g.stroke()}}})};
function betray(e){e.turned=0;const o=fit(e)[0];if(!o){word(e.x,e.y-190*e.s,'Huh?','#fff',28);return}
  e.face=o.x<e.x?-1:1;slash(e,o,{els:[],c:'blit'});word(e.x,e.y-190*e.s,'Traitor!','#d9b8ff',36);hit(o,(e.k.hurt||1)+2,{from:e,soft:1,pierce:1,k:220})}
function slash(p0,p1,h){const a0={x:p0.x,y:p0.y},a1={x:p1.x,y:p1.y};fx.push({t:0,block:1,step(dt){this.t+=dt;return this.t<.32},over(g){const q=1-this.t/.32,L=dist(a0,a1);g.save();g.translate(a0.x,a0.y-70);g.rotate(Math.atan2(a1.y-a0.y,a1.x-a0.x));for(const[w,c]of[[46,INK],[34,tint(h)],[16,'#fff']]){g.fillStyle=c;g.beginPath();g.moveTo(-20,0);g.quadraticCurveTo(L*.5,-w*q-(c===INK?6:0),L+40,0);g.quadraticCurveTo(L*.5,w*q*.4,-20,0);g.fill()}g.restore()}})}
const tint=h=>h.els.length?EL[h.els[0]].c:'#ffffff';

/* ---------- attacks: the picture. Damage always follows the plan ---------- */
const ATT={
  blit(e,h,P){const p=beside(e);dashTo(p.x,p.y,.2,()=>{hero.punch=.3;puff(e.x,e.y,e.boss?170:88*e.s,mods.mega?95:46,'#fff');P.forEach(q=>strike(q,0,h,{soft:1,push:520,launch:q.f===e}));kick(8);sfx.punch()})},
  boom(e,h,P){const seen=new Set;sfx.boom();kick(10);const c=[tint(h),'#ffffff',h.els[1]?EL[h.els[1]].c:'#ffe21f'];fx=fx.filter(s=>!(s.shot&&dist(s,hero)<360));fx.push({t:0,block:1,step(dt){this.t+=dt;const r=this.t*760;P.forEach(q=>{if(!seen.has(q)&&(dist(q.f,hero)<r+20||r>350)){seen.add(q);strike(q,0,h,{k:260})}});return r<380},under(g){for(let i=0;i<3;i++){const r=this.t*760-i*46;if(r<=0)continue;for(const[w,cc]of[[26,INK],[15,c[i]]]){g.lineWidth=w;g.strokeStyle=cc;g.beginPath();g.ellipse(hero.x,hero.y,r,r*.8,0,0,TAU);g.stroke()}}}})},
  hot(e,h,P){let n=0;const most=Math.max(...P.map(p=>p.hits.length));for(let i=0;i<most;i++)for(const p of P)if(i<p.hits.length)homing(p,i,h,n++,66,620,0)},
  cats(e,h,P){let n=0;sfx.meow();const most=Math.max(...P.map(p=>p.hits.length));for(let i=0;i<most;i++)for(const p of P)if(i<p.hits.length)homing(p,i,h,n++,80,520,1)},
  lava(e,h,P){sfx.boom();const c=[tint(h),h.els.includes('fire')?'#ffd21f':'#ffffff'];for(let i=0;i<9;i++){const to=i?{x:clamp(e.x+rnd(120,-120),40,W-40),y:clamp(e.y+rnd(90,-90),200,Hh-30)}:{x:e.x,y:e.y};lob(hero.x,hero.y,130,to,.42,g=>{g.fillStyle=c[0];g.strokeStyle=INK;g.lineWidth=5;g.beginPath();g.arc(0,0,17,0,TAU);g.stroke();g.fill();g.fillStyle=c[1];g.beginPath();g.arc(-3,-4,8,0,TAU);g.fill()},(x,y)=>{sfx.land();puddle(x,y,c)},i*.04)}at(.46,()=>{P.forEach(q=>strike(q,0,h));kick(9)})},
  sword(e,h,P){const p0={x:hero.x,y:hero.y},p1=swordEnd(e);dashTo(p1.x,p1.y,.2,()=>{kick(9);hiss(.2,6000,.25,0,1500);P.forEach(q=>strike(q,0,h,{from:p0}));slash(p0,p1,h)})},
  squid(e,h,P){hiss(.5,300,.3);const c=tint(h);P.forEach((q,i)=>{const f=q.f,bx=f.x,by=f.y+8,lift=!f.boss;let done=0;fx.push({t:-i*.07,block:1,y:by+1,step(dt){this.t+=dt*1.25;const t=this.t;if(lift&&!f.dead)f.z=t<.25?0:t<.6?(t-.25)/.35*120:t<.75?(1-(t-.6)/.15)*120:0;if(t>.75&&!done){done=1;if(lift)f.z=0;kick(9);puff(f.x,f.y,20,44,'#fff');strike(q,0,h,{k:0});if(!f.dead)calm(f)}return t<1},body(g){if(this.t<0)return;const t=this.t,up=clamp(t/.22,0,1)*(t>.8?clamp((1-t)/.2,0,1):1),ht=(f.boss?150:70)*up+(lift?f.z:0);for(const s of[-1,1]){g.lineCap='round';for(const[w,cc]of[[30,INK],[20,c]]){g.lineWidth=w*up+1;g.strokeStyle=cc;g.beginPath();g.moveTo(bx+s*44,by+4);g.bezierCurveTo(bx+s*70,by-ht*.5,bx+s*46,by-ht,bx-s*20,by-ht);g.stroke()}g.fillStyle='#ffe07a';for(let k=.25;k<1;k+=.22){g.beginPath();g.arc(bx+s*lerp(50,34,k),by-ht*k*.86,4*up,0,TAU);g.fill()}}g.lineCap='butt'}})})},
  pizza(e,h,P,big){const a=ang(hero,e),c=Math.cos(a),s=Math.sin(a),L=pizzaLen(e)+(big?60:0),o={x:hero.x,y:hero.y},seen=[new Set,new Set];sfx.whoosh();fx.push({x:o.x,y:o.y,t:0,block:1,step(dt){this.t+=dt;const p=this.t/.85,f=Math.sin(p*Math.PI)*L,q=Math.sin(p*TAU)*34,leg=p>.5?1:0;this.x=o.x+c*f-s*q;this.y=o.y+s*f+c*q;P.forEach(r=>{for(let l=0;l<=leg;l++)if(!seen[l].has(r)&&(l<leg||p>=1||dist(r.f,this)<(big?125:80))){seen[l].add(r);strike(r,l,h,{from:o,k:60})}});return p<1},over(g){g.fillStyle='rgba(21,18,15,.28)';g.beginPath();g.ellipse(this.x,this.y,46,18,0,0,TAU);g.fill();g.save();g.translate(this.x,this.y-66);spr(g,h,big?250:150,this.t*15);g.restore()}})},
  wave(e,h,P){const a=ang(hero,e),c=Math.cos(a),s=Math.sin(a),o={x:hero.x,y:hero.y},seen=new Set;hiss(.9,500,.4,0,1800);fx.push({t:0,block:1,step(dt){this.t+=dt;const f=this.t*900;P.forEach(p=>{const u=(p.f.x-o.x)*c+(p.f.y-o.y)*s;if(u<f&&!seen.has(p)){seen.add(p);strike(p,0,h,{from:o,push:900})}});fx.forEach(q=>{if(q.shot)q.t=99});return f<Math.max(620,W*.7)},over(g){const f=this.t*900,n=7;[...Array(n)].map((_,i)=>{const v=(i-(n-1)/2)*62,lag=Math.abs(v)*.35;return{x:o.x+c*(f-lag)-s*v,y:o.y+s*(f-lag)+c*v,i}}).sort((p,q)=>p.y-q.y).forEach(p=>{const b=Math.sin(this.t*11+p.i)*8;g.save();g.translate(p.x,p.y-52+b);if(c<0)g.scale(-1,1);g.fillStyle=INK;g.fillRect(-55,-55,110,110);g.imageSmoothingEnabled=false;g.drawImage(artOf(h),-50,-50,100,100);g.restore()})}})},
  laser(e,h,P){const a=ang(hero,e),o={x:hero.x,y:hero.y},p1=edge(a,1500);let done=0;tone(1400,.5,{to:160,v:.12,w:'sawtooth'});fx.push({t:0,block:1,step(dt){this.t+=dt;if(this.t>.1&&!done){done=1;kick(10);hiss(.35,3000,.3);P.forEach(q=>strike(q,0,h,{from:o}))}return this.t<.5},over(g){const q=this.t<.1?this.t/.1:this.t>.34?1-(this.t-.34)/.16:1;g.save();g.translate(o.x,o.y-118);g.rotate(Math.atan2(p1.y-o.y,p1.x-o.x));for(const[w,c]of[[64,INK],[50,tint(h)],[20,'#fff']]){g.fillStyle=c;g.fillRect(30,-w/2*q,1700,w*q)}g.restore()}})},
  cloud(e,h,P){const pts=[{x:hero.x,y:hero.y-120},...P.map(p=>({x:p.f.x,y:p.f.y-80}))],jag=pts.slice(1).map((b,i)=>{const a=pts[i],l=[];for(let k=0;k<=7;k++)l.push([lerp(a.x,b.x,k/7)+(k%7?rnd(22,-22):0),lerp(a.y,b.y,k/7)+(k%7?rnd(22,-22):0)]);return l});P.forEach((q,i)=>at(.12+i*.13,()=>{hiss(.12,7000,.3,0,900);kick(6);strike(q,0,h)}));fx.push({t:0,block:1,step(dt){this.t+=dt;return this.t<.62},over(g){g.lineJoin='round';jag.forEach((l,i)=>{if(this.t<.06+i*.13)return;for(const[w,c]of[[24,INK],[14,tint(h)],[5,'#fff']]){g.lineWidth=w;g.strokeStyle=c;g.beginPath();l.forEach(p=>g.lineTo(...p));g.stroke()}})}})},
  psy(e,h,P){const o=P[1]&&P[1].f,m=e.boss?o:e,n=e.boss?e:o;tone(240,.4,{to:900,v:.07,w:'sine'});if(!m){at(.2,()=>{puff(e.x,e.y,120,80,tint(h));strike(P[0],0,h)});return}
    const x0=m.x,y0=m.y,to=n?{x:n.x+(x0<n.x?-50:50),y:n.y}:{x:x0<hero.x?60:W-60,y:y0};fx.push({t:0,block:1,step(dt){this.t+=dt;const p=clamp((this.t-.22)/.24,0,1);m.z=this.t<.22?this.t/.22*110:110*(1-p*p);m.x=lerp(x0,to.x,p);m.y=lerp(y0,to.y,p);if(p<1)return true;m.z=0;kick(12);sfx.boom();puff(to.x,to.y,60,80,tint(h));P.forEach(q=>strike(q,0,h,{k:120}));return false},over(g){g.strokeStyle=tint(h);g.lineWidth=7;for(let i=0;i<3;i++){g.beginPath();g.ellipse(m.x,m.y-m.z-70,60+i*14,22+i*6,T*4+i,0,TAU);g.stroke()}}})},
  tree(e,h,P){P.forEach(p=>{const f=p.f;fx.push({t:0,block:1,step(dt){this.t+=dt;return this.t<.6},over(g){const n=6;for(let i=0;i<n;i++){const q=clamp(this.t*2.6-i*.13,0,1);if(q<=0||q>=1)continue;const x=lerp(f.x,hero.x,q),y=lerp(f.y-70,hero.y-90,q)-Math.sin(q*Math.PI)*60;drawEl(g,'earth',x,y,15)}}})});at(.15,()=>{P.forEach(q=>strike(q,0,h,{k:60}))});at(.5,()=>{heal(.5)})}
};
/* ---------- secret remixes: the pictures ---------- */
const tile=(g,h,x,y,s,f=1)=>{g.save();g.translate(x,y);g.scale(f,1);g.fillStyle=INK;g.fillRect(-s/2-5,-s/2-5,s+10,s+10);g.imageSmoothingEnabled=false;g.drawImage(artOf(h),-s/2,-s/2,s,s);g.restore()};
const shadow=(g,x,y,r)=>{g.fillStyle='rgba(21,18,15,.28)';g.beginPath();g.ellipse(x,y,r,r*.38,0,0,TAU);g.fill()};
const hoops=(x,y,cs,sp,max,gap=46)=>fx.push({t:0,block:1,step(dt){this.t+=dt;return this.t*sp<max},under(g){cs.forEach((c,i)=>{const r=this.t*sp-i*gap;if(r>0)for(const[w,q]of[[26,INK],[15,c]]){g.lineWidth=w;g.strokeStyle=q;g.beginPath();g.ellipse(x,y,r,r*.8,0,0,TAU);g.stroke()}})}});
const cols3=h=>[tint(h),'#ffffff',h.els[1]?EL[h.els[1]].c:'#ffe21f'];
const each=(P,t0,gap,fn)=>P.forEach((p,i)=>at(t0+i*gap,()=>fn(p,i)));
const rays=(h,P,A,w,t0=.1,off=30,cs)=>{let done=0;const o={x:hero.x,y:hero.y};tone(1400,.5,{to:160,v:.1,w:'sawtooth'});fx.push({t:0,block:1,step(dt){this.t+=dt;if(this.t>t0&&!done){done=1;kick(10);hiss(.35,3000,.28);P.forEach(q=>strike(q,0,h,{from:o}))}return this.t<t0+.42},over(g){const q=this.t<t0?this.t/t0:this.t>t0+.26?1-(this.t-t0-.26)/.16:1;A.forEach((a,i)=>{g.save();g.translate(o.x,o.y-100);g.rotate(a);for(const[k,c]of[[w,INK],[w-14,cs?cs[i%cs.length]:tint(h)],[w*.3,'#fff']]){g.fillStyle=c;g.fillRect(off,-k/2*q,1700,k*q)}g.restore()})}})};
/* pulls everyone in the plan into a pile, then hits them */
const gather=(c,P,dur,lift,cb)=>{const S=P.filter(p=>!p.f.boss).map((p,i,l)=>({f:p.f,x:p.f.x,y:p.f.y,a:i/l.length*TAU}));fx.push({t:0,block:1,step(dt){this.t+=dt;const p=clamp(this.t/dur,0,1),q=p*p*(3-2*p);S.forEach(s=>{if(s.f.dead)return;const r=S.length>1?56:0,tx=c.x+Math.cos(s.a+(1-q)*2)*r,ty=c.y+Math.sin(s.a+(1-q)*2)*r*.7;s.f.x=lerp(s.x,tx,q);s.f.y=lerp(s.y,ty,q);s.f.z=lift?Math.sin(p*Math.PI)*lift:0;inB(s.f)});if(p<1)return true;S.forEach(s=>s.f.z=0);cb();return false}})};
const SHOW={
  swarm(e,h,P){let n=0;const c=W_[h.c],cat=c.sp==='Gato',most=Math.max(...P.map(p=>p.hits.length));if(cat)sfx.meow();for(let i=0;i<most;i++)for(const p of P)if(i<p.hits.length)homing(p,i,h,n++,c.sp?70:62,600,cat?1:0)},
  tsunami(e,h,P){const seen=new Set,o={x:hero.x,y:hero.y};hiss(1.1,500,.45,0,1900);sfx.boom();fx=fx.filter(s=>!s.shot);fx.push({t:0,block:1,step(dt){this.t+=dt;const r=this.t*1150;P.forEach(q=>{if(!seen.has(q)&&dist(q.f,o)<r){seen.add(q);strike(q,0,h,{from:o})}});return r<1150},over(g){const r=this.t*1150;[...Array(16)].map((_,i)=>({x:o.x+Math.cos(i/16*TAU)*r,y:o.y+Math.sin(i/16*TAU)*r*.85,i})).sort((a,b)=>a.y-b.y).forEach(p=>tile(g,h,p.x,p.y-48+Math.sin(this.t*12+p.i)*9,96,Math.cos(p.i/16*TAU)<0?-1:1))}})},
  stampede(e,h,P){const seen=new Set,dir=hero.x<W/2?1:-1,rows=Math.max(3,Math.round((Hh-190)/110));let st=0;fx.push({t:0,block:1,step(dt){this.t+=dt;const f=this.t*1500;if(this.t-st>.09){st=this.t;kick(8);tone(70,.1,{to:40,v:.2,w:'sine'})}P.forEach(q=>{const u=dir>0?q.f.x:W-q.f.x;if(!seen.has(q)&&u<f-90){seen.add(q);strike(q,0,h,{from:{x:q.f.x-dir*90,y:q.f.y},k:320})}});return f<W+420},over(g){for(let i=0;i<rows;i++){const u=this.t*1500-(i%3)*130-60,x=dir>0?u:W-u,y=235+i*(Hh-265)/(rows-1);shadow(g,x,y,56);tile(g,h,x,y-62-Math.abs(Math.sin(this.t*17+i))*22,118,-dir)}}})},
  lasercats(e,h,P){const T4=raysFor(W_[h.c],e),o={x:hero.x,y:hero.y};sfx.meow();rays(h,P,T4,52,.2,95);fx.push({t:0,block:1,step(dt){this.t+=dt;return this.t<.62},over(g){const k=Math.min(1,this.t/.14);T4.forEach(a=>{const x=o.x+Math.cos(a)*84*k,y=o.y+Math.sin(a)*70*k;g.save();g.translate(x,y-100);g.scale(Math.cos(a)<0?-1:1,1);spr(g,h,96);g.restore()})}})},
  scream(e,h,P){tone(900,.7,{to:240,v:.12,w:'sawtooth'});tone(1130,.7,{to:310,v:.08,w:'sawtooth'});kick(14);ATT.boom(e,h,P)},
  blade(e,h,P){const p0={x:hero.x,y:hero.y},p1=swordEnd(e);ATT.sword(e,h,P);at(.42,()=>dashTo(p0.x,p0.y,.18,()=>{hiss(.2,6000,.25,0,1500);kick(9);slash(p1,p0,h);P.forEach(q=>strike(q,1,h,{from:p1}))}))},
  whirl(e,h,P){const c={x:e.x,y:e.y};hiss(.7,400,.35,0,1500);fx.push({t:0,block:1,step(dt){this.t+=dt;return this.t<.62},under(g){const s=Math.min(1,this.t*5)*Math.min(1,(.62-this.t)*8);for(let i=4;i>0;i--){g.save();g.translate(c.x,c.y);g.rotate(this.t*(9-i));for(const[w,q]of[[24,INK],[14,i%2?tint(h):'#fff']]){g.lineWidth=w;g.strokeStyle=q;g.beginPath();g.ellipse(0,0,i*44*s,i*34*s,0,0,TAU*.82);g.stroke()}g.restore()}}});gather(c,P,.48,0,()=>{kick(11);sfx.boom();puff(c.x,c.y,40,120,tint(h));P.forEach(q=>strike(q,0,h,{k:0}))})},
  saucer(e,h,P){const c={x:e.x,y:e.y};tone(300,.9,{to:900,v:.07,w:'sine'});tone(306,.9,{to:910,v:.07,w:'sine'});gather(c,P,.7,64,()=>{kick(11);sfx.land();P.forEach(q=>strike(q,0,h,{k:0}))});fx.push({t:0,block:1,step(dt){this.t+=dt;return this.t<.86},over(g){const k=Math.min(1,this.t/.16)*Math.min(1,(.86-this.t)/.12),y=Math.max(70,c.y-285*k);g.globalAlpha=.42*k;g.fillStyle='#fff2a0';g.beginPath();g.moveTo(c.x-50,y);g.lineTo(c.x+50,y);g.lineTo(c.x+150,c.y+20);g.lineTo(c.x-150,c.y+20);g.closePath();g.fill();g.globalAlpha=1;g.fillStyle='#8b98a5';g.strokeStyle=INK;g.lineWidth=7;g.beginPath();g.ellipse(c.x,y,120,32,0,0,TAU);g.fill();g.stroke();for(let i=-2;i<3;i++){g.fillStyle=i%2?'#ffe21f':'#ff4433';g.beginPath();g.arc(c.x+i*42,y+6,8,0,TAU);g.fill();g.stroke()}tile(g,h,c.x,y-46,74)}})},
  burger(e,h,P){ATT.pizza(e,h,P,1)},
  burglar(e,h,P){sfx.meow();each(P,.02,.05,p=>{const f=p.f,x0=hero.x,y0=hero.y;let d=0;fx.push({t:0,block:1,step(dt){this.t+=dt;if(this.t>.3&&!d){d=1;puff(f.x,f.y,70*f.s,34,'#fff');strike(p,0,h,{k:50})}return this.t<.42},over(g){const q=Math.min(1,this.t/.3),x=lerp(x0,f.x,q),y=lerp(y0,f.y,q);shadow(g,x,y,20);g.save();g.translate(x,y-50-Math.sin(q*Math.PI)*110);g.scale(f.x<x0?-1:1,1);spr(g,h,84);g.restore()}})})},
  ride(e,h,P){tone(90,.9,{to:260,v:.12,w:'sawtooth'});const L=P.map(p=>p.f),go=i=>{if(i>=P.length){return}const p=beside(L[i]);dashTo(p.x,p.y,.12,()=>{puff(L[i].x,L[i].y,60,60,tint(h));kick(7);strike(P[i],0,h,{k:240});hero.punch=.2;go(i+1)})};go(0);fx.push({t:0,step(dt){this.t+=dt;return hero.dash||this.t<.1},over(g){const f=hero.face;shadow(g,hero.x,hero.y,62);tile(g,h,hero.x,hero.y-hero.z-40,86,f)}})},
  sashimi(e,h,P){const o={x:hero.x,y:hero.y},A=raysFor(W_[h.c],e),seen=new Set;hiss(.4,6000,.25,0,1500);fx.push({t:0,block:1,step(dt){this.t+=dt;const r=this.t*1700;P.forEach(q=>{if(!seen.has(q)&&dist(q.f,o)<r+30){seen.add(q);kick(6);strike(q,0,h,{from:o})}});return r<1150},over(g){const r=this.t*1700;A.forEach(a=>{g.save();g.translate(o.x,o.y-72);g.rotate(a);for(const[w,c]of[[40,INK],[28,tint(h)],[12,'#fff']]){g.fillStyle=c;g.beginPath();g.moveTo(Math.max(20,r-420),0);g.quadraticCurveTo(r-120,-w,r+20,0);g.quadraticCurveTo(r-120,w,Math.max(20,r-420),0);g.fill()}g.translate(r,0);spr(g,h,104,Math.PI/4);g.restore()})}})},
  crash(e,h,P){tone(520,.5,{to:60,v:.14});tone(260,.6,{to:40,v:.14,at:.1});hoops(hero.x,hero.y,['#2b4bff','#ffffff','#2b4bff'],1500,1300);each(P,.12,.05,q=>{const f=q.f;strike(q,0,h,{k:0});fx.push({t:0,step(dt){this.t+=dt;return this.t<.75},over(g){const k=Math.min(1,this.t/.1);tile(g,h,f.x,f.y-(f.z||0)-112*f.s,86*f.s*k)}})})},
  heat(e,h,P){sfx.boom();hiss(.9,900,.3);fx.push({t:0,block:1,step(dt){this.t+=dt;return this.t<.8},over(g){const k=Math.min(1,this.t/.2)*Math.min(1,(.8-this.t)/.15),x=W/2,y=130*k-60*(1-k);g.save();g.translate(x,y);g.rotate(this.t*.8);for(let i=0;i<12;i++){g.rotate(TAU/12);g.fillStyle=i%2?'#ffe21f':'#ff8a1f';g.strokeStyle=INK;g.lineWidth=5;g.beginPath();g.moveTo(72,-18);g.lineTo(138,0);g.lineTo(72,18);g.closePath();g.fill();g.stroke()}g.restore();tile(g,h,x,y,112)}});each(P,.24,.05,q=>{puff(q.f.x,q.f.y,50*q.f.s,54,'#ff8a1f');strike(q,0,h,{k:0})})},
  slap(e,h,P){let d=0;const dir=hero.x<e.x?1:-1;sfx.whoosh();fx.push({t:0,block:1,step(dt){this.t+=dt;if(this.t>.24&&!d){d=1;kick(20);sfx.boom();puff(e.x,e.y,80*e.s,130,'#ffe21f');strike(P[0],0,h,{k:900})}return this.t<.5},over(g){const q=clamp(this.t/.24,0,1),a=-1.5*(1-q*q),o=this.t>.38?1-(this.t-.38)/.12:1;g.save();g.globalAlpha=o;g.translate(e.x-dir*60,e.y+30);g.rotate(a*dir);g.scale(dir,1);g.translate(40,-190);spr(g,h,330);g.restore()}})},
  disco(e,h,P){const A=raysFor(W_[h.c],e);[523,659,784,1047].forEach((f,i)=>tone(f,.12,{at:i*.08,v:.07}));rays(h,P,A,46,.22,60,['#ff4fa3','#ffe21f','#35c2ff','#7dff9a']);fx.push({t:0,block:1,step(dt){this.t+=dt;return this.t<.66},over(g){g.save();g.translate(hero.x,hero.y-112);spr(g,h,150*Math.min(1,this.t/.12),this.t*3);g.restore()}})},
  grow(e,h,P){ATT.laser(e,h,P);P.slice(0,3).forEach(p=>{const x0=p.f.x,y0=p.f.y;fx.push({t:-.25,block:1,step(dt){this.t+=dt;return this.t<.55},over(g){for(let i=0;i<5;i++){const q=clamp(this.t*2.4-i*.13,0,1);if(q>0&&q<1)drawEl(g,'earth',lerp(x0,hero.x,q),lerp(y0-70,hero.y-90,q)-Math.sin(q*Math.PI)*60,15)}}})});at(.6,()=>{
    const before=hero.hp;
    heal(Math.min(1.5,W_[h.c].per*P.length));
    if(run.trial==='grow'&&!run.trialMiss&&hero.hp-before>=1&&foes.filter(f=>f.trialMark&&f.trialHits>0).length===2)run.connected=true;
  })},
  bagel(e,h,P){each(P,.02,.08,q=>{const f=q.f;let d=0;fx.push({t:0,block:1,step(dt){this.t+=dt;if(this.t>.26&&!d){d=1;sfx.land();kick(5);strike(q,0,h,{k:0})}return this.t<.5},over(g){const p=Math.min(1,this.t/.26),y=f.y-(f.z||0)-lerp(420,50*f.s,p*p);g.save();g.translate(f.x,y);g.scale(1,p<1?1:.62);spr(g,h,150*f.s);g.restore()}})})},
  socks(e,h,P){hiss(.6,1500,.25);each(P,.02,.06,q=>{const f=q.f;let d=0;fx.push({t:0,block:1,step(dt){this.t+=dt;if(this.t>.32&&!d){d=1;kick(5);strike(q,0,h,{k:60})}return this.t<.62},over(g){const k=Math.min(1,this.t/.1)*Math.min(1,(.62-this.t)/.1),y=f.y-250*f.s;for(let i=0;i<6;i++){const p=(this.t*2.6+i*.37)%1,x=f.x+((i*37)%90)-45;g.save();g.translate(x,lerp(y+30,f.y-20,p));g.rotate(.5+i);g.globalAlpha=k;for(const[w,c]of[[17,INK],[9,i%2?tint(h):'#fff']]){g.lineCap='round';g.lineJoin='round';g.lineWidth=w;g.strokeStyle=c;g.beginPath();g.moveTo(0,-14);g.lineTo(0,6);g.lineTo(11,11);g.stroke()}g.restore()}g.globalAlpha=1;g.save();g.translate(f.x,y);spr(g,h,120*k);g.restore()}})})},
  melon(e,h,P){for(let i=0;i<8;i++){const a=i/8*TAU,to={x:clamp(hero.x+Math.cos(a)*230,40,W-40),y:clamp(hero.y+Math.sin(a)*190,200,Hh-30)};lob(hero.x,hero.y,130,to,.36,(g,t)=>{spr(g,h,70,t*9)},(x,y)=>{puff(x,y,14,50,'#ff5a6e');sfx.land()},i*.02)}ATT.boom(e,h,P)},
  brain(e,h,P){ATT.cloud(e,h,P)},
  hypno(e,h,P){tone(220,1,{to:440,v:.08,w:'sine'});tone(224,1,{to:452,v:.08,w:'sine'});hoops(hero.x,hero.y,['#8d5ad8','#7dff9a','#8d5ad8','#7dff9a'],1100,1250,70);fx.push({t:0,block:1,step(dt){this.t+=dt;return this.t<.8},over(g){const k=Math.min(1,this.t/.14)*Math.min(1,(.8-this.t)/.12);tile(g,h,hero.x,hero.y-112,(130+Math.sin(this.t*12)*8)*k)}});each(P,.2,.06,q=>strike(q,0,h,{k:0}))},
  heart(e,h,P){let d=0;const x0=e.x,y0=e.y;fx.push({t:0,block:1,step(dt){this.t+=dt;if(this.t>.14&&!d){d=1;sfx.rip();kick(12);puff(x0,y0,90*e.s,70,'#ff4433');strike(P[0],0,h,{k:120})}return this.t<.66},over(g){if(this.t<.14)return;const q=clamp((this.t-.14)/.42,0,1),b=1+Math.sin(this.t*24)*.1;g.save();g.translate(lerp(x0,hero.x,q),lerp(y0-90,hero.y-110,q)-Math.sin(q*Math.PI)*90);spr(g,h,110*b);g.restore()}})}
};
for(const k in SEC)ATT[k]=(e,h,P)=>{SHOW[SEC[k].fx](e,h,P);if(SEC[k].heal)at(.55,()=>heal(SEC[k].heal))};
function heal(n){hero.hp=Math.min(run.max,hero.hp+n);sfx.heal();word(hero.x,hero.y-205,'+'+(n===.5?'½':n),'#7dff9a',38);hud()}
function homing(p,i,h,n,size,sp,cat){let a=ang(hero,p.f)+(n-2)*.5;const f=p.f;fx.push({x:hero.x,y:hero.y,t:-n*.06,f:1,block:1,step(dt){this.t+=dt;if(this.t<0)return true;if(f.dead)return false;let d=ang(this,f)-a;d=Math.atan2(Math.sin(d),Math.cos(d));a+=clamp(d,-9*dt,9*dt)*(1.4+this.t*5);this.f=Math.cos(a)<0?-1:1;this.x+=Math.cos(a)*sp*dt;this.y+=Math.sin(a)*sp*dt;if(dist(this,f)<(f.boss?90:44)||this.t>1.1){puff(f.x,f.y,60,26,cat?'#ffffff':'#ffb52e');strike(p,i,h,{soft:1,k:60});if(cat&&!f.dead){f.tm=Math.max(0,f.tm-1);f.cool+=1}return false}return true},over(g){if(this.t<0)return;g.fillStyle='rgba(21,18,15,.25)';g.beginPath();g.ellipse(this.x,this.y,20,8,0,0,TAU);g.fill();g.save();if(cat){g.translate(this.x,this.y-34-Math.abs(Math.sin(this.t*13))*34);g.scale(this.f,1);spr(g,h,size,Math.sin(this.t*13)*.25)}else{g.translate(this.x,this.y-70);spr(g,h,size,a-.75)}g.restore()}});if(!cat)tone(500+n*70,.07,{at:n*.06,v:.05})}
function puddle(x,y,c){let age=0,tk=0;fx.push({t:0,step(dt,ed){this.t+=dt;age+=ed;tk+=ed;if(tk>=1){tk-=1;live().forEach(f=>{if(dist(f,{x,y})<54&&f.pud!==actId&&f.st!=='glitch'){f.pud=actId;hit(f,1,{soft:1,k:0})}})}return age<2},under(g){const s=Math.min(1,this.t*7)*(age>1.7?(2-age)/.3:1);g.fillStyle=INK;g.beginPath();g.ellipse(x,y,50*s,34*s,0,0,TAU);g.fill();g.fillStyle=c[0];g.beginPath();g.ellipse(x,y,44*s,29*s,0,0,TAU);g.fill();g.fillStyle=c[1];g.beginPath();g.ellipse(x-6,y-2,24*s,14*s,0,0,TAU);g.fill()}})}
function throwHead(h,e){sfx.whoosh();const to={x:e.x,y:e.y};lob(hero.x,hero.y,130,to,.38,(g,t)=>{g.rotate(t*13);tv(g,h,.9,{acc:'ant'})},(x,y)=>{shards(x,y,30,h,1.2);const v=area(to,140+mods.bomb);puff(x,y,20,(140+mods.bomb)*.95,'#ff8a1f');kick(12);sfx.boom();v.forEach(f=>hit(f,calc(3+mods.bombd,h,f),{els:h.els,from:to,k:300,pierce:1}));word(x,y-120,'Kaboom!','#ffe21f',42)})}
function wear(h,from){const old=hero.head,remix=old.c!=='blit'&&old.n>0&&from!=='loot';
  hero.head=remix?fuse(old,h):{...h,n:from==='loot'?h.n:chargesFor(h.c)};hero.pop=.35;remix?sfx.remix():sfx.rip();if(remix){run.remixed++;if(!run.trial)HUB.award('first-remix')}const c=hero.head.c,s=remix&&W_[c].sec;
  if(s&&!run.trial){HUB.secret(c);run.secrets=(run.secrets||0)+1;run.score+=300;if(!cfg.found[c]){discover(c);banner(W_[c].n+'!','Secret remix. '+W_[c].d);return}}
  word(hero.x,hero.y-215,remix?nameOf(hero.head)+'!':'Rip!','#ffe21f',s?50:remix?38:46)}
function ripHead(e){const p=beside(e),old=hero.head,q=oldHead(e);dashTo(p.x,p.y,.22,()=>{
  if(e.boss){e.dead=1;run.score+=1500;shards(e.x,e.y,150*e.s,e.head,3);for(let i=0;i<6;i++)puff(e.x+rnd(120,-120),e.y,rnd(300),90,pick(['#ffe21f','#ff8a1f','#fff']));kick(18);sfx.rip();sfx.boom();word(e.x,e.y-190*e.s,'Ripped!','#ffe21f',64);run.ripped++;return}
  hero.punch=.3;takeHead(e);if(q)throwHead(old,q);hud()})}
function takeHead(e){if(run.trial==='catfood'&&e.trialMark&&e.trialSoftened){run.trialCount=(run.trialCount||0)+1;run.connected=run.trialCount===2;}if(run.trial==='bagel'&&!e.trialMark&&run.trialBagelReady&&run.trialBagelLoose&&run.turns===3&&foes.filter(f=>f.trialMark&&!f.dead&&f.stun>.001).length===5)run.connected=true;
  if(!run.trial)HUB.award('first-rip');run.ripped++;e.dead=1;chain++;run.score+=150*Math.min(chain,9);charge(12);puff(e.x,e.y,60*e.s,70,'#ffe21f');kick(9);
  bits.push(...[...Array(10)].map(()=>({x:e.x,y:e.y,z:80*e.s,vx:rnd(260,-260),vy:rnd(120,-120),vz:rnd(420,160),c:pick([e.look.coat,e.look.pants,'#8b98a5']),s:rnd(15,8),l:1.1})));
  wear(e.head,e.loot?'loot':'');if(mods.juice)heal(.5);if(mods.shock)others(e).forEach(f=>{if(dist(f,e)<170)hit(f,2,{from:e,soft:1,push:420})});hud()}
const threats=()=>live().some(e=>!e.turned&&(e.st==='wind'||e.st==='aim'))||fx.some(f=>f.shot);
const canDodge=()=>(hero.cd||0)<=0&&WHO[run.who].dodge!==99&&threats();
function dodge(){let best=null,bs=-1e9;for(let i=0;i<20;i++){const a=i/20*TAU,p={x:clamp(hero.x+Math.cos(a)*250,70,W-70),y:clamp(hero.y+Math.sin(a)*210,215,Hh-56)},s=Math.min(500,...live().map(f=>dist(f,p)))+dist(hero,p)*.4;if(s>bs){bs=s;best=p}}
  hero.evade=1;hero.evT=1.05;hero.cd=Math.max(0,(WHO[run.who].dodge??D.cd)-mods.feet)+1;word(hero.x,hero.y-205,'Dodge!','#fff',38);dashTo(best.x,best.y,.3)}
function overload(){run.over=0;kick(18);sfx.boom();sfx.remix();word(hero.x,hero.y-215,'Overload!','#ffe21f',60);fx=fx.filter(f=>!f.shot);const L=live(),seen=new Set;if(hero.head.c!=='blit')hero.head.n=chargesFor(hero.head.c);
  fx.push({t:0,block:1,step(dt){this.t+=dt;const r=this.t*1300;L.forEach(f=>{if(!seen.has(f)&&dist(f,hero)<r){seen.add(f);calm(f);hit(f,2,{soft:1,pierce:1,k:300})}});return r<1300||seen.size<L.length&&r<2400},under(g){const r=this.t*1300;for(const[q,c]of[[1,'#ffe21f'],[.82,'#ffffff'],[.62,'#ff4433']]){g.lineWidth=30;g.strokeStyle=INK;g.beginPath();g.ellipse(hero.x,hero.y,r*q,r*q*.8,0,0,TAU);g.stroke();g.lineWidth=18;g.strokeStyle=c;g.stroke()}}})}
function act(e){
  if(e==='menu')return pauseMenu();
  const a=actionFor(e);const tk=a+(hero.head.tr||'');if(!run.trial)taught[a]=taught[tk]=1;actId++;mode='act';actT=0;budget=1;if(!combatTime())hero.evade=0;run.turns++;if(a!=='dodge')hero.cd=(hero.cd||0)-1;
  if(e.x!==undefined)hero.face=e.x<hero.x?-1:1;
  const h=hero.head;
  if(a==='dodge')dodge();else if(a==='over')overload();
  else if(a==='rip')ripHead(e);
  else if(a==='grab'){const p=beside(e);dashTo(p.x,p.y,.22,()=>{hero.punch=.3;takeHead(e)})}
  else if(a==='throw'){hero.head=bare();throwHead(h,e)}
  else{const use=h.c==='glove'?{...h,c:'laser'}:h;if(a!=='blit'){hero.head.n--;hero.punch=.25;word(hero.x,hero.y-205,W_[a].verb,'#fff',36)}const P=plan(use,e),t=tricksOf(use);ATT[a](e,use,P);if(P.zap){const z=P.zap.f,p=(P.filter(p=>p.main)[0]||P[0]).f;at(.34,()=>bolt(p,z,use))}if(t.includes('ghost')){hero.evade=1;hero.evT=1.05}if(t.includes('tree'))at(.45,()=>heal(.5))}
  hud()}
function ouch(n,from){
  if(hero.evade){word(hero.x,hero.y-190,'Miss!','#fff',34);return}
  if(mods.guard&&!hero.guarded){hero.guarded=1;sfx.clang();word(hero.x,hero.y-200,'Shielded!','#8fd0ff',40);return}
  const d=n*cfg.hurt;hero.hp=Math.max(0,hero.hp-d);chain=0;kick(12);sfx.ouch();puff(hero.x,hero.y,90,44,'#ff4433');word(hero.x,hero.y-200,d?'Ouch!':'Clang!','#ff4433',40);if(from){const a=ang(from,hero);hero.vx+=Math.cos(a)*200;hero.vy+=Math.sin(a)*200}hud()}

/* ---------- the robots' turn ---------- */
const combatTime=()=>run&&run.trial?0:cfg.time;
let PACE=1;
const setPace=()=>{const wait=cfg.sw===1?cfg.scan*3+1.6:4.6;PACE=combatTime()?(combatTime()===1?1/wait:1/(1+wait*.25)):1.6}; /* turns per second. With time running, one enemy move lasts about as long as it takes the arrow to get where you want it */
const missed=e=>{e.open=2+budget;charge(10);word(e.x,e.y-190*e.s,'Missed!','#ffe21f',34);if(mods.counter)hit(e,2,{soft:1,k:0})};
const busy=()=>hero.dash||fx.some(f=>f.block);
function step(dt){
  run.playT+=dt;setPace();
  let ed=0;if(combatTime())ed=dt*PACE;else if(mode==='act'&&actT>.22&&!busy()){ed=Math.min(dt*PACE,budget);budget-=ed;if(budget<1e-4){ed+=budget;budget=0}}
  if(combatTime()&&hero.evade&&(hero.evT-=ed)<=0)hero.evade=0;
  spawnT-=opening>0||live().filter(e=>!e.boss).length<2?dt*3:ed;
  if(queue.length&&spawnT<=0&&(opening>0||alive().filter(e=>!e.boss).length<maxLive)){spawn(queue.shift());opening--;spawnT=opening>0?.5:1}
  const bs=foes.find(e=>e.boss&&!e.dead&&(e.st!=='glitch'||twinUp(e)));
  if(bs&&ed>0){bossT-=ed;if(bossT<=0&&alive().filter(e=>!e.boss).length+queue.length<2+(run.diff>1)+(run.act>1)){queue.push(pick([['walk','walk','fast','bomb'],['walk','shield','fast','bomb'],['walk','hop','shield','bomb','shoot']][run.act]));bossT=[1.8,1.5,1.2][run.act]}}
  hero.punch-=dt;hero.pop-=dt;
  if(hero.dash){const d=hero.dash;d.t+=dt;const p=Math.min(1,d.t/d.dur),q=1-(1-p)*(1-p);hero.x=lerp(d.x0,d.x,q);hero.y=lerp(d.y0,d.y,q);hero.z=Math.sin(p*Math.PI)*36;if(p>=1){hero.dash=null;hero.z=0;d.cb&&d.cb()}}
  else{hero.x+=hero.vx*dt;hero.y+=hero.vy*dt;hero.vx*=Math.exp(-6*dt);hero.vy*=Math.exp(-6*dt);hero.x=clamp(hero.x,60,W-60);hero.y=clamp(hero.y,205,Hh-46)}
  for(const e of foes.slice()){if(e.dead||e.st==='drop'||e.st==='fly')continue;e.flash-=dt;e.slam-=dt;
    const sp=Math.hypot(e.vx,e.vy);e.x+=e.vx*dt;e.y+=e.vy*dt;const bx=e.x,by=e.y;inB(e);
    if((bx!==e.x||by!==e.y)&&sp>420&&e.slam<=0&&!e.boss){e.slam=.6;e.vx*=-.3;e.vy*=-.3;puff(e.x,e.y,70*e.s,38,'#fff');if(e.t!=='bomb'&&e.st!=='glitch'){word(e.x,e.y-200*e.s,'Splat!','#fff',30);hit(e,mods.tide?3:1,{k:0,soft:1,quiet:1})}}
    e.vx*=Math.exp(-4.5*dt);e.vy*=Math.exp(-4.5*dt);
    if(ed>0&&!e.dead)think(e,ed)}
  const L=live().filter(e=>e.st!=='fly');for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j],m=a.boss||b.boss?150:106,dx=b.x-a.x,dy=(b.y-a.y)*1.1,d=Math.hypot(dx,dy)||1;if(d<m){const p=(m-d)*3*dt,x=dx/d*p,y=dy/d*p;if(!a.boss){a.x-=x;a.y-=y;inB(a)}if(!b.boss){b.x+=x;b.y+=y;inB(b)}}}
  if(!hero.dash)for(const f of L)if(!f.boss){const d=dist(f,hero)||1;if(d<98){f.x+=(f.x-hero.x||1)/d*(98-d)*4*dt;f.y+=(f.y-hero.y)/d*(98-d)*4*dt;inB(f)}}
  for(const B of L)if(B.boss)for(const f of L){const dx=f.x-B.x,dy=B.y-f.y,w=88*B.s;if(f!==B&&!f.boss&&dy>0&&dy<205*B.s&&Math.abs(dx)<w){f.x+=(dx<0?-1:1)*(B.x<w+70?1:1)*Math.min(260*dt,w-Math.abs(dx));inB(f)}}
  for(const f of fx.slice())if(!f.step(dt,ed))f.gone=1;fx=fx.filter(f=>!f.gone);
  for(const b of bits){b.l-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.vz-=1300*dt;if(b.z<0){b.z=0;b.vz*=-.35;b.vx*=.6;b.vy*=.6}}bits=bits.filter(b=>b.l>0);
  foes=foes.filter(e=>!e.dead)}
function think(e,ed){
  if(e.st==='glitch'){e.tm+=ed;if((!e.boss&&e.tm>=D.rec-.001)||(e.boss&&twinUp(e)&&e.tm>=3)){if(!e.boss&&(e.back=(e.back||0)+1)>2){word(e.x,e.y-190*e.s,'Burnt out!','#fff',30);burst(e);return}e.st='walk';e.hp=Math.ceil(e.mhp/2);e.tm=0;e.cool=.4;word(e.x,e.y-190*e.s,'Reboot!','#fff',30)}return}
  if(e.burn>0){e.bt+=ed;if(e.bt>=1){e.bt-=1;e.burn--;hit(e,1,{soft:1,k:0});if(e.dead||e.st==='glitch')return}}else e.bt=0;
  if(e.t==='hop'||e.t==='dead'){e.hop+=ed;if(e.hop>=(e.t==='dead'?3:1)-1e-6){e.hop=0;const n=EL[e.head.els[0]].next;e.head={...e.head,els:[n],p:pick(EL[n].pals)};e.flash=.1}}
  if(e.slow>0)e.slow-=ed;
  if(e.open>.001){e.open-=ed;return}if(e.stun>.001){e.stun-=ed;return}
  e.tm+=ed;e.cool-=ed;const d=dist(e,hero),a=ang(e,hero),v=e.v*(e.slow>0?.5:1);e.face=hero.x<e.x?-1:1;
  const go=(an,s)=>{e.x+=Math.cos(an)*v*s*ed;e.y+=Math.sin(an)*v*s*ed;e.walk+=ed*v*.09;inB(e)};
  if(e.st==='walk'){
    if(e.turned){if(e.cool<=0){e.st='wind';e.tm=0}return}
    if(e.t==='medic'){const p=foes.filter(f=>!f.dead&&f!==e&&!f.boss&&(f.st==='glitch'||(f.hp<f.mhp&&f.st!=='drop'&&f.t!=='bomb'))).sort((x,y)=>(y.st==='glitch')-(x.st==='glitch')||dist(x,e)-dist(y,e))[0];if(p&&e.cool<=0&&(e.kits=e.kits??3)>0){e.st='mend';e.tm=0;e.pt=p;sfx.warn()}else if(d<330)go(a+Math.PI,1);return}
    if(e.flee>0){e.flee-=ed;if(d<420)go(a+Math.PI,1);return}
    const far=e.k.far,ranged=e.t==='shoot'||e.t==='eye'||e.k.need;
    if(e.cool<=0&&d<=far+(ranged?60:10)){e.st=ranged?'aim':'wind';e.tm=0;e.took=0;e.move=e.t==='dead'?(e.alt=!e.alt)?'blast':'volley':'';sfx.warn()}
    else if(d>far)go(a,Math.min(1,(d-far)/(v*ed||1)));
  }else if(e.st==='mend'){if(e.pt.dead){e.st='walk';e.cool=.3}else if(e.tm>=2-1e-6){const p=e.pt;e.kits--;p.hp=p.mhp;p.burn=0;if(p.st==='glitch'){p.st='walk';p.tm=0;p.cool=.4}sfx.heal();word(p.x,p.y-190*p.s,'Fixed!','#7dff9a',32);e.st='walk';e.cool=1;e.tm=0}}
  else if(e.tm>=e.wt-1e-6){const was=e.st;e.st='walk';e.tm=0;e.cool=e.boss?1:.6;if(e.turned)return betray(e);
    if(was==='aim'){if(hero.evade)missed(e);if(e.move==='volley'||e.t==='eye')for(const o of[-.26,0,.26])shoot(e,o);else if(e.k.need)roar(e);else shoot(e,0);return}
    if(e.t==='bomb'){if(hero.evade){word(hero.x,hero.y-190,'Miss!','#fff',34);charge(10)}detonate(e);return}
    if(hero.evade){missed(e);return}
    if(d>165*(e.boss?1.4:1)){word(e.x,e.y-190*e.s,'Too far','#fff',26);return}
    e.vx-=Math.cos(a)*(e.boss?0:200);e.vy-=Math.sin(a)*(e.boss?0:200);
    if(e.t==='thief'&&hero.head.c!=='blit'&&hero.head.n>0&&!e.loot){e.head=hero.head;e.loot=1;e.flee=3;e.look.acc='ant';hero.head=bare();hero.pop=.35;sfx.ouch();sfx.rip();word(hero.x,hero.y-205,'Stolen!','#ff4433',46);hud();return}
    ouch(e.k.hurt||1,e)}}
function drops(dt){for(const e of foes)if(!e.dead&&e.st==='drop'){e.z-=dt*1100;if(e.z<=0){e.z=0;e.st='walk';e.tm=0;sfx.land();kick(3)}}}
function shoot(e,off){const a=ang(e,hero)+off;tone(420,.2,{to:200,v:.08});fx.push({shot:1,x:e.x,y:e.y,t:0,step(dt,ed){if(this.t>50)return false;this.x+=Math.cos(a)*300*ed;this.y+=Math.sin(a)*300*ed;if(dist(this,hero)<40){if(hero.evade){if(!this.m){this.m=1;ouch(1,this)}return true}ouch(1,e);return false}return this.x>-40&&this.x<W+40&&this.y>0&&this.y<Hh+60},over(g){g.fillStyle='rgba(21,18,15,.28)';g.beginPath();g.ellipse(this.x,this.y,16,7,0,0,TAU);g.fill();g.fillStyle='#ff4433';g.strokeStyle=INK;g.lineWidth=5;g.beginPath();g.arc(this.x,this.y-70,17,0,TAU);g.fill();g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(this.x-5,this.y-75,5,0,TAU);g.fill()}})}
function roar(e){sfx.boom();kick(16);const c=tint(e.head);let got=0;fx.push({t:0,block:1,step(dt){this.t+=dt;const r=this.t*900;if(!got&&dist(e,hero)<r){got=1;ouch(2,e)}return r<1200},under(g){for(const[w,q]of[[34,INK],[20,c]]){g.lineWidth=w;g.strokeStyle=q;g.beginPath();g.ellipse(e.x,e.y,this.t*900,this.t*720,0,0,TAU);g.stroke()}}})}
