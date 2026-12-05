(() => {
'use strict';
const DASH_SPD = 800, DASH_CD = 1.1; // dash sama untuk semua evolusi
const W = 3200, H = 2000, NB = 30, MAXO = 420, TAU = Math.PI * 2;
const $ = id => document.getElementById(id), cv = $('c'), g = cv.getContext('2d');
const mm = $('mini'), mg = mm.getContext('2d');
const NAMES = ['Chef Asep','Mbak Sari','Bang Jali','Koki Dedi','Bu Tini','Chef Rina','Pak Joko','Kang Ujang','Mas Bayu','Teh Nia','Chef Bimo','Mpok Ida','Abang Sate','Nyonya Lin','Chef Ucok','Cak Rudi','Mama Ratu','Koki Tono','Chef Dewi','Pak Haji','Si Gembul','Neng Ayu','Chef Reza','Bang Dul','Mbok Yem','Chef Toni','Kak Mira','Pak Wiryo','Uni Padang','Chef Lala','Koh Ahong','Bli Wayan'];
const OC = ['#d9a441','#f2c230','#c8361e','#a63a1c','#efe0b0']; // bumbu, keju, cabai, saus, remah
const CUM = [0]; EVOS.forEach((e, i) => CUM.push(CUM[i] + e.need));
const rnd = (a, b) => a + Math.random() * (b - a);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const tot = f => CUM[f.evo] + f.en;
const R = f => EVOS[f.evo].r;
let vw, vh, dpr, S = null, last = 0, raf = 0, lbT = 0, pname = '';
const keys = {}, joy = { x: 0, y: 0 }, btn = { dash: false, skill: false };

function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, 2); vw = innerWidth; vh = innerHeight;
  cv.width = vw * dpr; cv.height = vh * dpr;
}
addEventListener('resize', resize); resize();

function mk(name, bot) {
  return { name, bot, x: rnd(200, W - 200), y: rnd(200, H - 200), vx: 0, vy: 0, kx: 0, ky: 0, ang: rnd(0, TAU),
    evo: 0, en: 0, kills: 0, alive: true, inv: 2, dashT: 0, dcd: 0, scd: 0, at: 0, mx: 0, my: 0, wd: false, ws: false, wob: 0, wa: rnd(0, TAU) };
}
function orb(x, y, v) {
  return { x, y, v, c: OC[v > 10 ? (Math.random() < .5 ? 1 : 4) : Math.floor(rnd(0, 5))], r: 3 + Math.sqrt(v) * 1.1 };
}

function show(id) { ['hud', 'start', 'over'].forEach(k => $(k).hidden = k !== id); }

function start(name) {
  pname = name || 'Kamu';
  S = { fx: [], orbs: [], parts: [], rings: [], resp: [], t: 0, shake: 0, hit: 0, over: 0, killer: '', rk: 0, cam: { x: W / 2, y: H / 2 }, feed: [] };
  const p = mk(pname, false); S.p = p; S.fx.push(p);
  const nm = NAMES.slice().sort(() => Math.random() - .5);
  for (let i = 0; i < NB; i++) S.fx.push(mk(nm[i], true));
  for (let i = 0; i < MAXO; i++) S.orbs.push(orb(rnd(30, W - 30), rnd(30, H - 30), rnd(2, 6)));
  S.cam.x = p.x; S.cam.y = p.y;
  $('feed').innerHTML = '';
  show('hud');
  cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(loop);
}

function loop(now) {
  raf = requestAnimationFrame(loop);
  const rdt = Math.min(.05, (now - last) / 1000); last = now;
  S.shake = Math.max(0, S.shake - rdt * 40);
  if (S.hit > 0) S.hit -= rdt; else update(rdt);
  draw(); hud(rdt);
}

function update(dt) {
  S.t += dt;
  const p = S.p;
  if (p.alive) {
    let mx = joy.x, my = joy.y;
    if (keys.a || keys.arrowleft) mx -= 1; if (keys.d || keys.arrowright) mx += 1;
    if (keys.w || keys.arrowup) my -= 1; if (keys.s || keys.arrowdown) my += 1;
    const m = Math.hypot(mx, my); if (m > 1) { mx /= m; my /= m; }
    p.mx = mx; p.my = my;
    if (btn.dash || keys[' '] || keys.shift) p.wd = true;
    if (btn.skill || keys.e) p.ws = true;
  }
  for (const f of S.fx) { if (!f.alive) continue; if (f.bot) ai(f, dt); move(f, dt); }
  for (let i = S.resp.length - 1; i >= 0; i--) {
    const r = S.resp[i]; r.t -= dt;
    if (r.t <= 0) { Object.assign(r.v, mk(r.v.name, true)); S.resp.splice(i, 1); }
  }
  while (S.orbs.length < MAXO) S.orbs.push(orb(rnd(30, W - 30), rnd(30, H - 30), rnd(2, 6)));
  for (let i = S.parts.length - 1; i >= 0; i--) {
    const q = S.parts[i]; q.l -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= .96; q.vy *= .96;
    if (q.l <= 0) S.parts.splice(i, 1);
  }
  for (let i = S.rings.length - 1; i >= 0; i--) { const q = S.rings[i]; q.l -= dt; if (q.l <= 0) S.rings.splice(i, 1); }
  if (!p.alive) { S.over -= dt; if (S.over <= 0 && !$('hud').hidden) endGame(); }
}

function move(f, dt) {
  const E = EVOS[f.evo];
  f.inv = Math.max(0, f.inv - dt); f.dcd -= dt; f.scd -= dt;
  const m = Math.hypot(f.mx, f.my);
  if (m > .05) { let d = ((Math.atan2(f.my, f.mx) - f.ang + Math.PI) % TAU + TAU) % TAU - Math.PI; f.ang += d * Math.min(1, E.turn * dt); }
  if (f.wd && f.dcd <= 0 && f.dashT <= 0) { f.dashT = .26; f.dcd = DASH_CD; if (!f.bot) Snd.play('dash'); }
  f.wd = false;
  if (f.ws) { if (f.evo >= 7 && f.scd <= 0) shock(f); f.ws = false; }
  if (f.dashT > 0) {
    f.dashT -= dt; f.vx = Math.cos(f.ang) * DASH_SPD; f.vy = Math.sin(f.ang) * DASH_SPD; strike(f, E);
  } else {
    const k = Math.min(1, E.turn * dt * .8);
    f.vx += (f.mx * E.spd - f.vx) * k; f.vy += (f.my * E.spd - f.vy) * k;
  }
  f.x += (f.vx + f.kx) * dt; f.y += (f.vy + f.ky) * dt;
  const d = Math.exp(-6 * dt); f.kx *= d; f.ky *= d;
  f.wob += Math.hypot(f.vx, f.vy) * dt * .04;
  const r = E.r; f.x = Math.max(r, Math.min(W - r, f.x)); f.y = Math.max(r, Math.min(H - r, f.y));
  for (let i = S.orbs.length - 1; i >= 0; i--) {
    const o = S.orbs[i], dx = f.x - o.x, dy = f.y - o.y, dd = Math.hypot(dx, dy);
    if (dd < E.mag) { const s = (260 * (1 - dd / E.mag) + 120) * dt; o.x += dx / dd * s; o.y += dy / dd * s; }
    if (dd < r + o.r + 4) { S.orbs[i] = S.orbs[S.orbs.length - 1]; S.orbs.pop(); gain(f, o.v); if (!f.bot) Snd.play('eat'); }
  }
}

function gain(f, e) {
  f.en += e;
  while (f.evo < 14 && f.en >= EVOS[f.evo].need) {
    f.en -= EVOS[f.evo].need; f.evo++;
    boom(f.x, f.y, R(f), '#f2c230', 14);
    if (!f.bot) { Snd.play('evolve'); S.shake = 6; }
  }
  if (f.evo === 14) f.en = Math.min(f.en, 1e6);
}

function strike(f, E) {
  const hx = f.x + Math.cos(f.ang) * (E.r * .4 + E.reach * .55), hy = f.y + Math.sin(f.ang) * (E.r * .4 + E.reach * .55), hr = E.r * .6 + E.reach * .5;
  for (const o of S.fx) {
    if (o === f || !o.alive || o.inv > 0) continue;
    if (Math.hypot(o.x - hx, o.y - hy) < hr + R(o) * .75) kill(f, o);
  }
}

function shock(f) {
  f.scd = 9; const rad = 140 + (f.evo - 7) * 14;
  S.rings.push({ x: f.x, y: f.y, rad, l: .5, max: .5 }); S.shake = 14; Snd.play('skill');
  for (const o of S.fx) {
    if (o === f || !o.alive || o.inv > 0) continue;
    const dx = o.x - f.x, dy = o.y - f.y, d = Math.hypot(dx, dy) || 1;
    if (d < rad + R(o)) { o.kx += dx / d * 700; o.ky += dy / d * 700; if (o.evo <= f.evo - 3) kill(f, o); }
  }
}

function boom(x, y, r, col, n) {
  for (let i = 0; i < n; i++) { const a = rnd(0, TAU), s = rnd(60, 260); S.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, l: rnd(.3, .7), c: col || OC[i % 5], s: rnd(3, 7) }); }
}

function kill(a, v) {
  if (!v.alive || v.inv > 0) return;
  v.alive = false;
  const n = Math.min(26, 8 + v.evo * 2), val = Math.max(4, tot(v) * .55 / n);
  for (let i = 0; i < n; i++) { const an = rnd(0, TAU), d = rnd(0, R(v) * 2.5); S.orbs.push(orb(v.x + Math.cos(an) * d, v.y + Math.sin(an) * d, val * rnd(.7, 1.3))); }
  boom(v.x, v.y, R(v), null, 22);
  const involved = v === S.p || a === S.p;
  if (involved) { S.hit = .09; S.shake = 14; Snd.play('hit'); }
  let msg = (a ? a.name : '?') + ' 🔥 ' + v.name;
  if (a) {
    a.kills++; const up = v.evo - a.evo;
    gain(a, 6 + (up >= 3 ? up * 8 : 0));
    if (up >= 3) msg += ' (upset!)';
  }
  addFeed(msg, involved);
  if (v === S.p) { S.over = 1.3; S.killer = a ? a.name : ''; S.rk = rank().length + 1; Snd.play('die'); }
  else S.resp.push({ t: 3, v });
}
function addFeed(t, hot) {
  const d = document.createElement('div'); d.textContent = t; if (hot) d.style.background = '#e0a82e';
  $('feed').appendChild(d); while ($('feed').children.length > 4) $('feed').firstChild.remove();
  setTimeout(() => d.remove(), 4500);
}
const rank = () => S.fx.filter(f => f.alive).sort((a, b) => tot(b) - tot(a));

function ai(f, dt) {
  f.at -= dt;
  if (f.at <= 0) {
    f.at = rnd(.2, .45);
    let thr = null, td = 260, prey = null, pd = 330, ob = null, od = 520;
    for (const o of S.fx) {
      if (o === f || !o.alive) continue;
      const d = Math.hypot(o.x - f.x, o.y - f.y);
      if (o.evo > f.evo + 1 && d < td) { td = d; thr = o; }
      else if (o.evo <= f.evo + 2 && o.inv <= 0 && d < pd) { pd = d; prey = o; }
    }
    for (const b of S.orbs) { const d = Math.hypot(b.x - f.x, b.y - f.y); if (d < od) { od = d; ob = b; } }
    let tx, ty;
    if (thr) {
      tx = f.x - (thr.x - f.x); ty = f.y - (thr.y - f.y);
      if (f.evo < 4 && td < EVOS[f.evo].reach + R(thr) + 40 && Math.random() < .4) { f.wd = true; tx = thr.x; ty = thr.y; } // sergap
    } else if (prey) {
      tx = prey.x + prey.vx * .3; ty = prey.y + prey.vy * .3;
      if (pd < EVOS[f.evo].reach + R(f) + R(prey) + 30 && Math.random() < .75) f.wd = true;
    } else if (ob) { tx = ob.x; ty = ob.y; }
    else { f.wa += rnd(-.8, .8); tx = f.x + Math.cos(f.wa) * 200; ty = f.y + Math.sin(f.wa) * 200; }
    if (tx < 150) tx = f.x + 200; if (tx > W - 150) tx = f.x - 200; if (ty < 150) ty = f.y + 200; if (ty > H - 150) ty = f.y - 200;
    const a = Math.atan2(ty - f.y, tx - f.x); f.mx = Math.cos(a); f.my = Math.sin(a);
    if (f.evo >= 7 && f.scd <= 0) for (const o of S.fx) if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 130) { f.ws = true; break; }
  }
}

function draw() {
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const p = S.p, z = (vh / 640) * (1 - p.evo * .016), c = S.cam;
  c.x += (p.x - c.x) * .12; c.y += (p.y - c.y) * .12;
  g.fillStyle = '#5b3d27'; g.fillRect(0, 0, vw, vh);
  g.save();
  g.translate(vw / 2 + rnd(-1, 1) * S.shake, vh / 2 + rnd(-1, 1) * S.shake); g.scale(z, z); g.translate(-c.x, -c.y);
  const x0 = c.x - vw / 2 / z, x1 = c.x + vw / 2 / z, y0 = c.y - vh / 2 / z, y1 = c.y + vh / 2 / z;
  // papan talenan kayu
  for (let r = Math.max(0, Math.floor(y0 / 125)); r * 125 < Math.min(H, y1); r++) {
    g.fillStyle = r % 2 ? '#bf9159' : '#c99f68'; g.fillRect(0, r * 125, W, 125);
    g.fillStyle = 'rgba(90,50,20,.35)'; g.fillRect(0, r * 125, W, 3);
    for (let x = (r * 173) % 400; x < W; x += 400) if (x > x0 - 5 && x < x1 + 5) g.fillRect(x, r * 125, 3, 125);
  }
  g.strokeStyle = '#b5472a'; g.lineWidth = 16; g.strokeRect(-8, -8, W + 16, H + 16);
  for (const o of S.orbs) {
    if (o.x < x0 - 20 || o.x > x1 + 20 || o.y < y0 - 20 || o.y > y1 + 20) continue;
    g.fillStyle = o.c; g.strokeStyle = '#4a2c14'; g.lineWidth = 1.5; g.beginPath(); g.arc(o.x, o.y, o.r, 0, TAU); g.fill(); g.stroke();
  }
  const list = S.fx.filter(f => f.alive).sort((a, b) => a.evo - b.evo);
  for (const f of list) {
    const r = R(f), E = EVOS[f.evo];
    if (f.x < x0 - 100 || f.x > x1 + 100 || f.y < y0 - 100 || f.y > y1 + 100) continue;
    g.save(); g.translate(f.x, f.y);
    g.fillStyle = 'rgba(60,30,10,.3)'; g.beginPath(); g.ellipse(0, r * .8, r * .9, r * .35, 0, 0, TAU); g.fill();
    if (f.dashT > 0) {
      const ca = Math.cos(f.ang), sa = Math.sin(f.ang);
      g.strokeStyle = 'rgba(255,240,200,.75)'; g.lineWidth = r * .8; g.lineCap = 'round';
      g.beginPath(); g.moveTo(-ca * r * 2, -sa * r * 2); g.lineTo(0, 0); g.stroke();
      for (let k = 0; k < 6; k++) {
        const d = r * (.8 + k * .42), w = Math.max(2, r * (.3 - k * .045)), off = Math.sin(S.t * 45 + k * 1.7) * r * .12;
        g.fillStyle = k < 2 ? '#f2c230' : k < 4 ? '#e8742a' : '#c8361e';
        g.globalAlpha = .8 - k * .1;
        g.beginPath(); g.arc(-ca * d - sa * off, -sa * d + ca * off, w, 0, TAU); g.fill();
      }
      g.globalAlpha = 1;
    }
    g.save(); g.rotate(Math.sin(f.wob) * .12);
    if (f.dashT > 0) { g.rotate(f.ang); g.scale(1.25, .9); g.rotate(-f.ang); } // badan agak lonjong saat dash
    g.font = r * 2.1 + 'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#000'; g.globalAlpha = 1; g.fillText(E.emo, 0, 0); g.restore();
    g.font = '700 15px "Barlow Condensed",sans-serif'; g.lineWidth = 3; g.strokeStyle = '#f6ead0'; g.fillStyle = '#2b1a0e'; g.lineJoin = 'round';
    const lab = f.name + ' · ' + (f.evo + 1); g.strokeText(lab, 0, -r - 10); g.fillText(lab, 0, -r - 10);
    g.restore();
  }
  for (const q of S.parts) { g.globalAlpha = Math.min(1, q.l * 3); g.fillStyle = q.c; g.fillRect(q.x, q.y, q.s, q.s); }
  g.globalAlpha = 1;
  for (const q of S.rings) {
    const k = 1 - q.l / q.max; g.strokeStyle = 'rgba(181,71,42,' + (1 - k) + ')'; g.lineWidth = 10 * (1 - k) + 2;
    g.beginPath(); g.arc(q.x, q.y, q.rad * k, 0, TAU); g.stroke();
  }
  g.restore();
  mg.clearRect(0, 0, 120, 76);
  const sx = 120 / W, sy = 76 / H;
  for (const f of S.fx) { if (!f.alive) continue; mg.fillStyle = f === p ? '#f6ead0' : '#7a2a14'; const s = f === p ? 5 : 2.5; mg.fillRect(f.x * sx - s / 2, f.y * sy - s / 2, s, s); if (f === p) { mg.strokeStyle = '#2b1a0e'; mg.strokeRect(f.x * sx - s / 2, f.y * sy - s / 2, s, s); } }
}

function hud(dt) {
  const p = S.p, E = EVOS[p.evo];
  $('kills').textContent = 'Kill ' + p.kills;
  $('fname').textContent = E.emo + ' ' + E.name;
  $('evo').textContent = 'Evo ' + (p.evo + 1) + '/15';
  $('barfill').style.width = (p.evo >= 14 ? 100 : Math.min(100, p.en / E.need * 100)) + '%';
  $('perk').textContent = E.perk + (p.evo >= 7 ? (p.scd > 0 ? ' · ' + Math.ceil(p.scd) + 'd' : ' · siap') : '');
  $('bSkill').classList.toggle('off', p.evo < 7 || p.scd > 0);
  lbT -= dt;
  if (lbT <= 0) {
    lbT = .4; const rk = rank(), top = rk.slice(0, 5); let h = '';
    top.forEach(f => h += '<li' + (f === p ? ' class="me"' : '') + '>' + esc(f.name) + ' ' + (f.evo + 1) + '</li>');
    const pi = rk.indexOf(p);
    if (pi >= 5) h += '<li class="me" value="' + (pi + 1) + '">' + esc(p.name) + ' ' + (p.evo + 1) + '</li>';
    $('lb').innerHTML = h;
  }
}

function endGame() {
  const p = S.p;
  $('ovTitle').textContent = 'Gosong!';
  $('ovInfo').innerHTML = (S.killer ? 'Disikat ' + esc(S.killer) + '. ' : '') + 'Tahap terakhir: ' + EVOS[p.evo].emo + ' ' + EVOS[p.evo].name + ' (Evo ' + (p.evo + 1) + '/15). Kill: ' + p.kills + '. Peringkat akhir: #' + S.rk + '.';
  show('over');
}

// ---- input ----
addEventListener('keydown', e => { const k = e.key.toLowerCase(); keys[k] = true; if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault(); });
addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
const st = $('stick'), kn = $('knob'); let sid = null;
function jm(e) {
  const r = st.getBoundingClientRect(), RR = r.width / 2; let dx = e.clientX - (r.left + RR), dy = e.clientY - (r.top + RR);
  const d = Math.hypot(dx, dy), k = Math.min(1, d / RR); if (d > 0) { dx /= d; dy /= d; }
  joy.x = dx * k; joy.y = dy * k; kn.style.transform = 'translate(' + dx * k * RR * .6 + 'px,' + dy * k * RR * .6 + 'px)';
}
st.addEventListener('pointerdown', e => { sid = e.pointerId; st.setPointerCapture(e.pointerId); jm(e); });
st.addEventListener('pointermove', e => { if (e.pointerId === sid) jm(e); });
const rel = e => { if (e.pointerId === sid) { sid = null; joy.x = joy.y = 0; kn.style.transform = ''; } };
st.addEventListener('pointerup', rel); st.addEventListener('pointercancel', rel);
function hold(id, key) {
  const b = $(id);
  b.addEventListener('pointerdown', e => { btn[key] = true; b.setPointerCapture(e.pointerId); e.preventDefault(); });
  ['pointerup', 'pointercancel'].forEach(t => b.addEventListener(t, () => { btn[key] = false; }));
}
hold('bDash', 'dash'); hold('bSkill', 'skill');

$('mute').onclick = () => { $('mute').textContent = Snd.toggle() ? '🔇' : '🔊'; };
$('fs').onclick = () => {
  const d = document.documentElement;
  if (document.fullscreenElement) document.exitFullscreen();
  else (d.requestFullscreen ? d.requestFullscreen() : Promise.reject()).then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => {})).catch(() => {});
};
$('evolist').innerHTML = EVOS.map(e => '<li>' + e.emo + ' ' + e.name + '</li>').join('');
try { $('name').value = localStorage.getItem('ff_name') || ''; } catch (e) {}
const go = () => { Snd.init(); const n = $('name').value.trim(); try { localStorage.setItem('ff_name', n); } catch (e) {} start(n); };
$('play').onclick = go; $('again').onclick = go;
$('name').addEventListener('keydown', e => { if (e.key === 'Enter') go(); e.stopPropagation(); });
})();
        
