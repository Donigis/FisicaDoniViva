/* Física Don Viva — telas extras: curiosidades, experimentos, mitos, trilhas e sensores do celular.
   app.js chama FV.extraViews(ui) e recebe as telas; tudo que uma tela liga é desligado por ui.onLeave. */
'use strict';

/* ---------- Áudio e análise (funções puras quando possível, para poderem ser testadas) ---------- */
FV.audio = {
  ctx: null,
  get() { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; if (!this.ctx) this.ctx = new AC(); if (this.ctx.state === 'suspended') this.ctx.resume(); return this.ctx; },
  /** Toca um tom curto, com ataque e soltura suaves. */
  beep(f, dur = 1.6) {
    const c = this.get(); if (!c || !(f >= 20 && f <= 16000)) return false;
    const o = c.createOscillator(), g = c.createGain(), t = c.currentTime; o.type = 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.22, t + 0.03); g.gain.setValueAtTime(0.22, t + dur - 0.15); g.gain.linearRampToValueAtTime(0, t + dur);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.02); return true;
  }
};
/** Frequência fundamental (Hz) pelo método YIN; 0 se não houver um tom claro. */
FV.detectPitch = function (buf, sr, fmin = 60, fmax = 1500) {
  let e = 0; for (let i = 0; i < buf.length; i++) e += buf[i] * buf[i];
  if (Math.sqrt(e / buf.length) < 0.004) return 0;
  const W = buf.length >> 1, tMax = Math.min(W - 1, Math.ceil(sr / fmin)), tMin = Math.max(2, Math.floor(sr / fmax)), d = new Float32Array(tMax + 2);
  let sum = 0, best = 0;
  for (let tau = 1; tau <= tMax; tau++) {
    let s = 0; for (let i = 0; i < W; i++) { const x = buf[i] - buf[i + tau]; s += x * x; }
    sum += s; d[tau] = sum ? s * tau / sum : 1;
  }
  for (let tau = tMin; tau < tMax; tau++) if (d[tau] < 0.15) { while (tau + 1 < tMax && d[tau + 1] < d[tau]) tau++; best = tau; break; }
  if (!best) return 0;
  const a = d[best - 1], b = d[best], c = d[best + 1] || b, den = a - 2 * b + c, off = den ? (a - c) / (2 * den) : 0;
  return sr / (best + off);
};
/** Detecta saltos a partir do módulo da aceleração (m/s²): devolve o tempo de voo (s) ao aterrissar. */
FV.jumpDetector = function () {
  let t0 = null;
  return (a, t) => {
    if (t0 === null) { if (a < 3.5) t0 = t; return 0; }
    if (a > 8) { const dt = t - t0; t0 = null; return dt >= 0.15 && dt <= 1.1 ? dt : 0; }
    if (t - t0 > 1.5) t0 = null;
    return 0;
  };
};

/** Altura (m) e tempo de queda (s) a partir do tempo total até ouvir a batida: T = √(2h/g) + h/v_som. */
FV.dropHeight = function (T, vs = 343) { const k = Math.sqrt(2 / PHYS.g), s = (-k + Math.sqrt(k * k + 4 * T / vs)) * vs / 2; return [s * s, k * s]; };

FV.extraViews = function (ui) {
  const { $, $$, esc, pick, shuffle, addXP, save, flag, toast, copyText, norm, S, link, onLeave, confetti } = ui;
  const modLink = (id, txt = 'Ver na simulação') => id && FV.byId[id] ? `<a class="btn sm" href="${link(id)}">${FV.byId[id].icon} ${txt} →</a>` : '';

  /* ================= CURIOSIDADES ================= */
  function curioCard(c, open) {
    const [, nome, cor] = PLACES[c.place];
    return `<article class="cur${open ? ' open' : ''}${ui.store.curio[c.id] ? ' read' : ''}" data-c="${c.id}" style="--c:${cor}">
      <button class="cur-q" aria-expanded="${!!open}"><span class="cur-ic">${c.icon}</span><span><small>${nome} · ${esc(c.concept)}</small><b>${esc(c.q)}</b></span><i aria-hidden="true">＋</i></button>
      <div class="cur-a"><p>${c.a}</p><div class="cur-calc"><small>A conta</small>${esc(c.calc)}</div><div class="cur-act">${modLink(c.mod)}<button class="btn sm ghost" data-share="${c.id}">Copiar</button></div></div></article>`;
  }
  function wireCurios(box) {
    box.addEventListener('click', e => {
      const sh = e.target.closest('[data-share]');
      if (sh) { const c = CURIOS.find(x => x.id === sh.dataset.share); copyText(`${c.q}\n\n${c.a.replace(/<[^>]+>/g, '')}\n\nA conta: ${c.calc}\n\n— Física Don Viva`, 'Curiosidade copiada!'); return; }
      const q = e.target.closest('.cur-q'); if (!q) return;
      const el = q.parentElement, on = el.classList.toggle('open'); q.setAttribute('aria-expanded', String(on));
      if (on && !ui.store.curio[el.dataset.c]) { ui.store.curio[el.dataset.c] = 1; el.classList.add('read'); addXP(2); const n = $('#curN'); if (n) n.textContent = Object.keys(ui.store.curio).length; }
    });
  }
  function viewCurios(main, arg) {
    if (PLACES[arg]) { S.curPlace = arg; S.curQ = ''; }
    const focus = CURIOS.find(c => c.id === arg); if (focus) { S.curPlace = focus.place; S.curQ = ''; }
    S.curPlace = S.curPlace || 'all'; S.curQ = S.curQ || '';
    main.innerHTML = `<section class="band"><h1 class="page-t">❓ Por quê? A física do dia a dia</h1>
      <p class="lead">${CURIOS.length} perguntas que todo mundo já se fez, com resposta simples e <b>a conta</b> que prova. Você leu <b id="curN">${Object.keys(ui.store.curio).length}</b>.</p>
      <div class="filters"><input id="curQ" class="inp" type="search" placeholder="Ex.: chuveiro, raio, pipoca, celular…" value="${esc(S.curQ)}" aria-label="Buscar curiosidade">
      <div class="chips" id="curP"><button class="chip${S.curPlace === 'all' ? ' on' : ''}" data-k="all">Todas</button>${Object.entries(PLACES).map(([k, [ic, n, c]]) => `<button class="chip${S.curPlace === k ? ' on' : ''}" data-k="${k}" style="--c:${c}">${ic} ${n}</button>`).join('')}</div>
      <div><button class="btn" id="curR">🎲 Me surpreenda</button></div></div>
      <div class="curs" id="curL"></div></section>`;
    const draw = openId => {
      const q = norm(S.curQ), l = CURIOS.filter(c => (S.curPlace === 'all' || c.place === S.curPlace) && (!q || norm(`${c.q} ${c.a} ${c.concept}`).includes(q)));
      $('#curL').innerHTML = l.map(c => curioCard(c, c.id === openId)).join('') || '<p class="empty">Nada encontrado. Tente “água”, “luz” ou “carro”.</p>';
    };
    const chips = () => $$('#curP .chip').forEach(x => x.classList.toggle('on', x.dataset.k === S.curPlace));
    const reveal = c => { draw(); const el = $(`[data-c="${c.id}"]`); if (el) { $('.cur-q', el).click(); setTimeout(() => el.scrollIntoView({ block: 'center' }), 60); } };
    wireCurios($('#curL'));
    $('#curQ').oninput = e => { S.curQ = e.target.value; draw(); };
    $('#curP').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; S.curPlace = b.dataset.k; chips(); draw(); };
    $('#curR').onclick = () => { const un = CURIOS.filter(c => !ui.store.curio[c.id]); S.curPlace = 'all'; S.curQ = ''; $('#curQ').value = ''; chips(); reveal(pick(un.length ? un : CURIOS)); };
    if (focus) reveal(focus); else draw();
  }

  /* ================= EXPERIMENTOS ================= */
  function viewExperiments(main) {
    main.innerHTML = `<section class="band"><h1 class="page-t">🧪 Experimentos em casa</h1><p class="lead">${EXPERIMENTS.length} experiências com coisas que você já tem. As marcadas com 👨‍👩‍👧 precisam de um adulto junto.</p>
      <div class="exps">${EXPERIMENTS.map(x => `<details class="exp${ui.store.exp[x.id] ? ' done' : ''}" id="${x.id}"><summary><span class="cur-ic">${x.icon}</span><span><b>${esc(x.title)}</b><small>⏱ ${x.min} min${x.adult ? ' · 👨‍👩‍👧 com um adulto' : ''}<span class="exp-ok"> · ✓ feito</span></small></span></summary>
        <div class="exp-b"><h3>Você vai precisar de</h3><ul>${x.mat.map(i => `<li>${esc(i)}</li>`).join('')}</ul><h3>Como fazer</h3><ol>${x.steps.map(i => `<li>${esc(i)}</li>`).join('')}</ol>
        <p class="exp-see"><b>O que você vai ver:</b> ${esc(x.see)}</p><p><b>Por quê?</b> ${esc(x.why)}</p>
        <div class="cur-act"><button class="btn sm" data-done="${x.id}">${ui.store.exp[x.id] ? '✓ Feito' : 'Já fiz! (+15 XP)'}</button>${modLink(x.mod)}${/Sensores/.test(x.steps.join(' ')) ? '<a class="btn sm ghost" href="#sensores">📡 Abrir sensores</a>' : ''}</div></div></details>`).join('')}</div></section>`;
    main.querySelector('.exps').onclick = e => {
      const b = e.target.closest('[data-done]'); if (!b || ui.store.exp[b.dataset.done]) return;
      ui.store.exp[b.dataset.done] = Date.now(); b.textContent = '✓ Feito'; $('#' + b.dataset.done).classList.add('done');
      const r = b.getBoundingClientRect(); confetti(r.left + 40, r.top); addXP(15);
    };
  }

  /* ================= MITO OU VERDADE ================= */
  function viewMyths(main) {
    const deck = shuffle(MYTHS.map((_, i) => i)); let i = 0, ok = 0;
    main.innerHTML = `<section class="band"><h1 class="page-t">🕵️ Mito ou verdade?</h1><p class="lead">Rodadas de 10 afirmações que muita gente repete. Você sabe quais são furadas?</p><div id="myB" class="myth"></div></section>`;
    const box = $('#myB');
    const ask = () => {
      const [q, truth, why, mod] = MYTHS[deck[i % deck.length]];
      box.innerHTML = `<p class="q-prog">Afirmação ${i % 10 + 1} de 10 · ${ok} acertos nesta rodada</p><blockquote>${esc(q)}</blockquote><div class="myth-b"><button class="q-o" data-v="0">❌ Mito</button><button class="q-o" data-v="1">✅ Verdade</button></div><div id="myF" aria-live="polite"></div>`;
      $$('.q-o', box).forEach(b => b.onclick = () => {
        const good = +b.dataset.v === truth, r = b.getBoundingClientRect(), st = ui.store.myth; $$('.q-o', box).forEach(x => { x.disabled = true; x.classList.add(+x.dataset.v === truth ? 'right' : x === b ? 'wrong' : 'off'); });
        st.total++; if (good) { ok++; st.ok++; confetti(r.left + r.width / 2, r.top, 40); addXP(5); } else save();
        i++; const end = i % 10 === 0;
        $('#myF').innerHTML = `<p class="${good ? 'ok' : 'no'}"><b>${good ? 'Acertou! +5 XP.' : 'Não foi dessa vez.'} É ${truth ? 'verdade' : 'mito'}.</b></p><p>${esc(why)}</p>${end ? `<p class="q-end">Rodada concluída: <b>${ok}/10</b>. ${ok >= 8 ? 'Você é difícil de enganar!' : ok >= 5 ? 'Bom faro científico!' : 'Agora você sabe a verdade sobre todas elas.'}</p>` : ''}<div class="cur-act"><button class="btn sm" id="myN">${end ? 'Nova rodada' : 'Próxima →'}</button>${modLink(mod)}</div>`;
        $('#myN').onclick = () => { if (end) ok = 0; ask(); };
      });
    };
    ask();
  }

  /* ================= TRILHAS ================= */
  function routeCard(r) {
    const done = r[4].filter(id => ui.store.visited[id]).length, next = r[4].find(id => !ui.store.visited[id]) || r[4][0];
    return `<div class="route"><h3>${r[1]} ${esc(r[2])}</h3><p>${esc(r[3])}</p><div class="rbar"><i style="width:${done / r[4].length * 100}%"></i></div>
      <ol>${r[4].map(id => `<li class="${ui.store.visited[id] ? 'done' : ''}"><a href="${link(id)}">${FV.byId[id].icon} ${esc(FV.byId[id].title)}</a></li>`).join('')}</ol>
      <a class="btn sm" href="${link(next)}">${done === 0 ? 'Começar' : done === r[4].length ? 'Rever' : 'Continuar'} (${done}/${r[4].length})</a></div>`;
  }
  function viewRoutes(main) {
    main.innerHTML = `<section class="band"><h1 class="page-t">🥾 Trilhas de aprendizado</h1><p class="lead">Caminhos prontos: siga na ordem e cada simulação prepara a próxima.</p><div class="routes">${ROUTES.map(routeCard).join('')}</div>
      <h2 class="mt">Por nível</h2>${[1, 2, 3].map(l => { const ms = FV.modules.filter(m => m.level === l); return `<details class="exp"><summary><span class="cur-ic">${LEVELS[l].icon}</span><span><b>${LEVELS[l].name}</b><small>${LEVELS[l].tag} · ${ms.filter(m => ui.store.visited[m.id]).length}/${ms.length}</small></span></summary><div class="exp-b"><ol class="cols">${ms.map(m => `<li class="${ui.store.visited[m.id] ? 'done' : ''}"><a href="${link(m.id)}">${m.icon} ${esc(m.title)}</a></li>`).join('')}</ol></div></details>`; }).join('')}</section>`;
  }

  /* ================= SENSORES ================= */
  const TABS = [['nivel', '📐 Nível'], ['pulo', '🤸 Pulo'], ['pendulo', '🕰️ Pêndulo'], ['raio', '⛈️ Raio'], ['som', '🎤 Som'], ['tom', '🔊 Gerador'], ['reflexo', '⚡ Reflexo'], ['pulso', '❤️ Pulso'], ['altura', '⬇️ Altura']];
  function viewSensors(main, arg) {
    if (TABS.some(t => t[0] === arg)) S.senTab = arg;
    S.senTab = S.senTab || 'nivel';
    main.innerHTML = `<section class="band"><h1 class="page-t">📡 Laboratório de bolso</h1><p class="lead">Seu celular tem acelerômetro, microfone e um relógio preciso. Use-os para medir o mundo de verdade.</p>
      <div class="chips" id="seT">${TABS.map(([k, l]) => `<button class="chip${k === S.senTab ? ' on' : ''}" data-k="${k}">${l}</button>`).join('')}</div><div id="seB" class="sen"></div></section>`;
    let stop = () => {}; const open = () => { stop(); stop = PANELS[S.senTab]($('#seB')) || (() => {}); };
    onLeave(() => stop());
    $('#seT').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; S.senTab = b.dataset.k; $$('#seT .chip').forEach(x => x.classList.toggle('on', x === b)); open(); };
    open();
  }
  /** Assina o acelerômetro. cb(x, y, z, t em s). Avisa se o aparelho não tiver o sensor. */
  function motion(cb, warn) {
    let got = false; const h = e => { const a = e.accelerationIncludingGravity; if (!a || a.x === null) return; got = true; cb(a.x, a.y, a.z, (e.timeStamp || performance.now()) / 1000); };
    const on = () => window.addEventListener('devicemotion', h);
    try { if (window.DeviceMotionEvent && DeviceMotionEvent.requestPermission) DeviceMotionEvent.requestPermission().then(r => r === 'granted' ? on() : warn(), warn); else on(); } catch (e) { warn(); }
    const tm = setTimeout(() => { if (!got) warn(); }, 1800);
    return () => { clearTimeout(tm); window.removeEventListener('devicemotion', h); };
  }
  const NOSENSOR = '<p class="alert show">Não recebi dados do acelerômetro. Este recurso funciona no celular: abra o app por lá.</p>';
  const stat = (l, id, s = '') => `<div class="res"><div class="rl">${l}</div><div class="rv" id="${id}">—</div><div class="rs">${s}</div></div>`;
  function canvas2d(can) { const r = can.parentElement.getBoundingClientRect(), k = window.devicePixelRatio || 1; can.width = r.width * k; can.height = r.height * k; const c = can.getContext('2d'); c.setTransform(k, 0, 0, k, 0, 0); return [c, r.width, r.height]; }

  const PANELS = {
    reflexo(b) {
      let st = 'ini', tm = 0, t0 = 0, l = [];
      b.innerHTML = `<button class="tapbig" id="rfB"><b>Toque para começar</b><span>Quando ficar verde, toque o mais rápido que puder</span></button><div class="results">${stat('Sua reação', 'rfT', 'Média das pessoas: ≈ 0,25 s')}${stat('Média', 'rfM', 'Faça 5 tentativas')}${stat('Carro a 60 km/h anda', 'rfC', 'Antes de você pisar no freio')}${stat('Carro a 110 km/h anda', 'rfD', 'Antes de você pisar no freio')}</div>
        <p class="sen-tip"><b>Experimente:</b> faça 5 tentativas normais. Depois, faça outras 5 conversando ou ouvindo música, e compare. Ao volante, o susto real costuma levar de 1 a 1,5 segundo.</p>`;
      const B = $('#rfB'), txt = (a, c, cor) => { $('b', B).textContent = a; $('span', B).textContent = c; B.style.background = cor || ''; };
      B.onpointerdown = () => {
        if (st === 'esp') { clearTimeout(tm); st = 'ini'; txt('Queimou a largada!', 'Toque para tentar de novo', '#b42318'); return; }
        if (st === 'go') {
          const t = (performance.now() - t0) / 1000; l.push(t); st = 'ini'; const m = l.reduce((a, x) => a + x, 0) / l.length; txt(`${fmtNum(t, 3)} s`, 'Toque para outra tentativa', '');
          $('#rfT').textContent = `${fmtNum(t, 3)} s`; $('#rfM').textContent = `${fmtNum(m, 3)} s`; $('#rfM').nextElementSibling.textContent = `${l.length} tentativa(s) · melhor: ${fmtNum(Math.min(...l), 3)} s`; $('#rfC').textContent = `${fmtNum(m * 60 / 3.6, 1)} m`; $('#rfD').textContent = `${fmtNum(m * 110 / 3.6, 1)} m`; if (t > 0.1 && t < 0.25) flag('reflexo'); return;
        }
        st = 'esp'; txt('Espere o verde…', 'Não toque ainda', '#92400e'); tm = setTimeout(() => { st = 'go'; txt('AGORA!', 'Toque!', '#15803d'); t0 = performance.now(); }, 1500 + Math.random() * 3000);
      };
      return () => clearTimeout(tm);
    },
    pulso(b) {
      let l = []; b.innerHTML = `<button class="tapbig" id="puB"><b>Toque a cada batida do coração</b><span>Ache o pulso com dois dedos no pescoço ou no punho</span></button><div class="results">${stat('Batimentos', 'puF', 'Em repouso, adultos: em geral de 60 a 100')}${stat('Potência do coração', 'puP', 'P = pressão × volume × frequência')}${stat('Batidas por dia', 'puD', 'Nesse ritmo')}${stat('Sangue bombeado', 'puS', 'Cerca de 70 mL por batida')}</div><button class="btn ghost" id="puR">Recomeçar</button>
        <p class="sen-tip"><b>Experimente:</b> meça em repouso, faça 20 polichinelos e meça de novo. Quanto tempo leva para voltar ao normal?</p><p class="hint">Isto é uma brincadeira de física, não um exame. Se sentir algo errado, procure um médico.</p>`;
      $('#puB').onpointerdown = () => {
        const t = performance.now() / 1000; if (l.length && t - l[l.length - 1] > 3) l = []; l.push(t); if (l.length > 16) l.shift(); if (l.length < 4) { $('#puB span').textContent = `Continue tocando… ${l.length}`; return; }
        const f = 60 * (l.length - 1) / (l[l.length - 1] - l[0]); $('#puB span').textContent = 'Medindo… quanto mais toques, melhor'; $('#puF').textContent = `${fmtNum(f, 0)} por min`; $('#puP').textContent = `${fmtNum(12400 * 7e-5 * f / 60, 2)} W`; $('#puD').textContent = fmtNum(Math.round(f * 1440 / 100) * 100, 0); $('#puS').textContent = `${fmtNum(f * 0.07, 1)} L/min`; if (l.length === 12) flag('sensor');
      };
      $('#puR').onclick = () => PANELS.pulso(b);
    },
    altura(b) {
      let t0 = 0; b.innerHTML = `<button class="tapbig" id="alB"><b>Toque ao soltar a pedra</b><span>Depois toque de novo ao ouvir a batida</span></button><div class="results">${stat('Altura ou profundidade', 'alH', 'Já descontado o tempo do som')}${stat('Tempo total', 'alT')}${stat('Velocidade ao bater', 'alV', 'v = g·t')}</div>
        <p class="alert show">⚠️ Só use em poço ou lugar onde não exista ninguém embaixo, e nunca se debruce. Para treinar, solte uma borracha da altura da mesa.</p><p class="hint">Um erro de 0,1 s no toque muda bastante o resultado em alturas pequenas: repita e tire a média.</p>`;
      $('#alB').onpointerdown = () => {
        const t = performance.now() / 1000; if (!t0) { t0 = t; $('#alB b').textContent = 'Toque ao ouvir a batida'; $('#alB span').textContent = 'Contando…'; return; }
        const T = t - t0, [h, tq] = FV.dropHeight(T); t0 = 0; $('#alB b').textContent = 'Toque ao soltar a pedra'; $('#alB span').textContent = 'Medir de novo'; $('#alH').textContent = fmtLen(h); $('#alT').textContent = `${fmtNum(T, 2)} s`; $('#alV').textContent = `${fmtNum(PHYS.g * tq * 3.6, 0)} km/h`; flag('sensor');
      };
    },
    nivel(b) {
      b.innerHTML = `<div class="sen-scr"><canvas></canvas></div><div id="seW"></div><div class="results">${stat('Inclinação', 'sA', 'Apoie o celular deitado na superfície')}${stat('Gravidade medida', 'sG', 'Parado: perto de 9,8 m/s²')}${stat('Coeficiente de atrito', 'sM', 'Se um objeto começou a escorregar agora: μ = tan θ')}</div>
        <p class="sen-tip"><b>Experimente:</b> coloque uma borracha sobre o celular e incline devagar. No instante em que ela escorregar, leia μ. Você mediu o atrito entre os dois!</p>`;
      let f = null; const [c, w, h] = canvas2d($('canvas', b));
      const off = motion((x, y, z) => { const k = 0.15; f = f ? [f[0] + (x - f[0]) * k, f[1] + (y - f[1]) * k, f[2] + (z - f[2]) * k] : [x, y, z]; if (!off.used) { off.used = 1; flag('sensor'); } }, () => { const e = $('#seW'); if (e) e.innerHTML = NOSENSOR; });
      const tm = setInterval(() => {
        const R = Math.min(w, h) * 0.38, cx = w / 2, cy = h / 2; c.clearRect(0, 0, w, h); c.strokeStyle = '#2c3a35'; c.lineWidth = 2; [1, 0.66, 0.33].forEach(k => { c.beginPath(); c.arc(cx, cy, R * k, 0, 7); c.stroke(); }); c.beginPath(); c.moveTo(cx - R, cy); c.lineTo(cx + R, cy); c.moveTo(cx, cy - R); c.lineTo(cx, cy + R); c.stroke();
        const [x, y, z] = f || [0, 0, 9.81], g = Math.hypot(x, y, z) || 1, th = Math.acos(clamp(Math.abs(z) / g, 0, 1)), a = th * 180 / Math.PI, s = Math.min(1, a / 30), n = Math.hypot(x, y) || 1, col = a < 1 ? '#4ade80' : a < 8 ? '#fbbf24' : '#f87171';
        c.fillStyle = col; c.shadowColor = col; c.shadowBlur = 18; c.beginPath(); c.arc(cx + x / n * s * R, cy - y / n * s * R, 17, 0, 7); c.fill(); c.shadowBlur = 0;
        if (f) { $('#sA').textContent = `${fmtNum(a, 1)}°`; $('#sG').textContent = `${fmtNum(g, 2)} m/s²`; $('#sM').textContent = a < 80 ? fmtNum(Math.tan(th), 2) : '—'; }
      }, 50);
      return () => { off(); clearInterval(tm); };
    },
    pulo(b) {
      let best = 0; b.innerHTML = `<div id="seW"></div><div class="results">${stat('Altura do pulo', 'sH', 'h = g·t² / 8')}${stat('Tempo no ar', 'sT')}${stat('Velocidade de saída', 'sV')}${stat('Seu recorde', 'sB', 'Nesta visita')}</div>
        <p class="sen-tip"><b>Como usar:</b> segure o celular firme contra o peito com as duas mãos, num lugar livre e de chão firme. Pule e caia com as pernas quase esticadas. Nunca jogue o celular!</p>
        <p class="hint">Durante o voo tudo cai junto e o acelerômetro marca quase zero. O app mede esse tempo.</p>`;
      const det = FV.jumpDetector();
      return motion((x, y, z, t) => { const dt = det(Math.hypot(x, y, z), t); if (!dt) return; const H = PHYS.g * dt * dt / 8; best = Math.max(best, H); $('#sH').textContent = `${fmtNum(H * 100, 0)} cm`; $('#sT').textContent = `${fmtNum(dt, 2)} s`; $('#sV').textContent = `${fmtNum(PHYS.g * dt / 2, 1)} m/s`; $('#sB').textContent = `${fmtNum(best * 100, 0)} cm`; flag('sensor'); }, () => { const e = $('#seW'); if (e) e.innerHTML = NOSENSOR; });
    },
    pendulo(b) {
      let t0 = 0, n = 0, tm = 0; b.innerHTML = `<div class="c-row"><label class="cl" for="pL">Comprimento do fio (até o centro do peso)</label><span class="nw"><input class="num" id="pL" type="number" inputmode="decimal" min="0.05" max="20" step="any" value="0.5"><span class="u">m</span></span></div>
        <button class="tapbig" id="pT"><b>Toque quando o peso passar por uma ponta</b><span>O 1º toque inicia</span></button><div class="results">${stat('Gravidade medida', 'pG', 'g = 4π²·L / T²')}${stat('Período', 'pP', 'Média por ida e volta')}${stat('Idas e voltas', 'pN', '10 já dão boa precisão')}</div><button class="btn ghost" id="pR">Recomeçar</button>
        <p class="sen-tip"><b>Dica:</b> toque sempre na <b>mesma</b> ponta: um toque por ida e volta completa. Balanço pequeno, até uns 10°.</p>`;
      const calc = () => { if (n < 1) return; const T = (tm - t0) / n, L = parseFloat($('#pL').value); $('#pP').textContent = `${fmtNum(T, 3)} s`; $('#pN').textContent = n; if (L > 0) { const g = 4 * Math.PI ** 2 * L / T ** 2; $('#pG').textContent = `${fmtNum(g, 2)} m/s²`; $('#pG').nextElementSibling.textContent = `Diferença para 9,81: ${fmtNum(Math.abs(g / 9.81 - 1) * 100, 1)}%`; } if (n === 10) flag('sensor'); };
      $('#pT').onpointerdown = () => { const t = performance.now() / 1000; if (!t0) { t0 = t; $('#pT span').textContent = 'Contando… continue tocando'; $('#pN').textContent = '0'; } else { tm = t; n++; calc(); } };
      $('#pL').oninput = calc; $('#pR').onclick = () => { S.senTab = 'pendulo'; PANELS.pendulo(b); };
    },
    raio(b) {
      let t0 = 0, iv = 0; b.innerHTML = `<div class="c-row"><label class="cl" for="rT">Temperatura do ar</label><span class="nw"><input class="num" id="rT" type="number" inputmode="decimal" value="25" min="-20" max="50"><span class="u">°C</span></span></div>
        <button class="tapbig" id="rB"><b>⚡ Toque ao ver o clarão</b><span>Depois toque de novo ao ouvir o trovão</span></button><div class="results">${stat('Distância do raio', 'rD', 'd = v_som · t')}${stat('Tempo', 'rS')}</div>
        <p class="alert show">⚠️ Se o trovão chegar em menos de 30 segundos (10 km), entre numa casa ou num carro fechado e espere 30 minutos após o último trovão.</p>`;
      const vs = () => 331.3 * Math.sqrt(1 + (parseFloat($('#rT').value) || 0) / 273.15), show = t => { $('#rS').textContent = `${fmtNum(t, 1)} s`; $('#rD').textContent = fmtLen(vs() * t); };
      $('#rB').onpointerdown = () => {
        const t = performance.now() / 1000;
        if (!iv) { t0 = t; iv = setInterval(() => show(performance.now() / 1000 - t0), 100); $('#rB b').textContent = '🔊 Toque ao ouvir o trovão'; $('#rB span').textContent = 'Contando…'; }
        else { clearInterval(iv); iv = 0; show(t - t0); flag('sensor'); $('#rB b').textContent = '⚡ Toque ao ver o clarão'; $('#rB span').textContent = 'Medir outro raio'; }
      };
      return () => clearInterval(iv);
    },
    som(b) {
      b.innerHTML = `<div id="seW"><button class="btn" id="mOn">🎤 Ligar o microfone</button><p class="hint">O som é analisado só dentro do aparelho: nada é gravado nem enviado.</p></div><div class="sen-scr"><canvas></canvas></div><div class="results">${stat('Nota', 'mN', 'Assobie, cante ou toque um instrumento')}${stat('Frequência', 'mF')}${stat('Comprimento de onda', 'mL', 'λ = v / f')}${stat('Volume (relativo)', 'mV', 'Sem calibração: não é dB real')}</div>`;
      let st = null, tm = 0, dead = false;
      $('#mOn').onclick = async () => {
        const ac = FV.audio.get();
        try {
          if (!navigator.mediaDevices || !ac) throw 0;
          const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
          if (dead) { s.getTracks().forEach(t => t.stop()); return; }
          st = s; const an = ac.createAnalyser(); an.fftSize = 4096; an.smoothingTimeConstant = 0.6; ac.createMediaStreamSource(s).connect(an);
          $('#seW').innerHTML = '<p class="hint">🟢 Microfone ligado. Ele desliga sozinho quando você sai desta tela.</p>'; flag('sensor');
          const buf = new Float32Array(an.fftSize), sp = new Uint8Array(an.frequencyBinCount), [c, w, h] = canvas2d($('canvas', b)), top = Math.min(sp.length, Math.floor(4000 / (ac.sampleRate / an.fftSize)));
          tm = setInterval(() => {
            an.getFloatTimeDomainData(buf); an.getByteFrequencyData(sp); c.clearRect(0, 0, w, h);
            const bars = 90; for (let i = 0; i < bars; i++) { let m = 0; for (let j = Math.floor(i * top / bars); j < Math.max(Math.floor((i + 1) * top / bars), Math.floor(i * top / bars) + 1); j++) m = Math.max(m, sp[j]); c.fillStyle = `hsl(${330 - i * 2.6},85%,62%)`; const H = m / 255 * (h - 26); c.fillRect(i * w / bars, h - 18 - H, w / bars - 1.5, H); }
            [0, 1000, 2000, 3000, 4000].forEach(f => label(c, f ? f / 1000 + ' kHz' : '0', clamp(f / 4000 * w, 8, w - 22), h - 4, '#94a3b8', 10));
            let e = 0; for (const x of buf) e += x * x; const db = 10 * Math.log10(e / buf.length + 1e-12), f = FV.detectPitch(buf, ac.sampleRate);
            $('#mV').textContent = `${fmtNum(clamp((db + 80) / 80 * 100, 0, 100), 0)}%`;
            if (f) { $('#mF').textContent = `${fmtNum(f, 1)} Hz`; $('#mN').textContent = noteName(f).split(' ')[0]; $('#mN').nextElementSibling.textContent = `Afinação: ${noteName(f).split(' ').slice(1).join(' ')}`; $('#mL').textContent = fmtLen(343 / f); }
          }, 80);
        } catch (e) { const el = $('#seW'); if (el) el.insertAdjacentHTML('afterbegin', '<p class="alert show">Não consegui usar o microfone. Verifique se a permissão foi dada nas configurações do aparelho.</p>'); }
      };
      return () => { dead = true; clearInterval(tm); if (st) st.getTracks().forEach(t => t.stop()); };
    },
    tom(b) {
      let o = null, g = null, o2 = null; b.innerHTML = `<div class="ctl"><div class="ct"><label class="cl" for="tF">Frequência</label><b class="mono" id="tV"></b></div><input type="range" id="tF" min="0" max="1" step="0.001" value="0.447"></div>
        <div class="ctl"><div class="ct"><label class="cl" for="tD">Segundo som com diferença de</label><b class="mono" id="tW"></b></div><input type="range" id="tD" min="0" max="10" step="0.5" value="0"></div>
        <button class="btn" id="tP">▶ Tocar</button><div class="results">${stat('Nota', 'tN')}${stat('Comprimento de onda', 'tL', 'No ar a 20 °C')}</div>
        <p class="sen-tip"><b>Batimentos:</b> ligue o segundo som com 2 Hz de diferença e ouça o volume “pulsar” 2 vezes por segundo. É assim que se afina um violão de ouvido.</p>
        <p class="hint">Comece com volume baixo e nunca use com fone no máximo. Adultos costumam ouvir até uns 15 000 Hz; crianças, até perto de 20 000 Hz. O alto-falante do celular não reproduz bem os graves abaixo de 200 Hz. Isto não é um exame de audição.</p>`;
      const F = () => 40 * Math.pow(450, +$('#tF').value), show = () => { const f = F(), d = +$('#tD').value; $('#tV').textContent = `${fmtNum(f, 0)} Hz`; $('#tW').textContent = d ? `${fmtNum(d, 1)} Hz` : 'desligado'; $('#tN').textContent = noteName(f).split(' ')[0]; $('#tL').textContent = fmtLen(343 / f); $$('input[type=range]', b).forEach(r => r.style.setProperty('--p', `${(r.value - r.min) / (r.max - r.min) * 100}%`)); if (o) { const t = FV.audio.ctx.currentTime; o.frequency.setTargetAtTime(f, t, 0.02); o2.frequency.setTargetAtTime(f + d, t, 0.02); o2.g.gain.setTargetAtTime(d ? 0.5 : 0, t, 0.02); } };
      const stop = () => { if (!o) return; const t = FV.audio.ctx.currentTime; g.gain.setTargetAtTime(0, t, 0.03); o.stop(t + 0.2); o2.stop(t + 0.2); o = null; const p = $('#tP'); if (p) p.textContent = '▶ Tocar'; };
      $('#tP').onclick = () => { if (o) return stop(); const c = FV.audio.get(); if (!c) return toast('Áudio indisponível neste aparelho'); g = c.createGain(); g.gain.value = 0; g.connect(c.destination); o = c.createOscillator(); o2 = c.createOscillator(); o2.g = c.createGain(); o2.g.gain.value = 0; const g1 = c.createGain(); g1.gain.value = 0.5; o.connect(g1).connect(g); o2.connect(o2.g).connect(g); o.frequency.value = o2.frequency.value = F(); o.start(); o2.start(); g.gain.setTargetAtTime(0.25, c.currentTime, 0.03); show(); $('#tP').textContent = '■ Parar'; };
      $('#tF').oninput = show; $('#tD').oninput = show; show(); return stop;
    }
  };

  return { views: { curiosidades: viewCurios, experimentos: viewExperiments, mitos: viewMyths, trilhas: viewRoutes, sensores: viewSensors }, curioCard, wireCurios, routeCard };
};
