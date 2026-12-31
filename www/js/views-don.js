/* Física Don Viva — telas novas: Truques, Parque da Física (caixa de areia) e Conta da Casa.
   app.js soma ao menu tudo que estiver em FV.viewPacks. */
'use strict';
FV.viewPacks = FV.viewPacks || [];

/* ================= MOTOR DO PARQUE (sem tela, para poder ser testado) =================
   Metros, quilos e segundos; y cresce para baixo. Bolas com colisão, atrito leve, arrasto e empuxo do meio. */
const PARK_MATS = {
  borracha: { nome: 'Borracha', icon: '🔴', dens: 150, e: 0.82, r: 0.24, cor: '#ef4444' },
  aco: { nome: 'Aço', icon: '⚙️', dens: 7800, e: 0.55, r: 0.2, cor: '#94a3b8' },
  madeira: { nome: 'Madeira', icon: '🟤', dens: 600, e: 0.45, r: 0.24, cor: '#b45309' },
  isopor: { nome: 'Isopor', icon: '⚪', dens: 20, e: 0.5, r: 0.28, cor: '#e2e8f0' },
  balao: { nome: 'Balão de hélio', icon: '🎈', dens: 0.35, e: 0.6, r: 0.3, cor: '#ec4899' }
};
const PARK_PLACES = {
  terra: { nome: '🌎 Terra', g: 9.81, rho: 1.2, fundo: ['#0c2340', '#1d5c8f'], chao: '#4d7c0f' },
  lua: { nome: '🌙 Lua', g: 1.62, rho: 0, fundo: ['#05070d', '#1a1d26'], chao: '#71717a' },
  marte: { nome: '🔴 Marte', g: 3.71, rho: 0.02, fundo: ['#3b1a12', '#a3522f'], chao: '#7c2d12' },
  jupiter: { nome: '🟠 Júpiter', g: 24.8, rho: 0.16, fundo: ['#4a2c17', '#c08a55'], chao: '#92400e' },
  espaco: { nome: '🛰️ Espaço', g: 0, rho: 0, fundo: ['#020308', '#0b1024'], chao: '#334155' },
  piscina: { nome: '🏊 Debaixo d’água', g: 9.81, rho: 1000, fundo: ['#0e7490', '#083344'], chao: '#d6b77a' }
};
class ParkWorld {
  constructor(W, H) { this.W = W; this.H = H; this.bodies = []; this.segs = []; this.g = 9.81; this.rho = 1.2; this.dir = [0, 1]; this.hold = null; }
  add(kind, x, y, vx = 0, vy = 0) {
    const k = PARK_MATS[kind], V = 4 / 3 * Math.PI * k.r ** 3, b = { kind, x, y, vx, vy, r: k.r, V, m: k.dens * V, e: k.e, a: 0 };
    this.bodies.push(b); if (this.bodies.length > 60) this.bodies.shift(); return b;
  }
  /** Choque com um plano de normal (nx, ny): devolve a velocidade normal e gasta um pouco da tangencial. */
  bounce(b, nx, ny, e) {
    const vn = b.vx * nx + b.vy * ny; if (vn >= 0) return;
    const j = -vn * (1 + (vn > -0.35 ? 0 : e)), tx = -ny, ty = nx, vt = b.vx * tx + b.vy * ty, dt = clamp(vt * 0.15, -0.02 * j, 0.02 * j);
    b.vx += nx * j - tx * dt; b.vy += ny * j - ty * dt; b.spin = vt / b.r;
  }
  step(dt) {
    const { g, rho, dir, W, H } = this;
    for (const b of this.bodies) {
      const inert = b.m + 0.5 * rho * b.V;
      if (b === this.hold) { const h = this.holdAt, k = Math.min(1, 28 / Math.max(1e-6, Math.hypot(h[0] - b.x, h[1] - b.y) / 0.05)); b.vx = (h[0] - b.x) / 0.05 * k; b.vy = (h[1] - b.y) / 0.05 * k; }
      else {
        const a = (b.m - rho * b.V) * g / inert; b.vx += dir[0] * a * dt; b.vy += dir[1] * a * dt;
        const v = Math.hypot(b.vx, b.vy), k = 1 / (1 + 0.5 * rho * 0.47 * Math.PI * b.r * b.r * v / inert * dt); b.vx *= k; b.vy *= k;
      }
      b.x += b.vx * dt; b.y += b.vy * dt; b.a += (b.spin || 0) * dt; if (b.spin) b.spin *= 1 - 0.3 * dt;
    }
    for (let it = 0; it < 3; it++) {
      for (let i = 0; i < this.bodies.length; i++) for (let j = i + 1; j < this.bodies.length; j++) {
        const p = this.bodies[i], q = this.bodies[j], dx = q.x - p.x, dy = q.y - p.y, R = p.r + q.r, d2 = dx * dx + dy * dy; if (d2 >= R * R) continue;
        const d = Math.sqrt(d2) || 1e-6, nx = d2 ? dx / d : 0, ny = d2 ? dy / d : 1, im = 1 / p.m, jm = 1 / q.m, s = im + jm, c = (R - d) / s * 0.8; p.x -= nx * c * im; p.y -= ny * c * im; q.x += nx * c * jm; q.y += ny * c * jm;
        const vn = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny; if (vn >= 0) continue; const J = -(1 + (vn > -0.35 ? 0 : Math.min(p.e, q.e))) * vn / s; p.vx -= J * im * nx; p.vy -= J * im * ny; q.vx += J * jm * nx; q.vy += J * jm * ny;
      }
      for (const b of this.bodies) {
        for (const [x1, y1, x2, y2] of this.segs) {
          const ex = x2 - x1, ey = y2 - y1, L = ex * ex + ey * ey || 1e-9, t = clamp(((b.x - x1) * ex + (b.y - y1) * ey) / L, 0, 1), dx = b.x - x1 - ex * t, dy = b.y - y1 - ey * t, d = Math.hypot(dx, dy); if (d >= b.r) continue;
          const nx = d > 1e-9 ? dx / d : 0, ny = d > 1e-9 ? dy / d : -1; b.x += nx * (b.r - d); b.y += ny * (b.r - d); this.bounce(b, nx, ny, b.e * 0.7);
        }
        if (b.x < b.r) { b.x = b.r; this.bounce(b, 1, 0, b.e); } if (b.x > W - b.r) { b.x = W - b.r; this.bounce(b, -1, 0, b.e); }
        if (b.y < b.r) { b.y = b.r; this.bounce(b, 0, 1, b.e); } if (b.y > H - b.r) { b.y = H - b.r; this.bounce(b, 0, -1, b.e); }
      }
    }
  }
  energy() { let k = 0, p = 0; for (const b of this.bodies) { k += b.m * (b.vx ** 2 + b.vy ** 2) / 2; p += (b.m - this.rho * b.V) * this.g * (this.H - b.r - b.y); } return { k, p }; }
}
FV.ParkWorld = ParkWorld;

/* Aparelhos da casa: [ícone, nome, potência média (W), horas por dia, quantidade, dica] */
const APARELHOS = [
  ['🚿', 'Chuveiro elétrico', 5500, 0.5, 1, 'Encurtar cada banho em 3 minutos ou usar a posição “verão” é o que mais reduz a conta.'],
  ['❄️', 'Ar-condicionado (inverter)', 600, 6, 0, 'Use entre 23 e 25 °C, limpe o filtro todo mês e feche as portas.'],
  ['🧊', 'Geladeira', 40, 24, 1, 'Teste a borracha com uma folha de papel, deixe espaço atrás e não guarde comida quente.'],
  ['💡', 'Lâmpadas LED', 9, 5, 8, 'LED já é econômica: basta apagar ao sair.'],
  ['📺', 'TV', 100, 5, 1, 'Diminua o brilho e desligue quando ninguém estiver vendo.'],
  ['💻', 'Computador ou notebook', 80, 4, 1, 'Use a suspensão automática depois de 10 minutos.'],
  ['🌀', 'Ventilador', 60, 8, 1, 'Ventilador refresca pessoas, não quartos. Vazio? Desligue.'],
  ['🧺', 'Máquina de lavar', 400, 0.5, 1, 'Junte roupa e lave com a máquina cheia, em água fria.'],
  ['👔', 'Ferro de passar', 1200, 0.15, 1, 'Passe tudo de uma vez: esquentar o ferro é o que gasta.'],
  ['🍟', 'Airfryer', 1400, 0.4, 1, 'Para pouca comida ela gasta menos que o forno elétrico.'],
  ['📻', 'Micro-ondas', 1400, 0.2, 1, 'Cubra o prato: aquece mais rápido.'],
  ['📶', 'Roteador e aparelhos em espera', 20, 24, 1, 'Uma régua com interruptor corta o consumo em espera.'],
  ['📱', 'Carregadores de celular', 10, 2, 3, 'Gasta tão pouco que não vale a preocupação.']
];
/** kWh por mês de uma linha [ícone, nome, W, h/dia, quantidade]. */
const kwhMes = r => r[2] * r[3] * r[4] * 30 / 1000;

FV.viewPacks.push(function (ui) {
  const { $, $$, esc, pick, addXP, flag, save, toast, S, link, onLeave, confetti } = ui;
  const modLink = id => id && FV.byId[id] ? `<a class="btn sm" href="${link(id)}">${FV.byId[id].icon} Ver na simulação →</a>` : '';
  const rad = v => { const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) && n >= 0 ? n : 0; };

  /* ================= TRUQUES ================= */
  const DIF = { 1: '★ fácil', 2: '★★ médio', 3: '★★★ difícil' };
  function viewTricks(main, arg) {
    const done = ui.store.tricks || (ui.store.tricks = {}); S.trDif = S.trDif || 'all';
    main.innerHTML = `<section class="band"><h1 class="page-t">🎩 Truques de física</h1>
      <p class="lead">${TRICKS.length} mágicas de mesa que funcionam de verdade, porque a mágica é a física. Ensaie, apresente e só depois conte o segredo. As marcadas com 👨‍👩‍👧 precisam de um adulto junto.</p>
      <div class="filters"><div class="chips" id="trF">${[['all', 'Todos'], ['1', '★ Fáceis'], ['2', '★★ Médios'], ['3', '★★★ Difíceis']].map(([k, l]) => `<button class="chip${S.trDif === k ? ' on' : ''}" data-k="${k}">${l}</button>`).join('')}</div><div><button class="btn" id="trR">🎲 Sortear um truque</button></div></div>
      <p class="hint">Você já apresentou <b id="trN">${Object.keys(done).length}</b> de ${TRICKS.length}.</p>
      <div class="exps" id="trL"></div></section>`;
    const draw = () => {
      $('#trL').innerHTML = TRICKS.filter(x => S.trDif === 'all' || String(x.dif) === S.trDif).map(x => `<details class="exp trick${done[x.id] ? ' done' : ''}" id="${x.id}"><summary><span class="cur-ic">${x.icon}</span><span><b>${esc(x.title)}</b><small>${DIF[x.dif]} · ⏱ ${x.min} min${x.adult ? ' · 👨‍👩‍👧 com um adulto' : ''}<span class="exp-ok"> · ✓ apresentado</span></small></span></summary>
        <div class="exp-b"><h3>Você vai precisar de</h3><ul>${x.mat.map(i => `<li>${esc(i)}</li>`).join('')}</ul><h3>Como apresentar</h3><ol>${x.steps.map(i => `<li>${esc(i)}</li>`).join('')}</ol>
        <p class="fala"><b>Diga à plateia:</b> ${esc(x.fala)}</p>
        <button class="btn ghost segredo-b" data-seg="${x.id}" aria-expanded="false">🤫 Revelar o segredo</button>
        <div class="segredo" hidden><p><b>O segredo:</b> ${esc(x.segredo)}</p><p><b>A física:</b> ${esc(x.why)}</p></div>
        <div class="cur-act"><button class="btn sm" data-done="${x.id}">${done[x.id] ? '✓ Apresentado' : 'Já apresentei! (+10 XP)'}</button>${modLink(x.mod)}</div></div></details>`).join('');
    };
    const open = id => { const el = $('#' + id); if (!el) return; el.open = true; setTimeout(() => el.scrollIntoView({ block: 'start', behavior: 'smooth' }), 40); };
    $('#trF').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; S.trDif = b.dataset.k; $$('#trF .chip').forEach(x => x.classList.toggle('on', x === b)); draw(); };
    $('#trR').onclick = () => { S.trDif = 'all'; $$('#trF .chip').forEach(x => x.classList.toggle('on', x.dataset.k === 'all')); draw(); const un = TRICKS.filter(x => !done[x.id]); open(pick(un.length ? un : TRICKS).id); };
    $('#trL').onclick = e => {
      const s = e.target.closest('[data-seg]'); if (s) { const box = s.nextElementSibling; box.hidden = !box.hidden; s.setAttribute('aria-expanded', String(!box.hidden)); s.textContent = box.hidden ? '🤫 Revelar o segredo' : '🙈 Esconder o segredo'; return; }
      const b = e.target.closest('[data-done]'); if (!b || done[b.dataset.done]) return;
      done[b.dataset.done] = Date.now(); b.textContent = '✓ Apresentado'; $('#' + b.dataset.done).classList.add('done'); $('#trN').textContent = Object.keys(done).length; const r = b.getBoundingClientRect(); confetti(r.left + 40, r.top); addXP(10);
    };
    draw(); if (arg) open(arg);
  }

  /* ================= PARQUE DA FÍSICA ================= */
  function viewPark(main) {
    const P = S.park || (S.park = { mat: 'borracha', lugar: 'terra', modo: 'bola' });
    main.innerHTML = `<section class="band park"><h1 class="page-t">🎪 Parque da Física</h1><p class="lead">Toque para soltar bolas, arraste para arremessar e desenhe rampas com o dedo. Depois mude de planeta e veja o que acontece!</p>
      <div class="chips" id="pkL">${Object.entries(PARK_PLACES).map(([k, p]) => `<button class="chip${k === P.lugar ? ' on' : ''}" data-k="${k}">${p.nome}</button>`).join('')}</div>
      <div class="pk-scr"><canvas id="pkC" aria-label="Área de brincar: toque para criar bolas"></canvas></div>
      <div class="pk-bar"><div class="chips" id="pkM">${Object.entries(PARK_MATS).map(([k, m]) => `<button class="chip${P.modo === 'bola' && k === P.mat ? ' on' : ''}" data-m="${k}">${m.icon} ${m.nome}</button>`).join('')}<button class="chip${P.modo === 'rampa' ? ' on' : ''}" data-m="rampa">✏️ Desenhar rampa</button></div>
      <div class="chips"><button class="chip" id="pkP">❚❚ Pausar</button><button class="chip" id="pkS">🐢 Câmera lenta</button><button class="chip" id="pkQ">⚖️ Queda dupla</button><button class="chip" id="pkB">🎳 Rampa e boliche</button><button class="chip" id="pkR">🌧️ Chuva de bolas</button><button class="chip" id="pkT">📱 Inclinar o celular</button><button class="chip" id="pkX">🧽 Limpar</button></div></div>
      <div class="results"><div class="res"><div class="rl">Objetos</div><div class="rv" id="pkN">0</div><div class="rs">Máximo de 60</div></div><div class="res"><div class="rl">Energia de movimento</div><div class="rv" id="pkK">0 J</div><div class="rs">Cinética: ½·m·v²</div></div><div class="res"><div class="rl">Mais rápido agora</div><div class="rv" id="pkV">0 km/h</div><div class="rs" id="pkG"></div></div></div>
      <p class="sen-tip"><b>Desafios:</b> 1) Solte aço e isopor juntos na Terra e depois na Lua. 2) Solte um balão de hélio na Lua: ele sobe? 3) Debaixo d’água, quais bolas boiam? 4) No Espaço, arremesse uma bola: quem a faz parar?</p></section>`;
    const can = $('#pkC'), box = can.parentElement; let ctx, w, h, sc, W, dead = false, last = performance.now(), slow = false, play = true, stroke = null, acc = 0, tilt = null, frame = 0;
    const fit = () => { const r = box.getBoundingClientRect(), k = window.devicePixelRatio || 1; if (!r.width) return; w = r.width; h = r.height; can.width = w * k; can.height = h * k; ctx = can.getContext('2d'); ctx.setTransform(k, 0, 0, k, 0, 0); const m = w > 700 ? 10 : 6; sc = w / m; if (!W) W = S.parkWorld || (S.parkWorld = new ParkWorld(m, h / sc)); W.W = m; W.H = h / sc; };
    const place = () => { const p = PARK_PLACES[P.lugar]; W.g = p.g; W.rho = p.rho; if (!tilt) W.dir = [0, 1]; $('#pkG').textContent = `Gravidade ${fmtNum(p.g, 2)} m/s² · ${p.rho ? `meio com ${fmtNum(p.rho, 2)} kg/m³` : 'sem ar'}`; };
    fit(); place(); const ro = new ResizeObserver(fit); ro.observe(box);
    const at = e => { const r = can.getBoundingClientRect(); return [(e.clientX - r.left) / sc, (e.clientY - r.top) / sc]; };
    const count = () => { if (W.bodies.length >= 15) flag('parque'); };
    can.onpointerdown = e => {
      e.preventDefault(); try { can.setPointerCapture(e.pointerId); } catch (x) { /* ponteiro sintético */ } const [x, y] = at(e);
      if (P.modo === 'rampa') { stroke = [x, y]; return; }
      const b = W.bodies.slice().reverse().find(b => Math.hypot(b.x - x, b.y - y) < b.r + 0.08) || W.add(P.mat, x, y); W.hold = b; W.holdAt = [x, y]; count();
    };
    can.onpointermove = e => { const [x, y] = at(e); if (stroke) { if (Math.hypot(x - stroke[0], y - stroke[1]) > 0.15) { W.segs.push([stroke[0], stroke[1], x, y]); if (W.segs.length > 400) W.segs.shift(); stroke = [x, y]; } } else if (W.hold) W.holdAt = [x, y]; };
    can.onpointerup = can.onpointercancel = () => { stroke = null; W.hold = null; };
    $('#pkL').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; P.lugar = b.dataset.k; $$('#pkL .chip').forEach(x => x.classList.toggle('on', x === b)); place(); };
    $('#pkM').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; if (b.dataset.m === 'rampa') P.modo = 'rampa'; else { P.modo = 'bola'; P.mat = b.dataset.m; } $$('#pkM .chip').forEach(x => x.classList.toggle('on', x === b)); };
    $('#pkP').onclick = () => { play = !play; $('#pkP').textContent = play ? '❚❚ Pausar' : '▶ Continuar'; };
    $('#pkS').onclick = () => { slow = !slow; $('#pkS').classList.toggle('on', slow); };
    $('#pkX').onclick = () => { W.bodies = []; W.segs = []; };
    $('#pkQ').onclick = () => { W.bodies = []; W.segs = []; W.add('aco', W.W * 0.35, 0.4); W.add('isopor', W.W * 0.5, 0.4); W.add('balao', W.W * 0.65, 0.4); toast('Aço, isopor e balão: quem chega primeiro?'); };
    $('#pkB').onclick = () => { W.bodies = []; W.segs = [[0.1, W.H * 0.35, W.W * 0.4, W.H * 0.72], [W.W * 0.4, W.H * 0.72, W.W * 0.52, W.H * 0.76]]; for (let i = 0; i < 4; i++) for (let j = 0; j <= i; j++) W.add('madeira', W.W * 0.78 + (j - i / 2) * 0.5, W.H - 0.25 - (3 - i) * 0.43); W.add('aco', 0.5, W.H * 0.35 - 0.1); count(); };
    $('#pkR').onclick = () => { const ks = Object.keys(PARK_MATS); for (let i = 0; i < 15; i++) W.add(pick(ks), 0.4 + Math.random() * (W.W - 0.8), 0.3 + Math.random() * W.H * 0.4, (Math.random() - 0.5) * 2, 0); count(); };
    let off = null; const ios = window.DeviceMotionEvent && DeviceMotionEvent.requestPermission ? -1 : 1;
    $('#pkT').onclick = () => {
      if (off) { off(); off = null; tilt = null; W.dir = [0, 1]; $('#pkT').classList.remove('on'); return; }
      let got = false; const f = e => { const a = e.accelerationIncludingGravity; if (!a || a.x === null) return; got = true; tilt = true; const n = 9.81; W.dir = [clamp(-a.x * ios / n, -1, 1), clamp(a.y * ios / n, -1, 1)]; };
      const on = () => { window.addEventListener('devicemotion', f); off = () => window.removeEventListener('devicemotion', f); $('#pkT').classList.add('on'); setTimeout(() => { if (!got && off) { off(); off = null; const b = $('#pkT'); if (b) { b.classList.remove('on'); toast('Este aparelho não tem sensor de inclinação'); } } }, 1500); };
      if (ios === -1) DeviceMotionEvent.requestPermission().then(r => r === 'granted' ? on() : toast('Permissão negada'), () => toast('Sensor indisponível')); else on();
    };
    const loop = now => {
      if (dead) return; requestAnimationFrame(loop); const dt = Math.min(0.05, (now - last) / 1000); last = now; if (document.hidden || !ctx) return;
      if (play) { acc += dt * (slow ? 0.25 : 1); let n = 0; while (acc > 1 / 240 && n++ < 14) { W.step(1 / 240); acc -= 1 / 240; } if (n >= 14) acc = 0; }
      const p = PARK_PLACES[P.lugar], g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, p.fundo[0]); g.addColorStop(1, p.fundo[1]); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); if (p.rho < 0.1) STAR_BG(ctx, w, h * 0.7);
      if (p.rho > 100) for (let i = 0; i < 14; i++) { const q = (now / 4000 + i * 0.137) % 1; ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.arc(((i * 0.618) % 1) * w, h - q * h, 2 + i % 4, 0, 7); ctx.fill(); }
      if (p.g) { ctx.fillStyle = p.chao; ctx.fillRect(0, h - 6, w, 6); }
      ctx.lineCap = 'round'; ctx.strokeStyle = '#fde047'; ctx.lineWidth = 6; ctx.beginPath(); W.segs.forEach(s => { ctx.moveTo(s[0] * sc, s[1] * sc); ctx.lineTo(s[2] * sc, s[3] * sc); }); ctx.stroke(); ctx.lineCap = 'butt';
      for (const b of W.bodies) {
        const x = b.x * sc, y = b.y * sc, r = b.r * sc, c = PARK_MATS[b.kind].cor, gr = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r); gr.addColorStop(0, '#fff'); gr.addColorStop(0.3, c); gr.addColorStop(1, '#0f172a'); ctx.fillStyle = gr; ctx.globalAlpha = b.kind === 'balao' ? 0.9 : 1;
        ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.globalAlpha = 1; if (b.kind === 'balao') { ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, y + r); ctx.quadraticCurveTo(x + 6, y + r * 1.5, x, y + r * 2); ctx.stroke(); } else { ctx.strokeStyle = 'rgba(15,23,42,.45)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - Math.cos(b.a) * r * 0.75, y - Math.sin(b.a) * r * 0.75); ctx.lineTo(x + Math.cos(b.a) * r * 0.75, y + Math.sin(b.a) * r * 0.75); ctx.stroke(); }
      }
      if (!W.bodies.length) label(ctx, P.modo === 'rampa' ? 'Desenhe uma rampa aqui' : 'Toque aqui para soltar uma bola', w / 2, h / 2, 'rgba(255,255,255,.8)', 17, 'center', 'bold');
      if (++frame % 10 === 0) { $('#pkN').textContent = W.bodies.length; $('#pkK').textContent = `${fmtNum(W.energy().k, 1)} J`; $('#pkV').textContent = `${fmtNum(Math.max(0, ...W.bodies.map(b => Math.hypot(b.vx, b.vy))) * 3.6, 0)} km/h`; }
    };
    requestAnimationFrame(loop);
    onLeave(() => { dead = true; ro.disconnect(); if (off) off(); W.hold = null; W.dir = [0, 1]; });
  }

  /* ================= CONTA DA CASA ================= */
  function viewHouse(main) {
    const padrao = () => ({ tar: 0.95, rows: APARELHOS.map(a => a.slice(0, 5)) });
    let C = ui.store.casa; if (!C || !Array.isArray(C.rows)) C = ui.store.casa = padrao();
    main.innerHTML = `<section class="band"><h1 class="page-t">🏠 Conta da casa</h1><p class="lead">Ajuste os aparelhos da sua casa e descubra quem é o vilão da conta de luz, quanto ele custa por mês e como economizar.</p>
      <div class="c-row"><label class="cl" for="hsT">Tarifa (está na sua conta, com impostos)</label><span class="nw"><input class="num" id="hsT" type="number" inputmode="decimal" min="0" step="any" value="${C.tar}"><span class="u">R$/kWh</span></span></div>
      <div class="results" id="hsR"></div><div class="hs" id="hsL"></div>
      <div class="cur-act"><button class="btn ghost" id="hsA">➕ Outro aparelho</button><button class="btn ghost" id="hsC">⧉ Copiar resumo</button><button class="btn ghost" id="hsZ">↺ Voltar ao exemplo</button></div>
      <p class="hint">Conta aproximada, sem taxa mínima, iluminação pública e bandeira tarifária. Geladeira e ar-condicionado aparecem com a potência média, porque o motor liga e desliga.</p></section>`;
    const calc = () => {
      const tot = C.rows.reduce((s, r) => s + kwhMes(r), 0), top = C.rows.map((r, i) => [i, kwhMes(r)]).sort((a, b) => b[1] - a[1]), [vi, vk] = top[0] || [0, 0], v = C.rows[vi], dica = v && (APARELHOS.find(a => a[1] === v[1]) || [])[5];
      $('#hsR').innerHTML = `<div class="res pri"><div class="rl">Sua conta por mês</div><div class="rv">${fmtBRL(tot * C.tar)}</div><div class="rs">${fmtNum(tot, 0)} kWh · ${fmtBRL(tot * C.tar * 12)} por ano</div></div>
        <div class="res"><div class="rl">O vilão da casa</div><div class="rv">${v && vk > 0 ? `${v[0]} ${esc(v[1])}` : '—'}</div><div class="rs">${vk > 0 ? `${fmtNum(vk / tot * 100, 0)}% da conta: ${fmtBRL(vk * C.tar)} por mês` : ''}</div></div>
        <div class="res"><div class="rl">Dica para ele</div><div class="rs hs-dica">${esc(vk > 0 ? dica || 'Reduza as horas de uso e compare o resultado aqui.' : 'Preencha os aparelhos abaixo.')}</div></div>`;
      const mx = Math.max(1e-9, vk); C.rows.forEach((r, i) => { const e = $(`[data-hs="${i}"]`); if (!e) return; const k = kwhMes(r); $('.hs-b i', e).style.width = `${k / mx * 100}%`; $('.hs-v', e).textContent = fmtBRL(k * C.tar); e.classList.toggle('zero', !k); });
      return { tot, top };
    };
    const draw = () => {
      $('#hsL').innerHTML = C.rows.map((r, i) => `<div class="hs-r" data-hs="${i}"><div class="hs-h"><b>${esc(r[0])} ${esc(r[1])}</b><span class="hs-v"></span></div><div class="hs-b"><i></i></div>
        <div class="hs-f"><label>Quantos<input class="num" type="number" inputmode="numeric" min="0" step="1" data-c="4" value="${r[4]}"></label><label>Potência (W)<input class="num" type="number" inputmode="decimal" min="0" step="any" data-c="2" value="${r[2]}"></label><label>Horas por dia<input class="num" type="number" inputmode="decimal" min="0" max="24" step="any" data-c="3" value="${r[3]}"></label></div></div>`).join('');
      calc();
    };
    $('#hsL').oninput = e => { const c = e.target.dataset.c; if (!c) return; const r = C.rows[+e.target.closest('[data-hs]').dataset.hs]; r[+c] = c === '3' ? Math.min(24, rad(e.target.value)) : rad(e.target.value); save(); calc(); flag('casa'); };
    $('#hsT').oninput = e => { C.tar = rad(e.target.value); save(); calc(); };
    $('#hsA').onclick = () => { C.rows.push(['🔌', `Outro aparelho ${C.rows.length - APARELHOS.length + 1}`, 100, 1, 1]); save(); draw(); $('#hsL').lastElementChild.scrollIntoView({ block: 'center' }); };
    $('#hsZ').onclick = () => { C = ui.store.casa = padrao(); $('#hsT').value = C.tar; save(); draw(); toast('Exemplo restaurado'); };
    $('#hsC').onclick = () => { const { tot, top } = calc(); ui.copyText(`Conta de luz da casa: ${fmtBRL(tot * C.tar)} por mês (${fmtNum(tot, 0)} kWh)\n\n${top.filter(x => x[1] > 0).map(([i, k]) => `• ${C.rows[i][1]}: ${fmtBRL(k * C.tar)} (${fmtNum(k / tot * 100, 0)}%)`).join('\n')}\n\n— ${MARCA.nome}`, 'Resumo copiado!'); };
    draw();
  }

  return { views: { truques: viewTricks, parque: viewPark, casa: viewHouse } };
});
