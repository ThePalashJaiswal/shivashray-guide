'use strict';
(async () => {
const $ = id => document.getElementById(id);
const R = await (await fetch('route.json')).json();
const q = new URLSearchParams(location.search);
const store = {get(k){try{return localStorage.getItem(k)}catch{return null}}, set(k,v){try{localStorage.setItem(k,v)}catch{}}};

/* ---- words ---- */
const T = {
 en:{title:'Come home to Shivashray',titleG:n=>`Welcome, ${n}`,sub:'We guide you turn by turn from House No. 230 to the gate.',go:'Start guiding me',toStart:'Not there yet? Drive to House No. 230',demo:'Preview the route',gate:"I'm at Shiva Properties",safe:'Driving? Turn the sound up and let a passenger hold the phone.',other:'हिंदी',
  photo:'Photo',map:'Map',help:'I’m lost',m:'m',km:'km',then:'then',now:'Now',
  gps:a=>`Live location on, accurate to ${a} m`,weak:a=>`GPS is weak here (${a} m). Go by the picture.`,wait:'Finding your location…',off:'Location is off. Tap the arrow after each turn.',browse:'Live guidance paused. Tap here to return to where you are.',sim:'Preview only. This is not your real location.',
  offRoute:d=>`You're off the route by about ${d} m. Turn around when it's safe.`,far:'from the route. Drive to House No. 230 first.',turnBack:'Turn back',backTo:'Follow the map back to the yellow line',
  arrive:'You have arrived',arriveG:n=>`You made it, ${n}`,dsub:'Welcome to Shivashray.',dmap:'Open the pin in Google Maps',again:'Back to start',
  shT:'Let’s get you back on track',shP:'Send your location to your host, or let Google Maps take over.',call:'Call the host',wa:'Send my location on WhatsApp',gm:'Open in Google Maps',x:'Keep following the guide',waMsg:'I need help reaching Shivashray.',waAt:'I am here:',soon:(d,s)=>`In ${d} metres, ${s}`,left:'min left',toGo:'to go',close:'End guidance',prev:'Previous step',next:'Next step',mute:'Turn voice off',unmute:'Turn voice on'},
 hi:{title:'शिवाश्रय में स्वागत है',titleG:n=>`स्वागत है, ${n}`,sub:'मकान नं. 230 से गेट तक, हर मोड़ पर हम रास्ता बताएँगे।',go:'रास्ता दिखाएँ',toStart:'अभी दूर हैं? पहले मकान नं. 230 पहुँचें',demo:'रास्ता पहले देखें',gate:'मैं शिवा प्रॉपर्टीज़ पर हूँ',safe:'गाड़ी चला रहे हैं? आवाज़ बढ़ा लें और फ़ोन साथी को दें।',other:'English',
  photo:'तस्वीर',map:'नक्शा',help:'मैं भटक गया',m:'मी',km:'किमी',then:'फिर',now:'अभी',
  gps:a=>`लाइव लोकेशन चालू, ${a} मी तक सटीक`,weak:a=>`यहाँ GPS कमज़ोर है (${a} मी)। तस्वीर देखकर चलें।`,wait:'आपकी लोकेशन ढूँढ रहे हैं…',off:'लोकेशन बंद है। हर मोड़ के बाद तीर दबाएँ।',browse:'लाइव गाइड रुका है। अपनी जगह पर लौटने के लिए यहाँ दबाएँ।',sim:'यह सिर्फ़ झलक है, आपकी असली लोकेशन नहीं।',
  offRoute:d=>`आप रास्ते से लगभग ${d} मीटर दूर हैं। सुरक्षित जगह देखकर वापस मुड़ें।`,far:'दूर हैं आप। पहले मकान नं. 230 पहुँचें।',turnBack:'वापस मुड़ें',backTo:'नक्शा देखकर पीली रेखा पर लौटें',
  arrive:'आप पहुँच गए',arriveG:n=>`आप पहुँच गए, ${n}`,dsub:'शिवाश्रय में आपका स्वागत है।',dmap:'Google Maps में पिन खोलें',again:'शुरुआत पर लौटें',
  shT:'चलिए, सही रास्ते पर लौटें',shP:'मेज़बान को अपनी लोकेशन भेजें, या Google Maps से आगे बढ़ें।',call:'मेज़बान को कॉल करें',wa:'WhatsApp पर मेरी लोकेशन भेजें',gm:'Google Maps में खोलें',x:'गाइड के साथ चलते रहें',waMsg:'मुझे शिवाश्रय पहुँचने में मदद चाहिए।',waAt:'मैं यहाँ हूँ:',soon:(d,s)=>`${d} मीटर बाद, ${s}`,left:'मिनट बाकी',toGo:'बाकी',close:'गाइड बंद करें',prev:'पिछला चरण',next:'अगला चरण',mute:'आवाज़ बंद करें',unmute:'आवाज़ चालू करें'}
};
let lang = q.get('lang') || store.get('sv-lang') || 'en'; if (!T[lang]) lang = 'en';
const guest = (q.get('guest') || '').trim().slice(0,40);
const t = k => T[lang][k];

/* ---- geometry: metres on a flat plane around the house ---- */
const O = R.destination, KX = 111320*Math.cos(O[0]*Math.PI/180), KY = 110770;
const xy = ([la,ln]) => [(ln-O[1])*KX, (la-O[0])*KY];
const ll = ([x,y]) => [O[0]+y/KY, O[1]+x/KX];
const hyp = (a,b) => Math.hypot(a[0]-b[0], a[1]-b[1]);
const P = R.path.map(xy), CUM = [0];
P.slice(1).forEach((p,i) => CUM.push(CUM[i]+hyp(P[i],p)));
const TOTAL = CUM[CUM.length-1], S = R.steps, GATE = 7;
const at = d => { d = Math.max(0,Math.min(TOTAL,d)); let i=1; while(i<P.length-1 && CUM[i]<d) i++;
  const f=(d-CUM[i-1])/(CUM[i]-CUM[i-1]), a=P[i-1], b=P[i];
  return {p:[a[0]+(b[0]-a[0])*f, a[1]+(b[1]-a[1])*f], h:Math.atan2(b[0]-a[0], b[1]-a[1])}; };
// nearest point on a polyline, optionally limited to a window of distance along it
function snap(pt, line, cum, lo=-1e9, hi=1e9) {
  let best = {off:Infinity, d:0};
  for (let i=1;i<line.length;i++) { const a=line[i-1], b=line[i], L=cum[i]-cum[i-1];
    let f=((pt[0]-a[0])*(b[0]-a[0])+(pt[1]-a[1])*(b[1]-a[1]))/(L*L);
    f=Math.max(0,Math.min(1,f)); f=Math.max((lo-cum[i-1])/L,Math.min((hi-cum[i-1])/L,f)); if(f<0||f>1) continue;
    const off=hyp(pt,[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]); if(off<best.off) best={off,d:cum[i-1]+L*f}; }
  return best;
}
const ALT = R.alternate.path.map(xy), ACUM=[0]; ALT.slice(1).forEach((p,i)=>ACUM.push(ACUM[i]+hyp(ALT[i],p)));

/* ---- state ---- */
let mode=null, step=0, along=0, live=false, browse=false, pos=null, acc=0, strikes=0, wrong=null, view='photo', voice=true, watch=null, sim=null, lock=null, said={}, gpsErr=false;

const stepAt = d => { let i=S.findIndex(s=>d<s.to); return i<0?S.length-1:i; };
const nextTurn = i => { while(i<S.length-1 && S[i].turn==='straight' && i!==GATE-1) i++; return i; };
const round = d => d<20 ? Math.max(5,Math.round(d/5)*5) : Math.round(d/10)*10;
const fmt = d => d>=995 ? (d/1000).toFixed(1)+' '+t('km') : round(d)+' '+t('m');

/* ---- voice ---- */
function say(text, key) {
  if (!voice || (key && said[key])) return; if (key) said[key]=1;
  if (!('speechSynthesis' in window)) return;
  const u=new SpeechSynthesisUtterance(text), tag=lang==='hi'?'hi-IN':'en-IN'; u.lang=tag; u.rate=.95;
  const vs=speechSynthesis.getVoices(); u.voice=vs.find(v=>v.lang.replace('_','-')===tag)||vs.find(v=>v.lang.startsWith(lang))||null;
  speechSynthesis.cancel(); speechSynthesis.speak(u);
}
function announce() {
  const s=S[step], n=nextTurn(step), left=S[n].to-along;
  if (!live) { say(s[lang]+'. '+s.look[lang], 'm'+step+lang); return; }
  if (s.turn==='straight' && step!==GATE-1) say(s[lang]+'. '+s.look[lang], 'a'+step);
  else if (left>45) say(t('soon')(round(left), s[lang])+'. '+s.look[lang], 'a'+step);
  if (left<=30 && s.turn!=='arrive' && (s.turn!=='straight'||step===GATE-1)) { if(!said['n'+step] && navigator.vibrate) try{navigator.vibrate([120,60,120])}catch{} say(s[lang], 'n'+step); }
  if (s.turn==='arrive') say(s[lang], 'a'+step);
}

/* ---- drawing ---- */
const ICON={straight:'M50 90V16M26 40L50 14L74 40',right:'M28 90V54Q28 36 46 36H82M60 14L84 36L60 58',left:'M72 90V54Q72 36 54 36H18M40 14L16 36L40 58',arrive:'M50 92C50 72 22 60 22 38a28 28 0 0 1 56 0C78 60 50 72 50 92zM50 38v.1'};
const NS='http://www.w3.org/2000/svg';
function el(n,a,parent,text){const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);if(text!=null)e.textContent=text;if(parent)parent.append(e);return e;}

function drawPhoto(s) {
  const box=$('photo'); box.textContent='';
  if (!s.photo) return;
  const [w,h]=s.size, v=el('svg',{viewBox:`0 0 ${w} ${h}`,preserveAspectRatio:'xMidYMid slice',role:'img','aria-label':s[lang]});
  const bg=el('image',{href:s.photo,width:w,height:h},v);
  // on a very short screen show the whole picture rather than crop out the landmark
  if (box.clientWidth/box.clientHeight > w/h*1.35) v.setAttribute('preserveAspectRatio','xMidYMid meet');
  if (s.ring){ const [x,y,rx,ry]=s.ring; el('ellipse',{cx:x,cy:y,rx,ry,fill:'none',stroke:'#fff',"stroke-width":13},v); el('ellipse',{cx:x,cy:y,rx,ry,fill:'none',stroke:'#e0331b',"stroke-width":7},v); }
  if (s.arrow){
    const g=el('g',{fill:'none','stroke-linecap':'round','stroke-linejoin':'round'},v), p=el('path',{d:s.arrow},g), L=p.getTotalLength();
    box.append(v); const A=p.getPointAtLength(L-12), B=p.getPointAtLength(L), k=Math.atan2(B.y-A.y,B.x-A.x), H=58, c=n=>`${B.x-H*Math.cos(k+n)} ${B.y-H*Math.sin(k+n)}`;
    const d=s.arrow+` M${c(.72)} L${B.x} ${B.y} L${c(-.72)}`; p.remove();
    el('path',{d,stroke:'#0b4a3a','stroke-width':44},g); el('path',{d,stroke:'#ffb81c','stroke-width':27},g);
  }
  box.append(v);
}

// Map: whole route north-up, or one turn drawn with the way you are facing at the top
function drawMap(local) {
  const m=$('map'); m.textContent=''; const W=m.clientWidth||390, H=m.clientHeight||300; m.setAttribute('viewBox',`0 0 ${W} ${H}`);
  const s=S[step], gate=step===GATE-1, mid=s.turn==='arrive'?(s.from+s.to)/2:s.turn!=='straight'||gate?s.to:Math.min(s.to,(live&&!browse?along:s.from)+35); let f, k;
  if (local) { const h=at(mid-5).h, a=at(mid), c=Math.cos(h), n=Math.sin(h); k=Math.min(W,H)/150;
    f=p=>{const x=p[0]-a.p[0],y=p[1]-a.p[1];return [W/2+(x*c-y*n)*k, H*.52-(x*n+y*c)*k];}; }
  else { const xs=P.map(p=>p[0]), ys=P.map(p=>p[1]), x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
    k=Math.min((W-70)/(x1-x0),(H-130)/(y1-y0)); f=p=>[W/2+(p[0]-(x0+x1)/2)*k, H/2+20-(p[1]-(y0+y1)/2)*k]; }
  const D=l=>'M'+l.map(p=>f(p).map(v=>v.toFixed(1)).join(' ')).join('L');
  const rw=local?34:12, line=(l,c,w,o={})=>el('path',{class:'ln',d:D(l),stroke:c,'stroke-width':w,...o},m);
  const roads=[P,...R.sideRoads.map(r=>r.map(xy)),ALT];
  roads.forEach(l=>line(l,'var(--edge)',rw+5)); roads.forEach(l=>line(l,'var(--road)',rw));
  const cut=(a,b)=>[at(a).p,...P.filter((_,i)=>CUM[i]>a&&CUM[i]<b),at(b).p];
  if (local) {
    const a=Math.max(0,mid-65), b=Math.min(TOTAL,mid+42), seg=s.turn==='arrive'?cut(s.from,TOTAL):cut(a,b), z=seg.map(f), B=z[z.length-1], A=z[z.length-2], g=Math.atan2(B[1]-A[1],B[0]-A[0]);
    const hd=n=>`${B[0]-26*Math.cos(g+n)} ${B[1]-26*Math.sin(g+n)}`, d=D(seg)+(s.turn==='arrive'?'':`M${hd(.7)}L${B[0]} ${B[1]}L${hd(-.7)}`);
    el('path',{class:'ln',d,stroke:'#0b4a3a','stroke-width':22},m); el('path',{class:'ln',d,stroke:'#ffb81c','stroke-width':13},m);
  } else { line(P,'#0b4a3a',9); line(P,'#ffb81c',5); if(along>3) line(cut(0,Math.max(4,along)),'#2f8f70',5);
    const c=f(at(s.to).p); el('circle',{cx:c[0],cy:c[1],r:11,fill:'none',stroke:'#e0331b','stroke-width':4},m); }
  R.places.forEach(pl=>{ const [x,y]=f(xy(pl.pos)); if(x<-20||y<30||x>W+20||y>H) return;
    if(pl.home){ el('path',{d:`M${x-17} ${y+1}L${x} ${y-15}L${x+17} ${y+1}Z`,fill:'#c8452b'},m); el('rect',{x:x-12,y:y,width:24,height:15,fill:'#fff6e3',stroke:'#0b4a3a','stroke-width':1.5},m); el('rect',{x:x-4,y:y+4,width:8,height:11,fill:'#ffb81c'},m); }
    else el('rect',{x:x-7,y:y-7,width:14,height:14,rx:3,fill:'#e0331b',stroke:'#fff','stroke-width':2},m);
    if(!local && pl.minor) return;
    const tx=el('text',{x:x+(pl.home?22:14),y:y+(pl.home?12:5),class:'pl'},m,pl[lang]), w=tx.getBBox().width;
    if(!local){ tx.setAttribute('x',Math.max(8,Math.min(W-8-w,x-w/2))); tx.setAttribute('y',pl.home?y+34:y-14); }
    else if(x+22+w>W-6) tx.setAttribute('x',x-w-(pl.home?22:14)); });
  const here=pos||(browse?null:at(along).p); if(here&&(live||!local)){ const [x,y]=f(here); el('circle',{cx:x,cy:y,r:18,fill:'#1668e3',opacity:.22},m); el('circle',{cx:x,cy:y,r:9,fill:'#1668e3',stroke:'#fff','stroke-width':3},m); }
}

let lastKey='';
function render() {
  const s=S[step], n=nextTurn(step), left=Math.max(0,(live&&!browse?S[n].to-along:S[step].to-S[step].from));
  $('turnIcon').replaceChildren(); el('path',{d:ICON[s.turn]},$('turnIcon'));
  $('dist').textContent=(live&&!browse&&left<18&&s.turn!=='straight')?t('now'):fmt(left);
  $('instr').textContent=s[lang]; $('look').textContent=s.look[lang];
  const d=live&&!browse?along:s.from, b=$('bar'); b.replaceChildren(); const i=document.createElement('i'); i.style.width=Math.max(1.5,d/TOTAL*100)+'%'; b.append(i);
  S.slice(0,-1).forEach(z=>{const e=document.createElement('b'); e.style.left=z.to/TOTAL*100+'%'; b.append(e);});
  const st=$('status'), rest=`${fmt(TOTAL-d)} ${t('toGo')}. `;
  st.textContent=wrong&&wrong.far?'':rest+(sim?t('sim'):browse&&live?t('browse'):gpsErr||mode==='manual'?t('off'):!live?t('wait'):acc>45?t('weak')(Math.round(acc)):t('gps')(Math.round(acc)));
  const al=$('alert'); al.hidden=!wrong||!(wrong.ok||wrong.far||browse); if(wrong){ al.textContent=wrong.far?t('toStart'):wrong.text; al.className=wrong.ok?'ok':wrong.far?'far':''; if(wrong.far) al.href=gm(R.start.pos); else al.removeAttribute('href'); }
  const lostNow=wrong&&!wrong.ok&&!browse;
  if(lostNow){ $('turnIcon').replaceChildren(); el('path',{d:wrong.far?ICON.arrive:'M30 88V42a20 20 0 0 1 40 0v34M52 60L70 80L88 60'},$('turnIcon')); $('dist').textContent=wrong.head; $('instr').textContent=wrong.text; $('look').textContent=wrong.far?'':t('backTo'); }
  document.querySelector('.tabs').hidden=!!lostNow;
  const showMap=view==='map'||!s.photo||lostNow, stage=$('stage'), sw=stage.clientWidth, sh=stage.clientHeight;
  let ph=showMap?0:Math.min(sh, sw*s.size[1]/s.size[0]); if(!showMap && sh-ph<130) ph=sh;
  $('photo').style.height=ph+'px'; $('map').style.top=ph+'px'; $('map').style.height=(sh-ph)+'px'; $('photo').hidden=!ph; $('map').hidden=ph===sh;
  $('tPhoto').textContent=s.photo?t('photo'):(lang==='hi'?'मोड़':'Turn'); $('tMap').textContent=t('map'); $('tPhoto').setAttribute('aria-pressed',view==='photo'); $('tMap').setAttribute('aria-pressed',view==='map');
  $('credit').textContent='Imagery © Google'; $('credit').hidden=!ph; $('credit').style.top=ph-23+'px';
  const key=[step,lang,sw,ph].join(); if(ph&&key!==lastKey) drawPhoto(s); lastKey=key; if(ph<sh) drawMap(view==='photo'&&!lostNow);
  $('prev').disabled=step===0; $('prev').style.opacity=step?1:.35;
}

/* ---- location ---- */
function onPos(pt, a, simulated) {
  pos=pt; acc=a; gpsErr=false;
  let s = live ? snap(pt,P,CUM,along-80,along+300) : snap(pt,P,CUM);
  if (live && s.off>40) { const g=snap(pt,P,CUM); if(g.off<20) s=g; }
  const limit=Math.max(40,a+20), alt=snap(pt,ALT,ACUM);
  if (s.off>limit) {
    if (alt.off<20 && alt.d>40) { live=true; strikes=0; wrong={ok:true,text:R.alternate.msg[lang]}; say(wrong.text,'alt'); if(!browse){step=3; along=S[3].from;} }
    else if (++strikes>=2 || !live) { live = live && s.off<1000;
      wrong=s.off>=1000?{far:true,head:(s.off/1000).toFixed(1)+' '+t('km'),text:t('far')}:{head:t('turnBack'),text:t('offRoute')(round(s.off))}; if(s.off<1000) say(wrong.text,'off'+Math.floor(strikes/8)); }
    render(); return;
  }
  strikes=0; wrong=null; for(const k in said) if(k.startsWith('off')) delete said[k];
  if (a>100) { render(); return; }
  live=true; along=s.d;
  if (TOTAL-along<22 || (along>1330 && hyp(pt,[0,0])<20)) { arrive(); return; }
  if (!browse) { const n=stepAt(along); if(n!==step && (n>step || along<S[step].from-15)) step=n; }
  render(); if(!browse) announce();
}
function startWatch() {
  if (!navigator.geolocation) { gpsErr=true; render(); return; }
  watch=navigator.geolocation.watchPosition(p=>{ if(!sim&&!$('nav').hidden) onPos(xy([p.coords.latitude,p.coords.longitude]),p.coords.accuracy); },
    e=>{ if(e.code!==3||!live){gpsErr=e.code!==3; render(); if(gpsErr) announce();} }, {enableHighAccuracy:true,maximumAge:1000,timeout:20000});
}
async function awake(){ try{ lock=await navigator.wakeLock.request('screen'); }catch{} }
document.addEventListener('visibilitychange',()=>{ if(!document.hidden && !$('nav').hidden) awake(); });

function show(id){ ['home','nav','done'].forEach(x=>$(x).hidden=x!==id); }
function reset(){ clearInterval(sim); sim=null; if(watch!=null) navigator.geolocation.clearWatch(watch); watch=null; try{lock&&lock.release()}catch{} lock=null; if('speechSynthesis' in window) speechSynthesis.cancel(); live=browse=gpsErr=false; pos=wrong=null; strikes=0; said={}; lastKey=''; view='photo'; }
function begin(m, i=0) { reset(); mode=m; step=i; along=S[i].from; show('nav'); awake(); 
  if (m==='live') startWatch(); 
  if (m==='sim') { let d=0; const tick=()=>{ if(browse) return; d+=5; onPos(at(d).p,6,true); }; sim=setInterval(tick,400); tick(); }
  render(); if(m==='manual') announce(); }
function arrive(){ reset(); show('done'); words(); const u=t('arrive')+'. '+t('dsub'); say(u); }
function move(k){ if(step+k<0) return; if(step+k>=S.length){arrive();return;} step+=k; browse=live; if(!live) along=S[step].from; delete said['m'+step+lang]; render(); if(!live) announce(); }

/* ---- text and buttons ---- */
const gm=(p,extra='')=>`https://www.google.com/maps/dir/?api=1&destination=${p[0]},${p[1]}&travelmode=driving${extra}`;
const MIC=['M4 9v6h4l5 4V5L8 9zM17 9a4 4 0 0 1 0 6M19.5 6.5a8 8 0 0 1 0 11','M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6'];
function words() {
  document.documentElement.lang=lang; store.set('sv-lang',lang);
  const set=(i,k)=>$(i).textContent=t(k);
  $('langBtn').textContent=t('other'); $('stoneName').textContent=R.name[lang]; $('stoneKm').textContent=(TOTAL/1000).toFixed(1)+' '+t('km');
  $('hTitle').textContent=guest?t('titleG')(guest):t('title'); set('hSub','sub'); set('go','go'); set('toStart','toStart'); set('demo','demo'); set('fromGate','gate'); set('safe','safe');
  $('dTitle').textContent=guest?t('arriveG')(guest):t('arrive'); $('dSub').textContent=R.host.arrivalNote[lang]||t('dsub'); set('dMap','dmap'); set('again','again');
  set('help','help'); set('shT','shT'); set('shP','shP'); set('shCall','call'); set('shWa','wa'); set('shMap','gm'); set('shX','x');
  $('close').ariaLabel=t('close'); $('prev').ariaLabel=t('prev'); $('next').ariaLabel=t('next'); paintMute();
  $('toStart').href=gm(R.start.pos); $('dMap').href=`https://www.google.com/maps/search/?api=1&query=${O.join(',')}`;
  fit();
}
function paintMute(){ $('mute').ariaLabel=t(voice?'mute':'unmute'); $('mute').innerHTML=`<svg viewBox="0 0 24 24"><path d="${MIC[voice?0:1]}"/></svg>`; }
const fit=()=>$('home').style.setProperty('--ph',document.querySelector('#home .panel').offsetHeight+'px');
$('langBtn').onclick=()=>{lang=lang==='en'?'hi':'en';words();};
$('go').onclick=()=>begin('live'); $('demo').onclick=()=>begin('sim'); $('fromGate').onclick=()=>begin('live',GATE);
$('next').onclick=()=>move(1); $('prev').onclick=()=>move(-1); $('close').onclick=()=>{reset();show('home');fit();}; $('again').onclick=$('close').onclick;
$('status').onclick=()=>{ if(browse){browse=false; step=stepAt(along); render();} };
$('tPhoto').onclick=()=>{view='photo';render();}; $('tMap').onclick=()=>{view='map';render();};
$('mute').onclick=()=>{voice=!voice; if(!voice&&'speechSynthesis' in window) speechSynthesis.cancel(); paintMute();};
$('help').onclick=()=>{ const real=pos&&!sim, here=real?ll(pos).map(v=>v.toFixed(6)):null, ph=R.host.phone.replace(/\D/g,'');
  $('shCall').hidden=!ph; $('shCall').href='tel:+'+ph; $('shWa').className='btn '+(ph?'line':'main');
  $('shWa').href=`https://wa.me/${ph}?text=`+encodeURIComponent(t('waMsg')+(here?` ${t('waAt')} https://www.google.com/maps?q=${here.join(',')}`:''));
  $('shMap').href=gm(O); $('sheet').showModal(); };
$('shX').onclick=()=>$('sheet').close(); $('sheet').onclick=e=>{if(e.target===$('sheet'))$('sheet').close();};
addEventListener('resize',()=>{fit(); if(!$('nav').hidden) render();});
addEventListener('keydown',e=>{ if($('nav').hidden) return; if(e.key==='ArrowRight')move(1); if(e.key==='ArrowLeft')move(-1); });

/* ---- day and night by the clock, 6 pm to 6 am ---- */
const dusk=()=>{ const h=new Date().getHours(), n=q.get('night'); document.documentElement.classList.toggle('dark', n?n==='1':h>=18||h<6); }; dusk(); setInterval(dusk,60000);
$('diyas').innerHTML=[40,84,132,268,316,360].map((x,i)=>{const y=372+(i%2)*10;return `<path fill="#a8482c" d="M${x-14} ${y}h28q-3 13-14 13t-14-13z"/><path class="flame" style="animation-delay:${-i*.3}s" fill="#ffb81c" d="M${x} ${y-20}q9 12 0 19q-9-7 0-19z"/>`;}).join('');
words(); document.fonts.ready.then(fit);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
