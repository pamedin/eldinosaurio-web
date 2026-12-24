{
const $=i=>document.getElementById(i), cuerpo=document.body, audio=$('audio');
const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
const busca=id=>id===OCULTA.id?OCULTA:CANCIONES.find(c=>c.id===id);
const guardado=(()=>{try{return JSON.parse(localStorage.getItem('eldinosaurio'))||{};}catch{return {};}})();
const S={donde:'entrada',id:null,sonando:null,hechas:new Set(guardado.hechas||[]),nombre:guardado.nombre||'',golpes:0,cinta:!!guardado.cinta};
const guarda=()=>{try{localStorage.setItem('eldinosaurio',JSON.stringify({hechas:[...S.hechas],nombre:S.nombre,cinta:S.cinta}));}catch{}};
let P=null, pulso={}, yaw=innerHeight>innerWidth?.5:0, pitch=-.02, vy=0, luz=0, luzA=0, zoom=0, abre=1, meta=null;
let raton={x:0,y:.05}, foco={x:0,y:.05}, beat=[0,0], tactil=matchMedia('(pointer:coarse)').matches;

/* ---------- la habitación ---------- */
const COSAS=[...CANCIONES,OCULTA,...LUGARES].map((c,i)=>{
  const a=c.x/512-1,b=1-c.y/512;
  const p=c.suelo||{N:[a,b,-1],E:[1,b,a],S:[-a,b,1],W:[-1,b,-a]}[c.pared];
  const e=document.createElement('button');
  e.className='cosa';e.style.setProperty('--d',-(i*1.37%5.5)+'s');
  e.innerHTML='<span class="ojos"><i></i><i></i></span><b><small></small><span></span></b>';
  e.querySelector('small').textContent=c.objeto;e.querySelector('b span').textContent=c.titulo;
  e.setAttribute('aria-label',c.objeto+': '+c.titulo);
  if(c.suelo){e.classList.add('casete');e.insertAdjacentHTML('afterbegin','<span class="cas"><u></u><u></u></span>');e.hidden=!S.cinta;}
  $('cosas').append(e);
  const o={c,p,e,yaw:Math.atan2(p[0],-p[2]),pitch:Math.atan2(p[1],Math.hypot(p[0],p[2]))};
  e.addEventListener('focus',()=>{if(e.matches(':focus-visible'))meta={yaw:o.yaw,pitch:o.pitch*.7,centra:true};});
  e.addEventListener('click',ev=>{if(arrastrado){ev.preventDefault();return;}abreCosa(c.id);});
  return o;
});
const campo=()=>innerHeight>innerWidth?1.45:1.4;
function coloca(fov){
  const k=Math.tan(fov/2),as=innerWidth/innerHeight,cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
  let mejor=null,dm=.34;
  for(const o of COSAS){
    if(o.e.hidden)continue;
    const [x,y,z]=o.p,x1=x*cy+z*sy,z1=-x*sy+z*cy,y2=y*cp+z1*sp,z2=-y*sp+z1*cp;
    if(z2>-.15){o.e.style.visibility=o.e===document.activeElement?'visible':'hidden';o.v=false;continue;}
    const nx=x1/-z2/k/as,ny=y2/-z2/k,px=(nx*.5+.5)*innerWidth,py=(.5-ny*.5)*innerHeight;
    const t=Math.max(48,Math.min(o.c.r/512/-z2/k*innerHeight,innerHeight*.75));
    o.e.style.visibility='visible';o.e.style.width=o.e.style.height=t+'px';
    o.e.style.transform=`translate(${px-t/2}px,${py-t/2}px)`;
    const d=Math.hypot((nx-foco.x)*as,ny-foco.y)*k;o.v=true;
    if(d<dm&&d<Math.max(.13,o.c.r/512*.8)){dm=d;mejor=o;}
  }
  for(const o of COSAS){o.e.classList.toggle('vista',o===mejor);o.e.classList.toggle('hecha',S.hechas.has(o.c.id));}
}

/* arrastrar, linterna, bordes, teclado */
let bajo=null, arrastrado=false;
const zona=$('cuarto');
const apunta=e=>{raton={x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2};};
addEventListener('pointermove',e=>{
  if(e.pointerType==='mouse'){tactil=false;apunta(e);}
  if(bajo&&S.donde==='cuarto'){
    const dx=e.clientX-bajo.x,dy=e.clientY-bajo.y;
    if(Math.hypot(e.clientX-bajo.x0,e.clientY-bajo.y0)>8)arrastrado=true;
    const f=campo()/innerHeight*1.15;yaw-=dx*f;pitch=Math.max(-.72,Math.min(.55,pitch+dy*f));vy=-dx*f;bajo.x=e.clientX;bajo.y=e.clientY;
  } else if(e.pointerType!=='mouse'&&S.donde!=='cuarto')apunta(e);
});
zona.addEventListener('pointerdown',e=>{bajo={x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY};arrastrado=false;vy=0;meta=null;if(e.pointerType!=='mouse'){tactil=true;raton={x:0,y:.05};}$('pista').classList.add('no');});
addEventListener('pointerdown',e=>{tactil=e.pointerType!=='mouse';if(tactil&&S.donde!=='cancion')raton={x:0,y:.05};},true);
document.documentElement.addEventListener('mouseleave',()=>{raton={x:raton.x*.6,y:raton.y};});
for(const n of ['pointerup','pointercancel'])addEventListener(n,()=>{bajo=null;setTimeout(()=>arrastrado=false,30);});
addEventListener('keydown',e=>{
  if($('lista').open||$('video').open)return;
  if(e.key==='Escape'&&S.donde!=='cuarto'&&S.donde!=='entrada')atras();
  if(S.donde!=='cuarto')return;
  const g={ArrowLeft:[-.35,0],ArrowRight:[.35,0],ArrowUp:[0,.22],ArrowDown:[0,-.22]}[e.key];
  if(g){e.preventDefault();meta={yaw:(meta?.yaw??yaw)+g[0],pitch:Math.max(-.72,Math.min(.55,(meta?.pitch??pitch)+g[1]))};}
});

/* ---------- sonido de la casa: un zumbido, el reloj, los nudillos ---------- */
let ac=null,fondo=null;
function casa(){
  if(ac)return;
  try{
    ac=new (window.AudioContext||window.webkitAudioContext)();fondo=ac.createGain();fondo.gain.value=0;fondo.connect(ac.destination);
    const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=190;f.connect(fondo);
    for(const [hz,v] of [[55,.5],[55.4,.5],[82.6,.22]]){const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=hz;g.gain.value=v;o.connect(g).connect(f);o.start();}
    const n=ac.sampleRate,b=ac.createBuffer(1,n,n),d=b.getChannelData(0);
    for(let k=0;k<2;k++){const s=k*n/2;for(let i=0;i<500;i++)d[s+i]=(Math.random()*2-1)*Math.exp(-i/(k?55:80))*(k?.5:.75);}
    const r=ac.createBufferSource(),rf=ac.createBiquadFilter(),rg=ac.createGain();r.buffer=b;r.loop=true;r.playbackRate.value=.5;rf.type='bandpass';rf.frequency.value=1500;rg.gain.value=.8;r.connect(rf).connect(rg).connect(fondo);r.start();
    ambiente();
  }catch{ac=null;}
}
function ambiente(){if(ac)fondo.gain.setTargetAtTime(document.hidden||!audio.paused?0:.11,ac.currentTime,.8);}
function golpe(){
  if(!ac)return;const t=ac.currentTime;
  for(const s of [0,.19]){const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(170,t+s);o.frequency.exponentialRampToValueAtTime(62,t+s+.09);g.gain.setValueAtTime(.55,t+s);g.gain.exponentialRampToValueAtTime(.001,t+s+.17);o.connect(g).connect(ac.destination);o.start(t+s);o.stop(t+s+.2);}
}

/* ---------- canciones ---------- */
const reloj=s=>{s=Math.max(0,s|0);return (s/60|0)+':'+String(s%60).padStart(2,'0');};
const pista=()=>{const c=S.sonando&&CINTAS.find(c=>c[0]===S.sonando);return c?{titulo:c[1]}:S.sonando&&busca(S.sonando);};
function suena(clave){
  if(S.sonando!==clave){S.sonando=clave;audio.src='audio/'+(busca(clave)?.audio||clave)+'.mp3?v=2';}
  audio.play().catch(e=>{if(e.name!=='AbortError'&&S.donde==='cancion')$('c-play').textContent='Escuchar';});
}
function calla(){audio.pause();}
function mandos(){
  const t=pista(),va=!audio.paused;
  $('c-play').textContent=va?'Pausa':'Escuchar';
  $('b-suena').hidden=!t;if(t)$('b-suena').textContent=(va?'Pausar ':'Seguir con ')+t.titulo;
  document.querySelectorAll('.cinta').forEach(e=>e.classList.toggle('suena',va&&e.dataset.k===S.sonando));
  $('senal').textContent=va&&t?'Entra señal: '+t.titulo:'Sin señal';
  ambiente();
}
for(const n of ['play','pause','ended'])audio.addEventListener(n,mandos);
audio.addEventListener('error',()=>{if(audio.getAttribute('src'))aviso('Esta cinta no se deja leer. Prueba otra vez.');});
let moviendo=false,letraMia=0,versos=[],activo=-2;
/* letra sincronizada: el verso que se canta se enciende y se queda en el centro */
function ponLetra(id){
  const l=$('letra');versos=[];activo=-2;letraMia=0;l.replaceChildren();
  for(const v of LETRAS[id]||[]){
    if(!v){versos.at(-1)?.e.classList.add('fin');continue;}
    const e=document.createElement('button');e.className='verso';e.textContent=v[1];
    e.onclick=()=>{letraMia=0;if(S.sonando!==id)suena(id);audio.currentTime=Math.max(0,v[0]-.15);if(audio.paused)suena(id);};
    l.append(e);versos.push({t:v[0],e,d:Math.max(5,v[1].length*.22)+4});
  }
  l.scrollTop=0;
}
function sigueLetra(){
  if(!versos.length||$('letra').hidden)return;
  const t=S.sonando===S.id?audio.currentTime+.25:0;let n=-1;
  while(n+1<versos.length&&versos[n+1].t<=t)n++;
  const callado=n<0||t>versos[n].t+versos[n].d;
  if(n>=0)versos[n].e.classList.toggle('calla',callado);
  if(n===activo)return;
  activo=n;versos.forEach((v,i)=>{v.e.classList.toggle('ya',i<n);v.e.classList.toggle('canta',i===n);if(i!==n)v.e.classList.remove('calla');});
  if(Date.now()-letraMia>4000){
    const l=$('letra'),e=versos[Math.max(0,n)].e;
    l.scrollTo({top:n<0?0:e.offsetTop-l.clientHeight*.42+e.offsetHeight/2,behavior:quieto?'auto':'smooth'});
  }
}
audio.addEventListener('timeupdate',()=>{
  const d=audio.duration||0,v=d?audio.currentTime/d:0;
  if(!moviendo){$('c-barra').value=v*1000;$('c-barra').style.setProperty('--v',v*100+'%');}
  $('c-tiempo').textContent=reloj(audio.currentTime);
});
$('c-barra').addEventListener('input',e=>{moviendo=true;e.target.style.setProperty('--v',e.target.value/10+'%');$('c-tiempo').textContent=reloj(e.target.value/1000*(audio.duration||0));});
$('c-barra').addEventListener('change',e=>{if(audio.duration)audio.currentTime=e.target.value/1000*audio.duration;moviendo=false;});
for(const n of ['wheel','touchmove'])$('letra').addEventListener(n,()=>letraMia=Date.now(),{passive:true});
$('c-play').onclick=()=>audio.paused?suena(S.id):calla();
const verLetra=si=>{$('letra').hidden=!si;$('cancion').classList.toggle('sin-letra',!si);$('c-letra').textContent=si?'Ocultar letra':'Ver letra';$('c-letra').setAttribute('aria-expanded',si);activo=-2;};
$('c-letra').onclick=()=>verLetra(S.letra=$('letra').hidden);
/* videoclip dentro de la página: solo funciona fuera de claude.ai, que bloquea los reproductores de otras webs */
const incrusta=!/claude/i.test(location.hostname)&&!window.claude;
const cierraVideo=()=>{$('v-marco').replaceChildren();if($('video').open)$('video').close();};
$('c-video').onclick=e=>{
  calla();if(!incrusta)return;
  e.preventDefault();const c=busca(S.id),f=document.createElement('iframe');
  f.src='https://www.youtube-nocookie.com/embed/'+c.video+'?autoplay=1&rel=0';f.title='Videoclip de '+c.titulo;f.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';$('v-titulo').textContent=c.titulo;
  $('v-marco').replaceChildren(f);$('video').showModal();
};
$('v-cerrar').onclick=cierraVideo;$('video').addEventListener('close',cierraVideo);$('video').addEventListener('click',e=>{if(e.target===$('video'))cierraVideo();});
$('c-disco').onclick=calla;
$('b-suena').onclick=()=>audio.paused?audio.play().catch(()=>{}):calla();

function muestraCancion(id,clave){
  const c=busca(id);S.id=id;S.hechas.add(id);guarda();
  $('c-objeto').textContent=S.disco?'Invierlargo, tema '+(CANCIONES.indexOf(c)+1)+' de 12':c.objeto;$('c-titulo').textContent=c.titulo;$('c-verso').textContent=c.verso;$('c-autor').textContent=c.autor||'';
  $('c-mandos').hidden=!!c.sinAudio;
  $('c-video').hidden=!c.video;if(c.video)$('c-video').href='https://www.youtube.com/watch?v='+c.video;
  $('c-video').classList.toggle('rojo',!!c.sinAudio);
  $('c-disco').hidden=!c.sinAudio;$('c-disco').classList.toggle('rojo',!!c.sinAudio&&!c.video);
  const i=CANCIONES.indexOf(c);$('c-disco-nav').hidden=!S.disco;document.querySelector('#cancion .volver').textContent=S.disco?'Volver al disco':'Volver a la habitación';
  for(const [b,n,f] of [['c-ant',CANCIONES[i-1],'Anterior: '],['c-sig',CANCIONES[i+1],'Siguiente: ']]){$(b).hidden=!n;if(n){$(b).textContent=f+n.titulo;$(b).onclick=()=>ve('cancion',n.id);}}
  ponLetra(id);const hay=!!LETRAS[id];$('c-letra').hidden=!hay;verLetra(hay&&S.letra!==false);
  $('c-barra').value=0;$('c-barra').style.setProperty('--v','0%');$('c-tiempo').textContent='0:00';
  if(c.sinAudio)calla();else suena(id);
  mandos();
}

/* ---------- ir de un sitio a otro ---------- */
const espera=ms=>new Promise(r=>setTimeout(r,quieto?0:ms));
let yendo=false;
async function ve(a,id,clave){
  if(yendo)return;yendo=true;$('aviso').textContent='';
  if(a==='cancion'){const c=busca(id);if(!c.sinAudio){if(S.sonando===id&&audio.ended)audio.currentTime=0;suena(id);}else calla();}
  if(P&&a==='cancion')P.carga(busca(id).img).catch(()=>{});
  if(S.donde==='cuarto'&&a!=='cuarto'){const o=COSAS.find(o=>o.c.id===(id||a));if(o)meta={yaw:cerca(o.yaw),pitch:o.pitch,zoom:1};await espera(620);}
  $('velo').classList.add('si');await espera(520);
  if(a==='cancion'){try{texMundo=P&&await P.carga(busca(id).img);}catch{texMundo=null;}muestraCancion(id,clave);}
  if(a==='cuarto'){zoom=0;meta=null;pitch*=.4;}
  const antes=S.donde;S.donde=a;
  $('cuarto').inert=a!=='cuarto';$('cuarto').classList.toggle('fuera',a!=='cuarto');$('cancion').hidden=a!=='cancion';$('gira').hidden=a!=='gira';$('disco').hidden=a!=='disco';
  cuerpo.classList.toggle('en-cancion',a==='cancion');cuerpo.classList.toggle('en-gira',a==='gira'||a==='disco');
  if(!P)fondoFijo(a,id);
  try{history.replaceState(null,'','#'+(a==='cancion'?id:a==='cuarto'?'habitacion':a));}catch{}
  $('velo').classList.remove('si');yendo=false;
  if(a==='cancion')$('c-titulo').focus({preventScroll:true});
  if(a==='disco'){if(antes!=='cancion')$('disco').scrollTop=0;$('d-titulo').focus({preventScroll:true});}
  if(a==='gira'){$('gira').scrollTop=0;$('g-titulo').focus({preventScroll:true});S.hechas.add('gira');guarda();}
  if(a==='cuarto'&&antes!=='cuarto'&&CANCIONES.every(c=>S.hechas.has(c.id))&&!S.fin){S.fin=true;aviso('Has despertado las doce canciones. Él también se ha dormido.');}
}
const cerca=y=>y+Math.round((yaw-y)/(2*Math.PI))*2*Math.PI;
function abreCosa(id){
  $('pista').classList.add('no');
  if(id==='luz')return enciende();
  if(id==='puerta')return llama();
  if(id==='gira')return ve('gira');
  if(id==='disco')return ve('disco');
  S.disco=false;ve('cancion',id);
}
/* desde la página del disco suena entero, un tema detrás de otro */
function ponDisco(id){S.disco=true;ve('cancion',id);}
function atras(){const d=S.donde==='cancion'&&S.disco;S.disco=false;ve(d?'disco':'cuarto');}
audio.addEventListener('ended',()=>{if(S.disco&&S.donde==='cancion'){const n=CANCIONES[CANCIONES.findIndex(c=>c.id===S.id)+1];if(n)ve('cancion',n.id);else S.disco=false;}});
function enciende(){luz=luz?0:1;cuerpo.classList.toggle('luz',!!luz);$('b-luz').textContent=luz?'Apagar la luz':'Encender la luz';$('b-luz').setAttribute('aria-pressed',!!luz);}
$('b-luz').onclick=enciende;
function llama(){
  golpe();S.golpes++;const r=S.golpes%3;
  if(r===1)aviso('Cerrada. Dentro alguien prepara el segundo disco, con calma.');
  else if(r===2)aviso('Has oído algo. Llama otra vez.');
  else{
    S.cinta=true;guarda();const o=COSAS.find(o=>o.c===OCULTA);o.e.hidden=false;meta={yaw:cerca(o.yaw),pitch:-.68,centra:true};
    aviso('Han pasado una cinta por debajo de la puerta. Está en el suelo.',['Escucharla',()=>abreCosa(OCULTA.id)]);
  }
}
let tAviso=0;
function aviso(txt,accion){
  const a=$('aviso');a.textContent=txt;clearTimeout(tAviso);
  if(accion){const b=document.createElement('button');b.className='boton negro';b.textContent=accion[0];b.onclick=()=>{a.textContent='';accion[1]();};a.append(b);}
  tAviso=setTimeout(()=>a.textContent='',accion?14000:5200);
}
document.querySelectorAll('.volver').forEach(b=>b.onclick=atras);

/* lista completa, para quien no quiera buscar */
$('l-ul').replaceChildren(...[...CANCIONES,LUGARES[1],LUGARES[0]].map(c=>{
  const li=document.createElement('li'),b=document.createElement('button'),s=document.createElement('span'),e=document.createElement('em');
  s.textContent=c.titulo;e.textContent=c.objeto;b.append(s,e);li.append(b);
  b.onclick=()=>{$('lista').close();$('aviso').textContent='';abreCosa(c.id);};return li;
}));
$('b-lista').onclick=()=>$('lista').showModal();$('l-cerrar').onclick=()=>$('lista').close();

/* ---------- el disco ---------- */
$('d-todo').onclick=()=>ponDisco(CANCIONES[0].id);
$('d-temas').innerHTML=CANCIONES.map(c=>`<li><button data-id="${c.id}" style="background-image:url(img/${c.img}.jpg)"><span>${c.titulo}</span></button></li>`).join('');
$('d-temas').onclick=e=>{const b=e.target.closest('button');if(b)ponDisco(b.dataset.id);};
$('d-camino').innerHTML=CAMINO.map(([f,t,x])=>`<li><time>${f}</time><b>${t}</b><p>${x}</p></li>`).join('');
$('d-prensa').innerHTML=PRENSA.map(([m,f,t,u,k])=>`<a class="${k}" href="${u}" target="_blank" rel="noopener"><small>${m}, ${f}</small><strong>${t}</strong><span>${k==='tele'?'Ver el reportaje en IB3':'Leer la noticia'}</span></a>`).join('');

/* ---------- museo ---------- */
$('fechas').replaceChildren(...FECHAS.map(([d,s,n])=>{const li=document.createElement('li'),b=document.createElement('b'),p=document.createElement('span');b.textContent=d;p.textContent=s+'. '+n+'.';li.append(b,p);return li;}));
$('canales').innerHTML=RIDER.map(r=>`<div class="canal"><div></div><span>${r}</span></div>`).join('');
const vu=[...document.querySelectorAll('.canal div')];
$('cintas').innerHTML=CINTAS.map(([k,t,e])=>`<button class="cinta" data-k="${k}"><span class="eti"><b>${t}</b>${e}</span><span class="rod"><u></u><u></u></span><span class="base"></span></button>`).join('');
$('cintas').onclick=e=>{const b=e.target.closest('.cinta');if(!b)return;const k=b.dataset.k;if(S.sonando===k&&!audio.paused)calla();else suena(k);mandos();};
function emite(){
  $('e-nombre').textContent=S.nombre||'quien no vino';
  let n=0;for(const l of S.nombre)n=(n*31+l.codePointAt(0))%99999;$('e-num').textContent='N.º '+String(n).padStart(5,'0');
}
$('e-form').onsubmit=e=>{e.preventDefault();S.nombre=$('e-campo').value.trim();guarda();emite();};
$('e-campo').value=S.nombre;emite();

/* ---------- pintar ---------- */
let texCuarto=null,texMundo=null,ultimo=0;
function late(){
  const p=pulso[busca(S.sonando)?.audio||S.sonando];let b=0,a=0;
  if(p&&!audio.paused){const i=Math.min(p[0].length-1,Math.floor(audio.currentTime*10));b=parseInt(p[0][i],36)/35;a=parseInt(p[1][i],36)/35;}
  const f=quieto?.2:1;beat[0]+=(b*f-beat[0])*(b>beat[0]?.4:.12);beat[1]+=(a*f-beat[1])*(a>beat[1]?.4:.14);
}
function paso(ms){
  requestAnimationFrame(paso);
  if(document.hidden||ms-ultimo<15)return;
  const dt=Math.min(.05,(ms-ultimo)/1000);ultimo=ms;const T=quieto?4:(ms/1000)%3000;
  late();
  foco.x+=(raton.x-foco.x)*.16;foco.y+=(raton.y-foco.y)*.16;luzA+=(luz-luzA)*.08;
  if(S.donde==='disco')return;
  if(S.donde==='gira'){for(let i=0;i<16;i++)vu[i].style.setProperty('--n',(3+88*Math.min(1,(i<3||i===8?beat[0]:beat[1])*(.62+.38*Math.sin(ms/170+i*2.3))))+'%');return;}
  if(S.donde==='cancion')sigueLetra();
  if(!P)return;
  if(S.donde==='cancion'){
    if(texMundo)P.pinta(P.mundo,{asp:innerWidth/innerHeight,T,ia:texMundo.a,abre:1,torch:[foco.x,foco.y],beat,modo:busca(S.id).modo},{I:texMundo.t});
    return;
  }
  if(!texCuarto)return;
  if(meta){
    const k=1-Math.pow(.004,dt);yaw+=(meta.yaw-yaw)*k;pitch+=(meta.pitch-pitch)*k;
    if(meta.centra||meta.zoom)raton={x:0,y:0};if(meta.zoom)zoom+=(1-zoom)*k*.7;
  }else if(!bajo){
    if(!tactil&&S.donde==='cuarto'&&Math.abs(raton.x)>.72&&!quieto)yaw+=Math.sign(raton.x)*(Math.abs(raton.x)-.72)*1.9*dt;
    yaw+=vy;vy*=.92;
  }
  const fov=campo()*(1-zoom*.5);
  P.pinta(P.cuarto,{yaw,pitch,fov,asp:innerWidth/innerHeight,T,luz:luzA,torch:[foco.x,foco.y],beat},texCuarto);
  if(S.donde==='cuarto')coloca(fov);
}
function fondoFijo(a,id){$('lienzo').style.background=`#0a100c url(img/${a==='cancion'?busca(id).img:'cama'}.jpg) center/cover`;}
if(tactil)$('pista').textContent='Arrastra para girarte. Toca los ojos.';
const listo=()=>{$('abrir').disabled=false;$('abrir').textContent='Abrir los ojos';};
async function empieza(){
  try{
    P=new Pintura($('lienzo'));P.medida();addEventListener('resize',()=>P.medida());
    const n=['cama','espejo','puerta','oeste','suelo'],t=await Promise.all(n.map(x=>P.carga(x)));
    texCuarto={N:t[0].t,E:t[1].t,S:t[2].t,W:t[3].t,F:t[4].t};
    $('lienzo').addEventListener('webglcontextlost',e=>{e.preventDefault();P=null;fondoFijo(S.donde,S.id);});
  }catch(e){console.warn(e);P=null;fondoFijo('cuarto');$('pista').textContent='Tu navegador no puede encender la linterna. Está todo en la lista de abajo.';}
  listo();
}
fetch('pulso.json').then(r=>r.json()).then(j=>pulso=j).catch(()=>{});
$('cuarto').inert=true;
function despierta(directo){
  cuerpo.classList.remove('dormido');$('cuarto').inert=false;S.donde='cuarto';
  $('entrada').classList.add('abre');setTimeout(()=>$('entrada').hidden=true,quieto||directo?0:2700);
  if(!directo){$('monstruo').classList.add('si');setTimeout(()=>$('pista').classList.add('no'),14000);}
}
$('abrir').onclick=()=>{
  casa();despierta();
  const h=location.hash.slice(1);if(h==='gira'||h==='disco')ve(h);else if(busca(h))ve('cancion',h);
};
document.addEventListener('visibilitychange',ambiente);
addEventListener('hashchange',()=>{if(S.donde==='entrada')return;const h=location.hash.slice(1);if(h==='gira'||h==='disco')ve(h);else if(busca(h))ve('cancion',h);else ve('cuarto');});
/* conservar el sitio si llega una versión nueva con la página abierta */
window.claude?.hot?.snapshot?.(()=>({donde:S.donde,id:S.id,yaw,campo:$('e-campo').value}));
const vuelve=async d=>{
  if(d?.campo)$('e-campo').value=d.campo;
  await empieza();
  if(d?.donde&&d.donde!=='entrada'){yaw=d.yaw||0;despierta(true);if(d.donde!=='cuarto')ve(d.donde,d.id);}
};
if(window.claude?.hot?.ready)window.claude.hot.ready(vuelve);else vuelve(window.claude?.hot?.data);
requestAnimationFrame(paso);
}
