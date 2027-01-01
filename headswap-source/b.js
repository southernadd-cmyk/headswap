
/* ---------- drawing ---------- */
function rr(g,x,y,w,h,r){g.beginPath();g.roundRect(x,y,w,h,r)}
const BF=s=>`400 ${s}px Bungee,Impact,sans-serif`;
function txt(g,t,x,y,c,w=9){g.lineJoin='round';g.lineWidth=w;g.strokeStyle=INK;g.strokeText(t,x,y);g.fillStyle=c;g.fillText(t,x,y)}
function drawEl(g,el,x,y,r){g.save();g.translate(x,y);g.fillStyle='#fff';g.strokeStyle=INK;g.lineWidth=r*.24;g.beginPath();g.arc(0,0,r,0,TAU);g.fill();g.stroke();g.scale(r/14.5,r/14.5);g.translate(-12,-12);g.fillStyle=EL[el].c;g.fill(EL[el].path);g.restore()}
function tv(g,h,s=1,o={}){
  const L=o.look||o,b=h.els.length?EL[h.els[0]].c:h.c==='blit'?'#ffc21a':'#23202a';g.save();g.scale(s,s);g.lineWidth=5;g.strokeStyle=INK;g.lineJoin='round';
  const acc=o.acc||L.acc;
  if(acc==='ears')for(const q of[-1,1]){g.fillStyle=b;g.beginPath();g.moveTo(q*42,-22);g.lineTo(q*37,-60);g.lineTo(q*11,-38);g.closePath();g.fill();g.stroke()}
  else if(acc==='horns')for(const q of[-1,1]){g.fillStyle='#fff';g.beginPath();g.moveTo(q*24,-36);g.quadraticCurveTo(q*34,-66,q*62,-68);g.quadraticCurveTo(q*52,-44,q*42,-26);g.closePath();g.fill();g.stroke()}
  else if(acc==='crown'){g.fillStyle='#ffc21a';g.beginPath();[[-34,-38],[-40,-74],[-18,-56],[0,-80],[18,-56],[40,-74],[34,-38]].forEach(p=>g.lineTo(...p));g.closePath();g.fill();g.stroke()}
  else if(acc==='bolt'){g.fillStyle='#ffe21f';g.beginPath();[[26,-36],[34,-70],[42,-58],[56,-66],[44,-34]].forEach(p=>g.lineTo(...p));g.closePath();g.fill();g.stroke()}
  else if(acc==='fuse'){g.beginPath();g.moveTo(0,-38);g.quadraticCurveTo(2,-62,20,-64);g.stroke();const k=6+Math.sin(T*(cfg.fx?16:4))*2.5;g.fillStyle='#ff8a1f';g.beginPath();g.arc(23,-65,k+5,0,TAU);g.fill();g.fillStyle='#ffe21f';g.beginPath();g.arc(23,-65,k,0,TAU);g.fill()}
  if(acc==='ant'||acc==='cap'){g.beginPath();g.moveTo(-6,-38);g.lineTo(-26,-68);g.moveTo(acc==='cap'?-10:6,-38);g.lineTo(acc==='cap'?-10:24,-64);g.stroke();g.fillStyle='#ff4433';for(const p of acc==='cap'?[[-26,-68]]:[[-26,-68],[24,-64]]){g.beginPath();g.arc(...p,5,0,TAU);g.fill();g.stroke()}}
  g.fillStyle='#5d6670';for(const q of[-1,1]){rr(g,q*46-7,-12,14,26,5);g.fill();g.stroke()}
  g.fillStyle=b;rr(g,-44,-41,88,82,17);g.fill();g.stroke();
  if(h.els[1]){g.save();rr(g,-41.5,-38.5,83,77,15);g.clip();g.fillStyle=EL[h.els[h.els.length-1]].c;g.beginPath();g.moveTo(44,-41);g.lineTo(44,41);g.lineTo(-44,41);g.closePath();g.fill();g.restore()}
  g.fillStyle=INK;rr(g,-36,-34,72,68,9);g.fill();
  g.imageSmoothingEnabled=false;const im=artOf(h);
  g.save();rr(g,-32,-32,64,64,6);g.clip();
  if(o.glitch){const q=Math.floor(T*(cfg.fx?4:1.5));for(let i=0;i<4;i++)g.drawImage(im,0,i*8,32,8,-32+(((q+i)*7)%5-2)*6,-32+i*16,64,16)}else g.drawImage(im,-32,-32,64,64);
  g.fillStyle='rgba(255,255,255,.16)';g.beginPath();g.moveTo(-32,-32);g.lineTo(-8,-32);g.lineTo(-32,2);g.fill();g.restore();
  if(o.flash>0){g.fillStyle='rgba(255,255,255,.75)';rr(g,-44,-41,88,82,17);g.fill()}
  if(acc==='cap'){g.fillStyle='#27406e';g.beginPath();g.moveTo(-14,-39);g.quadraticCurveTo(-10,-68,18,-68);g.quadraticCurveTo(44,-66,46,-39);g.closePath();g.fill();g.stroke();rr(g,28,-47,42,12,6);g.fill();g.stroke()}
  h.els.forEach((e,i)=>drawEl(g,e,-36+i*27,38,14));
  if(h.mix)for(let i=0;i<Math.min(4,h.mix);i++){g.fillStyle='#ffe21f';g.strokeStyle=INK;g.lineWidth=3;g.beginPath();for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,r=k%2?4.500:10;g.lineTo(40-i*17+Math.cos(a)*r,40+Math.sin(a)*r)}g.closePath();g.fill();g.stroke()}
  g.restore()}
const HEAD=1.36,BODY=.64; /* how big the head and body are drawn */
function bot(g,b,o={}){
  const L=b.look,s=(b.s||1)*(o.scale||1),gl=b.st==='glitch',off=b.open>.001||b.stun>.001,z=b.z||0,ph=T*2.2+(b.ph||0),mv=b.dash?1:(b.st==='walk'&&!off?.9:0),sw=Math.sin((b.walk||0)*2)*mv;
  g.fillStyle='rgba(21,18,15,.28)';g.beginPath();g.ellipse(b.x+4*s,b.y+2,(z>0?38/(1+z/200):44)*s,13*s,0,0,TAU);g.fill();
  g.save();g.translate(b.x,b.y-z);g.scale(s*(b.face||1),s);
  const wind=b.st==='wind'?Math.min(1,b.tm/b.wt):0;
  g.rotate(b.dash?.2:gl?Math.sin(T*3)*.1:off?Math.sin(T*4)*.08:-wind*.13+Math.sin(ph)*.015);
  const bob=Math.sin(ph)*2.4;g.lineJoin='round';g.lineCap='round';g.save();g.scale(BODY,BODY);
  if(L.cape){g.fillStyle='#e23b34';g.strokeStyle=INK;g.lineWidth=7;g.beginPath();g.moveTo(-20,-80);g.quadraticCurveTo(-66,-50,-58-sw*6,-10);g.lineTo(6,-18);g.closePath();g.fill();g.stroke()}
  const limb=(x0,y0,x1,y1,w,c)=>{g.lineWidth=w+13;g.strokeStyle=INK;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();g.lineWidth=w;g.strokeStyle=c;g.stroke()};
  const big=b.t==='thief'?20:14,hand=(x,y)=>{g.fillStyle=L.skin;g.strokeStyle=INK;g.lineWidth=7;g.beginPath();g.arc(x,y,big,0,TAU);g.fill();g.stroke()};
  const pu=b.punch>0?1:0,low=gl||off?12:0,back={x:-44+sw*8-wind*30,y:-42+low-wind*14},front=b.dash?{x:74,y:-58}:pu?{x:112,y:-54}:{x:44-sw*8+wind*22,y:-42+low-wind*14};
  limb(-22,-72,back.x,back.y,13,L.coat);hand(back.x,back.y);
  for(const q of[-1,1]){const fx0=q*14+q*sw*13,ly=-9-Math.max(0,q*sw)*11;limb(q*12,-34,fx0,ly,13,L.pants);g.fillStyle='#fff';g.strokeStyle=INK;g.lineWidth=7;rr(g,fx0-13,ly-5,32,17,8);g.fill();g.stroke()}
  g.fillStyle=L.coat;g.strokeStyle=INK;g.lineWidth=7;g.beginPath();g.moveTo(-24,-90);g.lineTo(24,-90);g.quadraticCurveTo(36,-60,L.skirt?44:34,-26);g.lineTo(L.skirt?-44:-34,-26);g.quadraticCurveTo(-36,-60,-24,-90);g.closePath();g.fill();g.stroke();
  g.lineWidth=5;g.beginPath();g.moveTo(4,-82);g.lineTo(5,-30);g.stroke();
  if(L.hero){g.fillStyle='#fff';g.beginPath();g.arc(19,-58,9,0,TAU);g.fill();g.fillStyle='#ffc21a';g.beginPath();g.arc(19,-58,5,0,TAU);g.fill()}
  else if(L.plus){g.fillStyle='#2b9c4a';rr(g,-22,-61,24,9,2);g.fill();rr(g,-14.5,-68.5,9,24,2);g.fill()}
  else{g.strokeStyle=L.trim;g.lineWidth=9;g.beginPath();g.moveTo(-29,-42);g.lineTo(29,-42);g.stroke()}
  limb(22,-72,front.x,front.y,13,L.coat);hand(front.x,front.y);g.restore();
  g.save();g.translate(0,-109+bob);const pp=(b.pop>0?1+Math.sin(b.pop/.35*Math.PI)*.35:1)*HEAD;if((b.face||1)<0)g.scale(-1,1);
  tv(g,o.head||b.head,pp,{look:L,acc:L.acc,glitch:gl,flash:b.flash});g.restore();
  if(b.shield>0){g.fillStyle='#cfdbe6';g.strokeStyle=INK;g.lineWidth=6;rr(g,20,-68,36,62,12);g.fill();g.stroke();g.fillStyle='#5b87b5';rr(g,29,-58,18,15,4);g.fill();g.lineWidth=4;g.stroke()}
  g.restore();
  if(b.burn>0){for(const q of[-1,1]){const k=1.3+Math.sin(T*(cfg.fx?9:3)+q)*.15;g.save();g.translate(b.x+q*42*s,b.y-z-34*s);g.scale(k*1.5,k*1.5);g.translate(-12,-16);g.lineWidth=3;g.strokeStyle=INK;g.stroke(EL.fire.path);g.fillStyle='#ff8a1f';g.fill(EL.fire.path);g.restore()}}
  if(b.stun>.001||b.open>.001){for(let i=0;i<3;i++){const a=T*3+i*TAU/3;star(g,b.x+Math.cos(a)*56*s,b.y-z-176*s+Math.sin(a)*13,11,b.open>.001?'#ffe21f':'#7dff9a')}}
  if(b.slow>0&&!gl){g.fillStyle='#8fd0ff';g.strokeStyle=INK;g.lineWidth=3;for(const q of[-1,1]){g.beginPath();g.ellipse(b.x+q*26*s,b.y+6,18,7,0,0,TAU);g.stroke();g.fill()}}}
function star(g,x,y,r,c){g.fillStyle=c;g.strokeStyle=INK;g.lineWidth=4;g.beginPath();for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,q=k%2?r*.45:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath();g.stroke();g.fill()}
/* Health under the feet, moves left beside the head. In a crowded fight,
   move the affected badges to nearby free space and tether them to the robot. */
function statBadges(g,e){
  if(e.dead||e.st==='drop'||e.st==='fly')return [];
  const y=e.y+(e.boss?30:22),n=Math.min(12,e.hp),out=[];
  const add=(x,y,w,h,draw)=>out.push({x,y,w,h,draw,robot:e});
  if(e.st!=='glitch'&&e.t!=='bomb'){
    if(e.hp>12||e.boss){
      g.font=BF(24);const tw=g.measureText(String(e.hp)).width;
      add(e.x,y+4,Math.max(40,tw+10+(e.shield?44:0)),32,(x,y)=>{g.font=BF(24);txt(g,String(e.hp),x+(e.shield?14:0),y,'#fff',8);if(e.shield)shieldPip(g,x-24,y-2)});
    }else{
      const t=n*13+(e.shield?20:0);
      add(e.x,y,t+12,26,(x,y)=>{g.fillStyle=INK;rr(g,x-t/2-5,y-8,t+10,17,8);g.fill();for(let i=0;i<n;i++){g.fillStyle='#fff';rr(g,x-t/2+(e.shield?20:0)+i*13+1.5,y-4,10,9,3);g.fill()}if(e.shield)shieldPip(g,x-t/2+7,y)});
    }
  }
  let v=0,c='#e8211a',f='#fff';
  if(e.st==='wind'||e.st==='aim'){v=Math.ceil(e.wt-e.tm-.001);if(e.turned)c='#7a3fd0'}else if(e.st==='mend'){v=Math.ceil(2-e.tm-.001);c='#2b9c4a'}else if(e.st==='glitch'){v=e.boss?(twinUp(e)?Math.ceil(3-e.tm-.001):0):Math.ceil(D.rec-e.tm-.001);c='#ffe21f';f=INK}
  if(v>0){
    const urgent=v===1&&c==='#e8211a',r=(urgent?25:20)+(urgent&&cfg.fx?Math.sin(T*6)*2.5:0),size=2*((urgent?28:20)+(e.turned?7:0)+7);
    add(e.x+66*e.s,Math.max(34,e.y-(e.z||0)-154*e.s),size,size,(x,y)=>{
      g.fillStyle=c;g.strokeStyle=INK;g.lineWidth=11;
      if(c==='#ffe21f'){rr(g,x-r+2,y-r+2,r*2-4,r*2-4,9)}
      else if(e.turned){g.beginPath();g.moveTo(x,y-r-7);g.lineTo(x+r+7,y);g.lineTo(x,y+r+7);g.lineTo(x-r-7,y);g.closePath()}
      else{g.beginPath();g.arc(x,y,r,0,TAU)}
      g.stroke();g.lineWidth=4;g.strokeStyle='#fff';g.stroke();g.fill();g.fillStyle=f;g.font=BF(urgent?31:25);g.fillText(v,x,y+2);
    });
  }
  if(e.boss&&e.st==='aim'&&e.k.need){const t=Math.max(0,e.k.need-e.took)+' to stop';g.font=BF(21);add(e.x,y+32,g.measureText(t).width+12,32,(x,y)=>{g.font=BF(21);txt(g,t,x,y,'#ffe21f',8)})}
  if(e.open>.001){g.font=BF(23);add(e.x-68*e.s,e.y-158*e.s,g.measureText('×2').width+12,36,(x,y)=>{g.font=BF(23);txt(g,'×2',x,y,'#ffe21f',8)})}
  return out;
}
function placeStatBadges(badges,w,h,reserved=[]){
  const used=reserved.slice(),gap=5,pad=8;
  const overlaps=(a,b)=>Math.abs(a.cx-b.cx)<(a.w+b.w)/2+gap&&Math.abs(a.cy-b.cy)<(a.h+b.h)/2+gap;
  return badges.map(b=>{
    const {x,y}=b;
    const bounded=(xx,yy)=>({...b,cx:clamp(xx,pad+b.w/2,w-pad-b.w/2),cy:clamp(yy,pad+b.h/2,h-pad-b.h/2)});
    const home=bounded(x,y);
    let p=home;
    if(used.some(q=>overlaps(p,q))){
      // Prefer the closest free position; leave as much of the original scene alone as possible.
      const step=16,candidates=[],seen=new Set();
      const consider=(xx,yy)=>{const q=bounded(xx,yy),key=q.cx+','+q.cy;if(seen.has(key))return;seen.add(key);if(used.every(z=>!overlaps(q,z)))candidates.push(q)};
      for(let r=step;r<=Math.max(w,h)+step&&!candidates.length;r+=step){
        for(let dx=-r;dx<=r;dx+=step){consider(x+dx,y-r);consider(x+dx,y+r)}
        for(let dy=-r+step;dy<r;dy+=step){consider(x-r,y+dy);consider(x+r,y+dy)}
      }
      if(candidates.length)p=candidates.reduce((a,c)=>Math.hypot(c.cx-x,c.cy-y)<Math.hypot(a.cx-x,a.cy-y)?c:a);
    }
    used.push(p);return p;
  })
}
function drawStatBadges(g,positions){
  g.save();g.textAlign='center';g.textBaseline='middle';g.lineCap='round';
  // Draw leader lines first, behind every badge. Unmoved labels keep their familiar appearance.
  for(const p of positions){
    if(Math.hypot(p.cx-p.x,p.cy-p.y)<8)continue;
    const x=clamp(p.x,6,W-6),y=clamp(p.y,6,Hh-6);
    g.beginPath();g.moveTo(x,y);g.lineTo(p.cx,p.cy);g.strokeStyle=INK;g.lineWidth=6;g.stroke();g.strokeStyle='#fff';g.lineWidth=2;g.stroke();
    g.fillStyle='#fff';g.beginPath();g.arc(x,y,3,0,TAU);g.fill();
  }
  for(const p of positions)p.draw(p.cx,p.cy);
  g.restore();
}
function stats(g,e){g.save();g.textAlign='center';g.textBaseline='middle';for(const b of statBadges(g,e))b.draw(clamp(b.x,b.w/2,W-b.w/2),b.y);g.restore()}
function shieldPip(g,x,y){g.fillStyle='#8fd0ff';g.strokeStyle=INK;g.lineWidth=4;g.beginPath();g.moveTo(x-9,y-9);g.lineTo(x+9,y-9);g.quadraticCurveTo(x+9,y+6,x,y+11);g.quadraticCurveTo(x-9,y+6,x-9,y-9);g.closePath();g.stroke();g.fill()}
function preview(g,e){
  const a=actionFor(e),an=ang(hero,e);g.save();g.globalAlpha=.5;g.fillStyle=g.strokeStyle='#fff';
  const disc=(p,r)=>{g.beginPath();g.ellipse(p.x,p.y,r,r*.85,0,0,TAU);g.fill()};
  if(a==='rip'||a==='grab'){const q=a==='rip'&&oldHead(e);if(q)disc(q,140+mods.bomb);if(mods.shock)disc(e,170)}
  else if(a==='throw')disc(e,140+mods.bomb);
  else{const h=W_[a];
    if(h.pre==='all'){g.globalAlpha=.3;g.fillRect(0,0,W,Hh);g.globalAlpha=.5}
    else if(h.pre==='rays')for(const q of raysFor(h,e)){g.save();g.translate(hero.x,hero.y);g.rotate(q);rr(g,20,-h.w,1700,h.w*2,20);g.fill();g.restore()}
    else if(h.pre==='self')disc(hero,h.r||350);
    else if(h.pre==='beam'){g.save();g.translate(hero.x,hero.y);g.rotate(an);const L=h.len||h.who==='boomer'?pizzaLen(e)+(h.len?0:60):a==='sword'||h.who==='dash'?dist(hero,e)+130:1700;rr(g,20,-h.w,L,h.w*2,20);g.fill();g.restore()}
    else if(h.pre==='blob')disc(e,h.r);
    if(e.t==='bomb')disc(a==='blit'?landing(e):e,BR);
    if(h.pre==='line'||h.pre==='blob'){g.globalAlpha=.85;g.lineWidth=9;g.setLineDash([4,20]);g.lineCap='round';g.beginPath();g.moveTo(hero.x,hero.y);g.lineTo(e.x,e.y);g.stroke()}}
  g.restore()}
function marker(g,e,s=1){
  const r=62*s+6,y=e.y-(e.z||0)-(e.boss?195:212)*s,by=Math.sin(T*5)*6,low=y<52,yy=low?e.y+r*.5+44:y;
  g.lineWidth=20;g.strokeStyle=INK;g.beginPath();g.ellipse(e.x,e.y+2,r,r*.5,0,0,TAU);g.stroke();g.lineWidth=11;g.strokeStyle='#fff';g.stroke();
  if(autoScan()){const p=clamp(1-scan.t/scan.dwell,0,1);g.strokeStyle=AID.sel||'#1479ff';g.beginPath();g.ellipse(e.x,e.y+2,r,r*.5,0,-Math.PI/2,-Math.PI/2+TAU*p);g.stroke()}
  g.save();g.translate(clamp(e.x,40,W-40),yy+by);if(low)g.scale(1,-1);g.beginPath();[[-16,-46],[16,-46],[16,-16],[36,-16],[0,20],[-36,-16],[-16,-16]].forEach(p=>g.lineTo(...p));g.closePath();g.lineJoin='round';g.lineWidth=14;g.strokeStyle=INK;g.stroke();g.lineWidth=5;g.strokeStyle='#fff';g.stroke();g.fillStyle=AID.sel||'#1479ff';g.fill();g.restore()}
const RC={Pop:'#fff',Boom:'#ff8a1f',Glitch:'#ffe21f',Rip:'#ffe21f',Block:'#8fd0ff'};
function render(){
  const g=C;g.setTransform(SC,0,0,SC,0,0);const sx=shake?rnd(shake,-shake):0,sy=shake?rnd(shake,-shake):0;g.save();g.translate(sx,sy);g.imageSmoothingEnabled=false;
  if(floorC){const m=Math.max(W,Hh)*1.02;g.drawImage(floorC,(W-m)/2,(Hh-m)/2,m,m);if(AID.hc&&!(menu&&menu.title)){g.fillStyle='rgba(21,18,15,.8)';g.fillRect(-20,-20,W+40,Hh+40)}}
  if(menu&&menu.title){drawTitle(g);g.restore();return}
  if(!hero){g.restore();return}
  const tg=mode==='pick'?scan.list[scan.i]:null,e=tg&&typeof tg==='object'?tg:null;
  if(e)preview(g,e);
  fx.forEach(f=>f.under&&f.under(g));
  if(hero.look){g.lineWidth=7;g.strokeStyle='#fff';g.beginPath();g.ellipse(hero.x,hero.y+2,54,24,0,0,TAU);g.stroke()}
  [...foes,...(hero.look?[hero]:[]),...fx.filter(f=>f.body)].sort((a,b)=>a.y-b.y).forEach(b=>b.body?b.body(g):bot(g,b));
  for(const b of bits){g.globalAlpha=Math.min(1,b.l*3);g.fillStyle=INK;g.fillRect(b.x-b.s/2-2,b.y-b.z-b.s/2-2,b.s+4,b.s+4);g.fillStyle=b.c;g.fillRect(b.x-b.s/2,b.y-b.z-b.s/2,b.s,b.s)}g.globalAlpha=1;
  fx.forEach(f=>f.over&&f.over(g));
  const B=foes.filter(f=>f.boss);B.forEach((b,i)=>{const w=Math.min(B.length>1?300:560,(W-80)/B.length),x=W/2-(w+20)*B.length/2+10+i*(w+20);g.fillStyle=INK;rr(g,x-6,14,w+12,30,11);g.fill();g.fillStyle='#ff4433';rr(g,x,20,Math.max(0,w*b.hp/b.mhp),18,7);g.fill()});
  if(mode==='pick'&&hero.cd>0&&hero.cd<9&&threats()){g.textAlign='center';g.font=BF(19);txt(g,'Dodge in '+hero.cd,hero.x,hero.y+42,'#fff',7)}
  if(tg&&tg!=='menu'){
    if(!scan.see||scan.seeOf!==tg)scan.see=foretell(tg),scan.seeOf=tg;
    if(e)marker(g,e,e.s);else marker(g,hero,1)}
  if(!menu){
    const badges=foes.flatMap(f=>statBadges(g,f)),reserved=[];
    if(B.length)reserved.push({cx:W/2,cy:29,w:W-40,h:42});
    if(mode==='pick'&&hero.cd>0&&hero.cd<9&&threats()){g.font=BF(19);reserved.push({cx:hero.x,cy:hero.y+34,w:g.measureText('Dodge in '+hero.cd).width+14,h:36})}
    if(tg&&tg!=='menu'&&scan.see)scan.see.forEach((r,f)=>{if(r.res&&!f.dead){g.font=BF(f===e?34:29);reserved.push({cx:f.x,cy:f.y-24*f.s,w:g.measureText(r.res).width+14,h:44})}});
    drawStatBadges(g,placeStatBadges(badges,W,Hh,reserved));
  }
  if(tg&&tg!=='menu'){
    g.textAlign='center';g.textBaseline='middle';if(!e){g.font=BF(34);txt(g,tg==='dodge'?'Dodge':'Overload',hero.x,hero.y-24,'#ffe21f',10)}scan.see.forEach((r,f)=>{if(!r.res||f.dead)return;g.font=BF(f===e?34:29);txt(g,r.res,f.x,f.y-24*f.s,RC[r.res]||'#fff',10)});g.textBaseline='alphabetic'}
  g.textAlign='center';g.textBaseline='middle';
  for(const w of words){const p=w.l/w.d;if(w.big){const k=Math.min(1,w.l/.18),a=p>.85?(1-p)/.15:1;g.globalAlpha=a;const y=Hh*.3;g.fillStyle=INK;g.fillRect(0,y-66*k,W,132*k);if(k===1){let fs=60;g.font=BF(fs);while(g.measureText(w.t).width>W-50&&fs>24)g.font=BF(fs-=3);g.fillStyle='#ffe21f';g.fillText(w.t,W/2,y-14);fs=24;g.font=`700 ${fs}px Atk,Arial,sans-serif`;while(g.measureText(w.sub).width>W-40&&fs>13)g.font=`700 ${fs-=1}px Atk,Arial,sans-serif`;g.fillStyle='#fff';g.fillText(w.sub,W/2,y+36)}}
    else{const k=w.l<.1?.5+w.l*7:1.2-Math.min(.2,(w.l-.1)*2);g.globalAlpha=p>.75?(1-p)*4:1;g.font=BF(w.s*k);txt(g,w.t,w.x,w.y-p*26,w.c)}}
  g.globalAlpha=1;g.textBaseline='alphabetic';g.restore()}
const heroLook=i=>({coat:WHO[i].coat,pants:WHO[i].pants,skin:'#8b98a5',trim:'#fff',acc:'cap',hero:1});
function drawTitle(g){const port=Hh>W;if(!demo.h)demo.h={c:'blit',p:'Blit',els:[],mix:0,n:0};let x=W*.76,y=Hh*.94,s=Math.min(2.9,Hh/285,W*.40/225);
  if(port){const o=$('#stage').getBoundingClientRect(),k=Hh/o.height,t=($('#ms').getBoundingClientRect().bottom-o.top)*k,l=($('#list').getBoundingClientRect().top-o.top)*k;x=W/2;y=l-14;s=Math.min(1.8,(y-t)/212)}
  bot(g,{x,y,s,face:-1,look:heroLook(0),head:demo.h,pop:demo.p>0?demo.p:0,ph:0})}

/* ---------- panels ---------- */
const heart=f=>`<svg viewBox="0 0 28 26" aria-hidden="true"><path d="M14 24 3 13C-1 8 2 2 7.500 2c3 0 5 1.500 6.500 4 1.500-2.500 3.500-4 6.500-4C26 2 29 8 25 13Z" fill="${f>=1?'#ff4433':'#3a342d'}" stroke="#fff" stroke-width="2.500"/>${f===.5?'<path d="M14 23 3.500 12.500C0 8 3 3 7.500 3c3 0 5 1.500 6.500 4Z" fill="#ff4433"/>':''}</svg>`;
const elSvg=e=>`<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#fff"/><path transform="translate(2.200 2.200) scale(.82)" d="${EL[e].d}" fill="${EL[e].c}"/></svg>`;
const mini=$('#mini').getContext('2d');
function hud(){
  const inG=hero&&run&&!(menu&&menu.title);$('#hearts').innerHTML=inG?[...Array(run.max)].map((_,i)=>heart(hero.hp>=i+1?1:hero.hp>=i+.5?.5:0)).join(''):'';$('#hearts').setAttribute('aria-label',inG?hero.hp+' of '+run.max+' hearts':'Hearts');$('#hearts').setAttribute('aria-hidden',String(!inG));
  $('#wave').innerHTML=inG&&run.trial?(trialDef().limit-run.turns)+(run.turns===trialDef().limit-1?' move left':' moves left'):inG?`<span>${ACTS[run.act].n} · </span>${run.stop===3?'Boss':run.stop+1+' of 4'}`:'';$('#score').textContent=inG?run.score:'';$('#pause').style.visibility=mode==='menu'?'hidden':'visible';
  $('#mini').style.display=$('#cur').style.display=inG?'':'none';
  if(inG){const h=hero.head;mini.drawImage(artOf(h),0,0);$('#cur b').textContent=nameOf(h);$('#cur small').innerHTML=h.els.map(elSvg).join('')+(h.els.length?(h.mix?`Power +${h.mix}`:h.els.length>1?'':EL[h.els[0]].n):'No element');
    const m=h.c==='blit'?0:Math.max(chargesFor(h.c),h.n);$('#pips').innerHTML=h.c==='blit'?'':h.n>0?[...Array(m)].map((_,i)=>`<i class="${i<h.n?'f':''}"></i>`).join(''):'Empty';
    $('#over-label').textContent=run.over>=100?'Overload ready':('Overload '+Math.floor(run.over)+'%');$('#over').className=run.over>=100?'full':'';$('#over i').style.transform=`scaleX(${run.over/100})`}}
let said='';
function say(t,d){const k=t+'|'+d;if(k===said)return;said=k;$('#say b').textContent=t;$('#say span').textContent=d;fitSay()}
const hearts=n=>n===1?'1 heart':n+' hearts';
const sayMix=(t,m)=>say(`${tracking()===m.c?'Tracked remix':W_[m.c].sec?(cfg.found[m.c]?'Secret':'New secret'):t}: ${nameOf(m)}`,`${descOf(m)} ${elNames(m)}, power +${m.mix}.`);
function sayTarget(){
  const e=scan.list[scan.i];if(!e)return;const a=actionFor(e),how=cfg.sw===1?'Press your switch':'Press your Select switch',h=hero.head;
  if(run.trial&&a==='menu')return say('Pause trial','Resume, restart or quit to title.');
  if(run.trial&&typeof e!=='string'){
    const left=trialDef().limit-run.turns, moves=left+(left===1?' move left.':' moves left.');
    if(a==='rip')return say('Rip '+nameOf(e.head),moves+' '+(h.c!=='blit'&&h.n?'Makes '+nameOf(fuse(h,e.head))+'.':'No charge for a remix.'));
    if(run.trial==='crystal'&&h.c==='laser+sword'&&h.n>0)return say('Crystal blade on '+nameOf(e.head),moves+' Cuts '+plan(h,e).map(p=>nameOf(p.f.head)).join(' and ')+' on both passes.');
    if(run.trial==='grow'&&h.c==='laser+tree'&&h.n>0){
      const P=plan(h,e),gain=Math.min(run.max-hero.hp,1.5,W_[h.c].per*P.length);
      return say('Grow light on '+nameOf(e.head),moves+' Heals '+hearts(gain)+'. Hits '+P.map(p=>nameOf(p.f.head)).join(' and ')+'.')
    }
    if(run.trial==='bagel'&&h.c==='pizza+squid'&&h.n>0){
      const P=plan(h,e),guards=P.filter(p=>p.f.trialMark).length,loose=P.find(p=>!p.f.trialMark);
      return say('Everything bagel on '+nameOf(e.head),moves+' Hits '+guards+' of 5 guards'+(loose?'; Gato '+(foretell(e).get(loose.f)?.res==='Glitch'?'glitches':'is hit'):'; leaves Gato alone')+'.')
    }
    if(run.trial==='crash'&&h.c==='boom+cloud'&&h.n>0)return say('System crash on '+nameOf(e.head),moves+' '+(e.open>0?'Targets are exposed; damage doubles.':'Freezes the robots and exposes them.'));
    return say(nameOf(h)+' on '+e.k.n,moves+' '+nameOf(e.head)+' head. '+(e.shield?(tricksOf(h).includes('laser')&&h.n>0?'Hits through the raised shield.':'Shield blocks one hit.'):foretell(e).get(e)?.res==='Glitch'?'Ready to rip after this hit.':h.n+' charges left.'))
  }
  if(a==='menu')return say('Open the menu','Pause, options, or see your upgrades.');
  if(a==='dodge')return say('Dodge','Every attack on 1 misses you. Robots that miss take double damage.');
  if(a==='over')return say('Overload','Hits every robot, stops their attacks and recharges your head.');
  const pin=tracking(), base=e.head?.b||e.head?.c;
  const useful=pin&&!e.boss&&!e.loot&&e.t!=='bomb'&&pin.split('+').includes(base);
  const hint=useful?'Tracked '+W_[base].n+'. ':'';
  if(a==='rip'){if(e.boss)return say('Rip its head off!','Finish it!');
    if(h.c!=='blit'&&h.n>0&&!e.loot)return sayMix(useful?'Tracked head':'Remix',fuse(h,e.head));
    if(useful)return say('Rip tracked '+nameOf(e.head),'Keep one charge for '+W_[pin.split('+').find(k=>k!==base)].n+'. '+elNames(e.head)+'.');
    return say('Rip: '+nameOf(e.head),taught.rip?`${elNames(e.head)}. ${descOf(e.head)}${oldHead(e)?' Throws your old head too.':''}`:how+' to tear its head off and wear it.')}
  if(a==='grab')return sayMix(useful?'Tracked head':'Snatch',fuse(h,e.head));
  const r=foretell(e).get(e)||{res:''},rl=a==='throw'?rel(h,e):rel(h,e),left=e.hp-r.d,nm=e.boss?e.k.n:e.k.n;
  const st=rl>0?'Strong! ':rl<0?'Weak. ':'';
  const out=e.t==='bomb'?(a==='blit'?'Sends it flying, then it blows up.':'Blows it up where it stands.'):r.res==='Block'?'Its shield takes the hit.':r.res==='Glitch'?(e.boss?st+'Knocks it out.':st+`Leaves it glitching, ready to rip.`):r.res==='Pop'?st+'Pops it, so there’s no head to rip.':st+`${r.d} damage, ${left} health left.`;
  say(a==='throw'?'Throw your head':W_[a].verb,`${hint}${nm}${e.head.els[0]&&e.t!=='bomb'?', '+EL[e.head.els[0]].n.toLowerCase():''}. ${taught[a+(h.tr||'')]||a==='throw'||a==='blit'&&taught.blit?'':(a==='blit'?W_[a].d:descOf(h))+' '}${out}`)}

/* ---------- scanning: one system for menus and fights ---------- */
function setScan(list,i=0){scan.list=list;scan.i=scan.from=i;scan.loops=0;scan.braked=scan.parked=scan.blank=false;if(canPark())rest(true);else arrive(true)}
/* the hub's parking: the highlight rests until a press wakes it. Never while the robots are moving */
const canPark=()=>HUB.on&&cfg.sw===1&&AID.parking!=='off'&&scan.list.length>1&&(menu?!menu.any:!combatTime());
function rest(park){scan.i=-1;scan.parked=park;scan.blank=!park;scan.dwell=scan.t=cfg.scan;scan.see=null;for(const b of $('#list').children)b.classList.remove('on');$('#pause').classList.remove('on');restSay();if(!park)speak('Park')}
const restSay=()=>scan.parked?say('Parked','Press your switch to start.'):say('Park','Press now to rest the highlight here.');
function brake(){scan.braked=!scan.braked;sfx.ok();if(scan.braked){say('Paused: '+(menu?menu.items[scan.i].n:$('#say b').textContent),'Press your Next switch to resume. Press your switch to choose.');speak('Paused')}else if(menu)menuSay();else sayTarget()}
function arrive(first){scan.dwell=cfg.scan*(first?1.5:1);scan.t=scan.dwell;scan.see=null;
  if(menu){[...$('#list').children].forEach((b,i)=>{b.classList.toggle('on',i===scan.i);if(i===scan.i){try{b.focus({preventScroll:true})}catch(e){}b.scrollIntoView({block:'nearest'})}});if(menu.items.length>1)sfx.tick(scan.i);const it=menu.items[scan.i];if(it)speak((first?menuTalk():'')+itemTalk(it))}
  else{const e=scan.list[scan.i];$('#pause').classList.toggle('on',e==='menu');if(e&&e.st==='glitch')sfx.glint();else sfx.tick(scan.i);sayTarget();speak((first?heartTalk():'')+$('#say b').textContent+'. '+$('#say span').textContent)}}
const okT=e=>e==='dodge'?canDodge():e==='over'?run.over>=100:typeof e==='string'||(e&&!e.dead&&e.st!=='drop'&&e.st!=='fly'&&!(e.st==='glitch'&&twinUp(e)));
function targets(){const l=live().filter(okT).sort((a,b)=>dist(a,hero)-dist(b,hero));if(canDodge())l.push('dodge');if(run.over>=100)l.push('over');if(cfg.sw===2||scan.loops>=2)l.push('menu');return l}
function wrapRest(){ /* at the end of a loop: true if the highlight rests instead of going round again */
  if(scan.blank){scan.blank=false;return false}
  if(!autoScan()||!canPark())return false;
  if(AID.parking==='auto'&&scan.loops>=AID.loops){scan.from=0;rest(true);return true}
  if(AID.parking==='chosen'){rest(false);return true}
  return false}
function advance(){
  if(menu){if(scan.i+1>=scan.list.length){scan.loops++;if(wrapRest())return;scan.i=-1}else scan.blank=false;scan.i++;arrive();return}
  let i=scan.i+1;while(i<scan.list.length&&!okT(scan.list[i]))i++;
  if(i>=scan.list.length){scan.loops++;scan.list=targets();i=0;if(!scan.list.length){mode='wait';return}if(wrapRest())return}else scan.blank=false;
  scan.i=i;arrive()}
function startPick(){scan.loops=0;if(!combatTime())hero.evade=0;if(!live().some(okT)){mode='wait';return}mode='pick';setScan(targets());hud()}
const autoScan=()=>cfg.sw===1||!!(menu&&menu.auto&&(!HUB.on||menu.any)); /* the hub already knows how many switches there are */
let lastH='',heardHp=null;const SEL={yellow:'',cyan:'#19e6ff',white:'#ffffff',pink:'#ff9ad5'};
const AID={brake:true,wait:true,parking:'off',loops:2,solo:false,hc:false,big:false,sel:''},VO={rate:1,pitch:1,volume:1,voiceName:null,voiceIndex:0},TALK={until:0,id:0};
let lone=0,loneN=0,kept=0,lastPress=-9;
// This recovery aid is standalone only. An embedded game follows the Hub's selected mode,
// and repeated legitimate switch presses must never interrupt play or change shared settings.
function rescue(){lone=0;kept=1;lastPress=performance.now()/1000+1.2;
  const was=menu,where=Math.max(0,scan.i),back=()=>was?openMenu({...was,at:where}):resume();
  const keep={n:'Keep two switches',f:back};
  const change=()=>openMenu({h:'Change switch mode?',s:'Choose Change to one switch to confirm. Otherwise keep two switches.',auto:1,any:1,items:[keep,{n:'Change to one switch',f(){AID.solo=true;cfg.sw=1;save();back()}}]});
  openMenu({h:'Only using one switch?',s:'Either switch works here. Keep your current mode, or choose to change it.',auto:1,any:1,items:[keep,{n:'Change to one switch',f:change}]})}
function press(n,space){
  const now=performance.now()/1000;audio();if(now-lastPress<cfg.rep)return;lastPress=now;
  if(window.parent===window&&cfg.sw===2&&!(menu&&menu.auto)&&!kept&&(!menu||menu.pause)){lone=n===loneN?lone+1:1;loneN=n;if(lone>=15&&(menu||mode==='pick'))return rescue()}
  if(autoScan()){
    if(scan.parked){sfx.ok();scan.parked=false;scan.i=scan.from;arrive(true);if(menu)menuSay();return}
    if(scan.blank){scan.from=0;rest(true);return}
    if(space&&HUB.on&&AID.brake&&!AID.solo&&!(menu&&menu.any)&&scan.list.length>1&&(menu||mode==='pick')){brake();return}}
  if(!autoScan()&&n===1){if(menu||mode==='pick')advance();return}
  if(menu){const it=menu.items[scan.i];if(it){sfx.ok();it.f(it)}return}
  if(mode==='pick'){const e=scan.list[scan.i];if(okT(e)){$('#pause').classList.remove('on');act(e)}}}

/* ---------- menus ---------- */
function openMenu(m){menu=m;document.body.classList.add('inmenu');words=words.filter(w=>!w.big);mode='menu';$('#menu').hidden=false;$('#menu').className=m.title?'title':'';$('#mt').textContent=m.h;$('#ms').textContent=m.s||'';$('#ms').hidden=!m.s;$('#pic').hidden=!m.pic;$('#book').hidden=!m.book;$('#box').classList.toggle('wide',!!m.book);if(m.book)bookHtml(m.book);$('#pause').classList.remove('on');$('#box').scrollTop=0;drawItems();fitBox();if(m.pic)drawPic();setScan(m.items,m.at||0);hud();if(scan.parked)restSay();else menuSay()}
function menuSay(){const m=menu;say(m.say||'',m.say2||(m.items.length===1?(autoScan()?'Press your switch to carry on.':'Press your Select switch to carry on.'):autoScan()?'Press your switch when the choice you want lights up.':'Press your Next switch to move. Press your Select switch to choose.'))}
function drawItems(){$('#list').innerHTML='';menu.items.forEach((it,i)=>{const b=document.createElement('button');b.type='button';b.className='it';b.dataset.i=i;b.innerHTML=`<span>${it.n}${it.d?`<small>${it.d}</small>`:''}</span>${it.opt?`<em>${optText(it.opt)}</em>`:it.em?`<em>${it.em}</em>`:''}<u></u>`;
  if(it.heads){const w=document.createElement('div');w.className='hs';it.heads.forEach(h=>{const c=document.createElement('canvas');c.width=c.height=32;c.getContext('2d').drawImage(artOf(h),0,0);w.append(c)});b.insertBefore(w,b.lastChild)}$('#list').append(b)})}
function drawPic(){const c=$('#pic'),r=c.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);if(!r.width)return;c.width=r.width*d;c.height=r.height*d;const g=c.getContext('2d'),s=r.height/174*d;g.scale(s,s);g.translate(0,20);menu.pic(g,c.width/s,150)}
function closeMenu(){menu=null;document.body.classList.remove('inmenu');resize();$('#menu').hidden=true;said=lastH=''}
const optItem=(k,after)=>({n:OPT[k].label,opt:k,f(){optNext(k);tellHub(k);const at=scan.i;after?after(at):0;if(k==='snd')audio()}});
const goTitle=()=>{hero=null;run=null;titleMenu()};
function titleMenu(){floorC=floorOf('City','#ffd52e');const sv=store.get('headswap-run'),mode2=sw=>()=>{cfg.sw=sw;save();diffMenu()};
  const items=[...(HUB.on?[{n:'Play',f:diffMenu}]:[{n:'Play with one switch',f:mode2(1)},{n:'Play with two switches',f:mode2(2)}]),{n:'How to play',f:()=>help(0,titleMenu)},{n:'Remix book',em:`${found()} of ${NSEC}`,f:()=>book(titleMenu)},{n:'Options',f:()=>options(titleMenu,0,1)},...exitItem()];
  if(sv&&sv.node)items.unshift({n:'Carry on',f(){run=sv;D=DIFF[run.diff];mods=run.mods;hero={hp:run.hp,head:{c:'blit',p:WHO[run.who].a,els:[],mix:0,n:0}};enter(run.node)}});
  openMenu({title:1,h:'Headswap',s:'Punch robots. Rip their heads off. Wear them.',auto:1,at:sv&&sv.node||HUB.on?0:cfg.sw-1,...(HUB.on?{}:{say:'Any switch works here',say2:'Press your switch when the choice you want lights up.'}),items})}
function options(back,at=0,auto=0){const re=i=>options(back,i,auto);openMenu({h:'Options',at,auto,items:[...Object.keys(OPT).filter(k=>!(auto&&k==='sw'&&!HUB.on)).map(k=>optItem(k,re)),{n:'Back',f:back}]})}
function diffMenu(){openMenu({h:'How hard?',at:cfg.diff,items:[...DIFF.map((d,i)=>({n:d.n,d:d.d+(cfg.best[i]?` Best score: ${cfg.best[i]}.`:''),f(){cfg.diff=i;save();whoMenu()}})),{n:'Back',f:titleMenu}]})}
function whoMenu(){openMenu({h:'Who’s fighting?',at:cfg.who,items:[...WHO.map((w,i)=>({n:w.n,d:w.d,heads:[{c:'blit',p:w.a,who:1}].map(()=>WHOHEAD(i)),f(){cfg.who=i;save();newRun()}})),{n:'Back',f:diffMenu}]})}
const WHOHEAD=i=>({c:'who'+i,p:WHO[i].a,els:[],mix:0,n:0});
WHO.forEach((w,i)=>W_['who'+i]={a:w.a,n:'Bare fists'});

/* help pages: also used as cards the first time something turns up */
const row=(g,w,l,s=.62)=>l.forEach((b,i)=>bot(g,{x:w*(i+1)/(l.length+1),y:138,s,face:i<l.length/2?1:-1,ph:i,...b}));
const foePic=t=>(g,w)=>{const mk=(x,k=t)=>({t:k,look:lookFor(k),head:headOf(KIND[k].c||'boom',ELS[x%3]),shield:KIND[k].sh?1:0,s:.62});const l=t==='eye'?[mk(1,'eye'),mk(2,'ear')]:KIND[t].boss?[mk(0)]:[mk(0),mk(1),mk(2)];if(t==='eye'||KIND[t].boss)l.forEach(e=>{e.s=.62});row(g,w,l,.62)};
const HELP={
  moves:{h:'One press, one move',s:'You do something, then the robots do.\nThe squares under a robot are its health. A red number is how many moves until it hits you. If crowded, a line connects a moved label to its robot.\nThe arrow shows you what will happen before you press.',pic(g,w){const a={t:'walk',look:lookFor('walk'),head:headOf('hot','fire'),s:.56,k:KIND.walk,hp:2,wt:2,tm:0,st:'wind',ph:0,face:-1,shield:0,open:0,x:w*.64,y:112};bot(g,{x:w*.34,y:112,s:.56,face:1,look:heroLook(cfg.who),head:WHOHEAD(cfg.who),ph:1});bot(g,a);const Wo=W;W=w;stats(g,a);W=Wo}},
  rip:{h:'Leave them glitching',s:'Take a robot to exactly zero health and it glitches. Rip its head off before the yellow number runs out.\nHit it for too much and it pops, head and all.\nPunches, hot dogs and cats never pop anyone.',pic(g,w){row(g,w,[{look:lookFor('walk'),head:headOf('cats','water'),st:'glitch',tm:0},{look:heroLook(cfg.who),head:headOf('cats','water')}],.62)}},
  element:{h:'Colours matter',s:'Fire beats earth, earth beats water, and water beats fire. A strong hit does double damage. A weak one does half.\nFire also burns, water shoves, and earth stuns.',pic(g,w){const x=[w/2,w/2+110,w/2-110],y=[38,112,112],o=['fire','earth','water'];g.strokeStyle=INK;g.lineCap='round';for(let i=0;i<3;i++){const j=(i+1)%3,a=Math.atan2(y[j]-y[i],x[j]-x[i]),x1=x[j]-Math.cos(a)*42,y1=y[j]-Math.sin(a)*42;g.lineWidth=8;g.beginPath();g.moveTo(x[i]+Math.cos(a)*38,y[i]+Math.sin(a)*38);g.lineTo(x1,y1);g.stroke();for(const q of[-.6,.6]){g.beginPath();g.moveTo(x1,y1);g.lineTo(x1-Math.cos(a+q)*17,y1-Math.sin(a+q)*17);g.stroke()}}o.forEach((e,i)=>drawEl(g,e,x[i],y[i],28))}},
  remix:{h:'Remix',s:'Rip a new head while yours still has charge, and they fuse.\nThe new head brings its attack. The one you were wearing adds its trick, its colour and more power.\nSome pairs turn into a secret remix instead. The Remix book keeps track.',pic(g,w){const a=headOf('boom','water'),b=headOf('cats','fire'),m=fuse(a,b);[[a,.2],[b,.5],[m,.82]].forEach(([h,x])=>{g.save();g.translate(w*x,72);tv(g,h,1.02,{acc:'none'});g.restore()});g.font=BF(40);g.textAlign='center';g.textBaseline='middle';txt(g,'+',w*.35,74,'#fff');txt(g,'=',w*.66,74,'#fff')}},
  dodge:{h:'Dodge and Overload',s:'When something’s about to hit you, the arrow also offers Dodge. Pick it on a 1 and the attack misses, then that robot takes double damage.\nPopping, ripping and dodging fill the bar by your head. When it’s full, you can Overload.',pic(g,w){row(g,w,[{look:lookFor('big'),head:headOf('boom','earth'),open:1,s:.62},{look:heroLook(cfg.who),head:WHOHEAD(cfg.who),dash:1}],.62)}}
};
/* Offer only the pairs already printed on this book page. */
const pairsFor=(k,from,n)=>Object.keys(SEC).filter(s=>s.split('+').includes(k)).slice(from,from+n);
const pairName=id=>id.split('+').map(k=>W_[k].n).join(' + ');
function pinMenu(pairs,back){
  const pin=tracking();
  const choices=pairs.filter(id=>!cfg.found[id]&&id!==pin);
  const setPin=id=>{
    if(id)cfg.pin=id;else delete cfg.pin;
    save();
    back()
  };
  const help=pin?'Tracking '+pairName(pin)+'.':'Choose a pair.';
  openMenu({h:'Track a remix',auto:!run,s:help+' Wear either head. Keep one charge when ripping the other. Heads vary by fight.',
    items:[...choices.map(id=>({n:pairName(id),f:()=>setPin(id)})),
      ...(pin?[{n:'Stop tracking',f:()=>setPin(null)}]:[]),{n:'Back',f:back}]})
}
const BOOK=Object.keys(TR);
const pic32=(g2,h)=>{const c=document.createElement('canvas');c.width=c.height=32;if(h)c.getContext('2d').drawImage(artOf(h),0,0);else{const g=c.getContext('2d');g.fillStyle='#3a342d';g.fillRect(0,0,32,32);g.fillStyle='#fff';for(const[x,y,w,q]of[[11,7,10,3],[18,10,3,6],[14,14,6,3],[14,17,3,3],[14,22,3,3]])g.fillRect(x,y,w,q)}g2.append(c)};
function bookHtml([k,from,n]){const el=$('#book');el.innerHTML='';const own=c=>({c,p:W_[c].a}),top=document.createElement('div');top.className='top';pic32(top,own(k));top.insertAdjacentHTML('beforeend',`<p><b>Attack</b> ${W_[k].d}<br><b>Trick</b> ${TR[k].a}. ${TR[k].d}</p>`);el.append(top);
  pairsFor(k,from,n).forEach(s=>{const t=s.split('+'),o=t[0]===k?t[1]:t[0],r=document.createElement('div'),f=cfg.found[s];r.className='row';r.insertAdjacentHTML('beforeend','<i>+</i>');pic32(r,own(o));r.insertAdjacentHTML('beforeend','<i>=</i>');pic32(r,f?own(s):null);r.insertAdjacentHTML('beforeend',f?`<p><b>${SEC[s].n}</b> ${SEC[s].d}</p>`:`<p><b>${s===tracking()?'Tracking':'???'}</b> ${W_[k].n} and ${W_[o].n}</p>`);el.append(r)})}
function book(back,i=0){const per=innerWidth<=760||innerHeight<=600?2:4,parts=4/per,N=BOOK.length*parts,k=BOOK[Math.floor(i/parts)],pt=i%parts;
  const pairs=pairsFor(k,pt*per,per),pin=tracking();
  const track=pin||pairs.some(id=>!cfg.found[id])?[{n:pin?'Tracking':'Track a remix',f:()=>pinMenu(pairs,()=>book(back,i))}]:[];
  openMenu({h:W_[k].n+(parts>1?` ${pt+1}/${parts}`:''),book:[k,pt*per,per],items:[{n:'Next',f:()=>book(back,(i+1)%N)},...track,...(!run?[{n:'Remix trials',f:()=>trialSelect(()=>book(back,i))}]:[]),{n:'Back',f:back}],auto:!run,say:'Remix book',say2:`You’ve found ${found()} of ${NSEC} secrets. The head you rip decides the attack. The one you were wearing adds its trick.`})}
const PAGES=['moves','rip','element','remix','dodge'];
function help(i,back){
  const key=PAGES[i],p=HELP[key],last=i===PAGES.length-1;
  const advance=()=>{
    if(!cfg.seen[key]){cfg.seen[key]=1;save()}
    if(last)back();else help(i+1,back)
  };
  openMenu({h:p.h,s:p.s,pic:p.pic,auto:!run,items:[{n:last?'Done':'Next',f:advance},...(last?[]:[{n:'Back to menu',f:back}])]})
}
function cards(l,done){if(!l.length)return done();const k=l[0],p=HELP[k]||{h:KIND[k].boss?ACTS[run.act].bn:'New robot: '+KIND[k].n,s:k==='eye'?'Eye shoots and Ear hits hard. Knock one out and the other wakes it up three moves later.\nGet them both down at once, then rip.':KIND[k].d,pic:foePic(k)};
  cfg.seen[k]=1;save();openMenu({h:p.h,s:p.s,pic:p.pic,items:[{n:KIND[k]&&KIND[k].boss?'Fight':'Got it',f:()=>cards(l.slice(1),done)}]})}

/* Remix trials start directly in combat, bypassing campaign checkpoints and rewards. */
const TRIALS={
  tsunami:{name:'Sonic tsunami',short:'Hit Shield in four moves.',limit:4,best:'tsunamiBest',remix:'boom+wave',head:'wave',
    goal:'Hit Shield with Sonic tsunami in four moves. Start with Wave. Keep a charge to remix.',
    prompt:'Hit Shield in four moves',hintTitle:'Sound and water',
    hint:'Hit the Grunt with Wave. Rip its Boombox while Wave still has charge. Then aim the remix at Shield.',
    success:n=>'Sonic tsunami hit Shield in '+n+' moves.',
    setup:[['shield','cats',-.29,0,3],['walk','boom',.36,0,1]]},
  stampede:{name:'Stampede',short:'Pierce two shields in three moves.',limit:3,best:'stampedeBest',remix:'boom+lava',head:'lava',charges:2,
    goal:'Pierce both raised shields with one Stampede in three moves. Start with Eruption and two charges.',
    prompt:'Pierce both raised shields',hintTitle:'Save the shields',hint:'Target the Grunt with Eruption first. Rip its Boombox with your last charge intact. Stampede hits both Shields and pierces them; do not hit either shield first.',
    success:n=>'Stampede pierced both raised shields in '+n+' moves.',
    setup:[['shield','cats',-.31,-.20,4],['shield','sword',-.31,.20,4],['walk','boom',.36,0,2]]},
  crystal:{name:'Crystal blade',short:'Cut two robots twice in one move.',limit:1,best:'crystalBest',remix:'laser+sword',pair:['laser','sword'],charges:1,
    goal:'One move. Hit Boombox and Wave on both passes of Crystal blade; leave Gato untouched.',
    prompt:'Cut Boombox and Wave twice',hintTitle:'Line them up',
    hint:'Use the arrow’s hit forecast. Aim along the two robots, away from Gato. The blade comes back along that line.',
    success:()=> 'Both targets cut twice. Gato untouched.',
    setup:[['walk','boom',.20,0,8,true],['walk','wave',.36,0,8,true],['walk','cats',-.32,0,8,false]]},
  crash:{name:'System crash',short:'Freeze and finish two robots in two moves.',limit:2,best:'crashBest',remix:'boom+cloud',pair:['boom','cloud'],charges:2,
    goal:'Two moves. Freeze both robots with System crash, then finish them with the doubled damage.',
    prompt:'Freeze, then finish both',hintTitle:'Follow through',
    hint:'The first pulse leaves both robots exposed. Use your second charge immediately while the damage is doubled.',
    success:()=> 'Both robots finished with doubled damage.',
    setup:[['walk','wave',-.30,0,3,true],['walk','sword',.30,0,3,true]]},
  catfood:{name:'Cat food',short:'Collect two heads in three moves.',limit:3,best:'catfoodBest',remix:'cats+hot',pair:['cats','hot'],charges:2,
    goal:'Three moves. Glitch the Wave and Swordy robots with Cat food, then rip both heads. Do not rip Boombox.',
    prompt:'Glitch Wave and Swordy, then rip both',hintTitle:'Keep the heads',
    hint:'Cat food hits a crowd without popping heads. Fire once, then target each glitching robot to rip its head before it reboots.',
    success:()=> 'Both heads collected without popping them.',
    setup:[['walk','wave',-.30,-.12,2,true],['walk','sword',.30,-.12,2,true],['walk','boom',0,.25,8,false]]},
  grow:{name:'Grow light',short:'Heal one heart in a single shot.',limit:1,best:'growBest',remix:'laser+tree',pair:['laser','tree'],charges:1,
    goal:'You are one heart short. In one move hit Boombox and Wave with Grow light and heal that heart. Leave Gato untouched.',
    prompt:'Heal one heart; leave Gato alone',hintTitle:'Healing in a line',
    hint:'Each robot in the beam restores half a heart. Boombox and Wave are lined up. Check the healing forecast before firing.',
    success:()=> 'One heart restored. Gato untouched.',
    setup:[['walk','boom',-.20,0,8,true],['walk','wave',-.36,0,8,true],['walk','cats',.33,0,8,false]]},
  bagel:{name:'Everything bagel',short:'Trap five guards and rip Gato in three moves.',limit:3,best:'bagelBest',remix:'pizza+squid',pair:['pizza','squid'],charges:3,
    goal:'Three moves. First trap the five guards without hitting Gato. Then glitch Gato and rip its head while all five guards are still trapped.',
    prompt:'Trap five guards, then rip Gato',hintTitle:'A window of three moves',
    hint:'Aim at a guard in the crowd to trap all five. Then aim at Gato, away from the crowd, to glitch it. Rip Gato on your third move before the guards recover.',
    success:()=> 'Gato collected while all five guards were trapped.',
    setup:[['walk','boom',.34,-.20,8,true],['walk','wave',.34,0,8,true],['walk','sword',.34,.20,8,true],['walk','hot',.16,-.20,8,true],['walk','cloud',.16,.20,8,true],['walk','cats',-.35,0,2,false]]}
};
const trialDef=()=>TRIALS[run.trial];
function trialSelect(back=()=>book(titleMenu),page=0){
  const items=Object.entries(TRIALS),shown=items.slice(page*4,page*4+4);
  openMenu({h:'Remix trials',s:'Page '+(page+1)+' of 2. No timer, unlimited retries, separate records.',
    items:[...shown.map(([id,t])=>({n:t.name,em:cfg[t.best]?'Best: '+cfg[t.best]:'Unsolved',
      d:t.short,f:()=>trialBrief(id,back,page)})),
      {n:page?'Previous trials':'More trials',f:()=>trialSelect(back,1-page)},
      {n:'Back',f:back}]})
}
function trialBrief(id,back=()=>book(titleMenu),page=Object.keys(TRIALS).indexOf(id)>=4?1:0){
  const t=TRIALS[id],best=cfg[t.best];
  openMenu({h:t.name,s:t.goal+(best?' Best: '+best+' moves.':' No timer.'),
    items:[{n:'Start trial',f:()=>startTrial(id)},{n:'Hint',f:()=>trialHint(id,back,page)},{n:'Back',f:()=>trialSelect(back,page)}]})
}
function trialHint(id,back=()=>book(titleMenu),page=Object.keys(TRIALS).indexOf(id)>=4?1:0){
  const t=TRIALS[id];
  openMenu({h:t.hintTitle,s:t.hint,items:[{n:'Start trial',f:()=>startTrial(id)},{n:'Back',f:()=>trialBrief(id,back,page)}]})
}
function startTrial(id){
  const t=TRIALS[id];
  initRun(0,0);
  run.trial=id;
  run.node={type:'fight',q:[],th:{n:t.name}};
  fight(run.node);
  // Targets are separated so the initial weapon need not hit a shield.
  opening=0;
  const head=c=>({...headOf(c,'water'),p:'Mana'});
  const initial=t.pair?fuse(head(t.pair[0]),head(t.pair[1])):head(t.head);
  hero.head={...initial,n:t.charges??chargesFor(initial.c)};
  if(id==='grow')hero.hp=run.max-1;
  for(const [type,c,side,dy,hp,mark] of t.setup){
    const e=mkFoe(type);
    Object.assign(e,{head:head(c),hp,mhp:hp,x:hero.x+side*W,y:hero.y+dy*Hh,z:0,st:'walk',v:type==='walk'?94:79,
      trialShield:id==='stampede'&&type==='shield',trialMark:!!mark,trialHits:0});
    e.look.acc=W_[c].acc;
    inB(e);foes.push(e)
  }
  hud()
}
function trialPause(){
  if(mode!=='pick')return;
  const id=run.trial,t=trialDef();
  openMenu({h:'Trial paused',pause:1,s:t.goal,items:[
    {n:'Keep playing',f:resume},{n:'Restart trial',f:()=>startTrial(id)},{n:'Quit to title',f:goTitle},...exitItem()]})
}
function trialLostShield(){
  return run.trial==='stampede'&&foes.some(e=>e.trialShield&&(e.dead||!e.shield)&&!e.trialPierced)
}
function trialFinished(){
  const t=trialDef();
  if(run.connected||hero.hp<=0||run.turns>=t.limit||trialLostShield()||run.trialMiss)return true;
  if(['tsunami','stampede'].includes(run.trial))return !alive().some(e=>e.t==='shield')||!alive().some(e=>e.t==='walk')&&hero.head.c!==t.remix;
  return !alive().length;
}
function trialResult(){
  const id=run.trial,t=trialDef(),n=run.turns;
  if(run.connected){
    sfx.win();
    if(!cfg[t.best]||n<cfg[t.best]){cfg[t.best]=n;save()}
  }
  const reason=id==='crystal'?'Aim along Boombox and Wave, not Gato. Check the hit forecast.':
    id==='crash'?'Both targets must be exposed when the second pulse hits.':
    id==='catfood'?'Glitch both required heads first, then rip Wave and Swordy.':
    id==='grow'?'Use a line that restores a whole heart, without hitting Gato.':
    id==='bagel'?'Trap all five guards first, glitch Gato second, and rip it while the guards are still trapped.':
    trialLostShield()?'A shield was spent too early. Leave both raised for Stampede.':
    hero.head.c===t.remix?'You made the remix. Leave one move to fire it.':
    !hero.head.n?'Keep a charge left when you rip.':id==='stampede'?'Try the Boombox Grunt before tackling either Shield.':'Try the robot carrying sound before tackling Shield.';
  openMenu({h:run.connected?'Trial complete':'Try another route',
    s:run.connected?t.success(n)+' Best: '+cfg[t.best]+'.':reason,
    items:[{n:'Retry',f:()=>startTrial(id)},...(!run.connected?[{n:'Hint',f:()=>{run=hero=null;trialHint(id)}}]:[]),
      {n:'Back to title',f:goTitle},...exitItem()]})
}

/* ---------- the run ---------- */
function initRun(diff,who){D=DIFF[diff];mods=freshMods();const max=D.hearts+WHO[who].hearts;run={diff,who,act:0,stop:0,max,hp:max,over:0,mods,got:[],score:0,ripped:0,popped:0,remixed:0,turns:0,playT:0,tries:D.tries,head:null,node:null};
  mods.fist=WHO[who].fist||0;hero={hp:max,head:bare(),x:0,y:0}}
function newRun(){initRun(cfg.diff,cfg.who);enter({type:'fight',th:{n:'First contact',t:['walk']},first:1})}
const keep=()=>{run.hp=hero.hp;run.mods=mods;store.set('headswap-run',run)};
function buildQueue(n){
  if(n.type==='boss')return[['coolcat','walk','walk'],['eye','ear','walk','shield'],['dead','walk','hop']][run.act];
  if(n.first)return Array(Math.round(6*D.num)).fill('walk').map((t,i)=>i===4?'fast':t);
  const size=Math.round((ACTS[run.act].size+run.stop)*D.num),cap={...(n.th.cap||{})},q=[];
  for(let i=0;i<size;i++){let t=i%2?pick(n.th.t):pick(['walk','walk','fast','shoot']);if(i<n.th.t.length*2&&i%2===0&&i/2<n.th.t.length)t=n.th.t[i/2];if(t in cap&&cap[t]--<=0)t='walk';q.push(t)}
  if(n.type==='elite'){q.splice(2,0,'champ');if(run.act>1||run.diff>1)q.splice(Math.min(q.length,8),0,run.act?'champ':'big')}
  return q}
function enter(n){run.node=n;run.hp=hero.hp;keep();
  if(n.type==='repair')return openMenu({h:'Repair shop',s:'The kettle’s on.',items:[{n:'Patch up',d:'Heal three hearts.',f(){hero.hp=Math.min(run.max,hero.hp+3);sfx.heal();next()}},{n:'Upgrade',d:'One more heart for the rest of the run, and heal one.',f(){run.max++;hero.hp=Math.min(run.max,hero.hp+2);sfx.heal();next()}}]});
  if(n.type==='bench'){const pl=shuffle(POOL[run.act]),sk=pick(Object.keys(SEC).filter(k=>k.split('+').every(c=>pl.includes(c)))),rest=pl.flatMap(x=>pl.map(y=>[x,y])).filter(([x,y])=>x!==y&&secOf(x,y)!==sk),l1=pick(rest),l2=pick(rest.filter(([x,y])=>y!==l1[1]&&!(secOf(x,y)&&secOf(x,y)===secOf(...l1)))),l=shuffle([sk.split('+'),l1,l2]).map(([x,y])=>{const e=shuffle(ELS);return fuse(headOf(x,e[0]),headOf(y,e[1]))});return openMenu({h:'Remix bench',s:'Pick a head. You’ll start the next fight wearing it.',items:l.map(h=>({n:nameOf(h),d:`${tracking()===h.c?'Tracked remix. ':W_[h.c].sec?'Secret remix. ':''}${descOf(h)} ${elNames(h)}.`,heads:[h],f(){run.head=h;if(W_[h.c].sec){discover(h.c)}sfx.remix();next()}}))})}
  if(n.type==='signal')return signal();
  const q=buildQueue(n),want=[];n.q=q;
  if(n.first)want.push('moves','rip');else if(run.act===0&&run.stop===1)want.push('element');else if(run.act===0&&run.stop===2)want.push('remix','dodge');
  for(const p of['element','remix','dodge'])if(run.stop===3&&!want.includes(p))want.push(p);
  q.forEach(t=>{if(!want.includes(t)&&!['walk','fast','shoot','ear'].includes(t))want.push(t)});
  cards(want.filter(k=>!cfg.seen[k]),()=>fight(n))}
function fight(n){closeMenu();
  const A=ACTS[run.act],boss=n.type==='boss';run.hp=hero.hp;snap={mods:JSON.parse(JSON.stringify(mods)),score:run.score,hp:hero.hp,over:run.over};
  foes=[];fx=[];bits=[];words=[];queue=n.q.slice();opening=boss?(run.act===1?4:3):3+(run.diff&&run.act?1:0);maxLive=D.max+(run.act>1?1:0);bossT=1;spawnT=.2;clearT=0;chain=0;
  Object.assign(hero,{x:W/2,y:Hh/2+70,z:0,vx:0,vy:0,face:1,walk:0,punch:0,pop:0,dash:null,cd:0,evade:0,guarded:0,ph:0,look:heroLook(run.who),head:bare()});
  if(run.head){hero.head={...run.head,n:chargesFor(run.head.c)};run.head=null}else if(mods.hot){const h=headOf(pick(POOL[run.act]));h.n=chargesFor(h.c);hero.head=h}
  const f=boss?A.bf:A.f[run.stop%2],c=boss?A.bc:A.c[run.stop%2];floorC=floorOf(f,c);mode='wait';banner(run.trial?trialDef().name:boss?A.bn:n.th.n,run.trial?trialDef().prompt:boss?'Boss fight':`${A.n}${n.type==='elite'?' · tough crowd':''}`);hud()}
function signal(){const l=shuffle([
  {n:'Feed it a heart',d:'Lose a heart for good. Take a rare upgrade.',ok:()=>run.max>2,f(){run.max--;hero.hp=Math.min(hero.hp,run.max);choose(1,'The Static takes it','Pick a rare upgrade.')}},
  {n:'Turn the dial',d:'Even odds: a free upgrade, or lose one and a half hearts.',ok:()=>hero.hp>1.5,f(){if(Math.random()<.5)choose(0,'A clear signal','Pick an upgrade.');else{hero.hp-=1.5;sfx.ouch();openMenu({h:'Just static',s:'That hurt.',items:[{n:'Carry on',f:next}]})}}},
  {n:'Overcharge',d:'Start the next fight with Overload ready.',ok:()=>run.over<100,f(){run.over=100;sfx.remix();next()}}].filter(o=>o.ok())).slice(0,2);
  openMenu({h:'Strange signal',s:'A screen in the dark is showing your face.',items:[...l,{n:'Walk away',d:'Heal one heart.',f(){hero.hp=Math.min(run.max,hero.hp+1);next()}}]})}
function choose(rare,h,s){const ok=u=>run.got.filter(n=>n===u.n).length<(u.max||1),R=shuffle(UPS.filter(u=>u.rare&&ok(u))),Cc=shuffle(UPS.filter(u=>!u.rare&&ok(u)&&!(u.n==='Quick feet'&&WHO[run.who].dodge!==undefined)&&!(u.n==='Counterpunch'&&WHO[run.who].dodge===99)));
  const o=rare?R.slice(0,3):[...Cc.slice(0,3)];if(!rare&&Math.random()<.3&&R[0])o[2]=R[0];while(o.length<3&&Cc.length)o.push(Cc.pop());
  openMenu({h,s,items:o.map(u=>({n:u.n,d:(u.rare?'Rare. ':'')+u.d,f(){run.got.push(u.n);run.hp=hero.hp;u.f(mods);hero.hp=run.hp;next()}}))})}
function won(){const n=run.node;sfx.win();run.score+=Math.round(200*D.x)+(hero.hp>=run.max?300:0);
  if(n.type==='boss'){HUB.award(['cool-cat','eye-and-ear','dead-air'][run.act]);if(run.act===2)return ending();hero.hp=Math.min(run.max,hero.hp+(run.diff?2:4));return choose(1,ACTS[run.act].bn+' is scrap','You heal up. Pick a rare upgrade.')}
  hero.hp=Math.min(run.max,hero.hp+D.heal);choose(n.type==='elite'?1:0,'Street’s clear',n.type==='elite'?'You heal a little. Pick a rare upgrade.':'You heal a little. Pick an upgrade.')}
function next(){run.stop++;if(run.stop>3){run.act++;run.stop=0;return enter({type:'fight',th:pick(THEME[run.act])})}
  if(run.stop===3)return enter({type:'boss'});route()}
function route(){
  const th=shuffle(THEME[run.act]),A={type:'fight',th:th[0]},pool=run.stop===1?['elite','bench','signal']:['elite','repair','signal','bench'];
  const k=pick(pool),Bn=k==='elite'?{type:'elite',th:th[1]}:{type:k},o=[A,Bn];if(run.stop===2&&k!=='repair'&&hero.hp<=run.max/2)o.push({type:'repair'});
  const names=t=>[...new Set(t)].map(x=>KIND[x].n.toLowerCase()+'s').join(' and ').replace(/^./,c=>c.toUpperCase());
  openMenu({h:'Where next?',s:`${ACTS[run.act].n}. The boss is ${3-run.stop===1?'the next stop':'two stops away'}.`,items:[...o.map(n=>({...(n.type==='fight'?{n:n.th.n,d:`Fight. ${names(n.th.t)}. Win an upgrade.`}:n.type==='elite'?{n:n.th.n+', tougher',d:`Hard fight. ${names(n.th.t)}, plus a Champion. Win a rare upgrade.`}:n.type==='repair'?{n:'Repair shop',d:'No fight. Heal, or gain a heart.'}:n.type==='bench'?{n:'Remix bench',d:'No fight. Start the next one with a fused head.'}:{n:'Strange signal',d:'No fight. A gamble.'}),f:()=>enter(n)}))]})}
function pauseMenu(at=0){if(run.trial)return trialPause();const items=[{n:'Keep playing',f:resume},{n:'Your upgrades',f:build},{n:'Remix book',em:`${found()} of ${NSEC}`,f:()=>book(()=>pauseMenu(2),Math.max(0,BOOK.indexOf(hero.head.b||hero.head.c))*(innerWidth<=760||innerHeight<=600?2:1))},{n:'How to play',f:()=>help(0,()=>pauseMenu(3))},{n:'Options',f:()=>options(()=>pauseMenu(4))}];
  if(run.tries>0)items.push({n:'Restart this fight',d:run.tries>50?'':`Uses a retry. You have ${run.tries}.`,f:()=>confirmRestart(scan.i)});items.push({n:'Quit to title',d:'You can carry on from the start of this fight.',f:goTitle},...exitItem());openMenu({h:'Paused',pause:1,at,items})}
function confirmRestart(at){openMenu({h:'Restart this fight?',s:'This returns you to the start of this fight with full hearts.'+(run.tries>50?' You can retry as often as you like.':run.tries===1?' This uses your last retry.':` This uses one of your ${run.tries} remaining retries.`),items:[{n:'Keep this fight',f:()=>pauseMenu(at)},{n:'Restart this fight',f:retry}]})}
function build(){const c={};run.got.forEach(n=>c[n]=(c[n]||0)+1);const l=Object.keys(c);openMenu({h:'Your upgrades',s:l.length?l.map(n=>`${n}${c[n]>1?' ×'+c[n]:''}: ${UPS.find(u=>u.n===n).d}`).join('\n'):'None yet. Win a fight to get one.',items:[{n:'Back',f:()=>pauseMenu(1)}]})}
function resume(){closeMenu();startPick();hud()}
function retry(){if(run.tries<50)run.tries--;Object.assign(mods,snap.mods);run.score=snap.score;run.over=snap.over;hero.hp=run.max;fight(run.node)}
const tally=()=>`Score ${run.score}. ${run.ripped} heads ripped off, ${run.remixed} remixed, ${run.turns} moves. Secret remixes found: ${found()} of ${NSEC}.`;
function record(){const s=run.score,b=cfg.best[run.diff]||0,nb=s>b;if(nb){cfg.best[run.diff]=s;save()}return nb&&b?' New best!':''}
function down(){sfx.lose();if(run.tries>0)return openMenu({h:'You’re down',s:run.tries>50?'Your upgrades are safe.':`You have ${run.tries} ${run.tries===1?'retry':'retries'} left, with full hearts.`,items:[{n:'Get back up',f:retry},{n:'Options',f:()=>options(down)},{n:'Give up',f:lost}]});lost()}
function lost(){const r=record(),d=run.diff;store.set('headswap-run',null);openMenu({h:'Signal lost',s:`You got to ${ACTS[run.act].n}, ${run.stop===3?'the boss':'stop '+(run.stop+1)+' of 4'}.\n${tally()}${r}`,items:[{n:'Go again',f:newRun},{n:'Change difficulty',f(){hero=null;run=null;diffMenu()}},{n:'Title screen',f:goTitle}]})}
function ending(){if(run.diff>1)HUB.award('hard-to-beat');run.score+=Math.round(hero.hp*300+run.tries%99*500);run.score=Math.round(run.score*D.x);const r=record();store.set('headswap-run',null);openMenu({h:'Dead Air is off the air',s:`You beat ${D.n} as ${WHO[run.who].n}.\n${tally()}${r}`,items:[{n:'Play again',f:newRun},{n:'Change difficulty',f(){hero=null;run=null;diffMenu()}},{n:'Title screen',f:goTitle}]})}

/* ---------- main loop ---------- */
let last=0;
function tick(dt){
  T+=dt;shake=Math.max(0,shake-dt*40);
  if(menu){if(menu.title){demo.t+=dt;demo.p-=dt;if(demo.t>1.5){demo.t=0;demo.p=.35;demo.h=headOf(pick(['boom','hot','lava','cats','sword','squid','pizza','wave','cloud','psy','tree','laser']))}}}
  else if(run){words.forEach(w=>w.l+=dt);words=words.filter(w=>w.l<w.d);
    const k=mode==='pick'?combatTime():1;if(mode==='act')actT+=dt;if(k)step(dt*k);drops(dt);
    if(run.trial&&!busy()&&trialFinished())return trialResult();
    if(hero.hp<=0&&!busy()){down();return}
    if(mode==='act'&&!busy()&&actT>(combatTime()?.8:.3)&&(combatTime()||budget<=0)||actT>5)mode==='act'&&(mode='wait');
    if(!queue.length&&!alive().length&&!busy()){clearT+=dt;mode='wait';if(clearT>.9){won();return}}
    else if(mode==='wait'&&opening<=0&&live().length&&!busy()&&!words.some(w=>w.big)&&!reading()&&!foes.some(e=>e.st==='drop'))startPick();
    if(opening>0&&!queue.length)opening=0;
    if(mode==='pick'&&scan.i>=0&&!okT(scan.list[scan.i]))advance();
    if($('#score').textContent!==String(run.score))$('#score').textContent=run.score;
    if($('#over i')&&run.over!==hero.ov){hero.ov=run.over;hud()}
    if(mode==='wait'&&!menu)say(clearT?'Clear!':'Here they come','')}
  if(autoScan()&&(menu?menu.items.length>1:mode==='pick')&&!scan.parked&&!scan.braked&&!waiting()){scan.t-=dt;if(menu){const u=$('.it.on u');if(u)u.style.transform=`scaleX(${clamp(1-scan.t/scan.dwell,0,1)})`}if(scan.t<=0)advance()}}
function frame(t){requestAnimationFrame(frame);const dt=Math.min(.034,(t-last)/1000||0);last=t;pads();if(!(window.HS&&HS.manual)){tick(dt);render()}}

/* ---------- input ---------- */
addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||/^(Tab|Shift|Control|Alt|Meta|F\d+|CapsLock|Audio.*|Volume.*)$/.test(e.key))return;
  e.preventDefault();if(e.repeat)return;
  if(e.key==='Escape'){audio();if(!menu&&hero)pauseMenu();return}
  press(/^(Enter|2|ArrowRight|ArrowDown)$/.test(e.key)?2:1,e.key===' ')});
addEventListener('contextmenu',e=>e.preventDefault());
let moved=-9e9,mx=0,my=0;
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&Math.hypot(e.clientX-mx,e.clientY-my)>4){moved=performance.now();mx=e.clientX;my=e.clientY}});
addEventListener('pointerdown',e=>{ /* a mouse that just moved, or a finger, can hit a button directly; otherwise any click is a switch press */
  e.preventDefault();window.focus();const direct=e.pointerType!=='mouse'||performance.now()-moved<1500,b=e.target.closest&&e.target.closest('button');
  if(b&&direct){audio();if(b.id==='pause'){if(!menu)pauseMenu()}else if(menu){const it=menu.items[+b.dataset.i];if(it){scan.i=+b.dataset.i;sfx.ok();it.f(it)}}return}
  press(e.button===2||(e.pointerType==='touch'&&e.clientX>innerWidth/2)?2:1)},{passive:false});
const padWas={};
function pads(){let l=[];try{l=navigator.getGamepads?navigator.getGamepads():[]}catch(e){}for(const p of l){if(!p)continue;p.buttons.forEach((b,i)=>{const k=p.index+':'+i;if(b.pressed&&!padWas[k])press(i%2?2:1);padWas[k]=b.pressed})}}
addEventListener('blur',()=>{if(!menu&&hero&&combatTime())pauseMenu()});

/* ---------- speech: reads out what's lit. New speech always cuts off the old ---------- */
/* The hub lends its enhanced voice when the player has it on: SwitchHubSpeech, on a page from this same site. Otherwise the browser speaks. */
let lent=null;
function lender(){try{const p=window.parent,s=p!==window&&p.location.origin===location.origin&&p.SwitchHubSpeech;return s&&s.version===1&&typeof s.speak==='function'?s:null}catch(e){return null}}
function askHub(t){const s=lender(),id=TALK.id;if(!s)return false;
  lent=s;TALK.until=performance.now()+5000+2*Math.min(90000,Math.max(6000,3000+t.length*100/Math.max(.5,VO.rate))); /* the hub reports the end; this is for one that never does */
  try{if(s.speak(window,t,()=>{if(id===TALK.id&&lent===s){lent=null;TALK.until=0}})===true)return true}catch(e){try{s.cancel(window)}catch(e){}}
  lent=null;TALK.until=0;return false}
function speak(t){if(!cfg.talk)return;hush();t=t.replace(/\?\?\?/g,'Not found yet:').replace(/\s*\n\s*/g,' ').replace(/([.!?:])\.(?=\s|$)/g,'$1').trim();const offline=new URLSearchParams(location.search).get('hubOffline')==='1'||navigator.onLine===false;
  // A downloaded game must not hold the scanner for a cloud voice or a Hub
  // speech engine that cannot answer offline. Choose a local voice just for
  // this utterance; do not change the saved preference.
  if(!offline&&askHub(t))return;
  const s=window.speechSynthesis;if(!s||!window.SpeechSynthesisUtterance)return;
  const all=s.getVoices(),available=offline?all.filter(v=>v.localService===true):all;
  if(offline&&!available.length)return; // Accessible menu/target text stays visible; no silent wait.
  const en=available.filter(v=>/^en([-_]|$)/i.test(v.lang)),l=en.length?en:available;
  const v=offline?(available.find(x=>x.name===VO.voiceName)||l[0]):(l.find(x=>x.name===VO.voiceName)||l[VO.voiceIndex]||l[0]);
  const id=TALK.id,u=new SpeechSynthesisUtterance(t);
  if(v)u.voice=v;u.rate=VO.rate;u.pitch=VO.pitch;u.volume=VO.volume;u.onend=u.onerror=()=>{if(id===TALK.id)TALK.until=0};
  TALK.until=performance.now()+Math.min(30000,1500+u.text.length*85/VO.rate);try{s.speak(u)}catch(e){TALK.until=0}}
function hush(){TALK.id++;TALK.until=0;if(lent){const s=lent;lent=null;try{s.cancel(window)}catch(e){}}try{speechSynthesis.cancel()}catch(e){}}
const waiting=()=>AID.wait&&(menu||!combatTime())&&performance.now()<TALK.until; /* the highlight waits for speech, unless the robots don't */
const reading=()=>waiting()&&TALK.id===TALK.banner&&T<TALK.by; /* a banner is heard to its end before the turn starts, for eight seconds at most */
const itemTalk=it=>[it.n,it.opt?optText(it.opt):it.em,it.d].filter(Boolean).join('. ')+'.';
const menuTalk=()=>{const m=menu;if(m.h===lastH)return'';lastH=m.h;return[m.h,m.s,m.book?[...document.querySelectorAll('#book p')].map(p=>p.textContent).join('. '):''].filter(Boolean).join('. ')+'. '};
const heartTalk=()=>{if(!hero||hero.hp===heardHp)return'';heardHp=hero.hp;const w=Math.floor(hero.hp),n=(w||'')+(hero.hp%1?(w?' and a half':'Half a'):'');return n+(hero.hp>1?' hearts. ':' heart. ')};
addEventListener('pagehide',hush);

/* ---------- the hub's settings. One is used when it changes on the hub, so a choice made in this game lasts until then ---------- */
function took(k,v,ok,f){if(!ok||cfg.hub[k]===v)return false;const was=cfg.hub[k];cfg.hub[k]=v;f(v,was);save();return true}
function tellHub(k){if(k==='talk'&&!cfg.talk)hush();if(!HUB.on)return;const ms=Math.round(cfg[k]*1000);
  if(k==='sw'){cfg.hub.autoScan=cfg.sw===1;HUB.tellScan({autoScan:cfg.sw===1})}
  else if(k==='scan'&&[1000,2000,3000,4000,5000].includes(ms)){cfg.hub.scanInterval=ms;HUB.tellScan({scanInterval:ms})}
  else if(k==='rep'&&[50,100,200,300].includes(ms)){cfg.hub.inputSensitivity=ms;HUB.tellScan({inputSensitivity:ms})}
  else if(k==='talk'){cfg.hub.ttsEnabled=!!cfg.talk;HUB.tellVoice({ttsEnabled:!!cfg.talk})}
  else return;save()}
const fromHub={
  scan(p){const was=JSON.stringify(AID);
    if(typeof p.spaceBrake==='boolean')AID.brake=p.spaceBrake;if(typeof p.waitForSpeech==='boolean')AID.wait=p.waitForSpeech;
    if(['off','chosen','auto'].includes(p.parking))AID.parking=p.parking;if([1,2,3].includes(p.loopsBeforeParking))AID.loops=p.loopsBeforeParking;
    const a=took('autoScan',p.autoScan,typeof p.autoScan==='boolean',v=>cfg.sw=v?1:2),b=took('scanInterval',p.scanInterval,[1000,2000,3000,4000,5000].includes(p.scanInterval),v=>cfg.scan=v/1000),
      c=took('inputSensitivity',p.inputSensitivity,[50,100,200,300].includes(p.inputSensitivity),v=>cfg.rep=v/1000);
    return a||b||c||was!==JSON.stringify(AID)},
  voice(p){for(const[k,a,b]of[['rate',.5,2],['pitch',0,2],['volume',0,1]])if(typeof p[k]==='number'&&p[k]>=a&&p[k]<=b)VO[k]=p[k];
    if(p.voiceName===null||typeof p.voiceName==='string')VO.voiceName=p.voiceName;if(Number.isInteger(p.voiceIndex)&&p.voiceIndex>=0)VO.voiceIndex=p.voiceIndex;
    return took('ttsEnabled',p.ttsEnabled,typeof p.ttsEnabled==='boolean',v=>{cfg.talk=v?1:0;if(!v)hush()})},
  display(p){const was=JSON.stringify(AID);if(typeof p.highContrast==='boolean')AID.hc=p.highContrast;if(typeof p.largeText==='boolean')AID.big=p.largeText;
    if(p.highlight in SEL)AID.sel=SEL[p.highlight];
    const m=took('reducedMotion',p.reducedMotion,typeof p.reducedMotion==='boolean',(v,old)=>{if(v)cfg.fx=0;else if(old)cfg.fx=1});
    document.body.classList.toggle('hc',AID.hc);document.body.classList.toggle('big',AID.big);document.body.style.setProperty('--sel',AID.sel||'var(--hot)');
    return m||was!==JSON.stringify(AID)},
  changed(){resize();if(menu&&menu.title)titleMenu();else if(menu){const at=Math.max(0,scan.i);drawItems();fitBox();if(menu.pic)drawPic();setScan(menu.items,at);if(!scan.parked){said='';menuSay()}}else{said='';fitSay();if(mode==='pick')setScan(targets())}}};
const exitItem=()=>HUB.on?[{n:'Exit to hub',f(){hush();HUB.exit()}}]:[];
/* large text: the biggest size that still fits without scrolling */
const SIZES=[1.35,1.25,1.15,1.08,1];
function fitBox(){const b=$('#box'),over=()=>b.scrollHeight>b.clientHeight+1;b.style.zoom='';b.classList.remove('two','tight');if(!menu)return;
  if(!menu.title){if(over()&&menu.items.length>5&&innerWidth>760)b.classList.add('two');if(over())b.classList.add('tight')} /* long menus go into two columns, or closer together, rather than scroll */
  if(!AID.big)return;const m=$('#menu').getBoundingClientRect();for(const z of SIZES){b.style.zoom=z;const r=b.getBoundingClientRect();if(b.scrollHeight<=b.clientHeight&&r.top>=m.top-1&&r.bottom<=m.bottom+1&&r.right<=m.right+1)return}}
function fitSay(){const s=$('#say');s.style.zoom='';if(!AID.big)return;const p=$('#panel').getBoundingClientRect();for(const z of SIZES){s.style.zoom=z;const r=s.getBoundingClientRect();if(r.bottom<=p.bottom-2&&r.top>=p.top+2&&r.right<=p.right+1)return}}
addEventListener('resize',()=>{fitBox();fitSay()});

HUB.start(fromHub);Object.keys(cfg.found).filter(k=>SEC[k]).forEach(HUB.secret);resize();titleMenu();try{window.focus()}catch(e){}
requestAnimationFrame(frame);
if(location.hash==='#test')window.HS={statBadges,placeStatBadges,SEC,TR,SHOW,fuse,nameOf,descOf,plan,tricksOf,book,turn,wear,cfg,W_,KIND,ACTS,UPS,scan,press,tick,render,foretell,actionFor,rel,enter,fight,headOf,newRun,startPick,hud,drawPic,help,cards,route,won,openMenu,get s(){return{mode,menu,hero,run,foes,fx,mods,W,Hh,queue,D,words,opening,budget,actT}},set(k,v){if(k==='mode')mode=v;if(k==='queue')queue=v},spawn,noDebounce(){lastPress=-9},HUB,AID};
