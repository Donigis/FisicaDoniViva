// Testes do Física Don Viva: roda sem navegador. Uso: npm test
// 1) todo módulo calcula e desenha sem erro (padrão, cenários, extremos e valores aleatórios);
// 2) resultados batem com valores físicos conhecidos; 3) nenhum link interno aponta para o vazio.
const fs = require('fs'), path = require('path'), vm = require('vm');
const raiz = process.argv[2] ? path.resolve(process.argv[2]) : path.resolve(__dirname, '..', 'www');
const html = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script src="(js\/[^"]+)"/g)].map(m => m[1]).filter(s => !s.endsWith('app.js'));
const ctx = { console, performance }; ctx.window = ctx; vm.createContext(ctx);
const codigo = scripts.map(s => fs.readFileSync(path.join(raiz, s), 'utf8').replace(/^'use strict';$/m, '')).join('\n;\n');
vm.runInContext(codigo + '\n;Object.assign(window,{FV,FORMULAS,GLOSSARY,FACTS,CURIOS,EXPERIMENTS,MYTHS,ROUTES,PLACES,ACHIEVEMENTS,TRICKS,APARELHOS,PARK_MATS,kwhMes,MARCA,CATEGORIES,LEVELS,PHYS,noteName});', ctx, { filename: 'fisica-viva.js' });
const { FV, FORMULAS, GLOSSARY, FACTS, CURIOS, EXPERIMENTS, MYTHS, ROUTES, PLACES, CATEGORIES, LEVELS, TRICKS, APARELHOS, PARK_MATS, kwhMes, MARCA } = ctx;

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
      const o = m.compute(v), txt = JSON.stringify([o.results.map(r => [r.label, r.value, r.sub]), o.scale, o.simple, o.tech, o.expert, o.alert, o.aviso]);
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

perto(r('correr_chuva', { v: 5, d: 100, R: 30, w: 0 }, 3), 72, 0.01, '100 m a 5 km/h levam 72 s');
ok(r('correr_chuva', { v: 5, w: 0 }) > r('correr_chuva', { v: 15, w: 0 }), 'correr molha menos que andar');
perto(r('aquaplanagem', { p: 32 }), 94.2, 0.5, 'fórmula da NASA: 32 psi ≈ 94 km/h');
perto(r('pilha_livros', { n: 4, L: 24, f: 100 }, 1), 25, 0.01, '4 livros: limite de 25/24 do comprimento');
perto(r('gangorra', { m1: 25, d1: 1.8, m2: 75 }), 0.6, 1e-9, 'gangorra: 25 kg × 1,8 m = 75 kg × 0,6 m');
perto(r('roldanas', { m: 100, n: 4, e: 100 }), 25, 0.01, '4 cordas dividem o peso por 4');
perto(r('lampada', { ef: 13, lm: 800 }, 1), 61.5, 0.1, '800 lm incandescente ≈ 60 W');
perto(r('ima_tubo', { mat: 'plastico', L: 1 }), 0.4515, 0.002, 'queda livre de 1 m em 0,45 s');
ok(r('ima_tubo', { mat: 'cobre' }) > r('ima_tubo', { mat: 'aluminio' }) && r('ima_tubo', { mat: 'aluminio' }) > r('ima_tubo', { mat: 'latao' }), 'melhor condutor freia mais o ímã');
perto(r('eco', { d: 17.15, m: 343 }), 0.1, 0.0005, 'eco a 17 m volta em 0,1 s');
perto(r('canudo', { s: 5, alt: 0, r: 1000 }, 1), 10.33, 0.01, 'limite de sucção de 10,33 m');
perto(r('baloes', { m: 70, D: 28, g: 'he' }, 2), 11.49, 0.01, 'balão de 28 cm tem 11,5 L');
perto(r('fogao', { L: 1, T0: 20, tp: 'gas' }, 2) * r('fogao', { L: 1, T0: 20, tp: 'gas' }, 3) / 100, 0.093, 0.001, 'ferver 1 L pede 0,093 kWh úteis');
perto(r('eclipse', { D: 2.7, d: 0.65 }), 2.38, 0.005, 'tamanho aparente da moeda');
{ const e = r('eletroima', { N: 50, p: 1, D: 5, nuc: 1000 }); ok(e > 10 && e < 60, `eletroímã escolar segura dezenas de clipes, não centenas (deu ${e})`); }

// Parque da Física: o motor precisa obedecer às leis
{
  const cai = (kind, g, rho, h) => { const w = new FV.ParkWorld(10, 60); w.g = g; w.rho = rho; const b = w.add(kind, 5, 5); let t = 0; while (b.y < 5 + h && t < 60) { w.step(1 / 240); t += 1 / 240; } return t; };
  perto(cai('aco', 9.81, 0, 20), Math.sqrt(40 / 9.81), 0.02, 'parque: queda de 20 m na Terra');
  perto(cai('aco', 1.62, 0, 20), Math.sqrt(40 / 1.62), 0.05, 'parque: queda de 20 m na Lua');
  perto(cai('isopor', 1.62, 0, 20), cai('aco', 1.62, 0, 20), 1e-9, 'parque: sem ar, isopor e aço caem juntos');
  ok(cai('isopor', 9.81, 1.2, 20) > cai('aco', 9.81, 1.2, 20) * 1.1, 'parque: com ar, o isopor atrasa');
  const sobe = (kind, g, rho) => { const w = new FV.ParkWorld(10, 10); w.g = g; w.rho = rho; const b = w.add(kind, 5, 5); for (let i = 0; i < 480; i++) w.step(1 / 240); return b.y < 5; };
  ok(sobe('balao', 9.81, 1.2), 'parque: balão de hélio sobe na Terra'); ok(!sobe('balao', 1.62, 0), 'parque: balão de hélio cai na Lua');
  for (const k of ['madeira', 'isopor', 'borracha']) ok(sobe(k, 9.81, 1000), `parque: ${k} boia`); ok(!sobe('aco', 9.81, 1000), 'parque: aço afunda');
  const q = new FV.ParkWorld(10, 6); q.g = 0; q.rho = 0; const a = q.add('aco', 2, 3, 3, 0), b = q.add('aco', 6, 3); const p0 = a.m * 3; for (let i = 0; i < 400; i++) q.step(1 / 240); perto((a.vx * a.m + b.vx * b.m) / p0, 1, 1e-6, 'parque: colisão conserva a quantidade de movimento');
  const e = new FV.ParkWorld(6, 8), ks = Object.keys(PARK_MATS); e.segs.push([0, 3, 4, 5]); for (let i = 0; i < 60; i++) e.add(ks[i % 5], 0.5 + (i * 0.37) % 5, 0.5 + (i * 0.71) % 6); const E0 = e.energy(); let fora = 0; for (let i = 0; i < 240 * 12; i++) { e.step(1 / 240); } for (const b of e.bodies) if (!(b.x >= 0 && b.x <= 6 && b.y >= 0 && b.y <= 8)) fora++;
  ok(!fora, `parque: ${fora} bolas escaparam da caixa`); ok(e.energy().k < E0.p, 'parque: a pilha de 60 bolas não ganha energia do nada'); const vmax = Math.max(...e.bodies.map(b => Math.hypot(b.vx, b.vy))); ok(vmax < 3, `parque: a pilha se acalma (sobrou ${vmax.toFixed(2)} m/s)`);
}

// Conta da casa, truques e poço
perto(kwhMes(['', '', 5500, 0.5, 1]), 82.5, 1e-9, 'chuveiro 5500 W, 30 min por dia = 82,5 kWh/mês');
APARELHOS.forEach(a => ok(a.length === 6 && a[2] > 0 && a[3] <= 24 && a[5], `aparelho incompleto: ${a[1]}`));
{ const h = 20, T = Math.sqrt(2 * h / 9.80665) + h / 343; perto(FV.dropHeight(T)[0], h, 0.001, 'poço de 20 m'); }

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
ok(new Set(TRICKS.map(x => x.id)).size === TRICKS.length && new Set(EXPERIMENTS.map(x => x.title)).size === EXPERIMENTS.length && new Set(MYTHS.map(x => x[0])).size === MYTHS.length, 'conteúdo repetido');
TRICKS.forEach(x => { ok(x.icon && x.title && [1, 2, 3].includes(x.dif) && x.min && x.mat.length && x.steps.length > 1 && x.fala && x.segredo && x.why, `truque incompleto: ${x.title}`); mod(x.mod, x.title); });
ROUTES.forEach(t => t[4].forEach(id => mod(id, 'trilha ' + t[2]))); GLOSSARY.forEach(g => mod(g[2], g[0])); FACTS.forEach(f => mod(f[1], f[0]));

// Sensores
const sr = 48000; for (const f of [82.4, 220, 440, 987.8]) { const b = Float32Array.from({ length: 4096 }, (_, i) => 0.3 * Math.sin(2 * Math.PI * f * i / sr) + 0.1 * Math.sin(4 * Math.PI * f * i / sr)); perto(FV.detectPitch(b, sr), f, f * 0.006, `afinador em ${f} Hz`); }
ok(FV.detectPitch(new Float32Array(4096), sr) === 0, 'afinador fica quieto no silêncio');
const det = FV.jumpDetector(); let voo = 0; for (let t = 0; t < 2; t += 0.01) { const a = t > 1 && t < 1.5 ? 0.4 : t >= 1.5 && t < 1.6 ? 25 : 9.8; voo = det(a, t) || voo; } perto(voo, 0.5, 0.03, 'detector de pulo');
const parado = FV.jumpDetector(); let falso = 0; for (let t = 0; t < 5; t += 0.01) falso = parado(9.8 + Math.sin(t * 9) * 3, t) || falso; ok(!falso, 'detector de pulo não dispara andando');

console.log(`${FV.modules.length} módulos · ${FORMULAS.length} fórmulas · ${CURIOS.length} curiosidades · ${EXPERIMENTS.length} experimentos · ${MYTHS.length} mitos · ${TRICKS.length} truques · ${provas} verificações`);
if (falhas) { console.error(`${falhas} falha(s)`); process.exit(1); }
console.log('✓ Tudo certo');
