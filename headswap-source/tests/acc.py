import os,pathlib
os.chdir(os.path.dirname(os.path.abspath(__file__)))
GAME=(pathlib.Path('..')/'..'/'headswap.html').resolve().as_uri()
import json,collections
from playwright.sync_api import sync_playwright
J='''(n)=>{HS.manual=true;Object.assign(HS.cfg,{sw:1,time:0,rep:0,snd:0,scan:2,diff:0,who:0,fx:0});for(const k of['moves','rip','element','remix','dodge',...Object.keys(HS.KIND)])HS.cfg.seen[k]=1;
 const bad={},ok={},ex=[];for(let r=0;r<n;r++){HS.newRun();let t=0;while(t<900){HS.tick(1/40);t+=1/40;HS.noDebounce();const s=HS.s;
  if(s.menu){const h=s.menu.h;if(h==='Signal lost'||h.startsWith('Dead Air is'))break;HS.scan.i=(h==='You’re down'||h==='Paused')?0:Math.random()*s.menu.items.length|0;HS.press(1);continue}
  if(s.mode!=='pick')continue;const L=HS.scan.list.filter(x=>x!=='menu'),c=L[Math.random()*L.length|0],a=HS.actionFor(c),R=HS.foretell(c),pre=new Map(s.foes.map(f=>[f,{hp:f.hp,st:f.st,sh:f.shield,ph:f.phase}])),c0=s.hero.head.c;
  HS.scan.i=HS.scan.list.indexOf(c);HS.press(1);if(HS.s.mode!=='act')continue;let g=0;
  while(g++<400){const z=HS.s;if(z.menu||z.budget<1||z.mode!=='act')break;HS.tick(1/40)}
  for(const [f,p] of pre){const q=R.get(f)||{res:''};if(q.res==='Rip')continue;const act=f.dead?'dead':f.st==='glitch'&&p.st!=='glitch'?'Glitch':f.hp!==p.hp?'-'+(p.hp-f.hp):f.shield<p.sh?'Block':'';
    const want=q.res==='Pop'||q.res==='Boom'?'dead':q.res;const k=a+(f.t==='bomb'||[...R.values()].some(v=>v.res==='Boom')?'+boom':'');if(act===want)ok[k]=(ok[k]||0)+1;else{(bad[k]=bad[k]||{})[want+'>'+act]=((bad[k]||{})[want+'>'+act]||0)+1}}
 }}return{ok,bad}}'''
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1280,'height':760}); err=[]; pg.on('pageerror',lambda e:err.append(str(e)))
    pg.goto(GAME+'#test'); pg.wait_for_timeout(200); r=pg.evaluate(J,25)
    tot=sum(r['ok'].values()); bd=sum(sum(v.values()) for v in r['bad'].values()); print('match',tot,'miss',bd,round(100*tot/(tot+bd),2),'%')
    for k,v in sorted(r['bad'].items(),key=lambda x:-sum(x[1].values())): print(k,r['ok'].get(k),dict(sorted(v.items(),key=lambda x:-x[1])[:7]))
    print(err); b.close()
