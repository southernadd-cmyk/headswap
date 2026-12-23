'use strict';
/* ---------- the Switch Game Hub: messages, each player's own save, and Exit ----------
   Follows docs/PROTOCOL.md in southernadd-cmyk/switch. Messages count only when they come from the page around the game,
   at the address the game was opened from. Outside a hub, everything here does nothing and the game uses its own save. */
const HUB=(()=>{
  const inside=window.parent!==window,SCAN='narbe-scan-settings',VOICE='narbe-voice-settings',DISP='switch-hub-display-settings';
  let origin=null,host=false,H=null;
  if(inside){try{origin=new URL(document.referrer).origin}catch(e){}
    try{host=parent.location.origin===location.origin&&/\/switch\/(index\.html)?$/.test(parent.location.pathname);if(host)origin=location.origin}catch(e){}}
  const id=new URLSearchParams(location.search).get('hubProfile'),mine=id!==null&&host&&/^[0-9a-f]{32}$/.test(id);
  const REC={'headswap':'prefs','headswap-run':'run'};
  const post=m=>{if(inside&&origin&&origin!=='null')try{parent.postMessage(m,origin)}catch(e){}};
  const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
  const obj=p=>p&&typeof p==='object'&&!Array.isArray(p);
  const api={on:host,canSave:id===null||mine, /* a broken player link saves nothing, so it can't overwrite anyone */
    key:k=>mine?`switch-hub-save-v1:${id}:headswap:${REC[k]}`:k,
    tellScan:s=>post({type:SCAN+'-changed',settings:s}),tellVoice:s=>post({type:VOICE+'-changed',settings:s}),
    exit:()=>post({action:'focusBackButton'}),
    /* achievements (hub.config.json lists them): only for a hub player. A secret remix counts towards its total by name */
    award:id=>{if(mine)post({type:'hub-achievement-unlocked',achievementId:id})},
    secret:c=>{if(mine)post({type:'hub-achievement-progress',eventId:'secret-remix',occurrenceId:c})},
    start(h){H=h;if(!inside)return;
      if(host){const a=read(SCAN),b=read(VOICE),c=read('switch-hub-v1');if(obj(a))H.scan(a);if(obj(b))H.voice(b);if(obj(c))H.display(c)}
      addEventListener('message',e=>{if(e.source!==parent||!origin||e.origin!==origin||!obj(e.data)||!obj(e.data.settings))return;
        const f={[SCAN+'-changed']:H.scan,[VOICE+'-changed']:H.voice,[DISP+'-changed']:H.display}[e.data.type];if(!f)return;
        const first=!api.on;api.on=true;if(f(e.data.settings)||first)H.changed()});
      for(const t of[SCAN,VOICE,DISP])post({type:t+'-request'})}};
  return api})();

