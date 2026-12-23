window.playRun=(pol,diff,who,o={})=>{
 HS.manual=true;Object.assign(HS.cfg,{sw:1,time:o.time||0,rep:0,snd:0,scan:o.scan||2,diff,who,fx:0});for(const k of['moves','rip','element','remix','dodge',...Object.keys(HS.KIND)])HS.cfg.seen[k]=o.cards?0:1;if(o.cards)HS.cfg.seen={};
 HS.newRun();let t=0,res='timeout',log=[],lastStop='',acts={},falls=0,res2={},stall=0,lt=0,hurt={},lhp=HS.s.hero.hp;
 const cnt=e=>Math.ceil(e.wt-e.tm-.001);
 const score=(e)=>{const s=HS.s,H=s.hero;const f=HS.foretell(e),a=HS.actionFor(e);let v=0,rem=new Set;
   const pushy=a==='blit'||H.head.els.includes('water')||H.head.els.includes('earth')||a==='wave';
   f.forEach((r,q)=>{const w=q.boss?1.3:({medic:2,thief:1.4,big:1.7,champ:2,shoot:1.3,bomb:1}[q.t]||1);
     if(r.res==='Pop'){v+=3*w-(q.st==='glitch'?1.5:0);rem.add(q)}else if(r.res==='Boom'){v+=2;rem.add(q);if(a!=='blit'&&Math.hypot(q.x-H.x,q.y-H.y)<130)v-=5}else if(r.res==='Glitch'){v+=3.6*w+(q.boss?6:0);rem.add(q)}else if(r.res==='Block')v+=1;else if(r.res&&r.res[0]==='-'){v+=r.d*.55*w;if(pushy&&!q.boss&&q.t!=='big'&&q.t!=='champ')rem.add(q);if(q.boss&&q.k.need&&q.st==='aim'&&q.took+r.d>=q.k.need)rem.add(q),v+=4}});
   if(a==='rip'){v+=4.5;rem.add(e);if(H.head.c!=='blit'&&H.head.n>0)v+=2.2-H.head.n*.7;if(e.boss)v+=50;if(e.t==='medic'&&H.hp<s.run.max-1)v+=2;if(cnt({wt:s.D.rec,tm:e.tm})<=1)v+=2}
   if(a==='grab')v+=4+e.hp*.4;
   if(a==='over')v+=1,s.foes.forEach(q=>rem.add(q));
   let dmg=0;s.foes.forEach(q=>{if(!q.turned&&(q.st==='wind'||q.st==='aim')&&cnt(q)<=1){if(a==='dodge')v+=1.2;else if(!rem.has(q)){let far=0;dmg+=(q.k.need?2:q.k.hurt||1)}}});
   if(s.fx.some(q=>q.shot&&Math.hypot(q.x-H.x,q.y-H.y)<330)){if(a!=='dodge')dmg+=.7}
   if(a==='dodge')dmg=0;
   if(a==='tree'&&H.hp<s.run.max)v+=1.5;
   return v-dmg*(H.hp<=2?7:4.5)};
 while(t<5400){HS.tick(1/40);t+=1/40;HS.noDebounce();const s=HS.s;
  if(!s.run){res='norun';break}
  if(s.hero.hp<lhp)hurt[s.run.act+'-'+s.run.stop]=(hurt[s.run.act+'-'+s.run.stop]||0)+lhp-s.hero.hp;lhp=s.hero.hp;
  const key=s.run.act+'-'+s.run.stop+(s.run.node&&s.run.node.type?s.run.node.type[0]:'');if(key!==lastStop){log.push(key+'@'+Math.round(t)+' hp'+s.hero.hp);lastStop=key}
  if(s.menu){const h=s.menu.h;stall++;if(stall>400){res='STALL '+h;break}
   if(h==='Signal lost'){res='lost '+s.run.act+'-'+s.run.stop;break}if(h.startsWith('Dead Air is')){res='WIN';break}
   if(h==='You’re down')falls++;
   let i=0;if(h==='Where next?'&&pol==='smart'){const it=s.menu.items;const k=it.findIndex(x=>/Repair/.test(x.n));i=k>=0&&s.hero.hp<=s.run.max*.6?k:Math.random()*it.length|0}
   else if(s.menu.items.length>1&&(h!=='You’re down'))i=Math.random()*s.menu.items.length|0;
   if(h==='Paused')i=0;
   HS.scan.i=i;HS.press(1);continue}
  stall=0;
  if(s.mode==='pick'){const L=HS.scan.list;let c;const real=L.filter(x=>x!=='menu');
    if(pol==='near')c=real[0];else if(pol==='random')c=real[Math.random()*real.length|0];
    else{let b=-1e9;for(const x of real){const v=score(x)+Math.random()*(o.noise||.3);if(v>b){b=v;c=x}}}
    const a=HS.actionFor(c);acts[a]=(acts[a]||0)+1;if(o.wait){let g=0;while(g++<4000&&HS.s.mode==='pick'&&HS.scan.list[HS.scan.i]!==c&&!c.dead){HS.tick(1/40);t+=1/40}if(HS.s.mode!=='pick'||HS.scan.list[HS.scan.i]!==c){lt=t;continue}for(let q=0;q<20;q++){HS.tick(1/40);t+=1/40}HS.noDebounce();lt=t;HS.press(1)}else{HS.scan.i=L.indexOf(c);lt=t;HS.press(1)}if(o.think)for(let q=0;q<o.think*40;q++)0}
  else if(t-lt>25){res='STUCK '+s.mode+' '+JSON.stringify({o:s.opening,q:s.queue.length,f:s.foes.map(f=>[f.t,f.st,f.hp]),fx:s.fx.filter(f=>f.block).length,d:!!s.hero.dash});break}
 }
 const r=HS.s.run||{};return{res,t:Math.round(t),turns:r.turns,rip:r.ripped,pop:r.popped,mix:r.remixed,falls,score:r.score,max:r.max,acts,log,hurt}}
