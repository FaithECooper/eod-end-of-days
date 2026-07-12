/* Entry point: menu, game flow, saves, choice stats, endings gallery. */
import {newGame, node, choose, advanceAuto, serialize, deserialize} from './engine.js';
import {SCENES, ENDINGS} from './story.js';
import * as ui from './ui.js';
import * as snd from './sound.js';

let S=null, lastCh=0, serverAvailable=false, choiceStats=null;

async function probe(){
  try{ const r=await fetch('/api/load'); serverAvailable = r.ok || r.status===404;
    return r.ok ? await r.json() : null; }catch(e){ serverAvailable=false; return null; }
}
const api = {
  save: ()=>{ if(!serverAvailable||!S||S.over) return;
    fetch('/api/save',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(serialize(S))}).catch(()=>{}); },
  clearSave: ()=>{ if(serverAvailable) fetch('/api/save',{method:'DELETE'}).catch(()=>{}); },
  stat: (scene,choice)=>{ if(serverAvailable) fetch('/api/stats',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({scene,choice})}).catch(()=>{}); },
  stats: async ()=>{ if(!serverAvailable) return null;
    try{ const r=await fetch('/api/stats'); return r.ok? await r.json():null; }catch(e){ return null; } },
  ending: async (id,name)=>{ if(!serverAvailable) return null;
    try{ const r=await fetch('/api/endings',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({id,name})}); return r.ok? await r.json():null; }catch(e){ return null; } },
  endings: async ()=>{ if(!serverAvailable) return null;
    try{ const r=await fetch('/api/endings'); return r.ok? await r.json():null; }catch(e){ return null; } },
};

function render(){
  const n=node(S);
  if(S.over){ finishGame(); return; }
  if(n.recap){ renderRecapFlow(); return; }
  if(S.ch!==lastCh){ lastCh=S.ch; ui.showChapterCard(S.ch, ()=>ui.renderScene(S)); return; }
  ui.renderScene(S);
}
async function renderRecapFlow(){
  choiceStats = await api.stats();
  ui.renderHeader(S);
  ui.renderRecap(S, choiceStats);
}
async function finishGame(){
  snd.stopMusic();
  snd.setAmbience(null);
  api.clearSave();
  const gallery = await api.ending(S.ending, S.name) || await api.endings();
  ui.showFinalBeat(()=>ui.renderEnding(S, gallery));
}

ui.hooks.onChoose=(i)=>{
  const before=S.scene;
  const c=choose(S,i);
  if(c){
    api.stat(before, c._i);
    if(c.note) ui.showNote(c.note, c.note.startsWith('♥')?'heart':'note');
    api.save();
  }
  render();
};
ui.hooks.onContinue=()=>{
  advanceAuto(S);
  api.save();
  render();
};
ui.hooks.onRestart=()=>location.reload();

function boot(state){
  S=state; lastCh=0;
  document.getElementById('start').style.display='none';
  document.getElementById('app').style.display='flex';
  render();
}

/* ---- menu ---- */
const save = await probe();
const gal = await api.endings();
if(gal && gal.lastName) document.getElementById('playerName').value=gal.lastName;
if(gal && gal.unlocked && gal.unlocked.length)
  document.getElementById('menuGallery').textContent=`Endings found so far: ${gal.unlocked.length}/${Object.keys(ENDINGS).length}`;
if(!serverAvailable)
  document.getElementById('saveNote').textContent='Static hosting detected — saves, player stats, and the endings gallery need "npm start".';

document.getElementById('beginBtn').onclick=()=>{
  const name=(document.getElementById('playerName').value||'').replace(/[<>&"']/g,'').trim().slice(0,20)||'Riley';
  boot(newGame(name));
};
const cont=document.getElementById('continueBtn');
if(save && save.v===1 && !save.over){
  cont.style.display='inline-block';
  cont.textContent=`Continue — ${save.name}, ${['','Monday','Tuesday','Wednesday','Thursday','Friday'][save.ch]||''}`;
  cont.onclick=()=>{ try{ boot(deserialize(save)); }catch(e){ cont.style.display='none'; } };
}
document.getElementById('soundBtn').onclick=()=>{
  const v=!snd.isOn(); snd.setOn(v);
  document.getElementById('soundBtn').textContent = v?'🔊':'🔇';
};

/* ---- settings menu ---- */
const settingsApi = {
  load: async ()=>{ if(!serverAvailable) return null;
    try{ const r=await fetch('/api/settings'); return r.ok? await r.json():null; }catch(e){ return null; } },
  save: (cfg)=>{ if(serverAvailable) fetch('/api/settings',{method:'POST',
    headers:{'Content-Type':'application/json'}, body:JSON.stringify(cfg)}).catch(()=>{}); },
};
let cfg = { music:0.6, sfx:0.8, amb:0.5, voice:true, speed:'normal' };
const saved = await settingsApi.load();
if(saved) cfg = {...cfg, ...saved};
function applyCfg(persist){
  snd.applySettings({music:+cfg.music, sfx:+cfg.sfx, amb:+cfg.amb, voice:!!cfg.voice});
  ui.setTextSpeed(cfg.speed);
  document.getElementById('sMusic').value = cfg.music*100;
  document.getElementById('sSfx').value   = cfg.sfx*100;
  document.getElementById('sAmb').value   = cfg.amb*100;
  document.getElementById('sVoice').checked = !!cfg.voice;
  document.querySelectorAll('input[name=speed]').forEach(r=>r.checked = r.value===cfg.speed);
  if(persist) settingsApi.save(cfg);
}
applyCfg(false);
const modal=document.getElementById('settings');
function toggleSettings(force){
  const show = force!==undefined ? force : modal.style.display!=='flex';
  modal.style.display = show?'flex':'none';
  if(show) snd.sfx('paper');
}
document.getElementById('gearBtn').onclick=()=>toggleSettings();
document.getElementById('settingsClose').onclick=()=>toggleSettings(false);
modal.addEventListener('click', e=>{ if(e.target===modal) toggleSettings(false); });
document.getElementById('sMusic').oninput=e=>{ cfg.music=e.target.value/100; applyCfg(true); };
document.getElementById('sSfx').oninput  =e=>{ cfg.sfx  =e.target.value/100; applyCfg(true); snd.sfx('click'); };
document.getElementById('sAmb').oninput  =e=>{ cfg.amb  =e.target.value/100; applyCfg(true); };
document.getElementById('sVoice').onchange=e=>{ cfg.voice=e.target.checked; applyCfg(true); if(cfg.voice) snd.voiceBlip('marcus'); };
document.querySelectorAll('input[name=speed]').forEach(r=> r.onchange=()=>{ cfg.speed=r.value; applyCfg(true); });
document.getElementById('saveQuitBtn').onclick=()=>{ api.save(); location.reload(); };
document.getElementById('restartBtn').onclick=()=>{
  if(confirm('Restart the week from Monday? Your current save will be replaced.')){ api.clearSave(); location.reload(); }
};
window.addEventListener('keydown', e=>{
  if(e.key==='Escape' && S){ toggleSettings(); return; }
  if(document.getElementById('settings').style.display==='flex') return;
  if(!S || S.over) return;
  if(e.key===' '){ if(ui.skipType()) e.preventDefault(); return; }
  const i=+e.key-1;
  if(i>=0 && i<9){
    const btns=[...document.querySelectorAll('#choices .choice:not(.cont)')];
    if(btns[i]) btns[i].click();
  }
  if(e.key==='Enter'){ const c=document.querySelector('#choices .cont')||document.getElementById('recapGo'); if(c) c.click(); }
});
document.getElementById('sceneText').addEventListener('click', ()=>ui.skipType());
