// ===== Yes, Chief! : world (scene, ship, props, people) =====
const Q = { pr: 1.5, low: /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) || matchMedia('(pointer:coarse)').matches };
const $ = s => document.querySelector(s);
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const rnd = (a, b) => a + Math.random() * (b - a), TAU = Math.PI * 2;
const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a, b) => Math.min(b, Math.max(a, x));

const renderer = new THREE.WebGLRenderer({ canvas: $('#gl'), antialias: true, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(32, 1, 2.5, 900);
const pm = new THREE.PMREMGenerator(renderer);
scene.environment = pm.fromScene(new THREE.RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.42;
scene.fog = new THREE.Fog(0xbfe3ea, 120, 520);

// ---------- materials and helpers ----------
const mats = {};
function mat(c, r = 0.6, m = 0, extra) {
  const k = c + '|' + r + '|' + m + (extra ? JSON.stringify(extra) : '');
  return mats[k] || (mats[k] = Q.low ? new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...(extra && extra.side ? { side: extra.side } : {}) }) : new THREE.MeshPhysicalMaterial({ color: c, roughness: r, metalness: m, ...extra }));
}
const vinyl = c => mat(c, 0.42, 0, { clearcoat: 0.5, clearcoatRoughness: 0.35 });
function mesh(g, m, x = 0, y = 0, z = 0, p, sh = true) {
  const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = sh; o.receiveShadow = true; if (p) p.add(o); return o;
}
const box = (w, h, d, m, x, y, z, p, r = 0.05) => mesh(new THREE.RoundedBoxGeometry(w, h, d, Q.low ? 1 : 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), m, x, y, z, p);
const cyl = (a, b, h, m, x, y, z, p, s = 24) => mesh(new THREE.CylinderGeometry(a, b, h, s), m, x, y, z, p);
const ball = (r, m, x, y, z, p, s = 24) => (s = Q.low ? Math.max(8, Math.round(s * 0.7)) : s, mesh(new THREE.SphereGeometry(r, s, Math.ceil(s * 0.7)), m, x, y, z, p));
const caps = (r, l, m, x, y, z, p) => mesh(new THREE.CapsuleGeometry(r, l, Q.low ? 3 : 6, Q.low ? 10 : 18), m, x, y, z, p);
const grp = (x = 0, y = 0, z = 0, p) => { const g = new THREE.Group(); g.position.set(x, y, z); if (p) p.add(g); return g; };
function tube(pts, r, m, p) { return mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(a => V3(...a)), false, 'catmullrom', 0.12), 40, r, 10), m, 0, 0, 0, p); }
function tex(w, h, draw, rx = 1, ry = 1) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t;
}
const lathe = (pts, m, x, y, z, p) => mesh(new THREE.LatheGeometry(pts.map(a => new THREE.Vector2(...a)), 36), m, x, y, z, p);

// ---------- sky, sea, sun ----------
const SUN = V3(0.42, 0.62, 0.66).normalize();
const skyU = { t: { value: 0 }, sun: { value: SUN } };
const SKY = `vec3 skyc(vec3 d,vec3 s){float h=max(d.y,0.);vec3 c=mix(vec3(.5,.83,.93),vec3(.02,.25,.66),pow(h,.6));
 float g=max(dot(d,s),0.);return c+vec3(1.,.85,.55)*(pow(g,350.)*4.+pow(g,8.)*.18);}`;
const sky = new THREE.Mesh(new THREE.SphereGeometry(700, 32, 20), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
  vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec3 d;uniform vec3 sun;uniform float t;${SKY}
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<${Q.low ? 3 : 5};i++){s+=a*n(p);p=p*2.03+7.;a*=.5;}return s;}
  void main(){vec3 v=normalize(d);vec3 c=skyc(v,sun);if(v.y>.01){vec2 p=v.xz/(v.y+.16)*1.7+t*.006;float k=smoothstep(.5,.78,fb(p));
   c=mix(c,mix(vec3(.8,.87,.92),vec3(1.05),smoothstep(.45,.85,fb(p+.25))),k*smoothstep(.01,.16,v.y)*.92);}
   gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }` }));
sky.renderOrder = 9; scene.add(sky);
const seaU = { t: skyU.t, sun: skyU.sun };
const sea = new THREE.Mesh(new THREE.PlaneGeometry(1100, 1100, Q.low ? 160 : 260, Q.low ? 160 : 260).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
  uniforms: seaU, vertexShader: `uniform float t;varying vec3 w;
  void main(){vec3 p=position;float e=length(p.xz)/550.;p.xz*=.12+.88*e;float k=1.-smoothstep(60.,260.,length(p.xz));
  p.y+=k*(sin(p.x*.32+t*1.1)*.22+sin(p.z*.41-t*.9+p.x*.13)*.2+sin((p.x+p.z)*.8+t*1.7)*.07);
  vec4 q=modelMatrix*vec4(p,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,
  fragmentShader: `uniform float t;uniform vec3 sun;varying vec3 w;${SKY}
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float ht(vec2 p){return n(p*.5+t*.35)*.9+n(p*1.3-t*.5)*.42+n(p*3.1+t*.8)*.16;}
  void main(){vec2 p=w.xz;float ds=distance(w,cameraPosition);float fade=1./(1.+ds*.018);float e=.12+ds*.004;
  float a=ht(p);vec3 N=normalize(vec3((a-ht(p+vec2(e,0)))/e*fade,1.6,(a-ht(p+vec2(0,e)))/e*fade));
  vec3 Vv=normalize(cameraPosition-w);float f=.03+.97*pow(1.-max(dot(N,Vv),0.),5.);
  vec3 R=reflect(-Vv,N);R.y=abs(R.y);vec3 deep=mix(vec3(.004,.1,.16),vec3(.01,.34,.36),a*.75);
  vec3 c=mix(deep,skyc(R,vec3(0,1,0))*.9,clamp(f,0.,.85));c+=vec3(1.,.9,.7)*pow(max(dot(R,sun),0.),260.)*3.;
  vec2 q=vec2(max(abs(p.x)-19.,0.),max(abs(p.y)-3.1,0.));float fo=smoothstep(2.6,0.,length(q)+n(p*1.6+t)*2.);
  fo+=smoothstep(1.17,1.34,a)*.35*fade;c=mix(c,vec3(.93,.98,.98),clamp(fo,0.,.9));
  c=mix(c,vec3(.45,.76,.86),smoothstep(120.,480.,ds));gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }` }));
sea.position.y = -2.5; sea.renderOrder = 8; scene.add(sea);
const sun = new THREE.DirectionalLight(0xfff0d8, 2.7);
sun.position.copy(SUN).multiplyScalar(30); sun.castShadow = true;
sun.shadow.mapSize.setScalar(Q.low ? 1024 : 3072); sun.shadow.radius = 3;
Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 9, bottom: -8, near: 5, far: 60 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
scene.add(sun);
const hemi = new THREE.HemisphereLight(0xd8f1ff, 0x6b7f78, 0.75); scene.add(hemi);

// ---------- ship ----------
const ship = grp(0, 0, 0, scene);
const RX = 6, RZ = 2.7, RH = 4.2;
const hullM = mat(0x3f6f8a, 0.45, 0.15), redM = mat(0xb23a2c, 0.6, 0.1), trim = vinyl(0xf4efe2), wood = mat(0xb27a45, 0.62), steel = mat(0xc4ced1, 0.3, 0.85), brass = mat(0xd8a441, 0.28, 0.9), navy = vinyl(0x17365c), dark = mat(0x1c262b, 0.5, 0.2), sigred = vinyl(0xd8402f);
hullM.side = redM.side = THREE.DoubleSide;
(function hull() {
  const half = x => { const a = x > 7 ? Math.pow(clamp((x - 7) / 15, 0, 1), 1.9) : x < -7 ? 0.35 * Math.pow(clamp((-x - 7) / 11, 0, 1), 2) : 0; return 2.95 * (1 - a); };
  const top = x => 4.62 + (x > 7 ? Math.pow((x - 7) / 15, 2) * 1.7 : 0);
  function loft(x0, x1, n, y0, y1, m) {
    for (const s of [1, -1]) {
      const p = [], ix = [];
      for (let i = 0; i <= n; i++) for (let j = 0; j <= 8; j++) {
        const u = i / n, v = j / 8, X = lerp(x0, x1, u), yt = y1 === null ? top(X) : y1, y = lerp(y0, yt, v);
        const rake = X > 7 ? (y + 2) * 0.28 * Math.pow((X - 7) / 15, 1.5) : 0;
        p.push(X + rake, y, s * half(X) * (1 - 0.1 * (X > 7 ? (1 - (y + 3) / 8) * ((X - 7) / 15) * 4 : 0)));
        if (i < n && j < 8) { const a = i * 9 + j; ix.push(a, a + 9, a + 1, a + 1, a + 9, a + 10); }
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals();
      mesh(g, m, 0, 0, 0, ship, false);
    }
  }
  loft(7, 22, 26, -1.7, null, hullM); loft(7, 22, 26, -3.4, -1.7, redM);
  loft(-18, -7, 14, -1.7, null, hullM); loft(-18, -7, 14, -3.4, -1.7, redM);
  loft(-7, 7, 2, -3.4, -1.7, redM);
  mesh(new THREE.PlaneGeometry(3.9, 8), hullM, -18, 0.6, 0, ship, false).rotation.y = -Math.PI / 2;
  // middle plates with openings
  const plate = holes => { const s = new THREE.Shape([[-7, -1.7], [7, -1.7], [7, 4.62], [-7, 4.62]].map(a => new THREE.Vector2(...a))); s.holes = holes; return new THREE.ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: false, curveSegments: 24 }); };
  const rect = (x0, y0, x1, y1, r = 0.18) => { const h = new THREE.Path(); h.moveTo(x0 + r, y0); h.lineTo(x1 - r, y0); h.quadraticCurveTo(x1, y0, x1, y0 + r); h.lineTo(x1, y1 - r); h.quadraticCurveTo(x1, y1, x1 - r, y1); h.lineTo(x0 + r, y1); h.quadraticCurveTo(x0, y1, x0, y1 - r); h.lineTo(x0, y0 + r); h.quadraticCurveTo(x0, y0, x0 + r, y0); return h; };
  const circ = (x, y, r) => { const h = new THREE.Path(); h.absarc(x, y, r, 0, TAU); return h; };
  mesh(plate([rect(-RX, -0.02, RX, RH, 0.3)]), hullM, 0, 0, 2.82, ship, false);
  const s = new THREE.Shape(); const o = rect(-RX - 0.16, -0.18, RX + 0.16, RH + 0.16, 0.4); s.curves = o.curves; s.holes = [rect(-RX + 0.02, 0, RX - 0.02, RH - 0.02, 0.28)];
  mesh(new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }), sigred, 0, 0, 2.93, ship, false);
  const holes = [rect(-4.05, 2.0, -2.05, 3.3, 0.16), circ(0.25, 2.75, 0.42), circ(4.95, 3.05, 0.42)];
  mesh(plate(holes), hullM, 0, 0, -2.96, ship, false);
  const wall = new THREE.Shape([[-RX, 0], [RX, 0], [RX, RH], [-RX, RH]].map(a => new THREE.Vector2(...a))); wall.holes = holes;
  const wt = tex(1024, 512, (c, w, h) => {
    c.fillStyle = '#efe6cf'; c.fillRect(0, 0, w, h); c.fillStyle = '#5fae9f'; c.fillRect(0, h * 0.56, w, h * 0.44);
    c.fillStyle = '#d8402f'; c.fillRect(0, h * 0.545, w, h * 0.018);
    for (let x = 0; x < w; x += 128) { c.fillStyle = 'rgba(0,30,30,.16)'; c.fillRect(x, 0, 3, h); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x + 3, 0, 2, h); for (let y = 14; y < h; y += 34) { c.fillStyle = 'rgba(0,30,30,.25)'; c.beginPath(); c.arc(x + 13, y + 1, 3.4, 0, 7); c.arc(x - 9, y + 1, 3.4, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(x + 12, y, 2.2, 0, 7); c.fill(); } }
    for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(90,60,30,${rnd(0.01, 0.05)})`; c.fillRect(rnd(0, w), rnd(0, h), rnd(2, 5), rnd(20, 120)); }
  }, 1 / 12, 1 / RH);
  wt.offset.set(0.5, 0);
  const wallM = new THREE.MeshStandardMaterial({ map: wt, roughness: 0.55, metalness: 0.05 });
  mesh(new THREE.ExtrudeGeometry(wall, { depth: 0.08, bevelEnabled: false }), wallM, 0, 0, -RZ - 0.08, ship);
  for (const x of [-RX, RX]) { const t = wt.clone(); t.repeat.set(0.45, 1); t.offset.set(0, 0); const m = mesh(new THREE.PlaneGeometry(5.6, RH), new THREE.MeshStandardMaterial({ map: t, roughness: 0.55 }), x, RH / 2, 0.05, ship, false); m.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; }
  const ft = tex(512, 512, (c, w) => { const n = 4, s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { c.fillStyle = (i + j) % 2 ? '#f3ecd9' : '#2f6f78'; c.fillRect(i * s, j * s, s, s); c.fillStyle = `rgba(0,0,0,${rnd(0, 0.07)})`; c.fillRect(i * s, j * s, s, s); c.strokeStyle = 'rgba(20,40,40,.4)'; c.lineWidth = 3; c.strokeRect(i * s, j * s, s, s); } }, 5.5, 2.55);
  const fl = mesh(new THREE.BoxGeometry(12, 0.12, 5.6), new THREE.MeshPhysicalMaterial({ map: ft, roughness: 0.32, clearcoat: 0.35, clearcoatRoughness: 0.25 }), 0, -0.06, 0.08, ship, false);
  fl.receiveShadow = true;
  box(12, 0.14, 5.7, trim, 0, RH + 0.06, 0.05, ship, 0.02).castShadow = false;
  // deck and superstructure
  const dk = mat(0x6e8a86, 0.7);
  box(14.2, 0.12, 5.9, dk, 0, 4.62, 0, ship, 0.02).castShadow = false;
  const ds = new THREE.Shape(); ds.moveTo(7, -2.95); for (let x = 7; x <= 22; x += 0.6) ds.lineTo(x + 1.7 * Math.pow((x - 7) / 15, 1.5), -half(x)); for (let x = 22; x >= 7; x -= 0.6) ds.lineTo(x + 1.7 * Math.pow((x - 7) / 15, 1.5), half(x));
  mesh(new THREE.ShapeGeometry(ds), dk, 0, 4.6, 0, ship, false).rotation.x = -Math.PI / 2;
  box(11, 0.1, 4.6, dk, -12.4, 4.6, 0, ship, 0.02).castShadow = false;
  const sup = vinyl(0xe9eceb), T = (w, h, d, x, y) => { const b = box(w, h, d, sup, x, y, 0, ship, 0.16); b.castShadow = false; return b; };
  T(9, 2.2, 4.3, -1.2, 5.75); T(5.4, 1.9, 3.8, 0.4, 7.7);
  for (let i = 0; i < 7; i++) { const g = box(0.58, 0.62, 0.1, dark, -1.8 + i * 0.73, 8.0, 1.9, ship, 0.05); g.castShadow = false; }
  for (let i = 0; i < 9; i++) { const g = cyl(0.24, 0.24, 0.1, dark, -5 + i * 0.95, 5.95, 2.17, ship); g.rotation.x = Math.PI / 2; g.castShadow = false; const r = mesh(new THREE.TorusGeometry(0.27, 0.05, 10, 24), brass, -5 + i * 0.95, 5.95, 2.2, ship, false); }
  const fun = grp(-4.2, 7.9, 0, ship); cyl(0.85, 1, 2.6, sup, 0, 0, 0, fun); cyl(0.88, 0.9, 0.7, sigred, 0, 0.75, 0, fun); cyl(0.86, 0.86, 0.3, dark, 0, 1.3, 0, fun); fun.rotation.z = 0.1;
  cyl(0.09, 0.14, 4.4, steel, 0.4, 10.6, 0, ship); box(2.2, 0.08, 0.08, steel, 0.4, 11.4, 0, ship);
  ship.radar = grp(0.4, 12.7, 0, ship); const rd = box(2, 0.42, 0.14, sigred, 0, 0, 0.1, ship.radar); rd.rotation.x = -0.2;
  const nm = tex(1024, 160, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 120px Impact,"Arial Black",sans-serif'; c.textAlign = 'center'; c.fillText('SEA DONKEY', w / 2, 122); });
  const nmM = new THREE.MeshStandardMaterial({ map: nm, transparent: true, roughness: 0.5 });
  const nn = mesh(new THREE.PlaneGeometry(5.6, 0.9), nmM, 0, -0.95, 3.0, ship, false); nn.receiveShadow = false;
  // rails
  for (const z of [2.75, -2.75]) for (const y of [5.05, 5.45]) { const r = cyl(0.025, 0.025, 14, steel, 0, y, z, ship, 8); r.rotation.z = Math.PI / 2; r.castShadow = false; }
  for (let x = -7; x <= 7; x += 1.4) cyl(0.03, 0.03, 0.85, steel, x, 5.05, 2.75, ship, 8).castShadow = false;
  // bunting
  const cols = [0xd8402f, 0xf5b82e, 0x2b7fb8, 0xf4efe2, 0x3f9d6b];
  for (let i = 0; i < 26; i++) { const u = i / 25, x = u < 0.5 ? lerp(-15, 0.4, u * 2) : lerp(0.4, 20, u * 2 - 1), v = u < 0.5 ? u * 2 : 2 - u * 2; const f = mesh(new THREE.PlaneGeometry(0.62, 0.5), mat(cols[i % 5], 0.8, 0, { side: 2 }), x, lerp(5.8, 12.2, v * v * 0.6 + v * 0.4), 0, ship, false); f.userData.flag = i; }
  ship.flags = ship.children.filter(o => o.userData.flag !== undefined);
})();

// ---------- kitchen ----------
const K = {}; // moving parts
const glassM = new THREE.MeshPhysicalMaterial({ color: 0xcfeef2, roughness: 0.05, transparent: true, opacity: 0.22, metalness: 0, depthWrite: false });
(function kitchen() {
  // ceiling pipes
  tube([[-5.9, 3.85, -2.3], [-1, 3.85, -2.3], [-0.6, 3.6, -2.3], [5.9, 3.6, -2.3]], 0.09, sigred, ship);
  tube([[-5.9, 3.6, -2.42], [1.2, 3.6, -2.42], [1.2, 2.9, -2.5], [1.2, 1.0, -2.5]], 0.05, brass, ship);
  const wh = grp(1.2, 2.0, -2.36, ship); mesh(new THREE.TorusGeometry(0.19, 0.035, 10, 28), sigred, 0, 0, 0, wh); for (let i = 0; i < 3; i++) { const b = cyl(0.02, 0.02, 0.36, sigred, 0, 0, 0, wh, 8); b.rotation.z = i * Math.PI / 3; } K.wheel = wh;
  // fridge
  const fr = grp(-5.05, 0, -1.95, ship), ice = vinyl(0xe8574a);
  box(1.5, 2.55, 0.08, ice, 0, 1.33, -0.62, fr); box(0.08, 2.55, 1.2, ice, -0.71, 1.33, 0, fr); box(0.08, 2.55, 1.2, ice, 0.71, 1.33, 0, fr); box(1.5, 0.1, 1.26, ice, 0, 2.6, 0, fr); box(1.5, 0.22, 1.2, ice, 0, 0.13, 0, fr);
  const inn = mat(0xf6fbfb, 0.4); box(1.36, 2.3, 0.03, inn, 0, 1.38, -0.56, fr); for (const y of [0.85, 1.6]) box(1.36, 0.035, 1.0, mat(0xd9eef0, 0.15), 0, y, -0.05, fr, 0.01);
  for (let i = 0; i < 3; i++) { const b = grp(-0.42 + i * 0.4, 1.62, -0.25, fr); cyl(0.09, 0.09, 0.32, mat([0xffffff, 0x3f9d6b, 0xf5b82e][i], 0.2), 0, 0.17, 0, b); cyl(0.04, 0.05, 0.14, sigred, 0, 0.4, 0, b); }
  K.fridgeDoor = grp(-0.73, 0, 0.62, fr); box(1.48, 2.3, 0.13, ice, 0.73, 1.4, 0.03, K.fridgeDoor, 0.06); box(1.3, 0.06, 0.03, steel, 0.73, 1.75, 0.1, K.fridgeDoor, 0.01); const hd = caps(0.04, 0.4, steel, 1.28, 1.3, 0.18, K.fridgeDoor);
  const mg = tex(256, 128, (c, w, h) => { c.fillStyle = '#f4efe2'; c.fillRect(0, 0, w, h); c.fillStyle = '#17365c'; c.font = '900 58px Impact,"Arial Black",sans-serif'; c.textAlign = 'center'; c.fillText('POLAR 9', w / 2, 84); });
  mesh(new THREE.PlaneGeometry(0.5, 0.25), new THREE.MeshStandardMaterial({ map: mg, roughness: 0.4 }), 0.45, 2.15, 0.1, K.fridgeDoor);
  K.fridgeLight = new THREE.PointLight(0xdff6ff, 0, 4, 1.6); K.fridgeLight.position.set(0, 2.1, 0.3); if (!Q.low) fr.add(K.fridgeLight);
  // counters
  const cab = vinyl(0x2b7a78), topM = mat(0xf3ead6, 0.25);
  const counter = (x0, x1) => { const w = x1 - x0, x = (x0 + x1) / 2; box(w, 0.9, 1.0, cab, x, 0.5, -2.15, ship, 0.04); const n = Math.round(w / 0.75); for (let i = 0; i < n; i++) { const X = x0 + w * (i + 0.5) / n; box(w / n - 0.1, 0.66, 0.05, vinyl(0x348f8b), X, 0.5, -1.64, ship, 0.03); const k = caps(0.022, 0.16, brass, X, 0.72, -1.59, ship); k.rotation.z = Math.PI / 2; } };
  counter(-4.2, -1.95); counter(-0.45, 1.0);
  box(1.5, 0.09, 1.1, topM, 0.27, 0.99, -2.13, ship, 0.03);
  box(0.62, 0.09, 1.1, topM, -3.9, 0.99, -2.13, ship, 0.03); box(0.62, 0.09, 1.1, topM, -2.25, 0.99, -2.13, ship, 0.03); box(1.1, 0.09, 0.16, topM, -3.07, 0.99, -1.66, ship, 0.03); box(1.1, 0.09, 0.22, topM, -3.07, 0.99, -2.56, ship, 0.03);
  box(1.08, 0.05, 0.75, steel, -3.07, 0.74, -2.1, ship, 0.01); const wat = mesh(new THREE.PlaneGeometry(1.02, 0.72), new THREE.MeshPhysicalMaterial({ color: 0x7fd3df, roughness: 0.05, transparent: true, opacity: 0.75 }), -3.07, 0.88, -2.1, ship, false); wat.rotation.x = -Math.PI / 2;
  tube([[-3.07, 1.0, -2.52], [-3.07, 1.5, -2.52], [-3.07, 1.62, -2.35], [-3.07, 1.45, -2.18]], 0.045, steel, ship); for (const x of [-3.3, -2.84]) cyl(0.06, 0.06, 0.12, sigred, x, 1.09, -2.52, ship);
  // stove
  const st = grp(-1.2, 0, -2.12, ship); box(1.44, 0.98, 1.06, mat(0x2a3338, 0.35, 0.5), 0, 0.52, 0, st, 0.06); box(1.1, 0.5, 0.05, mat(0x11181b, 0.1, 0.2), 0, 0.42, 0.53, st, 0.05); const hh = caps(0.03, 0.8, steel, 0, 0.74, 0.6, st); hh.rotation.z = Math.PI / 2;
  K.ovenGlow = new THREE.MeshStandardMaterial({ color: 0x1a0f08, emissive: 0xff6a1a, emissiveIntensity: 0 }); mesh(new THREE.PlaneGeometry(0.86, 0.32), K.ovenGlow, 0, 0.42, 0.562, st, false);
  K.coil = new THREE.MeshStandardMaterial({ color: 0x191919, emissive: 0xff3b0a, emissiveIntensity: 0, roughness: 0.6 });
  for (const x of [-0.36, 0.36]) for (const r of [0.08, 0.15, 0.22]) { const t = mesh(new THREE.TorusGeometry(r, 0.022, 8, 28), K.coil, x, 1.03, 0.06, st, false); t.rotation.x = Math.PI / 2; }
  for (let i = 0; i < 4; i++) { const k = cyl(0.055, 0.055, 0.06, sigred, -0.45 + i * 0.3, 0.88, 0.55, st); k.rotation.x = Math.PI / 2; }
  K.stoveLight = new THREE.PointLight(0xff7a2a, 0, 4, 1.8); K.stoveLight.position.set(0, 1.5, 0.3); if (!Q.low) st.add(K.stoveLight);
  const pan = grp(-1.2, 1.05, -2.02, ship); lathe([[0, 0], [0.44, 0], [0.52, 0.1], [0.5, 0.1], [0.43, 0.02], [0, 0.02]], mat(0x22282b, 0.35, 0.6), 0, 0, 0, pan).material.side = 2; const ph = caps(0.035, 0.4, wood, 0.62, 0.1, 0.32, pan); ph.rotation.set(0, -0.5, Math.PI / 2);
  const hood = lathe([[0.75, 0], [0.75, 0.12], [0.3, 0.6], [0.3, 1.2]], steel, -1.2, 2.55, -2.25, ship); hood.scale.set(1, 1, 0.6); hood.castShadow = false;
  // window
  const wf = grp(-3.05, 2.65, -2.66, ship); for (const [w, h, x, y] of [[2.2, 0.12, 0, 0.68], [2.2, 0.12, 0, -0.68], [0.12, 1.4, -1.04, 0], [0.12, 1.4, 1.04, 0]]) box(w, h, 0.16, brass, x, y, 0, wf, 0.04);
  K.window = grp(0, 0.62, 0.02, wf); const sash = trim; for (const [w, h, x, y] of [[1.96, 0.09, 0, -0.04], [1.96, 0.09, 0, -1.2], [0.09, 1.2, -0.95, -0.62], [0.09, 1.2, 0.95, -0.62], [0.06, 1.2, 0, -0.62]]) box(w, h, 0.07, sash, x, y, 0, K.window, 0.02); mesh(new THREE.PlaneGeometry(1.86, 1.16), glassM, 0, -0.62, 0, K.window, false);
  for (const [x, y] of [[0.25, 2.75], [4.95, 3.05]]) { mesh(new THREE.TorusGeometry(0.45, 0.075, 14, 40), brass, x, y, -2.66, ship); mesh(new THREE.CircleGeometry(0.42, 32), glassM, x, y, -2.68, ship, false); for (let i = 0; i < 8; i++) ball(0.028, steel, x + Math.cos(i * TAU / 8) * 0.45, y + Math.sin(i * TAU / 8) * 0.45, -2.58, ship, 8); }
  // shelf + radio
  box(2.7, 0.09, 0.62, wood, 2.75, 2.2, -2.38, ship, 0.02); for (const x of [1.65, 3.85]) { const b = box(0.08, 0.36, 0.42, brass, x, 2.0, -2.45, ship, 0.02); }
  const ra = K.radio = grp(3.75, 2.245, -2.35, ship); box(0.6, 0.4, 0.26, vinyl(0xf5b82e), 0, 0.21, 0, ra, 0.08); const sp = cyl(0.13, 0.13, 0.03, dark, -0.13, 0.2, 0.135, ra); sp.rotation.x = Math.PI / 2; K.radioDial = new THREE.MeshStandardMaterial({ color: 0xffe9b8, emissive: 0xffc04a, emissiveIntensity: 0 }); mesh(new THREE.PlaneGeometry(0.2, 0.1), K.radioDial, 0.14, 0.27, 0.136, ra); cyl(0.035, 0.035, 0.05, sigred, 0.14, 0.13, 0.14, ra).rotation.x = Math.PI / 2; const an = cyl(0.01, 0.01, 0.6, steel, 0.22, 0.68, 0, ra, 6); an.rotation.z = -0.3;
  // hanging pans under shelf
  for (let i = 0; i < 4; i++) { const p = grp(1.8 + i * 0.46, 2.12, -2.28, ship); cyl(0.012, 0.012, 0.36, steel, 0, -0.18, 0, p, 6); const c = cyl(0.17 - i * 0.02, 0.14 - i * 0.02, 0.07, i % 2 ? mat(0xc56a3a, 0.3, 0.8) : dark, 0, -0.5, 0, p); c.rotation.x = Math.PI / 2; p.userData.sw = i; (K.pans = K.pans || []).push(p); }
  // poster
  const po = tex(420, 560, (c, w, h) => { c.fillStyle = '#d8402f'; c.fillRect(0, 0, w, h); c.fillStyle = '#f4efe2'; c.fillRect(18, 18, w - 36, h - 36); c.fillStyle = '#17365c'; c.textAlign = 'center'; c.font = '900 74px Impact,"Arial Black",sans-serif'; ['THINK', 'BEFORE', 'YOU', 'ORDER'].forEach((t, i) => c.fillText(t, w / 2, 118 + i * 82)); c.fillStyle = '#d8402f'; c.beginPath(); c.arc(w / 2, 462, 52, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = '900 80px Impact,"Arial Black",sans-serif'; c.fillText('!', w / 2, 492); });
  const pp = mesh(new THREE.PlaneGeometry(0.86, 1.15), new THREE.MeshStandardMaterial({ map: po, roughness: 0.8 }), -5.97, 2.4, 0.9, ship, false); pp.rotation.y = Math.PI / 2;
  
  // table
  const tb = K.table = grp(1.7, 0, 0.45, ship); box(2.9, 0.11, 1.35, wood, 0, 1.02, 0, tb, 0.05); const cl = tex(256, 256, c => { c.fillStyle = '#f7f1e3'; c.fillRect(0, 0, 256, 256); c.fillStyle = 'rgba(43,127,184,.55)'; for (let i = 0; i < 8; i += 2) { c.fillRect(i * 32, 0, 32, 256); c.fillRect(0, i * 32, 256, 32); } }, 3, 1.4); box(2.2, 0.02, 1.37, new THREE.MeshStandardMaterial({ map: cl, roughness: 0.9 }), 0, 1.085, 0, tb, 0.005);
  for (const x of [-1.3, 1.3]) for (const z of [-0.52, 0.52]) cyl(0.07, 0.05, 0.98, wood, x, 0.49, z, tb);
  // bin
  const bi = grp(-5.35, 0, 0.0, ship); lathe([[0.02, 0.02], [0.3, 0.02], [0.38, 0.8], [0.42, 0.82], [0.42, 0.86], [0.35, 0.86], [0.27, 0.08], [0.02, 0.08]], mat(0x5f7b84, 0.35, 0.7), 0, 0, 0, bi); for (const y of [0.25, 0.5]) { const t = mesh(new THREE.TorusGeometry(0.325 + y * 0.09, 0.018, 8, 36), steel, 0, y, 0, bi, false); t.rotation.x = Math.PI / 2; }
  const bl = tex(128, 64, (c, w, h) => { c.fillStyle = '#f5b82e'; c.fillRect(0, 0, w, h); c.fillStyle = '#1c262b'; c.font = '900 50px Impact,"Arial Black",sans-serif'; c.textAlign = 'center'; c.fillText('BIN', w / 2, 51); }); mesh(new THREE.PlaneGeometry(0.34, 0.17), new THREE.MeshStandardMaterial({ map: bl, roughness: 0.5 }), 0, 0.42, 0.37, bi, false).rotation.x = -0.1;
  // door on right wall
  const dr = grp(5.95, 0, 0.95, ship); dr.rotation.y = -Math.PI / 2; const ds = box(1.25, 2.7, 0.1, vinyl(0x5d7f8c), 0, 1.42, 0, dr, 0.05); for (const y of [0.7, 2.1]) box(0.9, 0.9, 0.05, vinyl(0x6d919e), 0, y, 0.06, dr, 0.05); mesh(new THREE.TorusGeometry(0.16, 0.03, 8, 24), brass, -0.35, 1.4, 0.14, dr);
  // blanket for Sleepy
  const bk = box(1.9, 0.14, 0.95, vinyl(0x9b5a8f), -4.15, 0.07, 1.35, ship, 0.07); box(0.45, 0.16, 0.7, trim, -4.85, 0.2, 1.35, ship, 0.08);
  // captain's armchair and rug
  const rug = cyl(1.15, 1.15, 0.025, mat(0xb23a2c, 0.95), 4.75, 0.013, -1.25, ship, 48); const rg2 = cyl(0.92, 0.92, 0.03, mat(0xf0d9a4, 0.95), 4.75, 0.014, -1.25, ship, 48);
  const ch = grp(4.8, 0, -1.65, ship), lea = vinyl(0x7d3b24); box(1.25, 0.45, 1.05, lea, 0, 0.38, 0.05, ch, 0.14); box(1.25, 1.25, 0.32, lea, 0, 0.95, -0.42, ch, 0.15); for (const x of [-0.6, 0.6]) box(0.27, 0.72, 1.05, lea, x, 0.55, 0.05, ch, 0.12);
  // lamps
  K.lamps = [-2.6, 2.6].map(x => { const g = grp(x, RH, 0.1, ship); cyl(0.015, 0.015, 0.75, dark, 0, -0.38, 0, g, 6); lathe([[0.03, 0.22], [0.1, 0.2], [0.36, 0], [0.38, -0.02], [0.34, 0]], sigred, 0, -0.98, 0, g).material.side = 2; const m = new THREE.MeshStandardMaterial({ color: 0xfff3d0, emissive: 0xffd58a, emissiveIntensity: 3 }); ball(0.11, m, 0, -0.95, 0, g).castShadow = false; const l = new THREE.PointLight(0xffd9a0, 9, 9, 1.7); l.position.set(0, -1.15, 0); g.add(l); return { g, m, l }; });
  K.disco = (Q.low ? [0xff5fae] : [0xff2f6d, 0x2fd6ff, 0xffe12f]).map(c => { const l = new THREE.PointLight(c, 0, 8, 1.4); l.position.set(0, 3, 0.8); ship.add(l); return l; });
})();

// ---------- movable things ----------
const ITEM = {};
function flat(m) { m.userData.solo = true; return m; }
const build = {
  eggs(g) { const c = mat(0xa9b7a4, 0.95); box(0.74, 0.13, 0.46, c, 0, 0.07, 0, g, 0.05); for (let i = 0; i < 6; i++) { const e = ball(0.105, vinyl(i % 2 ? 0xfaf0dc : 0xe9bf94), -0.23 + (i % 3) * 0.23, 0.2, i < 3 ? -0.1 : 0.1, g, 18); e.scale.y = 1.28; } return 0.34; },
  fish(g) { const m = vinyl(0x4d9fc4), b = grp(0, 0.2, 0, g); const f = ball(0.2, m, 0, 0, 0, b); f.scale.set(1.9, 1, 0.62); const be = ball(0.19, vinyl(0xe9f3f2), 0.03, -0.035, 0, b); be.scale.set(1.75, 0.9, 0.62); const t = mesh(new THREE.ConeGeometry(0.2, 0.28, 4), m, -0.46, 0, 0, b); t.rotation.z = -Math.PI / 2; t.scale.z = 0.3; const d = mesh(new THREE.ConeGeometry(0.11, 0.2, 4), m, 0, 0.21, 0, b); d.scale.z = 0.3; for (const s of [1, -1]) { ball(0.055, mat(0xffffff, 0.2), 0.25, 0.05, s * 0.09, b, 12); ball(0.028, dark, 0.275, 0.055, s * 0.135, b, 10); } g.userData.body = f; return 0.4; },
  bread(g) { const m = vinyl(0xb9853f); const b = caps(0.17, 0.42, m, 0, 0.17, 0, g); b.rotation.z = Math.PI / 2; b.scale.set(1, 1, 1.15); for (let i = -1; i < 2; i++) { const s = box(0.05, 0.03, 0.26, mat(0xe8c78c, 0.8), i * 0.16, 0.335, 0, g, 0.01); s.rotation.y = 0.4; } for (let i = 0; i < 12; i++) { const a = rnd(0, 3.1), x = rnd(-0.28, 0.28); const q = ball(rnd(0.035, 0.07), mat(0x5fae5a, 0.95), x, 0.17 + Math.sin(a) * 0.15, Math.cos(a) * 0.17, g, 8); } return 0.36; },
  plates(g) { g.userData.dirt = []; for (let i = 0; i < 5; i++) { lathe([[0, 0.02], [0.2, 0.02], [0.33, 0.07], [0.34, 0.085], [0.2, 0.045], [0, 0.045]], mat(0xfafaf5, 0.18, 0, { clearcoat: 1 }), 0, i * 0.062, 0, g); if (i % 2 === 0) { const r = mesh(new THREE.TorusGeometry(0.33, 0.012, 6, 40), mat(0x2b7fb8, 0.3), 0, i * 0.062 + 0.078, 0, g, false); r.rotation.x = Math.PI / 2; } } for (let i = 0; i < 9; i++) { const d = ball(rnd(0.03, 0.08), mat(i % 2 ? 0x7a4a1f : 0x7f9a34, 0.7), rnd(-0.2, 0.2), 0.3, rnd(-0.2, 0.2), g, 8); d.scale.y = 0.4; g.userData.dirt.push(d); } for (let i = 0; i < 6; i++) { const a = rnd(0, TAU), d = ball(0.05, mat(0x7a4a1f, 0.7), Math.cos(a) * 0.32, rnd(0.08, 0.3), Math.sin(a) * 0.32, g, 8); g.userData.dirt.push(d); } return 0.36; },
  onion(g) { const m = vinyl(0xb0609a); lathe([[0, 0], [0.13, 0.02], [0.21, 0.13], [0.17, 0.26], [0.05, 0.34], [0.03, 0.44], [0, 0.45]], m, 0, 0, 0, g); for (let i = 0; i < 3; i++) { const c = mesh(new THREE.ConeGeometry(0.02, 0.18, 6), mat(0x8fae4b, 0.8), (i - 1) * 0.02, 0.5, 0, g); c.rotation.z = (i - 1) * 0.4; } return 0.45; },
  potato(g) { lathe([[0.02, 0.02], [0.2, 0.02], [0.34, 0.16], [0.36, 0.17], [0.33, 0.15], [0.19, 0.05], [0.02, 0.05]], vinyl(0x2b7fb8), 0, 0, 0, g).material.side = 2; const m = mat(0xc79a5b, 0.85); for (const [x, y, z] of [[-0.12, 0.13, 0.05], [0.13, 0.13, 0.04], [0, 0.13, -0.12], [0.01, 0.25, 0.01]]) { const q = ball(0.125, m, x, y, z, g, 16); q.scale.set(1.2, 0.85, 0.95); q.rotation.y = x * 9; } return 0.38; },
  flour(g) { box(0.42, 0.56, 0.3, mat(0xf0e4c8, 0.95), 0, 0.28, 0, g, 0.08); box(0.36, 0.07, 0.22, mat(0xe2d2ae, 0.95), 0, 0.58, 0, g, 0.02); const t = tex(256, 256, (c, w, h) => { c.fillStyle = '#2b7fb8'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 72px Impact,"Arial Black",sans-serif'; c.textAlign = 'center'; c.fillText('FLOUR', w / 2, 154); }); mesh(new THREE.PlaneGeometry(0.32, 0.3), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }), 0, 0.3, 0.165, g, false); return 0.62; },
  cake(g) { cyl(0.42, 0.42, 0.03, steel, 0, 0.02, 0, g, 40); const p = vinyl(0xf28fa6), w = vinyl(0xfff6ea); cyl(0.36, 0.36, 0.22, w, 0, 0.14, 0, g, 40); cyl(0.37, 0.37, 0.06, p, 0, 0.27, 0, g, 40); cyl(0.23, 0.23, 0.18, w, 0, 0.38, 0, g, 40); cyl(0.24, 0.24, 0.05, p, 0, 0.48, 0, g, 40); for (let i = 0; i < 10; i++) { const a = i * TAU / 10; ball(0.05, i % 2 ? w : sigred, Math.cos(a) * 0.3, 0.32, Math.sin(a) * 0.3, g, 10); const d = ball(0.055, p, Math.cos(a) * 0.36, 0.21, Math.sin(a) * 0.36, g, 10); d.scale.y = 1.6; } for (let i = 0; i < 3; i++) { const x = (i - 1) * 0.1; cyl(0.018, 0.018, 0.16, [navy, brass, navy][i], x, 0.58, 0, g, 8); const f = ball(0.03, new THREE.MeshStandardMaterial({ color: 0xffd070, emissive: 0xff9a20, emissiveIntensity: 3 }), x, 0.69, 0, g, 8); f.scale.y = 1.7; f.castShadow = false; } return 0.7; },
  box(g) { // no two boards share a plane, so nothing flickers when the ship rolls
    const m = mat(0xc08a50, 0.8), d = mat(0x8d5e30, 0.8); box(0.94, 0.74, 0.74, m, 0, 0.41, 0, g, 0.02);
    for (const y of [0.075, 0.745]) box(1.0, 0.13, 0.81, d, 0, y, 0, g, 0.02);
    for (const x of [-0.46, 0.46]) box(0.13, 0.82, 0.86, d, x, 0.415, 0, g, 0.02);
    const t = tex(512, 340, (c, w, h) => { c.fillStyle = '#c08a50'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(90,55,20,.35)'; c.lineWidth = 4; for (const y of [h / 3, h * 2 / 3]) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } c.fillStyle = '#c93a2a'; c.font = '900 150px Impact,"Arial Black",sans-serif'; c.textAlign = 'center'; c.fillText('HEAVY', w / 2, 222, 400); });
    mesh(new THREE.PlaneGeometry(0.8, 0.55), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 }), 0, 0.41, 0.385, g, false);
    return 0.82; }
};
// what the food looks like after "cut"
const sliced = {
  fish(s) { for (let i = 0; i < 5; i++) { const x = -0.34 + i * 0.17; const q = cyl(0.15 - Math.abs(i - 1.8) * 0.02, 0.15 - Math.abs(i - 1.8) * 0.02, 0.09, vinyl(0x4d9fc4), x, 0.12, 0, s, 18); q.rotation.z = Math.PI / 2 - 0.35; const n = cyl(0.115 - Math.abs(i - 1.8) * 0.02, 0.115 - Math.abs(i - 1.8) * 0.02, 0.096, mat(0xf7b7a0, 0.5), x, 0.12, 0, s, 18); n.rotation.z = Math.PI / 2 - 0.35; } },
  onion(s) { for (let i = 0; i < 7; i++) { const a = i * 2.4, d = i ? 0.17 : 0; for (const q of [0.12, 0.075]) { const t = mesh(new THREE.TorusGeometry(q, 0.02, 8, 22), q > 0.1 ? vinyl(0xb0609a) : vinyl(0xf6e6f2), Math.cos(a) * d, 0.04 + i * 0.018, Math.sin(a) * d, s); t.rotation.x = Math.PI / 2 + 0.15 * Math.sin(a); } } },
  potato(s) { for (let i = 0; i < 11; i++) { const a = i * 2.4, d = 0.05 + 0.022 * i; const q = box(0.24, 0.07, 0.07, vinyl(0xf6d878), Math.cos(a) * d, 0.05 + (i % 3) * 0.06, Math.sin(a) * d, s, 0.015); q.rotation.y = a * 1.7; } },
  bread(s) { for (let i = 0; i < 5; i++) { const q = cyl(0.17, 0.17, 0.07, vinyl(0xb9853f), -0.3 + i * 0.15, 0.15, 0, s, 20); q.rotation.z = Math.PI / 2 - 0.3; const n = cyl(0.145, 0.145, 0.076, mat(0xf0dcae, 0.9), -0.3 + i * 0.15, 0.15, 0, s, 20); n.rotation.z = Math.PI / 2 - 0.3; ball(0.04, mat(0x5fae5a, 0.95), -0.27 + i * 0.15, 0.22, 0.05, s, 8); } }
};
for (const k in build) { const g = grp(0, 0, 0, ship); const h = build[k](g); if (sliced[k]) { const s = g.userData.slices = grp(0, 0, 0, g); sliced[k](s); s.visible = false; } ITEM[k] = { k, g, h, place: null, on: true }; }

// ---------- people ----------
const stripe = tex(64, 256, (c, w, h) => { c.fillStyle = '#fbf7ec'; c.fillRect(0, 0, w, h); c.fillStyle = '#1d4c80'; for (let y = 10; y < h; y += 42) c.fillRect(0, y, w, 19); });
const stripeM = new THREE.MeshPhysicalMaterial({ map: stripe, roughness: 0.7 });
function person(o) {
  const g = grp(o.x, 0, o.z, ship), P = { g, o, pose: 'idle', walk: 0, ph: 0, face: 'ok', talk: 0, blink: rnd(1, 4), yaw: 0, sleep: false, squash: 0, belly: 1 };
  const b = P.b = grp(0, 0, 0, g), skin = vinyl(o.skin), W = o.w || 1;
  const pants = o.pants || navy, shirt = o.shirt || stripeM;
  P.legs = [-1, 1].map(s => { const l = grp(s * 0.17 * W, 0.62, 0, b); caps(0.135, 0.26, pants, 0, -0.25, 0, l); const bt = ball(0.17, dark, 0, -0.52, 0.06, l); bt.scale.set(0.95, 0.62, 1.35); return l; });
  P.torso = grp(0, 0.62, 0, b);
  const t = lathe([[0, -0.1], [0.24, -0.08], [0.36, 0.06], [0.39, 0.25], [0.35, 0.5], [0.24, 0.68], [0.1, 0.74], [0, 0.75]], shirt, 0, 0, 0, P.torso); t.scale.set(W, 1, W * 0.85); P.tm = t;
  const belt = mesh(new THREE.TorusGeometry(0.355, 0.05, 10, 36), pants, 0, 0.03, 0, P.torso); belt.rotation.x = Math.PI / 2; belt.scale.set(W, W * 0.85, 1);
  if (!o.officer) { const sc = mesh(new THREE.TorusGeometry(0.2, 0.055, 10, 30), o.scarf, 0, 0.66, 0.02, P.torso); sc.rotation.x = Math.PI / 2 + 0.25; const kn = ball(0.06, o.scarf, 0, 0.58, 0.27 * W, P.torso, 12); const tl = mesh(new THREE.ConeGeometry(0.07, 0.22, 8), o.scarf, 0, 0.46, 0.31 * W, P.torso); }
  else { for (let i = 0; i < 3; i++) ball(0.032, brass, 0, 0.5 - i * 0.16, (0.29 + i * 0.02) * W, P.torso, 10); for (const s of [-1, 1]) { const e = box(0.2, 0.05, 0.16, brass, s * 0.33 * W, 0.62, 0, P.torso, 0.02); e.rotation.z = -s * 0.3; } for (let i = 0; i < 6; i++) box(0.055, 0.04, 0.02, mat([0xd8402f, 0x2b7fb8, 0xf5b82e, 0x3f9d6b, 0xd8402f, 0x2b7fb8][i], 0.5), 0.1 + (i % 3) * 0.06, 0.52 - (i > 2 ? 0.05 : 0), 0.265 * W, P.torso, 0.005); }
  P.arms = [-1, 1].map(s => { const a = grp(s * 0.36 * W, 1.18, 0, b); caps(0.1 * Math.sqrt(W), 0.32, o.officer ? shirt : stripeM, 0, -0.22, 0, a); ball(0.115 * Math.sqrt(W), skin, 0, -0.49, 0, a, 16); return a; });
  const link = (a, c, rad, m, par) => { const d = c.clone().sub(a), q = caps(rad, Math.max(0.01, d.length() - rad), m, 0, 0, 0, par); q.position.copy(a).add(c).multiplyScalar(0.5); q.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); return q; };
  P.sal = grp(-0.36 * W, 1.18, 0, b); { const S0 = V3(0, 0, 0), E = V3(-0.3, 0.2, 0.1), H = V3(0.36 * W - 0.335, 0.62, 0.25), sm = o.officer ? shirt : stripeM, ar = 0.1 * Math.sqrt(W); link(S0, E, ar, sm, P.sal); link(E, H.clone().lerp(E, 0.22), ar * 0.92, sm, P.sal); const fl = ball(0.115, skin, H.x, H.y, H.z, P.sal, 16); fl.scale.set(1.25, 0.42, 0.75); fl.rotation.z = 0.5; } P.sal.visible = false; P.salT = 0;
  const h = P.head = grp(0, 1.5, 0, b);
  const hd = ball(0.36, skin, 0, 0.16, 0, h, 32); hd.scale.set(1, o.long || 0.96, 0.95);
  const nose = ball(0.085, vinyl(o.nose || o.skin), 0, 0.12, 0.36, h, 16); nose.scale.set(1.05, 0.9, 1);
  for (const s of [-1, 1]) { const e = ball(0.085, skin, s * 0.355, 0.13, 0, h, 14); e.scale.x = 0.55; const ck = ball(0.07, mat(0xf08a72, 0.8), s * 0.21, 0.03, 0.265, h, 12); ck.scale.set(1, 0.6, 0.35); ck.castShadow = false; }
  P.eyes = [-1, 1].map(s => { const e = grp(s * 0.135, 0.225, 0.3, h); const w = ball(0.088, mat(0xffffff, 0.15), 0, 0, 0, e, 18); w.scale.z = 0.55; const p = ball(0.043, mat(0x14202a, 0.1), 0, 0, 0.04, e, 14); p.scale.z = 0.5; const gl = ball(0.014, new THREE.MeshBasicMaterial({ color: 0xffffff }), 0.016, 0.018, 0.063, e, 8); const lid = mesh(new THREE.SphereGeometry(0.097, 18, 10, 0, TAU, 0, Math.PI / 2), skin, 0, 0, 0, e, false); lid.scale.z = 0.66; lid.rotation.x = -1.2; e.p = p; e.gl = gl; e.lid = lid; return e; });
  P.brows = [-1, 1].map(s => { const w = caps(0.024, 0.1, mat(o.hair, 0.8), s * 0.14, 0.36, 0.325, h); w.rotation.z = Math.PI / 2; w.s = s; return w; });
  P.mouth = ball(0.075, mat(0x5a1518, 0.5), 0, -0.04, 0.31, h, 16); P.mouth.scale.set(1.2, 0.2, 0.35);
  P.tears = grp(0, 0, 0, h); for (const s of [-1, 1]) for (let i = 0; i < 2; i++) ball(0.04, mat(0x7fd8ff, 0.05), s * 0.17, 0.1 - i * 0.12, 0.35, P.tears, 10); P.tears.visible = false;
  P.green = 0; P.hd = hd; P.skin0 = skin; P.greenM = vinyl(0x9cc46a);
  P.hat = grp(0, 0.4, 0, h);
  if (o.hat === 'sailor') { const wm = mat(0xffffff, 0.7, 0, { side: 2 }); lathe([[0.3, 0.02], [0.3, 0.17], [0.22, 0.24], [0, 0.27]], wm, 0, 0.02, -0.03, P.hat); lathe([[0.345, -0.05], [0.4, 0.13], [0.385, 0.145], [0.33, -0.03]], wm, 0, 0.02, -0.03, P.hat); P.hat.rotation.z = o.tilt || 0; P.hat.rotation.x = -0.12; }
  if (o.hat === 'night') { const m = vinyl(0x7b6fc0); tube([[0, -0.05, -0.02], [0, 0.22, -0.05], [0.16, 0.36, -0.08], [0.36, 0.26, -0.08]], 0.09, m, P.hat); lathe([[0.37, -0.1], [0.36, 0.0], [0.24, 0.14], [0.08, 0.22]], m, 0, 0, -0.02, P.hat).material.side = 2; const r = mesh(new THREE.TorusGeometry(0.345, 0.055, 10, 32), trim, 0, -0.08, -0.02, P.hat); r.rotation.x = Math.PI / 2; ball(0.09, trim, 0.4, 0.22, -0.08, P.hat, 14); }
  if (o.hat === 'cap') { const wm = vinyl(o.capc || 0xffffff); lathe([[0, 0.2], [0.3, 0.2], [0.44, 0.13], [0.44, 0.09], [0.33, 0.0]], wm, 0, 0.03, -0.02, P.hat); cyl(0.34, 0.34, 0.11, dark, 0, -0.01, -0.02, P.hat); const v = cyl(0.27, 0.3, 0.03, dark, 0, -0.06, 0.2, P.hat); v.rotation.x = 0.28; ball(0.06, brass, 0, 0.05, 0.33, P.hat, 12); const r = mesh(new THREE.TorusGeometry(0.345, 0.02, 8, 36), brass, 0, 0.0, -0.02, P.hat); r.rotation.x = Math.PI / 2; }
  P.hair = grp(0, 0, 0, h); const hm = mat(o.hair, 0.85);
  if (o.hat !== 'night') { const hh = mesh(new THREE.SphereGeometry(0.375, 26, 14, 0, TAU, 0, Math.PI * 0.55), hm, 0, 0.15, -0.035, P.hair); hh.rotation.x = -0.75; }
  if (o.fringe) for (let i = 0; i < 4; i++) { const c = mesh(new THREE.ConeGeometry(0.07, 0.24, 8), hm, -0.15 + i * 0.1, 0.4, 0.27, P.hair); c.rotation.set(0.9, 0, -0.5 + i * 0.12); }
  if (o.beard) { const bm = mat(o.hair, 0.9); for (let i = 0; i < 13; i++) { const a = -1.45 + i * 2.9 / 12; const r = ball(0.12, bm, Math.sin(a) * 0.3, -0.09 - Math.cos(a) * 0.1, 0.03 + Math.cos(a) * 0.24, h, 12); } for (const s of [-1, 1]) { const m = caps(0.045, 0.13, bm, s * 0.085, 0.035, 0.37, h); m.rotation.z = Math.PI / 2 - s * 0.35; } }
  if (o.stubble) { const m = caps(0.05, 0.22, mat(o.hair, 0.9), 0, 0.035, 0.36, h); m.rotation.z = Math.PI / 2; }
  P.hold = grp(0, 0.95, 0.56 * Math.max(1, W * 0.85), b);
  P.sponge = box(0.24, 0.12, 0.17, vinyl(0xf5c93a), 0, -0.58, 0.08, P.arms[1], 0.03); P.sponge.visible = false;
  g.scale.setScalar(o.s || 1); P.yaw = o.yaw || 0; g.rotation.y = P.yaw; return P;
}
const WHO = {
  tiny: person({ x: 2.6, z: -1.0, s: 1.28, w: 1.42, skin: 0xe9ae86, nose: 0xe08d6c, hair: 0x4b2d1a, hat: 'sailor', tilt: 0.12, scarf: vinyl(0xd8402f), stubble: 1 }),
  flash: person({ x: -0.6, z: 0.9, s: 0.98, w: 0.86, skin: 0xc98e63, nose: 0xbe7d55, hair: 0xe0672c, hat: 'sailor', tilt: -0.3, scarf: vinyl(0xf5b82e), fringe: 1, long: 1.08 }),
  sleepy: person({ x: -4.2, z: 1.35, s: 1.04, w: 1.08, skin: 0xf3c9a5, nose: 0xeea78c, hair: 0x7d6a55, hat: 'night', scarf: vinyl(0x7b6fc0) }),
  captain: person({ x: 4.8, z: -1.5, s: 1.08, w: 1.2, skin: 0xefb995, nose: 0xe58d73, hair: 0xe9e6de, hat: 'cap', officer: 1, shirt: vinyl(0xfdfcf6), pants: vinyl(0xfdfcf6), beard: 1 }),
  admiral: person({ x: 7.5, z: 0.95, s: 1.1, w: 1.05, skin: 0xb77a50, nose: 0xa96a43, hair: 0x2c2723, hat: 'cap', capc: 0x17365c, officer: 1, shirt: navy, pants: navy, stubble: 1, long: 1.1 })
};
WHO.admiral.g.visible = false;
(function seat() { const c = WHO.captain; c.seated = true; c.b.position.y = -0.06; for (const l of c.legs) l.rotation.x = -1.35; const np = K.paper = grp(0, 0.86, 0.62, c.b); const t = tex(512, 340, (x, w, h) => { x.fillStyle = '#efe9da'; x.fillRect(0, 0, w, h); x.fillStyle = '#1c262b'; x.font = '900 44px Georgia,serif'; x.textAlign = 'center'; x.fillText('THE DAILY ANCHOR', w / 2, 50); x.font = '700 30px Georgia,serif'; x.fillText('ADMIRAL ARRIVES TODAY', w / 2, 96); x.fillStyle = '#8b8a80'; for (let c = 0; c < 4; c++) for (let i = 0; i < 13; i++) x.fillRect(22 + c * 122, 120 + i * 16, i % 5 === 4 ? 70 : 104, 6); }); const pm = new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, side: 2 }); for (const s of [-1, 1]) { const tt = t.clone(); tt.repeat.set(0.5, 1); tt.offset.set(s < 0 ? 0 : 0.5, 0); const p = mesh(new THREE.PlaneGeometry(0.44, 0.5), new THREE.MeshStandardMaterial({ map: tt, roughness: 0.95, side: 2 }), s * 0.215, 0, 0.05, np); p.rotation.y = s * -0.25; } np.rotation.x = -0.45; c.pose = 'read'; })();

// ---------- chicken and seagulls ----------
function bird(col, beak, s) { const g = grp(0, -50, 0, scene), m = vinyl(col); const b = ball(0.22, m, 0, 0, 0, g); b.scale.set(0.85, 0.85, 1.25); ball(0.14, m, 0, 0.2, 0.24, g); const k = mesh(new THREE.ConeGeometry(0.05, 0.15, 8), beak, 0, 0.18, 0.42, g); k.rotation.x = Math.PI / 2; for (const x of [-1, 1]) ball(0.022, dark, x * 0.09, 0.24, 0.33, g, 8); g.w = [-1, 1].map(x => { const w = grp(x * 0.14, 0.06, 0, g); const q = ball(0.3, col === 0xffffff ? vinyl(0xc9d6da) : m, x * 0.32, 0, -0.02, w); q.scale.set(1.15, 0.12, 0.5); return w; }); const t = mesh(new THREE.ConeGeometry(0.13, 0.25, 6), m, 0, 0.05, -0.34, g); t.rotation.x = -Math.PI / 2 + 0.5; g.scale.setScalar(s); return g; }
const gulls = [0, 1, 2, 3, 4].map(i => bird(0xffffff, vinyl(0xf5a52e), i ? 1.3 : 1.6));
const chick = bird(0xfff3dc, vinyl(0xf5a52e), 1.25); ship.add(chick); ball(0.05, sigred, 0, 0.35, 0.24, chick, 10); ball(0.05, sigred, 0, 0.35, 0.17, chick, 10); chick.w.forEach(w => w.scale.set(0.5, 1, 0.8)); for (const x of [-0.08, 0.08]) cyl(0.018, 0.018, 0.2, vinyl(0xf5a52e), x, -0.24, 0, chick, 6); chick.visible = false;

// ---------- particles and splats ----------
const PN = 260, pI = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ roughness: 0.4 }), PN);
pI.frustumCulled = false; pI.castShadow = false; ship.add(pI);
const parts = Array.from({ length: PN }, () => ({ l: 0 })); let pi = 0; const _m = new THREE.Matrix4(), _c = new THREE.Color();
for (let i = 0; i < PN; i++) { pI.setMatrixAt(i, _m.makeScale(0, 0, 0)); pI.setColorAt(i, _c.set(0xffffff)); }
function burst(p, n, cols, o = {}) {
  for (let i = 0; i < n; i++) { const q = parts[pi]; const s = o.v ?? 2, a = rnd(0, TAU); Object.assign(q, { x: p.x + rnd(-1, 1) * (o.sp ?? 0.1), y: p.y + rnd(-1, 1) * (o.sp ?? 0.1), z: p.z + rnd(-1, 1) * (o.sp ?? 0.1), vx: Math.cos(a) * rnd(0, s), vz: Math.sin(a) * rnd(0, s), vy: rnd(0.3, 1) * (o.up ?? s), g: o.g ?? 7, l: o.life ?? 0.9, L: o.life ?? 0.9, r: rnd(0.5, 1) * (o.r ?? 0.05), grow: o.grow || 0 }); pI.setColorAt(pi, _c.set(cols[i % cols.length])); pi = (pi + 1) % PN; }
  pI.instanceColor.needsUpdate = true;
}
function stepParts(dt) { for (let i = 0; i < PN; i++) { const q = parts[i]; if (q.l <= 0) continue; q.l -= dt; q.vy -= q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.y < 0.03 && q.g > 0) { q.y = 0.03; q.vy *= -0.3; q.vx *= 0.7; q.vz *= 0.7; } const u = Math.max(0, q.l / q.L), s = q.r * (q.grow ? (1 + (1 - u) * q.grow) * Math.min(1, u * 3) : Math.min(1, u * 2.5)); pI.setMatrixAt(i, _m.makeScale(s, s, s).setPosition(q.x, q.y, q.z)); } pI.instanceMatrix.needsUpdate = true; }
const messes = [];
function blob(r, m, x, y, z, p) { const s = new THREE.Shape(), n = 11, pt = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, q = r * rnd(0.62, 1.15); pt.push(new THREE.Vector2(Math.cos(a) * q, Math.sin(a) * q)); } s.moveTo(pt[0].x, pt[0].y); s.splineThru([...pt.slice(1), pt[0]]); const o = mesh(new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 6 }), m, x, y, z, p, false); o.rotation.x = -Math.PI / 2; return o; }
const SP = { eggs: [0xfffbea, 0xffb21e], cake: [0xfff1e2, 0xf28fa6], flour: [0xffffff, 0xf2ead8], plates: [0xfafaf5, 0x2b7fb8], bread: [0xb9853f, 0x5fae5a], mud: [0x6b4a2c, 0x573a20] };
function splat(kind, tag, p) {
  const g = grp(p.x, p.y, p.z, ship), [a, b] = SP[kind].map(c => mat(c, kind === 'flour' ? 1 : 0.2, 0));
  if (tag === 'captain' || tag === 'admiral' || tag === 'sleepy') { const w = WHO[tag]; w.head.add(g); g.position.set(0, 0, 0); for (let i = 0; i < 16; i++) { const q = ball(rnd(0.05, 0.12), i % 3 ? a : b, rnd(-0.26, 0.26), rnd(-0.55, 0.58), rnd(0.24, 0.36), g, 10); q.scale.z = 0.5; } }
  else if (kind === 'plates') for (let i = 0; i < 14; i++) { const s = mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.025, 3), i % 4 ? a : b, rnd(-0.6, 0.6), 0.02, rnd(-0.4, 0.4), g); s.rotation.y = rnd(0, 6); s.scale.setScalar(rnd(0.5, 1.2)); }
  else if (kind === 'mud') { const f = blob(0.1, a, 0, 0.002, 0, g); f.scale.set(1, 1.7, 1); }
  else { blob(0.48, a, 0, 0.004, 0, g); for (let i = 0; i < 4; i++) blob(rnd(0.07, 0.15), a, rnd(-0.75, 0.75), 0.004, rnd(-0.45, 0.45), g); for (let i = 0; i < 4; i++) { const q = ball(kind === 'flour' ? 0.12 : 0.1, b, rnd(-0.28, 0.28), 0.03, rnd(-0.22, 0.22), g, 14); q.scale.y = 0.45; } }
  messes.push({ g, tag, kind }); return g;
}
function wipe(tag) { let n = 0; for (let i = messes.length - 1; i >= 0; i--) if (messes[i].tag === tag) { messes[i].g.removeFromParent(); messes.splice(i, 1); n++; } return n; }

// ---------- join still parts that share a material (far fewer draw calls) ----------
const tints = {}; const tinted = m => { const met = m.metalness > 0.5, k = m.side + (met ? 'm' : 'p'); return tints[k] || (tints[k] = new THREE.MeshStandardMaterial({ vertexColors: true, side: m.side, roughness: met ? 0.32 : 0.5, metalness: met ? 0.8 : 0.03 })); };
function bake(root, moving) {
  const inv = new THREE.Matrix4(), sets = new Map(), mm = new THREE.Matrix4(); root.updateWorldMatrix(true, true); inv.copy(root.matrixWorld).invert();
  (function walk(o) { for (const c of o.children) { if (moving.has(c) || c.isLight) continue; if (c.isMesh && !c.isInstancedMesh && c.visible) { const p = new THREE.Vector3().setFromMatrixPosition(c.matrixWorld), m = c.material, plain = Q.low && Object.values(mats).includes(m), k = (plain ? 'plain' + m.side + (m.metalness > 0.5 ? 'metal' : '') : m.uuid) + c.castShadow + c.receiveShadow + (root === ship && p.y > 4.45); if (!sets.has(k)) sets.set(k, []); sets.get(k).push(c); } if (c.visible) walk(c); } })(root);
  for (const list of sets.values()) {
    if (list.length < 2) continue; const useUv = !!list[0].material.map, tint = list.some(c => c.material !== list[0].material), P = [], N = [], U = [], C = [], I = []; let base = 0;
    for (const c of list) { const q = c.geometry.clone().applyMatrix4(mm.multiplyMatrices(inv, c.matrixWorld)), p = q.attributes.position, n = q.attributes.normal, u = q.attributes.uv; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); if (useUv) U.push(u.getX(i), u.getY(i)); if (tint) C.push(c.material.color.r, c.material.color.g, c.material.color.b); } if (q.index) for (const i of q.index.array) I.push(base + i); else for (let i = 0; i < p.count; i++) I.push(base + i); base += p.count; }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); if (useUv) out.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); if (tint) out.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); out.setIndex(I);
    const o = new THREE.Mesh(out, tint ? tinted(list[0].material) : list[0].material); o.castShadow = list[0].castShadow; o.receiveShadow = list[0].receiveShadow; for (const c of list) { c.geometry.dispose(); if (c.children.length) { const h = new THREE.Group(); h.position.copy(c.position); h.quaternion.copy(c.quaternion); h.scale.copy(c.scale); while (c.children.length) h.add(c.children[0]); c.parent.add(h); } c.removeFromParent(); } root.add(o);
  }
}
(function bakeAll() {
  const part = [K.wheel, K.fridgeDoor, K.window, K.radio, ...K.pans, ...K.lamps.map(l => l.g)], people = Object.values(WHO), items = Object.values(ITEM).map(i => i.g);
  const flags = Q.low ? [] : ship.flags; if (Q.low) ship.flags = [];
  bake(ship, new Set([...part, ...items, ...people.map(p => p.g), ship.radar, chick, pI, ...flags]));
  const none = new Set(); part.forEach(p => bake(p, none)); bake(ship.radar, none); [...gulls, chick].forEach(b => { b.w.forEach(w => bake(w, none)); bake(b, new Set(b.w)); });
  for (const i of items) { const s = i.userData.slices; if (s) { s.visible = true; bake(s, new Set()); s.visible = false; } bake(i, new Set([...(i.userData.dirt || []), i.userData.body, s].filter(Boolean))); }
  for (const P of people) {
    const eyeParts = P.eyes.flatMap(e => [e.p, e.lid]); P.eyes.forEach(e => bake(e, new Set([e.p, e.lid])));
    [P.hat, P.hair, P.tears, ...P.legs].forEach(q => bake(q, none)); P.arms.forEach(a => bake(a, new Set([P.sponge]))); P.sal.visible = true; bake(P.sal, none); P.sal.visible = false;
    bake(P.torso, new Set([P.tm])); bake(P.head, new Set([P.hat, P.hair, P.tears, P.mouth, P.hd, ...P.brows, ...P.eyes]));
  }
  bake(K.paper, none);
})();
// small details don't need their own shadow on phones
if (Q.low) for (const P of Object.values(WHO)) for (const o of [...P.eyes, ...P.brows, P.mouth, P.tears]) o.traverse(m => { m.castShadow = false; });

// ---------- render pipeline ----------
let composer = null; const view = { w: 1, h: 1 };
function pipeline() {
  const w = innerWidth, h = Math.max(120, innerHeight - (document.body.classList.contains('game') && !document.body.classList.contains('talk') ? $('#dock').offsetHeight : 0)); view.w = w; view.h = h; $('#gl').style.height = h + 'px'; renderer.setPixelRatio(Math.min(devicePixelRatio, Q.low ? Q.pr : 2)); renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
  if (Q.low) { composer = null; return; }
  if (!composer) {
    composer = new THREE.EffectComposer(renderer, new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4 }));
    composer.addPass(new THREE.RenderPass(scene, camera));
    const ao = new THREE.GTAOPass(scene, camera, w, h); ao.updateGtaoMaterial({ radius: 0.42, distanceExponent: 1.4, thickness: 1.2, scale: 1.0, samples: 24 }); ao.blendIntensity = 0.8; ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 10, radiusExponent: 1.2, rings: 2.5, samples: 24 }); composer.addPass(ao); composer.ao = ao;
    composer.addPass(new THREE.UnrealBloomPass(new THREE.Vector2(w / 2, h / 2), 0.22, 0.6, 1.05));
    composer.addPass(new THREE.OutputPass());
  }
  composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(w, h);
}
