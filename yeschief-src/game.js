// ===== Yes, Chief! : game =====
const VOICE = JSON.parse($('#voice').textContent);
const T = { now: 0, jobs: [] };
const wait = s => new Promise(r => T.jobs.push({ t: 0, d: s, f: null, r }));
const EZ = { io: t => t * t * (3 - 2 * t), l: t => t, out: t => 1 - (1 - t) ** 3, back: t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2 };
const tw = (d, f, e = 'io') => new Promise(r => { f(0); T.jobs.push({ t: 0, d, f, e: EZ[e], r }); });

// ---------- sound ----------
let AC = null, master, voiceGain, mute = false; const bufs = {};
function audio() {
  if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.connect(AC.destination); master.gain.value = mute ? 0 : 1;
    voiceGain = AC.createGain(); voiceGain.gain.value = 1; voiceGain.connect(master);
    const n = AC.createBuffer(1, AC.sampleRate * 4, AC.sampleRate), d = n.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { b = b * 0.985 + (Math.random() * 2 - 1) * 0.015; d[i] = b * 3; }
    const s = AC.createBufferSource(); s.buffer = n; s.loop = true; const g = AC.createGain(); g.gain.value = 0.16; const l = AC.createOscillator(), lg = AC.createGain(); l.frequency.value = 0.13; lg.gain.value = 0.08; l.connect(lg); lg.connect(g.gain); l.start(); s.connect(g); g.connect(master); s.start();
  } catch (e) { AC = null; }
}
let curV = null;
async function play(id) {
  if (id === 'w_tiny_o') id = 'w_tiny'; if (id === 'w_flash_o') id = 'w_flash'; const v = VOICE[id]; if (!v || !AC) return;
  try { if (!bufs[id]) { const s = atob(v.a), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); bufs[id] = await AC.decodeAudioData(u.buffer); }
    if (curV) try { curV.stop(); } catch (e) { } const n = AC.createBufferSource(); n.buffer = bufs[id]; n.connect(voiceGain); n.start(); curV = n; } catch (e) { }
}
function tone(f, d = 0.15, type = 'sine', v = 0.12, to, at = 0) { if (!AC) return; const t = AC.currentTime + at, o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(g); g.connect(master); o.start(t); o.stop(t + d + 0.02); }
function noise(d = 0.2, f = 1200, v = 0.2, q = 0.8, to) { if (!AC) return; const t = AC.currentTime, n = AC.createBuffer(1, AC.sampleRate * d, AC.sampleRate), a = n.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; const s = AC.createBufferSource(); s.buffer = n; const b = AC.createBiquadFilter(); b.type = 'bandpass'; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + d); b.Q.value = q; const g = AC.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); s.connect(b); b.connect(g); g.connect(master); s.start(); }
const S = {
  tap: () => tone(660, 0.07, 'triangle', 0.1), step: h => noise(0.05, h ? 160 : 420, h ? 0.3 : 0.08), pop: () => tone(300, 0.12, 'sine', 0.2, 900), splat: () => { noise(0.28, 700, 0.6, 0.6, 180); tone(170, 0.2, 'sine', 0.3, 60); },
  crash: () => { for (let i = 0; i < 7; i++) tone(rnd(1800, 5200), rnd(0.1, 0.4), 'triangle', 0.07, null, i * 0.035); noise(0.3, 4000, 0.4); }, thud: () => { tone(110, 0.25, 'sine', 0.6, 38); noise(0.12, 200, 0.4); }, bonk: () => { tone(420, 0.2, 'square', 0.08, 140); tone(900, 0.4, 'sine', 0.1, 850); },
  whoosh: () => noise(0.35, 500, 0.3, 1.2, 2200), door: () => { noise(0.2, 300, 0.25); tone(160, 0.15, 'square', 0.05, 110); }, click: () => tone(1400, 0.04, 'square', 0.08), sizzle: () => noise(1.7, 5200, 0.14, 0.4), scrub: () => noise(0.13, 2600, 0.14, 1.5), chop: () => { noise(0.05, 1500, 0.35); tone(220, 0.06, 'square', 0.08); },
  horn: () => { for (const f of [147, 185, 220]) { tone(f, 1.1, 'sawtooth', 0.07); tone(f * 1.005, 1.1, 'square', 0.03); } }, good: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.28, 'triangle', 0.14, null, i * 0.09)), star: i => tone(700 + i * 220, 0.5, 'triangle', 0.18), album: () => [988, 1319].forEach((f, i) => tone(f, 0.35, 'square', 0.05, null, i * 0.1)), snore: () => { noise(0.9, 160, 0.4, 3, 260); }, gull: () => { for (let i = 0; i < 3; i++) tone(1500, 0.17, 'sawtooth', 0.035, 900, i * 0.22); }, cluck: () => { for (let i = 0; i < 4; i++) tone(620, 0.08, 'sawtooth', 0.06, 420, i * 0.13); tone(700, 0.3, 'sawtooth', 0.07, 1100, 0.55); }, crunch: () => { for (let i = 0; i < 3; i++) setTimeout(() => noise(0.09, 1800, 0.3), i * 190); }
};
let beat = 0, nextBeat = 0;
function music(dt) { if (!G.radio || !AC) return; nextBeat -= dt; if (nextBeat > 0) return; nextBeat += 0.19; const vol = G.party ? 1 : 0.3; const i = beat++ % 32, bass = [98, 98, 131, 98, 147, 147, 131, 110][i >> 2], mel = [392, 0, 494, 587, 0, 587, 494, 0, 523, 0, 659, 784, 0, 659, 523, 0, 587, 0, 740, 880, 0, 740, 587, 0, 784, 740, 659, 587, 494, 0, 392, 0][i]; if (i % 2 === 0) tone(bass, 0.17, 'triangle', 0.2 * vol); if (mel) tone(mel, 0.16, 'square', 0.035 * vol); if (i % 4 === 0) tone(130, 0.12, 'sine', 0.4 * vol, 45); if (i % 4 === 2) noise(0.09, 2500, 0.12 * vol); else noise(0.03, 8000, 0.05 * vol); }

// ---------- words ----------
const WORDS = {
  who: { tiny: 'Tiny', flash: 'Flash', sleepy: 'Sleepy' },
  verb: { put: 'put', give: 'give', throw: 'throw', drop: 'drop', clean: 'clean', cook: 'cook', cut: 'cut', open: 'open', close: 'close', turnon: 'turn on', turnoff: 'turn off', eat: 'eat', wakeup: 'wake up' },
  thing: { eggs: 'the eggs', fish: 'the fish', bread: 'the bread', plates: 'the plates', cake: 'the cake', onion: 'the onion', potato: 'the potatoes', flour: 'the flour', box: 'the box', fridge: 'the fridge', stove: 'the stove', window: 'the window', lights: 'the lights', radio: 'the radio', floor: 'the floor', table: 'the table', captain: 'the captain', sleepy_o: 'Sleepy', tiny_o: 'Tiny', flash_o: 'Flash' },
  place: { fridge_in: 'in the fridge', fridge_on: 'on the fridge', table_on: 'on the table', table_under: 'under the table', sink_in: 'in the sink', stove_on: 'on the stove', shelf_on: 'on the shelf', bin_in: 'in the bin', floor_on: 'on the floor', window_out: 'out of the window', captain_on: 'on the captain', sleepy_on: 'on Sleepy', captain_to: 'to the captain', captain_at: 'at the captain', sleepy_to: 'to Sleepy', sleepy_at: 'at Sleepy', tiny_to: 'to Tiny', flash_to: 'to Flash' }
};
const PERSON = { captain: 'captain', sleepy_o: 'sleepy', tiny_o: 'tiny', flash_o: 'flash' };
// which "where?" cards make sense for this order
function placesFor(who, verb, th) {
  const to = ['captain_to', 'sleepy_to', 'tiny_to', 'flash_to'].filter(k => k !== who + '_to'); if (verb === 'give') return to;
  const all = ['fridge_in', 'fridge_on', 'table_on', 'table_under', 'sink_in', 'stove_on', 'shelf_on', 'bin_in', 'floor_on', 'window_out'];
  if (verb === 'throw') return [...all, ...to, 'captain_at', ...(who === 'sleepy' ? [] : ['sleepy_at'])];
  return [...all, 'captain_on', 'sleepy_on'].filter(k => k.split('_')[0] !== PERSON[th]);
}
const TR = { give: 'vermek', potato: 'patatesler', tiny_o: 'Tiny (kişi)', flash_o: 'Flash (kişi)', captain_to: 'kaptana (yakalasın diye)', captain_at: 'kaptana doğru (vurmak için)', sleepy_to: "Sleepy'ye (yakalasın diye)", sleepy_at: "Sleepy'ye doğru (vurmak için)", tiny_to: "Tiny'ye", flash_to: "Flash'a", tiny: 'güçlü, ama küçük şeyleri kırar', flash: 'çok hızlı, hiç beklemez', sleepy: 'dikkatli, ama hep uykulu', put: 'koymak', throw: 'fırlatmak, atmak', drop: 'yere düşürmek', clean: 'temizlemek', cook: 'pişirmek', cut: 'kesmek', open: 'açmak (kapı, kutu)', close: 'kapatmak (kapı, kutu)', turnon: 'açmak (elektrikli şey)', turnoff: 'kapatmak (elektrikli şey)', eat: 'yemek', wakeup: 'uyandırmak', eggs: 'yumurtalar', fish: 'balık', bread: 'ekmek', plates: 'tabaklar', cake: 'pasta', onion: 'soğan', flour: 'un', box: 'kutu', fridge: 'buzdolabı', stove: 'ocak', window: 'pencere', lights: 'ışıklar', radio: 'radyo', floor: 'yer, zemin', table: 'masa', captain: 'kaptan', sleepy_o: 'Sleepy (kişi)', fridge_in: 'buzdolabının içine', fridge_on: 'buzdolabının üstüne', table_on: 'masanın üstüne', table_under: 'masanın altına', sink_in: 'lavabonun içine', stove_on: 'ocağın üstüne', shelf_on: 'rafa', bin_in: 'çöp kutusuna', floor_on: 'yere', window_out: 'pencereden dışarı', captain_on: 'kaptanın üstüne', sleepy_on: "Sleepy'nin üstüne" };
const PAST = { give: 'gave', put: 'put', throw: 'threw', drop: 'dropped', clean: 'cleaned', cook: 'cooked', cut: 'cut', open: 'opened', close: 'closed', turnon: 'turned on', turnoff: 'turned off', eat: 'ate', wakeup: 'woke up' };
const FRAG = { eggs: 1, cake: 1, plates: 1, flour: 1 }, isItem = k => k in ITEM;

// ---------- missions ----------
const M = [
  { say: 'm0', gl: { asleep: 'uykuda', 'get him up': 'onu kaldır, uyandır' }, sol: ['flash wakeup sleepy_o'], ok: () => !WHO.sleepy.sleep },
  { say: 'm1', gl: { 'have to': 'zorunda', 'stay cold': 'soğuk kalmak', better: 'daha iyi' }, sol: ['sleepy open fridge', 'sleepy put eggs fridge_in'], ok: () => ITEM.eggs.place === 'fridge_in' },
  { say: 'm2', gl: { still: 'hâlâ', 'getting warm': 'ısınıyor' }, sol: ['flash close fridge'], ok: () => !G.fridge },
  { say: 'm3', gl: { hungry: 'aç', "I'd love": 'çok isterim' }, sol: ['tiny turnon stove', 'tiny cook fish'], ok: () => !!ITEM.fish.cooked },
  { say: 'm4', gl: { finished: 'bitirdik', dangerous: 'tehlikeli' }, sol: ['flash turnoff stove'], ok: () => !G.stove },
  { say: 'm5', gl: { dirty: 'kirli' }, sol: ['sleepy clean plates'], ok: () => !ITEM.plates.dirty },
  { say: 'm6', gl: { 'three weeks old': 'üç haftalık', 'get rid of it': 'ondan kurtul' }, sol: ['flash put bread bin_in'], ok: () => ITEM.bread.place === 'bin_in' },
  { say: 'm7', gl: { heavy: 'ağır', blocking: 'önünü kapatıyor', hide: 'saklamak' }, sol: ['tiny put box table_under'], ok: () => ITEM.box.place === 'table_under' },
  { say: 'm8', gl: { smells: 'kokuyor', 'fresh air': 'temiz hava' }, sol: ['sleepy open window'], ok: () => G.window },
  { say: 'm9', gl: { footprints: 'ayak izleri', hates: 'nefret eder' }, sol: ['tiny clean floor'], ok: () => !messes.some(m => m.tag === 'floor') },
  { say: 'm10', gl: { birthday: 'doğum günü', Move: 'taşı', careful: 'dikkatli' }, sol: ['sleepy put cake table_on'], ok: () => ITEM.cake.place === 'table_on' && !ITEM.cake.gone }
];
const ALBUM = { alarm: 'Fish alarm clock', scramble: 'Scrambled floor', smallthings: 'Small things break', foot: 'Heavy box, small foot', gull: 'Return to sender', hat: 'A new hat', direct: 'Direct hit', shower: 'Shower time', soapfish: 'The cleanest fish', wakefish: 'Good morning, fish', cry: 'Onion tears', raw: 'Two-second lunch', hotplates: 'Hot plates', fire: 'Box on fire', whocake: 'Who ate the cake?', green: 'Green lunch', crunch: 'Crunchy plates', chicken: 'Surprise box', disco: 'Disco kitchen', dark: 'Lights out', bonk: 'Closed means closed', snow: 'Snow day', view: 'Nice view', bath: 'Bubble bath', cool: 'Stay cool', binman: 'Wrong bin', tower: 'Human tower', teddy: 'Fish teddy', catch: 'Nice catch', chef: "Chef's special", five: 'Give me five!' };
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('yeschief.' + k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('yeschief.' + k, JSON.stringify(v)); } catch (e) { } } };
let album = store.get('album', {});
const G = { fridge: false, stove: false, window: false, lights: true, radio: false, mission: -1, orders: 0, mo: 0, fails: 0, study: new Set(), busy: true, play: false, par: 0 };

// ---------- places ----------
const PL = {
  fridge_in: { p: [-5.05, 1.63, -1.75], s: [-4.6, -0.75] }, fridge_on: { p: [-5.05, 2.66, -1.9], s: [-4.9, -0.75] }, table_on: { p: [1.55, 1.1, 0.45], s: [1.55, -0.72], dx: 0.75 }, table_under: { p: [1.7, 0.02, 0.45], s: [1.7, 1.6] },
  sink_in: { p: [-3.07, 0.78, -2.1], s: [-3.07, -1.15] }, stove_on: { p: [-1.5, 1.06, -2.05], s: [-1.2, -1.1], dx: 0.65 }, shelf_on: { p: [2.05, 2.25, -2.3], s: [2.4, -1.35], dx: 0.62 }, bin_in: { p: [-5.35, 0.62, 0.0], s: [-4.45, 0.0] },
  floor_on: { p: [-1.5, 0, 1.75], s: [-1.5, 1.1], dx: 0.9 }, window_out: { p: [-3.05, 2.6, -2.9], s: [-3.05, -1.15] }, captain_on: { s: null }, sleepy_on: { s: null }, sleepy_hug: { s: null }, counter: { p: [0.1, 1.04, -2.1], s: [0.2, -1.15], dx: 0.62 }, door: { p: [5.2, 0, 1.15], s: [4.5, 1.9] }
};
const HOME = { eggs: 'floor_on', fish: 'counter', bread: 'table_on', plates: 'sink_in', onion: 'table_on', potato: 'table_on', flour: 'shelf_on', cake: 'shelf_on', box: 'door' };
const headTop = P => { const v = V3(0, 0.62 + (P.o.hat === 'night' ? 0.05 : 0), -0.02); P.head.updateWorldMatrix(true, false); return ship.worldToLocal(P.head.localToWorld(v)); };
function slotPos(place, it) {
  if (place === 'captain_on' || place === 'sleepy_on') { const P = WHO[place.split('_')[0]]; const v = headTop(P); for (const k in ITEM) if (ITEM[k] !== it && ITEM[k].place === place) v.y += ITEM[k].h * 0.85; return v; }
  if (place === 'stove_on' && it.cut) { const n = Object.values(ITEM).filter(o => o !== it && o.cut && o.place === place).length, a = n * 2.1 + 2.6; return V3(-1.2 + Math.cos(a) * 0.17, 1.075 + n * 0.03, -2.02 + Math.sin(a) * 0.17); }
  const q = PL[place], v = V3(...q.p); if (!q.dx) { if (place !== 'window_out') for (const k in ITEM) if (ITEM[k] !== it && ITEM[k].place === place) v.y += ITEM[k].h; return v; }
  for (let i = 0; i < 6; i++) { const x = q.p[0] + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * q.dx * (place === 'shelf_on' || place === 'counter' || place === 'stove_on' ? 0 : 1) + (place === 'shelf_on' || place === 'counter' || place === 'stove_on' ? i * q.dx : 0); let free = true; for (const k in ITEM) if (ITEM[k] !== it && ITEM[k].place === place && Math.abs(ITEM[k].g.position.x - x) < q.dx * 0.8) free = false; if (free) { v.x = x; return v; } }
  return v;
}
function standOf(place) {
  if (/^(sleepy|tiny|flash|captain)_/.test(place)) { const P = WHO[place.split('_')[0]]; if (P.at) return standOf(P.at); if (P === WHO.captain) return [4.0, 0.1]; const g = P.g.position; return [clamp(g.x + 0.95, -5, 5), clamp(g.z + 0.1, -1.1, 2.2)]; }
  return PL[place].s;
}
function setCut(k, on) { const it = ITEM[k], s = it.g.userData.slices; it.cut = on ? 1 : 0; if (!s) return; for (const c of it.g.children) c.visible = c === s ? !!on : !on; }
function setCooked(k, on) { const it = ITEM[k]; it.cooked = on ? 1 : 0; if (k === 'fish') it.g.userData.body.material = vinyl(on ? 0xc7772e : 0x4d9fc4); const s = it.g.userData.slices; if (s) s.traverse(m => { if (!m.isMesh) return; m.userData.raw = m.userData.raw || m.material; if (on) { const c = m.userData.raw.clone(); if (c.vertexColors) c.color.set(0xe0a060); else c.color.lerp(new THREE.Color(0xb5651d), 0.5); m.material = c; } else m.material = m.userData.raw; }); }
function setItem(k, place, at) { const it = ITEM[k]; const pos = at || slotPos(place, it); if (place === 'captain_on' || place === 'sleepy_on') { const P = WHO[place.split('_')[0]]; P.head.attach(it.g); it.g.position.copy(P.head.worldToLocal(ship.localToWorld(pos.clone()))); it.g.rotation.set(0, 0.3, 0); } else { ship.add(it.g); it.g.position.copy(pos); it.g.rotation.set(0, k === 'fish' ? 0.25 : 0, 0); if (place === 'stove_on' && k === 'box') it.g.position.x = -1.2; } it.place = place; it.g.scale.setScalar(it.sc || 1); it.g.visible = place !== 'window_out'; }
const homeOf = k => k === 'eggs' ? 'counter' : k === 'cake' || k === 'flour' ? 'shelf_on' : k === 'box' ? 'floor_on' : HOME[k];
function dirtyPlates(d) { ITEM.plates.dirty = d; ITEM.plates.g.userData.dirt.forEach(m => m.visible = d); }
async function respawn(k, delay = 1.2) { const it = ITEM[k]; it.gone = true; it.g.visible = false; await wait(delay); it.gone = false; setCooked(k, 0); setCut(k, 0); it.sc = 1; if (k === 'plates') dirtyPlates(true); it.place = null; setItem(k, k === 'box' ? HOME.box : homeOf(k)); it.g.visible = true; S.pop(); burst(it.g.position.clone().add(V3(0, 0.3, 0)), 12, [0xfff3c4, 0xffffff], { v: 1.4, g: 1 }); await tw(0.35, t => it.g.scale.setScalar(Math.max(0.01, t)), 'back'); }

// ---------- people actions ----------
const bubbles = [];
function bubble(P, text, d) { const e = document.createElement('div'); e.className = 'bub'; e.textContent = text; $('#bubs').append(e); bubbles.forEach(b => { if (b.P === P) b.end = 0; }); bubbles.push({ P, e, end: T.now + d }); }
const VO = { tiny: 't', flash: 'f', sleepy: 's', captain: 'c', admiral: 'a' };
const ID = P => Object.keys(WHO).find(k => WHO[k] === P);
async function say(P, id, hold = 0.25) { if (id === 'done' && (G.dv = !G.dv)) id = 'done2'; const k = VO[ID(P)] + '_' + id, v = VOICE[k] || VOICE[id]; const key = VOICE[k] ? k : id; if (!v) return; play(key); if (!/^m\d/.test(key)) bubble(P, v.t, Math.max(1.3, v.d + 0.5)); P.talk = v.d; await wait(v.d + hold); }
const face = (P, x, z) => { P.yaw = Math.atan2(x - P.g.position.x, z - P.g.position.z); };
const hits = (x0, z0, x1, z1) => { const R = [[0.0, 3.4, -0.5, 1.4]]; if (ITEM.box.place === 'door') R.push([4.45, 5.9, 0.5, 1.8]); for (let i = 0; i <= 24; i++) { const x = lerp(x0, x1, i / 24), z = lerp(z0, z1, i / 24); if (R.some(r => x > r[0] && x < r[1] && z > r[2] && z < r[3])) return true; } return false; };
const REST = { tiny: [3.05, -1.0], flash: [-0.5, 0.35], sleepy: [-2.45, 0.1] };
async function go(P, x, z, sp) {
  const tk = P.tok = (P.tok || 0) + 1;
  const p = P.g.position, path = []; if (hits(p.x, p.z, x, z)) { const lane = [-0.72, 1.9].sort((a, b) => Math.abs(a - p.z) + Math.abs(a - z) - Math.abs(b - p.z) - Math.abs(b - z))[0]; path.push([p.x, lane], [x, lane]); } path.push([x, z]);
  sp = sp || (P === WHO.flash ? 5.6 : P === WHO.tiny ? 2.7 : P === WHO.sleepy ? 2.3 : 2.1);
  for (const [a, b] of path) { const x0 = p.x, z0 = p.z, d = Math.hypot(a - x0, b - z0); if (d < 0.06) continue; if (tk !== P.tok) return; face(P, a, b); P.walk = 1; P.sp = sp; await tw(d / sp, t => { if (tk !== P.tok) return; p.x = lerp(x0, a, t); p.z = lerp(z0, b, t); }, 'l'); } if (tk === P.tok) P.walk = 0;
}
const cam = { x: 0, fx: 0, zoom: 0, tz: 0, intro: 1 };
function reachItem(k) { const it = ITEM[k]; if (/^(sleepy|captain)_/.test(it.place || '') || !it.place) return it.place ? standOf(it.place) : [it.g.position.x, it.g.position.z + 0.7]; if (it.place === 'floor_on' || it.place === 'loose') { const g = it.g.position; return [g.x + (g.x > -5 ? 0.0 : 0.7), clamp(g.z - 0.75, -1.1, 2.2)]; } return PL[it.place].s; }
async function grab(P, k) {
  const it = ITEM[k], s = reachItem(k); await go(P, ...s); const w = V3(); it.g.getWorldPosition(w); ship.worldToLocal(w); face(P, w.x, w.z); await wait(0.12);
  if (it.place === 'fridge_in' && !G.fridge) { await bonk(P); return false; }
  if (k === 'box' && P !== WHO.tiny) { P.pose = 'carry'; for (let i = 0; i < 3; i++) await tw(0.28, t => { P.squash = Math.sin(t * Math.PI) * 0.12; }); P.pose = 'idle'; P.squash = 0; await say(P, 'heavy'); return false; }
  P.pose = 'carry'; const from = w.clone(); it.g.visible = true; ship.add(it.g); it.g.position.copy(from); const hp = () => ship.worldToLocal(P.hold.localToWorld(V3(0, 0, 0)));
  await tw(P === WHO.flash ? 0.16 : 0.32, t => { const h = hp(); it.g.position.lerpVectors(from, h, t); it.g.position.y += Math.sin(t * Math.PI) * 0.25; }); it.place = 'hand'; P.hold.add(it.g); it.g.position.set(0, 0, 0); it.g.rotation.set(0, 0, 0); it.g.scale.setScalar((it.sc || 1) / P.g.scale.x); S.pop(); return true;
}
async function bonk(P) { P.head.rotation.x = 0; S.bonk(); await tw(0.35, t => { P.b.rotation.x = Math.sin(t * Math.PI) * 0.35; P.squash = Math.sin(t * Math.PI) * 0.15; }); burst(ship.worldToLocal(P.head.localToWorld(V3(0, 0.5, 0.3))), 10, [0xffe06a, 0xffffff], { v: 1.6, g: 2 }); found('bonk'); await say(P, 'closed'); }
async function place(P, k, pl, quick) {
  const it = ITEM[k], w = it.g.getWorldPosition(V3()); ship.attach(it.g); const a = it.g.position.clone(), q = it.g.rotation.y; it.place = null; const b = slotPos(pl, it);
  if (pl === 'window_out') { b.set(-3.05, 2.5, -3.6); }
  await tw(quick ? 0.2 : 0.42, t => { it.g.position.lerpVectors(a, b, t); it.g.position.y += Math.sin(t * Math.PI) * 0.3; it.g.rotation.y = lerp(q, 0, t); it.g.scale.setScalar(lerp(it.g.scale.x, it.sc || 1, t)); }); P.pose = 'idle';
  if (pl === 'window_out') { S.whoosh(); await overboard(k); return; } setItem(k, pl); (k === 'box' ? S.thud : S.pop)(); if (k === 'box') shake = 0.25;
  if (pl === 'captain_on') { found('hat'); await wait(0.3); await say(WHO.captain, 'hat'); } if (pl === 'sleepy_on' && WHO.sleepy.sleep) await wake('soft');
}
let shake = 0;
async function smash(k, tag, pos) { const it = ITEM[k]; ship.attach(it.g); if (tag === 'floor') { pos = pos.clone(); pos.y = 0; } (k === 'plates' ? S.crash : S.splat)(); splat(k, tag, pos); burst(pos.clone().add(V3(0, 0.15, 0)), 26, SP[k], { v: 3, up: 3.2, r: 0.07 }); if (k === 'flour') { burst(pos.clone().add(V3(0, 0.5, 0)), 45, [0xffffff, 0xf7f0e0], { v: 1.6, up: 1.4, g: -0.1, r: 0.22, life: 2.6, grow: 1.6, sp: 0.5 }); found('snow'); } shake = 0.15; respawn(k); }
async function overboard(k) { const it = ITEM[k], a = it.g.position.clone(); await tw(0.7, t => { it.g.position.set(a.x + t * 0.5, a.y + t * 0.6 - t * t * 5, a.z - t * 4); it.g.rotation.x = t * 5; }, 'l'); it.place = 'window_out'; it.g.visible = false; await wait(0.9); // the gull brings it back
  const g = gulls[0]; g.busy = true; S.gull(); it.g.visible = true; it.g.rotation.set(0, 0, 0); const s = V3(-3.4, 2.75, -9), mid = V3(-3.05, 2.55, -2.8), end = V3(-1.4, 2.7, 1.1); const at = v => { g.position.copy(ship.localToWorld(v.clone())); it.g.position.copy(v).add(V3(0, -0.25 - it.h, 0)); }; g.rotation.y = 0; say(WHO.captain, 'gull');
  await tw(1.3, t => at(V3().lerpVectors(s, mid, t)), 'l'); await tw(1.1, t => at(V3().lerpVectors(mid, end, t))); const y0 = it.g.position.y, p = it.g.position.clone(); g.fly = 1; tw(1.8, t => g.position.lerpVectors(ship.localToWorld(end.clone()), V3(4, 5, 16), t), 'io').then(() => { g.busy = false; });
  await tw(0.45, t => { it.g.position.y = lerp(y0, 0, t * t); }, 'l'); found('gull'); if (FRAG[k]) await smash(k, 'floor', p); else { it.place = 'floor_on'; it.g.position.y = 0; S.thud(); } await wait(0.8); }
async function wake(how) { const s = WHO.sleepy; if (!s.sleep) return; for (const k in ITEM) if (ITEM[k].place === 'sleepy_hug') { ship.attach(ITEM[k].g); setItem(k, 'floor_on'); } if (s.at) { s.sleep = false; s.jobs = 0; await hopOff(s); s.yaw = 0; await say(s, 'wake'); return; } s.sleep = false; s.jobs = 0; s.tok = (s.tok || 0) + 1; S.pop(); await tw(0.55, t => { s.b.rotation.x = lerp(-Math.PI / 2, 0, t); s.b.position.y = lerp(0.42, 0, t) + Math.sin(t * Math.PI) * 0.5; s.g.position.z = lerp(s.lz ?? 1.35, 1.1, t); }, 'back'); s.yaw = 0; await say(s, 'wake'); }
async function doze(talk) { const s = WHO.sleepy; if (talk) await say(s, 'tired'); if (talk) await go(s, -4.2, 1.35); s.yaw = Math.PI / 2; s.walk = 0; s.pose = 'idle'; if (talk) await wait(0.4); s.lz = 1.35; s.g.position.set(-3.45, 0, 1.35); s.yaw = -Math.PI / 2; s.g.rotation.y = s.yaw; const f = t => { s.b.rotation.x = -Math.PI / 2 * t; s.b.position.y = 0.42 * t; }; s.yaw = Math.PI / 2; s.g.rotation.y = s.yaw; if (talk) await tw(0.6, f, 'back'); else f(1); s.sleep = true; }
async function fix(set, v, P) { G[set] = v; }
const doorTo = async (o, prop, v, d = 0.5) => { const a = o.rotation[prop]; await tw(d, t => { o.rotation[prop] = lerp(a, v, t); }, 'back'); };
async function pop(f) { await f; }
async function mood(P, f, d = 2) { P.face = f; await wait(d); P.face = 'ok'; }

// ---------- carrying out an order ----------
const FIXPOS = { fridge: [-4.3, -0.6], stove: [-1.2, -1.1], window: [-3.05, -1.15], lights: [5.2, 0.1], radio: [3.7, -1.35], floor: [-0.8, 1.3], table: [1.7, -0.75], captain: [4.0, 0.1] };
async function execute(who, verb, th, pl) {
  const P = WHO[who], tiny = who === 'tiny', flash = who === 'flash', c = WHO.captain; const dist = th === 'captain' ? standOf('captain_on') : FIXPOS[th]; const pos = P.g.position;
  const near = async () => { if (isItem(th)) { await go(P, ...reachItem(th)); const w = ship.worldToLocal(ITEM[th].g.getWorldPosition(V3())); face(P, w.x, w.z); return w; } if (th !== 'captain' && PERSON[th]) { const X = WHO[PERSON[th]]; if (P !== X) { still(X); await go(P, ...standOf(PERSON[th] + '_on')); face(P, X.g.position.x, X.g.position.z); } return X.g.position.clone(); } await go(P, ...dist); if (th === 'floor') P.yaw = 0; else { const f = { fridge: [-4.6, -2], stove: [-1.2, -2.5], window: [-3.05, -3], lights: [6, 0.1], radio: [3.7, -3], table: [1.7, 0.5], captain: [c.g.position.x, c.g.position.z] }[th]; face(P, ...f); } return V3(dist[0], 1, dist[1] - 0.7); };
  const locked = () => isItem(th) && ITEM[th].place === 'fridge_in' && !G.fridge;
  const no = async id => { await near(); await say(P, id || 'cant'); return false; };
  switch (verb) {
    case 'put': {
      if (PERSON[th]) return putPerson(P, WHO[PERSON[th]], pl);
      if (!isItem(th)) return no(); if (ITEM[th].place === pl) return no('already');
      if (!await grab(P, th)) return false;
      if (tiny && FRAG[th]) { const w = ship.worldToLocal(P.hold.getWorldPosition(V3())); await wait(0.35); P.pose = 'idle'; await smash(th, 'floor', w); found('smallthings'); await say(P, 'broke'); return false; }
      const s = standOf(pl); await go(P, ...s); const q = pl === 'sleepy_on' ? WHO.sleepy.g.position.toArray() : pl === 'captain_on' ? c.g.position.toArray() : PL[pl].p; face(P, q[0], q[2]); await wait(0.15);
      if ((pl === 'fridge_in' && !G.fridge) || (pl === 'window_out' && !G.window)) { await bonk(P); const w = V3(pos.x, 0, pos.z + 0.8); if (flash && FRAG[th]) { P.pose = 'idle'; await smash(th, 'floor', w); } else { ship.attach(ITEM[th].g); await tw(0.3, t => { ITEM[th].g.position.y = lerp(ITEM[th].g.position.y, 0, t); }); ITEM[th].g.position.set(clamp(pos.x + 0.3, -5, 5), 0, clamp(pos.z + 0.7, 0.2, 2)); ITEM[th].g.scale.setScalar(ITEM[th].sc || 1); ITEM[th].place = 'floor_on'; P.pose = 'idle'; } return false; }
      if (who === 'sleepy' && pl === 'sleepy_on') { P.pose = 'idle'; setItem(th, pl); return true; }
      await place(P, th, pl, flash); if (pl !== 'captain_on' && pl !== 'window_out') await say(P, 'done', 0.1); return true;
    }
    case 'drop': case 'throw': {
      if (PERSON[th]) return no('noway'); if (!isItem(th)) return no(); if (!await grab(P, th)) return false; const it = ITEM[th];
      if (pl && pl.endsWith('_to')) return hand(P, WHO[pl.split('_')[0]], th, true);
      if (verb === 'drop') { const h = V3(); await wait(0.3); ship.attach(it.g); h.copy(it.g.position); P.pose = 'up'; await tw(0.3, t => { it.g.position.y = lerp(h.y, 0, t * t); }, 'l'); P.pose = 'idle'; if (FRAG[th]) { await smash(th, 'floor', it.g.position); if (th === 'eggs') found('scramble'); await say(P, 'oops'); } else { it.place = 'floor_on'; it.g.scale.setScalar(it.sc || 1); it.g.position.z = clamp(it.g.position.z, -1.0, 2.2); S.thud(); if (th === 'box') { shake = 0.4; found('foot'); P.face = 'bad'; const s = say(P, 'foot'); for (let i = 0; i < 4; i++) await tw(0.25, t => { P.b.position.y = Math.sin(t * Math.PI) * 0.35; P.legs[1].rotation.x = -0.9; }); await s; P.face = 'ok'; } else await say(P, 'oops'); } return true; }
      if (pl === 'sleepy_at') still(WHO.sleepy); const st = pl === 'sleepy_at' ? (lying() ? V3(WHO.sleepy.g.position.x, 0.5, WHO.sleepy.g.position.z) : headPos(WHO.sleepy)) : pl === 'captain_at' ? headPos(c).add(V3(0, 0, 0.35)) : V3(...PL[pl].p); const fx = clamp(st.x > 0.5 ? st.x - 3.4 : st.x + 3.4, -4, 4); await go(P, fx, 1.75); face(P, st.x, st.z); P.pose = 'up'; await wait(0.25);
      ship.attach(it.g); const a = it.g.position.clone(); const shut = (pl === 'fridge_in' && !G.fridge) || (pl === 'window_out' && !G.window); if (pl === 'fridge_in' && shut) st.set(-5, 1.6, -1.2); if (pl === 'window_out' && shut) st.set(-3.05, 2.6, -2.5); if (pl === 'window_out' && !shut) st.set(-3.05, 2.5, -3.6);
      it.place = null; P.pose = 'throw'; S.whoosh(); await tw(0.62, t => { it.g.position.lerpVectors(a, st, t); it.g.position.y += Math.sin(t * Math.PI) * 0.9; it.g.rotation.set(t * 9, 0, t * 4); it.g.scale.setScalar(it.sc || 1); }, 'l'); P.pose = 'idle'; it.g.rotation.set(0, 0, 0);
      if (pl === 'captain_at') { S.bonk(); if (FRAG[th]) { await smash(th, 'captain', st); found('direct'); c.face = 'bad'; await say(c, 'splat'); c.face = 'ok'; } else { setItem(th, 'captain_on'); found('hat'); await say(c, 'hat'); } return true; }
      if (pl === 'sleepy_at') { const s = WHO.sleepy, was = s.sleep; if (FRAG[th]) await smash(th, 'sleepy', st); else { it.place = 'floor_on'; it.g.position.set(clamp(st.x + 0.6, -5, 5), 0, clamp(st.z + 0.7, 0, 2.2)); S.bonk(); } if (was) { if (th === 'fish') found('alarm'); await wake(); } s.face = 'bad'; await say(s, 'hey'); s.face = 'ok'; return true; }
      if (pl === 'window_out' && !shut) { await overboard(th); return true; }
      if (shut || FRAG[th]) { if (shut) { S.bonk(); found('bonk'); } if (FRAG[th]) { const tag = pl === 'floor_on' || shut || pl === 'table_under' || pl === 'bin_in' ? 'floor' : pl.split('_')[0]; if (shut) st.z += 1; await smash(th, tag, st); if (tag === 'floor' && th === 'eggs') found('scramble'); } else { it.g.position.set(st.x + 0.2, 0, 0.4); it.place = 'floor_on'; S.thud(); } await say(P, 'oops'); return false; }
      setItem(th, pl); S.thud(); await say(P, 'done'); return true;
    }
    case 'give': {
      if (PERSON[th]) return no('noway'); if (!isItem(th)) return no(); const X = WHO[pl.split('_')[0]]; if (!await grab(P, th)) return false; return hand(P, X, th, false);
    }
    case 'clean': {
      if (th === 'tiny_o' || th === 'flash_o') { const X = WHO[PERSON[th]]; if (X === P) return no(); const w = await near(); P.pose = 'scrub'; P.sponge.visible = true; X.face = 'happy'; const s = say(X, 'tickle'); for (let i = 0; i < 6; i++) { S.scrub(); burst(V3(w.x, 1.1, w.z + 0.3), 7, [0xffffff, 0xbfeaf5], { v: 1, up: 1.1, g: 0.4, r: 0.09, life: 1.3, sp: 0.3 }); X.squash = i % 2 ? 0.08 : 0; await wait(0.24); } X.squash = 0; P.pose = 'idle'; P.sponge.visible = false; await s; X.face = 'ok'; return true; }
      if (locked()) { await near(); await bonk(P); return false; } if (th === 'window' || th === 'fridge' || th === 'stove' || th === 'table' || th === 'floor' || th === 'captain' || th === 'sleepy_o' || isItem(th) || th === 'radio' || th === 'lights') {
        const w = await near(); if (th === 'sleepy_o' && P === WHO.sleepy) return no(); P.pose = 'scrub'; P.sponge.visible = true; const n = flash ? 4 : 7; const bp = th === 'captain' ? headPos(c).add(V3(0, 0, 0.4)) : th === 'floor' ? V3(pos.x, 0.15, pos.z + 0.6) : V3(w.x, Math.max(0.5, w.y + 0.2), w.z);
        for (let i = 0; i < n; i++) { S.scrub(); burst(bp, 7, [0xffffff, 0xd6f4ff, 0xbfeaf5], { v: 1, up: 1.1, g: 0.4, r: 0.09, life: 1.3, sp: 0.3 }); if (th === 'floor' && i % 2) { const x = pos.x; P.walk = 1; P.sp = 2; await tw(0.3, t => { pos.x = lerp(x, x + (i % 4 === 1 ? 0.8 : -0.8), t); }); P.walk = 0; bp.x = pos.x; } else await wait(0.24); }
        P.pose = 'idle'; P.sponge.visible = false;
        if (th === 'captain') { wipe('captain'); found('shower'); c.face = 'bad'; await say(c, 'wet'); c.face = 'ok'; return true; }
        if (th === 'sleepy_o') { wipe('sleepy'); if (WHO.sleepy.sleep) await wake(); else await say(P, 'shiny'); return true; }
        if (isItem(th)) { if (tiny && FRAG[th]) { ITEM[th].g.visible = true; await smash(th, 'floor', V3(pos.x + 0.2, 0, Math.max(pos.z + 0.6, -0.9))); found('smallthings'); await say(P, 'broke'); return false; } if (th === 'plates') dirtyPlates(false); if (th === 'fish') found('soapfish'); burst(bp, 12, [0xfff6b0, 0xffffff], { v: 1.2, g: 0, r: 0.05 }); } else { wipe(th); if (th === 'floor') messes.length && 0; }
        await say(P, 'shiny'); return true;
      } return no();
    }
    case 'open': case 'close': {
      const op = verb === 'open';
      if (th === 'fridge') { await near(); if (G.fridge === op) return no('already'); P.pose = 'reach'; S.door(); G.fridge = op; K.fridgeLight.intensity = op ? 5 : 0; await doorTo(K.fridgeDoor, 'y', op ? -1.95 : 0); if (!op) S.thud(); P.pose = 'idle'; await say(P, 'done', 0.1); return true; }
      if (th === 'window') { await near(); if (G.window === op) return no('already'); P.pose = 'up'; S.door(); G.window = op; await doorTo(K.window, 'x', op ? 1.25 : 0, 0.7); P.pose = 'idle'; await say(P, 'done', 0.1); return true; }
      if (th === 'box' && op) { await near(); P.pose = 'scrub'; for (let i = 0; i < 3; i++) { S.scrub(); await wait(0.2); } P.pose = 'idle'; await chicken(); return true; }
      if (th === 'eggs' && op) { await near(); P.pose = 'scrub'; await wait(0.5); P.pose = 'idle'; S.splat(); await smash('eggs', 'floor', V3(pos.x + 0.1, 0, Math.max(pos.z + 0.6, -0.9))); found('scramble'); await say(P, 'oops'); return true; }
      return no();
    }
    case 'turnon': case 'turnoff': {
      const on = verb === 'turnon'; if (!['stove', 'lights', 'radio'].includes(th)) return no(); await near(); if (G[th] === on) return no('already'); P.pose = 'reach'; await wait(0.25); S.click(); G[th] = on; P.pose = 'idle';
      if (th === 'radio' && on) { found('disco'); say(P, 'song'); await dance(); await say(c, 'music'); return true; } if (th === 'lights' && !on) { found('dark'); await wait(0.5); await say(c, 'dark'); return true; } await say(P, 'done', 0.1); return true;
    }
    case 'cut': {
      if (PERSON[th]) return no('noway'); if (isItem(th) && ITEM[th].cut) return no('already');
      if (!isItem(th) || locked()) return no(); await near(); const it = ITEM[th], w = ship.worldToLocal(it.g.getWorldPosition(V3())).add(V3(0, 0.2, 0)); P.pose = 'scrub'; const col = { eggs: SP.eggs, fish: [0x4d9fc4, 0xe9f3f2], bread: SP.bread, plates: SP.plates, cake: SP.cake, onion: [0xb0609a, 0xf6e6f2], potato: [0xc79a5b, 0xf6d878], flour: SP.flour, box: [0xc08a50, 0x8d5e30] }[th]; for (let i = 0; i < 7; i++) { S.chop(); burst(w, 4, col, { v: 1.6, r: 0.06 }); await wait(0.13); } P.pose = 'idle'; if (it.g.userData.slices) { setCut(th, 1); if (it.place === 'stove_on') setItem(th, 'stove_on'); S.pop(); }
      if (th === 'onion') { found('cry'); for (const k of ['tiny', 'flash', 'sleepy', 'captain']) if (!WHO[k].sleep) { WHO[k].tears.visible = true; WHO[k].face = 'sad'; } await say(P, 'cry'); await wait(1.6); for (const k in WHO) { WHO[k].tears.visible = false; WHO[k].face = 'ok'; } return true; }
      if (th === 'box') { await chicken(); return true; } if (FRAG[th]) { await smash(th, 'floor', V3(pos.x + 0.1, 0, Math.max(pos.z + 0.6, -0.9))); await say(P, 'oops'); return true; } await say(P, 'pieces'); return true;
    }
    case 'cook': {
      if (th === 'captain') return no('cookcap'); if (PERSON[th]) return no('noway'); if (!isItem(th)) return no(); if (!await grab(P, th)) return false; const it = ITEM[th];
      if (tiny && FRAG[th]) { await wait(0.3); P.pose = 'idle'; await smash(th, 'floor', ship.worldToLocal(P.hold.getWorldPosition(V3()))); found('smallthings'); await say(P, 'broke'); return false; }
      await go(P, ...PL.stove_on.s); face(P, -1.2, -2.5); await place(P, th, 'stove_on', flash); if (!G.stove) { await wait(1); await say(P, 'cold'); return false; }
      if (flash) { S.sizzle(); await wait(0.5); found('raw'); await say(P, 'raw'); return false; }
      S.sizzle(); P.pose = 'scrub'; const w = it.g.position.clone().add(V3(0, 0.35, 0)); const hot = th === 'box' || th === 'cake' || th === 'flour'; for (let i = 0; i < 7; i++) { burst(w, 4, hot && i > 2 ? [0x4a4a4a, 0x777777] : [0xffffff, 0xf2f6f6], { v: 0.35, up: 1.2, g: -0.5, r: 0.13, life: 1.5, grow: 1.4 }); if (hot && i > 2) burst(w, 5, [0xff7a1a, 0xffd23a], { v: 0.7, up: 2, g: -1, r: 0.1, life: 0.5 }); await wait(0.28); } P.pose = 'idle';
      if (hot) { if (th === 'box') { found('fire'); } P.face = 'bad'; await say(P, 'oops'); P.face = 'ok'; burst(w, 30, [0x4a4a4a, 0x999999], { v: 1.5, up: 1.4, g: -0.3, r: 0.2, life: 1.8, grow: 1 }); respawn(th); return true; }
      setCooked(th, 1); if (th === 'fish') { await say(P, 'hot'); return true; } if (th === 'plates') { found('hotplates'); await say(P, 'hot'); return true; } if (th === 'eggs') { await say(P, 'done'); return true; } await say(P, 'done'); return true;
    }
    case 'eat': {
      if (PERSON[th]) return no('noway'); if (!isItem(th) || th === 'box') return no(); if (!await grab(P, th)) return false; return munch(P, th);
    }
    case 'wakeup': {
      if (th === 'tiny_o' || th === 'flash_o') { const X = WHO[PERSON[th]]; if (X !== P) await near(); P.pose = 'up'; tone(500, 0.3, 'sawtooth', 0.08, 700); await wait(0.5); P.pose = 'idle'; await say(X, 'awake'); return false; }
      if (th === 'sleepy_o') { if (P === WHO.sleepy) return no('already'); await near(); if (!WHO.sleepy.sleep) return no('already'); P.pose = 'scrub'; for (let i = 0; i < 3; i++) { WHO.sleepy.b.rotation.z = 0.12 * (i % 2 ? 1 : -1); S.step(1); await wait(0.2); } WHO.sleepy.b.rotation.z = 0; P.pose = 'idle'; await wake(); return true; }
      await near(); P.pose = 'up'; tone(500, 0.3, 'sawtooth', 0.08, 700); await tw(0.6, t => { P.b.position.y = Math.abs(Math.sin(t * Math.PI * 3)) * 0.2; }); P.pose = 'idle'; if (th === 'captain') { await say(c, 'read'); return true; } if (th === 'fish') found('wakefish'); await say(P, 'nowake'); return false;
    }
  }
}

// ---------- people as things: carry, put, hand over, eat ----------
const headPos = P => { P.head.updateWorldMatrix(true, false); return ship.worldToLocal(P.head.localToWorld(V3(0, 0.15, 0))); };
const lying = () => WHO.sleepy.sleep && !WHO.sleepy.at;
const still = P => { P.tok = (P.tok || 0) + 1; P.walk = 0; };
const SEAT = { fridge_on: [-5.05, 2.66, -1.55], table_on: [2.65, 1.1, 0.95], sink_in: [-3.07, 0.92, -1.98], stove_on: [-1.2, 1.08, -1.75], shelf_on: [2.7, 2.25, -2.0], bin_in: [-5.35, 0.95, 0], floor_on: [0.2, 0.1, 1.75], fridge_in: [-5.05, 0.95, -1.35], table_under: [2.75, 0.52, 0.45] };
async function arc(X, to, sc, lift = 0.7, d = 0.55) { const p = X.g.position, a = p.clone(), s0 = X.g.scale.x, y = X.b.position.y; await tw(d, t => { p.lerpVectors(a, to, t); p.y += Math.sin(t * Math.PI) * lift; X.g.scale.setScalar(lerp(s0, sc, t)); if (!X.seated && !X.lie) X.b.position.y = lerp(y, 0, t); }); }
async function hopOff(X) {
  if (!X.at) return; const s = X === WHO.captain ? null : standOf(X.at); still(X); for (const k of ['tiny', 'flash', 'sleepy', 'captain']) if (WHO[k] !== X && WHO[k].at === ID(X) + '_on') await hopOff(WHO[k]);
  X.at = null; if (X.lie) { X.lie = false; const y = X.seated ? -0.06 : 0; tw(0.4, t => { X.b.rotation.x = -Math.PI / 2 * (1 - t); X.b.position.y = lerp(0.42, y, t); }); if (X.seated) X.legs.forEach(l => { l.rotation.x = -1.35; }); } X.legs.forEach(l => { l.visible = true; }); S.pop(); if (X === WHO.captain) X.yaw = 0; await arc(X, s ? V3(s[0], 0, s[1]) : V3(4.8, 0, -1.5), X.o.s || 1); X.sit = false; S.step(1); if (X === WHO.sleepy) X.b.rotation.x = 0;
}
async function putPerson(P, X, pl) {
  const c = WHO.captain, me = P === X, stove = pl === 'stove_on' && G.stove; still(X);
  if (pl === 'window_out' || stove) { if (!me) { await go(P, ...standOf(ID(X) + '_on')); face(P, X.g.position.x, X.g.position.z); } await say(P, 'noway'); return false; }
  if (!me) {
    await go(P, ...standOf(ID(X) + '_on')); face(P, X.g.position.x, X.g.position.z); await wait(0.15);
    if (P !== WHO.tiny) { P.pose = 'carry'; for (let i = 0; i < 3; i++) await tw(0.28, t => { P.squash = Math.sin(t * Math.PI) * 0.12; }); P.pose = 'idle'; P.squash = 0; await say(P, 'lift'); return false; }
    for (const k of ['flash', 'sleepy', 'captain']) if (WHO[k].at === ID(X) + '_on') await hopOff(WHO[k]);
    P.pose = 'carry'; X.at = 'hand'; X.sit = true; X.legs.forEach(l => { l.visible = true; }); const p = P.g.position, f = V3(p.x + Math.sin(P.yaw) * 0.95, 0.35, p.z + Math.cos(P.yaw) * 0.95), lay = X.b.rotation.x; X.yaw = P.yaw; tw(0.4, t => { X.b.rotation.x = lerp(lay, 0, t); }); S.pop(); await arc(X, f, Math.min(X.o.s || 1, 0.98), 0.4, 0.4); P.carry = X;
  }
  const stand = standOf(pl); await go(P, ...stand);
  if (pl === 'fridge_in' && !G.fridge) { await bonk(P); P.carry = null; P.pose = 'idle'; if (!me) { X.at = 'floor_on'; await hopOff(X); } return false; }
  const lie = pl === 'table_under'; let to, top; const on = pl === 'captain_on' ? c : pl === 'sleepy_on' ? WHO.sleepy : null;
  if (on) { still(on); const h = on === WHO.sleepy && lying() ? on.g.position.clone().add(V3(-0.7, 0.85, 0)) : headPos(on).add(V3(0, 0.42, 0)); to = V3(h.x, 0, h.z); top = h.y; } else { to = V3(...SEAT[pl]); top = to.y; }
  const sc = lie ? Math.min(X.o.s || 1, 0.95) : Math.min(X.o.s || 1, (4.1 - top) / 1.62); to.y = top - 0.52 * sc; P.carry = null; X.at = pl; X.sit = !lie; X.lie = lie; X.yaw = lie ? Math.PI / 2 : 0; if (lie) { to.y = 0; const y = X.b.position.y; if (X.seated) X.legs.forEach(l => { l.rotation.x = 0; }); tw(0.5, t => { X.b.rotation.x = -Math.PI / 2 * t; X.lieY = lerp(y, 0.42, t); }); } if (me) S.pop(); const hide = pl === 'sink_in' || pl === 'bin_in' || pl === 'fridge_in'; await arc(X, to, sc, me ? 1 : 0.5); X.legs.forEach(l => { l.visible = !hide; }); P.pose = 'idle'; S.thud(); shake = 0.15;
  const sl = X.sleep, w = V3(to.x, top + 0.5, to.z + 0.3), line = async id => { if (sl && id !== 'cool') { S.snore(); bubble(X, 'Zzz...', 1.6); await wait(1.4); } else await say(X, id); };
  if (pl === 'fridge_on' || pl === 'shelf_on') { if (X === c) { found('view'); await line('view'); } else { found('view'); await line('up'); } }
  else if (pl === 'sink_in') { found('bath'); for (let i = 0; i < 5; i++) burst(w, 14, [0xffffff, 0xd6f4ff, 0xbfeaf5], { v: 1.1, up: 1.5, g: 0.5, r: 0.12, life: 2.2, sp: 0.35 }); await line('bath'); }
  else if (pl === 'bin_in') { found('binman'); await line('smelly'); }
  else if (pl === 'fridge_in') { found('cool'); burst(w, 30, [0xffffff, 0xdff6ff], { v: 0.8, up: 0.8, g: -0.1, r: 0.12, life: 2, grow: 1 }); if (sl) X.sleep = false; const s = say(X, 'cool'); for (let i = 0; i < 14; i++) { X.g.position.x = to.x + (i % 2 ? 0.03 : -0.03); await wait(0.07); } await s; await hopOff(X); }
  else if (on) { found('tower'); if (on === c) { await wait(0.2); await say(c, 'hat'); } else await line(X === c ? 'moved' : 'up'); }
  else await line(X === c ? 'moved' : 'up');
  if (!me) await say(P, 'done', 0.1); return true;
}
async function munch(P, th) {
  const c = WHO.captain, it = ITEM[th], good = it.cooked && th !== 'plates' && th !== 'bread'; for (let i = 0; i < 4; i++) { P.mouthOpen = 1; (th === 'plates' ? S.crunch : S.chop)(); const s = it.g.scale.x; await tw(0.26, t => { it.g.scale.setScalar(s * (1 - t * 0.35)); it.g.position.y = lerp(it.g.position.y, 0.45, t); }); P.mouthOpen = 0; } P.pose = 'idle'; it.g.visible = false; respawn(th, 4);
      if (th === 'cake') { found('whocake'); await tw(0.6, t => { P.belly = 1 + t * 0.45; }, 'back'); await say(P, 'yum'); if (P !== c) await say(c, 'cakegone'); await tw(0.8, t => { P.belly = 1.45 - t * 0.45; }); return true; }
      if (th === 'plates') { found('crunch'); await say(P, 'yum'); return true; } if (good) { await say(P, 'yum'); return true; }
      if (th === 'bread') found('green'); P.hd.material = P.greenM; P.face = 'bad'; await say(P, 'yuck'); await wait(0.9); P.hd.material = P.skin0; P.face = 'ok'; return true;
}
async function hand(P, X, k, thrown) {
  const it = ITEM[k], c = WHO.captain, asleep = X.sleep; still(X); if (thrown) { const h = headPos(X), fx = clamp(h.x > 0.5 ? h.x - 3.2 : h.x + 3.2, -4, 4); await go(P, fx, 1.75); } else await go(P, ...standOf(ID(X) + '_on')); face(P, X.g.position.x, X.g.position.z); if (!asleep && !X.seated && !X.at) face(X, P.g.position.x, P.g.position.z);
  if (tinyBreaks(P, k)) { await wait(0.3); P.pose = 'idle'; await smash(k, 'floor', ship.worldToLocal(P.hold.getWorldPosition(V3()))); found('smallthings'); await say(P, 'broke'); return false; }
  const from = ship.worldToLocal(it.g.getWorldPosition(V3())); ship.attach(it.g); it.place = null; const lie = asleep && !X.at; const target = () => lie ? X.g.position.clone().add(V3(-0.55, 0.78, 0.1)) : ship.worldToLocal(X.hold.localToWorld(V3(0, 0, 0)));
  if (!lie) X.pose = 'carry'; if (thrown) { P.pose = 'throw'; S.whoosh(); } await tw(thrown ? 0.7 : 0.4, t => { it.g.position.lerpVectors(from, target(), t); it.g.position.y += Math.sin(t * Math.PI) * (thrown ? 1 : 0.2); if (thrown) it.g.rotation.y = t * 6; it.g.scale.setScalar(it.sc || 1); }, thrown ? 'l' : 'io'); P.pose = 'idle'; it.g.rotation.set(0, 0, 0); S.pop();
  if (asleep && thrown) { if (FRAG[k]) await smash(k, 'sleepy', target()); else { setItem(k, 'floor_on'); } if (k === 'fish') found('alarm'); X.pose = 'idle'; await wake(); return true; }
  if (asleep) { X.b.attach(it.g); it.place = 'sleepy_hug'; X.pose = 'idle'; if (k === 'fish') found('teddy'); S.snore(); bubble(X, 'Zzz...', 1.8); await wait(1.6); await say(P, 'done', 0.1); return true; }
  X.hold.add(it.g); it.g.position.set(0, 0, 0); it.g.scale.setScalar((it.sc || 1) / X.g.scale.x); it.place = 'hand'; if (thrown) found('catch');
  if (k === 'box' && X !== WHO.tiny) { S.thud(); shake = 0.3; X.squash = 0.25; await wait(0.5); X.squash = 0; }
  X.face = 'happy'; await say(X, 'thanks'); X.face = 'ok';
  if (k === 'cake' || k === 'bread' || (it.cooked && k !== 'plates' && k !== 'box')) { await munch(X, k); if (X === c) X.pose = 'read'; return true; }
  X.pose = X === c ? 'read' : 'idle'; const a = ship.worldToLocal(it.g.getWorldPosition(V3())); ship.attach(it.g); it.place = null; const h = homeOf(k), b = slotPos(h, it); await tw(0.45, t => { it.g.position.lerpVectors(a, b, t); it.g.position.y += Math.sin(t * Math.PI) * 0.8; it.g.scale.setScalar(it.sc || 1); }); setItem(k, h); S.pop(); return true;
}
const tinyBreaks = (P, k) => P === WHO.tiny && FRAG[k];
async function chicken() { const b = ship.worldToLocal(ITEM.box.g.getWorldPosition(V3())); chick.visible = true; found('chicken'); S.cluck(); burst(b.clone().add(V3(0, 0.9, 0)), 26, [0xfff3dc, 0xffffff], { v: 1.6, up: 2.6, g: 2, r: 0.08, life: 1.6 }); await tw(0.6, t => { chick.position.set(b.x - t * 1.2, b.y + 0.4 + Math.sin(t * Math.PI) * 1.4, b.z + t * 0.4); chick.rotation.y = -1.5 + t * 6; }, 'l'); chick.position.y = 0.42; chick.home = [chick.position.x, clamp(chick.position.z, 1.6, 2.2)]; chick.t = 0; chick.free = true; await say(WHO.captain, 'chick'); }
async function dance() { G.party = 1; for (const k of ['tiny', 'flash', 'sleepy']) if (!WHO[k].sleep) { WHO[k].pose = 'dance'; WHO[k].yaw = 0; } WHO.captain.dance = 1; await wait(5.5); for (const k of ['tiny', 'flash', 'sleepy']) if (WHO[k].pose === 'dance') WHO[k].pose = 'idle'; WHO.captain.dance = 0; G.party = 0; }

// ---------- album ----------
function found(k) { if (album[k]) return; album[k] = 1; store.set('album', album); S.album(); const e = $('#toast'); e.innerHTML = `<b>${k === 'chef' || k === 'catch' ? 'New in the album!' : 'New disaster!'}</b> ${ALBUM[k]} <span>${Object.keys(album).length}/${Object.keys(ALBUM).length}</span>`; e.classList.add('on'); clearTimeout(found.t); found.t = setTimeout(() => e.classList.remove('on'), 3200); ui(); }
function albumPage() { const n = Object.keys(album).filter(k => ALBUM[k]).length; panel(`<h2>Disaster album</h2><p>${n} of ${Object.keys(ALBUM).length} found. Give strange orders to find more.</p><div class="alb">${Object.entries(ALBUM).map(([k, v], i) => `<div class="${album[k] ? 'got' : ''}"><i>${i + 1}</i>${album[k] ? v : '?'}</div>`).join('')}</div><button class="go" data-x>Back to the kitchen</button>`); }
function panel(h, cb) { const p = $('#panel'); p.innerHTML = `<div class="sheet">${h}</div>`; p.classList.add('on'); const x = p.querySelector('[data-x]'); if (x) { x.onclick = () => { p.classList.remove('on'); S.tap(); cb && cb(); }; x.focus(); } return p; }

// ---------- order builder ----------
const sel = { who: null, verb: null, thing: null, place: null }; let slot = 'who', order = { who: [], verb: [], thing: [], place: [] };
const needPlace = () => ['put', 'throw', 'give'].includes(sel.verb);
const shown = s => s !== 'place' ? order[s] : order.place.filter(k => placesFor(sel.who, sel.verb, sel.thing).includes(k));
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
function deal() { order = { who: Object.keys(WORDS.who), verb: shuffle(Object.keys(WORDS.verb)), thing: shuffle(Object.keys(WORDS.thing)), place: shuffle(Object.keys(WORDS.place)) }; }
function ui() {
  $('#cnt').textContent = G.orders; $('#albn').textContent = `${Object.keys(album).filter(k => ALBUM[k]).length}/${Object.keys(ALBUM).length}`;
  const ready = sel.who && sel.verb && sel.thing && (!needPlace() || sel.place); const Lb = { who: 'who?', verb: 'do what?', thing: 'what?', place: sel.verb === 'give' ? 'to who?' : 'where?' };
  $('#line').innerHTML = ['who', 'verb', 'thing', 'place'].filter(s => s !== 'place' || needPlace()).map(s => `<button class="slot ${s} ${sel[s] ? 'full' : ''} ${slot === s ? 'cur' : ''}" data-s="${s}">${sel[s] ? WORDS[s][sel[s]] + (s === 'who' ? ',' : '') : Lb[s]}</button>`).join('') + `<button id="give" ${ready && !G.busy ? '' : 'disabled'}>Give order</button>`;
  if (sel.place && !shown('place').includes(sel.place)) { sel.place = null; return ui(); }
  $('#cards').innerHTML = shown(slot).map(k => `<button class="card ${slot} ${sel[slot] === k ? 'sel' : ''}" data-k="${k}">${WORDS[slot][k]}</button>`).join(''); $('#dock').classList.toggle('busy', G.busy);
}
$('#line').onclick = e => { const b = e.target.closest('button'); if (!b || G.busy) return; if (b.id === 'give') return give(); slot = b.dataset.s; S.tap(); ui(); };
let holdT = 0, held = false;
const tip = (el, t) => { const r = el.getBoundingClientRect(), p = $('#tip'); p.textContent = t; p.classList.add('on'); p.style.left = clamp(r.left + r.width / 2, 90, innerWidth - 90) + 'px'; p.style.top = r.top - 8 + 'px'; clearTimeout(tip.t); tip.t = setTimeout(() => p.classList.remove('on'), 2200); };
$('#cards').addEventListener('pointerdown', e => { const b = e.target.closest('.card'); held = false; clearTimeout(holdT); if (b) holdT = setTimeout(() => { held = true; tip(b, TR[b.dataset.k]); play('w_' + b.dataset.k); }, 380); });
for (const v of ['pointerup', 'pointercancel', 'pointerleave', 'scroll']) $('#cards').addEventListener(v, () => clearTimeout(holdT));
$('#cards').addEventListener('contextmenu', e => { e.preventDefault(); const b = e.target.closest('.card'); if (b) { held = true; tip(b, TR[b.dataset.k]); } });
$('#cards').onclick = e => { const b = e.target.closest('.card'); if (!b || G.busy) return; if (held) { held = false; return; } audio(); pick(b.dataset.k); };
function pick(k) { sel[slot] = k; S.tap(); play('w_' + k); if (slot === 'verb' && !needPlace()) sel.place = null; const o = ['who', 'verb', 'thing', 'place'].filter(s => s !== 'place' || needPlace()); slot = o.find(s => !sel[s]) || slot; ui(); $('#cards').scrollLeft = 0; }
addEventListener('keydown', e => { if (e.key === 'Enter' && G.play && !G.busy && !$('#panel').classList.contains('on') && !e.target.closest('button')) { const g = $('#give'); if (!g.disabled) give(); } });

const thingOf = (who, t) => PERSON[t] === who ? 'himself' : WORDS.thing[t];
const pastOf = (who, v, t, p) => `${WORDS.who[who]} ${PAST[v]} ${thingOf(who, t)}${p ? ' ' + WORDS.place[p] : ''}.`;
async function give() { const { who, verb, thing, place } = sel; await run(who, verb, thing, needPlace() ? place : null); }
async function run(who, verb, thing, pl) {
  if (G.busy) return; G.busy = true; G.orders++; G.mo++; ui(); $('#log').classList.remove('on'); const P = WHO[who]; cam.f = P;
  const text = pastOf(who, verb, thing, pl); let ok = false;
  try {
    if (P.sleep) { S.snore(); bubble(P, 'Zzz...', 1.6); await wait(1.7); log('Sleepy is asleep. He can\'t hear you.', 0); }
    else {
      if (P.at) await hopOff(P); for (const k of ['tiny', 'flash', 'sleepy', 'captain']) if (WHO[k].at === who + '_on') await hopOff(WHO[k]);
      still(P); P.yaw = 0; P.pose = 'salute'; await say(P, 'yes' + (1 + (G.yv = (((G.yv ?? 3) + 1 + (Math.random() * 3 | 0)) % 4))), 0.05); P.pose = 'idle';
      ok = await execute(who, verb, thing, pl); log(ok ? text : `${WORDS.who[who]} tried to ${WORDS.verb[verb]} ${thingOf(who, thing)}${pl ? ' ' + WORDS.place[pl] : ''}.`, ok);
      if (who === 'sleepy') { P.jobs = (P.jobs || 0) + 1; }
    }
  } catch (e) { console.error(e); P.pose = 'idle'; P.walk = 0; }
  sel.verb = sel.thing = sel.place = null; slot = 'verb'; await wait(0.25); while (Object.values(ITEM).some(i => i.gone)) await wait(0.1);
  const chefy = ok && G.play && G.mission === 3 && ['cut', 'cook', 'put'].includes(verb) && ['onion', 'potato', 'fish'].includes(thing); if (chefy && thing !== 'fish') { G.orders--; G.mo--; ui(); }
  for (const k of ['tiny', 'flash', 'sleepy']) { const X = WHO[k]; if (X !== P && !X.sleep && !X.at && !X.walk) go(X, ...REST[k]).then(() => { if (!X.walk && X.pose === 'idle') X.yaw = 0; }); }
  if (!P.sleep && !P.at && !(who === 'sleepy' && P.jobs >= 4)) go(P, ...REST[who]).then(() => { if (!P.walk && P.pose === 'idle') P.yaw = 0; });
  if (G.play && M[G.mission].ok()) return solved();
  if (!chefy) G.fails++; const m = M[G.mission]; if (!chefy && (G.fails === 2 || G.fails % 4 === 0)) { say(WHO.captain, G.fails === 2 ? 'bad2' : 'bad1'); $('#hint').classList.add('pulse'); }
  if (who === 'sleepy' && !P.at && P.jobs >= 4 && G.mission > 0) { await doze(true); } cam.f = null; G.busy = false; ui();
}
function log(t, ok) { const e = $('#log'); e.textContent = t; e.className = 'on ' + (ok ? 'ok' : 'no'); clearTimeout(log.t); log.t = setTimeout(() => e.classList.remove('on'), 5200); }
const keysOf = o => o.split(' ');
// big, clear finish: horn, banner, paper all over the screen, everybody jumps
function confetti(sec = 3.4) {
  const cv = $('#conf'), x = cv.getContext('2d'), W = cv.width = innerWidth, H = cv.height = innerHeight, cols = ['#d8402f', '#f5b82e', '#2b7fb8', '#ffffff', '#3f9d6b', '#f28fa6'], n = Math.round(clamp(W * H / 4200, 90, 260)); cv.style.display = 'block';
  const ps = Array.from({ length: n }, (_, i) => { const side = i % 3; return { x: side === 0 ? -10 : side === 1 ? W + 10 : rnd(0, W), y: side < 2 ? H * rnd(0.55, 0.8) : rnd(-H * 0.6, -10), vx: side === 0 ? rnd(0.25, 0.95) * W : side === 1 ? -rnd(0.25, 0.95) * W : rnd(-40, 40), vy: side < 2 ? -rnd(0.7, 1.35) * H : rnd(60, 200), s: rnd(8, 17) * (W < 700 ? 0.8 : 1), a: rnd(0, 7), va: rnd(-9, 9), c: cols[i % cols.length] }; });
  let t0 = 0, prev = 0; const f = ms => { if (!t0) t0 = prev = ms; const dt = Math.min(0.04, (ms - prev) / 1000), t = (ms - t0) / 1000; prev = ms; x.clearRect(0, 0, W, H); for (const p of ps) { p.vy += H * 1.25 * dt; p.vx *= 1 - 1.3 * dt; if (p.vy > H * 0.42) p.vy = H * 0.42; p.x += p.vx * dt + Math.sin(t * 4 + p.a) * 0.8; p.y += p.vy * dt; p.a += p.va * dt; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.scale(1, Math.cos(p.a * 1.7)); x.globalAlpha = clamp((sec - t) * 2, 0, 1); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * 0.66); x.restore(); } if (t < sec) requestAnimationFrame(f); else { x.clearRect(0, 0, W, H); cv.style.display = 'none'; } }; requestAnimationFrame(f);
}
function over(id, at = 0) { const v = VOICE[id]; if (!v || !AC) return; const s = atob(v.a), u = Uint8Array.from(s, c => c.charCodeAt(0)); AC.decodeAudioData(u.buffer).then(b => { const n = AC.createBufferSource(); n.buffer = b; n.connect(voiceGain); n.start(AC.currentTime + at); }).catch(() => { }); }
const chefDone = () => ITEM.fish.cooked && ['onion', 'potato'].every(k => ITEM[k].cut && ITEM[k].place === 'stove_on');
async function solved() {
  const m = M[G.mission], chef = G.mission === 3 && chefDone(); if (G.mo > m.sol.length + 1) m.sol.forEach(s => keysOf(s).slice(1).forEach(k => G.study.add(k))); $('#note').classList.add('done'); $('#log').classList.remove('on'); cam.f = null;
  const b = $('#win'); b.innerHTML = `<div><small>Mission ${G.mission + 1} of ${M.length}</small>${chef ? "Chef's special!" : 'Mission complete!'}</div>`; b.classList.add('on'); S.horn(); S.good(); confetti(); ['t', 'f', 's'].forEach((k, i) => { if (!(k === 's' && WHO.sleepy.sleep)) over(k + '_hooray', 0.25 + i * 0.16); });
  const crew = ['tiny', 'flash', 'sleepy'].map(k => WHO[k]).filter(X => !X.sleep); await wait(0.25); for (const X of crew) { still(X); X.yaw = 0; X.face = 'happy'; X.pose = 'cheer'; } WHO.captain.face = 'happy'; if (chef) found('chef'); await wait(2.6); b.classList.remove('on'); for (const X of crew) { X.pose = 'idle'; X.face = 'ok'; }
  cam.f = WHO.captain; await say(WHO.captain, chef ? 'chef' : 'good' + (1 + G.mission % 4)); WHO.captain.face = 'ok'; for (const k of ['tiny', 'flash', 'captain', 'sleepy']) await hopOff(WHO[k]); for (const X of crew) { const k = ID(X); go(X, ...REST[k]).then(() => { if (!X.walk && X.pose === 'idle') X.yaw = 0; }); } if (G.mission === 3) for (const k of ['onion', 'potato']) if (ITEM[k].cut || ITEM[k].place === 'stove_on') respawn(k, 0.1); cam.f = null; await wait(0.5); await mission(G.mission + 1);
}
function noteText(m) { let t = VOICE[m.say].t; for (const k in m.gl) t = t.replace(k, `<u data-t="${m.gl[k]}">${k}</u>`); return t; }
async function mission(i) {
  while (i < M.length) {
    prepare(i); if (!M[i].ok()) break; await say(WHO.captain, 'skip'); G.par += M[i].sol.length; i++; }
  if (i >= M.length) return finale(); G.mission = i; G.mo = 0; G.fails = 0; G.par += M[i].sol.length; store.set('at', i); $('#hint').classList.remove('pulse'); $('#ht').textContent = ''; $('#note').classList.remove('done'); $('#num').textContent = `${i + 1} / ${M.length}`; $('#txt').innerHTML = noteText(M[i]); $('#note').classList.add('on'); deal(); G.busy = true; sel.verb = sel.thing = sel.place = null; slot = sel.who ? 'verb' : 'who'; ui(); cam.f = WHO.captain;
  const v = say(WHO.captain, M[i].say); await wait(1); cam.f = null; G.busy = false; ui(); await v;
}
function prepare(i) { const e = ITEM; if (i === 2 && !G.fridge && !G.did2) { G.did2 = 1; } if (i === 9 && !G.mud) { G.mud = 1; for (let n = 0; n < 11; n++) { const g = splat('mud', 'floor', V3(4.6 - n * 0.85, 0.004, 1.75 + (n % 2) * 0.28 - n * 0.02)); g.rotation.y = -Math.PI / 2 + rnd(-0.2, 0.2); } } if (i === 7 && e.box.place !== 'door' && e.box.place !== 'table_under') { } }
const hintOf = () => { const m = M[G.mission]; const s = m.sol.find(o => !doneStep(o)) || m.sol[0]; const [w, v, t, p] = keysOf(s); const lvl = G.hl = (G.hm === G.mission ? G.hl + 1 : 0); G.hm = G.mission; const b = x => x[0] + '_'.repeat(Math.max(2, x.length - 1)); const vb = lvl ? WORDS.verb[v] : b(WORDS.verb[v]); const th = lvl > 1 ? WORDS.thing[t] : WORDS.thing[t].replace(/(the )?(.+)/, (a, q, r) => (q || '') + b(r)); return `${WORDS.who[w]}, ${vb} ${lvl === 0 ? WORDS.thing[t] : th}${p ? ' ' + (lvl > 1 ? WORDS.place[p] : WORDS.place[p].replace(/\w+$/, b)) : ''}.`; };
const doneStep = o => { const [w, v, t] = keysOf(o); if (v === 'open' || v === 'turnon') return G[t] === true; if (WHO[w].sleep) return false; return false; };
$('#hint').onclick = () => { if (G.mission < 0) return; S.tap(); $('#ht').textContent = hintOf(); $('#hint').classList.remove('pulse'); };
$('#rep').onclick = () => { audio(); play(M[G.mission]?.say); };
$('#txt').onclick = e => { const u = e.target.closest('u'); if (u) tip(u, u.dataset.t); };
$('#albb').onclick = () => { S.tap(); albumPage(); };
$('#snd').onclick = () => { mute = !mute; audio(); if (master) master.gain.value = mute ? 0 : 1; $('#snd').textContent = mute ? 'Sound off' : 'Sound on'; };

// ---------- opening, finale ----------
function reset(i) {
  messes.splice(0).forEach(m => m.g.removeFromParent()); Object.assign(G, { fridge: i === 2, stove: i === 4, window: i > 8, lights: true, radio: false, orders: 0, par: 0, mud: 0, study: new Set(), play: true, mission: -1, party: 0 }); sel.who = null;
  K.fridgeDoor.rotation.y = G.fridge ? -1.95 : 0; K.fridgeLight.intensity = G.fridge ? 5 : 0; K.window.rotation.x = G.window ? 1.25 : 0; for (const k of ['tiny', 'flash', 'sleepy', 'captain']) { const X = WHO[k]; X.at = null; X.carry = null; X.sit = false; X.lie = false; X.b.rotation.x = 0; if (X.seated) { X.b.position.y = -0.06; X.legs.forEach(l => { l.rotation.x = -1.35; }); } X.squash = 0; X.belly = 1; X.face = 'ok'; X.legs.forEach(l => { l.visible = true; }); X.g.scale.setScalar(X.o.s || 1); X.g.position.y = 0; } WHO.captain.g.position.set(4.8, 0, -1.5); WHO.captain.yaw = 0; WHO.sleepy.b.rotation.set(0, 0, 0);
  for (const k in ITEM) { ITEM[k].place = null; setCooked(k, 0); setCut(k, 0); ITEM[k].gone = false; ITEM[k].g.position.set(0, -9, 0); }
  for (const k in ITEM) setItem(k, HOME[k]); dirtyPlates(i <= 5); if (i > 1) setItem('eggs', 'fridge_in'); if (i > 3) setCooked('fish', 1); if (i > 6) setItem('bread', 'bin_in'); if (i > 7) setItem('box', 'table_under');
  const s = WHO.sleepy; s.jobs = 0; if (i > 0) { s.sleep = false; s.b.rotation.set(0, 0, 0); s.b.position.y = 0; s.g.position.set(-3.2, 0, 0.2); s.yaw = 0; } else { doze(false); } for (const k in REST) { const w = WHO[k]; w.tok = (w.tok || 0) + 1; w.walk = 0; w.pose = 'idle'; if (k !== 'sleepy') { w.g.position.set(REST[k][0], 0, REST[k][1]); w.yaw = 0; } } WHO.admiral.g.visible = false; WHO.captain.pose = 'read'; WHO.captain.hair.visible = true; chick.visible = false; chick.free = false;
}
async function start(i) {
  audio(); document.body.className = 'intro'; reset(i); G.busy = true; $('#title').classList.add('off'); S.gull();
  await tw(3.4, t => { cam.intro = 1 - t; }); document.body.className = i === 0 ? 'game talk' : 'game'; pipeline();
  if (i === 0) {
    G.skip = false; $('#skip').classList.add('on'); const seq = [[WHO.captain, 'intro1'], [WHO.captain, 'intro2'], [WHO.tiny, 'intro'], [WHO.flash, 'intro'], [WHO.sleepy, 'intro']];
    for (const [P, l] of seq) { if (G.skip) break; cam.f = P; cam.tz = 1; if (P !== WHO.captain && !P.sleep) { P.yaw = 0; P.pose = 'salute'; } if (P === WHO.sleepy) { S.snore(); await wait(0.8); } const n = VOICE[VO[ID(P)] + '_' + l].d + 0.35; say(P, l); for (let t = 0; t < n && !G.skip; t += 0.1) { await wait(0.1); if (t > 1.1 && P.pose === 'salute') P.pose = 'idle'; } P.pose = P === WHO.captain ? 'read' : 'idle'; } cam.tz = 0; cam.f = null; $('#skip').classList.remove('on'); document.body.className = 'game'; pipeline();
  }
  await mission(i);
}
$('#skip').onclick = () => { G.skip = true; bubbles.forEach(b => b.end = 0); if (curV) try { curV.stop(); } catch (e) { } };
async function finale() {
  G.play = false; G.busy = true; document.body.className = 'intro'; $('#note').classList.remove('on'); const A = WHO.admiral, C = WHO.captain; for (const k of ['tiny', 'flash', 'captain', 'sleepy']) await hopOff(WHO[k]); if (WHO.sleepy.sleep) await wake(); if (!G.lights) G.lights = true; G.radio = false;
  await say(C, 'ready'); if (ITEM.box.place === 'door') setItem('box', 'table_under'); const spots = { tiny: [-1.9, 1.5], flash: [-3.0, 1.5], sleepy: [-4.1, 1.5] }; await Promise.all(Object.keys(spots).map(async k => { await go(WHO[k], ...spots[k]); WHO[k].yaw = 0.9; WHO[k].pose = 'salute'; }));
  A.g.visible = true; A.g.position.set(5.6, 0, 1.75); cam.f = A; cam.tz = 0.6; S.door(); await go(A, 4.6, 1.95, 1.6); A.yaw = -1.2; A.pose = 'salute'; await wait(0.7); await say(A, 'hello'); A.pose = 'idle'; await wait(0.25); for (const k in spots) WHO[k].pose = 'idle'; let bad = 0; await go(A, 0.4, 1.95, 1.8);
  if (messes.some(m => m.tag === 'floor')) { bad++; A.face = 'bad'; await say(A, 'floor'); } if (messes.some(m => m.tag === 'captain') || Object.values(ITEM).some(i => i.place === 'captain_on')) { bad++; A.face = 'bad'; A.yaw = 2; await say(A, 'head'); } A.yaw = 0; A.face = 'ok'; if (!bad) await say(A, 'ok'); await say(A, bad ? 'bad' : 'great'); A.pose = 'five'; A.yaw = -1.4; for (const k in spots) WHO[k].pose = 'idle'; cam.tz = 0.3; cam.f = null; cam.fx = -0.8;
  await say(WHO.flash, 'five1'); say(WHO.tiny, 'five2'); await wait(0.9); const e = ITEM.eggs; const list = []; for (let i = 0; i < 5; i++) { const g = ball(0.13, vinyl(0xfaf0dc), 0, -5, 0, ship, 14); g.scale.y = 1.25; WHO.tiny.pose = 'throw'; S.whoosh(); list.push(tw(0.5, t => { g.position.set(lerp(-1.5, 0.35, t), lerp(1.7, 1.75, t) + Math.sin(t * Math.PI) * 0.6, lerp(1.6, 2.1, t)); g.rotation.x = t * 8; }, 'l').then(() => { g.removeFromParent(); S.splat(); splat('eggs', 'admiral', V3(0, 0, 0)); burst(V3(0.4, 1.8, 2.2), 14, SP.eggs, { v: 2.6 }); A.squash = 0.12; })); await wait(0.24); } await Promise.all(list); WHO.tiny.pose = 'idle'; A.squash = 0; A.pose = 'idle'; A.face = 'bad'; A.yaw = 0; found('five'); await wait(0.8); await say(A, 'end'); report();
}
function report() {
  const o = G.orders, n = o <= G.par + 3 ? 3 : o <= G.par + 11 ? 2 : 1; store.set('at', 0); const w = [...G.study]; panel(`<h2>Kitchen ready!</h2><div class="stars">${[1, 2, 3].map(i => `<svg viewBox="0 0 24 24" class="${i <= n ? 'y' : ''}"><path d="M12 1.8l3.1 6.6 7.2.9-5.3 4.9 1.4 7.1L12 17.8l-6.4 3.5L7 14.2 1.7 9.3l7.2-.9z"/></svg>`).join('')}</div><p>You used <b>${o} orders</b>. The best chief can do it with ${G.par}.</p><p>Disasters found: <b>${Object.keys(album).filter(k => ALBUM[k]).length} of ${Object.keys(ALBUM).length}</b></p>${w.length ? `<h3>Study these words</h3><div class="study">${w.map(k => `<span><b>${WORDS.verb[k] || WORDS.thing[k] || WORDS.place[k]}</b> ${TR[k]}</span>`).join('')}</div>` : '<p>You knew every word. Well done, Chief!</p>'}<button class="go" data-x>Play again</button><p class="by">A game by S. Uzun</p>`, () => title()); [0, 1, 2].slice(0, n).forEach(i => setTimeout(() => S.star(i), 300 + i * 260));
}
function title() { document.body.className = 'title'; $('#title').classList.remove('off'); cam.intro = 1; cam.f = null; cam.tz = 0; reset(0); G.play = false; G.busy = true; pickers(); }
function pickers() { const a = store.get('at', 0); $('#cont').hidden = !(a > 0 && a < M.length); $('#cont').textContent = `Continue: mission ${a + 1}`; $('#cont').onclick = () => start(a); $('#lv').innerHTML = M.map((m, i) => `<button data-i="${i}">${i + 1}</button>`).join(''); }
$('#lv').onclick = e => { const b = e.target.closest('button'); if (b) start(+b.dataset.i); }; $('#play').onclick = () => start(0);

// ---------- frame ----------
const ARM = { idle: [0.05, 0.05, 0.14], carry: [-1.25, -1.25, -0.12], scrub: [-1.1, -1.25, 0], up: [-2.7, -2.7, 0.25], throw: [-0.5, -1.0, 0], reach: [0.05, -1.5, 0], read: [-1.2, -1.2, -0.2], five: [0.05, -2.1, 0.1], salute: [0.05, 0.05, 0.14], cheer: [-2.8, -2.8, 0.45], dance: [0, 0, 0] };
function poseAll(dt) {
  const t = T.now; for (const k in WHO) {
    const P = WHO[k]; if (!P.g.visible) continue; let d = P.yaw - P.g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); P.g.rotation.y += d * Math.min(1, dt * 12);
    const w = P.walk; if (w) { const o = P.ph; P.ph += dt * (P.sp || 2.5) * 3.1 / P.g.scale.x; if (Math.floor(o / Math.PI) !== Math.floor(P.ph / Math.PI)) S.step(P === WHO.tiny); }
    const sw = Math.sin(P.ph) * w; if (!P.seated) P.legs.forEach((l, i) => { l.rotation.x = lerp(l.rotation.x, P.sit ? -1.35 : w ? sw * (i ? -1 : 1) * 0.85 : 0, Math.min(1, dt * 18)); });
    const dn = P.pose === 'dance' || P.dance, bt = t * 8.2 + (k === 'flash' ? 1 : 0); const A = ARM[P.pose] || ARM.idle;
    P.arms.forEach((a, i) => { let x = A[i], z = A[2] * (i ? 1 : -1); if (P.pose === 'idle') x += -sw * (i ? -1 : 1) * 0.8 + Math.sin(t * 1.6 + i) * 0.03; if (P.pose === 'scrub') { x += Math.sin(t * 22 + i) * 0.3; z = Math.cos(t * 22) * 0.3; } if (P.pose === 'dance') { x = -1.6 + Math.sin(bt + i * Math.PI) * 1.2; z = (i ? 1 : -1) * 0.6; } a.rotation.x = lerp(a.rotation.x, x, Math.min(1, dt * 14)); a.rotation.z = lerp(a.rotation.z, z, Math.min(1, dt * 14)); });
    P.salT = lerp(P.salT, P.pose === 'salute' && !P.sleep ? 1 : 0, Math.min(1, dt * 14)); P.sal.visible = P.salT > 0.25; P.sal.rotation.z = (1 - P.salT) * 0.9; P.arms[0].visible = !P.sal.visible;
    const br = 1 + Math.sin(t * (P.sleep ? 1.5 : 2.3) + P.blink) * (P.sleep ? 0.03 : 0.012) - P.squash; P.b.scale.set(2 - br, br, 2 - br); P.tm.scale.x = (P.o.w || 1) * P.belly; P.tm.scale.z = (P.o.w || 1) * 0.85 * P.belly;
    if (P.carry) { const C = P.carry, y = P.g.rotation.y; C.g.position.set(P.g.position.x + Math.sin(y) * 0.95, 0.35 + Math.abs(Math.sin(P.ph)) * 0.05 * w, P.g.position.z + Math.cos(y) * 0.95); C.yaw = P.yaw; }
    if (P.pose === 'cheer' && !P.at) { P.b.position.y = Math.abs(Math.sin(t * 7 + P.g.scale.x * 5)) * 0.4; P.b.rotation.z = Math.sin(t * 7) * 0.06; } else if (P.at) { if (P.lie) P.b.position.y = P.lieY; P.b.rotation.z = lerp(P.b.rotation.z, P.sleep ? 0.18 : 0, 0.1); } else if (!P.sleep && !P.seated) { if (dn) { P.b.position.y = Math.abs(Math.sin(bt / 2)) * 0.18; P.b.rotation.z = Math.sin(bt / 2) * 0.16; P.g.rotation.y = Math.sin(bt / 4) * 0.6; } else { P.b.rotation.z = lerp(P.b.rotation.z, w ? Math.sin(P.ph) * 0.05 : 0, 0.2); if (w) P.b.position.y = Math.abs(Math.sin(P.ph)) * 0.05; } }
    P.talk = Math.max(0, P.talk - dt); const op = P.mouthOpen ? 1.1 : P.talk > 0 ? 0.35 + Math.abs(Math.sin(t * 17) * Math.sin(t * 7.3)) * 0.8 : P.face === 'happy' ? 0.45 : P.sleep ? 0.5 + Math.sin(t * 1.5) * 0.25 : 0.16; P.mouth.scale.y = lerp(P.mouth.scale.y, op, 0.45); P.mouth.scale.x = P.face === 'happy' ? 1.7 : P.sleep ? 0.6 : 1.15;
    P.blink -= dt; if (P.blink < 0) P.blink = rnd(1.8, 5); const shut = P.sleep || P.blink < 0.12, half = k === 'sleepy' ? 0.42 : P.face === 'bad' ? 0.3 : 0; const lt = shut ? 0.75 : lerp(-1.2, 0.75, half); P.eyes.forEach((e, i) => { e.lid.rotation.x = lerp(e.lid.rotation.x, lt, 0.5); if (P.look) { e.p.position.x = lerp(e.p.position.x, P.look * 0.03, 0.1); } });
    P.brows.forEach(b => { const f = P.face; b.rotation.z = Math.PI / 2 + (f === 'bad' ? 0.42 : f === 'sad' ? -0.4 : -0.1) * b.s; b.position.y = 0.36 + (f === 'happy' ? 0.05 : f === 'bad' ? -0.03 : 0); });
    if (P.seated) { P.head.rotation.x = P.talk > 0 || P.face !== 'ok' ? 0 : 0.22; P.head.rotation.z = P.dance ? Math.sin(bt / 2) * 0.2 : 0; P.head.rotation.y = lerp(P.head.rotation.y, cam.f && cam.f !== P ? clamp(Math.atan2(cam.f.g.position.x - P.g.position.x, cam.f.g.position.z - P.g.position.z), -1.1, 1.1) : -0.25, 0.08); } else P.head.rotation.z = Math.sin(t * 0.9 + P.g.scale.x * 9) * 0.03;
  }
}
let zz = 0;
function step(dt) {
  T.now += dt; const t = T.now; skyU.t.value = t; const js = T.jobs; T.jobs = []; for (const j of js) { j.t += dt; const u = j.d > 0 ? Math.min(1, j.t / j.d) : 1; if (j.f) j.f(j.e(u)); if (u >= 1) j.r(); else T.jobs.push(j); }
  poseAll(dt); stepParts(dt); music(dt);
  ship.rotation.z = Math.sin(t * 0.55) * 0.008; ship.rotation.x = Math.sin(t * 0.43) * 0.005; ship.position.y = Math.sin(t * 0.6) * 0.05; ship.radar.rotation.y = t * 1.4;
  ship.flags.forEach(f => { f.rotation.y = Math.sin(t * 5 + f.userData.flag) * 0.45; f.rotation.x = Math.sin(t * 4 + f.userData.flag * 1.7) * 0.25; });
  const sway = Math.sin(t * 0.55) * 0.07; K.lamps.forEach((l, i) => { l.g.rotation.z = -sway + Math.sin(t * 1.3 + i) * 0.02; const v = !G.lights ? 0 : G.party ? 0.15 : 1; l.m.emissiveIntensity = lerp(l.m.emissiveIntensity, v * 3, 0.15); l.l.intensity = lerp(l.l.intensity, v * 9, 0.15); }); K.pans.forEach(p => { p.rotation.z = -sway * 1.4 + Math.sin(t * 1.7 + p.userData.sw) * 0.03; });
  const inside = 1 - cam.intro, dk = !G.lights ? 0.1 : G.party ? 0.12 : 1; sun.intensity = lerp(sun.intensity, 2.7 * dk, 0.12); hemi.intensity = lerp(hemi.intensity, 0.75 * (G.lights && !G.party ? 1 : 0.16), 0.12); scene.environmentIntensity = lerp(scene.environmentIntensity, G.lights && !G.party ? 0.42 : 0.1, 0.12);
  K.coil.emissiveIntensity = lerp(K.coil.emissiveIntensity, G.stove ? 3.4 : 0, 0.06); K.ovenGlow.emissiveIntensity = lerp(K.ovenGlow.emissiveIntensity, G.stove ? 1.3 : 0, 0.06); K.stoveLight.intensity = G.stove ? 3 + Math.sin(t * 13) * 0.3 : 0; K.radioDial.emissiveIntensity = G.radio ? 2 : 0; K.radio.scale.y = G.radio ? 1 + Math.abs(Math.sin(t * 8.2)) * 0.08 : 1;
  K.disco.forEach((l, i) => { l.intensity = lerp(l.intensity, G.party ? 26 : 0, 0.12); l.position.set(Math.sin(t * 1.9 + i * 2.1) * 4.5, 2.7, Math.cos(t * 1.4 + i * 2.1) * 1.4 + 0.5); });
  gulls.forEach((g, i) => { if (!g.busy) { const a = t * (0.13 + i * 0.02) + i * 1.7, r = 17 + i * 5; g.position.set(Math.cos(a) * r + 3, 8 + i * 1.8 + Math.sin(t * 0.7 + i) * 0.8, Math.sin(a) * r * 0.7 - 9); g.rotation.y = -a; } g.w.forEach((w, s) => { w.rotation.z = (s ? 1 : -1) * Math.sin(t * (g.busy ? 13 : 6) + i) * (g.busy ? 0.7 : 0.4); }); });
  if (chick.free) { chick.t += dt; const a = chick.t, x = Math.sin(a * 0.5) * 1.8 - 0.5, v = Math.cos(a * 0.5); chick.position.set(x, 0.42 + Math.abs(Math.sin(a * 9)) * 0.05, 2.25); chick.rotation.set(Math.sin(a * 3) > 0.8 ? 0.7 : 0, v > 0 ? 1.57 : -1.57, 0); }
  zz -= dt; if (WHO.sleepy.sleep && zz < 0 && !document.body.classList.contains('title')) { zz = 1.6; const p = ship.worldToLocal(WHO.sleepy.head.getWorldPosition(V3())); zed(p); }
  // camera
  shake = Math.max(0, shake - dt * 0.8); cam.zoom = lerp(cam.zoom, cam.tz, 1 - Math.exp(-dt * 3));
  const W = view.w, H = view.h, short = innerHeight <= 520 && W >= 560, note = $('#note'), on = note.classList.contains('on') && document.body.classList.contains('game') && !document.body.classList.contains('talk'), strip = short || W <= 700, want = !strip ? 0 : on ? note.offsetTop + note.offsetHeight : !short && cam.intro < 0.5 ? 56 : 0; cam.pad = lerp(cam.pad || 0, want, 1 - Math.exp(-dt * 5)); const uh = H - cam.pad, tan = Math.tan(camera.fov * Math.PI / 360);
  const fitH = 4.7, wideD = 12.9 / (2 * tan * camera.aspect), hD = h => h * H / uh / (2 * tan); let D = Math.max(hD(fitH), Math.min(wideD, hD(uh / W > 1.1 ? 6.6 : 7.4))); const vw = 2 * D * tan * camera.aspect, room = Math.max(0, (12.9 - vw) / 2); const tx = cam.f ? cam.f.g.position.x : cam.fx + (cam.drag || 0); const lim = Math.max(room, cam.zoom * 4.6); cam.x = lerp(cam.x, clamp(tx * (room > 0.2 ? 1 : 0.12 + cam.zoom * 0.85), -lim, lim), 1 - Math.exp(-dt * 3.2)); D *= 1 - cam.zoom * 0.42;
  const e = cam.intro, a = e * 0.62 + Math.sin(t * 0.1) * 0.03 * e, px = ptr.x * 0.5 * (1 - e), nz = shake * 0.12; const near = V3(cam.x + px, 2.9 + ptr.y * 0.25, D + 2.0), nt = V3(cam.x, 2.0 - cam.zoom * 0.45, 0), far = W > H ? V3(-13, 5.6, 37) : V3(-10, 7, 62), ft = W > H ? V3(-6.2, 4.6, 0) : V3(1.2, 12.5, 0); near.lerp(far, EZ.io(e)); nt.lerp(ft, EZ.io(e)); camera.position.set(near.x + rnd(-nz, nz), near.y + rnd(-nz, nz), near.z); camera.lookAt(nt); if (cam.pad > 0.5) camera.setViewOffset(W, H, 0, -cam.pad / 2, W, H); else if (camera.view && camera.view.enabled) camera.clearViewOffset();
  document.body.classList.toggle('aside', ['tiny', 'flash', 'sleepy', 'captain'].some(k => WHO[k].at === 'fridge_on'));
  // speech bubbles
  for (let i = bubbles.length - 1; i >= 0; i--) { const b = bubbles[i]; if (T.now > b.end) { b.e.remove(); bubbles.splice(i, 1); continue; } const v = (b.P.b.rotation.x < -0.5 ? ship.localToWorld(headPos(b.P).add(V3(0.35, 0.8, 0))) : b.P.head.localToWorld(V3(0, 0.95, 0))).project(camera), bw = b.e.offsetWidth / 2 + 8; b.e.style.transform = `translate(${clamp((v.x + 1) / 2 * W, bw, W - bw)}px,${Math.max(b.e.offsetHeight + (strip && on ? cam.pad + 6 : short ? 12 : 58), (1 - v.y) / 2 * H)}px) translate(-50%,-100%)`; }
}
function zed(p) { const e = document.createElement('div'); e.className = 'zed'; e.textContent = 'z'; $('#bubs').append(e); tw(2.2, t => { const v = ship.localToWorld(V3(p.x + t * 0.5 + Math.sin(t * 7) * 0.1, p.y + 0.4 + t * 1.2, p.z)).project(camera); e.style.transform = `translate(${(v.x + 1) / 2 * view.w}px,${(1 - v.y) / 2 * view.h}px) scale(${0.6 + t})`; e.style.opacity = 1 - t; }, 'l').then(() => e.remove()); }
const ptr = { x: 0, y: 0 }; addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { ptr.x = e.clientX / innerWidth * 2 - 1; ptr.y = 1 - e.clientY / innerHeight * 2; } });
let dg = null; $('#gl').addEventListener('pointerdown', e => { dg = [e.clientX, cam.drag || 0]; }); addEventListener('pointermove', e => { if (dg) cam.drag = clamp(dg[1] - (e.clientX - dg[0]) * 0.016, -6, 6); }); addEventListener('pointerup', () => { dg = null; });
function draw() { composer ? composer.render() : renderer.render(scene, camera); }
let last = 0, sum = 0, seen = 0, fr = 0;
// Watch the real frame time. Too slow: first drop soft shading, then the effects, then resolution step by step.
function tune(raw) {
  if (document.hidden || raw > 0.4) { sum = seen = 0; return; } sum += raw; if (++seen < 45) return; const avg = sum / seen; sum = seen = 0; if (avg < 0.0215 || T.now < 1.5) return;
  if (composer) { if (composer.ao.enabled) composer.ao.enabled = false; else { Q.low = true; Q.pr = 1.5; pipeline(); } return; }
  if (Q.pr > 0.8) { Q.pr = Math.max(0.8, Math.min(Q.pr, devicePixelRatio) - 0.2); pipeline(); } else if (!Q.calm) { Q.calm = true; }
}
function frame(ms) {
  requestAnimationFrame(frame); if (window.__hold) return; const raw = (ms - last) / 1000; last = ms; step(Math.min(0.05, raw || 0.016)); fr++;
  renderer.shadowMap.autoUpdate = !Q.low; if (Q.low && fr % (Q.calm ? 4 : 2) === 0) renderer.shadowMap.needsUpdate = true;
  draw(); tune(raw);
}
addEventListener('resize', () => { pipeline(); draw(); }); pipeline(); deal(); title(); ui(); cam.zoom = 0; requestAnimationFrame(frame); $('#load').remove();
