/* Rendering: scenes, choices, consequence notes, recaps, endings. */
import {CHAPTERS, CAST, ENDINGS, MOODS, CH_MOOD, SCENE_SFX} from './story.js';
import {node, resolveText, choicesFor, partnerOf, KEY_CHOICES, endingText, endingEpilogues} from './engine.js';
import {drawPortrait} from './portraits.js';
import * as snd from './sound.js';

export const $=(id)=>document.getElementById(id);
export const hooks = {onChoose:null, onContinue:null, onRestart:null};

/* who's "on screen" per scene */
const SPEAKERS = {
  m2:'frank', m3:'gerry', m5:'avery', m6:'marcus', m7:'dana', m8:'todd', m9:'gerry',
  t3a:'avery', t3b:'marcus', t4:'zoe', t5:'gerry',
  t6_avery:'avery', t6_marcus:'marcus', t6_dana:'dana',
  w1:'linda', w2:'frank', w3:'linda', w4:'gerry',
  w5_avery:'avery', w5_marcus:'marcus', w5_dana:'dana', w6:'zoe',
  th1:'gerry', th1_fired:'frank', th2:'marcus',
  th3:(s)=>partnerOf(s)||'zoe', th4:'todd',
  f_office:'gerry', f_bunker:'todd', f_shelter:'frank',
};

const SPEEDS = {slow:[1,24], normal:[3,14], fast:[7,8], instant:null};
let speedKey='normal';
export function setTextSpeed(k){ if(SPEEDS[k]!==undefined) speedKey=k; }

let typeTimer=null, curSpeaker=null;
function typewrite(el, text, done){
  if(SPEEDS[speedKey]===null){ el.dataset.full=text; typewriteInstant(el, text); done&&done(); return; }
  clearInterval(typeTimer);
  el.innerHTML=''; el.dataset.full=text;
  const paras = text.split('\n\n').map(p=>{
    const d=document.createElement('p');
    d.innerHTML = p.replaceAll('**','§').split('§').map((seg,i)=>i%2?`<b>${seg}</b>`:seg).join('');
    return d;
  });
  paras.forEach(p=>el.appendChild(p));
  const nodes=[...el.querySelectorAll('p')];
  const fulls=nodes.map(n=>n.innerHTML);
  nodes.forEach(n=>n.innerHTML='');
  let pi=0, ci=0, blip=0;
  const [CHARS, MS] = SPEEDS[speedKey];
  el.classList.add('typing');
  typeTimer=setInterval(()=>{
    for(let k=0;k<CHARS;k++){
      if(pi>=nodes.length){ clearInterval(typeTimer); typeTimer=null; el.classList.remove('typing'); done&&done(); return; }
      ci++;
      // step through the HTML safely: reveal by slicing rendered text via textContent trick
      const full=fulls[pi];
      let count=0, out='', inTag=false;
      for(const ch of full){
        if(ch==='<') inTag=true;
        out+=ch;
        if(ch==='>'){ inTag=false; continue; }
        if(!inTag){ count++; if(count>=ci) break; }
      }
      nodes[pi].innerHTML=out;
      if(++blip % 3 === 0) snd.voiceBlip(curSpeaker||'narrator');
      if(count<ci){ pi++; ci=0; }
    }
  }, MS);
}
export function skipType(){
  if(!typeTimer) return false;
  clearInterval(typeTimer); typeTimer=null;
  const el=$('sceneText');
  el.classList.remove('typing');
  typewriteInstant(el, el.dataset.full||'');
  return true;
}
function typewriteInstant(el, text){
  el.innerHTML = text.split('\n\n').map(p=>'<p>'+p.replaceAll('**','§').split('§').map((seg,i)=>i%2?`<b>${seg}</b>`:seg).join('')+'</p>').join('');
}

export function renderHeader(s){
  const c=CHAPTERS[s.ch];
  $('hudDay').textContent = c ? c.day : '';
  $('hudEta').textContent = c ? c.sub : '';
  $('hudName').textContent = s.name;
}

function showCard(day, title, sub, ms, done){
  $('chDay').textContent=day;
  $('chTitle').textContent=title;
  $('chSub').textContent=sub;
  const card=$('chapterCard');
  card.style.display='flex';
  let fired=false;
  const go=()=>{ if(fired) return; fired=true; card.style.display='none'; card.onclick=null; done&&done(); };
  card.onclick=go;
  setTimeout(go, ms);
}
export function showChapterCard(ch, done){
  const c=CHAPTERS[ch];
  snd.sfx('chapter');
  showCard(c.day, c.title, c.sub, 2300, done);
}
export function showFinalBeat(done){
  showCard('FRIDAY', '5:01 PM', 'END OF DAY', 2000, done);
}

let lastSfxScene=null;
export function renderScene(s){
  renderHeader(s);
  const n=node(s);
  // adaptive score + room tone + object foley
  snd.setMood(MOODS[s.scene] || CH_MOOD[n.ch] || 'mundane');
  snd.setAmbience(n.ch===5 ? 'storm' : 'office');
  if(SCENE_SFX[s.scene] && lastSfxScene!==s.scene){ snd.sfx(SCENE_SFX[s.scene]); lastSfxScene=s.scene; }
  // portrait
  const spk = typeof SPEAKERS[s.scene]==='function' ? SPEAKERS[s.scene](s) : SPEAKERS[s.scene];
  curSpeaker = spk || 'narrator';
  const wrap=$('portraitWrap');
  if(spk && CAST[spk]){
    wrap.style.display='flex';
    drawPortrait($('portrait'), spk);
    $('portraitName').textContent = CAST[spk].name.replace('{name}', s.name);
    $('portraitRole').textContent = CAST[spk].role;
  } else wrap.style.display='none';
  // text then choices
  $('choices').innerHTML='';
  $('recap').style.display='none';
  $('scenePanel').style.display='block';
  typewrite($('sceneText'), resolveText(n,s), ()=>renderChoices(s));
}

export function renderChoices(s){
  const n=node(s);
  const box=$('choices');
  box.innerHTML='';
  const list=choicesFor(s);
  if(list.length===0 && (n.auto!==undefined)){
    const b=document.createElement('button');
    b.className='choice cont';
    b.textContent = n.ending ? '...' : 'Continue →';
    b.onclick=()=>{ snd.sfx('paper'); hooks.onContinue&&hooks.onContinue(); };
    box.appendChild(b);
    return;
  }
  list.forEach((c,i)=>{
    const b=document.createElement('button');
    b.className='choice';
    b.innerHTML=`<span class="key">${i+1}</span> ${escapeHtml(c.t)}`;
    b.onclick=()=>{ snd.sfx('click'); hooks.onChoose&&hooks.onChoose(i); };
    box.appendChild(b);
  });
}

let noteTimer=null;
export function showNote(text, kind='note'){
  const el=$('note');
  el.textContent = '◈ ' + text;
  el.className = 'note show ' + kind;
  snd.sfx(kind==='heart' ? 'heart' : 'note');
  clearTimeout(noteTimer);
  noteTimer=setTimeout(()=>el.classList.remove('show'), 3400);
}

const VIBES = {
  avery:[[5,'Avery leaves the deadpan off around you now.'],[3,'Avery answers your tickets first. You checked. It\'s a queue of one.']],
  marcus:[[5,'You\'re at the top of Marcus\'s spreadsheet.'],[3,'Marcus calms down when you\'re in the room.']],
  dana:[[5,'Dana stopped almost-ing around you.'],[3,'Dana\'s door is open when it\'s you.']],
  todd:[[4,'Todd has run the numbers on you. You\'re in them.'],[3,'Todd nods at you in hallways. From Todd, that\'s a medal.']],
  gerry:[[3,'Gerry calls you "a rock" in meetings. He means it as a compliment. Probably.']],
  zoe:[[2,'Zoe puts the phone away when you talk.']],
  linda:[[2,'Linda labeled a yogurt for you. FOR you.']],
  frank:[[2,'Frank stops mopping when you pass. Frank stops for almost no one.']],
};
function vibeLines(s){
  const out=[];
  for(const [who,tiers] of Object.entries(VIBES)){
    const r=s.rels[who]||0;
    for(const [min,line] of tiers){ if(r>=min){ out.push([r,line]); break; } }
  }
  return out.sort((a,b)=>b[0]-a[0]).slice(0,2).map(x=>x[1]);
}

export function renderRecap(s, stats){
  $('scenePanel').style.display='none';
  const box=$('recap');
  box.style.display='block';
  const ch=s.ch;
  const keys=KEY_CHOICES[ch]||[];
  let rows='';
  for(const [sceneId,label] of keys){
    const h=s.history.find(x=>x.scene===sceneId);
    if(!h) continue;
    let pct='';
    if(stats && stats[sceneId]){
      const counts=stats[sceneId];
      const total=Object.values(counts).reduce((a,b)=>a+b,0);
      const mine=counts[h.choice]||0;
      if(total>0) pct=`<span class="pct">${Math.round(mine/total*100)}% of players chose the same</span>`;
    }
    rows+=`<div class="recapRow"><div class="recapLabel">${label}</div><div class="recapChoice">“${escapeHtml(h.text)}”${pct}</div></div>`;
  }
  const vibes=vibeLines(s);
  const vibeHtml = vibes.length ? `<div class="recapLabel" style="margin-top:16px;">WHERE YOU STAND</div>` +
    vibes.map(v=>`<div class="vibe">${v}</div>`).join('') : '';
  box.innerHTML=`<div class="recapHead">${CHAPTERS[ch].day} — ${CHAPTERS[ch].title}</div>
    <div class="recapSub">Your day, in the choices that mattered:</div>${rows||'<div class="recapRow">A quiet day. Those count too.</div>'}
    ${vibeHtml}
    <button class="choice cont" id="recapGo">${ch<5?'Sleep. Next: '+CHAPTERS[ch+1].day:'—'} →</button>`;
  $('recapGo').onclick=()=>{ snd.sfx('click'); hooks.onContinue&&hooks.onContinue(); };
}

export function renderEnding(s, gallery){
  $('scenePanel').style.display='none';
  $('recap').style.display='none';
  const e=ENDINGS[s.ending];
  const STING={best:'good',good:'good',heroic:'bitter',bittersweet:'bitter',quiet:'bitter',
    ironic:'bitter','romantic-tragic':'bitter','dark-comic':'dark',worst:'dark'};
  const st=STING[e.tone]||'bitter';
  snd.stinger(st);
  setTimeout(()=>snd.setMood(st==='dark' ? 'suspense' : 'peaceful'), 2200);
  const eps=endingEpilogues(s);
  const epHtml=eps.map(([who,txt])=>{
    return `<div class="ep"><canvas class="epFace" data-who="${who}" width="72" height="72"></canvas>
      <div><div class="epName">${CAST[who].name}</div><div class="epText">${escapeHtml(txt)}</div></div></div>`;
  }).join('');
  const total=Object.keys(ENDINGS).length;
  const unlocked=(gallery&&gallery.unlocked)?gallery.unlocked.length:1;
  const galleryHtml=Object.entries(ENDINGS).map(([id,def])=>{
    const got=gallery&&gallery.unlocked&&gallery.unlocked.includes(id);
    return `<span class="gcell ${got?'got':''}" title="${got?def.name:'???'}">${got?def.icon:'?'}</span>`;
  }).join('');
  const end=$('endScreen');
  end.style.display='flex';
  end.querySelector('.box').innerHTML=`
    <div class="endIcon">${e.icon}</div>
    <h2>${e.name}</h2>
    <div class="endTone ${s.turned?'turned':''}">${e.banner || (s.turned ? 'The Bloom took you.' : 'You survived the Bloom.')}</div>
    <div class="endText">${endingText(s).split('\n\n').map(p=>`<p>${p}</p>`).join('')}</div>
    <h3>WHERE THEY ENDED UP</h3>
    <div class="eps">${epHtml}</div>
    <div class="galleryHead">ENDINGS FOUND — ${unlocked}/${total}</div>
    <div class="gallery">${galleryHtml}</div>
    <button class="choice cont" id="againBtn">Live the week again →</button>`;
  end.querySelectorAll('.epFace').forEach(cv=>{
    const who=cv.dataset.who;
    const turnedChar = (who==='marcus' && (s.ending==='together' || (s.flags.includes('secret_sym')&&!s.flags.includes('reported')&&s.ending!=='bunker'&&s.ending!=='basement')))
      || (who==='gerry' && !( s.flags.includes('boat')||s.flags.includes('sacrifice')||s.flags.includes('led_evac')||(s.rels.gerry>=3) ));
    drawPortrait(cv, who, {turned:turnedChar});
  });
  $('againBtn').onclick=()=>hooks.onRestart&&hooks.onRestart();
}

export function escapeHtml(x){ return String(x).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
