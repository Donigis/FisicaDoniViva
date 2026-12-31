/* Física Don Viva — aplicação: navegação, motor de módulos, gráficos, desafios e ferramentas. */
'use strict';
{
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const hashOf = id => 'm-' + id.replace(/_/g, '-');
  const idOfHash = h => FV.modules.find(m => hashOf(m.id) === h);
  /* Busca sem diferenciar acentos nem maiúsculas: “pendulo” acha “Pêndulo”. */
  const norm = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const haystack = m => norm(`${m.title} ${m.subtitle} ${m.keywords || ''} ${CATEGORIES[m.cat].name}`);

  /* ---------------- Armazenamento local ---------------- */
  const KEY = 'fisicaviva.v2';
  const blank = () => ({ profile: 'student', fav: [], visited: {}, xp: 0, quiz: { ok: 0, total: 0, streak: 0, best: 0 }, saved: {}, flags: {}, ach: {}, last: null, values: {}, curio: {}, exp: {}, myth: { ok: 0, total: 0 }, days: { last: '', n: 0, best: 0 }, theme: 'auto' });
  let store = blank();
  try { const raw = JSON.parse(localStorage.getItem(KEY) || '{}'); store = Object.assign(blank(), raw); store.quiz = Object.assign(blank().quiz, raw.quiz || {}); } catch (e) { /* sem armazenamento */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* ignora */ } };

  /* ---------------- Estado ---------------- */
  const S = { mod: null, vals: {}, out: null, anim: {}, tab: 'entenda', tier: null, playing: true, speed: 1, simT: 0, lastNow: performance.now(), sideLevel: 'all', sideQuery: '', libCat: 0, libLevel: 'all', libQuery: '' };
  function valuesFor(m) {
    if (S.vals[m.id]) return S.vals[m.id];
    const v = {}; m.controls.forEach(c => { v[c.key] = c.default; });
    const saved = store.values[m.id];
    if (saved) m.controls.forEach(c => { if (saved[c.key] !== undefined) v[c.key] = saved[c.key]; });
    return (S.vals[m.id] = v);
  }

  /* ---------------- Utilidades de UI ---------------- */
  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toast.tm); toast.tm = setTimeout(() => t.classList.remove('show'), 2600);
  }
  function copyText(text, okMsg = 'Copiado!') {
    const fallback = () => {
      const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      ta.remove(); toast(ok ? okMsg : 'Não foi possível copiar automaticamente.');
    };
    try { navigator.clipboard.writeText(text).then(() => toast(okMsg), fallback); } catch (e) { fallback(); }
  }
  function cssVar(n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); }

  /* Lê um número de um cartão de resultado (usa raw quando o módulo fornece). */
  function parseResult(r) {
    if (!r) return null;
    if (typeof r.raw === 'number' && isFinite(r.raw)) return { n: r.raw, unit: r.unit || '', brl: r.unit === 'R$' };
    const s = String(r.value).replace(/<[^>]+>/g, '').trim();
    const m = s.match(/^(R\$\s*)?([+\-−]?\d[\d.]*(?:,\d+)?)(?:\s*×\s*10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+))?\s*(.*)$/);
    if (!m) return null;
    let n = parseFloat(m[2].replace('−', '-').replace(/\./g, '').replace(',', '.'));
    if (m[3]) n *= Math.pow(10, parseInt(m[3].split('').map(c => FROM_SUP[c]).join(''), 10));
    return isFinite(n) ? { n, unit: m[1] ? 'R$' : m[4].trim(), brl: !!m[1] } : null;
  }
  const fmtOpt = (n, p) => p.brl ? fmtBRL(n) : `${fmtSig(n, 3)}${p.unit ? ' ' + p.unit : ''}`;
  function safeCompute(m, v) { try { return m.compute(v); } catch (e) { return null; } }

  /* ---------------- XP & conquistas ---------------- */
  const rankOf = xp => { const lvl = Math.floor(Math.sqrt(xp / 40)) + 1; return { lvl, name: RANKS[Math.min(RANKS.length - 1, lvl - 1)], from: 40 * (lvl - 1) ** 2, to: 40 * lvl ** 2 }; };
  function addXP(n) { store.xp += n; checkAch(); save(); renderXP(); }
  function checkAch() {
    ACHIEVEMENTS.forEach(([id, ic, name, , test]) => {
      if (!store.ach[id] && test(store)) { store.ach[id] = Date.now(); store.xp += 25; setTimeout(() => { toast(`${ic} Conquista: ${name} (+25 XP)`); confetti(innerWidth / 2, innerHeight - 60, 90); }, 300); }
    });
  }
  /* Confete: explosão curta de partículas (desligada se o usuário pede menos movimento). */
  function confetti(x, y, n = 60) {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const c = document.createElement('canvas'), dpr = window.devicePixelRatio || 1; c.className = 'confetti'; c.width = innerWidth * dpr; c.height = innerHeight * dpr; document.body.appendChild(c);
    const g = c.getContext('2d'); g.scale(dpr, dpr);
    const cols = Object.values(CATEGORIES).map(k => k.color).concat('#fde047');
    const ps = Array.from({ length: n }, () => { const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2, s = 4 + Math.random() * 8; return { x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.4, c: pick(cols), w: 5 + Math.random() * 6 }; });
    const t0 = performance.now();
    const step = now => {
      const k = (now - t0) / 1400; g.clearRect(0, 0, innerWidth, innerHeight);
      ps.forEach(p => { p.vy += 0.28; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.globalAlpha = Math.max(0, 1 - k); g.fillStyle = p.c; g.fillRect(-p.w / 2, -p.w / 4, p.w, p.w / 2); g.restore(); });
      if (k < 1) requestAnimationFrame(step); else c.remove();
    };
    requestAnimationFrame(step);
  }
  function flag(f) { if (!store.flags[f]) { store.flags[f] = 1; addXP(5); } }
  function renderXP() {
    const r = rankOf(store.xp);
    $('#xpChip').innerHTML = `<span class="xp-lvl">Nv ${r.lvl}</span><span class="xp-bar"><i style="width:${clamp((store.xp - r.from) / (r.to - r.from) * 100, 0, 100)}%"></i></span><span class="xp-n">${store.xp} XP</span>`;
    $('#xpChip').title = `${r.name} — ${store.xp} XP`;
  }

  /* ---------------- Perfil ---------------- */
  const PROFILE_TIER = { kid: 'easy', student: 'formula', expert: 'adv' };
  function setProfile(p) {
    store.profile = p; save();
    document.body.dataset.profile = p;
    $$('#profileSeg button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.p === p)));
    S.tier = null;
    if (S.mod) renderTabPanel();
  }

  /* ---------------- Barra lateral ---------------- */
  function renderSidebar() {
    const q = norm(S.sideQuery);
    const match = m => (S.sideLevel === 'all' || String(m.level) === S.sideLevel) && (!q || haystack(m).includes(q));
    let html = '';
    const favs = FV.modules.filter(m => store.fav.includes(m.id) && match(m));
    if (favs.length) html += group('Favoritos', '#d6a100', favs);
    for (let c = 1; c <= 7; c++) { const items = FV.modules.filter(m => m.cat === c && match(m)); if (items.length) html += group(CATEGORIES[c].name, CATEGORIES[c].color, items); }
    $('#navMods').innerHTML = html || '<p class="empty">Nada encontrado. Tente “luz”, “carro” ou “órbita”.</p>';
    function group(name, color, items) {
      return `<div class="nav-group"><div class="nav-cat"><i style="background:${color}"></i>${esc(name)}</div>` + items.map(m =>
        `<a class="nav-item${S.mod && S.mod.id === m.id ? ' on' : ''}" href="#${hashOf(m.id)}" style="--c:${CATEGORIES[m.cat].color}"><span class="ni-ic">${m.icon}</span><span class="ni-t">${esc(m.title)}</span><span class="ni-l" title="${LEVELS[m.level].name}">${'●'.repeat(m.level)}</span>${store.visited[m.id] ? '<span class="ni-v" title="Visitado">✓</span>' : ''}</a>`).join('') + '</div>';
    }
    const cur = currentRoute().split('/')[0], tab = { inicio: 'inicio', curiosidades: 'curiosidades', experimentos: 'curiosidades', mitos: 'curiosidades', truques: 'curiosidades', sensores: 'sensores', desafios: 'desafios', conquistas: 'desafios' }[cur] || 'biblioteca';
    $$('.nav-tool').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + cur));
    $$('.tabbar a').forEach(a => { const on = a.getAttribute('href') === '#' + tab; a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
  }
  const currentRoute = () => decodeURIComponent(location.hash.slice(1)) || 'inicio';
  function closeMenu() { document.body.classList.remove('menu-open'); }

  /* ---------------- Roteamento ---------------- */
  const VIEWS = { inicio: viewHome, biblioteca: viewLibrary, resolvedor: viewSolver, calculadora: viewCalc, conversor: viewConverter, dados: viewData, tabelas: viewTables, glossario: viewGlossary, desafios: viewChallenges, conquistas: viewAchievements };
  let leaving = [];
  const ui = { $, $$, esc, pick, shuffle, addXP, save, flag, toast, copyText, norm, S, confetti, link: id => '#' + hashOf(id), onLeave: fn => leaving.push(fn), get store() { return store; } };
  const extra = FV.extraViews(ui);
  Object.assign(VIEWS, extra.views);
  (FV.viewPacks || []).forEach(pack => Object.assign(VIEWS, pack(ui).views));
  function route() {
    const [r, arg] = currentRoute().split('/'); const main = $('#main');
    leaving.splice(0).forEach(fn => { try { fn(); } catch (e) { /* sensor já desligado */ } });
    stopScreen(); S.mod = null; clearInterval(S.factTimer);
    const m = idOfHash(r);
    if (m) viewModule(m, main);
    else (VIEWS[r] || viewHome)(main, arg);
    renderSidebar(); closeMenu();
    main.focus({ preventScroll: true }); window.scrollTo(0, 0);
  }

  /* ================= INÍCIO ================= */
  function moduleCard(m) {
    const c = CATEGORIES[m.cat];
    return `<a class="mcard" href="#${hashOf(m.id)}" style="--c:${c.color}"><span class="mc-ic">${m.icon}</span><span class="mc-body"><span class="mc-t">${esc(m.title)}</span><span class="mc-s">${esc(m.subtitle)}</span><span class="mc-meta"><span class="dot" style="background:${c.color}"></span>${c.short} · ${LEVELS[m.level].name}${store.visited[m.id] ? ' · ✓' : ''}</span></span></a>`;
  }
  function viewHome(main) {
    const day = Math.floor(Date.now() / 864e5), daily = FV.modules[day % FV.modules.length], last = store.last && FV.byId[store.last];
    const curioDay = CURIOS[(day * 37) % CURIOS.length];
    const visitedN = Object.keys(store.visited).length;
    const showcase = SHOWCASE.map(id => FV.byId[id]).filter(Boolean);
    main.innerHTML = `
    <section class="hero2">
      <canvas id="heroCanvas" aria-hidden="true"></canvas>
      <div class="hero2-in">
        <p class="kicker"><span class="pulse"></span>Laboratório de física para todas as idades</p>
        <h1>Física<br><span>Don Viva</span></h1>
        <p class="lead">Do “por que o trovão demora?” até buracos negros. Mexa nos controles, aprenda truques, faça experimentos em casa e entenda no seu nível.</p>
        <div class="stats">
          <div><b data-count="${FV.modules.length}">0</b><span>simulações ao vivo</span></div>
          <div><b data-count="${CURIOS.length}">0</b><span>perguntas do dia a dia</span></div>
          <div><b data-count="${TRICKS.length}">0</b><span>truques de mágica</span></div>
          <div><b data-count="${EXPERIMENTS.length}">0</b><span>experimentos em casa</span></div>
        </div>
        <div class="who">
          <button class="who-b" data-p="kid"><i>🧒</i><b>Sou criança ou curioso</b><span>Explicações simples e experimentos do dia a dia</span></button>
          <button class="who-b" data-p="student"><i>🎓</i><b>Sou estudante</b><span>Fórmulas, passo a passo e desafios</span></button>
          <button class="who-b" data-p="expert"><i>🔬</i><b>Sou avançado</b><span>Hipóteses, limites e análise de dados</span></button>
        </div>
      </div>
    </section>
    <section class="band quick">
      <div class="row2">
        ${last ? `<a class="pill-card" href="#${hashOf(last.id)}"><small>Continuar de onde parou</small><b>${last.icon} ${esc(last.title)}</b></a>` : `<a class="pill-card" href="#${hashOf('conta_luz')}"><small>Comece por aqui</small><b>⚡ Quanto custa o seu chuveiro?</b></a>`}
        <a class="pill-card" href="#${hashOf(daily.id)}"><small>Experimento do dia</small><b>${daily.icon} ${esc(daily.title)}</b></a>
        <a class="pill-card" href="#curiosidades/${curioDay.id}"><small>Pergunta do dia</small><b>${curioDay.icon} ${esc(curioDay.q)}</b></a>
        <a class="pill-card" href="#conquistas"><small>Seu progresso</small><b>🔥 ${store.days.n} ${store.days.n === 1 ? 'dia' : 'dias seguidos'} · ${visitedN}/${FV.modules.length} módulos · ${Object.keys(store.ach).length}/${ACHIEVEMENTS.length} conquistas</b></a>
      </div>
    </section>
    <section class="band reveal">
      <div class="sec-head"><h2>Para brincar agora</h2><p>Novidades da versão ${MARCA.versao}</p></div>
      <div class="places novos">
        <a class="place" href="#parque" style="--c:#d43d74"><i>🎪</i><b>Parque da Física</b><span>Solte bolas, desenhe rampas e mude de planeta</span></a>
        <a class="place" href="#truques" style="--c:#7c3aed"><i>🎩</i><b>Truques de física</b><span>${TRICKS.length} mágicas para apresentar, com o segredo escondido</span></a>
        <a class="place" href="#casa" style="--c:#18794e"><i>🏠</i><b>Conta da casa</b><span>Descubra o vilão da sua conta de luz</span></a>
        <a class="place" href="#sensores/reflexo" style="--c:#c2570c"><i>⚡</i><b>Teste seu reflexo</b><span>E veja quanto o carro anda antes de você frear</span></a>
      </div>
    </section>
    <section class="band reveal">
      <div class="sec-head"><h2>Onde a física está agora?</h2><p>Escolha um lugar e descubra o porquê das coisas, com a conta feita.</p></div>
      <div class="places">${Object.entries(PLACES).map(([k, [ic, n, c]]) => { const l = CURIOS.filter(x => x.place === k); return `<a class="place" href="#curiosidades/${k}" style="--c:${c}"><i>${ic}</i><b>${n}</b><span>${l.filter(x => store.curio[x.id]).length}/${l.length} lidas</span></a>`; }).join('')}</div>
      <div class="row2 mt"><a class="pill-card" href="#experimentos"><small>Mãos na massa</small><b>🧪 ${EXPERIMENTS.length} experimentos em casa</b></a><a class="pill-card" href="#mitos"><small>Jogo rápido</small><b>🕵️ Mito ou verdade?</b></a><a class="pill-card" href="#sensores"><small>Meça com o celular</small><b>📡 Laboratório de bolso</b></a></div>
    </section>
    <section class="band reveal">
      <div class="sec-head"><h2>Vitrine ao vivo</h2><p>Estas simulações estão rodando agora. Clique em qualquer uma para entrar e mexer.</p></div>
      <div class="showcase">${showcase.map(m => { const c = CATEGORIES[m.cat]; return `<a class="show-card" href="#${hashOf(m.id)}" style="--c:${c.color}"><div class="show-scr"><canvas data-mini="${m.id}" aria-label="Prévia animada: ${esc(m.title)}"></canvas><span class="show-tag">${c.short}</span></div><div class="show-cap"><b>${m.icon} ${esc(m.title)}</b><span>${LEVELS[m.level].icon} ${LEVELS[m.level].name}</span></div></a>`; }).join('')}</div>
    </section>
    <section class="band reveal">
      <div class="fact"><span class="fact-k">💡 Você sabia?</span><p id="factTxt" aria-live="polite"></p><div class="fact-nav"><button class="sbtn" id="factPrev" aria-label="Curiosidade anterior">‹</button><button class="sbtn" id="factNext" aria-label="Próxima curiosidade">›</button></div></div>
    </section>
    <section class="band reveal">
      <div class="sec-head"><h2>Trilhas</h2><p><a href="#trilhas">Ver as ${ROUTES.length} trilhas e os níveis →</a></p></div>
      <div class="routes">${ROUTES.slice(0, 3).map(extra.routeCard).join('')}</div>
    </section>
    <section class="band reveal">
      <h2>Áreas da física</h2>
      <div class="cats">${Object.entries(CATEGORIES).map(([k, c]) => `<button class="cat-card" data-cat="${k}" style="--c:${c.color};--ci:${c.ink}"><i class="cat-wm" aria-hidden="true">${CAT_ICON[k]}</i><b>${esc(c.name)}</b><span>${esc(c.blurb)}</span><em>${FV.modules.filter(m => m.cat === +k).length} módulos →</em></button>`).join('')}</div>
    </section>
    <section class="band reveal">
      <h2>Ferramentas de bancada</h2>
      <div class="tools">${TOOLS.map(t => `<a class="tool-card" href="#${t[0]}"><b>${t[1]} ${t[2]}</b><span>${t[3]}</span></a>`).join('')}</div>
    </section>`;
    $$('.who-b', main).forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.p === store.profile)); b.onclick = () => { setProfile(b.dataset.p); const lvl = { kid: 1, student: 2, expert: 3 }[b.dataset.p]; const first = FV.modules.find(m => m.level === lvl && !store.visited[m.id]) || FV.modules.find(m => m.level === lvl); location.hash = hashOf(first.id); }; });
    $$('.cat-card', main).forEach(b => b.onclick = () => { S.libCat = +b.dataset.cat; location.hash = 'biblioteca'; });
    startHero($('#heroCanvas'));
    $$('canvas[data-mini]', main).forEach(can => startMini(can, FV.byId[can.dataset.mini]));
    // contadores
    $$('[data-count]', main).forEach(el => { const n = +el.dataset.count, t0 = performance.now(); const tick = now => { const p = Math.min(1, (now - t0) / 1100); el.textContent = Math.round(n * (1 - Math.pow(1 - p, 3))); if (p < 1 && el.isConnected) requestAnimationFrame(tick); }; requestAnimationFrame(tick); setTimeout(() => { el.textContent = n; }, 1300); });
    // curiosidades
    let fi = Math.floor(Math.random() * FACTS.length);
    const showFact = d => { fi = (fi + d + FACTS.length) % FACTS.length; const p = $('#factTxt'); if (!p) return; p.classList.remove('in'); void p.offsetWidth; p.innerHTML = `${FACTS[fi][0]}${FACTS[fi][1] && FV.byId[FACTS[fi][1]] ? ` <a href="#${hashOf(FACTS[fi][1])}">Ver na simulação →</a>` : ''}`; p.classList.add('in'); };
    $('#factPrev').onclick = () => { showFact(-1); restartFacts(); }; $('#factNext').onclick = () => { showFact(1); restartFacts(); };
    const restartFacts = () => { clearInterval(S.factTimer); S.factTimer = setInterval(() => { if (!$('#factTxt')) return clearInterval(S.factTimer); showFact(1); }, 7000); };
    showFact(0); restartFacts();
    observeReveal(main);
  }
  const SHOWCASE = ['toalha', 'baloes', 'arco_iris', 'ima_tubo', 'correr_chuva', 'orbitas', 'magnus', 'bohr'];
  const CAT_ICON = { 1: '🏠', 2: '🏎️', 3: '⚡', 4: '🌈', 5: '🔥', 6: '🪐', 7: '⚛️' };
  let revealIO = null;
  function observeReveal(root) {
    if (revealIO) revealIO.disconnect();
    if (!('IntersectionObserver' in window)) { $$('.reveal', root).forEach(e => e.classList.add('in')); return; }
    revealIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); revealIO.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    $$('.reveal', root).forEach(e => revealIO.observe(e));
  }
  const TOOLS = [
    ['resolvedor', '🧮', 'Resolvedor de fórmulas', `${FORMULAS.length} equações; isole qualquer variável`],
    ['calculadora', '🖩', 'Calculadora científica', 'Com constantes físicas embutidas'],
    ['conversor', '⇄', 'Conversor de unidades', `${Object.keys(UNITS).length} grandezas, de nanômetros a anos-luz`],
    ['dados', '📈', 'Laboratório de dados', 'Ajuste de curvas, R² e incertezas'],
    ['tabelas', '📋', 'Constantes & tabelas', 'CODATA, Sistema Solar, materiais, prefixos'],
    ['glossario', '📖', 'Glossário', `${GLOSSARY.length} termos explicados de forma simples`],
    ['desafios', '🎯', 'Desafios', 'Perguntas geradas a partir das simulações'],
    ['curiosidades', '❓', 'Por quê? Curiosidades', `${CURIOS.length} perguntas do dia a dia com a conta feita`],
    ['truques', '🎩', 'Truques de física', `${TRICKS.length} mágicas de mesa com o segredo explicado`],
    ['parque', '🎪', 'Parque da Física', 'Solte bolas, desenhe rampas e mude de planeta'],
    ['casa', '🏠', 'Conta da casa', 'Monte sua conta de luz e ache o vilão'],
    ['experimentos', '🧪', 'Experimentos em casa', `${EXPERIMENTS.length} roteiros com materiais simples`],
    ['sensores', '📡', 'Laboratório de bolso', 'Nível, pulo, reflexo, pulso, som e mais'],
    ['mitos', '🕵️', 'Mito ou verdade', `${MYTHS.length} afirmações para desmentir ou confirmar`],
    ['trilhas', '🥾', 'Trilhas', `${ROUTES.length} caminhos temáticos de estudo`],
    ['conquistas', '🏅', 'Conquistas', 'XP, nível e medalhas']
  ];

  /* ================= BIBLIOTECA ================= */
  function viewLibrary(main) {
    main.innerHTML = `<section class="band"><h1 class="page-t">Biblioteca de simulações</h1>
      <div class="filters"><input id="libQ" class="inp" type="search" placeholder="Buscar por tema, ex.: luz, carro, órbita…" value="${esc(S.libQuery)}" aria-label="Buscar módulos">
      <div class="chips" id="libLvl">${[['all', 'Todos os níveis'], ['1', '🧒 Iniciante'], ['2', '🎓 Estudante'], ['3', '🔬 Avançado']].map(([k, l]) => `<button class="chip${S.libLevel === k ? ' on' : ''}" data-k="${k}">${l}</button>`).join('')}</div>
      <div class="chips" id="libCat"><button class="chip${!S.libCat ? ' on' : ''}" data-k="0">Todas as áreas</button>${Object.entries(CATEGORIES).map(([k, c]) => `<button class="chip${S.libCat === +k ? ' on' : ''}" data-k="${k}" style="--c:${c.color}">${c.short}</button>`).join('')}</div></div>
      <div class="grid" id="libGrid"></div></section>`;
    const draw = () => {
      const q = norm(S.libQuery);
      const list = FV.modules.filter(m => (!S.libCat || m.cat === S.libCat) && (S.libLevel === 'all' || String(m.level) === S.libLevel) && (!q || haystack(m).includes(q)));
      $('#libGrid').innerHTML = list.map(moduleCard).join('') || '<p class="empty">Nenhum módulo com esses filtros.</p>';
    };
    $('#libQ').oninput = e => { S.libQuery = e.target.value; draw(); };
    $('#libLvl').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; S.libLevel = b.dataset.k; $$('#libLvl .chip').forEach(x => x.classList.toggle('on', x === b)); draw(); };
    $('#libCat').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; S.libCat = +b.dataset.k; $$('#libCat .chip').forEach(x => x.classList.toggle('on', x === b)); draw(); };
    draw();
  }

  /* ================= MÓDULO ================= */
  function viewModule(m, main) {
    S.mod = m; S.tab = store.profile === 'expert' ? 'grafico' : 'entenda'; S.tier = null;
    const c = CATEGORIES[m.cat];
    document.documentElement.style.setProperty('--accent', c.color);
    document.documentElement.style.setProperty('--accent-ink', c.ink);
    if (!store.visited[m.id]) { store.visited[m.id] = Date.now(); addXP(5); }
    store.last = m.id; save();
    const same = FV.modules.filter(x => x.cat === m.cat && x.id !== m.id), at = FV.modules.indexOf(m);
    const related = same.slice().sort((a, b) => ((FV.modules.indexOf(a) - at + 999) % 999) - ((FV.modules.indexOf(b) - at + 999) % 999)).slice(0, 6), why = CURIOS.filter(x => x.mod === m.id);
    main.innerHTML = `
    <article class="mod" style="--c:${c.color}">
      <header class="mod-head">
        <span class="mh-wm" aria-hidden="true">${m.icon}</span>
        <div class="crumbs"><a href="#biblioteca">Biblioteca</a><span>›</span><span class="cat-chip">${esc(c.name)}</span><span class="lvl-chip">${LEVELS[m.level].icon} ${LEVELS[m.level].name}</span></div>
        <div class="mh-row"><h1>${m.icon} ${esc(m.title)}</h1>
          <div class="acts">
            <button class="ibtn" id="bFav" aria-pressed="${store.fav.includes(m.id)}" title="Favoritar">${store.fav.includes(m.id) ? '★' : '☆'}<span> Favorito</span></button>
            <button class="ibtn" id="bCopy" title="Copiar entradas e resultados">⧉<span> Copiar resultados</span></button>
            ${m.tone ? '<button class="ibtn keep" id="bTone" title="Ouvir a frequência calculada">🔊<span> Ouvir este som</span></button>' : ''}
            <button class="ibtn" id="bLink" title="Copiar link deste módulo">🔗<span> Link</span></button>
            <button class="ibtn" id="bReset" title="Voltar aos valores padrão">↺<span> Padrão</span></button>
          </div></div>
        <p class="sub">${esc(m.subtitle)}</p>
        ${m.tryIt ? `<p class="tryit"><b>Experimente:</b> ${esc(m.tryIt)}</p>` : ''}
      </header>
      <div class="presets" id="presets"></div>
      <div class="work">
        <div class="screen">
          <div class="scr-bar"><span class="live"><i></i>Simulação ao vivo</span>
            <span class="scr-ctl"><button class="sbtn" id="bPlay" aria-label="Pausar">❚❚</button>
            <select id="selSpeed" class="sel-mini" aria-label="Velocidade da animação"><option value="0.25">0,25×</option><option value="0.5">0,5×</option><option value="1" selected>1×</option><option value="2">2×</option></select>
            <button class="sbtn" id="bFull" aria-label="Tela cheia">⛶</button></span></div>
          <div class="scr-wrap" id="scrWrap"><canvas id="sim"></canvas></div>
        </div>
        <div class="controls"><div id="ctrls"></div><div class="alert" id="alert" role="status"></div></div>
      </div>
      <div class="results" id="results" aria-live="polite"></div>
      <div class="scale" id="scale"></div>
      <div class="tabs" role="tablist">
        <button role="tab" data-t="entenda">📘 Entenda</button><button role="tab" data-t="grafico">📈 Gráfico</button><button role="tab" data-t="desafio">🎯 Desafio</button>
      </div>
      <div class="tabpanel" id="tabpanel"></div>
      ${why.length ? `<section class="related"><h2>Isso explica…</h2><div class="curs" id="modCur">${why.map(x => extra.curioCard(x)).join('')}</div></section>` : ''}
      ${related.length ? `<section class="related"><h2>Mais em ${esc(c.name)}</h2><div class="grid">${related.map(moduleCard).join('')}</div></section>` : ''}
    </article>`;
    renderPresets(); renderControls(); update();
    if (why.length) extra.wireCurios($('#modCur'));
    if (m.tone) $('#bTone').onclick = () => { const f = m.tone(valuesFor(m)); if (!FV.audio.beep(f)) toast(`${fmtNum(f, 0)} Hz: fora do que o alto-falante toca`); };
    $('#bFav').onclick = () => { const i = store.fav.indexOf(m.id); i >= 0 ? store.fav.splice(i, 1) : store.fav.push(m.id); checkAch(); save(); $('#bFav').innerHTML = `${i >= 0 ? '☆' : '★'}<span> Favorito</span>`; $('#bFav').setAttribute('aria-pressed', String(i < 0)); renderSidebar(); };
    $('#bCopy').onclick = () => copyText(summaryText(), 'Resultados copiados!');
    $('#bLink').onclick = () => copyText(location.href.split('#')[0] + '#' + hashOf(m.id), 'Link copiado!');
    $('#bReset').onclick = () => { delete store.values[m.id]; delete S.vals[m.id]; save(); renderControls(); update(); toast('Valores padrão restaurados'); };
    $('#bPlay').onclick = () => { S.playing = !S.playing; $('#bPlay').textContent = S.playing ? '❚❚' : '▶'; $('#bPlay').setAttribute('aria-label', S.playing ? 'Pausar' : 'Continuar'); };
    $('#selSpeed').value = String(S.speed); $('#selSpeed').onchange = e => { S.speed = +e.target.value; };
    $('#bFull').onclick = () => { const el = $('.screen'); try { (document.fullscreenElement ? document.exitFullscreen() : el.requestFullscreen()).catch(() => toast('Tela cheia indisponível aqui')); } catch (e) { toast('Tela cheia indisponível aqui'); } };
    $$('.tabs [data-t]').forEach(b => b.onclick = () => { S.tab = b.dataset.t; renderTabPanel(); });
    startScreen(m);
  }

  function renderPresets() {
    const m = S.mod, mine = store.saved[m.id] || [];
    $('#presets').innerHTML = `<span class="pl">Cenários:</span>` + m.presets.map((p, i) => `<button class="chip" data-p="${i}">${esc(p.name)}</button>`).join('') +
      mine.map((p, i) => `<span class="chip mine"><button data-s="${i}">⭐ ${esc(p.name)}</button><button class="x" data-del="${i}" aria-label="Apagar cenário ${esc(p.name)}">×</button></span>`).join('') +
      `<form class="savef" id="saveF"><input class="inp sm" id="saveN" maxlength="40" placeholder="Nome do seu cenário" aria-label="Nome do cenário"><button class="chip add">+ Salvar atual</button></form>`;
    $('#presets').onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.p !== undefined) { Object.assign(valuesFor(m), m.presets[+b.dataset.p].values); persist(); renderControls(); update(); }
      else if (b.dataset.s !== undefined) { Object.assign(valuesFor(m), mine[+b.dataset.s].values); persist(); renderControls(); update(); }
      else if (b.dataset.del !== undefined) { mine.splice(+b.dataset.del, 1); save(); renderPresets(); }
    };
    $('#saveF').onsubmit = e => {
      e.preventDefault(); const name = $('#saveN').value.trim() || `Cenário ${mine.length + 1}`;
      (store.saved[m.id] = mine).push({ name, values: { ...valuesFor(m) } }); checkAch(); save(); renderPresets(); toast('Cenário salvo neste navegador');
    };
  }
  function persist() { store.values[S.mod.id] = { ...valuesFor(S.mod) }; save(); }

  function renderControls() {
    const m = S.mod, v = valuesFor(m);
    $('#ctrls').innerHTML = m.controls.map(c => {
      if (c.type === 'select') return `<div class="ctl"><label class="cl" for="c_${c.key}">${esc(c.label)}</label><select class="inp" id="c_${c.key}" data-k="${c.key}">${c.options.map(o => `<option value="${esc(o.value)}"${String(v[c.key]) === String(o.value) ? ' selected' : ''}>${esc(o.label)}</option>`).join('')}</select></div>`;
      return `<div class="ctl"><div class="ct"><label class="cl" for="n_${c.key}">${esc(c.label)}</label><span class="nw"><input class="num" type="number" id="n_${c.key}" data-n="${c.key}" value="${v[c.key]}" min="${c.min}" max="${c.max}" step="any"><span class="u">${esc(c.unit || '')}</span></span></div>
        <input type="range" data-r="${c.key}" value="${v[c.key]}" min="${c.min}" max="${c.max}" step="${c.step}" aria-label="${esc(c.label)}"></div>`;
    }).join('');
    const box = $('#ctrls');
    const fill = r => r.style.setProperty('--p', `${clamp((r.value - r.min) / (r.max - r.min) * 100, 0, 100)}%`);
    $$('input[type=range]', box).forEach(fill);
    box.oninput = e => {
      const t = e.target, k = t.dataset.r || t.dataset.n; if (!k) return;
      const n = parseFloat(String(t.value).replace(',', '.')); if (!isFinite(n)) return;
      v[k] = n;
      if (t.dataset.r) { fill(t); const ni = $(`[data-n="${k}"]`, box); if (ni) ni.value = n; } else { const ri = $(`[data-r="${k}"]`, box); if (ri) { ri.value = n; fill(ri); } }
      persist(); update();
    };
    box.onchange = e => { const k = e.target.dataset.k; if (!k) return; const raw = e.target.value; v[k] = isNaN(Number(raw)) ? raw : Number(raw); persist(); update(); };
  }

  function update() {
    const m = S.mod, v = valuesFor(m);
    const out = safeCompute(m, v);
    if (!out) { $('#results').innerHTML = '<p class="empty">Não foi possível calcular com esses valores.</p>'; return; }
    S.out = out; S.anim = out.anim || {};
    const al = $('#alert'); al.textContent = out.alert || out.aviso || ''; al.classList.toggle('show', !!al.textContent);
    const prev = $$('#results .rv').map(e => e.textContent);
    $('#results').innerHTML = out.results.map((r, i) => `<div class="res${r.primary ? ' pri' : ''}"><div class="rl">${esc(r.label)}</div><div class="rv${prev.length && prev[i] !== r.value ? ' pop' : ''}">${esc(r.value)}</div><div class="rs">${esc(r.sub || '')}</div></div>`).join('');
    $('#scale').innerHTML = `<b>Na vida real</b><p>${out.scale || ''}</p>`;
    if (S.tab !== 'desafio') renderTabPanel();
  }

  function summaryText() {
    const m = S.mod, v = valuesFor(m), out = S.out;
    const ins = m.controls.map(c => { const val = c.type === 'select' ? (c.options.find(o => String(o.value) === String(v[c.key])) || {}).label : `${v[c.key]} ${c.unit || ''}`; return `• ${c.label}: ${val}`; }).join('\n');
    const outs = out.results.map(r => `• ${r.label}: ${r.value}${r.sub ? ` (${r.sub})` : ''}`).join('\n');
    return `${m.title} — Física Don Viva\n\nEntradas:\n${ins}\n\nResultados:\n${outs}\n\nFórmulas:\n${out.tech.formula}\n\nPasso a passo:\n${out.tech.steps}`;
  }

  /* ---------- Abas: Entenda / Gráfico / Desafio ---------- */
  function renderTabPanel() {
    if (!S.mod) return;
    $$('.tabs [data-t]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.t === S.tab)));
    const p = $('#tabpanel');
    if (S.tab === 'entenda') renderExplain(p);
    else if (S.tab === 'grafico') renderGraph(p);
    else renderQuiz(p, () => S.mod, false);
  }
  function renderExplain(p) {
    const out = S.out, m = S.mod; if (!out) return;
    const tier = S.tier || PROFILE_TIER[store.profile] || 'formula';
    const expert = out.expert || m.expert;
    const body = tier === 'easy' ? `<p class="easy">${out.simple}</p>`
      : tier === 'formula' ? `<div class="fgrid"><div><h4>Fórmulas</h4><pre class="formula">${esc(out.tech.formula)}</pre></div><div><h4>Com os seus números</h4><pre class="formula steps">${esc(out.tech.steps)}</pre></div></div><div class="consts">${(out.tech.consts || []).map(c => `<span>${esc(c)}</span>`).join('')}</div>`
      : `${expert ? `<p class="adv">${expert}</p>` : '<p class="adv">Este módulo ainda não tem nota avançada.</p>'}<pre class="formula">${esc(out.tech.formula)}</pre>`;
    p.innerHTML = `<div class="tiers" role="group" aria-label="Nível da explicação">${[['easy', '🧒 Fácil'], ['formula', '📐 Fórmulas'], ['adv', '🔬 Avançado']].map(([k, l]) => `<button data-tier="${k}" aria-pressed="${k === tier}">${l}</button>`).join('')}</div>${body}`;
    $$('[data-tier]', p).forEach(b => b.onclick = () => { S.tier = b.dataset.tier; renderExplain(p); });
  }

  /* Gráfico de sensibilidade: varre um controle e plota um resultado. */
  function renderGraph(p) {
    const m = S.mod, ranges = m.controls.filter(c => c.type !== 'select');
    const outs = (S.out.results || []).map((r, i) => ({ r, i, p: parseResult(r) })).filter(x => x.p);
    if (!ranges.length || !outs.length) { p.innerHTML = '<p class="empty">Este módulo não tem grandezas numéricas para traçar.</p>'; return; }
    if (!S.gx || !ranges.find(c => c.key === S.gx) || S.gmod !== m.id) { S.gx = ranges[0].key; S.gy = (outs.find(o => o.r.primary) || outs[0]).i; S.gmod = m.id; }
    if (!outs.find(o => o.i === S.gy)) S.gy = outs[0].i;
    p.innerHTML = `<div class="gctl"><label>Eixo x <select class="inp" id="gx">${ranges.map(c => `<option value="${c.key}"${c.key === S.gx ? ' selected' : ''}>${esc(c.label)}</option>`).join('')}</select></label>
      <label>Eixo y <select class="inp" id="gy">${outs.map(o => `<option value="${o.i}"${o.i === S.gy ? ' selected' : ''}>${esc(o.r.label)}</option>`).join('')}</select></label>
      <span class="ghint">Varre o eixo x mantendo os outros controles fixos. Toque ou passe o mouse para ler valores.</span></div>
      <div class="fig"><canvas id="gcan"></canvas><div class="gtip" id="gtip"></div></div>`;
    $('#gx').onchange = e => { S.gx = e.target.value; drawGraph(); };
    $('#gy').onchange = e => { S.gy = +e.target.value; drawGraph(); };
    drawGraph();
  }
  function drawGraph() {
    const can = $('#gcan'); if (!can) return;
    const m = S.mod, v = valuesFor(m), c = m.controls.find(x => x.key === S.gx);
    const N = 120, pts = [];
    let unit = '';
    for (let i = 0; i <= N; i++) {
      const x = c.min + (c.max - c.min) * i / N, o = safeCompute(m, { ...v, [c.key]: x });
      const pr = o && o.results && parseResult(o.results[S.gy]);
      if (pr && isFinite(pr.n)) { pts.push([x, pr.n]); unit = pr.unit; }
    }
    const fig = can.parentElement, W = fig.clientWidth, H = fig.clientHeight, dpr = window.devicePixelRatio || 1;
    can.width = W * dpr; can.height = H * dpr; const g = can.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    const ink = cssVar('--ink'), mut = cssVar('--muted'), line = cssVar('--line'), acc = cssVar('--accent');
    if (pts.length < 2) { g.fillStyle = mut; g.font = '14px sans-serif'; g.fillText('Sem dados válidos nesse intervalo.', 20, 30); return; }
    const ys = pts.map(p => p[1]), ymin0 = Math.min(...ys), ymax0 = Math.max(...ys);
    const logY = ymin0 > 0 && ymax0 / ymin0 > 1e3, logX = c.min > 0 && c.max / c.min > 1e3 && /log/.test(c.unit || '') === false;
    const fy = y => logY ? Math.log10(y) : y, fx = x => logX ? Math.log10(x) : x;
    let ymin = fy(ymin0), ymax = fy(ymax0); if (ymax - ymin < 1e-12) { ymax += 1; ymin -= 1; } const pad = (ymax - ymin) * 0.08; ymin -= pad; ymax += pad;
    const xmin = fx(c.min), xmax = fx(c.max), L = W < 520 ? 52 : 74, R = 16, T = 14, B = 40;
    const X = x => L + (fx(x) - xmin) / (xmax - xmin) * (W - L - R), Y = y => T + (1 - (fy(y) - ymin) / (ymax - ymin)) * (H - T - B);
    g.strokeStyle = line; g.lineWidth = 1; g.fillStyle = mut; g.font = '12px system-ui, sans-serif';
    const ticks = W < 520 ? 3 : 5;
    for (let i = 0; i <= ticks; i++) {
      const yv = ymin + (ymax - ymin) * i / ticks, py = T + (1 - i / ticks) * (H - T - B);
      g.beginPath(); g.moveTo(L, py); g.lineTo(W - R, py); g.stroke(); g.textAlign = 'right'; g.fillText(fmtSig(logY ? 10 ** yv : yv, 3), L - 6, py + 4);
      const xv = xmin + (xmax - xmin) * i / ticks, px = L + i / ticks * (W - L - R); g.textAlign = 'center'; g.fillText(fmtSig(logX ? 10 ** xv : xv, 3), px, H - B + 16);
    }
    g.fillStyle = ink; g.textAlign = 'center'; g.fillText(`${c.label}${c.unit ? ' (' + c.unit + ')' : ''}${logX ? ' — escala log' : ''}`, L + (W - L - R) / 2, H - 6);
    g.strokeStyle = acc; g.lineWidth = 2.5; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y))); g.stroke();
    const cur = safeCompute(m, v), cp = cur && parseResult(cur.results[S.gy]);
    if (cp) { g.fillStyle = acc; g.beginPath(); g.arc(X(v[c.key]), Y(cp.n), 6, 0, 7); g.fill(); g.strokeStyle = cssVar('--bg'); g.lineWidth = 2; g.stroke(); }
    g.fillStyle = mut; g.textAlign = 'left'; g.fillText(`${S.out.results[S.gy].label}${unit ? ' (' + unit + ')' : ''}${logY ? ' — escala log' : ''}`, L + 4, T + 12);
    const tip = $('#gtip');
    can.onpointermove = can.onpointerdown = e => {
      const rect = can.getBoundingClientRect(), mx = e.clientX - rect.left; if (mx < L || mx > W - R) { tip.style.opacity = 0; return; }
      const best = pts.reduce((a, p) => Math.abs(X(p[0]) - mx) < Math.abs(X(a[0]) - mx) ? p : a);
      tip.style.opacity = 1; tip.style.left = Math.min(W - 150, X(best[0]) + 10) + 'px'; tip.style.top = Math.max(0, Y(best[1]) - 40) + 'px';
      tip.textContent = `x = ${fmtSig(best[0], 4)} ${c.unit || ''} → y = ${fmtSig(best[1], 4)} ${unit}`;
    };
    can.onpointerleave = () => { tip.style.opacity = 0; };
  }

  /* ---------- Gerador de desafios ---------- */
  function niceValue(c) {
    const raw = c.min + Math.random() * (c.max - c.min);
    let v = Number(raw.toPrecision(2)); v = Math.round(v / c.step) * c.step;
    const dec = (String(c.step).split('.')[1] || '').length; v = Number(clamp(v, c.min, c.max).toFixed(dec));
    return v;
  }
  function makeQuestion(m) {
    for (let a = 0; a < 25; a++) {
      const v = {}; m.controls.forEach(c => { v[c.key] = c.default; });
      if (m.presets.length && Math.random() < 0.35) Object.assign(v, pick(m.presets).values);
      const ranges = shuffle(m.controls.filter(c => c.type !== 'select')).slice(0, 2);
      ranges.forEach(c => { if (!/log/.test(c.unit || '')) v[c.key] = niceValue(c); });
      m.controls.filter(c => c.type === 'select').forEach(c => { if (Math.random() < 0.4) v[c.key] = pick(c.options).value; });
      const out = safeCompute(m, v); if (!out || out.alert) continue;
      const cand = [...out.results].sort((x, y) => (y.primary ? 1 : 0) - (x.primary ? 1 : 0)).map(r => ({ r, p: parseResult(r) })).find(x => x.p && isFinite(x.p.n) && x.p.n !== 0);
      if (!cand) continue;
      const right = fmtOpt(cand.p.n, cand.p);
      const opts = [right];
      for (const f of shuffle([2, 0.5, 4, 0.25, 3, 1 / 3, 1.5, 2 / 3, 10, 0.1, Math.PI, 1 / Math.PI])) { const s = fmtOpt(cand.p.n * f, cand.p); if (!opts.includes(s)) opts.push(s); if (opts.length === 4) break; }
      if (opts.length < 4) continue;
      shuffle(opts);
      return { m, v, out, r: cand.r, opts, right };
    }
    return null;
  }
  function describe(m, v) {
    return m.controls.map(c => c.type === 'select' ? `<li>${esc(c.label)}: <b>${esc((c.options.find(o => String(o.value) === String(v[c.key])) || {}).label || v[c.key])}</b></li>` : `<li>${esc(c.label)}: <b>${esc(fmtNum(v[c.key], 4))} ${esc(c.unit || '')}</b></li>`).join('');
  }
  function renderQuiz(box, getMod, multi, round) {
    const m = getMod(); const q = m && makeQuestion(m);
    if (!q) { box.innerHTML = '<p class="empty">Este módulo não gera desafios numéricos. Tente outro!</p>'; return; }
    box.innerHTML = `<div class="quiz">${multi ? `<div class="q-mod">${m.icon} ${esc(m.title)} <a href="#${hashOf(m.id)}">abrir simulação</a>${round ? ` <span class="q-prog">Pergunta ${round.i + 1}/${round.n} · ${round.ok} acertos</span>` : ''}</div>` : ''}
      <p class="q-t">Com estes dados:</p><ul class="q-given">${describe(m, q.v)}</ul>
      <p class="q-t">Quanto vale <b>${esc(q.r.label)}</b>?</p>
      <div class="q-opts">${q.opts.map(o => `<button class="q-o">${esc(o)}</button>`).join('')}</div><div class="q-fb" aria-live="polite"></div></div>`;
    $$('.q-o', box).forEach(b => b.onclick = () => {
      const ok = b.textContent === q.right; store.quiz.total++;
      if (ok) { const rc = b.getBoundingClientRect(); confetti(rc.left + rc.width / 2, rc.top + rc.height / 2); store.quiz.ok++; store.quiz.streak++; store.quiz.best = Math.max(store.quiz.best, store.quiz.streak); addXP(10 + Math.min(10, (store.quiz.streak - 1) * 2)); }
      else { store.quiz.streak = 0; save(); }
      if (round) { round.i++; if (ok) round.ok++; }
      $$('.q-o', box).forEach(x => { x.disabled = true; if (x.textContent === q.right) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
      const last = round && round.i >= round.n;
      $('.q-fb', box).innerHTML = `<p class="${ok ? 'ok' : 'no'}">${ok ? `Isso! +${10 + Math.min(10, (store.quiz.streak - 1) * 2)} XP · sequência de ${store.quiz.streak}` : `Quase! A resposta certa é <b>${esc(q.right)}</b>.`}</p>
        <details${ok ? '' : ' open'}><summary>Ver a resolução</summary><pre class="formula">${esc(q.out.tech.formula)}</pre><pre class="formula steps">${esc(q.out.tech.steps)}</pre></details>
        ${last ? `<p class="q-end">Rodada concluída: <b>${round.ok}/${round.n}</b> acertos.</p><button class="btn" id="qAgain">Nova rodada</button>` : '<button class="btn" id="qNext">Próxima pergunta →</button>'}`;
      const nx = $('#qNext', box); if (nx) nx.onclick = () => renderQuiz(box, multi ? getMod.next || getMod : getMod, multi, round);
      const ag = $('#qAgain', box); if (ag) ag.onclick = () => { round.i = 0; round.ok = 0; renderQuiz(box, getMod, multi, round); };
    });
  }

  /* ---------------- Tela de simulação ---------------- */
  let screen = null, screenRO = null, hero = null, heroRO = null;
  function fitCanvas(can) { const r = can.parentElement.getBoundingClientRect(), dpr = window.devicePixelRatio || 1; can.width = Math.max(1, Math.floor(r.width * dpr)); can.height = Math.max(1, Math.floor(r.height * dpr)); const c = can.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); return { w: r.width, h: r.height }; }
  function startScreen(m) {
    const can = $('#sim'); screen = { can, ctx: can.getContext('2d'), m, size: fitCanvas(can) };
    screenRO = new ResizeObserver(() => { if (screen) screen.size = fitCanvas(can); if (S.tab === 'grafico') drawGraph(); });
    screenRO.observe(can.parentElement);
  }
  let minis = [], miniRO = null;
  function stopScreen() {
    if (screenRO) screenRO.disconnect(); screenRO = null; screen = null;
    if (heroRO) heroRO.disconnect(); heroRO = null; hero = null;
    if (miniRO) miniRO.disconnect(); miniRO = null; minis = [];
  }
  function startHero(can) { hero = { can, ctx: can.getContext('2d'), size: fitCanvas(can) }; heroRO = new ResizeObserver(() => { if (hero) hero.size = fitCanvas(can); }); heroRO.observe(can.parentElement); }
  /* Miniaturas: desenham o módulo real numa “tela virtual” de 480 px de largura, reduzida. */
  function startMini(can, m) {
    if (!m) return;
    const v = {}; m.controls.forEach(c => { v[c.key] = c.default; });
    const pr = (m.presets || []).find(p => p.name === MINI_PRESET[m.id]); if (pr) Object.assign(v, pr.values);
    const out = safeCompute(m, v), mi = { can, ctx: can.getContext('2d'), m, d: (out && out.anim) || {}, size: fitCanvas(can), vis: true };
    minis.push(mi);
    if (!miniRO) miniRO = new ResizeObserver(es => es.forEach(e => { const x = minis.find(k => k.can.parentElement === e.target); if (x) x.size = fitCanvas(x.can); }));
    miniRO.observe(can.parentElement);
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { mi.vis = es[0].isIntersecting; }).observe(can);
  }
  const STARS = Array.from({ length: 170 }, (_, i) => ({ x: (Math.sin(i * 12.9898) * 43758.5453) % 1, y: (Math.sin(i * 78.233) * 12345.678) % 1, r: 0.5 + (i % 5) * 0.35, ph: i * 1.7, sp: 0.6 + (i % 7) * 0.25 })).map(s => ({ ...s, x: Math.abs(s.x), y: Math.abs(s.y) }));
  const PLANETS = [[0.42, 1.9, '#9aa4b2', 4, 0], [0.62, 1.35, '#e8a33d', 6.5, 0], [0.8, 1.0, '#3b82f6', 7.5, 0], [1.02, 0.72, '#e2583e', 6, 0], [1.32, 0.45, '#d9b46a', 11, 1]];
  function drawHero(ctx, w, h, t) {
    ctx.clearRect(0, 0, w, h);
    STARS.forEach(s => { const a = 0.25 + 0.75 * Math.abs(Math.sin(t * s.sp + s.ph)); ctx.fillStyle = `rgba(255,255,255,${a * 0.9})`; ctx.beginPath(); ctx.arc(s.x * w, s.y * h, s.r, 0, 7); ctx.fill(); });
    const sp = (t % 7) / 7; if (sp < 0.14) { const p = sp / 0.14, sx = w * (0.15 + p * 0.5), sy = h * (0.08 + p * 0.25); const g = ctx.createLinearGradient(sx - 90, sy - 45, sx, sy); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, `rgba(255,255,255,${0.9 * (1 - p)})`); ctx.strokeStyle = g; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sx - 90, sy - 45); ctx.lineTo(sx, sy); ctx.stroke(); }
    const wide = w >= 900, cx = wide ? w * 0.74 : w * 0.5, cy = wide ? h * 0.48 : h - Math.min(170, h * 0.3), R = wide ? Math.min(h * 0.4, w * 0.2) : Math.min(w * 0.36, 125), tilt = -0.32, sq = 0.42;
    const pos = (k, a) => { const ex = Math.cos(a) * R * k * 1.15, ey = Math.sin(a) * R * k * sq; return [cx + ex * Math.cos(tilt) - ey * Math.sin(tilt), cy + ex * Math.sin(tilt) + ey * Math.cos(tilt), Math.sin(a)]; };
    // órbitas
    PLANETS.forEach(([k]) => { ctx.strokeStyle = 'rgba(255,255,255,.11)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(cx, cy, R * k * 1.15, R * k * sq, tilt, 0, 7); ctx.stroke(); });
    const drawPlanet = ([k, spd, col, rad, ring], front) => {
      const a = t * spd * 0.45 + k * 4, [x, y, z] = pos(k, a); if ((z > 0) !== front) return;
      for (let j = 1; j <= 18; j++) { const [tx, ty] = pos(k, a - j * 0.05); ctx.fillStyle = col; ctx.globalAlpha = 0.35 * (1 - j / 18); ctx.beginPath(); ctx.arc(tx, ty, rad * 0.45, 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1; const sc = 0.85 + 0.25 * (z + 1) / 2, r = rad * sc;
      const g = ctx.createRadialGradient(x - (x - cx) * 0.02 - r * 0.3, y - r * 0.3, r * 0.1, x, y, r); g.addColorStop(0, '#ffffff'); g.addColorStop(0.25, col); g.addColorStop(1, '#0b1020');
      if (ring) { ctx.strokeStyle = 'rgba(230,210,160,.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y, r * 2.1, r * 0.6, -0.4, Math.PI, 2 * Math.PI); ctx.stroke(); }
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
      if (ring) { ctx.beginPath(); ctx.ellipse(x, y, r * 2.1, r * 0.6, -0.4, 0, Math.PI); ctx.stroke(); }
    };
    PLANETS.forEach(p => drawPlanet(p, false));
    // Sol com coroa pulsante
    const pulse = 1 + Math.sin(t * 1.3) * 0.04, sr = R * 0.2;
    const halo = ctx.createRadialGradient(cx, cy, sr * 0.2, cx, cy, sr * 3.6 * pulse); halo.addColorStop(0, 'rgba(255,214,120,.55)'); halo.addColorStop(0.35, 'rgba(255,150,60,.18)'); halo.addColorStop(1, 'rgba(255,120,40,0)');
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(cx, cy, sr * 3.6 * pulse, 0, 7); ctx.fill();
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(t * 0.08);
    for (let i = 0; i < 24; i++) { ctx.rotate(Math.PI / 12); ctx.strokeStyle = `rgba(255,200,90,${0.18 + 0.12 * Math.sin(t * 2 + i)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sr * 1.15, 0); ctx.lineTo(sr * (1.6 + 0.25 * Math.sin(t * 1.7 + i * 1.3)), 0); ctx.stroke(); }
    ctx.restore();
    const core = ctx.createRadialGradient(cx - sr * 0.3, cy - sr * 0.3, sr * 0.1, cx, cy, sr); core.addColorStop(0, '#fffbe8'); core.addColorStop(0.5, '#ffd25a'); core.addColorStop(1, '#f08a24');
    ctx.fillStyle = core; ctx.beginPath(); ctx.arc(cx, cy, sr, 0, 7); ctx.fill();
    PLANETS.forEach(p => drawPlanet(p, true));
    // onda do espectro visível
    const by = h - 22;
    for (let x = 0; x < w; x += 3) { const f = x / w, y1 = by + Math.sin(x * 0.03 - t * 2.4) * 9 * Math.sin(f * Math.PI), y2 = by + Math.sin((x + 3) * 0.03 - t * 2.4) * 9 * Math.sin((x + 3) / w * Math.PI); ctx.strokeStyle = wavelengthToRGB(400 + 300 * f); ctx.globalAlpha = 0.75; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x + 3, y2); ctx.stroke(); }
    ctx.globalAlpha = 1;
  }
  const MINI_W = 480, MINI_PRESET = { orbitas: 'Satélite GPS' };
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.1, (now - S.lastNow) / 1000); S.lastNow = now;
    if (document.hidden) return;
    if (S.playing && !reduceMotion) S.simT += dt * S.speed; else if (S.playing && reduceMotion) S.simT += dt * S.speed * 0.25;
    if (screen && screen.size.w > 0) { try { screen.m.draw(screen.ctx, screen.size.w, screen.size.h, S.simT, S.anim); } catch (e) { /* mantém a interface viva */ } }
    if (hero && hero.size.w > 0) drawHero(hero.ctx, hero.size.w, hero.size.h, S.simT);
    const dpr = window.devicePixelRatio || 1;
    minis.forEach(mi => {
      if (!mi.vis || mi.size.w <= 0) return;
      const s = mi.size.w / MINI_W; mi.ctx.setTransform(dpr * s, 0, 0, dpr * s, 0, 0);
      try { mi.m.draw(mi.ctx, MINI_W, mi.size.h / s, S.simT, mi.d); } catch (e) { /* ignora */ }
    });
  }

  /* ================= RESOLVEDOR ================= */
  const solverMem = {};
  function viewSolver(main) {
    const areas = [...new Set(FORMULAS.map(f => f.area))];
    main.innerHTML = `<section class="band"><h1 class="page-t">🧮 Resolvedor de fórmulas</h1><p class="lead">Escolha a equação, marque qual grandeza quer descobrir e preencha as outras. O resolvedor isola qualquer variável numericamente, mesmo as “difíceis” (dentro de raízes, senos, potências).</p>
      <div class="solver"><div class="sv-l"><label class="cl" for="fSel">Equação</label><select class="inp" id="fSel">${areas.map(a => `<optgroup label="${esc(a)}">${FORMULAS.map((f, i) => f.area === a ? `<option value="${i}">${esc(f.name)}</option>` : '').join('')}</optgroup>`).join('')}</select>
      <div class="f-big" id="fTxt"></div><div id="fVars"></div><p class="hint">Use ponto ou vírgula para decimais e “e” para potências de 10 (ex.: 6,67e-11).</p></div>
      <div class="sv-r" id="fOut" aria-live="polite"></div></div></section>`;
    const sel = $('#fSel'); sel.value = String(S.fIdx || 0);
    const draw = () => {
      const i = +sel.value; S.fIdx = i; const f = FORMULAS[i], mem = solverMem[i] || (solverMem[i] = { unk: (f.vars.find(x => x.def === null) || f.vars[0]).key, vals: Object.fromEntries(f.vars.map(x => [x.key, x.def])) });
      $('#fTxt').textContent = f.text;
      $('#fVars').innerHTML = f.vars.map(x => `<div class="fv${mem.unk === x.key ? ' unk' : ''}"><label class="radio"><input type="radio" name="unk" value="${x.key}"${mem.unk === x.key ? ' checked' : ''}> descobrir</label><label class="cl" for="fv_${x.key}">${esc(x.label)}${x.unit ? ` <small>(${esc(x.unit)})</small>` : ''}</label><input class="inp" id="fv_${x.key}" data-k="${x.key}" inputmode="decimal" value="${mem.unk === x.key ? '' : (mem.vals[x.key] ?? '')}"${mem.unk === x.key ? ' disabled placeholder="?"' : ''}></div>`).join('');
      solve();
    };
    const solve = () => {
      const f = FORMULAS[+sel.value], mem = solverMem[+sel.value], o = {};
      for (const x of f.vars) { if (x.key === mem.unk) continue; const n = parseFloat(String(mem.vals[x.key] ?? '').replace(',', '.')); if (!isFinite(n)) { $('#fOut').innerHTML = `<p class="empty">Preencha <b>${esc(x.label)}</b>.</p>`; return; } o[x.key] = n; }
      const u = f.vars.find(x => x.key === mem.unk);
      let roots = findRoots(x => f.f({ ...o, [mem.unk]: x }));
      if (u.unit === '°') roots = roots.filter(r => r >= -180 && r <= 180);
      const ref = Math.max(1, ...roots.filter(r => r >= 0).slice(0, 1).map(Math.abs));
      roots = roots.filter(r => Math.abs(r) <= 1e4 * ref);
      if (!roots.length) { $('#fOut').innerHTML = '<p class="empty">Sem solução real com esses valores. Confira os dados (ex.: ângulos impossíveis, raiz de número negativo).</p>'; return; }
      const best = roots.find(r => r >= 0) ?? roots[0];
      flag('solver');
      $('#fOut').innerHTML = `<div class="res pri big"><div class="rl">${esc(u.label)}</div><div class="rv">${esc(fmtNum(best, 4))} ${esc(u.unit || '')}</div><div class="rs">Valor bruto: ${best.toPrecision(10)}</div></div>
        ${roots.length > 1 ? `<p class="hint">Outras soluções: ${roots.filter(r => r !== best).slice(0, 4).map(r => esc(fmtNum(r, 4))).join(' · ')}</p>` : ''}
        <button class="btn ghost" id="fCopy">Copiar resultado</button>`;
      $('#fCopy').onclick = () => copyText(`${f.name}: ${f.text}\n${u.label} = ${best.toPrecision(8)} ${u.unit || ''}`);
    };
    sel.onchange = draw;
    $('#fVars').oninput = e => { const k = e.target.dataset.k; if (!k) return; solverMem[+sel.value].vals[k] = e.target.value; solve(); };
    $('#fVars').onchange = e => { if (e.target.name === 'unk') { const mem = solverMem[+sel.value]; mem.unk = e.target.value; draw(); } };
    draw();
  }
  function findRoots(g) {
    const xs = [0]; for (let e = -30; e <= 30; e += 0.1) { const x = 10 ** e; xs.push(x, -x); } xs.sort((a, b) => a - b);
    const roots = []; let px = xs[0], py = g(px);
    for (let i = 1; i < xs.length; i++) {
      const x = xs[i], y = g(x);
      if (isFinite(py) && isFinite(y)) {
        if (y === 0) roots.push(x);
        else if (py * y < 0) {
          let a = px, b = x, fa = py; for (let k = 0; k < 200; k++) { const mdl = (a + b) / 2, fm = g(mdl); if (!isFinite(fm)) break; if (fa * fm <= 0) b = mdl; else { a = mdl; fa = fm; } }
          const r = (a + b) / 2, fr = Math.abs(g(r)); if (isFinite(fr) && fr <= 1e-6 * (Math.abs(py) + Math.abs(y))) roots.push(r);
        }
      }
      px = x; py = y;
    }
    return roots.filter((r, i) => i === 0 || Math.abs(r - roots[i - 1]) > 1e-9 * Math.max(1, Math.abs(r)));
  }

  /* ================= CALCULADORA ================= */
  const CALC_K = { pi: Math.PI, e: Math.E, c: PHYS.c, G: PHYS.G, h: PHYS.h, hbar: PHYS.hbar, kB: PHYS.kB, NA: PHYS.NA, qe: PHYS.e, me: PHYS.me, mp: PHYS.mp, g0: PHYS.g, R: PHYS.R, k: PHYS.k, eps0: PHYS.eps0, mu0: PHYS.mu0, sigma: PHYS.sigma, ans: 0 };
  const calcHist = [];
  function calcEval(expr, deg) {
    const toR = x => deg ? x * Math.PI / 180 : x, fromR = x => deg ? x * 180 / Math.PI : x;
    const F = { sin: x => Math.sin(toR(x)), cos: x => Math.cos(toR(x)), tan: x => Math.tan(toR(x)), asin: x => fromR(Math.asin(x)), acos: x => fromR(Math.acos(x)), atan: x => fromR(Math.atan(x)), sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh, sqrt: Math.sqrt, cbrt: Math.cbrt, abs: Math.abs, exp: Math.exp, ln: Math.log, log: Math.log10, log2: Math.log2, floor: Math.floor, ceil: Math.ceil, round: Math.round, min: Math.min, max: Math.max, pow: Math.pow, hypot: Math.hypot, fact: n => { n = Math.round(n); if (n < 0 || n > 170) return NaN; let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; } };
    const re = /\s*(\d+\.?\d*(?:[eE][+-]?\d+)?|\.\d+(?:[eE][+-]?\d+)?|[A-Za-z_][A-Za-z_0-9]*|\*\*|[-+*/^(),])/y;
    let js = '', pos = 0; const src = expr.replace(/×/g, '*').replace(/÷/g, '/').replace(/π/g, 'pi');
    while (pos < src.length) {
      if (/\s/.test(src[pos])) { pos++; continue; }
      re.lastIndex = pos; const m = re.exec(src); if (!m) throw new Error(`Símbolo inesperado: “${src[pos]}”`);
      const t = m[1]; pos = re.lastIndex;
      if (/^[A-Za-z_]/.test(t)) { if (t in F) js += 'F.' + t; else if (t in CALC_K) js += 'K.' + t; else throw new Error(`Nome desconhecido: “${t}”`); }
      else js += t === '^' ? '**' : t;
    }
    if (!js) throw new Error('Digite uma expressão.');
    const val = new Function('F', 'K', `"use strict";return (${js});`)(F, CALC_K);
    if (typeof val !== 'number' || Number.isNaN(val)) throw new Error('Resultado indefinido.');
    return val;
  }
  function viewCalc(main) {
    main.innerHTML = `<section class="band"><h1 class="page-t">🖩 Calculadora científica</h1><p class="lead">Digite expressões com constantes físicas por nome. Exemplo: <code>G*5.97e24/6.371e6^2</code> dá a gravidade na Terra.</p>
      <div class="calc"><form id="cForm" class="c-row"><input class="inp mono" id="cIn" autocomplete="off" spellcheck="false" placeholder="ex.: sqrt(2*g0*30)" aria-label="Expressão"><button class="btn">=</button></form>
      <div class="c-row"><label class="radio"><input type="checkbox" id="cDeg" checked> ângulos em graus</label><span class="hint">Decimais com ponto; vírgula separa argumentos: max(2, 3).</span></div>
      <div class="c-out" id="cOut" aria-live="polite"></div>
      <div class="keys">${['sin(', 'cos(', 'tan(', 'asin(', 'sqrt(', 'ln(', 'log(', 'exp(', '^', '(', ')', 'pi', 'ans'].map(k => `<button class="key" data-ins="${k}">${k}</button>`).join('')}</div>
      <h3>Constantes disponíveis</h3><div class="consts">${Object.keys(CALC_K).map(k => `<button class="key" data-ins="${k}" title="${k === 'ans' ? 'último resultado' : fmtNum(CALC_K[k], 4)}">${k}</button>`).join('')}</div>
      <h3>Histórico</h3><ol class="hist" id="cHist"></ol></div></section>`;
    const inp = $('#cIn'), showHist = () => { $('#cHist').innerHTML = calcHist.map(([e, r]) => `<li><button class="link" data-e="${esc(e)}">${esc(e)}</button> = <b>${esc(fmtNum(r, 8))}</b></li>`).join('') || '<li class="empty">Vazio</li>'; };
    $('#cForm').onsubmit = e => {
      e.preventDefault();
      try { const r = calcEval(inp.value, $('#cDeg').checked); CALC_K.ans = r; calcHist.unshift([inp.value, r]); calcHist.splice(12); $('#cOut').innerHTML = `<span class="big-n">${esc(fmtNum(r, 8))}</span><small>${esc(String(r))}</small>`; showHist(); }
      catch (err) { $('#cOut').innerHTML = `<span class="err">${esc(err.message)}</span>`; }
    };
    main.onclick = e => { const b = e.target.closest('[data-ins]'); if (b) { inp.value += b.dataset.ins; inp.focus(); } const h = e.target.closest('[data-e]'); if (h) { inp.value = h.dataset.e; inp.focus(); } };
    showHist(); inp.focus();
  }

  /* ================= CONVERSOR ================= */
  const fmtConv = n => { if (!isFinite(n)) return ''; const a = Math.abs(n); if (a !== 0 && (a >= 1e12 || a < 1e-6)) return n.toExponential(6).replace('.', ',').replace(/,?0+e/, 'e'); return String(Number(n.toPrecision(10))).replace('.', ','); };
  function viewConverter(main) {
    const cats = Object.keys(UNITS); if (!S.convCat) S.convCat = 'Comprimento';
    main.innerHTML = `<section class="band"><h1 class="page-t">⇄ Conversor de unidades</h1><p class="lead">Digite em qualquer campo: todos os outros se atualizam na hora.</p>
      <div class="chips" id="ccats">${cats.map(c => `<button class="chip${c === S.convCat ? ' on' : ''}" data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div>
      <div class="conv" id="conv"></div></section>`;
    const draw = () => {
      const def = UNITS[S.convCat], temp = def === 'temp', list = temp ? TEMP_UNITS : def, base = temp ? 25 : 1;
      $('#conv').innerHTML = list.map((u, i) => `<label class="cv"><span>${esc(u[0])}</span><input class="inp mono" data-i="${i}" inputmode="decimal" value="${fmtConv(temp ? u[2](base) : base / u[1])}"></label>`).join('');
      $('#conv').oninput = e => {
        const i = +e.target.dataset.i, n = parseFloat(e.target.value.replace(',', '.')); if (!isFinite(n)) return;
        const si = temp ? list[i][1](n) : n * list[i][1];
        $$('#conv input').forEach(x => { if (x !== e.target) { const u = list[+x.dataset.i]; x.value = fmtConv(temp ? u[2](si) : si / u[1]); } });
      };
    };
    $('#ccats').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; S.convCat = b.dataset.c; $$('#ccats .chip').forEach(x => x.classList.toggle('on', x === b)); draw(); };
    draw();
  }

  /* ================= LABORATÓRIO DE DADOS ================= */
  const SAMPLE = '# tempo (s)   altura caída (m)\n0,10  0,05\n0,20  0,20\n0,30  0,43\n0,40  0,79\n0,50  1,22\n0,60  1,77\n0,70  2,41\n0,80  3,13';
  function viewData(main) {
    main.innerHTML = `<section class="band"><h1 class="page-t">📈 Laboratório de dados</h1><p class="lead">Cole medições do seu experimento (duas colunas: x e y). O laboratório ajusta a curva, calcula R², incertezas e estatísticas. Os dados de exemplo são uma queda livre medida com celular: o ajuste quadrático revela g.</p>
      <div class="lab"><div><label class="cl" for="dIn">Dados (x y por linha; “#” para comentários)</label><textarea class="inp mono" id="dIn" rows="12" spellcheck="false">${esc(S.data || SAMPLE)}</textarea>
      <div class="c-row"><label class="cl" for="dModel">Modelo</label><select class="inp" id="dModel"><option value="lin">Linear: y = a + b·x</option><option value="quad">Quadrático: y = a + b·x + c·x²</option><option value="pow">Potência: y = A·x^B</option><option value="exp">Exponencial: y = A·e^(B·x)</option></select></div>
      <button class="btn ghost" id="dEx">Restaurar exemplo</button></div>
      <div><div class="fig"><canvas id="dCan"></canvas></div><div id="dOut" aria-live="polite"></div></div></div></section>`;
    $('#dModel').value = S.dataModel || 'quad';
    const run = () => {
      S.data = $('#dIn').value; S.dataModel = $('#dModel').value;
      const pts = []; S.data.split('\n').forEach(l => { l = l.split('#')[0].trim(); if (!l) return; const p = l.split(/[\s;\t]+/).map(s => parseFloat(s.replace(',', '.'))); if (p.length >= 2 && isFinite(p[0]) && isFinite(p[1])) pts.push([p[0], p[1]]); });
      const out = $('#dOut');
      if (pts.length < 3) { out.innerHTML = '<p class="empty">Precisa de pelo menos 3 pontos.</p>'; drawFit(pts, null); return; }
      const fit = fitModel(pts, S.dataModel);
      if (!fit) { out.innerHTML = '<p class="empty">Esse modelo exige x e y positivos (potência) ou y positivo (exponencial).</p>'; drawFit(pts, null); return; }
      flag('fit');
      const st = a => { const n = a.length, m = a.reduce((s, x) => s + x, 0) / n, sd = Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (n - 1)); return { n, m, sd, se: sd / Math.sqrt(n), mn: Math.min(...a), mx: Math.max(...a) }; };
      const sx = st(pts.map(p => p[0])), sy = st(pts.map(p => p[1]));
      out.innerHTML = `<div class="res pri"><div class="rl">Ajuste</div><div class="rv mono">${esc(fit.text)}</div><div class="rs">R² = ${fmtNum(fit.r2, 5)} · ${pts.length} pontos</div></div>
        ${fit.notes ? `<p class="hint">${fit.notes}</p>` : ''}
        <div class="scroll"><table class="tbl"><thead><tr><th>Coluna</th><th>Média</th><th>Desvio padrão</th><th>Erro padrão</th><th>Mín.</th><th>Máx.</th></tr></thead><tbody>
        ${[['x', sx], ['y', sy]].map(([n, s]) => `<tr><td>${n}</td><td>${fmtSig(s.m, 4)}</td><td>${fmtSig(s.sd, 3)}</td><td>${fmtSig(s.se, 3)}</td><td>${fmtSig(s.mn, 4)}</td><td>${fmtSig(s.mx, 4)}</td></tr>`).join('')}</tbody></table></div>
        <button class="btn ghost" id="dCopy">Copiar ajuste</button>`;
      $('#dCopy').onclick = () => copyText(`${fit.text}\nR² = ${fit.r2}`);
      drawFit(pts, fit);
    };
    $('#dIn').oninput = run; $('#dModel').onchange = run; $('#dEx').onclick = () => { $('#dIn').value = SAMPLE; $('#dModel').value = 'quad'; run(); };
    const ro = new ResizeObserver(run); ro.observe($('#dCan').parentElement); heroRO = ro;
  }
  function solveLin(A, b) {
    const n = b.length; A = A.map((r, i) => [...r, b[i]]);
    for (let i = 0; i < n; i++) { let p = i; for (let k = i + 1; k < n; k++) if (Math.abs(A[k][i]) > Math.abs(A[p][i])) p = k; [A[i], A[p]] = [A[p], A[i]]; if (Math.abs(A[i][i]) < 1e-300) return null; for (let k = i + 1; k < n; k++) { const f = A[k][i] / A[i][i]; for (let j = i; j <= n; j++) A[k][j] -= f * A[i][j]; } }
    const x = new Array(n).fill(0); for (let i = n - 1; i >= 0; i--) { let s = A[i][n]; for (let j = i + 1; j < n; j++) s -= A[i][j] * x[j]; x[i] = s / A[i][i]; } return x;
  }
  function polyFit(pts, deg) {
    const A = [], b = []; for (let i = 0; i <= deg; i++) { A.push([]); for (let j = 0; j <= deg; j++) A[i].push(pts.reduce((s, p) => s + p[0] ** (i + j), 0)); b.push(pts.reduce((s, p) => s + p[1] * p[0] ** i, 0)); }
    return solveLin(A, b);
  }
  function fitModel(pts, model) {
    const ym = pts.reduce((s, p) => s + p[1], 0) / pts.length, sst = pts.reduce((s, p) => s + (p[1] - ym) ** 2, 0);
    const r2 = f => 1 - pts.reduce((s, p) => s + (p[1] - f(p[0])) ** 2, 0) / (sst || 1);
    const n = pts.length;
    if (model === 'lin' || model === 'quad') {
      const deg = model === 'lin' ? 1 : 2, c = polyFit(pts, deg); if (!c) return null;
      const f = x => c.reduce((s, k, i) => s + k * x ** i, 0);
      let notes = '';
      if (deg === 1) { const xm = pts.reduce((s, p) => s + p[0], 0) / n, sxx = pts.reduce((s, p) => s + (p[0] - xm) ** 2, 0), ssr = pts.reduce((s, p) => s + (p[1] - f(p[0])) ** 2, 0); const sb = Math.sqrt(ssr / Math.max(1, n - 2) / sxx), sa = sb * Math.sqrt(pts.reduce((s, p) => s + p[0] ** 2, 0) / n); notes = `Incertezas (1σ): a = ${fmtSig(c[0], 4)} ± ${fmtSig(sa, 2)}, b = ${fmtSig(c[1], 4)} ± ${fmtSig(sb, 2)}.`; }
      else notes = `Se os dados forem de queda livre (x = tempo, y = distância), g ≈ 2c = <b>${fmtSig(2 * c[2], 4)} m/s²</b>.`;
      return { f, r2: r2(f), notes, text: deg === 1 ? `y = ${fmtSig(c[0], 4)} + ${fmtSig(c[1], 4)}·x` : `y = ${fmtSig(c[0], 4)} + ${fmtSig(c[1], 4)}·x + ${fmtSig(c[2], 4)}·x²` };
    }
    if (model === 'pow') { if (pts.some(p => p[0] <= 0 || p[1] <= 0)) return null; const c = polyFit(pts.map(p => [Math.log(p[0]), Math.log(p[1])]), 1); if (!c) return null; const A = Math.exp(c[0]), B = c[1], f = x => A * x ** B; return { f, r2: r2(f), text: `y = ${fmtSig(A, 4)}·x^${fmtSig(B, 4)}`, notes: `Expoente B ≈ ${fmtSig(B, 3)} (B ≈ 2 indica lei quadrática; B ≈ −2, inverso do quadrado).` }; }
    if (pts.some(p => p[1] <= 0)) return null; const c = polyFit(pts.map(p => [p[0], Math.log(p[1])]), 1); if (!c) return null;
    const A = Math.exp(c[0]), B = c[1], f = x => A * Math.exp(B * x);
    return { f, r2: r2(f), text: `y = ${fmtSig(A, 4)}·e^(${fmtSig(B, 4)}·x)`, notes: B < 0 ? `Meia-vida / tempo de meia redução: ${fmtSig(Math.log(2) / -B, 4)} (unidades de x).` : `Tempo de duplicação: ${fmtSig(Math.log(2) / B, 4)} (unidades de x).` };
  }
  function drawFit(pts, fit) {
    const can = $('#dCan'); if (!can) return; const fig = can.parentElement, W = fig.clientWidth, H = fig.clientHeight, dpr = window.devicePixelRatio || 1;
    can.width = W * dpr; can.height = H * dpr; const g = can.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    if (!pts.length) return;
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); let x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys, 0), y1 = Math.max(...ys);
    if (x1 === x0) x1 = x0 + 1; if (y1 === y0) y1 = y0 + 1; const px = (x1 - x0) * 0.06, py = (y1 - y0) * 0.08; x0 -= px; x1 += px; y1 += py;
    const L = 56, R = 14, T = 12, B = 30, X = x => L + (x - x0) / (x1 - x0) * (W - L - R), Y = y => T + (1 - (y - y0) / (y1 - y0)) * (H - T - B);
    g.strokeStyle = cssVar('--line'); g.fillStyle = cssVar('--muted'); g.font = '12px system-ui'; g.lineWidth = 1;
    for (let i = 0; i <= 4; i++) { const yv = y0 + (y1 - y0) * i / 4, xv = x0 + (x1 - x0) * i / 4; g.beginPath(); g.moveTo(L, Y(yv)); g.lineTo(W - R, Y(yv)); g.stroke(); g.textAlign = 'right'; g.fillText(fmtSig(yv, 3), L - 6, Y(yv) + 4); g.textAlign = 'center'; g.fillText(fmtSig(xv, 3), X(xv), H - 10); }
    if (fit) { g.strokeStyle = cssVar('--accent'); g.lineWidth = 2.5; g.beginPath(); for (let i = 0; i <= 200; i++) { const x = x0 + (x1 - x0) * i / 200, y = fit.f(x); if (!isFinite(y)) continue; i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)); } g.stroke(); }
    g.fillStyle = cssVar('--ink'); pts.forEach(p => { g.beginPath(); g.arc(X(p[0]), Y(p[1]), 4.5, 0, 7); g.fill(); });
  }

  /* ================= TABELAS ================= */
  function viewTables(main) {
    const tabs = [['const', 'Constantes'], ['solar', 'Sistema Solar'], ['mat', 'Materiais'], ['pref', 'Prefixos SI']];
    S.tblTab = S.tblTab || 'const';
    main.innerHTML = `<section class="band"><h1 class="page-t">📋 Constantes & tabelas</h1><div class="chips" id="tTabs">${tabs.map(([k, l]) => `<button class="chip${S.tblTab === k ? ' on' : ''}" data-k="${k}">${l}</button>`).join('')}</div><div id="tBody"></div></section>`;
    const draw = () => {
      const b = $('#tBody'), sci = n => typeof n === 'number' ? esc(fmtNum(n, n >= 1e6 || n < 1e-3 ? 4 : 3)) : esc(n);
      if (S.tblTab === 'const') b.innerHTML = `<p class="hint">Valores CODATA 2018. Desde 2019, c, h, e, k_B e N_A são exatos por definição do SI.</p><div class="scroll"><table class="tbl stack"><thead><tr><th>Grandeza</th><th>Símbolo</th><th>Valor</th><th>Unidade</th><th></th></tr></thead><tbody>${CONSTANTS.map(([n, s, v, u, note], i) => `<tr><td>${esc(n)}${note ? ` <small>(${esc(note)})</small>` : ''}</td><td class="mono">${esc(s)}</td><td class="num mono">${sci(v)}</td><td>${esc(u)}</td><td><button class="link" data-copy="${i}">copiar</button></td></tr>`).join('')}</tbody></table></div>`;
      if (S.tblTab === 'solar') b.innerHTML = `<div class="scroll"><table class="tbl"><thead><tr><th>Astro</th><th>Massa (kg)</th><th>Raio (km)</th><th>g (m/s²)</th><th>v. escape (km/s)</th><th>Distância ao Sol (UA)</th><th>Ano (anos terrestres)</th></tr></thead><tbody>${SOLAR.map(r => `<tr><td>${esc(r[0])}</td>${r.slice(1).map(c => `<td class="num">${sci(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
      if (S.tblTab === 'mat') b.innerHTML = `<p class="hint">Valores típicos a ~20 °C; variam com pureza e temperatura.</p><div class="scroll"><table class="tbl"><thead><tr><th>Material</th><th>Densidade (kg/m³)</th><th>Calor específico (J/kg·K)</th><th>Condutividade térmica (W/m·K)</th><th>Resistividade (Ω·m)</th><th>Índice de refração</th></tr></thead><tbody>${MATERIALS.map(r => `<tr><td>${esc(r[0])}</td>${r.slice(1).map(c => `<td class="num">${sci(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
      if (S.tblTab === 'pref') b.innerHTML = `<div class="scroll"><table class="tbl"><thead><tr><th>Prefixo</th><th>Símbolo</th><th>Fator</th></tr></thead><tbody>${PREFIXES.map(([n, s, e]) => `<tr><td>${n}</td><td class="mono">${esc(s)}</td><td class="num">10${toSup(e)}</td></tr>`).join('')}</tbody></table></div>`;
      $$('table.stack', b).forEach(t => { const hs = [...t.rows[0].cells].map(c => c.textContent); [...t.tBodies[0].rows].forEach(r => [...r.cells].forEach((c, i) => { c.dataset.l = hs[i] || ''; })); });
      b.onclick = e => { const c = e.target.closest('[data-copy]'); if (c) { const k = CONSTANTS[+c.dataset.copy]; copyText(String(k[2]), `${k[1]} copiado`); } };
    };
    $('#tTabs').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; S.tblTab = b.dataset.k; $$('#tTabs .chip').forEach(x => x.classList.toggle('on', x === b)); draw(); };
    draw();
  }

  /* ================= GLOSSÁRIO ================= */
  function viewGlossary(main) {
    flag('glossary');
    main.innerHTML = `<section class="band"><h1 class="page-t">📖 Glossário da física</h1><input class="inp" type="search" id="gQ" placeholder="Buscar termo…" aria-label="Buscar termo"><dl class="gloss" id="gL"></dl></section>`;
    const draw = q => { q = norm(q || ''); $('#gL').innerHTML = GLOSSARY.filter(([t, d]) => !q || norm(t + ' ' + d).includes(q)).map(([t, d, m]) => `<div><dt>${esc(t)}</dt><dd>${esc(d)}${m && FV.byId[m] ? ` <a href="#${hashOf(m)}">Ver em ação: ${FV.byId[m].icon} ${esc(FV.byId[m].title)} →</a>` : ''}</dd></div>`).join('') || '<p class="empty">Nenhum termo.</p>'; };
    $('#gQ').oninput = e => draw(e.target.value); draw('');
  }

  /* ================= DESAFIOS ================= */
  function viewChallenges(main) {
    S.chLevel = S.chLevel || ({ kid: '1', student: '2', expert: 'all' }[store.profile] || 'all');
    main.innerHTML = `<section class="band"><h1 class="page-t">🎯 Desafios</h1><p class="lead">Rodadas de 10 perguntas criadas a partir das próprias simulações, com resolução passo a passo. Acertos em sequência valem XP extra.</p>
      <div class="chips" id="chL">${[['all', 'Todos'], ['1', '🧒 Iniciante'], ['2', '🎓 Estudante'], ['3', '🔬 Avançado']].map(([k, l]) => `<button class="chip${S.chLevel === k ? ' on' : ''}" data-k="${k}">${l}</button>`).join('')}</div>
      <p class="hint">Acertos: <b>${store.quiz.ok}</b> de ${store.quiz.total} · recorde de sequência: <b>${store.quiz.best}</b></p><div id="chBox"></div></section>`;
    const start = () => {
      const pool = FV.modules.filter(m => S.chLevel === 'all' || String(m.level) === S.chLevel);
      const getMod = () => pick(pool); getMod.next = getMod;
      renderQuiz($('#chBox'), getMod, true, { i: 0, n: 10, ok: 0 });
    };
    $('#chL').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; S.chLevel = b.dataset.k; $$('#chL .chip').forEach(x => x.classList.toggle('on', x === b)); start(); };
    start();
  }

  /* ================= CONQUISTAS ================= */
  function viewAchievements(main) {
    const r = rankOf(store.xp);
    main.innerHTML = `<section class="band"><h1 class="page-t">🏅 Conquistas</h1>
      <div class="rank"><div><small>Seu título</small><b>${esc(r.name)}</b><span>Nível ${r.lvl} · ${store.xp} XP</span></div><div class="rbar"><i style="width:${clamp((store.xp - r.from) / (r.to - r.from) * 100, 0, 100)}%"></i></div><span class="hint">${r.to - store.xp} XP para o próximo nível</span></div>
      <div class="row2"><div class="pill-card"><small>Módulos explorados</small><b>${Object.keys(store.visited).length} / ${FV.modules.length}</b></div><div class="pill-card"><small>Desafios certos</small><b>${store.quiz.ok} / ${store.quiz.total}</b></div><div class="pill-card"><small>Dias seguidos</small><b>🔥 ${store.days.n} (recorde ${store.days.best})</b></div><div class="pill-card"><small>Curiosidades lidas</small><b>${Object.keys(store.curio).length} / ${CURIOS.length}</b></div><div class="pill-card"><small>Truques apresentados</small><b>🎩 ${Object.keys(store.tricks || {}).length} / ${TRICKS.length}</b></div><div class="pill-card"><small>Mitos desvendados</small><b>${store.myth.ok} / ${store.myth.total}</b></div><div class="pill-card"><small>Favoritos</small><b>${store.fav.length}</b></div><div class="pill-card"><small>Cenários salvos</small><b>${Object.values(store.saved).reduce((s, a) => s + a.length, 0)}</b></div></div>
      <div class="badges">${ACHIEVEMENTS.map(([id, ic, name, desc]) => `<div class="badge${store.ach[id] ? ' got' : ''}"><span class="b-ic">${ic}</span><b>${esc(name)}</b><span>${esc(desc)}</span>${store.ach[id] ? `<small>Conquistado em ${new Date(store.ach[id]).toLocaleDateString('pt-BR')}</small>` : '<small>Bloqueado</small>'}</div>`).join('')}</div>
      <p class="hint">O progresso fica salvo só neste navegador. <button class="link" id="resetAll">Apagar meu progresso</button></p>
      <div id="confirmBox"></div></section>`;
    $('#resetAll').onclick = () => {
      $('#confirmBox').innerHTML = `<div class="confirm"><p>Apagar XP, conquistas, favoritos, cenários e valores salvos? Isso não pode ser desfeito.</p><button class="btn danger" id="yes">Apagar tudo</button> <button class="btn ghost" id="no">Cancelar</button></div>`;
      $('#yes').onclick = () => { const { profile, theme } = store; store = blank(); store.profile = profile; store.theme = theme; S.vals = {}; touchDay(); save(); renderXP(); route(); toast('Progresso apagado'); };
      $('#no').onclick = () => { $('#confirmBox').innerHTML = ''; };
    };
  }

  /* ================= PALETA DE COMANDOS ================= */
  function openPalette() {
    const dlg = $('#palette'); dlg.classList.add('open'); const inp = $('#palIn'); inp.value = ''; drawPal(''); inp.focus();
  }
  function closePalette() { $('#palette').classList.remove('open'); }
  let palSel = 0;
  function palItems(q) {
    q = norm(q);
    const all = [...TOOLS.map(t => ({ href: '#' + t[0], t: `${t[1]} ${t[2]}`, s: t[3] })), { href: '#inicio', t: '🏠 Início', s: 'Página inicial' }, { href: '#biblioteca', t: '🗂️ Biblioteca', s: 'Todas as simulações' },
      ...FV.modules.map(m => ({ href: '#' + hashOf(m.id), t: `${m.icon} ${m.title}`, s: `${CATEGORIES[m.cat].short} · ${LEVELS[m.level].name}`, k: m.keywords || '' })),
      ...(q ? CURIOS.map(c => ({ href: '#curiosidades/' + c.id, t: `${c.icon} ${c.q}`, s: 'Curiosidade · ' + PLACES[c.place][1], k: c.concept })) : [])];
    return all.filter(x => !q || norm(x.t + ' ' + x.s + ' ' + (x.k || '')).includes(q)).slice(0, 14);
  }
  function drawPal(q) {
    const items = palItems(q); palSel = Math.min(palSel, Math.max(0, items.length - 1));
    $('#palList').innerHTML = items.map((x, i) => `<a class="pal-i${i === palSel ? ' on' : ''}" href="${x.href}"><b>${esc(x.t)}</b><span>${esc(x.s)}</span></a>`).join('') || '<p class="empty">Nada encontrado.</p>';
  }

  /* ================= INICIALIZAÇÃO ================= */
  /* Sequência de dias de uso (data local). */
  function touchDay() {
    const iso = d => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`, now = new Date(), y = new Date(now); y.setDate(y.getDate() - 1);
    const d = store.days; if (d.last === iso(now)) return;
    d.n = d.last === iso(y) ? d.n + 1 : 1; d.last = iso(now); d.best = Math.max(d.best, d.n); save();
  }
  const THEMES = { auto: '🌓 Tema: automático', light: '☀️ Tema: claro', dark: '🌙 Tema: escuro' };
  function applyTheme() { const r = document.documentElement; store.theme === 'auto' ? r.removeAttribute('data-theme') : r.setAttribute('data-theme', store.theme); $('#themeBtn').textContent = THEMES[store.theme] || THEMES.auto; }
  function boot() {
    touchDay(); applyTheme();
    $('#themeBtn').onclick = () => { const k = Object.keys(THEMES); store.theme = k[(k.indexOf(store.theme) + 1) % 3]; save(); applyTheme(); if (S.mod && S.tab === 'grafico') drawGraph(); };
    document.body.dataset.profile = store.profile;
    $$('#profileSeg button').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.p === store.profile)); b.onclick = () => setProfile(b.dataset.p); });
    $('#sideQ').oninput = e => { S.sideQuery = e.target.value; renderSidebar(); };
    $('#sideLvl').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; S.sideLevel = b.dataset.k; $$('#sideLvl .chip').forEach(x => x.classList.toggle('on', x === b)); renderSidebar(); };
    $('#menuBtn').onclick = () => document.body.classList.toggle('menu-open');
    $('#scrim').onclick = closeMenu;
    $('#searchBtn').onclick = openPalette;
    $('#palette').onclick = e => { if (e.target.id === 'palette' || e.target.closest('.pal-i')) closePalette(); };
    $('#palIn').oninput = e => { palSel = 0; drawPal(e.target.value); };
    $('#palIn').onkeydown = e => {
      const items = $$('.pal-i');
      if (e.key === 'ArrowDown') { palSel = Math.min(items.length - 1, palSel + 1); drawPal(e.target.value); e.preventDefault(); }
      else if (e.key === 'ArrowUp') { palSel = Math.max(0, palSel - 1); drawPal(e.target.value); e.preventDefault(); }
      else if (e.key === 'Enter' && items[palSel]) { location.hash = items[palSel].getAttribute('href').slice(1); closePalette(); }
      else if (e.key === 'Escape') closePalette();
    };
    document.addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openPalette(); }
      else if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); openPalette(); }
      else if (e.key === 'Escape') { closePalette(); closeMenu(); }
    });
    window.addEventListener('hashchange', route);
    $('#modCount').textContent = FV.modules.length;
    $('#rodape').textContent = MARCA.aviso; $('#abreBtn').onclick = () => { closeMenu(); FV.abertura(true); };
    renderXP(); checkAch(); route(); requestAnimationFrame(loop);
  }
  FV.abertura(); boot();
  // Uso pelo navegador do celular: guarda o programa para abrir sem internet
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !window.Capacitor) navigator.serviceWorker.register('sw.js').catch(() => {});
}
