// Fireworks run on the graphics card: every spark's position is worked out from its launch speed, air drag and gravity.
function Fireworks(scene) {
  const T = THREE, STARS = 170, TR = 32, POOL = 48, KINDS = {}, live = [], free = [], rockets = [];
  const vs = `attribute vec3 dir;attribute vec4 rnd;uniform float t,life,speed,drag,grav,trail,scale,px,crackle,gain;varying vec3 c;uniform vec3 c1,c2;
  void main(){float k=rnd.w,a=max(0.,t-k*trail*min(1.,.25+t*.7)),L=life*(.75+.35*rnd.y);
   vec3 p=dir*speed*rnd.x*(1.-exp(-drag*a))/drag;p.y-=grav*(a-(1.-exp(-drag*a))/drag)/drag;
   float f=1.-smoothstep(L*.35,L,t),tw=mix(1.,step(.45,fract(sin(floor(t*22.+rnd.z*40.)*(rnd.y+1.)*91.7)*437.5))*2.2,crackle*smoothstep(L*.3,L*.6,t));
   float b=mix(.015,1.,smoothstep(.02,.34,t))*f*tw*pow(1.-k,1.7)*step(k*.02,t);c=mix(mix(vec3(1.,.93,.8)*1.6,c1,smoothstep(0.,.22,t)),c2,smoothstep(L*.35,L*.75,t))*b*(1.5+2.*exp(-t*6.))*gain;
   vec4 m=modelViewMatrix*vec4(p*scale,1.);gl_Position=projectionMatrix*m;gl_PointSize=b<.004?0.:max(1.3,px*scale*(k==0.?.78:.46-.2*k)/-m.z);}`;
  const fs = `varying vec3 c;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c*exp(-d*d*3.)*smoothstep(1.,.8,d),1.);}`;
  const geo = f => { const d = [], r = []; for (let i = 0; i < STARS; i++) { const [v, sp] = f(i), a = Math.random(), b = Math.random(); for (let k = 0; k < TR; k++) { d.push(...v); r.push(sp, a, b, k / TR); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(d, 3)); g.setAttribute('dir', new T.Float32BufferAttribute(d, 3)); g.setAttribute('rnd', new T.Float32BufferAttribute(r, 4)); return g; };
  const ball = i => { const y = 1 - 2 * (i + .5) / STARS, q = Math.sqrt(1 - y * y), a = i * 2.39996; return [q * Math.cos(a), y, q * Math.sin(a)]; };
  KINDS.peony = { g: geo(i => [ball(i), .92 + Math.random() * .12]), life: 2.3, trail: .32, drag: 1.7, speed: 15, grav: 2.2, cr: 0 };
  KINDS.gold = { g: geo(i => [ball(i), .8 + Math.random() * .25]), life: 3.6, trail: 1.1, drag: 1.45, speed: 14, grav: 3.2, cr: .4, gain: .7, col: ['#ffb347', '#ff7a1c'] };
  KINDS.double = { g: geo(i => [ball(i), i % 3 ? 1 : .48]), life: 2.4, trail: .3, drag: 1.7, speed: 16, grav: 2.2, cr: .5 };
  KINDS.ring = { g: geo(i => { const a = i / STARS * 6.283 * 2; return i % 3 ? [[Math.cos(a), .35 * Math.sin(a), Math.sin(a)], 1] : [ball(i), .5]; }), life: 2.2, trail: .28, drag: 1.7, speed: 16, grav: 1.8, cr: 0 };
  KINDS.palm = { g: geo(i => { const n = i % 14, a = n * .449 * 1.0001, u = .35 + .5 * ((n * 7 % 14) / 14), j = () => (Math.random() - .5) * .09; return [[Math.cos(a) * u + j(), .8 - u * .5 + j(), Math.sin(a) * u + j()], 1 + Math.random() * .12]; }), life: 3.2, trail: 1.3, drag: 1.3, speed: 15, grav: 4, cr: .2, gain: .3, col: ['#ffd27a', '#ff9a3c'] };
  KINDS.willow = { g: geo(i => [ball(i), .7 + Math.random() * .35]), life: 4.6, trail: 1.7, drag: 1.7, speed: 15, grav: 4.2, cr: .25, gain: .55, col: ['#ffc65c', '#c8781e'] };
  KINDS.crackle = { g: KINDS.peony.g, life: 2.6, trail: .16, drag: 2.1, speed: 14, grav: 2, cr: 1, gain: .5, col: ['#ffe2a0', '#ffd9b0'] };
  KINDS.blue = { g: KINDS.peony.g, life: 2.6, trail: .4, drag: 1.7, speed: 15, grav: 2, cr: 0, gain: 1.1, col: ['#2f62ff', '#86bcff'] };
  KINDS.strobe = { g: geo(i => [ball(i), .35 + Math.random() * .7]), life: 4.2, trail: .05, drag: 1.9, speed: 15, grav: 2.4, cr: 1, gain: 1.1, col: ['#ffffff', '#e8f0ff'] };
  KINDS.split = { g: KINDS.gold.g, life: 1.5, trail: .4, drag: 1.7, speed: 13, grav: 1.8, cr: 0, gain: .6, split: 1 };
  for (let i = 0; i < POOL; i++) { const m = new T.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending,
      uniforms: { t: { value: 0 }, life: { value: 1 }, speed: { value: 1 }, drag: { value: 1 }, grav: { value: 1 }, trail: { value: 1 }, scale: { value: 1 }, px: { value: 1 }, crackle: { value: 0 }, gain: { value: 1 }, c1: { value: new T.Color() }, c2: { value: new T.Color() } } });
    const p = new T.Points(KINDS.peony.g, m); p.visible = false; p.frustumCulled = false; p.renderOrder = 20; scene.add(p); free.push(p); }
  const RN = 90, rg = new T.BufferGeometry(); { const a = []; for (let i = 0; i < RN; i++) a.push(i / RN, Math.random(), Math.random()); rg.setAttribute('position', new T.Float32BufferAttribute(a, 3)); }
  const rvs = `uniform vec3 A,B;uniform float t,dur,px,scale;varying float b;float e(float x){x=clamp(x,0.,1.);return 1.-(1.-x)*(1.-x);}
   void main(){float k=position.x,u=t/dur-k*.3;vec3 p=mix(A,B,e(u));float g=k*.6;p.xz+=(position.yz-.5)*g*scale*1.1;p.y-=g*g*2.*scale;b=step(0.,u)*step(t/dur,1.+k*.3)*pow(1.-k,1.4)*(1.-smoothstep(.9,1.25,t/dur));
   vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=b<.004?0.:max(1.3,px*scale*(k<.01?.9:.42)/-m.z);}`;
  const rfs = `varying float b;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.5,.85,.42)*b*exp(-d*d*3.)*smoothstep(1.,.8,d),1.);}`;
  const rfree = []; for (let i = 0; i < 40; i++) { const m = new T.ShaderMaterial({ vertexShader: rvs, fragmentShader: rfs, transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, uniforms: { A: { value: new T.Vector3() }, B: { value: new T.Vector3() }, t: { value: 0 }, dur: { value: 1 }, px: { value: 1 }, scale: { value: 1 } } }); const p = new T.Points(rg, m); p.visible = false; p.frustumCulled = false; p.renderOrder = 19; scene.add(p); rfree.push(p); }
  const PAL = [['#ffb347', '#ff7a1c'], ['#2f6bff', '#8fc4ff'], ['#2456ff', '#5aa8ff'], ['#ffd27a', '#ff9a3c'], ['#ffffff', '#ffc864'], ['#38a6ff', '#ffffff']];
  const api = { onburst() { }, onlaunch() { }, live,
    launch(A, B, scale, kind) { const r = rfree.pop(); if (!r) return; const u = r.material.uniforms; u.A.value.copy(A); u.B.value.copy(B); u.t.value = 0; u.dur.value = .95 + Math.random() * .3; u.scale.value = scale; r.visible = true; r.kind = kind; r.done = false; rockets.push(r); api.onlaunch(scale); },
    dur(v) { if (rockets.length) rockets[rockets.length - 1].material.uniforms.dur.value = v; },
    burst(at, scale, kind) { const p = free.pop(); if (!p) return; const names = Object.keys(KINDS); kind = kind || names[Math.random() * names.length | 0]; const K = KINDS[kind], u = p.material.uniforms, col = K.col || PAL[Math.random() * PAL.length | 0];
      p.geometry = K.g; p.position.copy(at); p.rotation.set((Math.random() - .5) * (kind === 'ring' ? 2 : .4), Math.random() * 6, 0); u.t.value = 0; u.life.value = K.life; u.speed.value = K.speed * (.85 + Math.random() * .35); u.drag.value = K.drag; u.grav.value = K.grav; u.trail.value = K.trail; u.crackle.value = K.cr; u.gain.value = K.gain || 1; u.scale.value = scale; u.c1.value.set(col[0]).multiplyScalar(1.7); u.c2.value.set(col[1]).multiplyScalar(1.3); p.visible = true; p.K = K; p.broke = false; live.push(p); api.onburst(kind, at); },
    update(dt, px) { for (let i = live.length; i--;) { const p = live[i], u = p.material.uniforms; u.t.value += dt; u.px.value = px * .34; if (p.K.split && !p.broke && u.t.value > .85) { p.broke = true; const r = 5.6 * u.scale.value; for (let j = 0; j < 5; j++) { const a = j * 1.2566 + p.rotation.y; api.burst(p.position.clone().add(new T.Vector3(Math.cos(a) * r, Math.sin(a * 2) * r * .4, Math.sin(a) * r)), u.scale.value * .42, 'crackle'); } } if (u.t.value > u.life.value * 1.15) { p.visible = false; live.splice(i, 1); free.push(p); } }
      for (let i = rockets.length; i--;) { const r = rockets[i], u = r.material.uniforms; u.t.value += dt; u.px.value = px * .34; if (!r.done && u.t.value >= u.dur.value) { r.done = true; api.burst(u.B.value, u.scale.value, r.kind); } if (u.t.value > u.dur.value * 1.35) { r.visible = false; rockets.splice(i, 1); rfree.push(r); } } },
    clear() { for (const p of live.splice(0)) { p.visible = false; free.push(p); } for (const r of rockets.splice(0)) { r.visible = false; rfree.push(r); } } };
  return api;
}
