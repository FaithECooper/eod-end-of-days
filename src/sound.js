/* ============================================================
   EOD adaptive audio engine — 100% procedural, 100% royalty-free
   (every note is synthesized at runtime; nothing is sampled).

   Architecture:  master ─┬─ music (per-mood crossfading generators + reverb)
                          ├─ amb   (office room tone / storm bed)
                          ├─ sfx   (UI + object effects)
                          └─ voice (per-character dialogue blips)
   ============================================================ */

let AC=null, bus=null, muted=false;
const settings = { music:0.6, sfx:0.8, amb:0.5, voice:true };

export const MOOD_NAMES = ['mundane','peaceful','comedy','romantic','suspense','finale'];

function ac(){
  if(!AC){
    AC = new (window.AudioContext||window.webkitAudioContext)();
    const mk=(v, to)=>{ const g=AC.createGain(); g.gain.value=v; g.connect(to); return g; };
    const master = mk(1, AC.destination);
    bus = { master,
      music: mk(settings.music, master),
      amb:   mk(settings.amb,   master),
      sfx:   mk(settings.sfx,   master),
      voice: mk(settings.voice?0.9:0, master) };
    // one shared synthetic reverb for the music bus (generated impulse, ~2.2s)
    const conv=AC.createConvolver();
    const len=AC.sampleRate*2.2, ir=AC.createBuffer(2,len,AC.sampleRate);
    for(let ch=0;ch<2;ch++){ const d=ir.getChannelData(ch);
      for(let i=0;i<len;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.8); }
    conv.buffer=ir;
    bus.verbSend=AC.createGain(); bus.verbSend.gain.value=0.35;
    bus.verbSend.connect(conv); conv.connect(bus.music);
  }
  if(AC.state==='suspended') AC.resume();
  return AC;
}

/* ---------------- settings / mixer ---------------- */
export function applySettings(s){
  Object.assign(settings, s||{});
  if(bus){
    bus.music.gain.value = settings.music;
    bus.sfx.gain.value   = settings.sfx;
    bus.amb.gain.value   = settings.amb;
    bus.voice.gain.value = settings.voice ? 0.9 : 0;
  }
}
export function getSettings(){ return {...settings}; }
export const isOn=()=>!muted;
export function setOn(v){ muted=!v; if(bus) bus.master.gain.value = v?1:0; }

/* ---------------- tiny synth helpers ---------------- */
const F = (root, semi)=> root*Math.pow(2, semi/12);
const C3=130.81, C2=65.41;

function tone(out, {type='sine', f=440, glide=null, t, d=0.3, v=0.2, a=0.01, lp=null}){
  const o=AC.createOscillator(), g=AC.createGain();
  o.type=type; o.frequency.setValueAtTime(f, t);
  if(glide) o.frequency.exponentialRampToValueAtTime(glide, t+d);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(v, t+a);
  g.gain.exponentialRampToValueAtTime(0.0001, t+d);
  let node=o;
  if(lp){ const flt=AC.createBiquadFilter(); flt.type='lowpass'; flt.frequency.value=lp; o.connect(flt); node=flt; }
  node.connect(g); g.connect(out);
  o.start(t); o.stop(t+d+0.05);
}
let NOISE=null;
function noiseBuf(){
  if(!NOISE){ const len=AC.sampleRate*2; NOISE=AC.createBuffer(1,len,AC.sampleRate);
    const d=NOISE.getChannelData(0); for(let i=0;i<len;i++) d[i]=Math.random()*2-1; }
  return NOISE;
}
function noise(out, {t, d=0.2, v=0.1, type='lowpass', freq=1000, q=1, a=0.005, loop=false, glideTo=null}){
  const src=AC.createBufferSource(); src.buffer=noiseBuf(); src.loop=true;
  const flt=AC.createBiquadFilter(); flt.type=type; flt.frequency.setValueAtTime(freq,t); flt.Q.value=q;
  if(glideTo) flt.frequency.linearRampToValueAtTime(glideTo, t+d);
  const g=AC.createGain();
  g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(v,t+a);
  g.gain.exponentialRampToValueAtTime(0.0001, t+d);
  src.connect(flt); flt.connect(g); g.connect(out);
  src.start(t); src.stop(t+d+0.05);
}
const pick=(arr)=>arr[Math.floor(Math.random()*arr.length)];

/* ================= MOOD MUSIC GENERATORS =================
   Each mood is gen(t, barIdx, out): schedule exactly one bar. */
const MOODS_DEF = {

/* lo-fi office — dusty keys, brushed ticks, vinyl */
mundane:{ bpm:76, gen(t, bar, out){
  const prog=[[5,9,12,16],[4,7,11,14],[2,5,9,12],[0,4,7,11]];   // Fmaj7 Em7 Dm7 Cmaj7
  const ch=prog[bar%4], beat=60/76;
  for(const s of ch) tone(out,{type:'triangle', f:F(C3,s), t:t+0.02, d:beat*3.6, v:0.05, a:0.4, lp:900});
  tone(out,{type:'sine', f:F(C2,ch[0]), t, d:beat*1.7, v:0.14, a:0.02});
  tone(out,{type:'sine', f:F(C2,ch[0]), t:t+beat*2, d:beat*1.7, v:0.12, a:0.02});
  noise(out,{t:t+beat, d:0.05, v:0.05, type:'highpass', freq:5000});         // brush 2
  noise(out,{t:t+beat*3, d:0.05, v:0.05, type:'highpass', freq:5000});       // brush 4
  if(Math.random()<0.55) tone(out,{type:'sine', f:F(C3, pick(ch)+12), t:t+beat*pick([1.5,2.5,3]), d:0.5, v:0.06, a:0.02});
  for(let i=0;i<3;i++) noise(out,{t:t+Math.random()*beat*4, d:0.012, v:0.02, type:'bandpass', freq:3000+Math.random()*3000}); // vinyl
}},

/* warm pads, slow arps, air */
peaceful:{ bpm:60, gen(t, bar, out){
  const prog=[[0,4,7,11],[5,9,12,16],[9,12,16,19],[7,11,14,17]];  // Cmaj7 Fmaj7 Am7 G7-ish
  const ch=prog[bar%4], beat=1;
  for(const s of ch) tone(out,{type:'sawtooth', f:F(C3,s), t:t+0.02, d:3.9, v:0.028, a:1.2, lp:520});
  tone(out,{type:'sine', f:F(C2,ch[0]), t, d:3.8, v:0.11, a:0.5});
  ch.concat([ch[0]+12]).forEach((s,i)=>{
    if(Math.random()<0.8) tone(out,{type:'sine', f:F(C3,s+12), t:t+i*beat*0.75+0.1, d:1.1, v:0.05, a:0.05});
  });
}},

/* bouncy staccato — sitcom energy, never shrill */
comedy:{ bpm:112, gen(t, bar, out){
  const prog=[[0,4,7],[5,9,12],[7,11,14],[0,4,7]];
  const ch=prog[bar%4], beat=60/112;
  const walk=[ch[0], ch[0]+7, ch[0]+4, ch[0]+9];
  walk.forEach((s,i)=> tone(out,{type:'square', f:F(C2,s), t:t+i*beat, d:0.14, v:0.09, lp:700}));
  [0.5,1.5,2.25,3,3.5].forEach(b=>{
    if(Math.random()<0.75) tone(out,{type:'triangle', f:F(C3, pick(ch)+12), t:t+b*beat, d:0.1, v:0.08});
  });
  noise(out,{t:t+beat*1, d:0.03, v:0.06, type:'bandpass', freq:1800, q:6});   // woodblock-ish
  noise(out,{t:t+beat*3, d:0.03, v:0.06, type:'bandpass', freq:2200, q:6});
}},

/* soft keys, add9 shimmer, patient */
romantic:{ bpm:66, gen(t, bar, out){
  const prog=[[0,4,7,14],[9,12,16,23],[5,9,12,19],[7,11,14,21]];  // add9 colors
  const ch=prog[bar%4], beat=60/66;
  for(const s of ch) tone(out,{type:'triangle', f:F(C3,s), t:t+0.02, d:beat*3.8, v:0.045, a:0.6, lp:1100});
  tone(out,{type:'sine', f:F(C2,ch[0]), t, d:beat*3.6, v:0.1, a:0.2});
  if(Math.random()<0.65){
    const mel=pick([ch[1],ch[2],ch[3]])+12;
    tone(out,{type:'sine', f:F(C3,mel), t:t+beat*pick([1,2,2.5]), d:1.4, v:0.06, a:0.08});
    if(Math.random()<0.5) tone(out,{type:'sine', f:F(C3,mel+pick([2,3])), t:t+beat*3.2, d:1.2, v:0.05, a:0.08});
  }
}},

/* minor drone, sparse pulse, wrong notes far away */
suspense:{ bpm:54, gen(t, bar, out){
  const beat=60/54;
  tone(out,{type:'sawtooth', f:F(C2,0), t, d:beat*4.2, v:0.05, a:1.0, lp:220});
  tone(out,{type:'sawtooth', f:F(C2,7), t, d:beat*4.2, v:0.035, a:1.2, lp:200});
  tone(out,{type:'sine', f:F(C2,0)/2+0.7, t, d:beat*4.2, v:0.045, a:1.0});           // beating sub
  tone(out,{type:'sine', f:F(C2,0), t:t+beat*0.02, d:0.5, v:0.13, a:0.005});          // pulse
  if(Math.random()<0.4) tone(out,{type:'sine', f:F(C3, pick([1,6,13])+12), t:t+beat*(1+Math.random()*2.5), d:1.6, v:0.03, a:0.4});
  if(bar%4===3) noise(out,{t, d:beat*4, v:0.02, type:'bandpass', freq:600, q:2, a:beat*2, glideTo:1400});
}},

/* the sky opens — ostinato, timpani, rising panic that stays musical */
finale:{ bpm:100, gen(t, bar, out){
  const beat=60/100;
  const bass=[0,0,3,0, 0,0,3,5];
  bass.forEach((s,i)=> tone(out,{type:'sawtooth', f:F(C2,s), t:t+i*beat/2, d:0.22, v:0.09, lp:400+((bar*40)%800)}));
  for(let b=0;b<4;b++){
    tone(out,{type:'sine', f:F(C2,0)/2, glide:F(C2,0)/4, t:t+b*beat, d:0.3, v:0.16});  // timpani
    if(b===2) noise(out,{t:t+b*beat, d:0.08, v:0.07, type:'highpass', freq:3000});
  }
  const ch=bar%2? [0,3,7,10] : [0,3,7,12];
  for(const s of ch) tone(out,{type:'sawtooth', f:F(C3,s), t:t+0.02, d:beat*3.8, v:0.022, a:beat*1.5, lp:700});
  if(bar%4===2) tone(out,{type:'triangle', f:F(C3,24), t:t+beat*3.5, d:0.4, v:0.05});  // distant alarm
}},
};

/* ---------------- mood scheduler with crossfade ---------------- */
let cur=null;
export function setMood(name){
  if(!MOODS_DEF[name]) name='mundane';
  if(cur && cur.name===name) return;
  ac();
  if(cur){
    const old=cur;
    old.g.gain.cancelScheduledValues(AC.currentTime);
    old.g.gain.setValueAtTime(old.g.gain.value, AC.currentTime);
    old.g.gain.linearRampToValueAtTime(0.0001, AC.currentTime+1.4);
    clearInterval(old.timer);
    setTimeout(()=>{ try{old.g.disconnect();}catch(e){} }, 1600);
  }
  const def=MOODS_DEF[name];
  const g=AC.createGain(); g.gain.value=0.0001;
  g.connect(bus.music); g.connect(bus.verbSend);
  g.gain.linearRampToValueAtTime(1, AC.currentTime+1.4);
  const st={name, g, barIdx:0, nextT:AC.currentTime+0.08};
  const spb=(60/def.bpm)*4;
  const pump=()=>{ while(st.nextT < AC.currentTime+0.9){ def.gen(st.nextT, st.barIdx++, g); st.nextT+=spb; } };
  pump(); st.timer=setInterval(pump, 200);
  cur=st;
}
export function stopMusic(){
  if(!cur) return;
  const old=cur; cur=null;
  clearInterval(old.timer);
  if(AC){ old.g.gain.linearRampToValueAtTime(0.0001, AC.currentTime+0.8); }
  setTimeout(()=>{ try{old.g.disconnect();}catch(e){} }, 1000);
}

/* ---------------- ambience beds ---------------- */
let ambState=null;
export function setAmbience(kind){          // 'office' | 'storm' | null
  if(ambState && ambState.kind===kind) return;
  ac();
  if(ambState){ clearInterval(ambState.timer);
    ambState.g.gain.linearRampToValueAtTime(0.0001, AC.currentTime+1);
    const o=ambState; setTimeout(()=>{ try{o.g.disconnect();}catch(e){} },1200);
    ambState=null; }
  if(!kind) return;
  const g=AC.createGain(); g.gain.value=0.0001; g.connect(bus.amb);
  g.gain.linearRampToValueAtTime(1, AC.currentTime+1.5);
  const src=AC.createBufferSource(); src.buffer=noiseBuf(); src.loop=true;
  const flt=AC.createBiquadFilter();
  if(kind==='office'){ flt.type='lowpass'; flt.frequency.value=260; }
  else { flt.type='bandpass'; flt.frequency.value=500; flt.Q.value=0.6; }
  const nGain=AC.createGain(); nGain.gain.value = kind==='office'?0.05:0.09;
  src.connect(flt); flt.connect(nGain); nGain.connect(g); src.start();
  if(kind==='storm'){
    const lfo=AC.createOscillator(), lg=AC.createGain();
    lfo.frequency.value=0.13; lg.gain.value=260; lfo.connect(lg); lg.connect(flt.frequency); lfo.start();
    const sub=AC.createOscillator(), sg=AC.createGain();
    sub.type='sine'; sub.frequency.value=42; sg.gain.value=0.05; sub.connect(sg); sg.connect(g); sub.start();
  }
  const timer=setInterval(()=>{                       // distant office life / thunder
    if(!AC) return; const t=AC.currentTime+0.05;
    if(kind==='office'){
      const r=Math.random();
      if(r<0.4){ for(let i=0;i<3+Math.random()*4;i++)          // far-off keyboard
        noise(g,{t:t+i*0.09+Math.random()*0.04, d:0.015, v:0.018, type:'bandpass', freq:2500, q:4}); }
      else if(r<0.55) tone(g,{type:'sine', f:1174, t, d:0.4, v:0.012});   // someone's phone, one desk over
    } else {
      if(Math.random()<0.5) noise(g,{t, d:2.5, v:0.05, type:'lowpass', freq:120, a:0.8, glideTo:60});  // rumble
    }
  }, 6000+Math.random()*6000);
  ambState={kind, g, timer};
}

/* ---------------- character voice blips ---------------- */
const VOICES = {
  narrator:{f:0},                                              // paper ticks
  gerry:{f:165, type:'sawtooth', lp:900}, frank:{f:145, type:'sine'},
  dana:{f:255, type:'sine'},      avery:{f:295, type:'triangle'},
  linda:{f:285, type:'triangle'}, todd:{f:315, type:'square', lp:1200},
  marcus:{f:335, type:'square', lp:1500}, zoe:{f:415, type:'square', lp:1800},
  you:{f:230, type:'triangle'},
};
export function voiceBlip(who){
  if(!settings.voice) return;
  ac(); const t=AC.currentTime;
  const v=VOICES[who]||VOICES.narrator;
  if(!v.f){ noise(bus.voice,{t, d:0.012, v:0.015, type:'highpass', freq:4000}); return; }
  tone(bus.voice,{type:v.type, f:v.f*(0.95+Math.random()*0.1), t, d:0.045, v:0.05, lp:v.lp||2500});
}

/* ---------------- UI + object SFX ---------------- */
export function sfx(k){
  ac(); const t=AC.currentTime, o=bus.sfx;
  switch(k){
    case 'click':   tone(o,{type:'triangle', f:660, t, d:0.05, v:0.1});
                    noise(o,{t, d:0.02, v:0.04, type:'highpass', freq:4000}); break;
    case 'note':    tone(o,{type:'sine', f:523, t, d:0.16, v:0.14});
                    tone(o,{type:'sine', f:784, t:t+0.05, d:0.22, v:0.1}); break;
    case 'heart':   tone(o,{type:'sine', f:659, t, d:0.28, v:0.13});
                    tone(o,{type:'sine', f:988, t:t+0.13, d:0.32, v:0.1});
                    tone(o,{type:'sine', f:1319, t:t+0.26, d:0.3, v:0.06}); break;
    case 'chapter': [220,277,330,440].forEach((f,i)=>tone(o,{type:'triangle', f, t:t+i*0.12, d:0.5, v:0.11})); break;
    case 'paper':   noise(o,{t, d:0.14, v:0.05, type:'highpass', freq:2000, a:0.03}); break;
    /* object sounds */
    case 'phone':   [0,0.22].forEach(dt=>{ tone(o,{type:'square', f:190, t:t+dt, d:0.12, v:0.05, lp:600});
                    noise(o,{t:t+dt, d:0.12, v:0.03, type:'bandpass', freq:220, q:3}); }); break;
    case 'printer': for(let i=0;i<7;i++) noise(o,{t:t+i*0.09, d:0.05, v:0.05, type:'bandpass', freq:900+((i%2)*300), q:5}); break;
    case 'ding':    tone(o,{type:'sine', f:880, t, d:0.7, v:0.09});
                    tone(o,{type:'sine', f:1320, t, d:0.6, v:0.05}); break;
    case 'bat':     noise(o,{t, d:0.06, v:0.14, type:'bandpass', freq:1400, q:2});
                    tone(o,{type:'sine', f:220, glide:90, t, d:0.12, v:0.1}); break;
    case 'vault':   tone(o,{type:'sine', f:120, glide:38, t, d:0.5, v:0.22});
                    tone(o,{type:'triangle', f:520, t:t+0.06, d:0.7, v:0.04});
                    noise(o,{t, d:0.25, v:0.06, type:'lowpass', freq:300}); break;
    case 'rumble':  noise(o,{t, d:2.4, v:0.1, type:'lowpass', freq:90, a:0.9, glideTo:50});
                    tone(o,{type:'sine', f:50, t, d:2.4, v:0.09, a:0.9}); break;
    case 'pour':    noise(o,{t, d:0.7, v:0.05, type:'bandpass', freq:1200, q:1, a:0.15, glideTo:2400}); break;
  }
}

/* ---------------- ending stingers ---------------- */
export function stinger(kind){               // 'good' | 'bitter' | 'dark'
  ac(); const t=AC.currentTime+0.05, o=bus.sfx;
  if(kind==='good'){
    [0,4,7,12,16].forEach((s,i)=> tone(o,{type:'triangle', f:F(C3*2,s), t:t+i*0.09, d:1.4, v:0.1, a:0.02}));
    [0,7].forEach(s=> tone(o,{type:'sine', f:F(C2,s), t, d:2.2, v:0.1, a:0.05}));
  } else if(kind==='bitter'){
    [[9,0],[12,0.1],[16,0.2],[23,0.35]].forEach(([s,dt])=> tone(o,{type:'sine', f:F(C3,s), t:t+dt, d:2.4, v:0.08, a:0.15}));
    tone(o,{type:'sine', f:F(C2,9), t, d:3, v:0.09, a:0.2});
  } else {
    [0,1,6].forEach(s=> tone(o,{type:'sawtooth', f:F(C2,s), t, d:2.8, v:0.06, a:0.4, lp:300}));
    tone(o,{type:'sine', f:F(C2,0), glide:F(C2,0)*0.7, t:t+0.4, d:2.2, v:0.1});
  }
}
