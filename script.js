const SILVESTER = new Date(2027, 0, 1, 0, 0, 0);
const SHOP_START = new Date(2026, 11, 28, 0, 0, 0);
const SHOP_END = new Date(2026, 11, 29, 0, 0, 0);
const FIRST_DOOR = new Date(2026, 11, 6); // Nikolaus
const SURPRISES = [
 "🎅 Frohen Nikolaus! Die Mission 2027 startet. Dein erster Auftrag: heute etwas Süßes essen.",
 "⛄ Mission: Bau in Gedanken einen Schneemann – der Beste gewinnt!",
 "🍫 Gönn dir heute ein Stück Schokolade. Das ist ein offizieller Befehl.",
 "🎵 Hör heute dein Lieblingslied ganz laut.",
 "🧦 Fun Fact: Wärmste Socken der Welt gesucht – trag heute die besten!",
 "🏆 Du bist Agent Nr. 2027. Deine Tarnung: ganz normaler Mensch.",
 "🍊 Mandarine des Tages: Schäl sie in einem Stück – schaffst du das?",
 "🎮 Gönn dir heute eine Runde deines Lieblingsspiels.",
 "🌟 Gutschein: 1x Wunschfilm aussuchen, ich schaue mit!",
 "🔥 Mission: Mach dir heute einen richtig guten Kakao.",
 "🎯 Rätsel: Was wird größer, wenn man ihm etwas wegnimmt? (Ein Loch!)",
 "🦌 Du hast heute Rentier-Power. Nutze sie weise.",
 "🍪 Backbefehl: Plätzchen essen zählt als Training.",
 "🚀 Noch zwei Wochen bis zum Finale. Du packst das!",
 "💡 Idee des Tages: Überlege dir einen guten Vorsatz für 2027 (oder einen lustigen).",
 "🎁 Gutschein: 1x Lieblingsessen – du wählst!",
 "❄️ Schneeflocken-Fakt: Keine gleicht der anderen. Wie du. 💛",
 "🕹️ Challenge: Schlag deinen eigenen Rekord in irgendwas.",
 "🧃 Trink heute etwas Besonderes. Prost, Agent!",
 "🌙 Längste Nacht liegt hinter uns – es wird wieder heller!",
 "🎄 Mission: Sag jemandem heute etwas Nettes.",
 "🍕 Geheimauftrag: Pizza oder Burger? Du entscheidest!",
 "🔔 Bald ist es soweit. Halte dich bereit für die EINKAUFSTOUR!",
 "🛒 Morgen ist EINKAUFSTOUR-Vorabend – Liste checken!",
 "🛍️ Die EINKAUFSTOUR steht an! Auf geht's, Agent!",
 "🎆 Nur noch wenige Tage! Das Finale naht.",
 "🥂 Letzter Tag 2026! Bis Mitternacht: Zünde das Feuerwerk in dieser App! 🎆"
];

const $ = id => document.getElementById(id);
const pad = n => String(n).padStart(2, "0");

/* ---------- Navigation ---------- */
function go(tab){
  document.querySelectorAll(".screen").forEach(s=>s.classList.toggle("active", s.id==="tab-"+tab));
  document.querySelectorAll("nav button").forEach(b=>b.classList.toggle("on", b.dataset.go===tab));
  if(tab==="shop") renderShop();
  if(tab==="play"){ gsize(); drawIdle(); if(!G.run) showIntro(); } else if(G.run){ stopGame(); showIntro(); }
}
document.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>go(b.dataset.go));

/* ---------- Countdowns ---------- */
let fired = false;
function fill(prefix, ms, doneMsg, activeMsg){
  const daysEl=$(prefix+"-days"), unit=$(prefix+"-unit"), hms=$(prefix+"-hms");
  if(ms>0){
    const s=Math.floor(ms/1000), d=Math.floor(s/86400);
    daysEl.textContent=d; unit.textContent = d===1?"Tag":"Tage";
    hms.textContent=`${pad(Math.floor(s%86400/3600))} : ${pad(Math.floor(s%3600/60))} : ${pad(s%60)}`;
    return;
  }
  daysEl.innerHTML=`<div class="msg">${activeMsg||doneMsg}</div>`; unit.textContent=""; hms.textContent="";
}
function tick(){
  const now=new Date();
  if(now<SHOP_START) fill("shop", SHOP_START-now);
  else if(now<SHOP_END) fill("shop",0,"","🛍️ HEUTE!");
  else fill("shop",0,"✅ geschafft!");
  if(now<SILVESTER) fill("nye", SILVESTER-now);
  else { fill("nye",0,"🎆 FROHES NEUES<br>JAHR 2027! 🎆"); if(!fired){fired=true; launchShow(20);} }
}
tick(); setInterval(tick,1000);


/* ---------- Einkaufsliste ---------- */
const SHOPS=["Aldi","Lidl","Norma","Sonstige"];
const SKEY="nym2027_shop";
let shop={};
try{ shop=JSON.parse(localStorage.getItem(SKEY))||{}; }catch(e){ shop={}; }
SHOPS.forEach(n=>{ if(!Array.isArray(shop[n])) shop[n]=[]; });
function saveShop(){ try{localStorage.setItem(SKEY,JSON.stringify(shop));}catch(e){} }
function renderShop(){
  const box=$("shoplists"); box.innerHTML="";
  SHOPS.forEach(name=>{
    const card=document.createElement("div"); card.className="shopcard";
    const h=document.createElement("h3"); h.textContent="🛒 "+name.toUpperCase(); card.append(h);
    const ul=document.createElement("ul");
    if(!shop[name].length){ const e=document.createElement("div"); e.className="empty"; e.textContent="Noch nichts auf der Liste"; card.append(e); }
    shop[name].forEach((it,i)=>{
      const li=document.createElement("li"); if(it.d) li.className="done";
      const cb=document.createElement("input"); cb.type="checkbox"; cb.checked=it.d;
      cb.onchange=()=>{ it.d=cb.checked; saveShop(); renderShop(); };
      const sp=document.createElement("span"); sp.textContent=it.t;
      const del=document.createElement("button"); del.className="del"; del.textContent="✕";
      del.onclick=()=>{ shop[name].splice(i,1); saveShop(); renderShop(); };
      li.append(cb,sp,del); ul.append(li);
    });
    card.append(ul);
    const f=document.createElement("form"); const inp=document.createElement("input");
    inp.placeholder="Neu bei "+name+"…"; inp.autocomplete="off";
    const add=document.createElement("button"); add.type="submit"; add.textContent="＋";
    f.append(inp,add);
    f.onsubmit=e=>{ e.preventDefault(); const v=inp.value.trim(); if(v){ shop[name].push({t:v,d:false}); saveShop(); renderShop(); } };
    card.append(f); box.append(card);
  });
}
renderShop();

/* ---------- Türchen ---------- */
const openedKey="nym2027_opened"; let opened=[];
try{ opened=JSON.parse(localStorage.getItem(openedKey))||[]; }catch(e){}
function renderDoors(){
  const today=new Date(); today.setHours(0,0,0,0);
  const box=$("doors"); box.innerHTML="";
  SURPRISES.forEach((txt,i)=>{
    const day=new Date(FIRST_DOOR); day.setDate(day.getDate()+i);
    const b=document.createElement("button");
    const locked=day>today;
    b.className="door "+(locked?"locked":opened.includes(i)?"opened":"");
    b.textContent=locked?"🔒":day.getDate()+".12.";
    b.onclick=()=>{
      if(locked){ showSurprise(`🔒 Noch zu! Öffnet am ${day.getDate()}.${day.getMonth()+1}.`); return; }
      if(!opened.includes(i)){ opened.push(i); try{localStorage.setItem(openedKey,JSON.stringify(opened));}catch(e){} renderDoors(); }
      showSurprise(txt);
    };
    box.append(b);
  });
}
function showSurprise(t){ const s=$("surprise"); s.hidden=false; s.textContent=t; s.style.animation="none"; s.offsetHeight; s.style.animation=""; }
renderDoors();

/* ---------- Schnee ---------- */
const sc=$("snow"), sx=sc.getContext("2d"); let flakes=[];
function initSnow(){ sc.width=innerWidth; sc.height=innerHeight;
  flakes=Array.from({length:80},()=>({x:Math.random()*sc.width,y:Math.random()*sc.height,r:Math.random()*2.6+.8,v:Math.random()*.8+.3,w:Math.random()*6.28})); }
function snow(){ sx.clearRect(0,0,sc.width,sc.height); sx.fillStyle="rgba(255,255,255,.85)";
  flakes.forEach(f=>{f.y+=f.v;f.w+=.01;f.x+=Math.sin(f.w)*.4;if(f.y>sc.height){f.y=-5;f.x=Math.random()*sc.width}
    sx.beginPath();sx.arc(f.x,f.y,f.r,0,7);sx.fill();}); requestAnimationFrame(snow); }
initSnow(); snow();

/* ---------- Feuerwerk (Startseite) ---------- */
const fc=$("fireworks"), fx=fc.getContext("2d"); fc.width=innerWidth; fc.height=innerHeight;
addEventListener("resize",()=>{initSnow();fc.width=innerWidth;fc.height=innerHeight; if($("tab-play").classList.contains("active")){gsize();drawIdle();}});
let sparks=[], running=false, looping=false;
function burst(x,y){ const hue=Math.random()*360;
  for(let i=0;i<70;i++){const a=Math.random()*6.283,s=Math.random()*5+1;
    sparks.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:1,h:hue+Math.random()*40});} }
function floop(){
  fx.globalCompositeOperation="destination-out"; fx.fillStyle="rgba(0,0,0,.2)"; fx.fillRect(0,0,fc.width,fc.height);
  fx.globalCompositeOperation="lighter";
  sparks.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.05;p.vx*=.99;p.life-=.014;
    fx.fillStyle=`hsla(${p.h},100%,60%,${Math.max(p.life,0)})`;fx.beginPath();fx.arc(p.x,p.y,2.2,0,7);fx.fill();});
  sparks=sparks.filter(p=>p.life>0);
  if(sparks.length||running) requestAnimationFrame(floop); else {looping=false;fx.clearRect(0,0,fc.width,fc.height);} }
function launchShow(n=10){ running=true; let i=0;
  const t=setInterval(()=>{burst(Math.random()*fc.width*.8+fc.width*.1,Math.random()*fc.height*.5+40); if(++i>=n){clearInterval(t);running=false;}},350);
  if(!looping){looping=true;floop();} }
$("boom").onclick=()=>launchShow(10);

/* ---------- MINI-SPIEL: Vorgarten-Raketen ---------- */
const gc=$("game"), g=gc.getContext("2d");
let W=300,H=500,stars=[];
const TYPES={
  man:{k:"man",pts:10,sz:64,sp:1.1},
  woman:{k:"woman",pts:10,sz:64,sp:1.1},
  cat:{k:"cat",pts:50,sz:44,sp:2.3}
};
function person(x,y,s,kind,ph){
  const man=kind==="man", sw=Math.sin(ph*2)*s*.08, skin="#f2c9a0";
  g.save(); g.translate(x,y); g.lineCap="round";
  // Beine
  g.strokeStyle=man?"#2b3a67":"#4a3f36"; g.lineWidth=s*.09;
  g.beginPath(); g.moveTo(-s*.07,s*.12); g.lineTo(-s*.07+sw,s*.46); g.moveTo(s*.07,s*.12); g.lineTo(s*.07-sw,s*.46); g.stroke();
  g.strokeStyle="#222"; g.lineWidth=s*.1;
  g.beginPath(); g.moveTo(-s*.07+sw,s*.47); g.lineTo(-s*.07+sw+s*.05,s*.47); g.moveTo(s*.07-sw,s*.47); g.lineTo(s*.07-sw+s*.05,s*.47); g.stroke();
  // Haare hinten (Frau)
  if(!man){ g.fillStyle="#7a4320"; g.beginPath(); g.ellipse(0,-s*.3,s*.17,s*.22,0,0,7); g.fill(); }
  // Arme
  g.strokeStyle=man?"#ffd21f":"#d9bf94"; g.lineWidth=s*.08;
  g.beginPath(); g.moveTo(-s*.16,-s*.16); g.lineTo(-s*.2-sw,s*.06); g.moveTo(s*.16,-s*.16); g.lineTo(s*.2+sw,s*.06); g.stroke();
  g.fillStyle=skin; g.beginPath(); g.arc(-s*.2-sw,s*.08,s*.04,0,7); g.arc(s*.2+sw,s*.08,s*.04,0,7); g.fill();
  // Körper
  g.fillStyle=man?"#ffd21f":"#d9bf94";
  g.beginPath();
  if(man){ g.moveTo(-s*.17,-s*.2); g.lineTo(s*.17,-s*.2); g.lineTo(s*.18,s*.14); g.lineTo(-s*.18,s*.14); }
  else { g.moveTo(-s*.16,-s*.2); g.lineTo(s*.16,-s*.2); g.lineTo(s*.18,s*.16); g.lineTo(-s*.18,s*.16); }
  g.closePath(); g.fill();
  g.strokeStyle=man?"#c79a00":"#a8895a"; g.lineWidth=2; g.beginPath(); g.moveTo(0,-s*.2); g.lineTo(0,man?s*.14:s*.16); g.stroke();
  if(!man){ g.fillStyle="#a8895a"; g.beginPath(); g.arc(-s*.04,-s*.02,s*.012,0,7); g.arc(s*.04,-s*.02,s*.012,0,7); g.fill(); }
  // Kopf
  g.fillStyle=skin; g.beginPath(); g.arc(0,-s*.33,s*.13,0,7); g.fill();
  g.fillStyle=man?"#3b2a1a":"#7a4320"; g.beginPath(); g.arc(0,-s*.35,s*.135,Math.PI,0); g.fill();
  if(!man){ g.fillRect(-s*.135,-s*.36,s*.04,s*.2); g.fillRect(s*.095,-s*.36,s*.04,s*.2); }
  g.fillStyle="#222"; g.beginPath(); g.arc(-s*.045,-s*.32,s*.015,0,7); g.arc(s*.045,-s*.32,s*.015,0,7); g.fill();
  g.strokeStyle="#a3472b"; g.lineWidth=1.5; g.beginPath(); g.arc(0,-s*.29,s*.04,.2,Math.PI-.2); g.stroke();
  g.restore();
}
function cat(x,y,s,dir,ph){
  const sw=Math.sin(ph*2)*s*.1;
  g.save(); g.translate(x,y); g.scale(dir,1); g.lineCap="round";
  g.shadowColor="#ffd84a"; g.shadowBlur=14;
  const fur="#f09a3e", dark="#c9741f";
  // Schwanz
  g.strokeStyle=fur; g.lineWidth=s*.12; g.beginPath(); g.moveTo(-s*.4,-s*.05); g.quadraticCurveTo(-s*.65,-s*.1,-s*.55,-s*.5+Math.sin(ph)*s*.05); g.stroke();
  g.shadowBlur=0;
  // Beine
  g.strokeStyle=dark; g.lineWidth=s*.11;
  g.beginPath(); g.moveTo(-s*.28,s*.1); g.lineTo(-s*.28+sw,s*.35); g.moveTo(-s*.12,s*.1); g.lineTo(-s*.12-sw,s*.35);
  g.moveTo(s*.18,s*.1); g.lineTo(s*.18-sw,s*.35); g.moveTo(s*.32,s*.1); g.lineTo(s*.32+sw,s*.35); g.stroke();
  // Körper
  g.fillStyle=fur; g.beginPath(); g.ellipse(-s*.02,-s*.02,s*.42,s*.22,0,0,7); g.fill();
  g.fillStyle=dark; for(let i=-2;i<=1;i++){ g.fillRect(i*s*.14-s*.03,-s*.22,s*.05,s*.14); }
  // Kopf
  g.fillStyle=fur; g.beginPath(); g.arc(s*.42,-s*.14,s*.19,0,7); g.fill();
  g.beginPath(); g.moveTo(s*.28,-s*.28); g.lineTo(s*.3,-s*.5); g.lineTo(s*.42,-s*.3); g.moveTo(s*.44,-s*.3); g.lineTo(s*.56,-s*.5); g.lineTo(s*.58,-s*.26); g.fill();
  g.fillStyle="#222"; g.beginPath(); g.arc(s*.5,-s*.17,s*.03,0,7); g.arc(s*.37,-s*.17,s*.03,0,7); g.fill();
  g.fillStyle="#ff8a9a"; g.beginPath(); g.arc(s*.58,-s*.1,s*.025,0,7); g.fill();
  g.strokeStyle="#fff"; g.lineWidth=1; g.beginPath(); g.moveTo(s*.58,-s*.1); g.lineTo(s*.72,-s*.14); g.moveTo(s*.58,-s*.08); g.lineTo(s*.72,-s*.06); g.stroke();
  g.restore();
}
let G={run:false,score:0,time:40,targets:[],rockets:[],parts:[],pops:[],spawn:0,last:0,raf:0};
let best=0; try{best=+localStorage.getItem("nym2027_best")||0;}catch(e){}
$("best").textContent=best;

function gsize(){
  const r=gc.getBoundingClientRect(); const dpr=Math.min(devicePixelRatio||1,2);
  gc.width=r.width*dpr; gc.height=r.height*dpr; g.setTransform(dpr,0,0,dpr,0,0); W=r.width; H=r.height;
  stars=Array.from({length:50},()=>({x:Math.random()*W,y:Math.random()*H*.6,r:Math.random()*1.5+.3}));
}
const groundY=()=>H*.8;
function drawScene(t){
  const gy=groundY();
  const sky=g.createLinearGradient(0,0,0,gy); sky.addColorStop(0,"#050615"); sky.addColorStop(1,"#26204f");
  g.fillStyle=sky; g.fillRect(0,0,W,gy);
  g.fillStyle="#fff"; stars.forEach(s=>{g.globalAlpha=.4+.6*Math.abs(Math.sin(t/900+s.x));g.beginPath();g.arc(s.x,s.y,s.r,0,7);g.fill();}); g.globalAlpha=1;
  g.font=(W*.12)+"px serif"; g.textAlign="center"; g.fillText("🌙",W*.85,H*.12);
  // Haus
  const hx=W*.22,hw=W*.56,hy=gy-H*.24,hh=H*.24;
  g.fillStyle="#1b1838"; g.fillRect(hx,hy,hw,hh);
  g.fillStyle="#2c2252"; g.beginPath(); g.moveTo(hx-10,hy); g.lineTo(hx+hw/2,hy-H*.09); g.lineTo(hx+hw+10,hy); g.fill();
  g.fillStyle="#ffcf5a"; [[.12,.25],[.62,.25]].forEach(([a,b])=>g.fillRect(hx+hw*a,hy+hh*b,hw*.2,hh*.3));
  g.fillStyle="#6b3a1e"; g.fillRect(hx+hw*.42,hy+hh*.45,hw*.16,hh*.55);
  // Boden
  const gr=g.createLinearGradient(0,gy,0,H); gr.addColorStop(0,"#e8f0ff"); gr.addColorStop(1,"#8fa6d6");
  g.fillStyle=gr; g.fillRect(0,gy,W,H-gy);
  // Zaun
  g.fillStyle="#d9b27a"; for(let x=0;x<W;x+=22){g.fillRect(x+3,gy-24,12,28);} g.fillRect(0,gy-16,W,5);
  // Kanone
  g.font="30px serif"; g.fillText("🚀",W/2,H-14);
}
function drawIdle(){ g.clearRect(0,0,W,H); drawScene(Date.now()); }

function startGame(){
  gsize();
  G={run:true,score:0,time:40,targets:[],rockets:[],parts:[],pops:[],spawn:0,last:performance.now(),raf:0};
  $("overlay").classList.add("hide");
  G.raf=requestAnimationFrame(gloop);
}
function stopGame(){ G.run=false; cancelAnimationFrame(G.raf); }
function endGame(){
  G.run=false;
  let rec=false; if(G.score>best){best=G.score;rec=true;try{localStorage.setItem("nym2027_best",best);}catch(e){}}
  $("best").textContent=best;
  const o=$("overlay"); o.classList.remove("hide");
  o.querySelector("h2").innerHTML=rec?"🏆 NEUER REKORD!":"⏱️ ZEIT UM!";
  o.querySelectorAll("p")[0].innerHTML=`Du hast <b style="font-size:2rem;color:#f5c542">${G.score}</b> Punkte!`;
  $("start-game").textContent="Nochmal spielen";
  if(rec) launchShow(12);
}
function spawn(){
  const r=Math.random();
  const ty = r<.14 ? TYPES.cat : (r<.57 ? TYPES.man : TYPES.woman);
  const fromLeft=Math.random()<.5;
  const gy=groundY(), depth=Math.random();
  const feet=gy+16+depth*(H-gy-75);
  const sz=ty.sz*(.8+.35*depth);
  const speed=ty.sp*(1+(40-G.time)/50)*(W/380)*(.85+.3*depth);
  G.targets.push({...ty,sz,x:fromLeft?-50:W+50,y:ty.k==="cat"?feet-sz*.3:feet-sz*.48,vx:fromLeft?speed:-speed,ph:Math.random()*6});
}
function gloop(now){
  if(!G.run) return;
  const dt=Math.min((now-G.last)/1000,.05); G.last=now;
  G.time-=dt; if(G.time<=0){G.time=0; endGame(); return;}
  G.spawn-=dt; if(G.spawn<=0 && G.targets.length<9){spawn(); G.spawn=Math.max(.45,1.0-(40-G.time)*.012);}
  g.clearRect(0,0,W,H); drawScene(now);
  // Ziele
  G.targets.sort((p,q)=>p.y-q.y);
  G.targets.forEach(t=>{t.x+=t.vx*60*dt; t.ph+=dt*(t.k==="cat"?14:7); t.yy=t.y;
    if(t.k==="cat") cat(t.x,t.yy,t.sz,t.vx>0?1:-1,t.ph); else person(t.x,t.yy,t.sz,t.k,t.ph); });
  G.targets=G.targets.filter(t=>t.x>-60&&t.x<W+60);
  // Raketen
  G.rockets.forEach(r=>{r.t+=dt/r.d; const k=Math.min(r.t,1);
    r.x=r.x0+(r.tx-r.x0)*k; r.y=r.y0+(r.ty-r.y0)*k;
    G.parts.push({x:r.x,y:r.y,vx:(Math.random()-.5),vy:Math.random()*1.5,life:.6,h:40,s:2});
    g.fillStyle="#fff"; g.beginPath(); g.arc(r.x,r.y,4,0,7); g.fill();
    if(r.t>=1){ explode(r); r.done=true; }});
  G.rockets=G.rockets.filter(r=>!r.done);
  // Partikel
  g.globalCompositeOperation="lighter";
  G.parts.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.06;p.life-=dt*1.3;
    g.fillStyle=`hsla(${p.h},100%,60%,${Math.max(p.life,0)})`; g.beginPath(); g.arc(p.x,p.y,p.s,0,7); g.fill();});
  g.globalCompositeOperation="source-over";
  G.parts=G.parts.filter(p=>p.life>0);
  // Pop-Texte
  G.pops.forEach(p=>{p.y-=40*dt;p.life-=dt*1.2; g.globalAlpha=Math.max(p.life,0); g.fillStyle="#ffe9a3"; g.font="bold 22px system-ui"; g.fillText(p.txt,p.x,p.y);}); g.globalAlpha=1;
  G.pops=G.pops.filter(p=>p.life>0);
  // HUD
  g.textBaseline="alphabetic"; g.textAlign="left"; g.fillStyle="#f5c542"; g.font="bold 22px system-ui"; g.fillText("⭐ "+G.score,14,32);
  g.textAlign="right"; g.fillStyle=G.time<8?"#ff6a5a":"#f5c542"; g.fillText("⏱️ "+Math.ceil(G.time),W-14,32);
  g.textAlign="center";
  G.raf=requestAnimationFrame(gloop);
}
function explode(r){
  const hue=Math.random()*360, R=Math.max(55,W*.14);
  for(let i=0;i<60;i++){const a=Math.random()*6.283,s=Math.random()*4.5+1;
    G.parts.push({x:r.tx,y:r.ty,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:1,h:hue+Math.random()*50,s:2.4});}
  const hit=G.targets.filter(t=>Math.hypot(t.x-r.tx,t.yy-r.ty)<R+t.sz/2.5);
  if(hit.length){
    let sum=0; hit.forEach(t=>{sum+=t.pts; G.pops.push({x:t.x,y:t.yy,txt:"+"+t.pts,life:1});
      for(let i=0;i<16;i++){G.parts.push({x:t.x,y:t.yy,vx:(Math.random()-.5)*6,vy:(Math.random()-.5)*6,life:1,h:45,s:2.5});}});
    if(hit.length>1){const b=(hit.length-1)*15; sum+=b; G.pops.push({x:r.tx,y:r.ty-30,txt:`COMBO x${hit.length}! +${b}`,life:1.4});}
    G.score+=sum; G.targets=G.targets.filter(t=>!hit.includes(t));
    if(navigator.vibrate) navigator.vibrate(25);
  }
}
gc.addEventListener("pointerdown",e=>{
  if(!G.run) return;
  const rc=gc.getBoundingClientRect(), tx=e.clientX-rc.left, ty=e.clientY-rc.top;
  const x0=W/2,y0=H-30, dist=Math.hypot(tx-x0,ty-y0);
  G.rockets.push({x0,y0,tx,ty,x:x0,y:y0,t:0,d:Math.max(.25,dist/1100)});
});

const INTRO_H=$("overlay").querySelector("h2").innerHTML, INTRO_P=$("overlay").querySelectorAll("p")[0].innerHTML;
function showIntro(){
  const o=$("overlay"); o.classList.remove("hide");
  o.querySelector("h2").innerHTML=INTRO_H; o.querySelectorAll("p")[0].innerHTML=INTRO_P;
  $("start-game").textContent="Los geht's!";
}
$("start-game").onclick=startGame;
