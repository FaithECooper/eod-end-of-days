/* EOD headless smoke tests: story-graph validation, ending reachability,
   effects clamping, save round-trip, and browser-module link check. */
import assert from 'assert';
import {SCENES, START, ENDINGS, MOODS, CH_MOOD, SCENE_SFX} from '../src/story.js';
import {MOOD_NAMES} from '../src/sound.js';
import {newGame, node, choicesFor, choose, advanceAuto, infection,
        computeEnding, endingText, endingEpilogues, serialize, deserialize, partnerOf} from '../src/engine.js';

let pass=0;
const ok=(name)=>{ pass++; console.log('  ✓ '+name); };

/* ---------- helpers ---------- */
function probeStates(){
  // a spread of states to evaluate fn-based next/auto/text against
  const states=[];
  const base=()=>newGame('Test');
  states.push(base());
  for(const r of ['avery','marcus','dana']){
    const s=base(); s.rels[r]=6; s.flags.push('route_'+r); states.push(s);
    const s2=base(); s2.rels[r]=6; states.push(s2);
  }
  const s3=base(); s3.rels.frank=3; states.push(s3);
  const s4=base(); s4.rels.todd=5; states.push(s4);
  const s5=base(); s5.rels.gerry=-4; s5.flags.push('pushback1','pushback3'); states.push(s5);
  const s6=base(); s6.flags.push('fired','shelter_key','path_home','letters','pact','route_dana'); s6.rels.dana=6; states.push(s6);
  const s7=base(); s7.flags.push('secret_sym','path_bunker','bunker_invite','route_marcus','bunker_all'); s7.rels.marcus=6; states.push(s7);
  const s8=base(); s8.flags.push('path_shelter','shelter_known'); states.push(s8);
  const s9=base(); s9.flags.push('path_office','sacrifice','sat_meeting','led_evac','barricade','reported','pinata','boat','suckup'); states.push(s9);
  return states;
}
const resolveNext=(n, s)=> typeof n==='function' ? n(s) : n;

/* ---------- 1. graph validation ---------- */
{
  const ids=Object.keys(SCENES);
  assert(SCENES[START], 'start scene exists');
  const states=probeStates();
  let checked=0;
  for(const id of ids){
    const sc=SCENES[id];
    assert(Number.isInteger(sc.ch) && sc.ch>=1 && sc.ch<=5, `scene ${id} has valid chapter`);
    // text resolvable against all probe states
    for(const st of states){
      const t = typeof sc.text==='function' ? sc.text({...st, scene:id}) : sc.text;
      if(sc.text!==undefined) assert(typeof t==='string', `scene ${id} text resolves to string`);
    }
    // choice targets
    for(const c of (sc.choices||[])){
      assert(typeof c.t==='string' && c.t.length>0, `scene ${id} choice has text`);
      for(const st of states){
        if(c.req && !c.req(st)) continue;
        const nx=resolveNext(c.next, st);
        assert(SCENES[nx], `scene ${id} choice "${c.t.slice(0,30)}" -> "${nx}" exists`);
        checked++;
      }
    }
    // auto targets
    if(sc.auto!==undefined && sc.auto!==null){
      for(const st of states){
        const nx=resolveNext(sc.auto, st);
        assert(SCENES[nx], `scene ${id} auto -> "${nx}" exists`);
        checked++;
      }
    }
    // dead-end check: every non-ending scene must have an exit
    if(!sc.ending){
      const hasExit=(sc.choices&&sc.choices.length) || (sc.auto!==undefined&&sc.auto!==null);
      assert(hasExit, `scene ${id} has an exit`);
    }
  }
  ok(`graph valid: ${ids.length} scenes, ${checked} transitions verified`);
}

/* ---------- 1.5 adaptive-score maps reference real scenes & moods ---------- */
{
  for(const [id, mood] of Object.entries(MOODS)){
    assert(SCENES[id], `MOODS references real scene "${id}"`);
    assert(MOOD_NAMES.includes(mood), `mood "${mood}" exists in the audio engine`);
  }
  for(const [ch, mood] of Object.entries(CH_MOOD))
    assert(MOOD_NAMES.includes(mood), `chapter ${ch} default mood "${mood}" exists`);
  for(const id of Object.keys(SCENE_SFX))
    assert(SCENES[id], `SCENE_SFX references real scene "${id}"`);
  ok(`audio maps valid: ${Object.keys(MOODS).length} scene moods, ${Object.keys(SCENE_SFX).length} object cues, ${MOOD_NAMES.length} mood generators`);
}

/* ---------- 2. playthrough machinery ---------- */
function randomRun(rng){
  const s=newGame('Rando');
  let guard=0;
  while(!s.over){
    if(++guard>400) throw new Error('runaway at '+s.scene);
    const list=choicesFor(s);
    if(list.length){ choose(s, Math.floor(rng()*list.length)); continue; }
    if(!advanceAuto(s)) break;
  }
  assert(s.over && s.ending && ENDINGS[s.ending], 'run reaches a real ending');
  return s;
}
// tiny deterministic rng
function mulberry(seed){ return ()=>{ seed|=0; seed=seed+0x6D2B79F5|0;
  let t=Math.imul(seed^seed>>>15,1|seed); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }

/* scripted run: pick choices by substring match (falls back to index 0) */
function scriptedRun(script, name='Scripted'){
  const s=newGame(name);
  const queue=[...script];
  let guard=0;
  while(!s.over){
    if(++guard>400) throw new Error('runaway at '+s.scene);
    const list=choicesFor(s);
    if(list.length){
      let idx=0;
      if(queue.length){
        const want=queue[0];
        const found=list.findIndex(c=>c.t.toLowerCase().includes(want.toLowerCase()));
        if(found>=0){ idx=found; queue.shift(); }
      }
      choose(s, idx);
      continue;
    }
    if(!advanceAuto(s)) break;
  }
  return s;
}

/* ---------- 3. every ending reachable ---------- */
{
  const found=new Set();

  // 3a. random exploration
  const rng=mulberry(20260711);
  for(let i=0;i<20000;i++) found.add(randomRun(rng).ending);

  // 3b. hand-traced scripts for every ending (substring matchers, in encounter order)
  const routes = {
    fired_alive: ['Get dressed','Keep walking','evacuation plan','Wash it','actual work',
      'logistics','formal complaint','polite minutes',"No. I'm going home",'News',
      'honest with you','Go alone','Zoe. Desk','Stay silent','Call someone',
      'Catch her. Solidly','Let it go','Back slowly','Refuse to sign','Seal the letters',
      'Mute the chat','Do the math with me','Take the key','Gallows humor',
      'Head home early','Home. Your window','good drink'],

    together: ['Get dressed','Keep walking','OKR-aligned','Wash it','actual work',
      'Hey. Look at me','HR actually knows','Hear him out','Say yes','playlist',
      'Absolutely','Marcus. He needs','same flashlight','Take the phone','Stay silent',
      'Swing at it','Catch her. Solidly','Take the tour. Help him','never about the yogurt',
      'Just listen','Motion to approve','Call Kevin',"I'll be there",'Keep his secret',
      'Make the promise','Accept Todd',"Todd's bunker",'Stay outside with Marcus'],

    bunker: ['Get dressed','Keep walking','OKR-aligned','Wash it','actual work',
      'Hey. Look at me','HR actually knows','Hear him out','Say yes','playlist',
      'Absolutely','Marcus. He needs','same flashlight','Take the phone','Stay silent',
      'Swing at it','Catch her. Solidly','Take the tour. Help him','never about the yogurt',
      'Just listen','Motion to approve','Call Kevin',"I'll be there",'Tell Dana',
      'Make the promise','Accept Todd',"Todd's bunker",'Go inside'],

    basement: ['Get dressed','Actually talk to Frank','Nod along','Wash it','Banter',
      'logistics','How are YOU','polite minutes','Stay. Two hours','playlist',
      'Absolutely','Go alone','Zoe. Desk','Stay silent','Call someone',
      'Catch her. Solidly','keep it just between','Back slowly','Just listen',
      'Seal the letters','Mute the chat',"I'll be there",'Tell Dana','Gallows humor',
      'Head home early','sub-basement','final headcount'],

    sacrifice: ['Get dressed','Actually talk to Frank','OKR-aligned','Wash it','Banter',
      'Hey. Look at me','How are YOU','polite minutes',"No. I'm going home",
      'Just watch the city','honest with you','Avery','sensible kit','Take the phone',
      'Stay silent','sincere back','Catch her. Solidly','people upstairs',
      'never about the yogurt','Sign the PIP','Take their hand','Call Kevin',
      "I'll be there",'get him to Avery','Make the promise','Head home early',
      'The office','Kill the deck','Hold the door'],

    sunrise: ['Get dressed','Actually talk to Frank','OKR-aligned','Wash it','Banter',
      'Hey. Look at me','How are YOU','polite minutes',"No. I'm going home",
      'Just watch the city','honest with you','Avery','sensible kit','Take the phone',
      'Stay silent','sincere back','Catch her. Solidly','people upstairs',
      'never about the yogurt','Sign the PIP','Take their hand','Call Kevin',
      "I'll be there",'get him to Avery','Make the promise','Head home early',
      'The office','Kill the deck','Lead them down'],

    skeleton_crew: ['Get dressed','Actually talk to Frank','OKR-aligned','Wash it','Banter',
      'Hey. Look at me','How are YOU','polite minutes',"No. I'm going home",
      'Just watch the city','honest with you','Avery','sensible kit','Take the phone',
      'Stay silent','sincere back','Catch her. Solidly','people upstairs',
      'never about the yogurt','Sign the PIP','favorite tab','Call Kevin',
      "I'll be there",'get him to Avery','Make the promise','Head home early',
      'The office','Kill the deck','Lead them down'],

    solo: ['Get dressed','basement','evacuation plan','Wash it','know something',
      'logistics','formal complaint','Hear him out','Say yes','News','Transfer',
      'Marcus. He needs','same flashlight','hang glider','Stay silent','spore cloud',
      'Catch her. Solidly','Take the tour. Help him','Back slowly','Sign the PIP',
      'best friend','Mute the chat',"I'll be there",'Tell Dana','Gallows humor',
      'Decline','The office','Barricade','Lead them down'],

    zombie_manager: ['Doomscroll','Keep walking','Nod along','Skip coffee','actual work',
      'logistics','formal complaint','Report the whiteboard','Stay. Two hours','News',
      'Absolutely','Go alone','hang glider',"I'll own the roadmap",'Make a list',
      'Catch her, but make','people upstairs','Back slowly','Just listen',
      'Burn the letters','Post "new thumb',"I'll be there",'Keep his secret',
      'Be honest about being scared','Head home early','The office','Barricade','Freeze'],

    personal_day: ['Get dressed','Actually talk to Frank','Nod along','Wash it','Banter',
      'logistics','How are YOU','polite minutes','Stay. Two hours','playlist',
      'Absolutely','Go alone','Zoe. Desk','Stay silent','Call someone',
      'Catch her. Solidly','keep it just between','Back slowly','Just listen',
      'Seal the letters','Mute the chat',"I'll be there",'Tell Dana','Gallows humor',
      'Head home early','Home. Your window','Call everyone'],

    meeting: ['Doomscroll','Keep walking','Nod along','Skip coffee','actual work',
      'logistics','formal complaint','Report the whiteboard','Stay. Two hours','News',
      'Absolutely','Go alone','hang glider',"I'll own the roadmap",'Make a list',
      'Catch her, but make','people upstairs','Back slowly','Just listen',
      'Burn the letters','Post "new thumb',"I'll be there",'Keep his secret',
      'Be honest about being scared','Head home early','The office',
      'Let the meeting run','Freeze'],
  };

  for(const [want, script] of Object.entries(routes)){
    const s=scriptedRun(script, want);
    assert.equal(s.ending, want,
      `scripted route "${want}" (got ${s.ending}; inf=${infection(s)} H=${s.stats.H} S=${s.stats.S} P=${s.stats.P} flags=${s.flags.join(',')})`);
    found.add(s.ending);
  }

  const all=Object.keys(ENDINGS);
  const missing=all.filter(e=>!found.has(e));
  assert.equal(missing.length, 0, 'all endings reachable (missing: '+missing+')');
  ok(`all ${all.length} endings reachable (random x20000 + ${Object.keys(routes).length} hand-traced routes)`);
}

/* ---------- 4. effects, clamps, infection math ---------- */
{
  const s=newGame('Clamp');
  s.stats.S=19;
  // choose the doomscroll option (S+2) — must clamp at 20
  choose(s, 2);
  assert(s.stats.S<=20 && s.stats.S>=0, 'stats clamp 0..20');

  const t=newGame('Inf');
  t.stats={H:3,S:10,P:4};
  t.flags.push('spoon');
  assert(infection(t)===10*2-3*2-4+3, 'infection math: S*2 - H*2 - P, spoon +3');
  t.flags.push('secret_sym');
  assert(infection(t)===13+2, 'secret symptom +2 without remedy');
  t.flags.push('remedy');
  assert(infection(t)===13-2, 'remedy -2 and cancels symptom penalty');
  ok('effects clamp and infection formula check out');
}

/* ---------- 5. ending text + epilogues render for every ending ---------- */
{
  for(const id of Object.keys(ENDINGS)){
    const s=newGame('Text');
    s.over=true; s.ending=id; s.turned=(id==='zombie_manager'||id==='meeting'||id==='sacrifice'||id==='together');
    if(id==='personal_day'){ s.flags.push('path_home'); }
    if(id==='sunrise'){ s.flags.push('route_dana'); }
    if(id==='fired_alive'){ s.flags.push('pact','route_avery'); }
    const txt=endingText(s);
    assert(typeof txt==='string' && txt.length>100, `ending ${id} text renders`);
    assert(!txt.includes('{'), `ending ${id} has no unresolved tokens`);
    const eps=endingEpilogues(s);
    assert(eps.length===8, `ending ${id} epilogues for all 8 NPCs`);
    for(const [,e] of eps) assert(typeof e==='string' && e.length>10, 'epilogue text present');
  }
  ok(`all ${Object.keys(ENDINGS).length} ending texts + 8 epilogues render without unresolved tokens`);
}

/* ---------- 6. save round-trip mid-game ---------- */
{
  const rng=mulberry(42);
  const s=newGame('Saver');
  for(let i=0;i<8;i++){
    const list=choicesFor(s);
    if(list.length) choose(s, Math.floor(rng()*list.length));
    else if(!advanceAuto(s)) break;
  }
  const dump=serialize(s);
  const back=deserialize(JSON.parse(JSON.stringify(dump)));
  assert.deepEqual(back.stats, s.stats, 'stats survive round-trip');
  assert.deepEqual(back.flags, s.flags, 'flags survive round-trip');
  assert.equal(back.scene, s.scene, 'scene survives round-trip');
  // and the restored game still finishes
  let guard=0;
  while(!back.over && guard++<400){
    const list=choicesFor(back);
    if(list.length) choose(back, 0);
    else if(!advanceAuto(back)) break;
  }
  assert(back.over && ENDINGS[back.ending], 'restored save plays to an ending');
  ok('save/load round-trip and resumes to completion');
}

/* ---------- 7. browser modules link-check under a DOM stub ---------- */
{
  const proxy=()=>new Proxy(function(){}, {
    get:(t,k)=> k===Symbol.toPrimitive? ()=>'' : proxy(),
    apply:()=>proxy(), construct:()=>proxy(), set:()=>true,
  });
  globalThis.window=proxy(); globalThis.document=proxy();
  globalThis.fetch=async()=>({ok:false,status:500,json:async()=>({})});
  globalThis.location=proxy(); globalThis.performance={now:()=>0};
  globalThis.requestAnimationFrame=()=>0;
  await import('../src/portraits.js');
  await import('../src/sound.js');
  await import('../src/ui.js');
  await import('../src/main.js');
  ok('browser modules import cleanly (DOM stub)');
}

console.log(`\nEOD smoke: ${pass}/${pass} checks passed ☘`);
