import * as T from "three";
import {LEVELS,newState,applyAction,hint,serializeProgress,parseProgress,isVisible} from "./game.mjs";

const $=s=>document.querySelector(s);
const canvas=$("#game"),msgEl=$("#message"),invEl=$("#inventory"),toastEl=$("#toast");
let progress=parseProgress(localStorage.getItem("escaperoom-progress")||"");
let muted=localStorage.getItem("jd-sound-muted")==="1";
let lv=LEVELS[0],st=newState(0),startedAt=Date.now(),timerInt=null,keypadObj=null,keypadCode="";
let audio=null;
function beep(f=660,d=.09,type="sine"){if(muted)return;try{audio??=new(window.AudioContext||window.webkitAudioContext)();
  const o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.value=f;
  g.gain.setValueAtTime(.12,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+d);
  o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+d);}catch{}}
function toast(t){toastEl.textContent=t;toastEl.classList.add("show");clearTimeout(toast._t);toast._t=setTimeout(()=>toastEl.classList.remove("show"),1800);}
function say(t){msgEl.textContent=t;}

// ---------- 3D scene (Three.js, procedural textures like JD Bowling) ----------
const renderer=new T.WebGLRenderer({canvas,antialias:true});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.outputColorSpace=T.SRGBColorSpace;
const scene=new T.Scene();
const camera=new T.PerspectiveCamera(58,1,.1,60);
camera.position.set(0,2.9,3.95);camera.lookAt(0,1.25,-1.2);
let roomGroup=null,objectGroups=new Map(),sparkles=[];

function canvasTexture(w,h,paint){const c=document.createElement("canvas");c.width=w;c.height=h;
  paint(c.getContext("2d"),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t;}
const shade=(hex,f)=>{const c=new T.Color(hex);c.multiplyScalar(f);return c;};
function wallTexture(base,accent){return canvasTexture(512,512,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,"#"+shade(base,1.25).getHexString());
  g.addColorStop(1,"#"+shade(base,.72).getHexString());c.fillStyle=g;c.fillRect(0,0,w,h);
  c.strokeStyle="rgba(255,255,255,.10)";c.lineWidth=3;
  for(let x=32;x<w;x+=96){c.strokeRect(x,42,72,h-130);}
  c.fillStyle="#"+new T.Color(accent).getHexString();c.fillRect(0,h-78,w,7);
  c.fillStyle="rgba(0,0,0,.28)";c.fillRect(0,h-71,w,71);});}
function floorTexture(base){return canvasTexture(512,512,(c,w,h)=>{
  c.fillStyle="#"+new T.Color(base).getHexString();c.fillRect(0,0,w,h);
  for(let y=0;y<h;y+=64){const f=.86+((y/64)%3)*.1;c.fillStyle="#"+shade(base,f).getHexString();c.fillRect(0,y,w,62);
    c.strokeStyle="rgba(0,0,0,.35)";c.lineWidth=2;c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke();
    c.beginPath();c.moveTo((y*37)%w,y);c.lineTo((y*37)%w,y+64);c.stroke();
    c.strokeStyle="rgba(255,255,255,.06)";for(let i=0;i<5;i++){c.beginPath();c.moveTo(0,y+10+i*12);c.bezierCurveTo(w*.3,y+6+i*12,w*.7,y+16+i*12,w,y+10+i*12);c.stroke();}}});}
function rugTexture(accent){return canvasTexture(256,256,(c,w,h)=>{
  c.fillStyle="#"+shade(accent,.55).getHexString();c.fillRect(0,0,w,h);
  c.strokeStyle="#"+new T.Color(accent).getHexString();c.lineWidth=10;c.strokeRect(14,14,w-28,h-28);
  c.lineWidth=4;c.strokeRect(38,38,w-76,h-76);
  c.save();c.translate(w/2,h/2);c.rotate(Math.PI/4);c.strokeRect(-52,-52,104,104);c.restore();});}
function artTexture(accent,seed){return canvasTexture(256,320,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,"#8ec9e8");g.addColorStop(.62,"#e8d9a8");g.addColorStop(1,"#3d6e8f");
  c.fillStyle=g;c.fillRect(0,0,w,h);
  c.fillStyle="#fff3b0";c.beginPath();c.arc(196,58,26,0,7);c.fill();
  c.fillStyle="#"+new T.Color(accent).getHexString();
  c.beginPath();c.moveTo(52,238);c.lineTo(204,238);c.lineTo(178,272);c.lineTo(78,272);c.closePath();c.fill();
  c.fillStyle="#5a3d2b";c.fillRect(124,86,7,152);
  c.fillStyle="rgba(255,255,255,.94)";
  for(let i=0;i<3;i++){c.beginPath();c.moveTo(131,92+i*46);c.lineTo(186-i*12,132+i*46);c.lineTo(131,132+i*46);c.closePath();c.fill();
    c.beginPath();c.moveTo(124,92+i*46);c.lineTo(76+i*10,132+i*46);c.lineTo(124,132+i*46);c.closePath();c.fill();}
  c.strokeStyle="rgba(255,255,255,.55)";c.lineWidth=3;
  for(let i=0;i<4;i++){c.beginPath();c.moveTo(14,282+i*10);c.bezierCurveTo(70,272+i*10,150,292+i*10,242,280+i*10);c.stroke();}});}

const mat=(color,rough=.72,metal=.06)=>new T.MeshStandardMaterial({color,roughness:rough,metalness:metal});
function box(w,h,d,color,x=0,y=0,z=0,rough,metal){const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat(color,rough,metal));
  m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;return m;}
function cyl(rt,rb,h,color,x=0,y=0,z=0,seg=24){const m=new T.Mesh(new T.CylinderGeometry(rt,rb,h,seg),mat(color));
  m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;return m;}
function sph(r,color,x=0,y=0,z=0,rough=.6){const m=new T.Mesh(new T.SphereGeometry(r,24,18),mat(color,rough));
  m.position.set(x,y,z);m.castShadow=true;return m;}

function buildObject(o){
  const g=new T.Group();const A=lv.accent,wood=0x7a5230,darkWood=0x54371f,metal=0x9aa4ae;
  const add=(...ms)=>ms.forEach(m=>g.add(m));
  switch(o.kind){
    case "door":add(box(1.14,2.42,.1,darkWood,0,1.21,-.05),box(.96,2.26,.09,shade(A,.8).getHex(),0,1.13,0),
      box(.72,.86,.04,shade(A,.62).getHex(),0,1.66,.06),box(.72,.72,.04,shade(A,.62).getHex(),0,.62,.06),
      sph(.055,0xf2c14e,.36,1.12,.1,.3));break;
    case "safe":add(box(.78,.78,.62,0x37404a,0,.39,0,.45,.55),box(.62,.62,.05,0x4a5560,0,.39,.32,.4,.6));
      {const dial=cyl(.13,.13,.06,0xf2c14e,-.14,.45,.36);dial.rotation.x=Math.PI/2;add(dial);
       for(let i=0;i<9;i++)add(box(.055,.055,.03,0x2ee6a8,.1+(i%3)*.11,.56-Math.floor(i/3)*.13,.36,.3,.2));}break;
    case "desk":case "table":add(box(1.35,.09,.72,wood,0,.78,0),box(1.2,.34,.6,darkWood,0,.55,0),
      box(.5,.2,.03,A,-.3,.56,.32),sph(.035,0xf2c14e,-.3,.56,.36,.3),
      box(.08,.78,.08,darkWood,-.6,.39,.28),box(.08,.78,.08,darkWood,.6,.39,.28),
      box(.08,.78,.08,darkWood,-.6,.39,-.28),box(.08,.78,.08,darkWood,.6,.39,-.28));
      if(o.kind==="desk")add(box(.34,.05,.25,0xf4ecd8,.32,.85,.05),box(.3,.04,.22,A,.32,.89,.05));
      else add(cyl(.14,.17,.2,metal,-.3,.93,0),sph(.09,A,.35,.9,.1));break;
    case "painting":case "note":{const w=o.kind==="note"?.52:.92,h=o.kind==="note"?.66:1.14;
      add(box(w+.1,h+.1,.06,0xc9a24a,0,0,0,.4,.5));
      const art=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({
        map:o.kind==="note"?canvasTexture(160,200,(c,cw,ch)=>{c.fillStyle="#f6efdc";c.fillRect(0,0,cw,ch);
          c.strokeStyle="#8a7a5a";c.lineWidth=3;for(let y=34;y<ch-18;y+=24){c.beginPath();c.moveTo(16,y);c.lineTo(cw-16-((y*13)%34),y);c.stroke();}})
          :artTexture(A,o.id.length),roughness:.85}));
      art.position.z=.04;add(art);break;}
    case "clock":{const face=cyl(.34,.34,.07,0xf6efdc,0,0,0,36);face.rotation.x=Math.PI/2;
      const rim=new T.Mesh(new T.TorusGeometry(.34,.035,12,40),mat(0xc9a24a,.35,.6));rim.position.z=.02;
      const h1=box(.035,.19,.02,0x22222e,0,.07,.06),h2=box(.025,.27,.02,0x22222e,.0,.11,.06);h2.rotation.z=-.0;
      add(face,rim,h1,h2,sph(.035,0xc0392b,0,0,.07));break;}
    case "shelf":add(box(1.15,2.05,.34,darkWood,0,1.02,-.08));
      {const cols=[0xc0392b,0x2e6ea8,0x2e9e6b,0xe8c547,0x7d4fa6,0xe4572e];
       for(let s=0;s<4;s++){add(box(1.02,.05,.36,wood,0,.28+s*.48,.06));
         let x=-.44;for(let i=0;i<8;i++){const bw=.07+((i+s)%3)*.025;
           add(box(bw,.34,.24,cols[(i+s*2)%6],x+bw/2,.48+s*.48,.06));x+=bw+.018;}}}break;
    case "plant":add(cyl(.2,.15,.36,0xb5563c,0,.18,0),cyl(.035,.05,.5,0x3d6e35,0,.58,0));
      for(let i=0;i<7;i++){const a=i/7*Math.PI*2;add(sph(.17,i%2?0x2e9e5b:0x37b86b,Math.cos(a)*.17,.88+((i*29)%3)*.1,Math.sin(a)*.17));}
      add(sph(.2,0x2e9e5b,0,1.08,0));break;
    case "rug":{const r=new T.Mesh(new T.BoxGeometry(1.9,.035,1.35),
      new T.MeshStandardMaterial({map:rugTexture(A),roughness:.95}));r.position.y=.02;r.receiveShadow=true;add(r);break;}
    case "hatch":add(box(1.05,.06,.85,0x4a5560,0,.03,0,.4,.6),box(.9,.03,.7,0x39424c,0,.07,0,.4,.6),
      sph(.045,metal,-.42,.1,-.3,.3),sph(.045,metal,.42,.1,-.3,.3),sph(.045,metal,-.42,.1,.3,.3),sph(.045,metal,.42,.1,.3,.3));break;
    case "crate":add(box(.88,.88,.88,wood,0,.44,0),box(.94,.1,.94,darkWood,0,.86,0),box(.94,.1,.94,darkWood,0,.05,0));
      {const d1=box(1.16,.1,.04,darkWood,0,.44,.45);d1.rotation.z=.72;const d2=box(1.16,.1,.04,darkWood,0,.44,.45);d2.rotation.z=-.72;add(d1,d2);}break;
    case "sofa":add(box(1.7,.42,.78,A,0,.42,0,.9),box(1.7,.62,.2,shade(A,.85).getHex(),0,.82,-.3,.9),
      box(.26,.34,.78,shade(A,.9).getHex(),-.78,.68,0,.9),box(.26,.34,.78,shade(A,.9).getHex(),.78,.68,0,.9),
      box(.68,.16,.62,shade(A,1.18).getHex(),-.38,.68,.05,.95),box(.68,.16,.62,shade(A,1.1).getHex(),.38,.68,.05,.95));break;
    case "fridge":add(box(.92,1.95,.78,0xdfe6ea,0,.98,0,.35,.35),box(.92,.05,.8,0xb9c4cc,0,1.32,0,.35,.4),
      box(.05,.5,.05,metal,.36,1.05,.42,.3,.7),box(.05,.3,.05,metal,.36,1.55,.42,.3,.7),
      box(.2,.26,.02,0xf2c14e,-.18,1.6,.4));break;
    case "oven":add(box(1.05,1.0,.78,0x3a3f47,0,.5,0,.4,.5),box(.84,.56,.04,0x14181f,0,.48,.4,.2,.4),
      box(.9,.06,.06,metal,0,.82,.44,.3,.7));
      for(let i=0;i<4;i++){const b=cyl(.11,.11,.03,0x1c1f26,-.27+(i%2)*.54,1.02,-.18+Math.floor(i/2)*.36);add(b);
        add(sph(.035,A,-.33+i*.22,.93,.42,.3));}break;
    case "cabinet":case "wardrobe":case "locker":{const h=o.kind==="wardrobe"?2.15:o.kind==="locker"?1.9:1.15;
      add(box(1.0,h,.55,o.kind==="locker"?0x4e6e7e:wood,0,h/2,0,.55,o.kind==="locker"?.4:.05),
        box(.44,h-.14,.04,shade(o.kind==="locker"?0x4e6e7e:wood,1.14).getHex(),-.24,h/2,.29),
        box(.44,h-.14,.04,shade(o.kind==="locker"?0x4e6e7e:wood,1.05).getHex(),.24,h/2,.29),
        sph(.04,0xf2c14e,-.05,h/2,.34,.3),sph(.04,0xf2c14e,.05,h/2,.34,.3));
      if(o.kind==="locker")for(let i=0;i<4;i++)add(box(.6,.035,.02,0x2c424e,0,h-.28-i*.1,.32));break;}
    case "chest":add(box(1.05,.55,.62,darkWood,0,.28,0),box(1.1,.16,.66,wood,0,.62,0),
      box(.16,.3,.05,0xf2c14e,0,.48,.33,.35,.6),box(.08,.08,.04,0x8a6a1a,0,.42,.36,.35,.6));break;
    case "bed":add(box(1.25,.34,2.0,darkWood,0,.3,0),box(1.15,.22,1.9,0xf0ead8,0,.56,0,.95),
      box(1.18,.12,1.15,A,0,.66,.34,.95),box(.82,.15,.42,0xffffff,0,.7,-.68,.95),
      box(1.25,.95,.12,darkWood,0,.72,-1.0));break;
    case "console":{add(box(.95,1.25,.5,0x2c3542,0,.63,0,.45,.4));
      const scr=new T.Mesh(new T.PlaneGeometry(.72,.5),new T.MeshStandardMaterial({color:0x0a2a33,
        emissive:A,emissiveIntensity:.75,roughness:.3}));scr.position.set(0,.92,.26);add(scr);
      for(let i=0;i<6;i++)add(sph(.04,i%2?0x2ee6a8:0xff6b6b,-.3+i*.12,.5,.27,.3));break;}
    case "statue":add(cyl(.34,.42,.55,0x8d99a6,0,.28,0),cyl(.13,.2,.72,0xb9c4cc,0,.92,0),
      sph(.17,0xc9d4dc,0,1.48,0,.45),box(.55,.1,.12,0xb9c4cc,.1,1.18,0),sph(.1,A,.42,1.3,0,.35));break;
    case "display":add(box(1.0,.72,.62,darkWood,0,.36,0));
      {const glass=new T.Mesh(new T.BoxGeometry(.9,.62,.54),new T.MeshStandardMaterial({color:0xbfe8ff,
        transparent:true,opacity:.24,roughness:.08,metalness:.1}));glass.position.y=1.04;add(glass);
       add(sph(.17,0xffc400,0,.98,0,.25),box(.4,.07,.3,0x8a6a1a,0,.78,0,.4,.5));}break;
    case "barrel":add(cyl(.34,.34,.88,wood,0,.44,0,20));
      for(const y of[.16,.46,.76]){const ring=new T.Mesh(new T.TorusGeometry(.345,.025,10,28),mat(0x4a4a55,.4,.6));
        ring.rotation.x=Math.PI/2;ring.position.y=y;add(ring);}break;
    case "chair":add(box(.72,.14,.68,A,0,.48,0,.9),box(.72,.85,.14,shade(A,.88).getHex(),0,.95,-.3,.9),
      box(.09,.48,.09,darkWood,-.3,.24,.26),box(.09,.48,.09,darkWood,.3,.24,.26),
      box(.09,.48,.09,darkWood,-.3,.24,-.26),box(.09,.48,.09,darkWood,.3,.24,-.26));break;
    case "machine":add(box(1.25,1.05,.85,0x5a6672,0,.53,0,.45,.5),box(.95,.62,.05,0x22282f,0,.58,.44,.3,.4),
      cyl(.16,.16,.5,0xc0392b,-.38,1.28,-.1),sph(.07,0x2ee6a8,.38,.92,.46,.3),sph(.07,0xffc400,.18,.92,.46,.3));break;
    default:add(box(.8,.9,.6,A,0,.45,0));
  }
  g.position.set(o.x,o.wall?1.95:0,o.z);
  g.traverse(m=>{if(m.isMesh){m.userData.objectId=o.id;}});
  // gentle sparkle marker so hotspots are discoverable on a phone
  const spark=new T.Mesh(new T.OctahedronGeometry(.055),
    new T.MeshStandardMaterial({color:0xffe9a8,emissive:0xf2c14e,emissiveIntensity:1.6}));
  spark.position.set(o.x,(o.wall?2.75:1.75),o.z+.25);spark.userData.objectId=o.id;
  g.userData={object:o,spark};
  return g;
}

function buildRoom(){
  if(roomGroup){scene.remove(roomGroup);roomGroup.traverse(m=>{m.geometry?.dispose?.();});}
  roomGroup=new T.Group();objectGroups=new Map();sparkles=[];
  scene.background=new T.Color(shade(lv.wall,.32).getHex());
  scene.fog=new T.Fog(scene.background,11,20);
  const wallMat=new T.MeshStandardMaterial({map:wallTexture(lv.wall,lv.accent),roughness:.92});
  const back=new T.Mesh(new T.PlaneGeometry(7.6,3.7),wallMat);back.position.set(0,1.85,-2.85);back.receiveShadow=true;roomGroup.add(back);
  for(const s of[-1,1]){const side=new T.Mesh(new T.PlaneGeometry(6.4,3.7),wallMat);
    side.position.set(s*3.8,1.85,.2);side.rotation.y=-s*Math.PI/2;side.receiveShadow=true;roomGroup.add(side);}
  const floor=new T.Mesh(new T.PlaneGeometry(7.6,6.4),
    new T.MeshStandardMaterial({map:floorTexture(lv.floor),roughness:.62,metalness:.05}));
  floor.rotation.x=-Math.PI/2;floor.position.set(0,0,.2);floor.receiveShadow=true;roomGroup.add(floor);
  const ceil=new T.Mesh(new T.PlaneGeometry(7.6,6.4),mat(shade(lv.wall,.6).getHex(),.95));
  ceil.rotation.x=Math.PI/2;ceil.position.set(0,3.7,.2);roomGroup.add(ceil);
  for(let i=-1;i<=1;i++)roomGroup.add(box(7.6,.14,.2,0x3a2c1e,0,3.58,-1.6+i*1.7));
  // pendant lamp + lights
  const lamp=new T.Group();
  const cord=cyl(.016,.016,.75,0x22222e,0,-.36,0,8);lamp.add(cord);
  const shadeM=new T.Mesh(new T.ConeGeometry(.34,.3,28,1,true),
    new T.MeshStandardMaterial({color:lv.accent,roughness:.4,metalness:.35,side:T.DoubleSide}));
  shadeM.position.y=-.82;lamp.add(shadeM);
  const bulb=sph(.09,0xfff2cc,0,-.95,0,.2);bulb.material.emissive=new T.Color(0xffdf9e);bulb.material.emissiveIntensity=2.2;lamp.add(bulb);
  lamp.position.set(0,3.68,-.4);roomGroup.add(lamp);roomGroup.userData.lamp=lamp;
  roomGroup.add(new T.HemisphereLight(0xffffff,shade(lv.wall,.5).getHex(),.75));
  const key=new T.PointLight(lv.light,55,14,1.7);key.position.set(0,2.65,-.4);
  key.castShadow=true;key.shadow.mapSize.set(1024,1024);roomGroup.add(key);
  const fill=new T.DirectionalLight(0xffffff,.55);fill.position.set(3.5,4.5,5);roomGroup.add(fill);
  for(const o of lv.objects){
    const g=buildObject(o);objectGroups.set(o.id,g);roomGroup.add(g);
    if(g.userData.spark){roomGroup.add(g.userData.spark);sparkles.push(g.userData.spark);}
  }
  roomGroup.scale.x=.66;scene.add(roomGroup);refreshVisibility();
}
function refreshVisibility(){
  for(const o of lv.objects){const g=objectGroups.get(o.id);if(!g)continue;
    const vis=isVisible(lv,st,o);g.visible=vis;
    if(g.userData.spark)g.userData.spark.visible=vis&&!st.searched[o.id]&&!st.moved[o.id];}
}

// ---------- UI ----------
function renderInventory(){
  invEl.innerHTML="";
  if(!st.inventory.length){invEl.innerHTML='<span id="inv-empty">Inventory empty — tap objects to search</span>';return;}
  for(const item of st.inventory){
    const b=document.createElement("button");b.className="item"+(st.selected===item?" selected":"");
    b.textContent="🎒 "+item;
    b.onclick=()=>{st.selected=st.selected===item?null:item;beep(520,.05);renderInventory();
      say(st.selected?`${item} selected — now tap where to use it.`:"Item put away.");};
    invEl.appendChild(b);
  }
}
function afterAction(r){
  say(r.message);beep(r.ok?760:220,r.ok?.1:.16,r.ok?"sine":"square");
  if(r.ok&&/key|Key|handle|Handle|cutters|Cutters/.test(r.message))toast("Item found!");
  renderInventory();refreshVisibility();
  if(st.complete)onComplete();
}
function onComplete(){
  clearInterval(timerInt);beep(880,.16);setTimeout(()=>beep(1174,.22),160);
  const secs=Math.round((Date.now()-startedAt)/1000);
  progress.unlocked=Math.max(progress.unlocked,Math.min(10,lv.id+1));
  if(!progress.best[lv.id]||secs<progress.best[lv.id])progress.best[lv.id]=secs;
  localStorage.setItem("escaperoom-progress",serializeProgress(progress));
  $("#complete-title").textContent=lv.id===10?"You escaped every room! 🏆":"You escaped!";
  $("#complete-text").textContent=`${lv.name} cleared in ${fmt(secs)}${st.hints?` · ${st.hints} hint${st.hints>1?"s":""} used`:" · no hints!"}`;
  $("#btn-next").hidden=lv.id>=10;
  $("#complete").hidden=false;
}
const fmt=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`;
function startLevel(idx){
  lv=LEVELS[idx];st=newState(idx);startedAt=Date.now();
  $("#level-name").textContent=`Level ${lv.id} · ${lv.name}`;
  $("#complete").hidden=true;$("#levels").hidden=true;$("#keypad").hidden=true;
  buildRoom();renderInventory();say(lv.intro);toast(lv.name);
  clearInterval(timerInt);
  const tick=()=>{$("#timer").textContent=fmt(Math.round((Date.now()-startedAt)/1000));};
  tick();timerInt=setInterval(tick,1000);
}
function renderLevels(){
  const grid=$("#level-grid");grid.innerHTML="";
  LEVELS.forEach((l,i)=>{
    const b=document.createElement("button");b.className="level-btn"+(progress.best[l.id]?" done":"");
    b.disabled=l.id>progress.unlocked;
    b.innerHTML=`<b>${l.id}. ${l.name} ${progress.best[l.id]?"✓":""}</b><small>${l.id>progress.unlocked?"🔒 Locked":l.theme+(progress.best[l.id]?` · best ${fmt(progress.best[l.id])}`:"")}</small>`;
    b.onclick=()=>startLevel(i);grid.appendChild(b);
  });
}

// keypad
function openKeypad(o){
  if(o.requiresItem&&!st.inventory.includes(o.requiresItem)){say(`Locked. You need the ${o.requiresItem} first.`);beep(220,.15,"square");return;}
  if(o.requiresFlag&&!st.flags[o.requiresFlag]){say("It won't open yet — something's sealing it.");beep(220,.15,"square");return;}
  keypadObj=o;keypadCode="";
  $("#keypad-title").textContent=o.label+" — enter code";
  updateKeypad();$("#keypad").hidden=false;
}
function updateKeypad(shake=false){
  const d=$("#keypad-display"),len=keypadObj?keypadObj.code.length:3;
  d.textContent=Array.from({length:len},(_,i)=>keypadCode[i]||"·").join(" ");
  d.classList.toggle("shake",shake);
}
{const grid=$("#keypad-grid");
 for(const k of["1","2","3","4","5","6","7","8","9","⌫","0","✓"]){
   const b=document.createElement("button");b.textContent=k;
   b.onclick=()=>{
     if(k==="⌫")keypadCode=keypadCode.slice(0,-1);
     else if(k==="✓"){
       const r=applyAction(lv,st,["code",keypadObj.id,keypadCode]);
       if(r.ok){$("#keypad").hidden=true;afterAction(r);}
       else{updateKeypad(true);beep(200,.18,"square");say(r.message);keypadCode="";setTimeout(()=>updateKeypad(),380);}
       return;
     }else if(keypadCode.length<keypadObj.code.length){keypadCode+=k;beep(600+Number(k)*30,.05);}
     updateKeypad();
   };grid.appendChild(b);}}
$("#keypad-close").onclick=()=>{$("#keypad").hidden=true;};

// ---------- pointer: tap vs drag ----------
const ray=new T.Raycaster(),ptr=new T.Vector2(),floorPlane=new T.Plane(new T.Vector3(0,1,0),0);
let down=null,dragging=null;
function pick(e){
  const r=canvas.getBoundingClientRect();
  ptr.set(((e.clientX-r.left)/r.width)*2-1,-((e.clientY-r.top)/r.height)*2+1);
  ray.setFromCamera(ptr,camera);
  const hits=ray.intersectObjects(roomGroup.children,true)
    .filter(h=>h.object.userData.objectId&&h.object.visible);
  for(const h of hits){const o=lv.objects.find(x=>x.id===h.object.userData.objectId);
    if(o&&isVisible(lv,st,o))return{o,point:h.point};}
  return null;
}
canvas.addEventListener("pointerdown",e=>{
  canvas.setPointerCapture(e.pointerId);
  const hit=pick(e);down={x:e.clientX,y:e.clientY,t:Date.now(),hit};
  if(hit&&hit.o.draggable&&!st.moved[hit.o.id]){
    const g=objectGroups.get(hit.o.id);
    dragging={o:hit.o,g,startX:g.position.x,startZ:g.position.z,moved:0,offX:0,offZ:0};
    const p=new T.Vector3();ray.ray.intersectPlane(floorPlane,p);
    dragging.offX=g.position.x-p.x;dragging.offZ=g.position.z-p.z;
  }
});
canvas.addEventListener("pointermove",e=>{
  if(!dragging||!down)return;
  if(Math.hypot(e.clientX-down.x,e.clientY-down.y)<14)return; // tap threshold
  const r=canvas.getBoundingClientRect();
  ptr.set(((e.clientX-r.left)/r.width)*2-1,-((e.clientY-r.top)/r.height)*2+1);
  ray.setFromCamera(ptr,camera);
  const p=new T.Vector3();
  if(ray.ray.intersectPlane(floorPlane,p)){
    const nx=T.MathUtils.clamp(p.x+dragging.offX,-3.1,3.1);
    const nz=T.MathUtils.clamp(p.z+dragging.offZ,-2.2,2.3);
    dragging.moved=Math.max(dragging.moved,Math.hypot(nx-dragging.startX,nz-dragging.startZ));
    dragging.g.position.x=nx;dragging.g.position.z=nz;
    if(dragging.g.userData.spark){dragging.g.userData.spark.position.x=nx;dragging.g.userData.spark.position.z=nz+.25;}
  }
});
canvas.addEventListener("pointerup",e=>{
  const wasDrag=dragging&&dragging.moved>.35;
  if(dragging){
    if(wasDrag){const r=applyAction(lv,st,["drag",dragging.o.id]);
      if(!r.ok){dragging.g.position.x=dragging.startX;dragging.g.position.z=dragging.startZ;}
      afterAction(r);}
    else{dragging.g.position.x=dragging.startX;dragging.g.position.z=dragging.startZ;}
    dragging=null;
  }
  if(!wasDrag&&down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<14){
    const hit=pick(e)||down.hit;
    if(!hit)say("Nothing there — try tapping the furniture, or drag something heavy.");
    else tapObject(hit.o);
  }
  down=null;
});
function tapObject(o){
  toast(o.label);
  if(st.selected){const item=st.selected;const r=applyAction(lv,st,["use",item,o.id]);
    if(r.ok)st.selected=null;afterAction(r);return;}
  if(o.code&&(o.codeGives||o.sets)){openKeypad(o);return;}
  if(o.exitRequiresItem||o.exitRequiresFlag){afterAction(applyAction(lv,st,["exit"]));return;}
  afterAction(applyAction(lv,st,["search",o.id]));
}

// header buttons
$("#btn-hint").onclick=()=>{say("💡 "+hint(lv,st));beep(980,.08);};
$("#btn-mute").textContent=muted?"🔇":"🔊";
$("#btn-mute").onclick=()=>{muted=!muted;localStorage.setItem("jd-sound-muted",muted?"1":"0");
  $("#btn-mute").textContent=muted?"🔇":"🔊";if(!muted)beep(760,.08);};
$("#btn-levels").onclick=()=>{renderLevels();$("#levels").hidden=false;};
$("#levels-close").onclick=()=>{$("#levels").hidden=true;};
$("#btn-next").onclick=()=>startLevel(Math.min(9,lv.id));
$("#btn-replay").onclick=()=>startLevel(lv.id-1);
$("#btn-menu").onclick=()=>{$("#complete").hidden=true;renderLevels();$("#levels").hidden=false;};

// resize + render loop
function resize(){
  const w=canvas.clientWidth||innerWidth,h=canvas.clientHeight||innerHeight;
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(w,h,false);
  camera.aspect=w/h;camera.fov=camera.aspect<.8?62:52;camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(canvas);addEventListener("resize",resize);
const clock=new T.Clock();
function loop(){
  requestAnimationFrame(loop);const t=clock.getElapsedTime();
  sparkles.forEach((s,i)=>{s.rotation.y=t*2.4+i;s.position.y+=Math.sin(t*3+i*1.7)*.0009;
    const sc=1+Math.sin(t*3.4+i)*.22;s.scale.setScalar(sc);});
  if(roomGroup?.userData.lamp)roomGroup.userData.lamp.rotation.z=Math.sin(t*.8)*.02;
  renderer.render(scene,camera);
}
resize();startLevel(Math.min(progress.unlocked,10)-1);loop();
// expose for automated playthrough checks
window.__escape={get state(){return st;},get level(){return lv;},startLevel,
  act:a=>{const r=applyAction(lv,st,a);afterAction(r);return r;}};
