/* DOM-free story engine: state, choices, hidden stats, ending logic. */
import {SCENES, START, ENDINGS, ROUTES, epilogues} from './story.js';

export function newGame(name='Riley'){
  return {
    name, scene:START, ch:1, over:false, ending:null, turned:false,
    stats:{H:3, S:2, P:0},
    rels:{avery:0, marcus:0, dana:0, gerry:0, todd:0, zoe:0, linda:0, frank:0},
    flags:[], history:[], seen:[],
  };
}

export const node = (s)=>SCENES[s.scene];

export function partnerOf(s){
  for(const r of ROUTES) if(s.flags.includes('route_'+r)) return r;
  return null;
}
export function resolveText(n, s){
  let t = typeof n.text==='function' ? n.text(s) : (n.text||'');
  const p = partnerOf(s);
  const pname = p ? {avery:'Avery', marcus:'Marcus', dana:'Dana'}[p] : 'your people';
  return t.replaceAll('{name}', s.name).replaceAll('{partner}', pname);
}

/* choices available in this state (req filtered), keeping original index for stats */
export function choicesFor(s){
  const n = node(s);
  if(!n.choices) return [];
  return n.choices.map((c,i)=>({...c, _i:i})).filter(c=>!c.req || c.req(s));
}

const clamp=(v)=>Math.max(0, Math.min(20, v));

export function choose(s, visIdx){
  const list = choicesFor(s);
  const c = list[visIdx];
  if(!c) return null;
  if(c.fx) for(const k of ['H','S','P']) if(c.fx[k]) s.stats[k]=clamp(s.stats[k]+c.fx[k]);
  if(c.rel) for(const k in c.rel) s.rels[k]=(s.rels[k]||0)+c.rel[k];
  if(c.flags) for(const f of c.flags) if(!s.flags.includes(f)) s.flags.push(f);
  s.history.push({scene:s.scene, choice:c._i, text:c.t});
  advanceTo(s, typeof c.next==='function' ? c.next(s) : c.next);
  return c;
}
export function advanceAuto(s){
  const n = node(s);
  if(n.auto !== undefined && n.auto !== null){
    advanceTo(s, typeof n.auto==='function' ? n.auto(s) : n.auto);
    return true;
  }
  return false;
}
function advanceTo(s, id){
  if(!SCENES[id]) throw new Error(`story graph error: no scene "${id}" (from ${s.scene})`);
  s.scene = id;
  s.ch = SCENES[id].ch;
  if(!s.seen.includes(id)) s.seen.push(id);
  if(SCENES[id].ending) finish(s);
}

/* ---- the hidden math: does the Bloom take you? ---- */
export function infection(s){
  const has=f=>s.flags.includes(f);
  let v = s.stats.S*2 - s.stats.H*2 - s.stats.P;   // connection is the shield; prep helps
  if(has('spoon')) v += 3;
  if(has('secret_sym') && !has('remedy')) v += 2;
  if(has('remedy')) v -= 2;
  return v;
}
export function computeEnding(s){
  const has=f=>s.flags.includes(f);
  const turned = infection(s) > 2;
  if(has('path_bunker'))  return has('stayed_outside') ? {id:'together', turned:true} : {id:'bunker', turned:false};
  if(has('path_shelter')) return {id:'basement', turned:false};
  if(has('path_home')){
    if(turned) return {id:'zombie_manager', turned:true};   // the Bloom travels with you
    return {id: has('fired') ? 'fired_alive' : 'personal_day', turned:false};
  }
  // office
  if(has('sacrifice'))    return {id:'sacrifice', turned:true};
  if(turned)              return has('sat_meeting') ? {id:'meeting', turned:true} : {id:'zombie_manager', turned:true};
  if(partnerOf(s))        return {id:'sunrise', turned:false};
  const topRel = Math.max(...Object.values(s.rels));
  if(s.stats.P>=10 && topRel<=4) return {id:'solo', turned:false};   // prepped, but bonded to no one
  return {id:'skeleton_crew', turned:false};
}
function finish(s){
  const e = computeEnding(s);
  s.over = true; s.ending = e.id; s.turned = e.turned;
}
export function endingText(s){
  const e = ENDINGS[s.ending];
  const p = partnerOf(s);
  const pname = p ? {avery:'Avery', marcus:'Marcus', dana:'Dana'}[p] : 'the people beside you';
  const pact = s.flags.includes('pact') && p;
  return e.text
    .replaceAll('{partner}', pname)
    .replaceAll('{pactline}', pact ? `${pname} beside you holding vending-machine snacks like a bouquet,` : 'the kettle singing its one song,');
}
export function endingEpilogues(s){
  return epilogues(s, s.ending==='together' ? 'together' : s.turned);
}

/* ---- key choices surfaced in chapter recaps (LIS-style % stats) ---- */
export const KEY_CHOICES = {
  1:[['m4','The communal spoon'], ['m8',"Todd's whiteboard"], ['m9',"Gerry's overtime ask"]],
  2:[['t3','The supply run'], ['t5','"Synergy Beyond Friday"'], ['t4','Zoe in the stairwell']],
  3:[['w1','Trust falls'], ['w3',"Linda's yogurt"], ['w6',"Kevin's thumb"]],
  4:[['th2',"Marcus's secret"], ['th4',"Todd's bunker"], ['th5','Your Friday plan']],
};

export function serialize(s){ return JSON.parse(JSON.stringify({v:1, ...s})); }
export function deserialize(d){
  if(!d || d.v!==1) throw new Error('unknown save');
  const {v, ...s} = d; return s;
}
