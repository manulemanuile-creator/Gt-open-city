import fs from 'node:fs';
import path from 'node:path';

const srcPath = path.resolve('public/assets/aistudio/index__3___1__4ad18c84.html');
const outPath = path.resolve('public/mini-city.html');

let html = fs.readFileSync(srcPath, 'utf8');

function replaceOnce(target, replacement, label) {
  const idx = html.indexOf(target);
  if (idx === -1) {
    throw new Error(`Anchor not found: ${label}`);
  }
  html = html.slice(0, idx) + replacement + html.slice(idx + target.length);
}

// 1. Expose core Three.js classes, InstancedMesh, V1 spec, & world hooks on window.__city (no GLTF uploader bloat)
replaceOnce(
  'window.__city={T:{Box:Ms,Sphere:Or,Mesh:lt,Group:Nt,V:H},drive:y,world:s,rig:a,camera:n,renderer:e,scene:t,setQuality:g,perf:l}',
  'window.__city={T:{Box:Ms,Sphere:Or,Mesh:lt,Group:Nt,V:H,Quat:cn,Box3:vn,Cyl:Cc,StdMat:Mn,BasicMat:Lt,Plane:Ir,Cone:Jo,Color:Ie,BufGeom:Rt,BufAttr:Gt,CanvasTex:Fr,InstMesh:Yi,PointLight:la},drive:y,v1Spec:pn,world:s,rig:a,camera:n,renderer:e,scene:t,setQuality:g,perf:l,shadowTex:ev,parking:$h,bounds:et,SpatialGrid:Ks}',
  'window.__city exports',
);

// 1a. Connect Central Avenue East cleanly into the 2 km East Express Tunnel (x=310..2310, turnaround to 2366)
replaceOnce(
  '{name:"Central Avenue",type:"main",width:20,pts:[[-280,0],[280,0]]}',
  '{name:"Central Avenue",type:"main",width:20,pts:[[-280,0],[312,0]]}',
  'extend Central Avenue to tunnel portal',
);

replaceOnce(
  'n=[...Un,...jr].map(c=>ld(c.rect))',
  'n=[...Un,...jr,{rect:[308,-10.1,342,10.1]}].map(c=>ld(c.rect))',
  'carve tunnel portal out of city sidewalk cap',
);

replaceOnce(
  'for(let x=-et.z;x<=et.z;x+=8)for(let A of[-1,1])c("pine",A*(et.x+s.range(8,40)),x+s.range(-3,3),s()*6,s.range(1.3,2.4))',
  'for(let x=-et.z;x<=et.z;x+=8)for(let A of[-1,1])if(!(A===1&&Math.abs(x)<20))c("pine",A*(et.x+s.range(8,40)),x+s.range(-3,3),s()*6,s.range(1.3,2.4))',
  'clear border pines at tunnel entrance',
);

replaceOnce(
  'colliders:[...o,...a.colliders],surfaceHeight:ud(r.sidewalk),surfaceAt:fd(r.asphalt,r.sidewalk)',
  'colliders:[...o,...a.colliders,...Array.from({length:40},(_,i)=>{const x0=310+i*50,x1=x0+50;return[[x0,0,-13,x1,8,-10.0],[x0,0,10.0,x1,8,13]]}).flat(),[2310,0,-25.5,2368,8,-22.5],[2310,0,22.5,2368,8,25.5],[2366,0,-25.5,2370,8,25.5],[2334,0,-3.5,2342,3.5,3.5]],surfaceHeight:(x,z)=>(x>=310&&x<=2368&&Math.abs(z)<24)?((x<=2310&&Math.abs(z)>10.0&&Math.abs(z)<=11.5)?.22:0):ud(r.sidewalk)(x,z),surfaceAt:(x,z)=>(x>=310&&x<=2368&&Math.abs(z)<24)?((x<=2310&&Math.abs(z)>10.0&&Math.abs(z)<=11.5)?"sidewalk":"road"):fd(r.asphalt,r.sidewalk)(x,z)',
  'tunnel colliders and surface mapping',
);

replaceOnce(
  'new St(68,1,.8,2e3)',
  'new St(68,1,.8,5000)',
  'extend camera far plane for 2km tunnel',
);

// Sky dome: keep radius at 1400m so it is fully inside PMREM cube camera far plane (2000m)
// Note: sky dome position is centered on camera every frame via bd.update(), so 1400m covers player everywhere!
replaceOnce(
  'new Or(1500,32,16)',
  'new Or(1400,32,16)',
  'adjust sky dome radius inside PMREM capture frustum',
);

replaceOnce(
  'n.fromScene(r,0,1,2e3)',
  'n.fromScene(r,0,0.1,3e3)',
  'ensure full PMREM environment map capture',
);

replaceOnce(
  'let s=new oa(13624575,7041878,.95),o=new Hr(16773334,2.6);',
  'let s=new oa(15136255,10530730,1.40),o=new Hr(16774880,2.85);',
  'brighten ambient hemisphere fill and directional sun',
);

replaceOnce(
  'e.toneMappingExposure=.95',
  'e.toneMappingExposure=1.15',
  'boost tone mapping exposure for crisp lighting',
);

replaceOnce(
  'f.x=$t.clamp(f.x,-et.x,et.x),f.z=$t.clamp(f.z,-et.z,et.z)',
  'f.x=$t.clamp(f.x,-et.x,Math.abs(f.z)<24?2365:et.x),f.z=$t.clamp(f.z,f.x>312?(f.x>2308?-22:-10.8):-et.z,f.x>312?(f.x>2308?22:10.8):et.z)',
  'allow rig inside 2km tunnel',
);

replaceOnce(
  'let L=this.bounds;D(1,0,-L.x-(_-Hn)),D(-1,0,_+Hn-L.x),D(0,1,-L.z-(O-Hn)),D(0,-1,O+Hn-L.z)',
  'let L=this.bounds,__mx=(_>300&&Math.abs(O)<24)?2366:L.x,__mz=_>312?(_>2308?22.5:10.0):L.z;D(1,0,-L.x-(_-Hn)),D(-1,0,_+Hn-__mx),D(0,1,-__mz-(O-Hn)),D(0,-1,O+Hn-__mz)',
  'allow V1 vehicle inside 2km tunnel',
);

replaceOnce(
  '["Park",[96,22,214],[170,0,150]]',
  '["Park",[96,22,214],[170,0,150]],["2km Tunnel",[265,3.2,0],[350,1.2,0]]',
  'add 2km tunnel spawn button',
);

// 1b. Enforce up to 120 FPS frame-rate cap in animation loop
replaceOnce(
  'let p=new kr,b=0;e.setAnimationLoop(M=>{let _=Math.min(p.getDelta(),.05),',
  'let p=new kr,b=0,__lastFrameMs=0;e.setAnimationLoop(M=>{const __cap=Math.min(120,Math.max(30,window.__cityMaxFps||120));if(M-__lastFrameMs<(1000/__cap)-0.35)return;__lastFrameMs=M;let _=Math.min(p.getDelta(),.05),',
  '120fps animation loop limiter',
);

replaceOnce(
  'm.update(l.fps,n,e.info.render,M,y)',
  'm.update(Math.min(__cap,l.fps),n,e.info.render,M,y)',
  '120fps display clamp',
);

// 1c. Allow V1 (Na) drift slider (grip -> 0) to release TC & ESC yaw clamp smoothly
replaceOnce(
  'this.tc=Ni(this.tc+(ve?-7:3)*e,.12,1)',
  'this.tc=Ni(this.tc+(ve?-7:3)*e,.12+.88*(s.driftFactor||0),1)',
  'V1 drift tc release',
);

replaceOnce(
  'Math.abs(Ye)>.08&&(Ze-=(Ye-Math.sign(Ye)*.08)*s.inertia*5)',
  'Math.abs(Ye)>.08&&(Ze-=(Ye-Math.sign(Ye)*.08)*s.inertia*5*(1-(s.driftFactor||0)*.88))',
  'V1 drift yaw release',
);

// 2. Pause fly camera when driving Original, V2, or V3, and step upgraded cars every frame
replaceOnce(
  'y.driving||a.update(_),y.update(_,O)',
  '(y.driving||window.__ostaraCars?.driving)||a.update(_),y.update(_,O),window.__ostaraCars?.update(_,O)',
  'animation loop ostaraCars hook',
);

// 3. Arbitrate shared #enter-btn and beacon cleanly across Original, V2, and V3
replaceOnce(
  'Xt("#enter-btn").hidden=f||pe||ie>11||e.position.y>12,c.visible=!f,c.position.set(a.x,2.6+Math.sin(p*3)*.15,a.z),c.rotation.y=p*1.5',
  'window.__ostaraBeacon=c;window.__ostaraDist=ie;if(!window.__ostaraCars){Xt("#enter-btn").hidden=f||pe||ie>11||e.position.y>12}c.visible=!f&&!window.__ostaraCars?.driving;c.position.set(a.x,2.6+Math.sin(p*3)*.15,a.z);c.rotation.y=p*1.5',
  'ostara enter-btn arbitration',
);

// 4. Route KeyF cleanly across all Ostara GT cars
replaceOnce(
  'J.code==="KeyF"&&(f?x():!Xt("#enter-btn").hidden&&E())',
  'J.code==="KeyF"&&(window.__ostaraCars?.driving?window.__ostaraCars.exit():f?x():window.__ostaraCars?.tryEnterClosest?window.__ostaraCars.tryEnterClosest():!Xt("#enter-btn").hidden&&E())',
  'KeyF routing',
);

// 5. Route #enter-btn, #exit-btn, #view-btn, #selector clicks across all Ostara GT cars
replaceOnce(
  'Xt("#enter-btn").onclick=E,Xt("#exit-btn").onclick=x,Xt("#view-btn").onclick=F,Xt("#selector").onclick=A,',
  'window.__ostaraEnter=E;Xt("#enter-btn").onclick=()=>window.__ostaraCars?.tryEnterClosest?window.__ostaraCars.tryEnterClosest():E(),Xt("#exit-btn").onclick=()=>window.__ostaraCars?.driving?window.__ostaraCars.exit():x(),Xt("#view-btn").onclick=()=>window.__ostaraCars?.driving?window.__ostaraCars.cycleCamera():F(),Xt("#selector").onclick=()=>window.__ostaraCars?.driving?window.__ostaraCars.toggleReverse():A(),',
  'drive button routing',
);

// 6. Keep menu clean and add 120 FPS limit + V1, V2, and V3 car tuning controls inside #menu
replaceOnce(
  '<label>Traction and stability control <input type="checkbox" id="assists" checked></label>',
  `<label>FPS limit <select id="fps-limit"><option value="30">30 FPS</option><option value="60">60 FPS</option><option value="90">90 FPS</option><option value="120" selected>120 FPS (Max)</option></select></label>
    <label>Traction and stability control <input type="checkbox" id="assists" checked></label>
    <div id="tune-box" class="tune-box">
      <div class="tune-head"><span>Ostara GT Tuning (V1, V2, V3)</span><button type="button" id="tune-reset">Reset Stock</button></div>
      <div class="tune-tabs">
        <button type="button" data-tune-car="v1" class="active">V1 Original</button>
        <button type="button" data-tune-car="v2">V2 Twin-Turbo</button>
        <button type="button" data-tune-car="v3">V3 Track</button>
      </div>
      <label>Horsepower <span id="tune-hp-v">440 HP</span><input type="range" id="tune-hp" min="0" max="1600" step="10" value="440"></label>
      <label>Spoiler strength <span id="tune-sp-v">3 · 51 lbs @ 150km/h</span><input type="range" id="tune-sp" min="0" max="50" step="1" value="3"></label>
      <label>Grip <span id="tune-gr-v">42 · Sport</span><input type="range" id="tune-gr" min="0" max="100" step="1" value="42"></label>
    </div>`,
  'menu fps and v1/v2/v3 tuning controls',
);

replaceOnce(
  '<button id="car-here">Return car to parking</button>',
  '<button id="car-here">Return cars to parking</button><button id="menu-dl-html" type="button">Download index.html</button>',
  'menu return cars and download label',
);

replaceOnce(
  "tt(\"#car-here\").onclick=()=>{s.place(o.x,o.z,o.heading),i.teleport($i[0][1],$i[0][2]),s.driving&&s.exit(),u(!1)}",
  "tt(\"#car-here\").onclick=()=>{s.place(o.x,o.z,o.heading),window.__ostaraCars?.resetToParking?.(),i.teleport($i[0][1],$i[0][2]),s.driving&&s.exit(),window.__ostaraCars?.driving&&window.__ostaraCars.exit(),u(!1)}",
  'car-here reset all cars',
);

// 7. Add instant Play Game (Solo) button + Download index.html button to #join overlay
replaceOnce(
  '<div id="join" class="overlay"><form class="card"><h2>Mini Open City</h2><input id="pname" placeholder="Player name" maxlength="16" required autocomplete="off"><button id="jbtn" disabled>Loading…</button></form></div>',
  '<div id="join" class="overlay"><form class="card"><h2>Mini Open City</h2><p class="hint" style="margin-top:-4px;">Three Ostara GT supercars parked side by side: Original, V2 Twin-Turbo &amp; V3 Active-Aero Track Edition.</p><button id="solo-btn" type="button" style="background:#1677c8;border-color:#5bb8ff;font-weight:700;padding:11px;" disabled>Loading city…</button><button id="join-dl-html" type="button" style="background:#1e293b;border-color:#475569;color:#e2e8f0;font-weight:600;font-size:13px;">Download index.html</button><div style="border-top:1px solid #2c3847;padding-top:10px;display:grid;gap:8px;"><span class="hint">Or join multiplayer server:</span><input id="pname" placeholder="Player name" maxlength="16" autocomplete="off"><button id="jbtn" type="submit" disabled>Join Multiplayer</button></div></form></div>',
  'join overlay solo button',
);

replaceOnce(
  "$('#jbtn').disabled=false; $('#jbtn').textContent='Join Game';",
  `$('#jbtn').disabled=false; $('#jbtn').textContent='Join Multiplayer';
  const soloBtn = $('#solo-btn');
  if (soloBtn) {
    soloBtn.disabled = false;
    soloBtn.textContent = 'Play Game';
    soloBtn.onclick = () => {
      $('#join').hidden = true;
      $('#walk-btn').hidden = false;
      $('#net').hidden = true;
      setWalk(true);
    };
  }`,
  'setup solo button',
);

// 8. Inject Ostara GT V2 & V3 (Multi-Variant Realistic Supercar Addon)
const ostaraCarsAddon = `
<style>
#toast {
  z-index: 60 !important;
  background: rgba(16, 22, 31, 0.95) !important;
  border: 1px solid #4cc2ff55 !important;
  font-weight: 600;
}
#enter-btn.v2-target {
  background: #d97706;
  border-color: #fde68a;
  color: #161006;
}
#enter-btn.v3-target {
  background: #dc2626;
  border-color: #fecaca;
  color: #fff7f7;
}
#df-meter {
  position: fixed;
  left: calc(16px + env(safe-area-inset-left, 0px));
  top: calc(194px + env(safe-area-inset-top, 0px));
  width: 128px;
  padding: 7px 9px 8px;
  border-radius: 10px;
  background: rgba(12, 17, 24, 0.82);
  border: 1px solid rgba(255, 255, 255, 0.10);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  color: #e5e7eb;
  font-family: system-ui, sans-serif;
  pointer-events: none;
  z-index: 25;
  display: none;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.35);
}
body.driving #df-meter.active {
  display: block;
}
#df-meter .df-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: #9fadbd;
}
#df-meter .df-wing {
  font-size: 8.5px;
  font-weight: 800;
  padding: 1px 4px;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.08);
  color: #94a3b8;
  transition: background 0.12s, color 0.12s;
}
#df-meter .df-wing.open {
  background: #ef4444;
  color: #fff;
}
#df-meter .df-val-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-top: 3px;
}
#df-meter .df-val {
  font-size: 18px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  color: #f8fafc;
  line-height: 1.05;
}
#df-meter .df-unit {
  font-size: 10px;
  font-weight: 700;
  color: #94a3b8;
  margin-left: 2px;
}
#df-meter .df-bar {
  margin-top: 5px;
  height: 6px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.10);
  overflow: hidden;
}
#df-meter .df-fill {
  height: 100%;
  width: 0%;
  border-radius: 999px;
  background: linear-gradient(90deg, #38bdf8 0%, #f59e0b 65%, #ef4444 100%);
  transition: width 0.06s linear;
}
@media (orientation: portrait) {
  #dial {
    left: calc(12px + env(safe-area-inset-left, 0px)) !important;
    top: calc(56px + env(safe-area-inset-top, 0px)) !important;
    bottom: auto !important;
    transform: none !important;
    width: 118px !important;
    height: 118px !important;
  }
  #df-meter {
    left: calc(12px + env(safe-area-inset-left, 0px));
    top: calc(180px + env(safe-area-inset-top, 0px));
    width: 118px;
    padding: 6px 8px 7px;
  }
}
.tune-box {
  border: 1px solid #2c3847;
  background: rgba(13, 18, 26, 0.85);
  border-radius: 10px;
  padding: 10px;
  display: grid;
  gap: 8px;
}
.tune-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13px;
  font-weight: 700;
  color: #e2e8f0;
}
#tune-reset {
  padding: 3px 8px;
  font-size: 11px;
  border-radius: 6px;
}
.tune-tabs {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 5px;
}
.tune-tabs button {
  padding: 6px 4px;
  font-size: 11px;
  font-weight: 600;
  border-radius: 7px;
  white-space: nowrap;
}
.tune-tabs button.active {
  background: #1677c8;
  border-color: #4cc2ff;
  color: #fff;
}
.tune-box label {
  font-size: 12.5px;
}
.tune-box label span {
  font-size: 11.5px;
  color: #7dd3fc;
  font-variant-numeric: tabular-nums;
}
</style>
<script>
(() => {
  const $ = s => document.querySelector(s);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const G = 9.81;
  const RPM_PER_RAD = 30 / Math.PI;
  const CAR_Z_OFFSET = 0.225; // Matches original Ostara GT's Yh offset

  // Ensure Downforce Meter HUD node exists cleanly
  function ensureDownforceHud() {
    let el = $('#df-meter');
    if (el) return el;
    el = document.createElement('div');
    el.id = 'df-meter';
    el.innerHTML =
      '<div class="df-head"><span>DOWNFORCE</span><span class="df-wing">AERO</span></div>' +
      '<div class="df-val-row"><span class="df-val">0<span class="df-unit"> kgf</span></span></div>' +
      '<div class="df-bar"><div class="df-fill"></div></div>';
    document.body.appendChild(el);
    return el;
  }

  // Twin-Turbo Supercar & Evo/Electric Synthesizer (parameterized per variant spec)
  class EngineAudio {
    constructor(spec, pitchScale = 1.0, soundMode = 'growl') {
      this.spec = spec;
      this.pitchScale = pitchScale;
      this.soundMode = soundMode === true ? 'evo_ev' : (soundMode || 'growl');
      this.evoEv = this.soundMode === 'evo_ev';
      this.ctx = null;
      this.volume = 0.85;
      this.running = false;
      this.lastPop = 0;
      this.lastBov = 0;
      this.onPop = null;
    }
    init() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') this.ctx.resume();
        return;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = this.ctx = new AC();

      this.master = ctx.createGain();
      this.master.gain.value = this.volume;
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = this.evoEv ? -15 : -14;
      comp.knee.value = 18;
      comp.ratio.value = this.evoEv ? 6.0 : 5;
      this.master.connect(comp);
      comp.connect(ctx.destination);

      // Exhaust saturation: Evo/EV uses tight rally inline-4 rasp
      const shaper = ctx.createWaveShaper();
      const driveAmt = this.evoEv ? 2.9 : 2.1;
      const asymAmt = this.evoEv ? 0.28 : 0.14;
      shaper.curve = Float32Array.from({ length: 513 }, (_, i) => {
        const x = (i / 256 - 1) * driveAmt;
        return Math.tanh(x + asymAmt * x * x) * 0.88;
      });

      this.subFilter = ctx.createBiquadFilter();
      this.subFilter.type = 'lowpass';
      this.subFilter.frequency.value = this.evoEv ? 185 : 210;
      this.subFilter.Q.value = this.evoEv ? 1.5 : 1.4;
      this.subGain = ctx.createGain();
      this.subGain.gain.value = this.evoEv ? 0.68 : 0.88;

      this.growlFilter = ctx.createBiquadFilter();
      this.growlFilter.type = 'bandpass';
      this.growlFilter.frequency.value = this.evoEv ? 420 : 360;
      this.growlFilter.Q.value = this.evoEv ? 1.8 : 1.3;
      this.growlGain = ctx.createGain();
      this.growlGain.gain.value = 0.58;

      this.barkFilter = ctx.createBiquadFilter();
      this.barkFilter.type = 'lowpass';
      this.barkFilter.frequency.value = this.evoEv ? 1600 : 820;
      this.barkFilter.Q.value = this.evoEv ? 1.5 : 1.1;
      this.barkGain = ctx.createGain();
      this.barkGain.gain.value = this.evoEv ? 0.42 : 0.24;

      this.screamFilter = ctx.createBiquadFilter();
      this.screamFilter.type = 'bandpass';
      this.screamFilter.frequency.value = 1100;
      this.screamFilter.Q.value = 1.9;
      this.screamGain = ctx.createGain();
      this.screamGain.gain.value = 0;

      this.enginePulse = ctx.createGain();
      this.enginePulse.gain.value = 0.88;
      this.burbleLfo = ctx.createOscillator();
      this.burbleLfo.type = this.evoEv ? 'sawtooth' : 'triangle';
      this.burbleLfo.frequency.value = 18;
      this.burbleDepth = ctx.createGain();
      this.burbleDepth.gain.value = this.evoEv ? 0.17 : 0.14;
      this.burbleLfo.connect(this.burbleDepth);
      this.burbleDepth.connect(this.enginePulse.gain);
      this.burbleLfo.start();

      this.engineGain = ctx.createGain();
      this.engineGain.gain.value = 0;

      shaper.connect(this.subFilter);
      shaper.connect(this.growlFilter);
      shaper.connect(this.barkFilter);
      shaper.connect(this.screamFilter);
      this.subFilter.connect(this.subGain);
      this.growlFilter.connect(this.growlGain);
      this.barkFilter.connect(this.barkGain);
      this.screamFilter.connect(this.screamGain);
      this.subGain.connect(this.enginePulse);
      this.growlGain.connect(this.enginePulse);
      this.barkGain.connect(this.enginePulse);
      this.screamGain.connect(this.enginePulse);
      this.enginePulse.connect(this.engineGain);
      this.engineGain.connect(this.master);

      const partialSpecs = this.evoEv
        ? [
            // Tight Evo 4G63 inline-4 rally punch + clean high-end overtones
            ['sine',     0.5,   0.42, 0.0],
            ['sawtooth', 1.0,   0.76, 0.08],
            ['triangle', 1.5,   0.26, 0.12],
            ['sawtooth', 2.004, 0.50, 0.34],
            ['triangle', 3.01,  0.16, 0.44],
            ['sawtooth', 4.02,  0.07, 0.40],
          ]
        : [
            ['sine',     0.5,   0.65, 0.0],
            ['triangle', 1.0,   0.78, 0.0],
            ['sawtooth', 1.0,   0.30, 0.0],
            ['triangle', 1.5,   0.34, 0.0],
            ['sawtooth', 2.004, 0.20, 0.0],
            ['triangle', 0.75,  0.26, 0.0],
          ];

      this.partials = partialSpecs.map(([type, mult, baseLevel, screamBoost]) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = type;
        osc.frequency.value = 32 * mult;
        g.gain.value = baseLevel;
        osc.connect(g);
        g.connect(shaper);
        osc.start();
        return { osc, gain: g, mult, baseLevel, screamBoost };
      });

      this.subOsc = ctx.createOscillator();
      this.subOsc.type = 'sine';
      this.subOsc.frequency.value = 28;
      this.subOscGain = ctx.createGain();
      this.subOscGain.gain.value = 0;
      this.subOsc.connect(this.subOscGain);
      this.subOscGain.connect(this.master);
      this.subOsc.start();

      // Electric Motor + High-Voltage Inverter Whine (active on V3 Evo/Electric)
      this.evMotorOsc = ctx.createOscillator();
      this.evMotorOsc.type = 'sine';
      this.evMotorOsc.frequency.value = 140;
      this.evHarmOsc = ctx.createOscillator();
      this.evHarmOsc.type = 'triangle';
      this.evHarmOsc.frequency.value = 280;
      this.evHarmGain = ctx.createGain();
      this.evHarmGain.gain.value = 0.42;
      this.evFilter = ctx.createBiquadFilter();
      this.evFilter.type = 'bandpass';
      this.evFilter.frequency.value = 720;
      this.evFilter.Q.value = 1.9;
      this.evGain = ctx.createGain();
      this.evGain.gain.value = 0;
      this.evMotorOsc.connect(this.evFilter);
      this.evHarmOsc.connect(this.evHarmGain);
      this.evHarmGain.connect(this.evFilter);
      this.evFilter.connect(this.evGain);
      this.evGain.connect(this.master);
      this.evMotorOsc.start();
      this.evHarmOsc.start();

      this.evInverterOsc = ctx.createOscillator();
      this.evInverterOsc.type = 'sine';
      this.evInverterOsc.frequency.value = 960;
      this.evInverterFilter = ctx.createBiquadFilter();
      this.evInverterFilter.type = 'bandpass';
      this.evInverterFilter.frequency.value = 2200;
      this.evInverterFilter.Q.value = 3.2;
      this.evInverterGain = ctx.createGain();
      this.evInverterGain.gain.value = 0;
      this.evInverterOsc.connect(this.evInverterFilter);
      this.evInverterFilter.connect(this.evInverterGain);
      this.evInverterGain.connect(this.master);
      this.evInverterOsc.start();

      this.turboOsc = ctx.createOscillator();
      this.turboOsc.type = 'sine';
      this.turboOsc.frequency.value = 920;
      this.turboGain = ctx.createGain();
      this.turboGain.gain.value = 0;
      const turboFilter = ctx.createBiquadFilter();
      turboFilter.type = 'bandpass';
      turboFilter.frequency.value = this.evoEv ? 2750 : 2100;
      turboFilter.Q.value = 2.8;
      this.turboOsc.connect(turboFilter);
      turboFilter.connect(this.turboGain);
      this.turboGain.connect(this.master);
      this.turboOsc.start();

      const buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
      this.noiseBuf = buf;

      const exSrc = ctx.createBufferSource();
      exSrc.buffer = buf;
      exSrc.loop = true;
      this.exFilter = ctx.createBiquadFilter();
      this.exFilter.type = 'bandpass';
      this.exFilter.frequency.value = 220;
      this.exFilter.Q.value = this.evoEv ? 2.2 : 1.6;
      this.exGain = ctx.createGain();
      this.exGain.gain.value = 0;
      exSrc.connect(this.exFilter);
      this.exFilter.connect(this.exGain);
      this.exGain.connect(this.master);
      exSrc.start();

      const tireSrc = ctx.createBufferSource();
      tireSrc.buffer = buf;
      tireSrc.loop = true;
      this.tireFilter = ctx.createBiquadFilter();
      this.tireFilter.type = 'bandpass';
      this.tireFilter.frequency.value = 1200;
      this.tireFilter.Q.value = 3.2;
      this.tireGain = ctx.createGain();
      this.tireGain.gain.value = 0;
      tireSrc.connect(this.tireFilter);
      this.tireFilter.connect(this.tireGain);
      this.tireGain.connect(this.master);
      tireSrc.start();

      const windSrc = ctx.createBufferSource();
      windSrc.buffer = buf;
      windSrc.loop = true;
      this.windFilter = ctx.createBiquadFilter();
      this.windFilter.type = 'lowpass';
      this.windFilter.frequency.value = 440;
      this.windGain = ctx.createGain();
      this.windGain.gain.value = 0;
      windSrc.connect(this.windFilter);
      this.windFilter.connect(this.windGain);
      this.windGain.connect(this.master);
      windSrc.start();
    }
    setVolume(v) {
      this.volume = clamp(v, 0, 1);
      if (this.master && this.ctx) {
        this.master.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.05);
      }
    }
    start() {
      this.init();
      this.running = true;
    }
    stop() {
      this.running = false;
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      this.engineGain.gain.setTargetAtTime(0, t, 0.08);
      this.subOscGain.gain.setTargetAtTime(0, t, 0.08);
      this.evGain.gain.setTargetAtTime(0, t, 0.07);
      this.evInverterGain.gain.setTargetAtTime(0, t, 0.07);
      this.exGain.gain.setTargetAtTime(0, t, 0.08);
      this.turboGain.gain.setTargetAtTime(0, t, 0.06);
      this.tireGain.gain.setTargetAtTime(0, t, 0.06);
      this.windGain.gain.setTargetAtTime(0, t, 0.08);
    }
    suspend() {
      if (this.ctx && this.ctx.state === 'running') this.ctx.suspend();
    }
    resume() {
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    }
    blowOff(boost) {
      if (!this.ctx || !this.running || boost < 0.22) return;
      const t = this.ctx.currentTime;
      if (t - this.lastBov < 0.24) return;
      this.lastBov = t;
      const pulses = this.evoEv ? 5 : 3;
      const gap = this.evoEv ? 0.052 : 0.065;
      const amt = clamp((boost / this.spec.maxBoost) * (this.evoEv ? 0.22 : 0.16), 0.05, 0.22);
      for (let i = 0; i < pulses; i++) {
        const ts = t + i * gap;
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuf;
        const f = this.ctx.createBiquadFilter();
        f.type = 'bandpass';
        f.frequency.setValueAtTime((this.evoEv ? 2850 : 2400) + boost * 680 - i * 310, ts);
        f.frequency.exponentialRampToValueAtTime(1020, ts + 0.075);
        f.Q.value = this.evoEv ? 5.6 : 3.8;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.001, ts);
        g.gain.linearRampToValueAtTime(amt * (1 - i * (this.evoEv ? 0.18 : 0.28)), ts + 0.008);
        g.gain.exponentialRampToValueAtTime(0.001, ts + (this.evoEv ? 0.068 : 0.09));
        src.connect(f);
        f.connect(g);
        g.connect(this.master);
        src.start(ts);
        src.stop(ts + 0.085);
      }
    }
    exhaustPop(intensity = 1) {
      if (!this.ctx || !this.running) return;
      const t = this.ctx.currentTime;
      if (t - this.lastPop < 0.07) return;
      this.lastPop = t;
      const k = clamp(intensity, 0.35, 1.35);
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const f = this.ctx.createBiquadFilter();
      f.type = this.evoEv ? 'bandpass' : 'lowpass';
      f.frequency.setValueAtTime((this.evoEv ? 1250 : 520) + Math.random() * 680, t);
      f.Q.value = this.evoEv ? 1.5 : 1.0;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime((this.evoEv ? 0.32 : 0.24) * k, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.001, t + (this.evoEv ? 0.11 : 0.095));
      src.connect(f);
      f.connect(g);
      g.connect(this.master);
      src.start(t);
      src.stop(t + 0.12);

      const thump = this.ctx.createOscillator();
      const tg = this.ctx.createGain();
      thump.type = 'sine';
      thump.frequency.setValueAtTime(this.evoEv ? 155 : 125, t);
      thump.frequency.exponentialRampToValueAtTime(40, t + 0.08);
      tg.gain.setValueAtTime((this.evoEv ? 0.26 : 0.22) * k, t);
      tg.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      thump.connect(tg);
      tg.connect(this.master);
      thump.start(t);
      thump.stop(t + 0.10);

      if (this.onPop) this.onPop(k);
    }
    shift(dir) {
      if (!this.ctx || !this.running) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = this.evoEv ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(dir > 0 ? (this.evoEv ? 150 : 96) : (this.evoEv ? 225 : 132), t);
      osc.frequency.exponentialRampToValueAtTime(dir > 0 ? 48 : 82, t + 0.10);
      g.gain.setValueAtTime(this.evoEv ? 0.28 : 0.28, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t);
      osc.stop(t + 0.13);
      this.exhaustPop(dir > 0 ? (this.evoEv ? 1.2 : 1.05) : 0.85);
    }
    impact(strength) {
      if (!this.ctx || !this.running) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(102, t);
      osc.frequency.exponentialRampToValueAtTime(28, t + 0.18);
      g.gain.setValueAtTime(clamp(strength * 0.045, 0.06, 0.36), t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t);
      osc.stop(t + 0.22);
    }
    update(dt, state) {
      if (!this.ctx || !this.running) return;
      const t = this.ctx.currentTime;
      const rpm = clamp(state.rpm, this.spec.idle, this.spec.redline + 200);
      const rpmNorm = clamp((rpm - this.spec.idle) / (this.spec.redline - this.spec.idle), 0, 1.05);
      const load = clamp(state.throttle, 0, 1);
      const spdNorm = clamp(state.speed / 72, 0, 1.25);

      // Evo 4G63 inline-4 firing pitch (2 * RPM / 60) vs V2 deeper V8/V10 growl (1.5 * RPM / 60)
      const mult = this.evoEv ? 2.0 : 1.5;
      const baseFreq = (rpm / 60) * mult * this.pitchScale;
      const highFactor = Math.pow(clamp(rpmNorm, 0, 1), 1.15) * (0.4 + 0.6 * load);
      for (const p of this.partials) {
        p.osc.frequency.setTargetAtTime(baseFreq * p.mult, t, 0.022);
        if (this.evoEv) {
          p.gain.gain.setTargetAtTime(p.baseLevel + p.screamBoost * highFactor, t, 0.03);
        }
      }
      this.subOsc.frequency.setTargetAtTime(Math.max(24, baseFreq * (this.evoEv ? 0.50 : 0.52)), t, 0.03);
      const subLevel = state.shifting
        ? 0.07
        : this.evoEv
          ? (0.14 + load * 0.14) * (1.0 - rpmNorm * 0.25)
          : (0.14 + load * 0.16 + (1 - rpmNorm) * 0.05);
      this.subOscGain.gain.setTargetAtTime(subLevel, t, 0.035);

      if (this.evoEv) {
        // Evo turbo rally inline-4 bark + futuristic high-voltage electric motor & inverter whine
        this.burbleLfo.frequency.setTargetAtTime(14 + rpmNorm * 58, t, 0.04);
        this.burbleDepth.gain.setTargetAtTime(0.19 - rpmNorm * 0.08, t, 0.04);

        this.subFilter.frequency.setTargetAtTime(175 + rpmNorm * 280 + load * 140, t, 0.035);
        this.subGain.gain.setTargetAtTime(0.68 - rpmNorm * 0.24, t, 0.04);

        this.growlFilter.frequency.setTargetAtTime(310 + rpmNorm * 950 + load * 360, t, 0.035);
        this.growlGain.gain.setTargetAtTime(0.64 + rpmNorm * 0.22, t, 0.04);

        this.barkFilter.frequency.setTargetAtTime(660 + Math.pow(rpmNorm, 1.08) * 3050 + load * 780, t, 0.035);
        this.barkGain.gain.setTargetAtTime(0.38 + rpmNorm * 0.42 + load * 0.18, t, 0.04);

        this.screamFilter.frequency.setTargetAtTime(840 + rpmNorm * 2300 + load * 440, t, 0.03);
        this.screamGain.gain.setTargetAtTime(0.14 + Math.pow(rpmNorm, 1.1) * 0.56 + load * 0.16, t, 0.035);

        // Electric drivetrain whine: scales smoothly with wheel speed + RPM + regen braking!
        const evDriveFrac = clamp(spdNorm * 0.65 + rpmNorm * 0.45, 0, 1.25);
        const evMotorHz = 115 + evDriveFrac * 1380;
        const regenAmt = state.braking && state.speed > 2 ? 0.85 : 0;
        const evActive = Math.max(load, regenAmt, spdNorm * 0.45);
        this.evMotorOsc.frequency.setTargetAtTime(evMotorHz, t, 0.025);
        this.evHarmOsc.frequency.setTargetAtTime(evMotorHz * 2.02, t, 0.025);
        this.evFilter.frequency.setTargetAtTime(380 + evDriveFrac * 2650, t, 0.03);
        this.evGain.gain.setTargetAtTime(0.018 + evActive * 0.145, t, 0.03);

        const invHz = 920 + evDriveFrac * 3150;
        this.evInverterOsc.frequency.setTargetAtTime(invHz, t, 0.025);
        this.evInverterFilter.frequency.setTargetAtTime(invHz, t, 0.03);
        this.evInverterGain.gain.setTargetAtTime(0.008 + evActive * 0.055, t, 0.03);
      } else {
        this.burbleLfo.frequency.setTargetAtTime(13 + rpmNorm * 42, t, 0.05);
        this.burbleDepth.gain.setTargetAtTime(0.20 - rpmNorm * 0.11, t, 0.05);

        this.subFilter.frequency.setTargetAtTime(140 + rpmNorm * 220 + load * 120, t, 0.04);
        this.growlFilter.frequency.setTargetAtTime(220 + rpmNorm * 460 + load * 260, t, 0.04);
        this.barkFilter.frequency.setTargetAtTime(420 + rpmNorm * 760 + load * 480, t, 0.04);
      }

      const engVol = state.shifting
        ? 0.09
        : (this.evoEv ? (0.20 + load * 0.24 + rpmNorm * 0.14) : (0.24 + load * 0.24 + rpmNorm * 0.12));
      this.engineGain.gain.setTargetAtTime(engVol, t, 0.025);

      this.exFilter.frequency.setTargetAtTime((this.evoEv ? 240 : 160) + rpmNorm * (this.evoEv ? 1250 : 320) + load * 360, t, 0.04);
      this.exGain.gain.setTargetAtTime((this.evoEv ? 0.025 : 0.02) + load * (this.evoEv ? 0.12 : 0.08) + rpmNorm * (this.evoEv ? 0.07 : 0.03), t, 0.04);

      const boostFrac = clamp(state.boost / this.spec.maxBoost, 0, 1);
      this.turboOsc.frequency.setTargetAtTime((this.evoEv ? 1150 : 880) + boostFrac * (this.evoEv ? 3100 : 2050) + rpm * 0.08, t, 0.04);
      this.turboGain.gain.setTargetAtTime(boostFrac * ((this.evoEv ? 0.022 : 0.008) + load * (this.evoEv ? 0.055 : 0.028)), t, 0.04);

      const tireLevel = clamp((state.slip - 0.12) * 0.24, 0, 0.18);
      this.tireGain.gain.setTargetAtTime(tireLevel, t, 0.04);
      this.tireFilter.frequency.setTargetAtTime(1100 + clamp(state.speed, 0, 50) * 14, t, 0.05);

      const wind = clamp(state.speed * state.speed / 2600, 0, 0.20);
      this.windGain.gain.setTargetAtTime(wind, t, 0.15);

      if (state.overrun > 0 && rpm > 3200 && Math.random() < dt * (this.evoEv ? 11.5 : 8.5)) {
        this.exhaustPop((this.evoEv ? 0.68 : 0.55) + Math.random() * 0.6);
      }
    }
  }

  // Wait for Mini Open City to boot
  const wait = setInterval(() => {
    if (!window.__city || !window.__city.drive?.car?.object) return;
    clearInterval(wait);
    initOstaraLineup(window.__city);
  }, 150);

  function initOstaraLineup(C) {
    const { T, scene, camera, world, rig, drive, shadowTex, parking, bounds, SpatialGrid } = C;
    const { Box, Mesh, Group, V, Quat, Cyl, StdMat, BasicMat, Plane, Cone, Color, BufGeom, BufAttr, CanvasTex, InstMesh, PointLight } = T;

    const colliderGrid = new SpatialGrid(world.colliders.filter(c => c[1] < 1.2));
    const dfHud = ensureDownforceHud();
    const dfValEl = dfHud.querySelector('.df-val');
    const dfFillEl = dfHud.querySelector('.df-fill');
    const dfWingEl = dfHud.querySelector('.df-wing');

    // Build 2.0 km East Express Tunnel at the East end of Central Avenue (x = 310 -> 2310, turnaround 2310 -> 2368)
    function buildTwoKmTunnel() {
      const grp = new Group();
      grp.name = 'TwoKmTunnel';
      const dummy = new Group();

      const makeSignTex = (title, sub, bg = '#065f46', border = '#ecfdf5') => {
        const cv = document.createElement('canvas');
        cv.width = 512;
        cv.height = 160;
        const g = cv.getContext('2d');
        g.fillStyle = bg;
        g.fillRect(0, 0, 512, 160);
        g.strokeStyle = border;
        g.lineWidth = 8;
        g.strokeRect(8, 8, 496, 144);
        g.fillStyle = '#ffffff';
        g.textAlign = 'center';
        g.font = '800 42px system-ui, sans-serif';
        g.fillText(title, 256, 72);
        g.fillStyle = '#fde68a';
        g.font = '700 28px system-ui, sans-serif';
        g.fillText(sub, 256, 122);
        return new CanvasTex(cv);
      };

      const asphaltMat = new StdMat({ color: '#1e242d', roughness: 0.88, metalness: 0.05 });
      const concreteMat = new StdMat({ color: '#7a8391', emissive: '#10151d', roughness: 0.86, metalness: 0.06 });
      const wallMat = new StdMat({ color: '#8f98a6', emissive: '#18202c', roughness: 0.82, metalness: 0.06 });
      const archMat = new StdMat({ color: '#262f3d', emissive: '#0e141e', roughness: 0.9, metalness: 0.08, side: 2 });
      const mountainMat = new StdMat({ color: '#3b453c', roughness: 0.96, metalness: 0.02 });
      const rockMat = new StdMat({ color: '#474e59', roughness: 0.94, metalness: 0.04 });
      const ledMat = new BasicMat({ color: '#e0f2fe', fog: false });
      const whiteLineMat = new BasicMat({ color: '#e2e8f0', fog: false });
      const yellowLineMat = new BasicMat({ color: '#facc15', fog: false });
      const orangeStripeMat = new BasicMat({ color: '#f97316', fog: false });
      const amberMat = new BasicMat({ color: '#fbbf24', fog: false });
      const redMat = new BasicMat({ color: '#ef4444', fog: false });
      const gantryMetalMat = new StdMat({ color: '#334155', roughness: 0.55, metalness: 0.5 });

      // 1. Mountain Hillside & Portal Framing (x = 309..395)
      for (const side of [-1, 1]) {
        const ridge = new Mesh(new Box(86, 20, 38), mountainMat);
        ridge.position.set(354, 9.8, side * 30.2);
        grp.add(ridge);
        const crest = new Mesh(new Box(64, 14, 24), rockMat);
        crest.position.set(350, 17, side * 24);
        grp.add(crest);
      }
      const overRidge = new Mesh(new Box(82, 16, 44), mountainMat);
      overRidge.position.set(355, 16.5, 0);
      grp.add(overRidge);
      const portalFace = new Mesh(new Box(8, 10.4, 26), rockMat);
      portalFace.position.set(313, 5.2, 0);
      // Carve portal opening illusion via outer frame pillars + overhead header
      portalFace.position.set(314, 11.4, 0);
      grp.add(portalFace);

      for (const side of [-1, 1]) {
        const pillar = new Mesh(new Box(8, 7.6, 2.6), concreteMat);
        pillar.position.set(312, 3.8, side * 11.3);
        grp.add(pillar);
        const beacon = new Mesh(new Box(0.5, 0.7, 0.7), amberMat);
        beacon.position.set(307.9, 5.6, side * 10.4);
        grp.add(beacon);
      }
      const portalLintel = new Mesh(new Box(8.4, 2.8, 25.2), concreteMat);
      portalLintel.position.set(312, 7.7, 0);
      grp.add(portalLintel);

      // Overhead Highway Gantry before entrance (x = 294)
      for (const side of [-1, 1]) {
        const post = new Mesh(new Cyl(0.28, 0.32, 7.6, 10), gantryMetalMat);
        post.position.set(294, 3.8, side * 11.1);
        grp.add(post);
      }
      const crossBeam = new Mesh(new Box(0.55, 0.55, 22.8), gantryMetalMat);
      crossBeam.position.set(294, 7.4, 0);
      grp.add(crossBeam);

      const portalSignTex = makeSignTex('EAST EXPRESS TUNNEL', 'LENGTH 2.0 KM · ALL CARS');
      const portalSignMat = new BasicMat({ map: portalSignTex, fog: false });
      const portalSign = new Mesh(new Plane(11.5, 3.4), portalSignMat);
      portalSign.position.set(293.65, 7.3, 0);
      portalSign.rotation.y = -Math.PI / 2;
      grp.add(portalSign);

      // 2. Main 2,000 m Tunnel Roadbed, Curbs, Barriers, Walls & Arched Vault (x = 310 -> 2310)
      const TUN_LEN = 2000;
      const TUN_MID_X = 310 + TUN_LEN * 0.5; // 1310

      const roadSlab = new Mesh(new Box(TUN_LEN, 0.16, 20.2), asphaltMat);
      roadSlab.position.set(TUN_MID_X, -0.07, 0);
      roadSlab.receiveShadow = true;
      grp.add(roadSlab);

      for (const side of [-1, 1]) {
        const walkway = new Mesh(new Box(TUN_LEN, 0.24, 1.5), concreteMat);
        walkway.position.set(TUN_MID_X, 0.11, side * 10.75);
        grp.add(walkway);

        const jersey = new Mesh(new Box(TUN_LEN, 0.92, 0.52), concreteMat);
        jersey.position.set(TUN_MID_X, 0.46, side * 10.15);
        grp.add(jersey);

        const wall = new Mesh(new Box(TUN_LEN, 5.4, 0.6), wallMat);
        wall.position.set(TUN_MID_X, 2.7, side * 11.45);
        grp.add(wall);

        const stripe = new Mesh(new Box(TUN_LEN, 0.16, 0.08), orangeStripeMat);
        stripe.position.set(TUN_MID_X, 1.45, side * 11.12);
        grp.add(stripe);

        const edgeLine = new Mesh(new Box(TUN_LEN, 0.02, 0.22), whiteLineMat);
        edgeLine.position.set(TUN_MID_X, 0.015, side * 8.8);
        grp.add(edgeLine);
      }

      // Flattened curved concrete vault roof spanning full 2,000 m (1 draw call)
      const vaultGeo = new Cyl(11.55, 11.55, TUN_LEN, 20, 1, true, 0, Math.PI);
      const vault = new Mesh(vaultGeo, archMat);
      vault.rotation.z = Math.PI / 2;
      vault.position.set(TUN_MID_X, 3.2, 0);
      vault.scale.set(1, 0.38, 1);
      grp.add(vault);

      // 3. Instanced Tunnel Details across all 2 km (silky 120 FPS performance)
      const ribCount = 81; // Every 25 m
      const ribColGeo = new Box(0.55, 4.4, 0.45);
      const ribTopGeo = new Box(0.6, 0.55, 22.4);
      const ribLeft = new InstMesh(ribColGeo, concreteMat, ribCount);
      const ribRight = new InstMesh(ribColGeo, concreteMat, ribCount);
      const ribTop = new InstMesh(ribTopGeo, concreteMat, ribCount);
      for (let i = 0; i < ribCount; i++) {
        const rx = 310 + i * 25;
        dummy.position.set(rx, 2.2, -10.95); dummy.updateMatrix(); ribLeft.setMatrixAt(i, dummy.matrix);
        dummy.position.set(rx, 2.2, 10.95);  dummy.updateMatrix(); ribRight.setMatrixAt(i, dummy.matrix);
        dummy.position.set(rx, 7.15, 0);     dummy.updateMatrix(); ribTop.setMatrixAt(i, dummy.matrix);
      }
      grp.add(ribLeft, ribRight, ribTop);

      // Overhead LED strips every 20 m (100 fixtures x 2 lanes)
      const ledCount = 100;
      const ledGeo = new Box(6.4, 0.14, 0.48);
      const ledL = new InstMesh(ledGeo, ledMat, ledCount);
      const ledR = new InstMesh(ledGeo, ledMat, ledCount);
      for (let i = 0; i < ledCount; i++) {
        const lx = 320 + i * 20;
        dummy.position.set(lx, 7.22, -4.3); dummy.updateMatrix(); ledL.setMatrixAt(i, dummy.matrix);
        dummy.position.set(lx, 7.22, 4.3);  dummy.updateMatrix(); ledR.setMatrixAt(i, dummy.matrix);
      }
      grp.add(ledL, ledR);

      // Dashed yellow center highway dividers every 10 m (200 dashes)
      const dashCount = 200;
      const dashGeo = new Box(4.5, 0.02, 0.24);
      const dashes = new InstMesh(dashGeo, yellowLineMat, dashCount);
      for (let i = 0; i < dashCount; i++) {
        dummy.position.set(315 + i * 10, 0.015, 0);
        dummy.updateMatrix();
        dashes.setMatrixAt(i, dummy.matrix);
      }
      grp.add(dashes);

      // Glowing wall cat's-eye reflectors every 20 m (amber/red)
      const refCount = 100;
      const refGeo = new Box(0.28, 0.18, 0.12);
      const refL = new InstMesh(refGeo, redMat, refCount);
      const refR = new InstMesh(refGeo, amberMat, refCount);
      for (let i = 0; i < refCount; i++) {
        const rx = 320 + i * 20;
        dummy.position.set(rx, 0.85, -9.88); dummy.updateMatrix(); refL.setMatrixAt(i, dummy.matrix);
        dummy.position.set(rx, 0.85, 9.88);  dummy.updateMatrix(); refR.setMatrixAt(i, dummy.matrix);
      }
      grp.add(refL, refR);

      // Ceiling Jet Ventilation Turbines every 125 m (16 pairs)
      const fanCount = 16;
      const fanGeo = new Cyl(0.45, 0.45, 2.6, 10);
      const fanL = new InstMesh(fanGeo, gantryMetalMat, fanCount);
      const fanR = new InstMesh(fanGeo, gantryMetalMat, fanCount);
      dummy.rotation.set(0, 0, Math.PI / 2);
      for (let i = 0; i < fanCount; i++) {
        const fx = 370 + i * 125;
        dummy.position.set(fx, 6.45, -2.1); dummy.updateMatrix(); fanL.setMatrixAt(i, dummy.matrix);
        dummy.position.set(fx, 6.45, 2.1);  dummy.updateMatrix(); fanR.setMatrixAt(i, dummy.matrix);
      }
      dummy.rotation.set(0, 0, 0);
      grp.add(fanL, fanR);

      // Backlit Distance Milestone Plaques every 250 m (250 m -> 2.0 KM)
      for (let d = 250; d <= 2000; d += 250) {
        const px = 310 + d;
        const label = d >= 1000 ? (d / 1000).toFixed(d % 1000 === 0 ? 1 : 2) + ' KM' : d + ' M';
        const rem = 2000 - d;
        const sub = rem === 0 ? 'TUNNEL END · TURNAROUND' : rem + ' M TO TURNAROUND';
        const signTex = makeSignTex(label, sub, '#0c4a6e', '#bae6fd');
        const plaque = new Mesh(new Plane(4.6, 1.45), new BasicMat({ map: signTex, fog: false }));
        plaque.position.set(px, 3.6, 10.9);
        plaque.rotation.y = Math.PI;
        grp.add(plaque);
      }

      // 4. 2.0 KM Turnaround Subterranean Hall (x = 2310 -> 2368, z = -22.8 -> +22.8)
      const hallFloor = new Mesh(new Box(58, 0.16, 46), asphaltMat);
      hallFloor.position.set(2339, -0.07, 0);
      hallFloor.receiveShadow = true;
      grp.add(hallFloor);

      const hallCeil = new Mesh(new Box(58, 0.6, 46.5), archMat);
      hallCeil.position.set(2339, 9.2, 0);
      grp.add(hallCeil);

      for (const side of [-1, 1]) {
        const hWall = new Mesh(new Box(58, 9.2, 0.8), wallMat);
        hWall.position.set(2339, 4.6, side * 22.9);
        grp.add(hWall);
        const hStripe = new Mesh(new Box(58, 0.22, 0.1), orangeStripeMat);
        hStripe.position.set(2339, 1.5, side * 22.42);
        grp.add(hStripe);
      }
      const endWall = new Mesh(new Box(1.0, 9.2, 46.5), wallMat);
      endWall.position.set(2367.5, 4.6, 0);
      grp.add(endWall);
      const endChevron = new Mesh(new Box(0.15, 0.35, 44), redMat);
      endChevron.position.set(2366.9, 1.5, 0);
      grp.add(endChevron);

      const endBannerTex = makeSignTex('2.0 KM · TURNAROUND', 'WESTBOUND RETURN TO CITY', '#7f1d1d', '#fecaca');
      const endBanner = new Mesh(new Plane(15, 4.4), new BasicMat({ map: endBannerTex, fog: false }));
      endBanner.position.set(2366.8, 4.8, 0);
      endBanner.rotation.y = -Math.PI / 2;
      grp.add(endBanner);

      // Turnaround ceiling LED grid
      for (let gx = 2320; gx <= 2358; gx += 12) {
        for (const gz of [-12, 0, 12]) {
          const panel = new Mesh(new Box(6.0, 0.16, 1.2), ledMat);
          panel.position.set(gx, 8.82, gz);
          grp.add(panel);
        }
      }

      // Central illuminated roundabout monument island (x = 2338, z = 0)
      const islandBase = new Mesh(new Cyl(3.6, 3.8, 0.45, 24), concreteMat);
      islandBase.position.set(2338, 0.22, 0);
      grp.add(islandBase);
      const islandCore = new Mesh(new Cyl(1.2, 1.5, 3.4, 16), gantryMetalMat);
      islandCore.position.set(2338, 1.9, 0);
      grp.add(islandCore);
      const islandRing = new Mesh(new Cyl(3.55, 3.55, 0.18, 24), amberMat);
      islandRing.position.set(2338, 0.46, 0);
      grp.add(islandRing);
      const islandBeacon = new Mesh(new Cone(0.85, 1.5, 6), ledMat);
      islandBeacon.position.set(2338, 4.1, 0);
      grp.add(islandBeacon);
 
      // Overhead tunnel illumination lamps (brightens tunnel interior and passing vehicles)
      if (PointLight) {
        for (const lx of [380, 720, 1080, 1440, 1800, 2120, 2338]) {
          const pLight = new PointLight(0xffeedd, 2.5, 110, 1.2);
          pLight.position.set(lx, 6.8, 0);
          grp.add(pLight);
        }
      }

      scene.add(grp);
      return grp;
    }

    buildTwoKmTunnel();

    // Procedural woven carbon-fiber CanvasTexture shared cleanly across aero kits
    function makeCarbonTex() {
      const cv = document.createElement('canvas');
      cv.width = 64;
      cv.height = 64;
      const g = cv.getContext('2d');
      g.fillStyle = '#14171e';
      g.fillRect(0, 0, 64, 64);
      for (let y = 0; y < 64; y += 8) {
        for (let x = 0; x < 64; x += 8) {
          const odd = ((x + y) / 8) % 2 === 0;
          g.fillStyle = odd ? '#202630' : '#101319';
          g.fillRect(x, y, 7, 4);
          g.fillStyle = odd ? '#181c24' : '#252c38';
          g.fillRect(x, y + 4, 7, 3);
        }
      }
      const tex = new CanvasTex(cv);
      tex.wrapS = 1000;
      tex.wrapT = 1000;
      tex.repeat.set(8, 8);
      return tex;
    }
    const carbonTex = makeCarbonTex();

    // Helper: builds a double-sided lofted BufferGeometry from cross-section rings
    function makeLoftedMesh(rings, mat, name) {
      const nSec = rings.length;
      const nPts = rings[0].length;
      const positions = [];
      const uvs = [];
      const indices = [];
      for (let i = 0; i < nSec; i++) {
        for (let j = 0; j < nPts; j++) {
          const p = rings[i][j];
          positions.push(p[0], p[1], p[2]);
          uvs.push(i / Math.max(1, nSec - 1), j / Math.max(1, nPts - 1));
        }
      }
      for (let i = 0; i < nSec - 1; i++) {
        for (let j = 0; j < nPts; j++) {
          const jn = (j + 1) % nPts;
          const a = i * nPts + j;
          const b = (i + 1) * nPts + j;
          const c = (i + 1) * nPts + jn;
          const d = i * nPts + jn;
          indices.push(a, b, c, a, c, d);
        }
      }
      const capEnd = (secIdx, flip) => {
        const ring = rings[secIdx];
        let cx = 0, cy = 0, cz = 0;
        for (const p of ring) { cx += p[0]; cy += p[1]; cz += p[2]; }
        cx /= nPts; cy /= nPts; cz /= nPts;
        const ci = positions.length / 3;
        positions.push(cx, cy, cz);
        uvs.push(0.5, 0.5);
        const base = secIdx * nPts;
        for (let j = 0; j < nPts; j++) {
          const jn = (j + 1) % nPts;
          if (flip) indices.push(ci, base + jn, base + j);
          else indices.push(ci, base + j, base + jn);
        }
      };
      capEnd(0, true);
      capEnd(nSec - 1, false);
      const geo = new BufGeom();
      geo.setAttribute('position', new BufAttr(new Float32Array(positions), 3));
      geo.setAttribute('uv', new BufAttr(new Float32Array(uvs), 2));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      const mesh = new Mesh(geo, mat);
      mesh.name = name;
      return mesh;
    }

    const V2_SPEC = {
      mass: 1470,
      inertia: 2220,
      a: 1.50,
      b: 0.96,
      trackHalf: 0.80,
      cgHeight: 0.45,
      wheelRadius: 0.355,
      wheelInertia: 2.35,
      gears: [4.35, 2.82, 2.02, 1.54, 1.24, 1.02, 0.85, 0.71],
      reverse: 3.45,
      final: 3.72,
      efficiency: 0.93,
      idle: 820,
      redline: 8200,
      maxBoost: 1.35,
      boostSurge: 0.36,
      torque: [
        [0, 260], [1000, 325], [2000, 410], [3200, 465],
        [4800, 495], [6400, 480], [7400, 445], [8200, 385],
      ],
      cdA: 0.64,
      rollCoef: 0.0115,
      downforce: 0.34,
      brakeForce: 21500,
      brakeBias: 0.62,
      gripFront: 1.24,
      gripRear: 1.38,
      maxLock: 0.54,
      lockSpeedFactor: 1.02,
      lockFloor: 0.048,
      steerInRate: 3.0,
      steerOutRate: 5.6,
      rearSteerLow: 0,
      rearSteerHigh: 0,
      halfWidth: 0.96,
      frontLen: 2.62,
      rearLen: 2.18,
      springK: 165,
      damperC: 16.5,
      hpScale: 1.0,
      driftFactor: 0,
    };

    const V3_SPEC = {
      mass: 1310,
      inertia: 1900,
      a: 1.50,
      b: 0.96,
      trackHalf: 0.80,
      cgHeight: 0.42,
      wheelRadius: 0.355,
      wheelInertia: 2.15,
      gears: [4.65, 3.12, 2.26, 1.72, 1.36, 1.11, 0.92, 0.77],
      reverse: 3.55,
      final: 3.88,
      efficiency: 0.95,
      idle: 900,
      redline: 9000,
      maxBoost: 1.85,
      boostSurge: 0.44,
      torque: [
        [0, 310], [1000, 375], [2200, 465], [3600, 535],
        [5400, 565], [7000, 550], [8200, 515], [9000, 455],
      ],
      cdA: 0.54,
      rollCoef: 0.0105,
      downforce: 0.72,
      brakeForce: 26500,
      brakeBias: 0.61,
      gripFront: 1.62,
      gripRear: 1.82,
      maxLock: 0.68,          // ~39 deg center (~45 deg inner Ackermann) — turns sharper & farther than V2
      lockSpeedFactor: 1.52,
      lockFloor: 0.115,
      steerInRate: 4.4,
      steerOutRate: 7.6,
      rearSteerLow: -0.15,    // Active rear-axle counter-steering for tight turning radius
      rearSteerHigh: 0.04,
      halfWidth: 0.96,
      frontLen: 2.62,
      rearLen: 2.18,
      springK: 195,
      damperC: 18.5,
      hpScale: 1.0,
      driftFactor: 0,
    };

    const VARIANT_CFGS = [
      {
        id: 'v2',
        name: 'Ostara GT V2',
        buttonLabel: 'DRIVE V2',
        targetClass: 'v2-target',
        toastStart: 'Ostara GT V2 started',
        spec: V2_SPEC,
        pitchScale: 1.0,
        soundMode: 'growl',
        paintColor: '#1d529b',
        alloyColor: '#444f60',
        caliperColor: '#ea580c',
        accentColor: '#ea580c',
        accentEmissive: '#7c2d12',
        beaconColor: 0xffa726,
        customHood: false,
        piercedSideGrilles: false,
        activeWing: false,
        downforceMeter: false,
        spawnCandidates: [
          [parking.x + 3.9, parking.z],
          [parking.x - 3.9, parking.z],
          [parking.x + 3.4, parking.z - 5.4],
          [parking.x - 3.4, parking.z - 5.4],
        ],
      },
      {
        id: 'v3',
        name: 'Ostara GT V3',
        buttonLabel: 'DRIVE V3',
        targetClass: 'v3-target',
        toastStart: 'Ostara GT V3 Evo-Electric started',
        spec: V3_SPEC,
        pitchScale: 1.0,
        soundMode: 'evo_ev',
        paintColor: '#d81e35',
        alloyColor: '#363d4a',
        caliperColor: '#ef4444',
        accentColor: '#ff2e2e',
        accentEmissive: '#991b1b',
        beaconColor: 0xff3b30,
        customHood: true,
        piercedSideGrilles: true,
        activeWing: true,
        downforceMeter: true,
        spawnCandidates: [
          [parking.x - 3.9, parking.z],
          [parking.x + 7.8, parking.z],
          [parking.x - 7.8, parking.z],
          [parking.x - 3.4, parking.z - 5.4],
          [parking.x + 3.4, parking.z - 5.4],
        ],
      },
    ];

    const variants = [];
    const ptr = { current: null };

    function findSpawnSpot(candidates, occupiedSpots) {
      for (const [cx, cz] of candidates) {
        let blocked = false;
        for (const occ of occupiedSpots) {
          if (Math.hypot(cx - occ.x, cz - occ.z) < 3.1) {
            blocked = true;
            break;
          }
        }
        if (blocked) continue;
        for (const box of colliderGrid.near(cx, cz, 4)) {
          if (cx > box[0] - 1.7 && cx < box[3] + 1.7 && cz > box[2] - 2.7 && cz < box[5] + 2.7) {
            blocked = true;
            break;
          }
        }
        if (!blocked) return { x: cx, z: cz, heading: parking.heading };
      }
      const [fx, fz] = candidates[0];
      return { x: fx, z: fz, heading: parking.heading };
    }

    function createOstaraVariant(cfg, initialSpawn) {
      const SPEC = cfg.spec;
      const WHEELBASE = SPEC.a + SPEC.b;

      function sampleTorque(rpm, boost) {
        const t = SPEC.torque;
        let base = t[t.length - 1][1];
        if (rpm < t[t.length - 1][0]) {
          let i = 0;
          while (i < t.length - 2 && rpm > t[i + 1][0]) i++;
          base = t[i][1] + (t[i + 1][1] - t[i][1]) * (rpm - t[i][0]) / (t[i + 1][0] - t[i][0]);
        }
        const boostMult = 1 + (boost / SPEC.maxBoost) * SPEC.boostSurge;
        return base * boostMult * (SPEC.hpScale ?? 1);
      }

      // Clone full-size Ostara GT cleanly with explicit Euler orientation
      // (avoids clone() converting Ry(PI) quaternion to Euler(-PI, 0, -PI)!)
      const carRoot = drive.car.object.clone(true);
      carRoot.name = 'ostara_' + cfg.id;
      carRoot.position.set(initialSpawn.x, 0, initialSpawn.z);
      carRoot.rotation.set(0, initialSpawn.heading, 0);
      scene.add(carRoot);

      const chassis = carRoot.children.find(c => c.isGroup || c.type === 'Group') || carRoot;
      const lamps = {};
      let bodyPaintMat = null;

      const matCache = new Map();
      carRoot.traverse(o => {
        if (!o.isMesh || !o.material) return;
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        const cloned = mats.map(m => {
          if (matCache.has(m)) {
            const cached = matCache.get(m);
            if (cached.name === 'Glass') o.renderOrder = 2;
            return cached;
          }
          const c = m.clone();
          matCache.set(m, c);
          if (c.name === 'Paint') {
            c.color = new Color(cfg.paintColor);
            c.metalness = 0.50;
            c.roughness = 0.22;
            c.envMapIntensity = 1.7;
            bodyPaintMat = c;
          } else if (c.name === 'Trim') {
            c.color = new Color('#242a34');
            c.roughness = 0.38;
            c.metalness = 0.40;
            c.envMapIntensity = 1.2;
          } else if (c.name === 'Alloy') {
            c.color = new Color(cfg.alloyColor);
            c.metalness = 0.70;
            c.roughness = 0.28;
            c.envMapIntensity = 1.5;
          } else if (c.name === 'Caliper') {
            c.color = new Color(cfg.caliperColor);
            c.metalness = 0.45;
            c.roughness = 0.30;
            c.envMapIntensity = 1.1;
          } else if (c.name === 'Glass') {
            c.transparent = true;
            c.depthWrite = false;
            c.envMapIntensity = 1.0;
            o.renderOrder = 2;
          } else if (c.name && c.name.startsWith('Lamp_')) {
            c.envMapIntensity = 0.9;
            lamps[c.name.slice(5)] = c;
          } else {
            c.envMapIntensity = 0.9;
          }
          return c;
        });
        o.material = Array.isArray(o.material) ? cloned : cloned[0];
      });

      const carbonMat = new StdMat({
        color: '#1b202a',
        map: carbonTex,
        metalness: 0.48,
        roughness: 0.26,
        envMapIntensity: 1.35,
        side: 2,
      });
      const doublePaintMat = new StdMat({
        color: cfg.paintColor,
        metalness: 0.50,
        roughness: 0.22,
        envMapIntensity: 1.7,
        side: 2,
      });
      const accentMat = new StdMat({
        color: cfg.accentColor,
        metalness: 0.55,
        roughness: 0.28,
        emissive: cfg.accentEmissive,
        emissiveIntensity: 0.28,
      });
      const airbrakeLedMat = new StdMat({
        color: '#ef4444',
        emissive: '#ff1f1f',
        emissiveIntensity: 0.25,
        roughness: 0.2,
      });
      const titaniumMat = new StdMat({
        color: '#9aa3b2',
        metalness: 0.92,
        roughness: 0.20,
        envMapIntensity: 1.55,
      });
      const burntTipMat = new StdMat({
        color: '#3b679e',
        metalness: 0.94,
        roughness: 0.20,
        emissive: '#1e3a8a',
        emissiveIntensity: 0.12,
      });
      const darkBoreMat = new BasicMat({ color: '#040507' });

      const aeroGroup = new Group();
      aeroGroup.name = cfg.id.toUpperCase() + '_AeroKit';
      chassis.add(aeroGroup);

      // 1. REAR WING (Static Swan-Neck on V2 OR Active Hydraulic Airbrake Wing on V3)
      const airfoilPts = [
        [0.155,  0.004], [0.115,  0.028], [0.045,  0.036], [-0.045, 0.028],
        [-0.145, 0.012], [-0.165, 0.022], [-0.165, 0.002], [-0.065, -0.004],
        [0.035, -0.008], [0.120, -0.006],
      ];
      const wingSpanStations = [-0.98, -0.78, -0.45, 0, 0.45, 0.78, 0.98];
      const flapPts = [
        [0.055,  0.006], [0.015,  0.016], [-0.055, 0.022],
        [-0.060, 0.008], [0.010,  0.001], [0.052, -0.002],
      ];

      let activeWingLiftGrp = null;
      let activeWingPitchGrp = null;
      const hydraulicPistons = [];

      if (cfg.activeWing) {
        const wingBase = new Group();
        wingBase.name = 'V3_ActiveWingBase';
        aeroGroup.add(wingBase);

        // Twin fixed rear-deck actuator housings & outer hydraulic cylinder barrels
        for (const side of [-1, 1]) {
          const px = side * 0.38;
          const baseFoot = new Mesh(new T.Box(0.064, 0.06, 0.20), carbonMat);
          baseFoot.position.set(px, 0.94, -1.80);
          wingBase.add(baseFoot);

          const barrel = new Mesh(new Cyl(0.024, 0.028, 0.22, 14), carbonMat);
          barrel.position.set(px, 1.03, -1.84);
          barrel.rotation.x = -0.26;
          wingBase.add(barrel);

          // Telescoping chrome/titanium hydraulic piston rod driven by wingLift
          const piston = new Mesh(new Cyl(0.014, 0.014, 0.26, 12), titaniumMat);
          piston.position.set(px, 1.12, -1.88);
          piston.rotation.x = -0.26;
          wingBase.add(piston);
          hydraulicPistons.push({ mesh: piston, baseY: 1.12, baseZ: -1.88 });
        }

        // Articulated lifting + pitching wing assembly pivoted at spar hinge (0, 1.22, -1.94)
        activeWingLiftGrp = new Group();
        activeWingLiftGrp.name = 'V3_WingLift';
        activeWingLiftGrp.position.set(0, 1.22, -1.94);
        aeroGroup.add(activeWingLiftGrp);

        activeWingPitchGrp = new Group();
        activeWingPitchGrp.name = 'V3_WingPitch';
        activeWingLiftGrp.add(activeWingPitchGrp);

        // Wing main plane & upper airbrake flap relative to hinge (0, 1.22, -1.94)
        const mainRings = wingSpanStations.map(x => {
          const t = Math.abs(x) / 0.98;
          const chordScale = 1 - t * 0.12;
          const dihedralY = t * t * 0.032;
          const sweepZ = -t * 0.055;
          const aoa = 0.16;
          const ca = Math.cos(aoa), sa = Math.sin(aoa);
          return airfoilPts.map(([pz, py]) => {
            const sz = pz * chordScale;
            const sy = py * chordScale;
            const rz = sz * ca + sy * sa;
            const ry = -sz * sa + sy * ca;
            return [x, 0.015 + dihedralY + ry, -0.07 + sweepZ + rz];
          });
        });
        activeWingPitchGrp.add(makeLoftedMesh(mainRings, carbonMat, 'V3_WingMainPlane'));

        const flapRings = [-0.96, -0.5, 0, 0.5, 0.96].map(x => {
          const t = Math.abs(x) / 0.96;
          const dihedralY = t * t * 0.032;
          const sweepZ = -t * 0.055;
          const aoa = 0.34;
          const ca = Math.cos(aoa), sa = Math.sin(aoa);
          return flapPts.map(([pz, py]) => {
            const rz = pz * ca + py * sa;
            const ry = -pz * sa + py * ca;
            return [x, 0.088 + dihedralY + ry, -0.165 + sweepZ + rz];
          });
        });
        activeWingPitchGrp.add(makeLoftedMesh(flapRings, carbonMat, 'V3_WingFlap'));

        // Active airbrake LED strip along upper flap trailing edge
        const ledBar = new Mesh(new T.Box(1.88, 0.012, 0.018), airbrakeLedMat);
        ledBar.position.set(0, 0.118, -0.232);
        activeWingPitchGrp.add(ledBar);

        for (const side of [-1, 1]) {
          const px = side * 0.38;
          // Swan-neck hook clamping wing cleanly down onto hinge yoke
          const yoke = new Mesh(new T.Box(0.058, 0.075, 0.16), titaniumMat);
          yoke.position.set(px, 0.03, -0.03);
          yoke.rotation.x = 0.14;
          activeWingPitchGrp.add(yoke);

          const ex = side * 0.99;
          const eHalf = 0.015;
          const endPts = [
            [-0.085,  0.04],
            [ 0.155, -0.01],
            [ 0.185, -0.29],
            [-0.055, -0.32],
            [-0.125, -0.18],
          ];
          const endRings = [
            endPts.map(([ey, ez]) => [ex - eHalf, ey, ez]),
            endPts.map(([ey, ez]) => [ex + eHalf, ey, ez]),
          ];
          activeWingPitchGrp.add(makeLoftedMesh(endRings, carbonMat, 'V3_WingEndplate_' + side));

          const epTrim = new Mesh(new T.Box(0.034, 0.24, 0.018), accentMat);
          epTrim.position.set(ex, 0.065, -0.305);
          epTrim.rotation.x = -0.11;
          activeWingPitchGrp.add(epTrim);
        }
      } else {
        // V2 Fixed Swan-Neck Rear Wing
        const wingGroup = new Group();
        wingGroup.name = 'V2_RearWing';
        aeroGroup.add(wingGroup);

        const mainRings = wingSpanStations.map(x => {
          const t = Math.abs(x) / 0.98;
          const chordScale = 1 - t * 0.14;
          const dihedralY = t * t * 0.035;
          const sweepZ = -t * 0.055;
          const aoa = 0.19;
          const ca = Math.cos(aoa), sa = Math.sin(aoa);
          return airfoilPts.map(([pz, py]) => {
            const sz = pz * chordScale;
            const sy = py * chordScale;
            const rz = sz * ca + sy * sa;
            const ry = -sz * sa + sy * ca;
            return [x, 1.245 + dihedralY + ry, -2.015 + sweepZ + rz];
          });
        });
        wingGroup.add(makeLoftedMesh(mainRings, carbonMat, 'Wing_MainPlane'));

        const flapRings = [-0.96, -0.5, 0, 0.5, 0.96].map(x => {
          const t = Math.abs(x) / 0.96;
          const dihedralY = t * t * 0.035;
          const sweepZ = -t * 0.055;
          const aoa = 0.38;
          const ca = Math.cos(aoa), sa = Math.sin(aoa);
          return flapPts.map(([pz, py]) => {
            const rz = pz * ca + py * sa;
            const ry = -pz * sa + py * ca;
            return [x, 1.325 + dihedralY + ry, -2.11 + sweepZ + rz];
          });
        });
        wingGroup.add(makeLoftedMesh(flapRings, carbonMat, 'Wing_Flap'));

        const stripe = new Mesh(new T.Box(1.92, 0.012, 0.016), accentMat);
        stripe.position.set(0, 1.356, -2.175);
        wingGroup.add(stripe);

        for (const side of [-1, 1]) {
          const px = side * 0.38;
          const wHalf = 0.018;
          const spine = [
            [0.91, -1.78, 0.095],
            [1.04, -1.80, 0.088],
            [1.18, -1.84, 0.078],
            [1.29, -1.89, 0.068],
            [1.34, -1.97, 0.058],
            [1.31, -2.04, 0.052],
          ];
          const pylonRings = spine.map(([cy, cz, chord]) => [
            [px - wHalf, cy, cz + chord],
            [px - wHalf, cy, cz - chord],
            [px + wHalf, cy, cz - chord],
            [px + wHalf, cy, cz + chord],
          ]);
          wingGroup.add(makeLoftedMesh(pylonRings, carbonMat, 'Wing_SwanNeck_' + side));

          const pad = new Mesh(new T.Box(0.056, 0.022, 0.145), titaniumMat);
          pad.position.set(px, 1.292, -2.03);
          pad.rotation.x = 0.18;
          wingGroup.add(pad);

          const ex = side * 0.99;
          const eHalf = 0.014;
          const endPts = [
            [1.135, -1.90],
            [1.395, -1.95],
            [1.425, -2.23],
            [1.185, -2.26],
            [1.105, -2.14],
          ];
          const endRings = [
            endPts.map(([ey, ez]) => [ex - eHalf, ey, ez]),
            endPts.map(([ey, ez]) => [ex + eHalf, ey, ez]),
          ];
          wingGroup.add(makeLoftedMesh(endRings, carbonMat, 'Wing_Endplate_' + side));

          const epTrim = new Mesh(new T.Box(0.032, 0.24, 0.018), accentMat);
          epTrim.position.set(ex, 1.305, -2.248);
          epTrim.rotation.x = -0.11;
          wingGroup.add(epTrim);
        }
      }

      // 2. WIDE CARBON REAR DIFFUSER + 6 STRAKES + QUAD TITANIUM EXHAUSTS
      const diffuserBase = new Mesh(new T.Box(1.56, 0.055, 0.42), carbonMat);
      diffuserBase.position.set(0, 0.245, -1.91);
      diffuserBase.rotation.x = 0.16;
      aeroGroup.add(diffuserBase);

      for (const fx of [-0.68, -0.42, -0.16, 0.16, 0.42, 0.68]) {
        const fin = new Mesh(new T.Box(0.024, 0.175, 0.36), carbonMat);
        fin.position.set(fx, 0.275, -1.95);
        fin.rotation.x = 0.18;
        aeroGroup.add(fin);
        const fTrim = new Mesh(new T.Box(0.026, 0.014, 0.20), accentMat);
        fTrim.position.set(fx, 0.205, -2.01);
        aeroGroup.add(fTrim);
      }

      const exhaustFlames = [];
      for (const ex of [-0.56, -0.40, 0.40, 0.56]) {
        const pipe = new Mesh(new Cyl(0.056, 0.056, 0.18, 18), titaniumMat);
        pipe.rotation.x = Math.PI / 2;
        pipe.position.set(ex, 0.365, -2.06);
        aeroGroup.add(pipe);

        const lip = new Mesh(new Cyl(0.060, 0.058, 0.035, 18), burntTipMat);
        lip.rotation.x = Math.PI / 2;
        lip.position.set(ex, 0.365, -2.14);
        aeroGroup.add(lip);

        const bore = new Mesh(new Cyl(0.044, 0.044, 0.04, 16), darkBoreMat);
        bore.rotation.x = Math.PI / 2;
        bore.position.set(ex, 0.365, -2.145);
        aeroGroup.add(bore);

        const flameMat = new BasicMat({
          color: '#ff9d2e',
          transparent: true,
          opacity: 0,
          depthWrite: false,
        });
        const flame = new Mesh(new Cone(0.058, 0.44, 12), flameMat);
        flame.rotation.x = -Math.PI / 2;
        flame.position.set(ex, 0.365, -2.35);
        flame.visible = false;
        aeroGroup.add(flame);
        exhaustFlames.push({ mesh: flame, mat: flameMat });
      }

      // 3. SCULPTED FRONT CARBON SPLITTER + FLUSH CANARDS
      const splitterRings = [
        [[-0.89, 0.145, 2.12], [-0.89, 0.175, 2.12], [0.89, 0.175, 2.12], [0.89, 0.145, 2.12]],
        [[-0.85, 0.145, 2.34], [-0.85, 0.175, 2.34], [0.85, 0.175, 2.34], [0.85, 0.145, 2.34]],
        [[-0.73, 0.145, 2.52], [-0.73, 0.175, 2.52], [0.73, 0.175, 2.52], [0.73, 0.145, 2.52]],
        [[-0.56, 0.145, 2.61], [-0.56, 0.172, 2.61], [0.56, 0.172, 2.61], [0.56, 0.145, 2.61]],
      ];
      aeroGroup.add(makeLoftedMesh(splitterRings, carbonMat, 'Front_Splitter'));

      const splitterLip = new Mesh(new T.Box(1.10, 0.012, 0.018), accentMat);
      splitterLip.position.set(0, 0.165, 2.615);
      aeroGroup.add(splitterLip);

      for (const side of [-1, 1]) {
        const fence = new Mesh(new T.Box(0.020, 0.105, 0.22), carbonMat);
        fence.position.set(side * 0.865, 0.205, 2.29);
        fence.rotation.y = side * -0.18;
        aeroGroup.add(fence);

        const rod = new Mesh(new Cyl(0.008, 0.008, 0.18, 8), titaniumMat);
        rod.position.set(side * 0.30, 0.235, 2.53);
        rod.rotation.x = -0.35;
        aeroGroup.add(rod);

        for (const [cx, cy, cz, len] of [[0.855, 0.31, 2.24, 0.16], [0.875, 0.40, 2.16, 0.14]]) {
          const canard = new Mesh(new T.Box(0.072, 0.015, len), carbonMat);
          canard.position.set(side * cx, cy, cz);
          canard.rotation.set(0.20, side * -0.34, side * 0.14);
          aeroGroup.add(canard);
        }
      }

      // 3B. V3 REDESIGNED SCULPTED FRONT HOOD (Power Dome + Twin Recessed Vents + Fender Gills)
      if (cfg.customHood) {
        const hoodGroup = new Group();
        hoodGroup.name = 'V3_CustomHood';
        aeroGroup.add(hoodGroup);

        // Central contoured power dome rising over measured Body hood surface (z = 1.30..2.38)
        const domeStations = [
          // [z, baseY, halfWidth, peakRise]
          [1.30, 0.798, 0.23, 0.012],
          [1.52, 0.722, 0.24, 0.050],
          [1.76, 0.672, 0.21, 0.058],
          [2.02, 0.614, 0.16, 0.044],
          [2.26, 0.554, 0.10, 0.022],
          [2.38, 0.514, 0.05, 0.005],
        ];
        const domeRings = domeStations.map(([z, by, hw, rise]) => [
          [-hw,        by - 0.018, z],
          [-hw * 0.52, by + rise * 0.78, z],
          [0,          by + rise, z],
          [ hw * 0.52, by + rise * 0.78, z],
          [ hw,        by - 0.018, z],
        ]);
        hoodGroup.add(makeLoftedMesh(domeRings, doublePaintMat, 'V3_HoodDome'));

        // Carbon center aero spine & crimson racing stripe along the power dome ridge
        const spineRings = domeStations.slice(0, 5).map(([z, by, , rise]) => [
          [-0.046, by + rise - 0.008, z],
          [-0.028, by + rise + 0.009, z],
          [ 0.028, by + rise + 0.009, z],
          [ 0.046, by + rise - 0.008, z],
        ]);
        hoodGroup.add(makeLoftedMesh(spineRings, carbonMat, 'V3_HoodCarbonSpine'));

        const redSpine = new Mesh(new T.Box(0.014, 0.012, 0.92), accentMat);
        redSpine.position.set(0, 0.706, 1.80);
        redSpine.rotation.x = 0.24;
        hoodGroup.add(redSpine);

        // Twin deeply recessed NACA / extractor hood vents with dark open louver slots
        for (const side of [-1, 1]) {
          const ventGrp = new Group();
          ventGrp.position.set(side * 0.34, 0.706, 1.72);
          ventGrp.rotation.set(0.24, side * -0.07, side * -0.04);
          hoodGroup.add(ventGrp);

          // Recessed pitch-black vent backing cavity
          const bore = new Mesh(new T.Box(0.19, 0.020, 0.44), darkBoreMat);
          bore.position.set(0, -0.002, 0);
          ventGrp.add(bore);

          // Raised carbon perimeter frame walls
          const railL = new Mesh(new T.Box(0.022, 0.026, 0.48), carbonMat);
          railL.position.set(-0.098, 0.008, 0);
          ventGrp.add(railL);
          const railR = new Mesh(new T.Box(0.022, 0.026, 0.48), carbonMat);
          railR.position.set(0.098, 0.008, 0);
          ventGrp.add(railR);
          const railF = new Mesh(new T.Box(0.218, 0.024, 0.024), carbonMat);
          railF.position.set(0, 0.008, 0.228);
          ventGrp.add(railF);
          const railB = new Mesh(new T.Box(0.218, 0.026, 0.028), carbonMat);
          railB.position.set(0, 0.010, -0.228);
          ventGrp.add(railB);

          // 4 spaced extractor louver slats creating visible dark open hood slots
          for (const lz of [-0.145, -0.052, 0.042, 0.136]) {
            const slat = new Mesh(new T.Box(0.175, 0.009, 0.036), carbonMat);
            slat.position.set(0, 0.013, lz);
            slat.rotation.x = 0.45;
            ventGrp.add(slat);
          }

          // Front fender wheel-arch cooling gill vents above FL / FR
          const fenderGrp = new Group();
          fenderGrp.position.set(side * 0.805, 0.806, 1.56);
          fenderGrp.rotation.set(0.04, 0, side * -0.14);
          hoodGroup.add(fenderGrp);

          const fBore = new Mesh(new T.Box(0.082, 0.016, 0.30), darkBoreMat);
          fBore.position.set(0, -0.002, 0);
          fenderGrp.add(fBore);

          const fRimIn = new Mesh(new T.Box(0.014, 0.020, 0.33), carbonMat);
          fRimIn.position.set(-side * 0.045, 0.006, 0);
          fenderGrp.add(fRimIn);
          const fRimOut = new Mesh(new T.Box(0.014, 0.020, 0.33), carbonMat);
          fRimOut.position.set(side * 0.045, 0.006, 0);
          fenderGrp.add(fRimOut);

          for (const fz of [-0.095, 0, 0.095]) {
            const gill = new Mesh(new T.Box(0.078, 0.008, 0.026), carbonMat);
            gill.position.set(0, 0.010, fz);
            gill.rotation.x = 0.42;
            fenderGrp.add(gill);
          }
        }
      }

      // 4. SIDE SKIRTS, WINGLETS & SIDE GRILLES (V3 features recessed side grilles with ACTUAL grille holes!)
      for (const side of [-1, 1]) {
        const skirt = new Mesh(new T.Box(0.12, 0.038, 1.62), carbonMat);
        skirt.position.set(side * 0.915, 0.175, 0.22);
        aeroGroup.add(skirt);

        const sTrim = new Mesh(new T.Box(0.012, 0.012, 1.56), accentMat);
        sTrim.position.set(side * 0.975, 0.184, 0.22);
        aeroGroup.add(sTrim);

        const winglet = new Mesh(new T.Box(0.022, 0.22, 0.24), carbonMat);
        winglet.position.set(side * 0.96, 0.285, -0.45);
        winglet.rotation.x = 0.28;
        aeroGroup.add(winglet);

        if (cfg.piercedSideGrilles) {
          // Primary rear-quarter intake housing with deep black cavity + spaced carbon grille slats (actual open holes!)
          const grilleGrp = new Group();
          grilleGrp.name = 'V3_SideGrille_' + side;
          grilleGrp.position.set(side * 0.928, 0.575, -0.33);
          grilleGrp.rotation.y = side * -0.065;
          aeroGroup.add(grilleGrp);

          // Deep recessed dark cavity behind grille slats
          const cavity = new Mesh(new T.Box(0.048, 0.275, 0.365), darkBoreMat);
          cavity.position.set(-side * 0.012, 0, 0);
          grilleGrp.add(cavity);

          // Protruding sculpted carbon intake perimeter bezel
          const topRail = new Mesh(new T.Box(0.066, 0.024, 0.41), carbonMat);
          topRail.position.set(side * 0.008, 0.148, 0);
          grilleGrp.add(topRail);

          const botRail = new Mesh(new T.Box(0.066, 0.024, 0.41), carbonMat);
          botRail.position.set(side * 0.008, -0.148, 0);
          grilleGrp.add(botRail);

          const rearWall = new Mesh(new T.Box(0.076, 0.320, 0.030), carbonMat);
          rearWall.position.set(side * 0.012, 0, -0.195);
          grilleGrp.add(rearWall);

          const frontWall = new Mesh(new T.Box(0.052, 0.320, 0.024), carbonMat);
          frontWall.position.set(side * 0.002, 0, 0.195);
          grilleGrp.add(frontWall);

          // Accent lip along the rear intake scoop edge
          const scoopAccent = new Mesh(new T.Box(0.014, 0.28, 0.014), accentMat);
          scoopAccent.position.set(side * 0.048, 0, -0.198);
          grilleGrp.add(scoopAccent);

          // 5 slim horizontal grille bars leaving real ~4cm dark open air holes between every bar!
          for (const gy of [-0.10, -0.05, 0, 0.05, 0.10]) {
            const hBar = new Mesh(new T.Box(0.024, 0.010, 0.375), carbonMat);
            hBar.position.set(side * 0.026, gy, 0);
            grilleGrp.add(hBar);
          }
          // 2 thin vertical cross-mesh ribs completing open grille grid
          for (const gz of [-0.075, 0.075]) {
            const vBar = new Mesh(new T.Box(0.020, 0.28, 0.012), carbonMat);
            vBar.position.set(side * 0.024, 0, gz);
            grilleGrp.add(vBar);
          }

          // Lower side-skirt brake-cooling duct with recessed hole + 3 open grille bars
          const lowerGrp = new Group();
          lowerGrp.name = 'V3_LowerSideGrille_' + side;
          lowerGrp.position.set(side * 0.942, 0.285, -0.52);
          lowerGrp.rotation.y = side * -0.04;
          aeroGroup.add(lowerGrp);

          const lCavity = new Mesh(new T.Box(0.042, 0.132, 0.22), darkBoreMat);
          lCavity.position.set(-side * 0.010, 0, 0);
          lowerGrp.add(lCavity);

          const lTop = new Mesh(new T.Box(0.058, 0.018, 0.25), carbonMat);
          lTop.position.set(side * 0.006, 0.072, 0);
          lowerGrp.add(lTop);
          const lBot = new Mesh(new T.Box(0.058, 0.018, 0.25), carbonMat);
          lBot.position.set(side * 0.006, -0.072, 0);
          lowerGrp.add(lBot);
          const lRear = new Mesh(new T.Box(0.064, 0.160, 0.024), carbonMat);
          lRear.position.set(side * 0.010, 0, -0.118);
          lowerGrp.add(lRear);
          const lFront = new Mesh(new T.Box(0.046, 0.160, 0.020), carbonMat);
          lFront.position.set(side * 0.002, 0, 0.118);
          lowerGrp.add(lFront);

          for (const ly of [-0.036, 0, 0.036]) {
            const lBar = new Mesh(new T.Box(0.020, 0.008, 0.225), carbonMat);
            lBar.position.set(side * 0.022, ly, 0);
            lowerGrp.add(lBar);
          }
        } else {
          const blade = new Mesh(new T.Box(0.020, 0.28, 0.15), carbonMat);
          blade.position.set(side * 0.935, 0.56, -0.32);
          blade.rotation.y = side * 0.12;
          aeroGroup.add(blade);
        }
      }

      // 5. LMP/HYPERCAR ROOF SCOOP + DORSAL SHARK-FIN + REAR ENGINE LOUVER SLATS
      const scoopRings = [
        [[-0.17, 1.29,  0.22], [-0.17, 1.40,  0.22], [0.17, 1.40,  0.22], [0.17, 1.29,  0.22]],
        [[-0.15, 1.29, -0.02], [-0.14, 1.385,-0.02], [0.14, 1.385,-0.02], [0.15, 1.29, -0.02]],
        [[-0.11, 1.26, -0.28], [-0.08, 1.34, -0.28], [0.08, 1.34, -0.28], [0.11, 1.26, -0.28]],
      ];
      aeroGroup.add(makeLoftedMesh(scoopRings, carbonMat, 'Roof_Scoop'));

      const scoopMouth = new Mesh(new T.Box(0.28, 0.085, 0.04), darkBoreMat);
      scoopMouth.position.set(0, 1.345, 0.215);
      aeroGroup.add(scoopMouth);

      const dorsalRings = [
        [[-0.022, 1.27, -0.28], [-0.012, 1.39, -0.28], [0.012, 1.39, -0.28], [0.022, 1.27, -0.28]],
        [[-0.018, 1.19, -0.60], [-0.010, 1.31, -0.60], [0.010, 1.31, -0.60], [0.018, 1.19, -0.60]],
        [[-0.017, 1.09, -0.92], [-0.009, 1.21, -0.92], [0.009, 1.21, -0.92], [0.017, 1.09, -0.92]],
        [[-0.016, 0.90, -1.48], [-0.008, 1.00, -1.48], [0.008, 1.00, -1.48], [0.016, 0.90, -1.48]],
      ];
      aeroGroup.add(makeLoftedMesh(dorsalRings, carbonMat, 'Dorsal_Fin'));

      const louverStations = [
        [-0.78, 1.158],
        [-0.94, 1.102],
        [-1.10, 1.042],
        [-1.26, 0.985],
      ];
      for (const [lz, ly] of louverStations) {
        for (const side of [-1, 1]) {
          const slat = new Mesh(new T.Box(0.28, 0.018, 0.088), carbonMat);
          slat.position.set(side * 0.25, ly, lz);
          slat.rotation.x = 0.36;
          aeroGroup.add(slat);
        }
      }

      const steeringWheel = carRoot.getObjectByName('SteeringWheel');
      const steeringRest = steeringWheel ? steeringWheel.quaternion.clone() : new Quat();
      const steeringColumn = new V(0, -Math.sin(0.36), Math.cos(0.36));

      const rotorMatBase = () => new StdMat({
        color: '#2c3138',
        metalness: 0.78,
        roughness: 0.42,
        emissive: '#ff3b08',
        emissiveIntensity: 0,
      });

      const wheels = ['FL', 'FR', 'RL', 'RR'].map((label, idx) => {
        const hub = carRoot.getObjectByName('Wheel_' + label);
        const spin = carRoot.getObjectByName('Spin_' + label);
        const isFront = idx < 2;
        const side = idx % 2 ? -1 : 1;
        const basePos = hub ? hub.position.clone() : new V(side * 0.8, 0.35, isFront ? 1.5 : -1.0);

        const rotorMat = rotorMatBase();
        if (hub) {
          hub.rotation.order = 'YXZ';
          const rotor = new Mesh(new Cyl(isFront ? 0.178 : 0.172, isFront ? 0.178 : 0.172, 0.028, 24), rotorMat);
          rotor.rotation.z = Math.PI / 2;
          rotor.position.set(-side * 0.028, 0, 0);
          rotor.name = 'Rotor_' + label;
          hub.add(rotor);
        }

        return {
          label,
          hub,
          spin,
          front: isFront,
          side,
          base: basePos,
          ground: 0,
          comp: 0,
          compVel: 0,
          load: 3500,
          angle: 0,
          steerAngle: 0,
          heat: 0,
          rotorMat,
        };
      });

      let shadow = carRoot.children.find(o => o.isMesh && o.rotation.x < -1.0 && !o.name);
      if (!shadow) {
        shadow = new Mesh(
          new Plane(2.5, 5.4),
          new BasicMat({
            map: shadowTex(),
            transparent: true,
            depthWrite: false,
            polygonOffset: true,
            polygonOffsetFactor: -4,
          }),
        );
        shadow.rotation.x = -Math.PI / 2;
        shadow.position.set(0, 0.03, CAR_Z_OFFSET);
        carRoot.add(shadow);
      }

      const beacon = new Mesh(
        new Cone(0.35, 0.7, 4),
        new BasicMat({ color: cfg.beaconColor, fog: false }),
      );
      beacon.rotation.x = Math.PI;
      scene.add(beacon);

      const veh = {
        x: initialSpawn.x,
        z: initialSpawn.z,
        heading: initialSpawn.heading,
        u: 0,
        v: 0,
        r: 0,
        omega: 0,
        steer: 0,
        delta: 0,
        rearDelta: 0,
        gear: 1,
        reversing: false,
        rpm: SPEC.idle,
        boost: 0,
        shiftTimer: 0,
        shiftHold: 0,
        overrunTimer: 0,
        prevThrottle: 0,
        ax: 0,
        ay: 0,
        tc: 1,
        slip: 0,
        shifted: 0,
        braking: false,
        brakeInput: 0,
        impact: 0,
        surfaceFront: 1,
        surfaceRear: 1,
        surfaceDrag: 0,
        downforceN: 0,
        downforceKg: 0,
        wingLift: 0,
        wingAngle: 0,
        airbrakeActive: false,
        assists: $('#assists') ? $('#assists').checked : true,
      };

      const spring = { y: 0, vy: 0, pitch: 0, vp: 0, roll: 0, vr: 0 };
      const audio = new EngineAudio(SPEC, cfg.pitchScale, cfg.soundMode || 'growl');
      let flameTimer = 0;
      audio.onPop = k => {
        flameTimer = Math.max(flameTimer, 0.08 + k * 0.06);
        for (const fl of exhaustFlames) {
          fl.mesh.visible = true;
          fl.mat.color.set(Math.random() > 0.35 ? '#ff9d2e' : '#60a5fa');
          fl.mat.opacity = 0.85;
          fl.mesh.scale.set(0.85 + Math.random() * 0.35, 0.75 + Math.random() * 0.75 * k, 0.85 + Math.random() * 0.35);
        }
      };

      const CAM_MODES = ['chase', 'close', 'cockpit'];
      let camMode = 0;
      let camYaw = 0, camPitch = 0, camIdle = 9;
      let camHeading = veh.heading;
      const camPos = new V();
      const camTarget = new V();
      const camDesired = new V();
      const steerQuat = new Quat();

      let driving = false;
      let throttleSmooth = 0;
      let brakeSmooth = 0;
      let time = 0;
      const keys = new Set();
      const touch = drive.touch;

      function setLamps(headOn, braking, reversing) {
        if (lamps.Head) lamps.Head.emissiveIntensity = headOn ? 2.4 : 0.25;
        if (lamps.Tail) lamps.Tail.emissiveIntensity = braking ? 5.6 : headOn ? 1.0 : 0.15;
        if (lamps.Reverse) lamps.Reverse.emissiveIntensity = reversing ? 2.3 : 0;
      }
      setLamps(false, false, false);

      function resetState(x, z, heading) {
        Object.assign(veh, {
          x, z, heading,
          u: 0, v: 0, r: 0, omega: 0,
          steer: 0, delta: 0, rearDelta: 0,
          gear: 1, reversing: false,
          rpm: SPEC.idle, boost: 0,
          shiftTimer: 0, shiftHold: 0, overrunTimer: 0,
          ax: 0, ay: 0, tc: 1, slip: 0, shifted: 0,
          braking: false, brakeInput: 0, impact: 0,
          downforceN: 0, downforceKg: 0,
          wingLift: 0, wingAngle: 0, airbrakeActive: false,
        });
        spring.y = spring.vy = spring.pitch = spring.vp = spring.roll = spring.vr = 0;
        for (const w of wheels) {
          w.comp = w.compVel = w.heat = 0;
          w.rotorMat.emissiveIntensity = 0;
          w.rotorMat.color.set('#343840');
        }
        camHeading = heading;
      }

      function updateSurface() {
        const s = Math.sin(veh.heading), c = Math.cos(veh.heading);
        const sample = off => {
          const type = world.surfaceAt(veh.x + s * off, veh.z + c * off);
          return type === 'road' ? [1.0, 0] : type === 'sidewalk' ? [0.92, 0.005] : [0.70, 0.048];
        };
        const [gf, df] = sample(1.5);
        const [gr, dr] = sample(-1.0);
        veh.surfaceFront = gf;
        veh.surfaceRear = gr;
        veh.surfaceDrag = (df + dr) * 0.5;
      }

      function triggerShift(dir) {
        veh.gear = clamp(veh.gear + dir, 1, SPEC.gears.length);
        veh.shiftTimer = dir > 0 ? 0.09 : 0.13;
        veh.shiftHold = 0.32;
        veh.shifted = dir;
        if (dir > 0) {
          audio.blowOff(veh.boost);
          veh.boost *= 0.45;
        } else {
          veh.rpm = Math.min(SPEC.redline, veh.rpm + 950);
          veh.overrunTimer = Math.max(veh.overrunTimer, 0.35);
        }
      }

      const PERIM_R = 0.46;
      const PERIM_PTS = [];
      for (let i = 0; i <= 5; i++) {
        const f = -SPEC.rearLen + PERIM_R + (SPEC.frontLen + SPEC.rearLen - 2 * PERIM_R) * i / 5;
        PERIM_PTS.push([f, SPEC.halfWidth - PERIM_R], [f, -(SPEC.halfWidth - PERIM_R)]);
      }

      function collidePhysics() {
        const nearby = colliderGrid.near(veh.x, veh.z, 4.5);
        for (let iter = 0; iter < 3; iter++) {
          const s = Math.sin(veh.heading), c = Math.cos(veh.heading);
          let best = null;
          for (const [fOff, lOff] of PERIM_PTS) {
            const px = veh.x + s * fOff + c * lOff;
            const pz = veh.z + c * fOff - s * lOff;
            for (const b of nearby) {
              const cx = clamp(px, b[0], b[3]);
              const cz = clamp(pz, b[2], b[5]);
              const dx = px - cx, dz = pz - cz;
              const d = Math.hypot(dx, dz);
              if (d >= PERIM_R) continue;
              let nx, nz, depth;
              if (d > 1e-5) {
                nx = dx / d; nz = dz / d; depth = PERIM_R - d;
              } else {
                const dl = px - b[0], dr = b[3] - px, db = pz - b[2], dt2 = b[5] - pz;
                const m = Math.min(dl, dr, db, dt2);
                if (m === dl) { nx = -1; nz = 0; }
                else if (m === dr) { nx = 1; nz = 0; }
                else if (m === db) { nx = 0; nz = -1; }
                else { nx = 0; nz = 1; }
                depth = m + PERIM_R;
              }
              if (depth > 1e-4 && (!best || depth > best.depth)) {
                best = { nx, nz, depth, f: fOff, l: lOff };
              }
            }
          }
          if (!best) break;
          veh.x += best.nx * best.depth;
          veh.z += best.nz * best.depth;
          const rx = s * best.f + c * best.l;
          const rz = c * best.f - s * best.l;
          const nf = best.nx * s + best.nz * c;
          const nl = best.nx * c - best.nz * s;
          const vpx = (veh.u * s + veh.v * c) + veh.r * rz;
          const vpz = (veh.u * c - veh.v * s) - veh.r * rx;
          const vn = vpx * best.nx + vpz * best.nz;
          if (vn < 0) {
            const lever = best.f * nl - best.l * nf;
            const denom = 1 / SPEC.mass + (lever * lever) / SPEC.inertia;
            const j = -(1 + 0.22) * vn / denom;
            const impF = j * nf, impL = j * nl;
            veh.u += impF / SPEC.mass;
            veh.v += impL / SPEC.mass;
            veh.r += (lever * j) / SPEC.inertia;
            const vt = -vpx * best.nz + vpz * best.nx;
            const fT = -vt * SPEC.mass * 0.14;
            const tf = -best.nz * s + best.nx * c;
            const tl = -best.nz * c - best.nx * s;
            veh.u += (fT * tf) / SPEC.mass;
            veh.v += (fT * tl) / SPEC.mass;
            veh.r *= 0.65;
            veh.impact = Math.max(veh.impact, -vn);
          }
        }

        // Soft car-to-car bumper collision against Original and all sibling variants
        const others = [drive.vehicle];
        for (const v of variants) {
          if (v.id !== cfg.id) others.push(v.vehicle);
        }
        for (const o of others) {
          const dxC = veh.x - o.x;
          const dzC = veh.z - o.z;
          const dC = Math.hypot(dxC, dzC);
          const minSep = 2.65;
          if (dC < minSep && dC > 0.001) {
            const pen = minSep - dC;
            const nx = dxC / dC, nz = dzC / dC;
            veh.x += nx * pen * 0.65;
            veh.z += nz * pen * 0.65;
            veh.u *= 0.86;
            veh.v *= 0.86;
            veh.r *= 0.5;
            veh.impact = Math.max(veh.impact, 2.0);
          }
        }

        const maxX = (veh.x > 300 && Math.abs(veh.z) < 24) ? 2365 : bounds.x - 3;
        const maxZ = veh.x > 312 ? (veh.x > 2308 ? 21.8 : 9.65) : bounds.z - 3;
        veh.x = clamp(veh.x, -bounds.x + 3, maxX);
        if (Math.abs(veh.z) > maxZ) {
          veh.z = Math.sign(veh.z) * maxZ;
          veh.v *= -0.22;
          veh.u *= 0.988;
          veh.r *= 0.5;
        }
      }

      function physicsStep(dt, throttle, brake, steerInput) {
        const sign = veh.reversing ? -1 : 1;

        const steerRate = steerInput ? SPEC.steerInRate : SPEC.steerOutRate;
        veh.steer += clamp(steerInput - veh.steer, -steerRate * dt, steerRate * dt);
        const maxLockBase = Math.min(
          SPEC.maxLock,
          Math.atan(WHEELBASE * G * SPEC.lockSpeedFactor / Math.max(veh.u * veh.u, 1)) + SPEC.lockFloor,
        );
        const maxLock = veh.reversing ? Math.min(maxLockBase, 0.44) : maxLockBase;
        const delta = veh.delta = veh.steer * maxLock;

        // Active 4-wheel steering ratio (counter-steers rear at low/mid speed, stabilizes at high speed)
        const absU = Math.abs(veh.u);
        let rearRatio = 0;
        if (SPEC.rearSteerLow !== 0 && !veh.reversing) {
          const tHigh = clamp((absU - 18) / 22, 0, 1);
          rearRatio = SPEC.rearSteerLow * (1 - tHigh) + SPEC.rearSteerHigh * tHigh;
        }
        const deltaR = veh.rearDelta = clamp(delta * rearRatio, -0.09, 0.09);

        const ratio = (veh.reversing ? SPEC.reverse : SPEC.gears[veh.gear - 1]) * SPEC.final;
        const wheelRpm = Math.abs(veh.omega) * ratio * RPM_PER_RAD;
        const freeRev = SPEC.idle + throttle * 3200;
        veh.rpm = clamp(Math.max(wheelRpm, veh.gear === 1 ? freeRev : SPEC.idle), SPEC.idle, SPEC.redline + 180);

        if (veh.prevThrottle > 0.35 && throttle < 0.12 && veh.rpm > 3400) {
          veh.overrunTimer = 0.75;
          audio.blowOff(veh.boost);
        }
        veh.prevThrottle = throttle;
        veh.overrunTimer = Math.max(0, veh.overrunTimer - dt);

        const rpmSpool = clamp((veh.rpm - 1700) / 2900, 0, 1);
        const targetBoost = throttle > 0.08 && veh.shiftTimer <= 0
          ? SPEC.maxBoost * throttle * rpmSpool
          : 0;
        const spoolRate = targetBoost > veh.boost ? 3.2 : 6.4;
        veh.boost += (targetBoost - veh.boost) * Math.min(1, dt * spoolRate);

        veh.shiftTimer = Math.max(0, veh.shiftTimer - dt);
        veh.shiftHold = Math.max(0, veh.shiftHold - dt);
        if (!veh.reversing && veh.shiftHold <= 0) {
          const upRpm = 2600 + throttle * throttle * (SPEC.redline - 3150);
          const downRpm = 1600 + throttle * 1850;
          const nextDownRpm = veh.gear > 1
            ? wheelRpm * SPEC.gears[veh.gear - 2] / SPEC.gears[veh.gear - 1]
            : Infinity;
          if (veh.gear < SPEC.gears.length && wheelRpm > upRpm && veh.slip < 0.50) {
            triggerShift(1);
          } else if (veh.gear > 1 && (wheelRpm < downRpm || (throttle > 0.85 && nextDownRpm < SPEC.redline * 0.84))) {
            triggerShift(-1);
          }
        }

        let engTq = 0;
        if (throttle > 0.01) {
          engTq = veh.rpm < SPEC.redline ? sampleTorque(veh.rpm, veh.boost) * throttle : 0;
        } else if (veh.rpm > SPEC.idle + 120) {
          engTq = -(40 + veh.rpm * 0.009) * Math.sign(veh.omega * sign || 0);
        }
        if (veh.shiftTimer > 0) engTq *= 0.14;
        if (veh.reversing) {
          engTq *= 0.52;
          if (veh.u < -7.5) engTq = Math.min(engTq, 0);
        }
        if (veh.assists && engTq > 0) engTq *= veh.tc;

        const driveTq = engTq * ratio * SPEC.efficiency * sign;

        // Active Hydraulic Wing deployment (opens & lifts steeply when braking, rises gently at speed)
        veh.brakeInput = brake;
        const speedKmh = Math.hypot(veh.u, veh.v) * 3.6;
        const airbrakeTrigger = brake > 0.08;
        veh.airbrakeActive = Boolean(cfg.activeWing && airbrakeTrigger);
        if (cfg.activeWing) {
          const speedLift = clamp((speedKmh - 55) / 145, 0, 1);
          const targetLift = airbrakeTrigger ? 0.165 : speedLift * 0.068;
          const targetAngle = airbrakeTrigger ? 0.46 : (0.04 + speedLift * 0.09);
          const wingRate = airbrakeTrigger ? 14.0 : 5.5;
          veh.wingLift += (targetLift - veh.wingLift) * Math.min(1, dt * wingRate);
          veh.wingAngle += (targetAngle - veh.wingAngle) * Math.min(1, dt * wingRate);
        }

        // Aerodynamic downforce & active airbrake drag
        const activeAeroMult = cfg.activeWing ? (1 + veh.wingLift * 2.2 + veh.wingAngle * 0.72) : 1;
        const downforce = 0.5 * 1.225 * (SPEC.downforce * activeAeroMult) * veh.u * veh.u;
        veh.downforceN = downforce;
        veh.downforceKg = downforce / G;

        const transferX = SPEC.mass * veh.ax * SPEC.cgHeight / WHEELBASE;
        const fLoad = Math.max(550, SPEC.mass * G * SPEC.b / WHEELBASE - transferX + downforce * 0.42);
        const rLoad = Math.max(550, SPEC.mass * G * SPEC.a / WHEELBASE + transferX + downforce * 0.58);

        const transferY = SPEC.mass * veh.ay * SPEC.cgHeight / (SPEC.trackHalf * 2);
        wheels[0].load = Math.max(200, fLoad * 0.5 - transferY * 0.46);
        wheels[1].load = Math.max(200, fLoad * 0.5 + transferY * 0.46);
        wheels[2].load = Math.max(200, rLoad * 0.5 - transferY * 0.54);
        wheels[3].load = Math.max(200, rLoad * 0.5 + transferY * 0.54);

        const muF = SPEC.gripFront * veh.surfaceFront;
        const muR = SPEC.gripRear * veh.surfaceRear;

        // Front axle Pacejka-style tire force + braking
        const vF = veh.v + SPEC.a * veh.r;
        const cd = Math.cos(delta), sd = Math.sin(delta);
        const uxF = veh.u * cd + vF * sd;
        const uyF = -veh.u * sd + vF * cd;
        const alphaF = Math.atan2(uyF, Math.max(Math.abs(uxF), 2.5));
        const rollFadeF = clamp(Math.hypot(uxF, uyF) / 1.35, 0, 1);
        let FyF = -muF * fLoad * rollFadeF * Math.sin(1.48 * Math.atan(10.2 * alphaF));
        let FxF = -clamp(uxF * 3, -1, 1) * Math.min(brake * SPEC.brakeForce * SPEC.brakeBias, muF * fLoad * 0.97);
        const combF = Math.hypot(FxF, FyF) / (muF * fLoad);
        if (combF > 1) { FxF /= combF; FyF /= combF; }

        // Rear axle tire slip & combined grip circle (includes active 4WS deltaR)
        const vR = veh.v - SPEC.b * veh.r;
        const cr = Math.cos(deltaR), sr = Math.sin(deltaR);
        const uxR = veh.u * cr + vR * sr;
        const uyR = -veh.u * sr + vR * cr;
        const spdRef = Math.max(Math.abs(uxR), 3.4);
        const slipRatio = (veh.omega * SPEC.wheelRadius - uxR) / spdRef;
        const slipAngleR = uyR / Math.max(Math.abs(uxR), 2.4);
        const srNorm = slipRatio / 0.125;
        const saNorm = slipAngleR / 0.145;
        const mag = Math.hypot(srNorm, saNorm);
        const fComb = mag > 1e-6 ? muR * rLoad * Math.sin(1.44 * Math.atan(1.65 * mag)) : 0;
        const FxR_tire = mag > 1e-6 ? fComb * srNorm / mag : 0;
        const FyR_tire = mag > 1e-6 ? -fComb * saNorm / mag : 0;
        const FxR = FxR_tire * cr - FyR_tire * sr;
        const FyR = FyR_tire * cr + FxR_tire * sr;

        veh.slip = Math.max(
          Math.abs(slipRatio) > 0.15 ? Math.min(1, Math.abs(slipRatio)) : 0,
          Math.hypot(veh.u, veh.v) > 4 ? clamp((Math.abs(slipAngleR) - 0.12) * 4.0, 0, 1) : 0,
        );

        // Rear wheel rotational dynamics + ABS
        let rearBrakeTq = brake * SPEC.brakeForce * (1 - SPEC.brakeBias) * SPEC.wheelRadius;
        if (slipRatio * Math.sign(veh.u || 1) < -0.1) rearBrakeTq *= 0.36;
        const effInertia = SPEC.wheelInertia + (veh.shiftTimer > 0 ? 0 : 0.032 * ratio * ratio);
        const tyreStiff = muR * rLoad * 1.65 * 1.44 / 0.125 * SPEC.wheelRadius * SPEC.wheelRadius / spdRef / (1 + mag * mag * 4);
        veh.omega += dt * (driveTq - FxR_tire * SPEC.wheelRadius) / (effInertia + dt * tyreStiff);
        if (rearBrakeTq > 0) {
          const drop = rearBrakeTq * dt / effInertia;
          veh.omega = Math.abs(veh.omega) <= drop ? 0 : veh.omega - Math.sign(veh.omega) * drop;
          if (Math.abs(veh.u) < 0.3) veh.omega = 0;
        }

        const wheelSpin = slipRatio * sign > 0.15 && throttle > 0;
        veh.tc = clamp(veh.tc + (wheelSpin ? -5.2 : 4.2) * dt, 0.32 + 0.68 * (SPEC.driftFactor || 0), 1);

        // Aerodynamic drag (+ active airbrake drag spike when V3 wing pitches open!)
        const effCdA = SPEC.cdA + (cfg.activeWing ? veh.wingAngle * 1.45 : 0);
        const dragF = 0.5 * 1.2 * effCdA * veh.u * Math.abs(veh.u) + (SPEC.rollCoef + veh.surfaceDrag) * SPEC.mass * G * clamp(veh.u, -1, 1);
        const sumFx = FxR + FxF * cd - FyF * sd - dragF;
        const sumFy = FyF * cd + FxF * sd + FyR;
        let sumMz = SPEC.a * (FyF * cd + FxF * sd) - SPEC.b * FyR;

        // Progressive ESC yaw damping matched to 4WS effective steering geometry (relaxed on Drift setups)
        const spd = Math.hypot(veh.u, veh.v);
        if (veh.assists && spd > 2.5) {
          const targetYaw = veh.u * (delta - deltaR) / (WHEELBASE * (1 + veh.u * veh.u * 0.00075));
          const yawErr = veh.r - targetYaw;
          const dead = veh.reversing ? 0.03 : 0.09;
          if (Math.abs(yawErr) > dead) {
            sumMz -= (yawErr - Math.sign(yawErr) * dead) * SPEC.inertia * (veh.reversing ? 7.5 : 4.8) * (1 - (SPEC.driftFactor || 0) * 0.88);
          }
        }

        const ax = sumFx / SPEC.mass;
        const ay = sumFy / SPEC.mass;
        veh.ax += (ax - veh.ax) * Math.min(1, dt * 16);
        veh.ay += (ay - veh.ay) * Math.min(1, dt * 16);

        veh.u += (ax + veh.v * veh.r) * dt;
        veh.v += (ay - veh.u * veh.r) * dt;
        veh.r += (sumMz / SPEC.inertia) * dt;

        if (throttle < 0.02 && brake > 0.1 && spd < 0.35) {
          veh.u = veh.v = veh.r = 0;
        } else if (throttle < 0.02 && spd < 0.12) {
          veh.u *= 0.92;
          veh.v *= 0.92;
          veh.r *= 0.85;
        }

        const sh = Math.sin(veh.heading), ch = Math.cos(veh.heading);
        veh.x += (veh.u * sh + veh.v * ch) * dt;
        veh.z += (veh.u * ch - veh.v * sh) * dt;
        veh.heading += veh.r * dt;
        veh.braking = brake > 0.08 && spd > 0.25;

        const heatRateF = brake * absU * 0.042;
        const heatRateR = brake * absU * 0.025;
        const coolFactor = 0.085 + absU * 0.007;
        for (const w of wheels) {
          const gain = w.front ? heatRateF : heatRateR;
          w.heat = clamp(w.heat + (gain - w.heat * coolFactor) * dt, 0, 1);
        }
      }

      function syncVisual(dt) {
        carRoot.position.set(veh.x, 0, veh.z);
        carRoot.rotation.set(0, veh.heading, 0);

        const s = Math.sin(veh.heading), c = Math.cos(veh.heading);
        const spd = Math.hypot(veh.u, veh.v);

        const absD = Math.abs(veh.delta);
        let leftSteer = veh.delta, rightSteer = veh.delta;
        if (absD > 0.005) {
          const turnR = WHEELBASE / Math.tan(absD);
          const inner = Math.min(0.80, Math.atan(WHEELBASE / Math.max(0.7, turnR - SPEC.trackHalf)));
          const outer = Math.atan(WHEELBASE / (turnR + SPEC.trackHalf));
          if (veh.delta > 0) {
            leftSteer = inner;
            rightSteer = outer;
          } else {
            leftSteer = -outer;
            rightSteer = -inner;
          }
        }

        for (const w of wheels) {
          const wx = veh.x + c * w.base.x + s * w.base.z;
          const wz = veh.z - s * w.base.x + c * w.base.z;
          const gY = world.surfaceHeight(wx, wz);
          w.ground = gY;

          const loadOffset = clamp((3600 - w.load) * 0.000018, -0.045, 0.045);
          const targetComp = gY + loadOffset;
          w.compVel += ((targetComp - w.comp) * 145 - w.compVel * 17) * Math.min(dt, 0.04);
          w.comp += w.compVel * Math.min(dt, 0.04);

          if (w.hub) {
            w.hub.position.y = w.base.y + w.comp;
            w.steerAngle = w.front ? (w.side > 0 ? leftSteer : rightSteer) : veh.rearDelta;
            const camber = -w.side * (0.015 + clamp(Math.abs(veh.ay) * 0.0032, 0, 0.042));
            w.hub.rotation.set(0, w.steerAngle, camber);
          }
          if (w.spin) {
            const wRate = w.front ? veh.u / SPEC.wheelRadius : veh.omega;
            w.angle = (w.angle + wRate * dt) % (Math.PI * 2);
            w.spin.rotation.x = w.angle;
          }

          const h = w.heat;
          w.rotorMat.emissiveIntensity = h > 0.06 ? Math.pow(h, 1.35) * 4.4 : 0;
          w.rotorMat.emissive.set(h > 0.5 ? '#ff7a18' : '#d9380a');
        }

        const [fl, fr, rl, rr] = wheels.map(w => w.ground);
        const buzz = spd > 1 ? Math.sin(performance.now() * 0.036) * Math.min(spd, 65) * 5.5e-5 : 0;
        const targetY = (fl + fr + rl + rr) * 0.25 + buzz;
        const targetPitch = -Math.atan((fl + fr - (rl + rr)) * 0.5 / WHEELBASE) - clamp(veh.ax * 0.0046, -0.050, 0.050);
        const targetRoll = Math.atan((fl + rl - (fr + rr)) * 0.5 / (SPEC.trackHalf * 2)) + clamp(veh.ay * 0.0048, -0.055, 0.055);

        for (let rem = Math.min(dt, 0.1); rem > 0; rem -= 1 / 120) {
          const h = Math.min(rem, 1 / 120);
          spring.vy += ((targetY - spring.y) * SPEC.springK - spring.vy * SPEC.damperC) * h;
          spring.y += spring.vy * h;
          spring.vp += ((targetPitch - spring.pitch) * SPEC.springK - spring.vp * SPEC.damperC) * h;
          spring.pitch += spring.vp * h;
          spring.vr += ((targetRoll - spring.roll) * SPEC.springK - spring.vr * SPEC.damperC) * h;
          spring.roll += spring.vr * h;
        }

        chassis.position.y = spring.y;
        chassis.rotation.set(spring.pitch, 0, spring.roll);
        shadow.position.y = (fl + fr + rl + rr) * 0.25 + 0.03;

        // Animate V3 Active Hydraulic Rear Wing & Piston Struts
        if (cfg.activeWing && activeWingLiftGrp && activeWingPitchGrp) {
          activeWingLiftGrp.position.y = 1.22 + veh.wingLift;
          activeWingPitchGrp.rotation.x = veh.wingAngle;
          for (const p of hydraulicPistons) {
            p.mesh.position.y = p.baseY + veh.wingLift * 0.68;
            p.mesh.position.z = p.baseZ - veh.wingLift * 0.16;
          }
          airbrakeLedMat.emissiveIntensity = (driving && veh.airbrakeActive) ? 4.8 : (driving ? 0.8 : 0.2);
        }

        if (steeringWheel) {
          steerQuat.setFromAxisAngle(steeringColumn, -veh.delta * 6.5);
          steeringWheel.quaternion.copy(steerQuat.multiply(steeringRest));
        }

        if (flameTimer > 0) {
          flameTimer = Math.max(0, flameTimer - dt);
          const op = clamp(flameTimer / 0.11, 0, 0.9);
          for (const fl of exhaustFlames) {
            fl.mesh.visible = op > 0.04;
            fl.mat.opacity = op;
          }
        }

        setLamps(driving, driving && (veh.braking || veh.brakeInput > 0.08), driving && veh.reversing);
      }

      function drawDial() {
        const canvas = $('#dial');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const W = canvas.width, H = canvas.height, mid = W / 2;
        ctx.clearRect(0, 0, W, H);

        ctx.fillStyle = 'rgba(12, 17, 24, 0.80)';
        ctx.beginPath(); ctx.arc(mid, mid, mid - 5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.08)';
        ctx.lineWidth = 2;
        ctx.stroke();

        const start = Math.PI * 0.75;
        const sweep = Math.PI * 1.5;
        const rOuter = mid - 18;
        const redStartRpm = SPEC.redline * 0.88;
        const redStart = start + sweep * (redStartRpm / SPEC.redline);

        ctx.lineWidth = 10; ctx.lineCap = 'round';
        ctx.strokeStyle = 'rgba(255,255,255,0.12)';
        ctx.beginPath(); ctx.arc(mid, mid, rOuter, start, start + sweep); ctx.stroke();

        ctx.strokeStyle = 'rgba(239,68,68,0.55)';
        ctx.beginPath(); ctx.arc(mid, mid, rOuter, redStart, start + sweep); ctx.stroke();

        const rpmFrac = clamp(veh.rpm / SPEC.redline, 0, 1);
        ctx.strokeStyle = veh.rpm > redStartRpm ? '#ef4444' : (cfg.id === 'v3' ? '#f97316' : '#f59e0b');
        ctx.beginPath(); ctx.arc(mid, mid, rOuter, start, start + sweep * rpmFrac); ctx.stroke();

        const rBoost = mid - 34;
        const boostFrac = clamp(veh.boost / SPEC.maxBoost, 0, 1);
        ctx.lineWidth = 4;
        ctx.strokeStyle = 'rgba(255,255,255,0.08)';
        ctx.beginPath(); ctx.arc(mid, mid, rBoost, Math.PI * 0.85, Math.PI * 1.35); ctx.stroke();
        if (boostFrac > 0.02) {
          ctx.strokeStyle = '#38bdf8';
          ctx.beginPath(); ctx.arc(mid, mid, rBoost, Math.PI * 0.85, Math.PI * 0.85 + Math.PI * 0.5 * boostFrac); ctx.stroke();
        }

        const speedKmh = Math.round(Math.hypot(veh.u, veh.v) * 3.6);
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = '#f3f4f6'; ctx.font = '700 66px system-ui, sans-serif';
        ctx.fillText(String(speedKmh), mid, mid - 12);

        ctx.fillStyle = '#9fadbd'; ctx.font = '700 19px system-ui, sans-serif';
        ctx.fillText('km/h', mid, mid + 28);

        ctx.fillStyle = veh.rpm > redStartRpm ? '#f87171' : '#fbbf24';
        ctx.font = '800 34px system-ui, sans-serif';
        ctx.fillText(veh.reversing ? 'R' : 'D' + veh.gear, mid, mid + 68);

        const maxHeat = Math.max(wheels[0].heat, wheels[1].heat);
        ctx.fillStyle = maxHeat > 0.45 ? '#fb923c' : '#9fadbd';
        ctx.font = '700 16px system-ui, sans-serif';
        ctx.fillText(
          (veh.rpm / 1000).toFixed(1) + 'k · ' + veh.boost.toFixed(1) + ' BAR',
          mid,
          H - 22,
        );

        if (veh.assists && veh.tc < 0.85) {
          ctx.fillStyle = '#fbbf24';
          ctx.font = '700 14px system-ui, sans-serif';
          ctx.fillText('TC', mid, 44);
        }

        // Update Live Downforce Meter HUD when driving V3
        if (cfg.downforceMeter) {
          dfHud.classList.add('active');
          const kgf = Math.round(veh.downforceKg);
          if (dfValEl) dfValEl.innerHTML = kgf + '<span class="df-unit"> kgf</span>';
          if (dfFillEl) dfFillEl.style.width = clamp((veh.downforceKg / 340) * 100, 0, 100).toFixed(1) + '%';
          if (dfWingEl) {
            if (veh.airbrakeActive) {
              dfWingEl.textContent = 'AIRBRAKE';
              dfWingEl.classList.add('open');
            } else if (veh.wingLift > 0.025) {
              dfWingEl.textContent = 'ACTIVE';
              dfWingEl.classList.remove('open');
            } else {
              dfWingEl.textContent = 'AERO';
              dfWingEl.classList.remove('open');
            }
          }
        } else {
          dfHud.classList.remove('active');
        }
      }

      function camClip(from, to) {
        let best = 1;
        const dx = to.x - from.x, dy = to.y - from.y, dz = to.z - from.z;
        for (const b of colliderGrid.near((from.x + to.x) * 0.5, (from.z + to.z) * 0.5, 6)) {
          if (b[4] < 1.5 || (b[3] - b[0] < 1 && b[5] - b[2] < 1)) continue;
          let tmin = 0, tmax = best, ok = true;
          for (const [o, d, lo, hi] of [
            [from.x, dx, b[0] - 0.3, b[3] + 0.3],
            [from.y, dy, b[1], b[4] + 0.3],
            [from.z, dz, b[2] - 0.3, b[5] + 0.3],
          ]) {
            if (Math.abs(d) < 1e-6) {
              if (o < lo || o > hi) { ok = false; break; }
            } else {
              let t1 = (lo - o) / d, t2 = (hi - o) / d;
              if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
              tmin = Math.max(tmin, t1);
              tmax = Math.min(tmax, t2);
              if (tmin > tmax) { ok = false; break; }
            }
          }
          if (ok && tmin < best) best = tmin;
        }
        return best;
      }

      function updateCamera(dt) {
        let dH = veh.heading - camHeading;
        dH = Math.atan2(Math.sin(dH), Math.cos(dH));
        camHeading += dH * Math.min(1, dt * 9.5);
        camIdle += dt;
        const spd = Math.hypot(veh.u, veh.v);
        camYaw = Math.atan2(Math.sin(camYaw), Math.cos(camYaw));
        const recenterGrace = throttleSmooth > 0.12 ? 0.25 : 0.9;
        if (!ptr.current && camIdle > recenterGrace && spd > 1.2) {
          const rate = throttleSmooth > 0.12 ? 6.5 : 4.2;
          camYaw *= Math.exp(-rate * dt);
          camPitch *= Math.exp(-rate * dt);
        }

        const mode = CAM_MODES[camMode];
        const portrait = camera.aspect < 1;
        let near = 0.4;
        let fov = (portrait ? 76 : 60) + Math.min(16, spd * 0.18);

        if (mode === 'cockpit') {
          chassis.updateWorldMatrix(true, false);
          camPos.set(0.36, 1.085, -0.2 + CAR_Z_OFFSET).applyMatrix4(chassis.matrixWorld);
          const ang = veh.heading + camYaw;
          const elev = -0.07 - camPitch * 0.5;
          camTarget.set(
            camPos.x + Math.sin(ang) * Math.cos(elev),
            camPos.y + Math.sin(elev),
            camPos.z + Math.cos(ang) * Math.cos(elev),
          );
          near = 0.12;
          fov = portrait ? 88 : 70;
        } else {
          const dist = (mode === 'close' ? 4.9 : 6.8) * (portrait ? 1.15 : 1);
          const height = mode === 'close' ? 1.7 : 2.5;
          const ang = camHeading + camYaw;
          const sy = spring.y;
          camTarget.set(veh.x + Math.sin(ang) * 1.2, sy + 1.0, veh.z + Math.cos(ang) * 1.2);
          camDesired.set(
            veh.x - Math.sin(ang) * dist * Math.cos(camPitch),
            sy + height + Math.sin(camPitch) * dist,
            veh.z - Math.cos(ang) * dist * Math.cos(camPitch),
          );
          const orig = new V(veh.x, sy + 1.4, veh.z);
          const clip = camClip(orig, camDesired);
          if (clip < 1) camDesired.lerpVectors(orig, camDesired, Math.max(0.15, clip - 0.04));
          camPos.lerp(camDesired, Math.min(1, dt * 14));
          if (camPos.distanceTo(camDesired) > 0.9) {
            camPos.sub(camDesired).setLength(0.9).add(camDesired);
          }
        }

        camera.position.copy(camPos);
        camera.lookAt(camTarget);
        if (Math.abs(camera.fov - fov) > 0.1 || Math.abs(camera.near - near) > 0.01) {
          camera.fov = fov;
          camera.near = near;
          camera.updateProjectionMatrix();
        }
      }

      function clearInputs() {
        keys.clear();
        ptr.current = null;
        for (const k in touch) touch[k] = 0;
        document.querySelectorAll('.pad.on').forEach(el => el.classList.remove('on'));
      }

      function toast(msg) {
        const el = $('#toast');
        if (!el) return;
        el.textContent = msg;
        el.hidden = false;
        clearTimeout(toast._t);
        toast._t = setTimeout(() => { el.hidden = true; }, 2200);
      }

      function enter() {
        if (driving || drive.driving || variants.some(v => v.driving)) return;
        driving = true;
        rig.enabled = false;
        rig.keys.clear();
        if (document.pointerLockElement) document.exitPointerLock();
        clearInputs();
        camYaw = camPitch = 0;
        camIdle = 9;
        camHeading = veh.heading;
        const portrait = camera.aspect < 1;
        const initDist = (CAM_MODES[camMode] === 'close' ? 4.9 : 6.8) * (portrait ? 1.15 : 1);
        const initH = CAM_MODES[camMode] === 'close' ? 1.7 : 2.5;
        camPos.set(
          veh.x - Math.sin(veh.heading) * initDist,
          initH,
          veh.z - Math.cos(veh.heading) * initDist,
        );
        veh.reversing = false;
        document.body.classList.add('driving');
        dfHud.classList.toggle('active', Boolean(cfg.downforceMeter));
        $('#enter-btn').hidden = true;
        audio.start();
        toast(cfg.toastStart);
      }

      function exit() {
        if (!driving) return;
        if (Math.hypot(veh.u, veh.v) > 2.5) {
          toast('Slow down to exit');
          return;
        }
        veh.u = veh.v = veh.r = veh.omega = veh.ax = veh.ay = veh.boost = 0;
        driving = false;
        clearInputs();
        audio.stop();
        document.body.classList.remove('driving');
        dfHud.classList.remove('active');
        camera.near = 0.8;
        camera.fov = 68;
        camera.updateProjectionMatrix();
        const s = Math.sin(veh.heading), c = Math.cos(veh.heading);
        rig.teleport(
          [veh.x - s * 6 + c * 3, 3, veh.z - c * 6 - s * 3],
          [veh.x, 0.8, veh.z],
        );
        rig.enabled = true;
      }

      function toggleReverse() {
        if (Math.hypot(veh.u, veh.v) > 1.0) {
          toast('Stop before changing between D and R');
          return;
        }
        veh.reversing = !veh.reversing;
        veh.gear = 1;
        veh.shiftTimer = 0;
        veh.omega = 0;
        veh.v = 0;
        veh.r = 0;
        veh.steer *= 0.5;
        toast(veh.reversing ? 'Reverse (R)' : 'Drive (D)');
      }

      function cycleCamera() {
        camMode = (camMode + 1) % CAM_MODES.length;
        camYaw = camPitch = 0;
        const lbl = CAM_MODES[camMode];
        toast(lbl[0].toUpperCase() + lbl.slice(1) + ' camera');
      }

      let wasPaused = false;
      function update(dt, paused) {
        time += dt;
        if (paused !== wasPaused) {
          wasPaused = paused;
          if (paused) {
            audio.suspend();
            clearInputs();
          } else if (driving) {
            audio.resume();
          }
        }

        if (!paused) {
          if (driving) {
            const gas = (keys.has('KeyW') || keys.has('ArrowUp') || touch.gas) ? 1 : 0;
            const brk = (keys.has('KeyS') || keys.has('ArrowDown') || keys.has('Space') || touch.brake) ? 1 : 0;
            const steerIn = ((keys.has('KeyA') || keys.has('ArrowLeft') || touch.left) ? 1 : 0) -
                            ((keys.has('KeyD') || keys.has('ArrowRight') || touch.right) ? 1 : 0);
            throttleSmooth += clamp(gas - throttleSmooth, -8 * dt, 5.4 * dt);
            brakeSmooth += clamp(brk - brakeSmooth, -10 * dt, 6.2 * dt);

            updateSurface();
            const steps = Math.max(1, Math.ceil(dt * 480));
            const h = dt / steps;
            veh.shifted = 0;
            veh.impact = 0;
            for (let i = 0; i < steps; i++) {
              physicsStep(h, throttleSmooth, brakeSmooth, steerIn);
              collidePhysics();
            }

            if (veh.shifted) audio.shift(veh.shifted);
            if (veh.impact > 1.5) audio.impact(veh.impact);
            audio.update(dt, {
              rpm: veh.rpm,
              throttle: throttleSmooth,
              boost: veh.boost,
              speed: Math.hypot(veh.u, veh.v),
              slip: veh.slip,
              braking: brakeSmooth > 0.08,
              shifting: veh.shiftTimer > 0,
              overrun: veh.overrunTimer,
            });
          } else {
            throttleSmooth = brakeSmooth = 0;
            for (const w of wheels) w.heat = Math.max(0, w.heat - dt * 0.08);
            if (cfg.activeWing) {
              veh.wingLift *= Math.exp(-6 * dt);
              veh.wingAngle *= Math.exp(-6 * dt);
            }
          }
          syncVisual(dt);
        }

        if (driving) {
          updateCamera(dt);
          drawDial();
          const sel = $('#selector');
          if (sel) sel.textContent = veh.reversing ? 'R' : 'D';
        }

        beacon.visible = !driving && !drive.driving && !variants.some(v => v.driving);
        beacon.position.set(veh.x, 2.6 + Math.sin(time * 3.1 + (cfg.id === 'v3' ? 1.5 : 0)) * 0.15, veh.z);
        beacon.rotation.y = time * 1.6;
      }

      syncVisual(0.016);

      return {
        id: cfg.id,
        cfg,
        get driving() { return driving; },
        enter,
        exit,
        toggleReverse,
        cycleCamera,
        resetState,
        syncVisual,
        update,
        setVolume: v => audio.setVolume(v),
        setAssists: v => { veh.assists = v; },
        onKeyDown: e => {
          keys.add(e.code);
          if (e.code === 'KeyR') toggleReverse();
          if (e.code === 'KeyC') cycleCamera();
          if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
        },
        onKeyUp: e => keys.delete(e.code),
        clearInputs,
        onDragLook: (dx, dy) => {
          camYaw = Math.atan2(Math.sin(camYaw - dx * 0.0042), Math.cos(camYaw - dx * 0.0042));
          camPitch = clamp(camPitch + dy * 0.0034, -0.2, 0.9);
          camIdle = 0;
        },
        vehicle: veh,
        wheels,
      };
    }

    // Spawn V2 and V3 around Original Ostara GT without overlapping each other or colliders
    const occupied = [{ x: parking.x, z: parking.z }];
    for (const cfg of VARIANT_CFGS) {
      const sp = findSpawnSpot(cfg.spawnCandidates, occupied);
      occupied.push(sp);
      variants.push(createOstaraVariant(cfg, sp));
    }

    function activeVariant() {
      return variants.find(v => v.driving) || null;
    }

    function distTo(tx, tz) {
      return Math.hypot(camera.position.x - tx, camera.position.z - tz);
    }

    function tryEnterClosest() {
      if (drive.driving || activeVariant() || !$('#menu').hidden) return;
      let bestDist = distTo(drive.vehicle.x, drive.vehicle.z);
      let bestTarget = null;
      for (const v of variants) {
        const d = distTo(v.vehicle.x, v.vehicle.z);
        if (d <= 11 && d <= bestDist) {
          bestDist = d;
          bestTarget = v;
        }
      }
      if (bestTarget) {
        bestTarget.enter();
      } else if (bestDist <= 11 && window.__ostaraEnter) {
        window.__ostaraEnter();
      }
    }

    function resetToParking() {
      const occ = [{ x: parking.x, z: parking.z }];
      for (const v of variants) {
        const sp = findSpawnSpot(v.cfg.spawnCandidates, occ);
        occ.push(sp);
        v.resetState(sp.x, sp.z, sp.heading);
        v.syncVisual(0.016);
      }
    }

    function updateAll(dt, paused) {
      for (const v of variants) {
        v.update(dt, paused);
      }
      const active = activeVariant();
      if (!active && !drive.driving) {
        dfHud.classList.remove('active');
      }

      // Arbitrate shared #enter-btn DRIVE button across Original, V2, and V3
      const enterBtn = $('#enter-btn');
      const canCam = camera.position.y <= 12;
      if (active || drive.driving || paused || !canCam) {
        enterBtn.hidden = true;
        enterBtn.classList.remove('v2-target', 'v3-target');
        return;
      }

      let bestDist = distTo(drive.vehicle.x, drive.vehicle.z);
      let bestVar = null;
      for (const v of variants) {
        const d = distTo(v.vehicle.x, v.vehicle.z);
        if (d <= 11 && d <= bestDist) {
          bestDist = d;
          bestVar = v;
        }
      }

      enterBtn.classList.remove('v2-target', 'v3-target');
      if (bestVar) {
        enterBtn.hidden = false;
        enterBtn.textContent = bestVar.cfg.buttonLabel;
        enterBtn.classList.add(bestVar.cfg.targetClass);
      } else if (bestDist <= 11) {
        enterBtn.hidden = false;
        enterBtn.textContent = 'DRIVE';
      } else {
        enterBtn.hidden = true;
      }
    }

    // Wire shared Menu, Keyboard, and Drag-look listeners ONCE delegating cleanly to active variant
    $('#volume')?.addEventListener('input', e => {
      const val = +e.target.value;
      for (const v of variants) v.setVolume(val);
    });
    $('#assists')?.addEventListener('change', e => {
      const checked = e.target.checked;
      for (const v of variants) v.setAssists(checked);
    });

    addEventListener('keydown', e => {
      const a = activeVariant();
      if (!$('#menu').hidden || !a) return;
      a.onKeyDown(e);
    });
    addEventListener('keyup', e => {
      for (const v of variants) v.onKeyUp(e);
    });
    addEventListener('blur', () => {
      for (const v of variants) v.clearInputs();
    });

    const canvas = $('#view');
    canvas.addEventListener('pointerdown', e => {
      if (activeVariant() && e.target === canvas) {
        ptr.current = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
      }
    });
    canvas.addEventListener('pointermove', e => {
      const a = activeVariant();
      if (!a || ptr.current?.id !== e.pointerId) return;
      const dx = e.clientX - ptr.current.x;
      const dy = e.clientY - ptr.current.y;
      if (!ptr.current.moved && Math.hypot(dx, dy) < 8) return;
      ptr.current.moved = true;
      a.onDragLook(dx, dy);
      ptr.current.x = e.clientX;
      ptr.current.y = e.clientY;
    });
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      canvas.addEventListener(ev, e => { if (ptr.current?.id === e.pointerId) ptr.current = null; });
      addEventListener(ev, e => { if (ptr.current?.id === e.pointerId) ptr.current = null; });
    }
    document.querySelectorAll('.pad, #selector').forEach(el => {
      el.addEventListener('pointerdown', () => { ptr.current = null; });
    });

    // FPS limit & Ostara GT Tuning Menu wiring (V1, V2, V3)
    const STOCK_TUNE = {
      v1: { hp: 440, spoiler: 3, grip: 42 },
      v2: { hp: 685, spoiler: 5, grip: 50 },
      v3: { hp: 920, spoiler: 12, grip: 68 },
    };
    const v1BaseTorque = (window.__city.v1Spec?.torque || []).map(p => [p[0], p[1]]);
    let tuneState = (() => {
      try {
        const raw = JSON.parse(localStorage.getItem('ostara-tuning-all') || localStorage.getItem('ostara-tuning-v1v2') || '{}');
        return {
          v1: { ...STOCK_TUNE.v1, ...(raw.v1 || {}) },
          v2: { ...STOCK_TUNE.v2, ...(raw.v2 || {}) },
          v3: { ...STOCK_TUNE.v3, ...(raw.v3 || {}) },
        };
      } catch {
        return { v1: { ...STOCK_TUNE.v1 }, v2: { ...STOCK_TUNE.v2 }, v3: { ...STOCK_TUNE.v3 } };
      }
    })();

    function computeGripProfile(val) {
      const g = clamp(val, 0, 100);
      let muF, muR;
      if (g <= 50) {
        const t = g / 50;
        muF = 0.72 + (1.24 - 0.72) * t;
        muR = 0.48 + (1.38 - 0.48) * Math.pow(t, 0.85);
      } else {
        const t = (g - 50) / 50;
        muF = 1.24 + (3.50 - 1.24) * Math.pow(t, 1.35);
        muR = 1.38 + (3.90 - 1.38) * Math.pow(t, 1.35);
      }
      const driftFactor = g < 35 ? (35 - g) / 35 : 0;
      return { muF, muR, driftFactor };
    }

    function applyCarTuning(carId, cfgObj) {
      const stock = STOCK_TUNE[carId] || STOCK_TUNE.v1;
      const hp = clamp(Number(cfgObj.hp ?? stock.hp), 0, 1600);
      const spoiler = clamp(Number(cfgObj.spoiler ?? stock.spoiler), 0, 50);
      const grip = clamp(Number(cfgObj.grip ?? stock.grip), 0, 100);
      const { muF, muR, driftFactor } = computeGripProfile(grip);

      if (carId === 'v1' && window.__city.v1Spec) {
        const s = window.__city.v1Spec;
        const hpScale = hp / 440;
        if (v1BaseTorque.length) {
          s.torque = v1BaseTorque.map(([rpm, tq]) => [rpm, tq * hpScale]);
        }
        // 50 => 850 lbf (3780.988 N) at 150 km/h (41.6667 m/s): 0.5*1.2*downforce*41.6667^2 = 3781 => downforce = 3.62975
        s.downforce = (spoiler / 50) * 3.62975;
        s.grip = muF;
        s.gripRearBonus = muR / muF;
        s.driftFactor = driftFactor;
      } else if (carId === 'v2') {
        V2_SPEC.hpScale = hp / 685;
        // 50 => 850 lbf (3780.988 N) at 150 km/h (41.6667 m/s): 0.5*1.225*downforce*41.6667^2 = 3781 => downforce = 3.55567
        V2_SPEC.downforce = (spoiler / 50) * 3.55567;
        V2_SPEC.gripFront = muF;
        V2_SPEC.gripRear = muR;
        V2_SPEC.driftFactor = driftFactor;
      } else if (carId === 'v3') {
        V3_SPEC.hpScale = hp / 920;
        V3_SPEC.downforce = (spoiler / 50) * 3.55567;
        V3_SPEC.gripFront = muF * 1.12;
        V3_SPEC.gripRear = muR * 1.12;
        V3_SPEC.driftFactor = driftFactor;
      }
    }

    function saveTuning() {
      try { localStorage.setItem('ostara-tuning-all', JSON.stringify(tuneState)); } catch {}
    }

    applyCarTuning('v1', tuneState.v1);
    applyCarTuning('v2', tuneState.v2);
    applyCarTuning('v3', tuneState.v3);

    // FPS limit selector (default maxed at 120 FPS)
    const fpsSel = $('#fps-limit');
    let savedFps = 120;
    try {
      const f = Number(localStorage.getItem('ostara-fps-limit') || 120);
      if ([30, 60, 90, 120].includes(f)) savedFps = f;
    } catch {}
    window.__cityMaxFps = Math.min(120, savedFps);
    if (fpsSel) {
      fpsSel.value = String(window.__cityMaxFps);
      fpsSel.onchange = () => {
        const val = clamp(Number(fpsSel.value) || 120, 30, 120);
        window.__cityMaxFps = val;
        try { localStorage.setItem('ostara-fps-limit', String(val)); } catch {}
      };
    }

    let selectedTuneCar = 'v1';
    const hpSlider = $('#tune-hp'), spSlider = $('#tune-sp'), grSlider = $('#tune-gr');
    const hpValEl = $('#tune-hp-v'), spValEl = $('#tune-sp-v'), grValEl = $('#tune-gr-v');
    const tuneTabs = Array.from(document.querySelectorAll('[data-tune-car]'));

    function gripTag(g) {
      if (g <= 12) return 'Drift';
      if (g <= 32) return 'Loose';
      if (g <= 62) return 'Sport';
      if (g <= 86) return 'Track';
      return 'Pure Glue';
    }

    function renderTuneUI() {
      const cur = tuneState[selectedTuneCar];
      tuneTabs.forEach(btn => btn.classList.toggle('active', btn.dataset.tuneCar === selectedTuneCar));
      if (hpSlider) hpSlider.value = String(cur.hp);
      if (spSlider) spSlider.value = String(cur.spoiler);
      if (grSlider) grSlider.value = String(cur.grip);
      if (hpValEl) hpValEl.textContent = Math.round(cur.hp) + ' HP';
      if (spValEl) spValEl.textContent = Math.round(cur.spoiler) + ' · ' + Math.round((cur.spoiler / 50) * 850) + ' lbs @ 150km/h';
      if (grValEl) grValEl.textContent = Math.round(cur.grip) + ' · ' + gripTag(cur.grip);
    }

    tuneTabs.forEach(btn => {
      btn.onclick = () => {
        const id = btn.dataset.tuneCar;
        selectedTuneCar = (id === 'v2' || id === 'v3') ? id : 'v1';
        renderTuneUI();
      };
    });

    function onTuneInput() {
      const cur = tuneState[selectedTuneCar];
      cur.hp = Number(hpSlider?.value ?? cur.hp);
      cur.spoiler = Number(spSlider?.value ?? cur.spoiler);
      cur.grip = Number(grSlider?.value ?? cur.grip);
      applyCarTuning(selectedTuneCar, cur);
      saveTuning();
      renderTuneUI();
    }
    if (hpSlider) hpSlider.oninput = onTuneInput;
    if (spSlider) spSlider.oninput = onTuneInput;
    if (grSlider) grSlider.oninput = onTuneInput;

    const resetTuneBtn = $('#tune-reset');
    if (resetTuneBtn) {
      resetTuneBtn.onclick = () => {
        tuneState[selectedTuneCar] = { ...STOCK_TUNE[selectedTuneCar] };
        applyCarTuning(selectedTuneCar, tuneState[selectedTuneCar]);
        saveTuning();
        renderTuneUI();
      };
    }

    // Automatically focus the active car tab when opening menu
    $('#pause-btn')?.addEventListener('click', () => {
      const act = activeVariant();
      if (act?.id === 'v3') selectedTuneCar = 'v3';
      else if (act?.id === 'v2') selectedTuneCar = 'v2';
      else if (drive.driving) selectedTuneCar = 'v1';
      renderTuneUI();
    });
    renderTuneUI();

    async function downloadStandaloneHtml(btn) {
      const origText = btn ? btn.textContent : 'Download index.html';
      if (btn) { btn.disabled = true; btn.textContent = 'Preparing index.html…'; }
      try {
        let htmlText = '';
        for (const url of ['/downloads/index.html', location.href]) {
          try {
            const res = await fetch(url, { credentials: 'include', cache: 'no-store' });
            if (res.ok) {
              const txt = await res.text();
              if (txt.length > 500000 && txt.includes('__ostaraCars')) {
                htmlText = txt;
                break;
              }
            }
          } catch {}
        }
        if (!htmlText) {
          const clone = document.documentElement.cloneNode(true);
          clone.querySelector('#df-meter')?.remove();
          const spawns = clone.querySelector('#spawns');
          if (spawns) spawns.innerHTML = '';
          const infoList = clone.querySelector('#info-list');
          if (infoList) infoList.innerHTML = '';
          const join = clone.querySelector('#join');
          if (join) join.hidden = false;
          const hud = clone.querySelector('#hud');
          if (hud) hud.hidden = true;
          const menu = clone.querySelector('#menu');
          if (menu) menu.hidden = true;
          const loading = clone.querySelector('#loading');
          if (loading) loading.hidden = false;
          const solo = clone.querySelector('#solo-btn');
          if (solo) { solo.disabled = true; solo.textContent = 'Loading city…'; }
          const jbtn = clone.querySelector('#jbtn');
          if (jbtn) { jbtn.disabled = true; jbtn.textContent = 'Loading…'; }
          const body = clone.querySelector('body');
          if (body) body.className = '';
          htmlText = '<!doctype html>' + clone.outerHTML;
        }
        const blob = new Blob([htmlText], { type: 'text/html;charset=utf-8' });
        const blobUrl = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = blobUrl;
        a.download = 'index.html';
        a.style.display = 'none';
        document.body.appendChild(a);
        a.click();
        setTimeout(() => {
          a.remove();
          URL.revokeObjectURL(blobUrl);
        }, 5000);
        const t = $('#toast');
        if (t) { t.textContent = 'Downloading index.html…'; t.hidden = false; setTimeout(() => { t.hidden = true; }, 2200); }
      } catch (err) {
        const t = $('#toast');
        if (t) { t.textContent = 'Download unavailable here'; t.hidden = false; setTimeout(() => { t.hidden = true; }, 2400); }
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = origText; }
      }
    }
    for (const id of ['#join-dl-html', '#menu-dl-html']) {
      const b = $(id);
      if (b) b.onclick = () => downloadStandaloneHtml(b);
    }

    const api = {
      get driving() { return Boolean(activeVariant()); },
      get active() { return activeVariant(); },
      enter: () => activeVariant()?.enter?.(),
      exit: () => activeVariant()?.exit(),
      toggleReverse: () => activeVariant()?.toggleReverse(),
      cycleCamera: () => activeVariant()?.cycleCamera(),
      tryEnterClosest,
      resetToParking,
      update: updateAll,
      applyCarTuning,
      variants,
      v2: variants[0],
      v3: variants[1],
    };

    window.__ostaraCars = api;
    window.__ostaraV2 = variants[0];
  }
})();
</script>
`;

const bodyCloseIdx = html.lastIndexOf('</body>');
if (bodyCloseIdx === -1) {
  throw new Error('</body> not found');
}
html = html.slice(0, bodyCloseIdx) + ostaraCarsAddon + html.slice(bodyCloseIdx);

fs.writeFileSync(outPath, html, 'utf8');
const downloadDir = path.resolve('public/downloads');
fs.mkdirSync(downloadDir, { recursive: true });
const downloadPath = path.join(downloadDir, 'index.html');
fs.writeFileSync(downloadPath, html, 'utf8');
console.log('Generated Ostara GT V2 & V3 build:', outPath, 'and downloadable:', downloadPath, 'size:', html.length, 'bytes');
