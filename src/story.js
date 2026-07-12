/* ============================================================
   EOD — END OF DAYS
   An original interactive fiction: the Bloom arrives Friday at
   5:01 PM — one minute after close of business — and Pinnacle
   Paradigm Solutions still expects you at the Q3 Kickoff.
   Five days. Every choice tracked. Ten endings.
   ============================================================
   Scene format:
     id: { ch, text (string with {name}/{partner} tokens, or fn(state)),
           choices: [{ t, note?, fx?{H,S,P}, rel?{who:+n}, flags?[...],
                       req?(state)=>bool, next: id | fn(state)=>id }],
           auto?: id | fn(state)=>id }   // scenes with no choice
   Stats: H humanity · S stress · P preparedness (all hidden from player)
   ============================================================ */

export const START = 'm1';

/* Adaptive score: mood per scene (fallback: chapter default), object SFX on scene entry */
export const CH_MOOD = {1:'mundane', 2:'mundane', 3:'mundane', 4:'suspense', 5:'finale'};
export const MOODS = {
  m1:'suspense', m4:'comedy',
  t1:'peaceful', t3b:'comedy', t3d:'comedy',
  t6_avery:'romantic', t6_marcus:'romantic', t6_dana:'romantic', t6_solo:'peaceful',
  w1:'comedy',
  w5_avery:'romantic', w5_marcus:'romantic', w5_dana:'romantic', w5_solo:'peaceful',
  w6:'suspense',
  th3:'romantic', th5:'peaceful',
  f_home:'peaceful',
  r1:'mundane', r2:'peaceful', r3:'peaceful', r4:'suspense',
};
export const SCENE_SFX = {
  m1:'phone', m5:'ding', t2:'printer', t6_dana:'ding', t6_marcus:'bat',
  w6:'phone', th1_fired:'ding', f_shelter:'vault', f_office2:'rumble', f_bunker:'rumble',
};
export const ROUTES = ['avery','marcus','dana'];

export const CAST = {
  you:    {name:'{name}',        role:'Analyst, Ops'},
  avery:  {name:'Avery Chen',    role:'IT Helpdesk. Deadpan. Suspiciously calm.'},
  marcus: {name:'Marcus Webb',   role:'Sales. Golden retriever energy. Terrified.'},
  dana:   {name:'Dana Okafor',   role:'HR Manager. Kind eyes. Legally careful.'},
  gerry:  {name:'Gerry Hutchins',role:'Your boss. Believes in Q3.'},
  todd:   {name:'Todd Brzezinski',role:'Compliance. Has a whiteboard. Was right.'},
  zoe:    {name:'Zoe Park',      role:'Intern. Doomscrolling at 2.4 posts/second.'},
  linda:  {name:'Linda Merriweather', role:'Accounts. Labels her yogurt.'},
  frank:  {name:'Frank Delgado', role:'Facilities. Has keys to everything.'},
};

export const CHAPTERS = {
  1:{day:'MONDAY',    title:'The Memo',            sub:'ETA: 4 business days'},
  2:{day:'TUESDAY',   title:'Business As Usual',   sub:'ETA: 3 business days'},
  3:{day:'WEDNESDAY', title:'Mandatory Fun',       sub:'ETA: 2 business days'},
  4:{day:'THURSDAY',  title:'The Deliverable',     sub:'ETA: 1 business day'},
  5:{day:'FRIDAY',    title:'EOD',                 sub:'The Bloom arrives 5:01 PM'},
};

export const SCENES = {

/* ==================== CHAPTER 1 — MONDAY ==================== */

m1: { ch:1,
text:`Your alarm goes off at 6:45 AM and so, apparently, does the world.

"—confirming that the spore mass, now referred to by scientists as the Bloom, will reach the eastern seaboard at approximately 5:01 PM Friday," says the news anchor, with the tone of a man reading the weather. "Officials urge calm, hydration, and — I'm being told to read this verbatim — 'normal economic participation.'"

Your phone buzzes. It's the company all-staff channel. Gerry has posted a calendar hold for Friday, 4:00 PM: **Q3 KICKOFF — ALL HANDS — MANDATORY — SNACKS.**

The Bloom arrives one minute after close of business. Of course it does.`,
choices:[
 {t:'Get dressed. Go to work. What else is there.', fx:{S:1}, next:'m2'},
 {t:'Call in "sick." Spend the morning staring at the ceiling.', note:'Gerry noticed the timing.', fx:{S:-1}, rel:{gerry:-1}, flags:['late_start'], next:'m2b'},
 {t:'Doomscroll for 90 minutes, then sprint for the bus.', fx:{S:2}, rel:{zoe:1}, next:'m2'},
]},

m2: { ch:1,
text:`The lobby of Pinnacle Paradigm Solutions smells like industrial lemon and quiet denial. Frank from Facilities is mopping a floor no one has dirtied, because the mop is a thing his hands know how to do.

"Morning," he says, not looking up. "Sky's wrong."

He's right. Through the atrium glass the horizon has a faint green rind to it, like the world is a fruit going off.`,
choices:[
 {t:'Stop. Actually talk to Frank about the sky.', note:'Frank remembers who stops.', fx:{H:1}, rel:{frank:1}, next:'m3'},
 {t:'"Yep." Keep walking. Elevator. Coffee. Survive.', fx:{S:1}, next:'m3'},
 {t:'Ask him if the building has a basement.', fx:{P:1}, rel:{frank:1}, next:'m3'},
]},

m2b: { ch:1,
text:`You make it in by 11. Nobody says anything, which is worse. On your monitor is a sticky note in Gerry's handwriting: "Hope you're feeling better! 🙂 Q3 waits for no one."

The smiley face has a threatening quality.`,
auto:'m3'},

m3: { ch:1,
text:`9:15 standup. Gerry claps once, the way he does, like he's trying to kill a mosquito made of low morale.

"Team. Big week. I know there's a lot of... atmospheric noise out there." He gestures vaguely at the window, at the greening sky, at the end of all things. "But the Bloom is a Friday problem. Today is a Monday, and Mondays are for pipeline hygiene."

Marcus from Sales raises a shaking hand and asks if the client call can be moved "given, you know, everything." Gerry says everything is exactly why it can't.`,
choices:[
 {t:'Nod along. Pipeline hygiene. Sure.', fx:{S:1}, rel:{gerry:1}, next:'m4'},
 {t:'"Quick question — is the apocalypse OKR-aligned?"', note:'Marcus laughed. Gerry did not.', fx:{H:1}, rel:{marcus:1, gerry:-1}, next:'m4'},
 {t:'Ask, seriously, if there is an evacuation plan.', note:'Dana wrote something down.', fx:{P:1}, rel:{dana:1, gerry:-1}, flags:['asked_plan'], next:'m4'},
]},

m4: { ch:1,
text:`The kitchen. Someone has already taken the good creamer. Linda's yogurt sits in the fridge behind a label that says LINDA in a font that means it.

The communal spoon — THE communal spoon, the one that has stirred a thousand coffees and been washed perhaps twice — lies in the sink, glinting with history.

You need caffeine like the world needs four more days.`,
choices:[
 {t:'Use the communal spoon. Live dangerously.', note:'You felt that decision in your immune system.', flags:['spoon'], next:'m5'},
 {t:'Wash it first. Properly. With soap.', fx:{P:1}, next:'m5'},
 {t:'Skip coffee. You can quit any time. This is fine.', fx:{S:2}, next:'m5'},
]},

m5: { ch:1,
text:`11:00. Your laptop announces a MANDATORY SECURITY UPDATE with the urgency of a machine that does not know what Friday is. IT Helpdesk is a desk in the corner of the third floor, occupied by Avery Chen, who is watching the sky through the window with the expression of someone checking a sauce.

"Ticket number," Avery says, without turning around.

"I don't have—"

"Everyone has a ticket number. It's the last thing this company will ever give you." They turn around. "Kidding. Sit."`,
choices:[
 {t:'"So does IT know something about the Bloom the rest of us don\'t?"', fx:{P:1}, rel:{avery:1}, next:'m6'},
 {t:'Banter. If the world ends, at least be charming about it.', note:'Avery almost smiled. Almost.', fx:{H:1}, rel:{avery:1}, next:'m6'},
 {t:'Just get the update done. You have actual work.', fx:{S:1}, next:'m6'},
]},

m6: { ch:1,
text:`Lunch. Marcus finds you in the break room, holding a sandwich he is not eating.

"I made a spreadsheet," he says. "Of everyone I love, ranked by drive time. Is that insane? That's insane. My mom is four hours away, {name}. Four hours. The Bloom does the whole coast in ninety minutes, I looked it up, I—" He puts the sandwich down. "I closed two deals this morning. Why did I do that? Who is going to *onboard*?"`,
choices:[
 {t:'"Hey. Look at me. We\'re going to figure out Friday together."', note:'Marcus will remember this.', fx:{H:1,S:-1}, rel:{marcus:2}, next:'m7'},
 {t:'"Honestly? Closing deals during the apocalypse is the most Sales thing ever. I\'m proud of you."', fx:{H:1}, rel:{marcus:1}, next:'m7'},
 {t:'Talk logistics: routes, gas, timing. Feelings later.', fx:{P:1}, rel:{marcus:1}, next:'m7'},
]},

m7: { ch:1,
text:`2:00 PM. An HR memo arrives, subject line: "Bloom-Related Attire & Conduct Guidance." It is three pages. Page two contains the sentence "employees experiencing symptoms of transformation should notify their manager before end of shift."

You find yourself walking to HR. Dana Okafor's office has a plant that is somehow thriving and a candy bowl that is somehow full.

"Let me guess," Dana says. "The memo."

"The memo."

"I fought Legal on every line of that memo and lost." She slides the candy bowl toward you. "Take two. It's the end of the world."`,
choices:[
 {t:'"How are YOU doing? Everyone dumps on HR and nobody asks."', note:'Nobody had asked.', fx:{H:1}, rel:{dana:2}, next:'m8'},
 {t:'Ask what HR actually knows about Friday\'s "mandatory" all-hands.', fx:{P:1}, rel:{dana:1}, flags:['asked_mandatory'], next:'m8'},
 {t:'File a formal complaint about Gerry\'s calendar hold.', note:'It\'s in the system now. Forever. All four days of forever.', rel:{dana:1, gerry:-1}, flags:['complaint'], next:'m8'},
]},

m8: { ch:1,
text:`4:30. You take the stairs to avoid small talk and walk directly into large talk: Todd from Compliance has installed a whiteboard on the landing. It is covered in spore diagrams, wind vectors, and the words HUMIDITY IS A LIE circled three times.

"{name}." He says your name like a password. "You take the stairs. That means you're already thinking about egress. Good. Sit down. Well — stand down. There are no chairs in a stairwell, that's the first thing they take from you."`,
choices:[
 {t:'Hear him out. All of it. Take notes.', note:'Todd has decided you are one of the sane ones.', fx:{P:1,S:1}, rel:{todd:3}, next:'m9'},
 {t:'Give him five polite minutes, then edge toward the door.', rel:{todd:1}, next:'m9'},
 {t:'Report the whiteboard to Facilities. Stairwells are egress routes, Todd.', note:'Frank confiscated the whiteboard. Todd saw you.', rel:{todd:-2, frank:1}, next:'m9'},
]},

m9: { ch:1,
text:`5:00 PM, Monday. You are packing up when Gerry materializes beside your desk with the sound of no footsteps at all.

"Before you head out — the Q3 deck needs to be client-ready by Thursday. I know, I know. But if we let standards slip now, what do we have left?" He gestures at the window, where the sunset is the color of a healing bruise. "Two hours tonight. Three, tops."`,
choices:[
 {t:'Stay. Two hours. Three, tops. It was four.', note:'Gerry has flagged you as "a rock."', fx:{S:2}, rel:{gerry:2}, flags:['ot1'], next:'r1'},
 {t:'"No. I\'m going home while there are still homes."', note:'You said it out loud. People heard.', fx:{H:1}, rel:{gerry:-1}, flags:['pushback1'], next:'r1'},
 {t:'Say yes, wait for him to leave, then leave.', note:'The deck did not advance. Your evening did.', fx:{S:1}, flags:['ghosted_ot'], next:'r1'},
]},

r1: { ch:1, recap:true, auto: 't1' },

/* ==================== CHAPTER 2 — TUESDAY ==================== */

t1: { ch:2,
text:`Tuesday. The sky is greener — undeniably, measurably. On the bus, a man in a suit is eating cereal from the box and nobody looks twice.

Your phone offers three ways to spend the ride.`,
choices:[
 {t:'News. Know the thing. Face the thing.', fx:{P:1,S:1}, next:'t2'},
 {t:'The playlist you made in college. Windows down.', fx:{S:-1}, next:'t2'},
 {t:'Nothing. Just watch the city and let it matter.', note:'You noticed things you\'d walked past for years.', fx:{H:1}, next:'t2'},
]},

t2: { ch:2,
text:`9:40 AM. Two crises, one desk: the fourth-floor printer is jammed and screaming (mechanically), and Harrington & Slate — the client — is on line two, also screaming (contractually).

"We just want assurances," says the client, "that deliverables will not be impacted by, ah, atmospheric conditions."

Through the phone you can hear their own office alarm going off.`,
choices:[
 {t:'"Absolutely. Deliverables will be delivered. The very last thing we do."', fx:{S:2}, rel:{gerry:1}, next:'t3'},
 {t:'"I\'m going to be honest with you, and I need you to be brave."', note:'The client went quiet, then said "thank you," and meant it.', fx:{H:1}, rel:{gerry:-1}, flags:['pushback2'], next:'t3'},
 {t:'Transfer them to Marcus. Sales made this bed.', fx:{S:-1}, rel:{marcus:-1}, next:'t3'},
]},

t3: { ch:2,
text:`Lunch. The hardware store two blocks over has a line out the door and a hand-written sign: LIMIT 4 GENERATORS PER FAMILY. You have forty-five minutes and a company credit card you are choosing to interpret generously.

Who's coming with you?`,
choices:[
 {t:'Avery. They\'ll know what\'s actually worth buying.', rel:{avery:2}, next:'t3a'},
 {t:'Marcus. He needs to feel useful or he\'ll dissolve.', rel:{marcus:2}, next:'t3b'},
 {t:'Dana. If anyone knows where the real supplies are, it\'s HR.', rel:{dana:2}, next:'t3d'},
 {t:'Go alone. Faster. Focused. Fine.', fx:{P:1}, next:'t3c'},
]},

t3a: { ch:2,
text:`Avery moves through the panicked store like it's a museum they're unimpressed by. "Water. Iodine. Duct tape. Not the tarps — the tarps are cotton-blend, they're lying to you." They hand you a hand-crank radio. "For after the grid. You'll want a voice that isn't in your head."

At the register, they look at you sideways. "You're calmer than most. It's either wisdom or denial."

"Can it be both?"

"In this economy? It has to be."`,
choices:[
 {t:'Buy the sensible kit. All of it.', fx:{P:2}, next:'t4'},
 {t:'Add 200 snack cakes to the cart. Morale is a supply.', note:'Avery said nothing, but put two in their bag.', fx:{P:1,H:1}, next:'t4'},
]},

t3b: { ch:2,
text:`Marcus turns shopping into a mission and it saves him — you watch the panic drain out as he compares battery brands with the intensity of a man defusing a bomb. "Okay. Okay okay okay. Water purification: solved. {name}, I haven't felt this good since Q1."

He holds up two flashlights. "Which one says 'we're going to make it'?"`,
choices:[
 {t:'"The big one. Obviously."', fx:{P:1,H:1}, rel:{marcus:1}, next:'t4'},
 {t:'"Marcus, they\'re the same flashlight." (They are the same flashlight.)', note:'He bought both. "Backup," he said, glowing.', fx:{P:1}, rel:{marcus:1}, next:'t4'},
]},

t3d: { ch:2,
text:`Dana meets you at the freight elevator holding a key card and a look. "Emergency preparedness closet," she says. "It's been HR's line item since 2019. Nobody ever reads the budget."

The closet is a bunker in miniature: water, first aid, emergency blankets, a hand-crank radio still in its plastic. "Take inventory with me," Dana says, handing you a clipboard. "And if you tell anyone I have a competent side, I'm scheduling you for a lunch-hour webinar."

You spend forty-five minutes counting supplies and trading stories, and it is somehow the least end-of-the-world hour of the week.`,
choices:[
 {t:'Split the inventory: half stays for the office, half gets staged for Friday.', fx:{P:2}, rel:{dana:1}, next:'t4'},
 {t:'"Noted: competent side. Filing it under things I like about you."', note:'Dana scheduled the webinar. You went. It was just coffee.', fx:{P:1,H:1}, rel:{dana:2}, next:'t4'},
]},

t3c: { ch:2,
text:`Alone, you're surgical: water, batteries, first aid, a crowbar you tell yourself is for "packaging." The line takes half your lunch. Ahead of you, a woman buys forty cans of dog food. "I don't have a dog," she says, to no one. "But somebody's going to."

You get back to your desk with supplies under it and something steadier in your chest.`,
auto:'t4'},

t4: { ch:2,
text:`3:00 PM. You find Zoe the intern in the stairwell (Todd's whiteboard has regenerated, you notice), sitting on a step, scrolling with the dead-eyed rhythm of a machine. Her screen is a slot machine of catastrophe.

"Did you know," she says, not looking up, "that there's a guy live-streaming the Bloom from a hang glider? He has four million followers. He keeps saying 'it's actually kind of beautiful up here' and I can't stop watching."`,
choices:[
 {t:'Sit down. Take the phone. Gently. Talk to her like a person.', note:'Zoe followed you back to her desk. She left the phone in her bag.', fx:{H:1}, rel:{zoe:2}, next:'t5'},
 {t:'Watch the hang glider guy with her for ten minutes.', note:'It was actually kind of beautiful up there.', fx:{S:1}, rel:{zoe:1}, next:'t5'},
 {t:'"Zoe. Desk. Gerry\'s doing rounds."', rel:{zoe:-1, gerry:1}, next:'t5'},
]},

t5: { ch:2,
text:`4:00 PM. Conference Room B. Gerry unveils a roadmap titled — you check twice — "SYNERGY BEYOND FRIDAY." There are slides. There are *milestones*. Milestone 4 is dated three weeks after the end of the world.

"I want us thinking about the recovery quarter," Gerry says. "Whoever's left is going to need vendors."

The room is silent except for Marcus's leg bouncing at 140 BPM. Dana is looking at you. Avery is looking at you. The moment is looking at you.`,
choices:[
 {t:'Stand up. "Gerry. There may not be a beyond Friday. Look at your team."', note:'The room exhaled. Gerry did not.', fx:{H:2}, rel:{gerry:-2, avery:1, marcus:1, dana:1}, flags:['pushback3'], next:'t6'},
 {t:'Stay silent. Survive the meeting. Survive the week. Same skill.', fx:{S:1}, next:'t6'},
 {t:'"I\'ll own the roadmap, Gerry." Someone has to feed the beast.', note:'Gerry wrote your name on the slide. In ink, somehow.', fx:{S:2}, rel:{gerry:2}, flags:['suckup'], next:'t6'},
]},

t6: { ch:2,
text:`5:30 PM. The office empties. You end up where the day decides to leave you.`,
auto: s=>{
  const best = ['avery','marcus','dana'].reduce((a,b)=> (s.rels[b]||0) > (s.rels[a]||0) ? b : a, 'avery');
  return (s.rels[best]||0) >= 3 ? 't6_'+best : 't6_solo';
}},

t6_avery: { ch:2,
text:`You find Avery on the loading dock, sitting on a milk crate, watching the green horizon and eating one of your snack-run snack cakes with visible disdain and total commitment.

"These are terrible," they say. "I've had three." They slide a second crate over with their foot. "My whole job is fixing things that are about to be irrelevant. Password resets for the void. And weirdly? I still like it. Somebody's day still gets better." A pause. "Don't tell anyone I said something sincere. I have a reputation."`,
choices:[
 {t:'"Your secret dies with me. Possibly Friday."', note:'Avery laughed. Out loud. A first.', fx:{H:1}, rel:{avery:2}, next:'r2'},
 {t:'Say something sincere back. Match them.', fx:{H:2}, rel:{avery:2}, flags:['sincere_avery'], next:'r2'},
 {t:'Sit in comfortable silence until the streetlights come on.', fx:{S:-1,H:1}, rel:{avery:1}, next:'r2'},
]},

t6_marcus: { ch:2,
text:`Marcus drags you to the batting cages under the highway, because "you can't be scared and swinging at the same time, {name}, it's physics."

He's right. For forty minutes the apocalypse is just a pitching machine with bad intentions. Marcus whiffs nine straight, connects on the tenth, and celebrates like he's saved the world — and for one second, in the sodium lights, it feels like maybe somebody could.

"Okay," he pants, "your turn. Swing at the thing. Whatever your thing is. Swing at it."`,
choices:[
 {t:'Swing at it. Miss. Swing again. Connect. Scream.', note:'Something in your chest unclenched for the first time since Monday.', fx:{S:-2,H:1}, rel:{marcus:2}, next:'r2'},
 {t:'"My thing is a spore cloud, Marcus." Swing anyway.', fx:{S:-1}, rel:{marcus:2}, flags:['sincere_marcus'], next:'r2'},
]},

t6_dana: { ch:2,
text:`The elevator stops between floors four and five at 5:41 PM with you and Dana Okafor inside it. The lights flicker to emergency amber. Dana presses the call button; Frank's voice crackles: "Twenty minutes. Grid's hiccuping. Sit tight, lovebirds." Click.

"He calls everyone that," Dana says, too quickly. She slides down the wall to sit on the floor, HR poise abandoned at last. "Twenty minutes where nobody can schedule me. This is the best meeting I've had all year."`,
choices:[
 {t:'Sit down next to her. Ask what she\'d be doing if the world weren\'t ending.', note:'She told you. It wasn\'t HR.', fx:{H:2}, rel:{dana:2}, flags:['sincere_dana'], next:'r2'},
 {t:'"So. Off the record. Who\'s the worst employee here?"', note:'She refused to say. Her eyes said Gerry.', fx:{H:1}, rel:{dana:2}, next:'r2'},
 {t:'Make a joke about the "notify your manager before transforming" memo.', fx:{H:1}, rel:{dana:1}, next:'r2'},
]},

t6_solo: { ch:2,
text:`You end the day alone on the roof of the parking garage, watching the Bloom's glow strengthen on the horizon like a second, wrong sunset. Below, the city does what cities do: brake lights, dinner smells, a dog barking at the end of the world like it's a delivery truck.

You could get used to feeling this small. There's a strange peace in it.`,
choices:[
 {t:'Call someone you love. Anyone. Now.', fx:{H:2,S:-1}, next:'r2'},
 {t:'Make a list of what actually matters. It\'s shorter than you thought.', fx:{P:1,H:1}, next:'r2'},
]},

r2: { ch:2, recap:true, auto:'w1' },
};

/* ==================== CHAPTER 3 — WEDNESDAY ==================== */
Object.assign(SCENES, {

w1: { ch:3,
text:`Wednesday, 10:00 AM: MANDATORY TEAM BUILDING (calendar note: "morale is a deliverable too! 🌱"). The seedling emoji feels pointed, given the circumstances.

Conference Room A has been cleared for trust falls. Linda Merriweather stands at the front, arms crossed like a closed bracket, announcing she will not be falling anywhere, thank you.

Gerry: "Linda. Trust is load-bearing."

Linda, wavering on her heels, eyes finding yours: "If I do this, someone competent better be—"

She's already tipping.`,
choices:[
 {t:'Catch her. Solidly. Like it was never in question.', note:'Linda has recategorized you.', fx:{H:1}, rel:{linda:2}, next:'w2'},
 {t:'Catch her, but make a small "oof" sound for comedy.', fx:{H:1}, rel:{linda:1, marcus:1}, next:'w2'},
 {t:'Propose everyone just... says a real fear out loud instead.', note:'Nobody fell. Everybody talked. Even Gerry, almost.', fx:{H:2}, rel:{linda:1, zoe:1, dana:1}, next:'w2'},
]},

w2: { ch:3,
text: s=> (s.rels.frank>=1 || s.rels.todd>=2) ?
`After lunch, Frank finds you by the freight elevator. He looks left, looks right, and holds up a key so old it has a smell.

"Sub-basement two," he says. "1962. Civil defense shelter. It's on no floor plan you've ever seen. Concrete's a meter thick, there's a water line, and the previous facilities guy left either a wine cellar or a science experiment." He turns the key over in his fingers. "I've been stocking it since Monday. You stop and talk to people. That's rarer than you think. So: you want the tour?"` :
`After lunch you catch Frank wrestling a pallet of bottled water into the freight elevator — far more water than any office kitchen needs. He sees you seeing it.

"Inventory," he says, in a voice that means the opposite. The doors close on him and the water and a secret you weren't offered.`,
choices:[
 {t:'Take the tour. Help him inventory the shelter.', req:s=>s.rels.frank>=1||s.rels.todd>=2, note:'You know where the door is now. You know what\'s behind it.', fx:{P:2}, rel:{frank:1}, flags:['shelter_known'], next:'w3'},
 {t:'Take the tour — and swear to keep it just between you two.', req:s=>s.rels.frank>=1||s.rels.todd>=2, note:'Frank shook your hand. It was a contract.', fx:{P:1}, rel:{frank:2}, flags:['shelter_known','shelter_secret'], next:'w3'},
 {t:'Tell him people upstairs deserve to know about that water.', req:s=>s.rels.frank>=1||s.rels.todd>=2, note:'Frank sighed. "Yeah. Yeah, alright." Word will spread.', fx:{H:1}, rel:{frank:-1}, flags:['shelter_known','shelter_public'], next:'w3'},
 {t:'Let it go. Everyone\'s carrying something this week.', req:s=>!(s.rels.frank>=1||s.rels.todd>=2), next:'w3'},
]},

w3: { ch:3,
text:`3:00 PM. You walk into the kitchen and into the middle of something: Linda, holding her labeled yogurt, crying with the furious dignity of a woman who did not authorize tears.

"Somebody ate it anyway," she says. "The label was RIGHT THERE. And I know — I *know* — it's the end of the world and it's yogurt. But I label things because when things are labeled they stay where you put them, and nothing—" her voice cracks, "—nothing is staying where I put it this week."`,
choices:[
 {t:'"It was never about the yogurt, Linda. Come here."', note:'Linda cried on your shoulder for four minutes. Then she fixed her mascara and fixed the Q3 numbers.', fx:{H:2,S:-1}, rel:{linda:2}, next:'w4'},
 {t:'Buy her the fancy yogurt from the lobby market. Label it twice.', fx:{H:1}, rel:{linda:2}, next:'w4'},
 {t:'Back slowly out of the kitchen. Not every fire is yours.', fx:{S:1}, next:'w4'},
]},

w4: { ch:3,
text: s=> (s.rels.gerry<=-2 || (s.flags.includes('pushback1')&&s.flags.includes('pushback3'))) ?
`4:30 PM. Gerry's office. He closes the door, which he never does, and slides a document across the desk: PERFORMANCE IMPROVEMENT PLAN. Duration: "effective immediately through Friday COB."

"You've been... vocal," Gerry says. "I like passion. I don't like friction. Sign this, hit your marks through Friday, and we reset the relationship in the recovery quarter."

The recovery quarter. He's still planning to be somebody's boss on the other side of the sky.` :
`4:30 PM. Gerry waves you into his office and closes the door, which he never does. On his desk: a framed photo of a sailboat he has mentioned in nineteen consecutive standups.

"Can I be honest?" he says, and then is, catastrophically: "I don't know how to do this week. Deadlines I understand. Deliverables I understand. I have been project-managing my own fear since Monday and the Gantt chart is *not converging*, {name}." He looks at the sailboat. "Never even took it out of the marina."`,
choices:[
 {t:'Sign the PIP. Keep your head down. Two more days.', req:s=>s.rels.gerry<=-2||(s.flags.includes('pushback1')&&s.flags.includes('pushback3')), fx:{S:2}, flags:['pip'], next:'w5'},
 {t:'Refuse to sign. "Write me up to the void, Gerry."', req:s=>s.rels.gerry<=-2||(s.flags.includes('pushback1')&&s.flags.includes('pushback3')), note:'Gerry\'s jaw did something geological.', rel:{gerry:-2}, flags:['defiant'], next:'w5'},
 {t:'Negotiate absurd terms: you\'ll sign if Friday\'s all-hands includes a piñata.', req:s=>s.rels.gerry<=-2||(s.flags.includes('pushback1')&&s.flags.includes('pushback3')), note:'He agreed. Neither of you blinked. There will be a piñata.', fx:{H:1}, flags:['pip','pinata'], next:'w5'},
 {t:'"Gerry — take the boat out. Thursday night. That\'s an order from your team."', req:s=>!(s.rels.gerry<=-2||(s.flags.includes('pushback1')&&s.flags.includes('pushback3'))), note:'Something in Gerry\'s face un-clenched, ten years late.', fx:{H:2}, rel:{gerry:2}, flags:['boat'], next:'w5'},
 {t:'Just listen. Managers never get listened to. That\'s the job\'s curse.', req:s=>!(s.rels.gerry<=-2||(s.flags.includes('pushback1')&&s.flags.includes('pushback3'))), fx:{H:1}, rel:{gerry:1}, next:'w5'},
]},

w5: { ch:3,
text:`Evening.`,
auto: s=>{
  const best = ['avery','marcus','dana'].reduce((a,b)=> (s.rels[b]||0) > (s.rels[a]||0) ? b : a, 'avery');
  return (s.rels[best]||0) >= 4 ? 'w5_'+best : 'w5_solo';
}},

w5_avery: { ch:3,
text:`Avery texts you an address that turns out to be the roof of the transit depot, reachable by a ladder they clearly use often. The city spreads below; the Bloom glows on the horizon like a bar sign for a place you don't want to go.

"I come up here to remember the grid is beautiful," they say. "All those lights are somebody's ticket I closed." They're quiet a moment. "I don't do people, generally. Too many open tabs. But this week I keep... leaving one open. It's you. You're the tab."

You have never heard Avery use this many words.`,
choices:[
 {t:'"Avery Chen, are you saying you like me? In plaintext?"  Lean in.', note:'♥ You and Avery. Whatever Friday is, you\'re facing it together.', fx:{H:2}, rel:{avery:2}, flags:['route_avery'], next:'w6'},
 {t:'Take their hand. Skip the words. They\'d prefer that anyway.', note:'♥ No words. Full handshake protocol. You\'re together.', fx:{H:2}, rel:{avery:2}, flags:['route_avery'], next:'w6'},
 {t:'"You\'re my favorite tab too. As friends. Real ones."', note:'Avery nodded slowly. "Honesty. Rare uptime." Still your favorite person here.', fx:{H:1}, rel:{avery:1}, next:'w6'},
]},

w5_marcus: { ch:3,
text:`Marcus shows up at your desk at 6 PM with two gas-station slushies and an agenda he's clearly rehearsed. "Okay. Item one." He hands you the blue one — he remembered — and takes a breath that empties the room.

"You're the person I calm down around. I ranked everyone I love by drive time, {name}, and you're a *four-minute walk*. That has to mean something. Item two: if it doesn't mean anything to you, that's — that's fine, we never speak of the agenda again. Item three: there is no item three, I panicked."`,
choices:[
 {t:'"Motion to approve items one and two." Kiss him.', note:'♥ You and Marcus. He fist-pumped mid-kiss. You\'re together.', fx:{H:2,S:-1}, rel:{marcus:2}, flags:['route_marcus'], next:'w6'},
 {t:'"Marcus. You had me at the spreadsheet."', note:'♥ You and Marcus, effective immediately per the agenda.', fx:{H:2}, rel:{marcus:2}, flags:['route_marcus'], next:'w6'},
 {t:'"You\'re my best friend in this building. I need that more than an item two."', note:'He nodded fast, hurt and okay at once. "Best friend. Locked in."', fx:{H:1}, rel:{marcus:1}, next:'w6'},
]},

w5_dana: { ch:3,
text:`Dana catches you at the elevators — the working ones — holding two coffees. "I checked," she says. "There is no policy against two colleagues drinking coffee on a Wednesday. I looked *hard*."

On the walk, she tells you what she told you in the stuck elevator and further: the pottery studio she almost opened, the HR certification she got instead, the way this week has made the word "almost" unbearable to her.

"I'm done almost-ing," she says, stopping under a streetlight going green at the edges. "So. Full disclosure, appropriately documented: I like you."`,
choices:[
 {t:'"I\'d like that in writing." Kiss her.', note:'♥ You and Dana. Appropriately documented.', fx:{H:2}, rel:{dana:2}, flags:['route_dana'], next:'w6'},
 {t:'"Then let\'s stop almost-ing together."', note:'♥ You and Dana. No more almosts.', fx:{H:2}, rel:{dana:2}, flags:['route_dana'], next:'w6'},
 {t:'Be honest: she matters to you — as the friend keeping you sane.', note:'"Noted for the file," she smiled, meaning it kindly.', fx:{H:1}, rel:{dana:1}, next:'w6'},
]},

w5_solo: { ch:3,
text:`You spend the evening at your own kitchen table with a legal pad, writing letters you may never send: one to your family, one to your college roommate, one — unexpectedly — to yourself, dated Saturday.

"Dear Saturday me," it begins. "If you're reading this, the piñata theory of management was wrong about the world. Here's what I want you to remember about this week—"

You write until the pen dies. It helps more than anything has.`,
choices:[
 {t:'Seal the letters. Carry them Friday.', fx:{H:2}, flags:['letters'], next:'w6'},
 {t:'Burn the letters in the sink. The writing was the point.', fx:{H:1,S:-1}, next:'w6'},
]},

w6: { ch:3,
text:`9:40 PM. Your phone detonates: the office group chat has found out that Kevin from Accounting's thumb has turned green. Not metaphorically. Photos exist. The photos are green.

Forty-one messages arrive in three minutes, including Zoe ("NOT THE THUMB 💀"), Todd ("AS FORETOLD"), and an automated HR reminder about the symptom-reporting memo that lands with impeccable, horrible timing.`,
choices:[
 {t:'Call Kevin. Actually check on the human attached to the thumb.', note:'Kevin cried. Nobody else had called — 41 messages, zero calls.', fx:{H:2,P:1}, flags:['saw_symptoms'], next:'r3'},
 {t:'Mute the chat. Sleep is prep too.', fx:{S:-1}, next:'r3'},
 {t:'Post "new thumb who dis." Read the room later.', note:'19 laugh reacts. One from Kevin, eventually. It still wasn\'t great.', fx:{H:-1}, rel:{zoe:1}, next:'r3'},
]},

r3: { ch:3, recap:true, auto:'th1' },

/* ==================== CHAPTER 4 — THURSDAY ==================== */

th1: { ch:4,
text:`Thursday, 9:00 AM. All-staff email from Gerry, red exclamation mark: "REMINDER: Q3 Kickoff All-Hands, TOMORROW 4 PM, Conference Room A. Attendance is MANDATORY. We will be aligning on the recovery quarter. There will be snacks."${'\n\n'}Below it, seven seconds later, a reply-all from Todd containing only a wind-vector chart, and then a reply-all from HR asking people to please stop replying all, and then four more reply-alls.

Gerry appears at your desk in person, holding a printout of his own email like a subpoena. "I can count on you tomorrow. Right?"`,
choices:[
 {t:'"I\'ll be there, Gerry."', rel:{gerry:1}, flags:['promised_office'], next:'th2'},
 {t:'"Gerry, the Bloom hits at 5:01. The meeting is at 4. Do the math with me."', note:'You did the math. Out loud. In front of the bullpen.', fx:{H:1}, rel:{gerry:-2}, flags:['pushback4'], next: s=> (s.flags.includes('defiant')||s.flags.includes('pip')) ? 'th1_fired' : 'th2'},
 {t:'Noncommittal shrug. Schrödinger\'s attendee.', fx:{S:1}, next:'th2'},
]},

th1_fired: { ch:4,
text:`It happens fast, the way corporate things do when they've been pre-drafted. By 11 AM there's a meeting titled "Role Alignment" with you, Gerry, and a Dana who looks like she's been ordered to attend at gunpoint. By 11:20 you are, in the official language, "transitioned."

"Effective immediately," Gerry says, not meeting your eyes. "Security will walk you out."

Security is Frank. In the elevator, he stares straight ahead and presses something into your hand: a key so old it has a smell. "Sub-basement two," he murmurs. "Friday. If the sky does what the sky's gonna do — door opens at 4:45 for people I trust." The doors part. "You got walked out by a friend. Remember it that way."`,
choices:[
 {t:'Take the key. Squeeze his shoulder. Walk out with your box of desk plants.', note:'Fired, four days before the end of the world. And somehow — lighter.', fx:{H:1,S:-2}, rel:{frank:2}, flags:['fired','shelter_key'], next:'th3'},
]},

th2: { ch:4,
text:`11:30 AM. Marcus pulls you into the stairwell (Todd's whiteboard now has a QR code) and holds up his right hand, which is shaking. The nail of his index finger is green. Not metaphorically.

"It's small," he whispers. "It's SO small. But the memo says notify your manager and my manager is GERRY and Gerry will quarantine me in some conference room and I will miss Friday and I don't want to be alone when—" His voice stops working. "Please. You're the calm one. Tell me what to do."`,
choices:[
 {t:'Tell Dana. Quietly. She protects people; it\'s her whole thing.', note:'Dana handled it like a surgeon. Marcus was sent home to rest — furious with you, and safe.', rel:{dana:2, marcus:-3}, flags:['reported'], next:'th3'},
 {t:'Keep his secret. Stay close to him instead.', note:'You shook on it. His hand was warm. Possibly too warm.', fx:{S:1}, rel:{marcus:2}, flags:['secret_sym'], next:'th3'},
 {t:'Third option: get him to Avery. IT sees everything; maybe they\'ve seen this.', req:s=>s.rels.avery>=3, note:'Avery had — a forum, a folk remedy: rest, fluids, zinc, and no stress. "The stress part is real. The zinc is vibes."', fx:{P:1}, rel:{avery:1, marcus:1}, flags:['secret_sym','remedy'], next:'th3'},
]},

th3: { ch:4,
text: s=>{
  const partner = s.flags.includes('route_avery')?'Avery':s.flags.includes('route_marcus')?'Marcus':s.flags.includes('route_dana')?'Dana':null;
  if(s.flags.includes('fired')){
    const who = partner || 'Zoe';
    return `Lunch — or whatever lunch means when you're unemployed at the end of the world. ${who} finds you on the bench across from the building, next to your box of desk plants.

"${who==='Zoe' ? 'I heard. Everyone heard. Gerry announced it with a SLIDE. There was a transition effect.' : 'I watched your calendar invites vanish one by one, like little lights going out. So I left a meeting. Mid-sentence.'}"

They sit down on your side of the bench, on principle. Above the building you no longer work at, the auroras breathe green over the city like the world is showing off on its way out.

"Tomorrow," ${who} says, finally. "Whatever you're doing at 5:01 — I want to be doing it next to you."`;
  }
  return partner ?
`Lunch. ${partner} finds you — even ${partner==='Marcus'?'today, with everything':'today'} — and the two of you take the service stairs Frank pretends not to know you know about, up to the roof.

The sky is monstrous and gorgeous: vast green auroras breathing over the city like the world is showing off on its way out. You split a vending-machine lunch. It's the best meal you've ever had.

"Tomorrow," ${partner} says, finally. "Whatever you're doing at 5:01 — I want to be doing it next to you."` :
`Lunch. Zoe finds you eating alone and sits down without asking, which from Zoe is a compliment. She's left her phone in her bag — a first.

"The hang-glider guy landed," she says. "He said the weirdest thing. He said up close the Bloom sounds like *applause*." She picks at your fries. "Everyone's making plans for tomorrow. Do you have a plan? Can I be in it? I told my roommates I have a plan and I do not have a plan."`;
},
choices:[
 {t:'Make the promise: 5:01 PM, together, wherever you are.', note:'A pact. Sealed with a vending-machine toast.', fx:{H:2}, flags:['pact'], next:'th4'},
 {t:'Be honest about being scared. Let them see it.', note:'They were scared too. Somehow that halved it.', fx:{H:1,S:-1}, next:'th4'},
 {t:'Gallows humor until the food is gone.', fx:{S:-1,H:1}, next:'th4'},
]},

th4: { ch:4,
text: s=> (s.rels.todd>=3 && s.flags.includes('fired')) ?
`3:00 PM. Your phone rings. It's Todd — of course Todd has your number memorized; Todd has everyone's number memorized, "for the phone tree."

"I heard what Gerry did," he says, without hello. "Escorted out by Facilities on the last Thursday of the world. You know what that makes you? Un-compromised." A pause; the unmistakable sound of a laminator. "It's real, {name}. The bunker. Filtration, food for eight for a year, and a foosball table, because I'm a survivor, not a monster. Doors seal at 4:30 tomorrow. I'm texting you the address. You believed me on a Monday. That's worth three seats."` :
 s.rels.todd>=3 ?
`3:00 PM. Todd intercepts you by the vending machines with the energy of a man whose whiteboard has been vindicated by satellites.

"It's real," he says quietly. "The bunker. Everyone jokes about the bunker. Nobody asks the *square footage*." He slides a laminated card across the vending machine: an address, forty minutes out. "Filtration, food for eight for a year, and a foosball table, because I'm a survivor, not a monster. Doors seal at 4:30 tomorrow. You're invited. You believed me on a *Monday*, {name}. That's worth three seats."` :
`3:00 PM. You pass Todd in the hall carrying a duffel bag that clanks. He gives you a nod that contains an entire risk assessment, and the assessment says: acquaintance. The laminated card in his hand goes to Zoe instead, who once retweeted him.

You spend the afternoon like everyone else: pretending to work, watching the sky, refreshing nothing.`,
choices:[
 {t:'Accept Todd\'s invitation. Bunker, 4:30 tomorrow.', req:s=>s.rels.todd>=3, note:'Three seats. The math of who to bring will keep you up tonight.', fx:{P:1}, rel:{todd:1}, flags:['bunker_invite'], next:'th5'},
 {t:'"Todd — open it to the office. Everyone. That\'s eight seats and a foosball table."', req:s=>s.rels.todd>=3&&s.stats.H>=7, note:'Todd stared for a long time. "...The intern can have my foosball slot." He said yes.', fx:{H:2}, rel:{todd:2}, flags:['bunker_invite','bunker_all'], next:'th5'},
 {t:'Decline. Your Friday is already spoken for.', req:s=>s.rels.todd>=3, rel:{todd:0}, next:'th5'},
 {t:'Head home early and check your supplies. Tomorrow is the whole test.', req:s=>s.rels.todd<3, fx:{P:1}, next:'th5'},
]},

th5: { ch:4,
text:`Thursday night. Your apartment. The city below is a nervous system firing: sirens somewhere, a block party somewhere else — both reasonable responses.

You lay out tomorrow like a deck you refuse to let be ugly. Where are you at 5:01 PM?`,
choices:[
 {t:'The office. The all-hands. Your people are there — and somebody should hold the door.', req:s=>!s.flags.includes('fired'), flags:['path_office'], next:'r4'},
 {t:'Todd\'s bunker, 4:30 sharp, with whoever you can bring.', req:s=>s.flags.includes('bunker_invite'), flags:['path_bunker'], next:'r4'},
 {t:'Frank\'s sub-basement shelter. Door opens 4:45 for people he trusts.', req:s=>s.flags.includes('shelter_known')||s.flags.includes('shelter_key'), flags:['path_shelter'], next:'r4'},
 {t:'Home. Your window, your letters, your own terms.', flags:['path_home'], next:'r4'},
]},

r4: { ch:4, recap:true, auto: s=> s.flags.includes('path_bunker')?'f_bunker' : s.flags.includes('path_shelter')?'f_shelter' : s.flags.includes('path_home')?'f_home' : 'f_office' },

/* ==================== CHAPTER 5 — FRIDAY ==================== */

f_office: { ch:5,
text: s=>`Friday. 3:55 PM. Conference Room A.

The snacks are real.${s.flags.includes('pinata') ? " The piñata — Gerry kept his word, because deals are the one language he's fluent in — hangs from the projector mount like a confession." : ''} Gerry stands at the front in his best tie, clicker in hand, slide one glowing: Q3 KICKOFF — SYNERGY BEYOND FRIDAY. Outside the windows, the sky is a cathedral of green fire, and the building's bones have started to hum.

Everyone who stayed is here: Linda with her purse on her lap, Zoe filming "for the archive," Avery by the door doing quiet math, Dana counting heads like they're her heads. 4:58. The lights flicker.

Gerry looks at his slides. Looks at the sky. Looks at you.`,
choices:[
 {t:'"Gerry. Kill the deck. Get everyone to the stairwell core — now."', note:'He hesitated one second. Then: "You heard them. MOVE." The clicker hit the floor.', fx:{H:2,P:1}, flags:['led_evac'], next:'f_office2'},
 {t:'Let the meeting run. Take notes. If these are the last minutes, spend them absurd.', fx:{S:2}, flags:['sat_meeting'], next:'f_office2'},
 {t:'Grab the piñata bat and wedge the vents shut. Binders. Duct tape. Go.', req:s=>s.stats.P>=4 && s.flags.includes('pinata'), note:'Six people copied you instantly. Prep is contagious.', fx:{P:2}, flags:['barricade'], next:'f_office2'},
 {t:'Barricade the vents with binders and duct tape. Quietly. Quickly.', req:s=>s.stats.P>=4 && !s.flags.includes('pinata'), note:'Six people copied you instantly. Prep is contagious.', fx:{P:2}, flags:['barricade'], next:'f_office2'},
]},

f_office2: { ch:5,
text:`5:01 PM.

The Bloom doesn't arrive like weather. It arrives like a decision — the windows go green-gold, the hum becomes a chord, and the air itself seems to lean in. Somewhere down the hall, Kevin from Accounting laughs, high and strange. The vents breathe in. The vents breathe out.

For one suspended moment, everyone in the room is just looking at each other: coworkers, idiots, family of a kind nobody chose. Spores drift through the emergency lighting like snow that wants something.

There's a door that needs holding and a stairwell that needs leading and only so many seconds to be who you are.`,
choices:[
 {t:'Hold the door so the others make the stairwell core. Whatever it costs.', note:'You braced your feet. You did not let go.', flags:['sacrifice'], next:'f_end'},
 {t:'Lead them down. Fast, together, counting heads out loud.', fx:{H:1}, next:'f_end'},
 {t:'Freeze. Breathe. Let whatever happens, happen.', fx:{S:1}, next:'f_end'},
]},

f_bunker: { ch:5,
text: s=>{
  const partner = s.flags.includes('route_avery')?'Avery':s.flags.includes('route_marcus')?'Marcus':s.flags.includes('route_dana')?'Dana':null;
  return `Friday, 4:12 PM. Todd's driveway, forty minutes from town. The bunker door is a bank-vault wheel set into a hillside, and Todd stands beside it with a clipboard, checking souls aboard like the world's most prepared gate agent.

${s.flags.includes('bunker_all') ? 'They came. Almost all of them — Linda with a cooler, Zoe with three phone chargers, Gerry in weekend clothes nobody knew he owned, Frank waving off thanks. Todd counts nine and pretends his eyes aren\'t wet. "Foosball\'s winner-stays," he manages.' : `Your three seats came with you${partner? ' — '+partner+' first among them':''}. The others... you'll carry the math of it either way.`}

${s.flags.includes('secret_sym') && !s.flags.includes('reported') ? 'And then there\'s Marcus — hanging back at the treeline, right hand jammed in his pocket, green to the wrist now. "Sealed air, {name}," he calls, trying to smile. "I read the same forums. I can\'t go in there with everyone. I\'ll wave from the hill."' : 'The sky over the treeline is beginning to sing.'}`;
},
choices:[
 {t:'Go inside. Seal the door at 4:30, like survivors do.', next:'f_end'},
 {t:'Stay outside with Marcus. Nobody waves from the hill alone.', req:s=>s.flags.includes('secret_sym')&&!s.flags.includes('reported'), note:'You sat down next to him in the grass. He cried. Then he laughed. Then the sky opened.', fx:{H:2}, flags:['stayed_outside'], next:'f_end'},
]},

f_shelter: { ch:5,
text: s=>`Friday, 4:45 PM. Sub-basement two. The door that's on no floor plan stands open exactly as promised, Frank beside it with a lantern and a clipboard of names — his own gate, his own rules, his trust made architectural.${s.flags.includes('shelter_public') ? `

Word spread, because you spread it — and Frank, grumbling, rose to it: he's been triaging at the door all afternoon with a doorman's calm. "You made me a public institution," he mutters as you arrive. "I had a SYSTEM. Now I have a COMMUNITY." He is visibly, furiously proud.` : ''}

Inside: cots, water, the 1962 civil defense stencils, the previous facilities guy's wine-cellar-or-experiment (Frank has labeled it BOTH), and the people Frank decided deserved a meter of concrete: ${s.flags.includes('shelter_public') ? 'more of the office than he will ever admit to planning for — mailroom, night crew, Zoe with three phone chargers, Linda with a cooler' : `a night janitor, two folks from the mailroom, Linda — "she catches people," he shrugs — and precious few others`}.

At 4:58 Frank swings the great door shut and spins the wheel, and the sound it makes is the most reassuring sound you have ever heard: a *thunk* with a meter of certainty behind it.`,
choices:[
 {t:'Help Frank do the final headcount, then sit with your people.', fx:{H:1}, next:'f_end'},
 {t:'Open the BOTH cellar. If it\'s wine, pour. If it\'s an experiment, also pour.', note:'It was wine. Mostly.', fx:{H:1,S:-1}, next:'f_end'},
]},

f_home: { ch:5,
text: s=>{
  const partner = s.flags.includes('route_avery')?'Avery':s.flags.includes('route_marcus')?'Marcus':s.flags.includes('route_dana')?'Dana':null;
  return `Friday, 4:40 PM. Your apartment. Your window. ${s.flags.includes('letters') ? 'The letters sit on the sill, sealed, addressed, at peace.' : 'The kettle is on because rituals count double today.'}

${s.flags.includes('fired') ? 'Somewhere across town, the Q3 Kickoff is starting without you. Being fired on a Thursday turns out to be the strangest mercy of your life: no mandatory anything, no fluorescent last stand — just you, choosing your own view of the end.' : 'You chose your own terms over everyone else\'s emergency, and the quiet is enormous.'}

${(s.flags.includes('pact') && partner) ? 'At 4:52, the buzzer rings. '+partner+', out of breath, holding vending-machine snacks like a bouquet: "We had a pact. 5:01, next to you. Traffic was apocalyptic — pun intended, I practiced it the whole way up."' : 'At 4:55 the streetlights all come on at once, confused, brave.'}`;
},
choices:[
 {t:'Open the good drink. Put on the song. Watch the sky do what it came to do.', fx:{H:1,S:-2}, next:'f_end'},
 {t:'Call everyone. Every single person from this week. Say the thing.', note:'You reached six of them. You said it six times. It got easier.', fx:{H:2}, next:'f_end'},
]},

f_end: { ch:5, ending:true, auto:null },
});

/* ==================== ENDINGS ==================== */

export const ENDINGS = {
sunrise:        {name:'The Sunrise Club',        icon:'🌅', tone:'best',
  text:`The Bloom passes at 5:47 PM — forty-six minutes that the survivors of Pinnacle Paradigm Solutions spend packed in the stairwell core, hands linked, singing (badly, Linda) and counting breaths (calmly, you).\n\nWhen the humming stops, {partner} is still holding your hand. You climb to the roof together — all of you — and watch the strangest sunrise in human history come up over a changed and living city.\n\nMonday, there is no work. There is brunch. Attendance is voluntary. Everyone attends.`},
skeleton_crew:  {name:'Skeleton Crew',           icon:'🏢', tone:'good',
  text:`You led them down and you counted them out loud and when the counting stopped, the number was the same as when it started.\n\nThe Bloom takes the city's noise and gives it back changed, but the stairwell core holds, because Frank built this building's habits and you built this week's. The people you spent five days choosing kindness for walk out into the green dawn together — tired, unglamorous, alive.\n\nSomeone suggests keeping the group chat. Incredibly, everyone says yes.`},
solo:           {name:'The Go-Bag',              icon:'🎒', tone:'bittersweet',
  text:`You saw the flicker before the flicker and you were already moving: service stairs, loading dock, the route you'd walked twice "just in case." Your supplies were where you'd staged them. Your plan ran like a deck with no typos.\n\nYou survive the Bloom in a storm drain with a hand-crank radio, listening for voices that aren't in your head.\n\nYou live. You're good at it. On the third quiet morning you catch yourself wishing you'd been slightly worse at it, together.`},
bunker:         {name:'Foosball at the End of the World', icon:'🛡️', tone:'good',
  text:`The wheel seals at 4:30. At 5:01 the earth above you shrugs, once, like something enormous rolling over in its sleep — and then Todd's bunker does exactly what Todd always said it would.\n\nThe days underground acquire a rhythm: rations, radio checks, foosball brackets of unspeakable intensity. Todd is insufferable and magnificent. Nobody jokes about the whiteboard anymore.\n\nWhen the all-clear crackles through, you surface into green-gold light, blinking, alive, holding the tournament trophy (a stapler).`},
basement:       {name:'Sub-Basement Two',        icon:'🔦', tone:'good',
  text:`A meter of 1962 concrete turns the end of the world into a sound like distant applause. Frank's lantern makes the shelter gold; the wine (mostly wine) makes it warm.\n\nYou spend the Bloom underground with the people one quiet man decided were worth saving — because they stopped, because they talked, because they caught. When Frank finally spins the wheel and daylight pours down the stairs, he checks his clipboard one last time and signs it.\n\n"Full headcount," he says. Best performance review you ever got.`},
together:       {name:'The View From the Hill',  icon:'💚', tone:'romantic-tragic', banner:'The Bloom took you both. Together, holding on.',
  text:`You sit in the grass with Marcus while the sky opens like applause, and you do not let go of the green hand, and he does not stop making jokes, and neither of you turns away.\n\nThe Bloom, up close, is kind of beautiful — the hang-glider guy was right. It takes you both gently, mid-laugh, holding on.\n\nWhat walks down the hill afterward walks together, and something of you stays in it: months later, two of the changed are seen at a ruined batting cage, swinging, swinging, swinging at the thing.`},
sacrifice:      {name:'Door, Held',              icon:'🚪', tone:'heroic', banner:'The Bloom took you. Everyone else made it out.',
  text:`Physics is simple: a door stays shut if someone pays for it. You paid.\n\nEveryone made the stairwell core. Everyone. They heard you through the steel until 5:09 — updates, headcounts, one last joke about the piñata — and then they heard you humming, and then just the humming, everywhere.\n\nThe survivors of Pinnacle Paradigm Solutions tell the story at every reunion: the colleague who did the math and held the door anyway. Linda relabeled the conference room. It has your name on it now, in a font that means it.`},
zombie_manager: {name:'Circle Back',             icon:'🧟', tone:'dark-comic',
  text:`The Bloom takes the ones stress had already softened. It takes you at 5:03, mid-sentence, and the terrible secret is: it doesn't feel like ending. It feels like Monday.\n\nThe changed don't wander. They *commute*. Weeks later, satellite photos show them filing into office parks at nine, milling in break rooms at noon, standing in silent all-hands at four. You are among them — green, tireless, vaguely middle-management.\n\nSomewhere in what's left of you, a calendar reminder fires eternally: Q3 KICKOFF. There will be snacks. There will always, always be snacks.`},
meeting:        {name:'The Meeting That Never Ends', icon:'📊', tone:'worst',
  text:`Nobody moved. The deck ran. Slide six — SYNERGY BEYOND FRIDAY — was on screen when the vents breathed in.\n\nThe Bloom found a room full of people who had spent their last week burning instead of bonding, and it kept them exactly where they sat. The projector runs on backup power for eleven more days. The changed watch every loop.\n\nRescue crews eventually reach Conference Room A and report, in hushed tones, that the occupants turned to look at them — and then turned back to the slides. The minutes of the meeting were never approved. The meeting was never adjourned.`},
personal_day:   {name:'Unplanned PTO',           icon:'🌤️', tone:'quiet', banner:'You survived the Bloom. HR marked you absent.',
  text:`You didn't go in.\n\nNo drama, no stand, no bunker — you simply spent the last business day of the old world as a human being: the long shower, the good mug, the walk past the school where the kids were all outside "for the drill," everyone waving at everyone like it was the first day of something.\n\nAt 5:01 you're at your window, {pactline} and the Bloom passes your low, quiet street like weather looking for an office park. It finds one. It finds several.\n\nOn Monday, an automated email arrives from a server that somehow survived: your Friday absence has been logged as UNPLANNED PTO and "may affect your quarterly attendance score." You print it. You frame it. It hangs in the hallway of the rest of your life.`},
fired_alive:    {name:'Severance',               icon:'📦', tone:'ironic',
  text:`It turns out the best evacuation plan at Pinnacle Paradigm Solutions was getting escorted out of it.\n\nAt 5:01 you're at your own window with your own view, {pactline} and when the sky finishes its terrible show, your block — far from the office towers where the Bloom fed — simply... exhales.\n\nYou survive the apocalypse because you got fired on a Thursday. Your final paycheck arrives, absurdly, the following Friday, with a sticky note in Gerry's handwriting nobody can explain: "Hope you're feeling better! 🙂"`},
};

/* ---- character epilogues, computed from state ---- */
export function epilogues(s, turned){
  const has=f=>s.flags.includes(f);
  const r=k=>s.rels[k]||0;
  const out=[];
  const partner = has('route_avery')?'avery':has('route_marcus')?'marcus':has('route_dana')?'dana':null;
  out.push(['avery',  partner==='avery'  ? 'Avery closed every ticket, then closed the distance. Currently teaching you lockpicking "for morale."' :
                      r('avery')>=4 ? 'Avery survived on the transit-depot roof with a hand-crank radio, broadcasting dry weather reports to whoever needed a voice.' :
                      r('avery')>=2 ? 'Avery survived, obviously. They had a checklist. You were on it.' :
                      'Avery vanished Thursday night. The helpdesk queue reads: "AFK. Void. Back never."']);
  out.push(['marcus', has('stayed_outside') ? 'Marcus is on the hill. Both of you are. See: the batting cage.' :
                      has('reported') ? 'The quarantine you got him — the one he hated you for — kept his stress at zero through the Bloom. Marcus survived.' + (turned===true ? ' He tried to call you after. He still calls. The changed you sometimes tilts its head at the ringtone, and he has decided that counts.' : ' His first call was to you. His second was to his mom, four hours away, also fine.') :
                      has('secret_sym') && turned!=='together' ? 'Marcus turned at 5:02, quietly, holding his sales trophy. The changed Marcus still high-fives. It\'s the worst thing anyone has ever seen.' :
                      r('marcus')>=4 ? 'Marcus made it — and made everyone in his stairwell learn the "we\'re going to make it" flashlight. Both flashlights.' :
                      'Marcus survived and immediately started a newsletter about resilience. It\'s actually pretty good.']);
  out.push(['dana',   partner==='dana' ? 'Dana opened the pottery studio in the rebuilt arts district. The kiln is named after you. So is a very sturdy mug.' :
                      r('dana')>=3 ? 'Dana got 61% of the company through the Bloom with a clipboard and sheer moral force, then finally, finally quit.' :
                      'Dana survived, filed one last incident report titled "EVERYTHING," and was never seen in an HR role again.']);
  out.push(['gerry',  has('bunker_all') ? 'Gerry rode out the Bloom in Todd\'s bunker in weekend clothes nobody knew he owned, lost the foosball final 10\u20130, and laughed about it. Nobody had ever heard Gerry laugh. It changed the acoustics of the apocalypse.' :
                      has('boat') ? 'Gerry took the boat out Thursday night, anchored offshore, and watched the Bloom pass from the water. He sailed back Sunday, tanned and changed in the good way. He never scheduled another 4 PM Friday meeting.' :
                      has('sacrifice')||has('led_evac') ? 'Gerry survived, and tells the stairwell story better than anyone — always ending it the same way: "Best direct report I ever had. Worst attendance."' :
                      r('gerry')>=3 ? 'Gerry survived and pivoted the company to disaster-recovery consulting. Business, he reports, is regrettably booming.' :
                      'Gerry was last seen among the changed, entering Conference Room A at 3:55 PM sharp. Some meetings are load-bearing.']);
  out.push(['todd',   has('bunker_all') ? 'Todd\'s bunker held nine and a foosball table. He wears the vindication lightly, which is the biggest surprise of the apocalypse.' :
                      has('path_bunker') ? 'Todd survived, obviously. The whiteboard hangs in his bunker like a diploma.' :
                      r('todd')>=2 ? 'Todd rode it out in the bunker and emerged to write the definitive Bloom survival guide. Chapter one: "Nobody Asks the Square Footage."' :
                      'Todd survived alone, which he\'d planned for and, you suspect, quietly grieves.']);
  out.push(['zoe',    has('bunker_all') ? 'Zoe took Todd\'s foosball slot, as promised, and spent the Bloom underground narrating tournament brackets to a phone with no signal. The footage, uploaded later, is the most-watched video in the new world.' :
                      r('zoe')>=2 ? 'Zoe put the phone down before the end and picked it up after — her footage of the stairwell singing is the most-watched video in the new world. She credits "this one coworker."' :
                      'Zoe livestreamed until the grid died and became, briefly, the most famous person left.']);
  out.push(['linda',  r('linda')>=2 ? 'Linda survived, of course — the shelter, the stairwell, wherever you were, she was there being load-bearing. Her yogurt is no longer labeled. "Things stay where I put them now," she says. She means the people.' :
                      'Linda survived out of pure spite and reorganized the ruins alphabetically.']);
  out.push(['frank',  has('shelter_secret')||has('shelter_key') ? 'Frank keeps the shelter stocked "for next time," and keeps your name at the top of the clipboard.' :
                      r('frank')>=1 ? 'Frank got eleven people through the Bloom and accepted zero thanks. The building still runs because he decided it should.' :
                      'Frank was fine. Frank was always going to be fine. Frank has keys to everything, including, apparently, the apocalypse.']);
  return out;
}
