// Testes do Física Viva: roda sem navegador. Uso: npm test
// 1) todo módulo calcula e desenha sem erro (padrão, cenários, extremos e valores aleatórios);
// 2) resultados batem com valores físicos conhecidos; 3) nenhum link interno aponta para o vazio.
const fs = require('fs'), path = require('path'), vm = require('vm');
const raiz = process.argv[2] ? path.resolve(process.argv[2]) : path.resolve(__dirname, '..', 'www');
const html = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script src="(js\/[^"]+)"/g)].map(m => m[1]).filter(s => !s.endsWith('app.js'));
const ctx = { console, performance }; ctx.window = ctx; vm.createContext(ctx);
const codigo = scripts.map(s => fs.readFileSync(path.join(raiz, s), 'utf8').replace(/^'use strict';$/m, '')).join('\n;\n');
vm.runInContext(codigo + '\n;Object.assign(window,{FV,FORMULAS,GLOSSARY,FACTS,CURIOS,EXPERIMENTS,MYTHS,ROUTES,PLACES,ACHIEVEMENTS,CATEGORIES,LEVELS,PHYS,noteName});', ctx, { filename: 'fisica-viva.js' });
const { FV, FORMULAS, GLOSSARY, FACTS, CURIOS, EXPERIMENTS, MYTHS, ROUTES, PLACES, CATEGORIES, LEVELS } = ctx;

let falhas = 0, provas = 0;
const erro = m => { falhas++; console.error('  ✗ ' + m); };
const ok = (c, m) => { provas++; if (!c) erro(m); };
const perto = (v, alvo, tol, m) => ok(Math.abs(v - alvo) <= tol, `${m}: obtido ${v}, esperado ${alvo} ± ${tol}`);

// Canvas falso: aceita tudo, mas denuncia coordenadas inválidas (NaN/∞), que somem na tela sem avisar.
let ruins = 0;
const grad = { addColorStop(p, c) { if (!(p >= 0 && p <= 1)) ruins++; if (/NaN|undefined/.test(c)) ruins++; } };
const canvas = new Proxy({}, {
  get: (t, k) => k in t ? t[k] : (...a) => { if (a.some(x => typeof x === 'number' && !Number.isFinite(x))) ruins++; if ((k === 'arc' && a[2] < 0) || (k === 'ellipse' && (a[2] < 0 || a[3] < 0)) || (k === 'createRadialGradient' && (a[2] < 0 || a[5] < 0))) throw new Error(`raio negativo em ${k}`); return /^create/.test(String(k)) ? grad : k === 'measureText' ? { width: 10 } : undefined; },
  set: (t, k, v) => { if (typeof v === 'string' && /NaN|undefined/.test(v)) ruins++; t[k] = v; return true; }
});

const ids = new Set();
for (const m of FV.modules) {
  ok(!ids.has(m.id), `id repetido: ${m.id}`); ids.add(m.id);
  ok(CATEGORIES[m.cat] && LEVELS[m.level] && m.icon && m.title && m.subtitle && m.tryIt, `${m.id}: metadados incompletos`);
  const pad = Object.fromEntries(m.controls.map(c => [c.key, c.default])), casos = [['padrão', pad]];
  m.presets.forEach(p => {
    Object.entries(p.values).forEach(([k, v]) => { const c = m.controls.find(x => x.key === k); if (!c) erro(`${m.id}/${p.name}: controle inexistente "${k}"`); else if (c.type === 'select' ? !c.options.some(o => String(o.value) === String(v)) : v < c.min || v > c.max) erro(`${m.id}/${p.name}: ${k}=${v} fora das opções`); });
    casos.push([p.name, { ...pad, ...p.values }]);
  });
  m.controls.forEach(c => (c.type === 'select' ? c.options.map(o => o.value) : [c.min, c.max]).forEach(v => casos.push([`${c.key}=${v}`, { ...pad, [c.key]: v }])));
  for (let i = 0; i < 40; i++) casos.push(['aleatório', Object.fromEntries(m.controls.map(c => [c.key, c.type === 'select' ? c.options[Math.floor(Math.random() * c.options.length)].value : c.min + Math.random() * (c.max - c.min)]))]);
  for (const [nome, v] of casos) {
    provas++;
    try {
      const o = m.compute(v), txt = JSON.stringify([o.results.map(r => [r.label, r.value, r.sub]), o.scale, o.simple, o.tech, o.expert, o.alert]);
      if (/NaN|undefined/.test(txt)) erro(`${m.id} [${nome}] mostra NaN/undefined: ${txt.match(/.{0,50}(NaN|undefined).{0,20}/)[0]}`);
      ruins = 0;
      for (const [w, h] of [[640, 400], [320, 300]]) for (const t of [0, 0.7, 2.9, 7.3, 33]) m.draw(canvas, w, h, t, o.anim || {});
      if (ruins) erro(`${m.id} [${nome}] desenha com ${ruins} valores inválidos`);
    } catch (e) { erro(`${m.id} [${nome}] ${JSON.stringify(v)} → ${e.message}`); }
  }
}

// Valores de referência da literatura
const r = (id, v, i = 0) => { const m = FV.byId[id], o = m.compute({ ...Object.fromEntries(m.controls.map(c => [c.key, c.default])), ...v }); return o.results[i].raw; };
perto(r('panela_pressao', { alt: 0, pg: 0 }), 100, 0.01, 'água ferve a 100 °C ao nível do mar');
perto(r('panela_pressao', { alt: 0, pg: 100 }), 120.5, 1.5, 'vapor saturado a 2 atm ≈ 120 °C');
perto(r('panela_pressao', { alt: 3640, pg: 0 }), 88, 1, 'La Paz ≈ 88 °C');
perto(r('panela_pressao', { alt: 8849, pg: 0 }), 71, 3, 'Everest ≈ 70 °C');
perto(r('banho', { P: 5500, Q: 3, T0: 20 }), 46.3, 0.1, 'banho 5500 W, 3 L/min');
perto(r('chuva', { D: 2, rho: 1000, H: 2000 }) / 3.6, 6.5, 0.6, 'gota de 2 mm ≈ 6,5 m/s');
perto(r('chuva', { D: 5, rho: 1000, H: 2000 }) / 3.6, 9.1, 1.8, 'gota de 5 mm ≈ 9 m/s');
perto(r('garrafa', { V: 750, ag: 0, r: 0.95, L: 8 }), 110, 5, 'garrafa de vinho ≈ 110 Hz');
perto(r('arco_iris', { s: 0, lam: 700 }), 42.5, 0.3, 'arco-íris vermelho ≈ 42,4°');
perto(r('arco_iris', { s: 0, lam: 400 }), 40.6, 0.3, 'arco-íris violeta ≈ 40,6°');
perto(r('arco_iris', { s: 0, lam: 650 }, 2), 50.4, 0.4, 'arco secundário ≈ 50,4°');
perto(r('duracao_dia', { lat: 0, dia: 80 }), 12.11, 0.05, 'Equador ≈ 12h07');
perto(r('duracao_dia', { lat: -30, dia: 355 }), 14.08, 0.12, 'Porto Alegre no verão ≈ 14h05');
perto(r('duracao_dia', { lat: -30, dia: 172 }), 10.2, 0.12, 'Porto Alegre no inverno ≈ 10h12');
perto(r('duracao_dia', { lat: 80, dia: 172 }), 24, 0, 'sol da meia-noite');
perto(r('duracao_dia', { lat: 80, dia: 355 }), 0, 0, 'noite polar');
perto(r('mares', { f: 0, d: 384.4, k: 1 }, 1), 0.54, 0.01, 'maré lunar de equilíbrio 0,54 m');
perto(r('mares', { f: 0, d: 384.4, k: 1 }, 2), 0.25, 0.01, 'maré solar de equilíbrio 0,25 m');
perto(r('elevador', { m: 70, a: -9.81 }), 0, 1e-9, 'queda livre: balança zero');
perto(r('cinto', { v: 50, m: 70, d: 30 }, 2), 9.84, 0.05, '50 km/h = queda de 9,8 m');
perto(r('curva', { v: 60, r: 60, mu: 0.8, th: 0 }), 78.1, 0.3, 'v máxima na curva');
perto(r('bicicleta', { v: 40, m: 85, i: 0, vento: 0, cda: 0.45 }) / r('bicicleta', { v: 20, m: 85, i: 0, vento: 0, cda: 0.45 }), 6, 0.2, 'pedalar 20→40 km/h exige 6×');
perto(r('microondas', {}, 2), 6.12, 0.01, 'meia onda de 2,45 GHz');
perto(r('gelo', { n: 0, T: 25 }), 25, 1e-9, 'sem gelo a bebida não muda');
perto(r('pneu', { p: 32, T1: 20, T2: 60 }), 38.4, 0.1, 'pneu 32 psi aquecido');
perto(r('wifi', { f: 2.4, d: 1, p: 0, P: 0 }), -40.05, 0.05, 'Friis: 40 dB a 1 m em 2,4 GHz');
perto(r('fotons', { P: 1, ef: 100, lam: 555 }), 2.794e18, 1e16, 'fótons por joule a 555 nm');
perto(r('sensacao', { T: -10, U: 70, v: 30 }), -20, 0.6, 'vento: −10 °C e 30 km/h ≈ −20 °C');
perto(r('sensacao', { T: 32, U: 70, v: 5 }), 41, 1, 'calor: 32 °C e 70% ≈ 41 °C');
perto(r('sensacao', { T: 25, U: 60, v: 5 }, 2), 16.7, 0.1, 'ponto de orvalho');
perto(r('extensao', { P: 2000, V: 127, L: 20, A: 0.75 }, 1), 14.1, 0.2, 'corrente na extensão');
perto(FV.byId.cordas.tone({ L: 0.65, T: 70, mu: 0.4, n: 1 }), r('cordas', { L: 0.65, T: 70, mu: 0.4, n: 1 }), 1e-6, 'som da corda = frequência calculada');

// Fórmulas: valores padrão + incógnita encontrada devem zerar o resíduo
FORMULAS.forEach(f => {
  const n = f.vars.filter(x => x.def === null).length; ok(n === 1, `fórmula "${f.name}" deve ter 1 incógnita vazia (tem ${n})`);
  ok(new Set(f.vars.map(x => x.key)).size === f.vars.length, `fórmula "${f.name}" repete variável`);
  const o = Object.fromEntries(f.vars.map(x => [x.key, x.def ?? 1])), res = f.f(o); ok(Number.isFinite(res), `fórmula "${f.name}" não é numérica`);
});

// Conteúdo e links internos
const mod = (id, onde) => ok(!id || FV.byId[id], `${onde}: módulo "${id}" não existe`);
CURIOS.forEach(c => { ok(PLACES[c.place] && c.q && c.a && c.calc && c.concept, `curiosidade incompleta: ${c.q}`); mod(c.mod, c.q); });
ok(new Set(CURIOS.map(c => c.q)).size === CURIOS.length, 'curiosidade repetida');
EXPERIMENTS.forEach(x => { ok(x.mat.length && x.steps.length && x.see && x.why, `experimento incompleto: ${x.title}`); mod(x.mod, x.title); });
MYTHS.forEach(([q, v, why, id]) => { ok(q && (v === 0 || v === 1) && why, `mito incompleto: ${q}`); mod(id, q); });
ROUTES.forEach(t => t[4].forEach(id => mod(id, 'trilha ' + t[2]))); GLOSSARY.forEach(g => mod(g[2], g[0])); FACTS.forEach(f => mod(f[1], f[0]));

// Sensores
const sr = 48000; for (const f of [82.4, 220, 440, 987.8]) { const b = Float32Array.from({ length: 4096 }, (_, i) => 0.3 * Math.sin(2 * Math.PI * f * i / sr) + 0.1 * Math.sin(4 * Math.PI * f * i / sr)); perto(FV.detectPitch(b, sr), f, f * 0.006, `afinador em ${f} Hz`); }
ok(FV.detectPitch(new Float32Array(4096), sr) === 0, 'afinador fica quieto no silêncio');
const det = FV.jumpDetector(); let voo = 0; for (let t = 0; t < 2; t += 0.01) { const a = t > 1 && t < 1.5 ? 0.4 : t >= 1.5 && t < 1.6 ? 25 : 9.8; voo = det(a, t) || voo; } perto(voo, 0.5, 0.03, 'detector de pulo');
const parado = FV.jumpDetector(); let falso = 0; for (let t = 0; t < 5; t += 0.01) falso = parado(9.8 + Math.sin(t * 9) * 3, t) || falso; ok(!falso, 'detector de pulo não dispara andando');

console.log(`${FV.modules.length} módulos · ${FORMULAS.length} fórmulas · ${CURIOS.length} curiosidades · ${EXPERIMENTS.length} experimentos · ${MYTHS.length} mitos · ${provas} verificações`);
if (falhas) { console.error(`${falhas} falha(s)`); process.exit(1); }
console.log('✓ Tudo certo');
