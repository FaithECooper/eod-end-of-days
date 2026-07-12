/* Procedural character portraits — original cartoon busts, all canvas, no assets. */
const LOOKS = {
  you:    {skin:'#c8956c', hair:'#3a2e26', hairStyle:'short', top:'#2f6e4f', accent:'#8fd6a8'},
  avery:  {skin:'#e8c39a', hair:'#141414', hairStyle:'bob',   top:'#1f6f6b', accent:'#9adfd0', glasses:true, glassColor:'#c9a44a', flat:true},
  marcus: {skin:'#8a5a3b', hair:'#1c130c', hairStyle:'fade',  top:'#2b4d8f', accent:'#ffd54d', grin:true},
  dana:   {skin:'#6e4530', hair:'#120c08', hairStyle:'updo',  top:'#b8860b', accent:'#f6e3b4'},
  gerry:  {skin:'#e9b9a2', hair:'#9a9a9a', hairStyle:'bald',  top:'#4a4a58', accent:'#c23b32', tie:true},
  todd:   {skin:'#dfb38f', hair:'#5a4632', hairStyle:'short', top:'#5d6d5a', accent:'#e0e0e0', beard:true, lanyard:true},
  zoe:    {skin:'#d9a678', hair:'#241a2e', hairStyle:'bob',   top:'#6a4fb8', accent:'#ff7bb0', streak:'#ff7bb0'},
  linda:  {skin:'#efcdb4', hair:'#c9c9c9', hairStyle:'bob',   top:'#7c5f8d', accent:'#e8d8f0', glasses:true},
  frank:  {skin:'#a9754e', hair:'#3f3428', hairStyle:'cap',   top:'#405a73', accent:'#8fb6d9', mustache:true},
};

export function drawPortrait(canvas, key, opts={}){
  const L = LOOKS[key] || LOOKS.you;
  const ctx = canvas.getContext('2d');
  const S = canvas.width;                 // square
  const u = S/100;
  ctx.clearRect(0,0,S,S);
  // backdrop disc
  ctx.fillStyle = opts.turned ? '#2c3a26' : '#221f38';
  ctx.beginPath(); ctx.arc(S/2,S/2,S/2-1,0,7); ctx.fill();
  const skin = opts.turned ? '#7fae6a' : L.skin;
  // shoulders / top
  ctx.fillStyle = L.top;
  ctx.beginPath(); ctx.ellipse(S/2, 96*u, 34*u, 26*u, 0, Math.PI, 0); ctx.fill();
  if(L.tie){ ctx.fillStyle=L.accent; ctx.beginPath();
    ctx.moveTo(50*u,74*u); ctx.lineTo(46*u,86*u); ctx.lineTo(50*u,96*u); ctx.lineTo(54*u,86*u); ctx.closePath(); ctx.fill(); }
  if(L.lanyard){ ctx.strokeStyle=L.accent; ctx.lineWidth=2*u;
    ctx.beginPath(); ctx.moveTo(42*u,76*u); ctx.lineTo(48*u,92*u); ctx.moveTo(58*u,76*u); ctx.lineTo(52*u,92*u); ctx.stroke();
    ctx.fillStyle='#fff'; ctx.fillRect(46*u,90*u,8*u,10*u); }
  // neck + head
  ctx.fillStyle=skin;
  ctx.fillRect(44*u,62*u,12*u,12*u);
  ctx.beginPath(); ctx.ellipse(S/2, 46*u, 20*u, 22*u, 0, 0, 7); ctx.fill();
  // hair
  ctx.fillStyle=L.hair;
  const hs=L.hairStyle;
  if(hs==='short'){ ctx.beginPath(); ctx.ellipse(S/2,36*u,20.5*u,15*u,0,Math.PI,0); ctx.fill(); }
  if(hs==='fade'){ ctx.beginPath(); ctx.ellipse(S/2,34*u,20*u,12*u,0,Math.PI,0); ctx.fill(); }
  if(hs==='bob'){ ctx.beginPath(); ctx.ellipse(S/2,40*u,23*u,20*u,0,Math.PI*0.95,Math.PI*0.05); ctx.fill();
    ctx.fillRect(29*u,40*u,8*u,22*u); ctx.fillRect(63*u,40*u,8*u,22*u);
    if(L.streak){ ctx.fillStyle=L.streak; ctx.fillRect(63*u,40*u,4*u,20*u); } }
  if(hs==='updo'){ ctx.beginPath(); ctx.ellipse(S/2,34*u,21*u,13*u,0,Math.PI,0); ctx.fill();
    ctx.beginPath(); ctx.arc(S/2,22*u,9*u,0,7); ctx.fill(); }
  if(hs==='bald'){ ctx.beginPath(); ctx.ellipse(34*u,46*u,4*u,8*u,0,0,7); ctx.ellipse(66*u,46*u,4*u,8*u,0,0,7); ctx.fill(); }
  if(hs==='cap'){ ctx.fillStyle=L.top; ctx.beginPath(); ctx.ellipse(S/2,34*u,21*u,13*u,0,Math.PI,0); ctx.fill();
    ctx.fillRect(28*u,32*u,44*u,5*u); }
  // face
  const eyeY=46*u;
  ctx.fillStyle= opts.turned ? '#dff0c8' : '#241f1a';
  ctx.beginPath(); ctx.arc(43*u,eyeY,2.4*u,0,7); ctx.arc(57*u,eyeY,2.4*u,0,7); ctx.fill();
  if(L.glasses){ ctx.strokeStyle=L.glassColor||'#111'; ctx.lineWidth=1.6*u;
    ctx.strokeRect(37*u,eyeY-5*u,12*u,9*u); ctx.strokeRect(51*u,eyeY-5*u,12*u,9*u);
    ctx.beginPath(); ctx.moveTo(49*u,eyeY-1*u); ctx.lineTo(51*u,eyeY-1*u); ctx.stroke(); }
  ctx.strokeStyle= opts.turned ? '#dff0c8' : '#241f1a'; ctx.lineWidth=1.8*u;
  ctx.beginPath();
  if(opts.turned){ ctx.moveTo(44*u,58*u); ctx.lineTo(56*u,58*u); }          // vacant
  else if(L.flat){ ctx.moveTo(44*u,57*u); ctx.lineTo(56*u,57*u); }          // deadpan
  else if(L.grin){ ctx.arc(50*u,54*u,8*u,0.25,Math.PI-0.25); }              // grin
  else { ctx.arc(50*u,55*u,6*u,0.35,Math.PI-0.35); }                        // smile
  ctx.stroke();
  if(L.mustache){ ctx.fillStyle=L.hair; ctx.fillRect(43*u,52*u,14*u,3.2*u); }
  if(L.beard){ ctx.fillStyle=L.hair; ctx.beginPath(); ctx.ellipse(S/2,60*u,13*u,8*u,0,0,Math.PI); ctx.fill(); }
  if(opts.turned){ ctx.strokeStyle='#8fd6a8'; ctx.lineWidth=1.4*u;          // little spore curls
    ctx.beginPath(); ctx.arc(30*u,30*u,3*u,0,5); ctx.stroke();
    ctx.beginPath(); ctx.arc(72*u,26*u,2.4*u,1,6); ctx.stroke(); }
}
