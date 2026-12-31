/* Física Don Viva — módulos do cotidiano I: casa, cozinha, trânsito e esporte. */
'use strict';

/* Atalhos para declarar controles e desenhar. */
const rng = (key, label, min, max, step, unit, def) => ({ key, label, type: 'range', min, max, step, unit, default: def });
const sel = (key, label, options, def) => ({ key, label, type: 'select', options: options.map(([label, value]) => ({ label, value })), default: def });
const P_ATM = 101325;
/** Pressão atmosférica (Pa) na troposfera: atmosfera padrão ISA. */
const pressureAt = alt => P_ATM * Math.pow(1 - 2.25577e-5 * alt, 5.25588);
/** Temperatura de ebulição da água (°C) sob pressão p (Pa), por Clausius–Clapeyron. */
const boilingAt = p => 1 / (1 / 373.15 - PHYS.R / 40660 * Math.log(p / P_ATM)) - 273.15;
function drawCar(ctx, x, y, s = 1, color = '#e8772e') {
  ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x - 34 * s, y - 22 * s, 68 * s, 16 * s, 5 * s); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x - 20 * s, y - 21 * s); ctx.lineTo(x - 11 * s, y - 36 * s); ctx.lineTo(x + 11 * s, y - 36 * s); ctx.lineTo(x + 21 * s, y - 21 * s); ctx.fill();
  ctx.fillStyle = '#0f172a'; [-19, 19].forEach(k => { ctx.beginPath(); ctx.arc(x + k * s, y - 6 * s, 7 * s, 0, 7); ctx.fill(); });
  ctx.fillStyle = '#94a3b8'; [-19, 19].forEach(k => { ctx.beginPath(); ctx.arc(x + k * s, y - 6 * s, 3 * s, 0, 7); ctx.fill(); });
}

/* ======================= CASA & COZINHA ======================= */
FV.register({
  id: 'banho', cat: 1, level: 1, icon: '🛁', title: 'Banho Quente (Chuveiro Elétrico)',
  subtitle: 'Por que fechar um pouco o registro deixa a água mais quente? E quanto custa o banho?',
  keywords: 'banho chuveiro eletrico agua quente vazao energia conta de luz inverno verao potencia economia',
  tryIt: 'Abra o registro de 3 para 6 L/min e veja a água esfriar pela metade.',
  presets: [
    { name: 'Inverno, registro meio fechado', values: { P: 6800, Q: 3, T0: 15, min: 10, tar: 0.95 } },
    { name: 'Verão, chave na posição morna', values: { P: 3200, Q: 5, T0: 25, min: 8, tar: 0.95 } },
    { name: 'Banho de 30 minutos', values: { P: 5500, Q: 4, T0: 20, min: 30, tar: 0.95 } }
  ],
  controls: [
    rng('P', 'Potência do chuveiro', 1000, 8800, 100, 'W', 5500), rng('Q', 'Vazão da água', 1.5, 12, 0.1, 'L/min', 4),
    rng('T0', 'Temperatura da água na entrada', 5, 32, 0.5, '°C', 20), rng('min', 'Duração do banho', 1, 60, 1, 'min', 10),
    rng('tar', 'Tarifa de energia', 0.3, 1.6, 0.01, 'R$/kWh', 0.95)
  ],
  compute(v) {
    const mdot = v.Q / 60, dT = v.P / (mdot * PHYS.cWater), T = v.T0 + dT, E = v.P * v.min / 60000, litros = v.Q * v.min, custo = E * v.tar;
    return {
      alert: T > 45 ? '⚠️ Água acima de 45 °C pode queimar a pele. Abra mais o registro.' : '',
      results: [res('Temperatura da água', T, '°C', 1, `Aqueceu ${fmtNum(dT, 1)} °C ao passar pelo chuveiro`, true), res('Água gasta', litros, 'L', 0, `${fmtNum(litros / 20, 1)} galões de 20 L`), { label: 'Custo da energia', value: fmtBRL(custo), raw: custo, unit: 'R$', sub: `${fmtNum(E, 2)} kWh por banho` }],
      scale: `Um banho assim todo dia custa <strong>${fmtBRL(custo * 30)} por mês</strong>. Cortar 3 minutos economiza ${fmtBRL(v.P * Math.min(3, v.min) / 60000 * v.tar * 30)} e ${fmtNum(v.Q * Math.min(3, v.min) * 30, 0)} litros de água por mês.`,
      simple: 'O chuveiro entrega sempre a <strong>mesma energia por segundo</strong>. Se passa pouca água, cada gota recebe bastante calor e sai quente. Se passa muita água, o calor é dividido e ela sai morna.',
      tech: { formula: 'P = ṁ · c · ΔT\nΔT = P / (ρ · Q · c)\nE = P · Δt', steps: `ṁ = ${v.Q} L/min = ${fmtNum(mdot, 4)} kg/s\nΔT = ${v.P} / (${fmtNum(mdot, 4)} × 4186) = ${fmtNum(dT, 2)} °C\nT = ${v.T0} + ${fmtNum(dT, 2)} = ${fmtNum(T, 1)} °C\nE = ${v.P / 1000} kW × ${v.min}/60 h = ${fmtNum(E, 3)} kWh`, consts: ['c = 4186 J/(kg·°C)', '1 L de água ≈ 1 kg'] },
      expert: 'Balanço de energia em regime permanente num volume de controle: Q̇ = ṁc(T_s − T_e). O chuveiro é essencialmente um resistor imerso, com eficiência de ~95%; por isso o desperdício está no uso de exergia: converter eletricidade (100% exergia) em calor a 40 °C aproveita só ~5% do potencial. Uma bomba de calor com COP 3 faria o mesmo com 1/3 da energia. Trocar a chave para “verão” liga uma resistência maior: P = V²/R.',
      anim: { T, Q: v.Q }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    const hot = clamp((d.T - 15) / 35, 0, 1), col = `rgb(${Math.round(70 + 185 * hot)},${Math.round(160 - 60 * hot)},${Math.round(250 - 190 * hot)})`, cx = w * 0.42;
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(20, 34); ctx.lineTo(cx, 34); ctx.lineTo(cx, 56); ctx.stroke();
    ctx.fillStyle = '#e2e8f0'; ctx.beginPath(); ctx.roundRect(cx - 46, 54, 92, 24, 10); ctx.fill();
    const n = Math.round(10 + d.Q * 7); ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) { const u = (i * 0.7549) % 1, p = (t * 0.9 + i * 0.5698) % 1, y = 82 + p * p * (h - 130), x = cx + (u - 0.5) * (80 + 50 * p); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (u - 0.5) * 3, y + 9 + 8 * p); ctx.stroke(); }
    ctx.lineCap = 'butt';
    if (d.T > 32) for (let i = 0; i < 6; i++) { const p = (t * 0.25 + i / 6) % 1; ctx.strokeStyle = `rgba(226,232,240,${0.3 * (1 - p) * hot})`; ctx.lineWidth = 5; ctx.beginPath(); for (let k = 0; k < 14; k++) { const y = h - 60 - p * (h * 0.6) - k * 4, x = cx - 80 + i * 32 + Math.sin(k * 0.5 + t * 2 + i) * 7; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
    ctx.fillStyle = 'rgba(148,163,184,.35)'; ctx.fillRect(0, h - 36, w, 36);
    const bx = w - 70, bh = h - 120; ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.roundRect(bx - 9, 60, 18, bh, 9); ctx.fill();
    const f = clamp(d.T / 70, 0.03, 1); ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(bx - 9, 60 + bh * (1 - f), 18, bh * f, 9); ctx.fill();
    label(ctx, `${fmtNum(d.T, 1)} °C`, bx, 46, col, 16, 'center', 'bold');
  }
});

FV.register({
  id: 'panela_pressao', cat: 5, level: 1, icon: '🍲', title: 'Panela de Pressão & Altitude',
  subtitle: 'Por que o feijão cozinha rápido na pressão e o macarrão demora na montanha?',
  keywords: 'panela pressao feijao cozinhar ebulicao fervura altitude montanha la paz temperatura vapor',
  tryIt: 'Leve a panela aberta para La Paz: a que temperatura a água ferve?',
  presets: [
    { name: 'Panela de pressão na praia', values: { alt: 0, pg: 80 } }, { name: 'Panela aberta em São Paulo', values: { alt: 760, pg: 0 } },
    { name: 'Panela aberta em La Paz', values: { alt: 3640, pg: 0 } }, { name: 'Topo do Everest', values: { alt: 8849, pg: 0 } }
  ],
  controls: [rng('alt', 'Altitude do lugar', 0, 8900, 10, 'm', 0), rng('pg', 'Pressão extra da panela (0 = aberta)', 0, 100, 1, 'kPa', 80)],
  compute(v) {
    const pa = pressureAt(v.alt), p = pa + v.pg * 1000, T = boilingAt(p), fator = Math.pow(2, (T - 100) / 10), tempo = 60 / fator;
    return {
      results: [res('A água ferve a', T, '°C', 1, 'Temperatura máxima do cozimento com água líquida', true), res('Pressão dentro da panela', p / 1000, 'kPa', 1, `${fmtNum(p / P_ATM, 2)} atm`), res('O que levaria 60 min leva', tempo, 'min', 0, 'Estimativa: a cada +10 °C o cozimento dobra de velocidade')],
      scale: T > 100 ? `Na panela aberta, ao nível do mar, a água <strong>nunca</strong> passa de 100 °C, por mais forte que seja o fogo. A pressão extra liberou mais <strong>${fmtNum(T - 100, 1)} °C</strong> e o feijão cozinha <strong>${fmtNum(fator, 1)}× mais rápido</strong>.` : `Aqui a água ferve ${fmtNum(100 - T, 1)} °C antes dos 100. Ela borbulha igual, mas está mais fria: o cozimento fica <strong>${fmtNum(1 / fator, 1)}× mais lento</strong>. Aumentar o fogo não adianta!`,
      simple: 'Para ferver, a água precisa empurrar o ar que está em cima dela. Na panela fechada o vapor aperta a água, e ela só ferve <strong>mais quente</strong>. No alto da montanha há pouco ar apertando, e ela ferve <strong>mais fria</strong>.',
      tech: { formula: '1/T = 1/T₀ − (R/L)·ln(P/P₀)\nP_ar(h) = P₀·(1 − 2,256×10⁻⁵·h)^5,256', steps: `P_ar = ${fmtNum(pa / 1000, 1)} kPa a ${v.alt} m\nP = ${fmtNum(pa / 1000, 1)} + ${v.pg} = ${fmtNum(p / 1000, 1)} kPa\n1/T = 1/373,15 − (8,314/40660)·ln(${fmtNum(p / P_ATM, 3)})\nT = ${fmtNum(T + 273.15, 2)} K = ${fmtNum(T, 1)} °C`, consts: ['L = 40,66 kJ/mol', 'T₀ = 373,15 K', 'P₀ = 101,325 kPa'] },
      expert: 'Clausius–Clapeyron integrada com L constante e vapor ideal: erro &lt; 1 °C na faixa 0,3–2 atm. A regra “dobra a cada 10 °C” é um Q₁₀ = 2 (Arrhenius com E_a ≈ 80 kJ/mol perto de 100 °C); amaciar colágeno e amido tem Q₁₀ entre 2 e 3. O vapor escapando pela válvula indica que a pressão já é a máxima: manter fogo alto depois disso só gasta gás.',
      anim: { T, pg: v.pg }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    const cx = w * 0.45, y0 = h * 0.42, pw = Math.min(210, w * 0.45), ph = h * 0.32, closed = d.pg > 0;
    for (let i = 0; i < 9; i++) { const x = cx - pw * 0.4 + i * pw * 0.1, H = 18 + 8 * Math.sin(t * 9 + i * 1.7); ctx.fillStyle = i % 2 ? '#38bdf8' : '#60a5fa'; ctx.beginPath(); ctx.moveTo(x - 6, y0 + ph + 34); ctx.quadraticCurveTo(x - 6, y0 + ph + 34 - H * 0.6, x, y0 + ph + 34 - H); ctx.quadraticCurveTo(x + 6, y0 + ph + 34 - H * 0.6, x + 6, y0 + ph + 34); ctx.fill(); }
    ctx.fillStyle = 'rgba(56,130,246,.45)'; ctx.fillRect(cx - pw / 2 + 6, y0 + ph * 0.3, pw - 12, ph * 0.66);
    for (let i = 0; i < 26; i++) { const p = (t * 0.8 + i * 0.5698) % 1, x = cx + (((i * 0.7549) % 1) - 0.5) * (pw - 36); ctx.fillStyle = `rgba(255,255,255,${0.7 * (1 - p * 0.5)})`; ctx.beginPath(); ctx.arc(x, y0 + ph * 0.94 - p * ph * 0.62, 2 + 3 * p, 0, 7); ctx.fill(); }
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(cx - pw / 2, y0); ctx.lineTo(cx - pw / 2, y0 + ph); ctx.lineTo(cx + pw / 2, y0 + ph); ctx.lineTo(cx + pw / 2, y0); ctx.stroke();
    if (closed) { ctx.beginPath(); ctx.moveTo(cx - pw / 2 - 6, y0); ctx.quadraticCurveTo(cx, y0 - 34, cx + pw / 2 + 6, y0); ctx.stroke(); ctx.fillStyle = '#ef4444'; ctx.fillRect(cx - 7, y0 - 32 + Math.sin(t * 22) * 1.5, 14, 14); }
    const n = closed ? 5 : 9; for (let i = 0; i < n; i++) { const p = (t * (closed ? 1.4 : 0.5) + i / n) % 1, x = closed ? cx + Math.sin(i * 3 + t * 3) * 10 * p : cx + (i / (n - 1) - 0.5) * pw * 0.8; ctx.fillStyle = `rgba(226,232,240,${0.35 * (1 - p)})`; ctx.beginPath(); ctx.arc(x, y0 - 30 - p * y0 * 0.7, 5 + 12 * p, 0, 7); ctx.fill(); }
    label(ctx, `${fmtNum(d.T, 1)} °C`, w - 74, h / 2, d.T >= 100 ? '#fca5a5' : '#7dd3fc', 20, 'center', 'bold'); label(ctx, 'fervura', w - 74, h / 2 + 20, '#94a3b8', 12);
  }
});

FV.register({
  id: 'gelo', cat: 5, level: 1, icon: '🧊', title: 'Gelo no Refrigerante (Calor Latente)',
  subtitle: 'Quantos cubos de gelo bastam para a bebida ficar gelada?',
  keywords: 'gelo bebida refrigerante suco gelar cubo derreter calor latente fusao copo festa cooler',
  tryIt: 'Compare 3 cubos de gelo com a mesma massa de água a 0 °C: por que o gelo ganha?',
  presets: [{ name: 'Copo de refrigerante', values: { m: 300, T: 25, n: 3, mc: 25, Tg: -10 } }, { name: 'Jarra de suco', values: { m: 1500, T: 25, n: 12, mc: 25, Tg: -10 } }, { name: 'Gelo demais', values: { m: 200, T: 20, n: 10, mc: 25, Tg: -18 } }],
  controls: [rng('m', 'Quantidade de bebida', 50, 3000, 10, 'mL', 300), rng('T', 'Temperatura da bebida', 5, 90, 1, '°C', 25), rng('n', 'Cubos de gelo', 0, 30, 1, 'cubos', 3), rng('mc', 'Massa de cada cubo', 5, 60, 1, 'g', 25), rng('Tg', 'Temperatura do gelo', -25, 0, 1, '°C', -10)],
  compute(v) {
    const m = v.m / 1000, mg = v.n * v.mc / 1000, c = PHYS.cWater, cg = 2090, L = 334000;
    const Qbeb = m * c * v.T, Qwarm = mg * cg * -v.Tg, Qmelt = mg * L;
    let T, derret;
    if (mg === 0) { T = v.T; derret = 0; }
    else if (Qbeb >= Qwarm + Qmelt) { T = (Qbeb - Qwarm - Qmelt) / ((m + mg) * c); derret = mg; }
    else if (Qbeb >= Qwarm) { T = 0; derret = (Qbeb - Qwarm) / L; }
    else { T = 0; derret = 0; }
    const sobra = mg - derret, ideal = Qbeb / (cg * -v.Tg + L);
    return {
      alert: Qbeb < Qwarm ? 'Tanto gelo frio que parte da bebida começaria a congelar.' : '',
      results: [res('Temperatura final', T, '°C', 1, sobra > 1e-6 ? 'Equilíbrio gelo + água' : 'Todo o gelo derreteu', true), res('Gelo que derrete', derret * 1000, 'g', 0, `Sobram ${fmtNum(sobra * 1000, 0)} g`), res('Gelo para chegar a 0 °C', ideal * 1000, 'g', 0, `≈ ${fmtNum(Math.ceil(ideal * 1000 / v.mc), 0)} cubos`)],
      scale: `Derreter 1 g de gelo absorve a mesma energia que esfriar <strong>80 g de água em 1 °C</strong>. É o derretimento, e não o “frio” do gelo, que gela a bebida.`,
      simple: 'Para derreter, o gelo precisa de muito calor, e ele <strong>rouba esse calor da bebida</strong>. Enquanto houver gelo e líquido juntos e misturados, a temperatura fica perto de 0 °C.',
      tech: { formula: 'm_b·c·T = m_g·c_g·|T_g| + m_g·L + (m_b + m_g)·c·T_f', steps: `Calor disponível = ${fmtNum(m, 3)} × 4186 × ${v.T} = ${fmtNum(Qbeb / 1000, 1)} kJ\nAquecer o gelo = ${fmtNum(Qwarm / 1000, 2)} kJ\nDerreter tudo = ${fmtNum(mg, 3)} × 334 = ${fmtNum(Qmelt / 1000, 1)} kJ\nT_f = ${fmtNum(T, 2)} °C`, consts: ['L_fusão = 334 kJ/kg', 'c_gelo = 2090 J/(kg·°C)', 'c_água = 4186 J/(kg·°C)'] },
      expert: 'Modelo adiabático (sem troca com copo e ar) e bebida ≈ água pura. Durante a mudança de fase o sistema fica preso em 0 °C (platô de Gibbs a pressão fixa). Refrigerante e suco têm ponto de congelamento abaixo de 0 °C (abaixamento crioscópico ΔT = K_f·b·i), o mesmo princípio de jogar sal no gelo do cooler: a salmoura atinge −10 a −20 °C.',
      anim: { T, n: v.n, frac: mg ? sobra / mg : 0, T0: v.T }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    const p = Math.min(1, (t % 9) / 6), T = d.T0 + (d.T - d.T0) * (1 - Math.exp(-4 * p)) / (1 - Math.exp(-4)), cx = w * 0.42, top = h * 0.2, bh = h * 0.62, tw = Math.min(150, w * 0.3), bw = tw * 0.72;
    const edge = y => tw / 2 - (tw - bw) / 2 * (y - top) / bh;
    const hot = clamp(T / 40, 0, 1); ctx.fillStyle = `rgba(${Math.round(120 + 110 * hot)},${Math.round(110 - 20 * hot)},${Math.round(150 - 90 * hot)},.75)`;
    const yl = top + bh * 0.16; ctx.beginPath(); ctx.moveTo(cx - edge(yl), yl); ctx.lineTo(cx + edge(yl), yl); ctx.lineTo(cx + edge(top + bh), top + bh); ctx.lineTo(cx - edge(top + bh), top + bh); ctx.fill();
    const s = 1 - (1 - d.frac) * p, sz = Math.min(30, tw / 5) * Math.cbrt(Math.max(0, s));
    for (let i = 0; i < Math.min(d.n, 12); i++) { const col = i % 3, row = Math.floor(i / 3), x = cx + (col - 1) * (tw * 0.22), y = yl + 6 + row * 24 + Math.sin(t * 2 + i) * 2.5; if (sz < 3) continue; ctx.save(); ctx.translate(x, y + sz / 2); ctx.rotate(Math.sin(t + i * 2) * 0.12); ctx.fillStyle = 'rgba(224,242,254,.75)'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(-sz / 2, -sz / 2, sz, sz, 4); ctx.fill(); ctx.stroke(); ctx.restore(); }
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx - tw / 2, top); ctx.lineTo(cx - bw / 2, top + bh); ctx.lineTo(cx + bw / 2, top + bh); ctx.lineTo(cx + tw / 2, top); ctx.stroke();
    label(ctx, `${fmtNum(T, 1)} °C`, w - 80, h / 2, '#7dd3fc', 20, 'center', 'bold'); label(ctx, 'bebida agora', w - 80, h / 2 + 20, '#94a3b8', 12);
  }
});

FV.register({
  id: 'microondas', cat: 1, level: 1, icon: '🍿', title: 'Forno de Micro-ondas',
  subtitle: 'Em quanto tempo o prato esquenta? E por que ele precisa girar?',
  keywords: 'microondas micro-ondas forno cozinha aquecer comida onda estacionaria chocolate velocidade da luz prato pipoca',
  tryIt: 'Veja a distância entre os pontos quentes: com uma barra de chocolate dá para medir a velocidade da luz!',
  presets: [{ name: 'Copo de leite', values: { P: 800, m: 200, T1: 8, T2: 60 } }, { name: 'Prato de comida', values: { P: 800, m: 400, T1: 6, T2: 70 } }, { name: 'Água para o chá', values: { P: 1000, m: 250, T1: 22, T2: 95 } }],
  controls: [rng('P', 'Potência útil do forno', 300, 1500, 50, 'W', 800), rng('m', 'Quantidade de alimento', 50, 2000, 10, 'g', 400), rng('T1', 'Temperatura inicial', 0, 40, 1, '°C', 6), rng('T2', 'Temperatura desejada', 41, 99, 1, '°C', 70)],
  compute(v) {
    const c = 3600, Q = v.m / 1000 * c * (v.T2 - v.T1), tt = Q / v.P, f = 2.45e9, lam = PHYS.c / f, fotons = v.P / (PHYS.h * f);
    return {
      results: [res('Tempo no forno', tt, 's', 0, fmtTime(tt), true), res('Energia absorvida', Q / 1000, 'kJ', 1, `${fmtNum(Q / 3.6e6 / 0.6, 3)} kWh da tomada (60% de eficiência)`), res('Distância entre pontos quentes', lam / 2 * 100, 'cm', 2, 'Meia onda de 2,45 GHz: por isso o prato gira')],
      scale: `Tire o prato giratório, aqueça uma barra de chocolate por 20 s e meça a distância entre dois pontos derretidos (≈ 6 cm). <strong>2 × 0,061 m × 2,45 bilhões ≈ 300 000 000 m/s</strong>: você mediu a velocidade da luz na cozinha!`,
      simple: 'As micro-ondas são uma luz que não vemos. Elas <strong>sacodem as moléculas de água</strong> da comida bilhões de vezes por segundo, e esse agito é calor. Em alguns pontos a onda é mais forte; o prato gira para esquentar tudo por igual.',
      tech: { formula: 'Q = m · c · ΔT\nt = Q / P\nλ = c / f  ;  distância entre máximos = λ/2', steps: `Q = ${v.m / 1000} × 3600 × ${v.T2 - v.T1} = ${fmtNum(Q / 1000, 1)} kJ\nt = ${fmtNum(Q, 0)} / ${v.P} = ${fmtNum(tt, 0)} s\nλ = 299 792 458 / 2,45×10⁹ = ${fmtNum(lam * 100, 2)} cm`, consts: ['f = 2,45 GHz', 'c_alimento ≈ 3600 J/(kg·°C)'] },
      expert: `A 2,45 GHz não há ressonância da molécula de água (o pico de relaxação de Debye fica perto de 18–20 GHz a 20 °C): o aquecimento é dielétrico, p = ½ωε₀ε″|E|². A frequência fora do pico é proposital: a profundidade de penetração fica em 1–3 cm. Cada fóton carrega ~10 µeV, cerca de um milhão de vezes menos que o necessário para ionizar; são ${fmtNum(fotons, 1)} fótons/s, mas nenhum quebra ligações químicas. A cavidade é 3D: os modos reais formam um padrão mais complexo que λ/2.`,
      anim: { lam }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    const x0 = w * 0.08, y0 = h * 0.12, W = w * 0.66, H = h * 0.74;
    ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.roundRect(x0 - 12, y0 - 12, W + w * 0.2, H + 24, 12); ctx.fill(); ctx.fillStyle = '#0b1220'; ctx.fillRect(x0, y0, W, H);
    const A = H * 0.28, mid = y0 + H * 0.42; for (let k = 0; k < 5; k++) { ctx.strokeStyle = `rgba(251,146,60,${0.7 - k * 0.13})`; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i <= 120; i++) { const x = x0 + W * i / 120, y = mid + A * Math.sin(4 * Math.PI * i / 120) * Math.cos(t * 5 - k * 0.45); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
    ctx.fillStyle = '#e2e8f0'; ctx.beginPath(); ctx.ellipse(x0 + W / 2, y0 + H * 0.88, W * 0.42, 12, 0, 0, 7); ctx.fill();
    for (let i = 0; i < 4; i++) { const x = x0 + W * (0.125 + i * 0.25), g = ctx.createRadialGradient(x, y0 + H * 0.8, 2, x, y0 + H * 0.8, 24); g.addColorStop(0, 'rgba(239,68,68,.95)'); g.addColorStop(1, 'rgba(239,68,68,0)'); ctx.fillStyle = g; ctx.fillRect(x - 26, y0 + H * 0.8 - 26, 52, 40); }
    const xa = x0 + W * 0.375, xb = x0 + W * 0.625, yy = y0 + H * 0.68; ctx.strokeStyle = '#fde047'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(xa, yy); ctx.lineTo(xb, yy); ctx.moveTo(xa, yy - 5); ctx.lineTo(xa, yy + 5); ctx.moveTo(xb, yy - 5); ctx.lineTo(xb, yy + 5); ctx.stroke(); label(ctx, `${fmtNum(d.lam * 50, 1)} cm`, (xa + xb) / 2, yy - 8, '#fde047', 13, 'center', 'bold');
    const px = x0 + W + w * 0.09; ctx.fillStyle = '#052e16'; ctx.fillRect(px - 26, y0 + 8, 52, 22); label(ctx, `0:${String(59 - Math.floor(t) % 60).padStart(2, '0')}`, px, y0 + 24, '#4ade80', 14, 'center', 'bold');
    ctx.fillStyle = '#334155'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(px - 16 + (i % 3) * 16, y0 + 54 + Math.floor(i / 3) * 18, 5, 0, 7); ctx.fill(); }
  }
});

FV.register({
  id: 'sensacao', cat: 5, level: 1, icon: '🥵', title: 'Sensação Térmica (Vento & Umidade)',
  subtitle: 'O termômetro marca uma coisa e a sua pele sente outra. Por quê?',
  keywords: 'sensacao termica vento frio calor umidade suor abafado clima tempo ventilador indice',
  tryIt: 'A 33 °C, suba a umidade de 40% para 80%. A sensação passa de quanto?',
  presets: [{ name: 'Verão abafado no litoral', values: { T: 33, U: 75, v: 5 } }, { name: 'Tarde seca no cerrado', values: { T: 34, U: 40, v: 10 } }, { name: 'Minuano no Sul', values: { T: 4, U: 70, v: 40 } }, { name: 'Dia agradável', values: { T: 22, U: 55, v: 8 } }],
  controls: [rng('T', 'Temperatura do ar', -20, 43, 0.5, '°C', 33), rng('U', 'Umidade relativa', 40, 100, 1, '%', 75), rng('v', 'Vento', 0, 100, 1, 'km/h', 5)],
  compute(v) {
    let S = v.T, modo = 'neutro';
    if (v.T <= 10 && v.v >= 4.8) { const k = Math.pow(v.v, 0.16); S = 13.12 + 0.6215 * v.T - 11.37 * k + 0.3965 * v.T * k; modo = 'frio'; }
    else if (v.T >= 27) { const F = v.T * 9 / 5 + 32, R = v.U; const HI = -42.379 + 2.04901523 * F + 10.14333127 * R - 0.22475541 * F * R - 6.83783e-3 * F * F - 5.481717e-2 * R * R + 1.22874e-3 * F * F * R + 8.5282e-4 * F * R * R - 1.99e-6 * F * F * R * R; S = Math.max(v.T, (HI - 32) * 5 / 9); modo = 'calor'; }
    const es = 6.112 * Math.exp(17.62 * v.T / (243.12 + v.T)), g = Math.log(v.U / 100) + 17.62 * v.T / (243.12 + v.T), To = 243.12 * g / (17.62 - g), risco = S >= 54 ? 'Perigo extremo' : S >= 41 ? 'Perigo: risco de insolação' : S >= 32 ? 'Cuidado extra com esforço' : S <= -27 ? 'Risco de congelamento da pele' : S <= 0 ? 'Agasalhe-se bem' : 'Confortável ou quase';
    return {
      alert: S >= 41 ? '⚠️ Evite esforço ao ar livre, beba água e procure sombra.' : '',
      results: [res('Sensação térmica', S, '°C', 1, risco, true), res('Diferença para o termômetro', S - v.T, '°C', 1, modo === 'frio' ? 'O vento rouba calor' : modo === 'calor' ? 'O suor evapora menos' : 'Sem efeito importante'), res('Ponto de orvalho', To, '°C', 1, 'Superfícies abaixo disso ficam molhadas')],
      scale: `O ponto de orvalho é a temperatura em que o copo gelado “sua”. Acima de 21 °C o ar já parece <strong>abafado</strong>. Neste ar cabem ${fmtNum(216.7 * es / (v.T + 273.15), 1)} g de vapor por m³, e há ${fmtNum(216.7 * es * v.U / 100 / (v.T + 273.15), 1)} g.`,
      simple: 'Seu corpo se refresca <strong>evaporando suor</strong>. Se o ar já está cheio de água, o suor não seca e você sente mais calor. No frio, o vento varre o ar morninho que fica grudado na pele, e você sente mais frio.',
      tech: { formula: modo === 'frio' ? 'S = 13,12 + 0,6215·T − 11,37·v^0,16 + 0,3965·T·v^0,16' : 'Índice de calor de Rothfusz (NWS):\nregressão em T (°F) e umidade (%)\nT_orv = 243,12·γ / (17,62 − γ)', steps: modo === 'frio' ? `v^0,16 = ${v.v}^0,16 = ${fmtNum(Math.pow(v.v, 0.16), 3)}\nS = ${fmtNum(S, 1)} °C` : modo === 'calor' ? `T = ${fmtNum(v.T * 9 / 5 + 32, 1)} °F, UR = ${v.U}%\nS = ${fmtNum(S * 9 / 5 + 32, 1)} °F = ${fmtNum(S, 1)} °C\nT_orv = ${fmtNum(To, 1)} °C` : `Entre 10 e 27 °C os índices oficiais não se aplicam:\nS ≈ T = ${v.T} °C`, consts: ['Frio: T ≤ 10 °C e v ≥ 4,8 km/h', 'Calor: T ≥ 27 °C e UR ≥ 40%'] },
      expert: 'Os índices são ajustes empíricos, não temperaturas termodinâmicas: o vento nunca esfria um objeto abaixo da temperatura do ar, só acelera a troca (h convectivo ≈ v^0,5–0,6). O índice de Rothfusz (1990) ajusta o modelo fisiológico de Steadman e tem erro de ±0,7 °C. Fora da faixa de validade (por exemplo 43 °C com 100% de umidade, condição que não ocorre na Terra) o resultado extrapola e perde sentido. Para segurança no trabalho use IBUTG/WBGT, que inclui radiação solar; bulbo úmido acima de ~31–35 °C é o limite de sobrevivência.',
      anim: { S, v: v.v, U: v.U, T: v.T }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    const hot = clamp((d.S + 5) / 50, 0, 1), col = `rgb(${Math.round(80 + 170 * hot)},${Math.round(170 - 60 * hot)},${Math.round(240 - 180 * hot)})`, cx = w * 0.42, cy = h * 0.5, r = Math.min(w, h) * 0.2;
    const g = ctx.createRadialGradient(cx, cy, r * 0.6, cx, cy, r * 2.2); g.addColorStop(0, col.replace('rgb', 'rgba').replace(')', ',.4)')); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill(); ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(cx - r * 0.35, cy - r * 0.15, r * 0.09, 0, 7); ctx.arc(cx + r * 0.35, cy - r * 0.15, r * 0.09, 0, 7); ctx.fill();
    ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 4; ctx.beginPath(); if (d.S > 32 || d.S < 8) { for (let i = 0; i <= 20; i++) { const x = cx - r * 0.4 + r * 0.8 * i / 20, y = cy + r * 0.4 + Math.sin(i * 1.2 + (d.S < 8 ? t * 25 : 0)) * 4; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } } else ctx.arc(cx, cy + r * 0.12, r * 0.45, 0.4, Math.PI - 0.4); ctx.stroke();
    if (d.S > 30) for (let i = 0; i < 5; i++) { const p = (t * 0.4 + i / 5) % 1; ctx.fillStyle = `rgba(125,211,252,${1 - p})`; ctx.beginPath(); ctx.arc(cx + (i - 2) * r * 0.42, cy - r * 0.6 + p * r * 1.8, 4, 0, 7); ctx.fill(); }
    const n = Math.round(4 + d.v / 6); ctx.strokeStyle = 'rgba(203,213,225,.5)'; ctx.lineWidth = 2; for (let i = 0; i < n; i++) { const p = (t * (0.1 + d.v / 60) + i * 0.7549) % 1, x = p * (w + 80) - 80, y = 20 + ((i * 0.5698) % 1) * (h - 40); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 24 + d.v * 0.4, y); ctx.stroke(); }
    label(ctx, `${fmtNum(d.S, 1)} °C`, w - 80, h / 2, col, 20, 'center', 'bold'); label(ctx, 'sua pele sente', w - 80, h / 2 + 20, '#94a3b8', 12); label(ctx, `termômetro: ${fmtNum(d.T, 1)} °C`, w - 80, h / 2 + 42, '#e2e8f0', 12);
  }
});

FV.register({
  id: 'pneu', cat: 1, level: 1, icon: '🚙', title: 'Pressão do Pneu (Frio x Quente)',
  subtitle: 'Por que calibrar com o pneu frio? E que tamanho tem a “pegada” do carro no chão?',
  keywords: 'pneu calibrar pressao psi libras carro bicicleta posto temperatura ar gases area contato',
  tryIt: 'Calibre 32 psi a 20 °C e aqueça o pneu até 60 °C rodando na estrada.',
  presets: [{ name: 'Carro popular na estrada', values: { p: 32, T1: 20, T2: 60, m: 1100, n: 4 } }, { name: 'Manhã de geada', values: { p: 32, T1: 28, T2: 0, m: 1100, n: 4 } }, { name: 'Bicicleta de corrida', values: { p: 100, T1: 22, T2: 35, m: 80, n: 2 } }],
  controls: [rng('p', 'Pressão calibrada', 10, 130, 1, 'psi', 32), rng('T1', 'Temperatura ao calibrar', -5, 60, 1, '°C', 20), rng('T2', 'Temperatura do pneu depois', -10, 100, 1, '°C', 60), rng('m', 'Massa do veículo com carga', 60, 3000, 10, 'kg', 1100), sel('n', 'Número de pneus', [['2 (bicicleta, moto)', 2], ['4 (carro)', 4]], 4)],
  compute(v) {
    const atm = 14.696, p2 = (v.p + atm) * (v.T2 + 273.15) / (v.T1 + 273.15) - atm, A = v.m * PHYS.g / v.n / (v.p * 6894.757), cm = A * 1e4;
    return {
      alert: p2 < v.p * 0.8 ? '⚠️ Pneu mais de 20% abaixo do calibrado: gasta mais, aquece e perde aderência.' : '',
      results: [res('Pressão com o pneu nesta temperatura', p2, 'psi', 1, `${p2 >= v.p ? '+' : ''}${fmtNum(p2 - v.p, 1)} psi`, true), res('Área de contato por pneu', cm, 'cm²', 0, `Um quadrado de ${fmtNum(Math.sqrt(cm), 1)} cm de lado`), res('Pressão absoluta', (p2 + atm) * 6.894757, 'kPa', 0, 'Manométrica + atmosférica')],
      scale: `O veículo inteiro de ${fmtNum(v.m, 0)} kg se apoia em só <strong>${fmtNum(cm * v.n, 0)} cm²</strong>, menos do que ${fmtNum(Math.max(1, Math.ceil(cm * v.n / 624)), 0)} folha(s) A4. É essa pegada que segura você na curva.`,
      simple: 'O ar dentro do pneu é um montão de bolinhas batendo na borracha. <strong>Quanto mais quente, mais rápido elas batem</strong> e mais a pressão sobe. Por isso calibre antes de rodar, com o pneu frio.',
      tech: { formula: 'P₁/T₁ = P₂/T₂  (volume constante, P absoluta, T em K)\nA = m·g / (n · P)', steps: `P₂ = (${v.p} + 14,7) × ${fmtNum(v.T2 + 273.15, 1)}/${fmtNum(v.T1 + 273.15, 1)} − 14,7 = ${fmtNum(p2, 1)} psi\nA = ${v.m} × 9,81 / (${v.n} × ${fmtNum(v.p * 6894.757, 0)} Pa) = ${fmtNum(A, 5)} m²`, consts: ['1 psi = 6895 Pa', '1 atm = 14,7 psi'] },
      expert: 'Lei de Gay-Lussac com volume constante; o erro clássico é usar pressão manométrica ou temperatura em Celsius. Regra prática: ~1 psi a cada 5–6 °C para pneus de 30 psi. A área real difere de P·A = N porque a carcaça sustenta parte da carga e a distribuição não é uniforme (maior nos ombros se murcho, no centro se cheio demais). O nitrogênio se comporta quase igual ao ar: a vantagem é não ter vapor d’água.',
      anim: { p2, p: v.p, T: v.T2 }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    const cx = w * 0.4, gy = h - 34, squash = clamp(32 / Math.max(6, d.p2) * 0.05, 0.01, 0.18), R = Math.min(w * 0.3, h * 0.38), cy = gy - R * (1 - squash);
    ctx.fillStyle = '#334155'; ctx.fillRect(0, gy, w, 34); ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, gy); ctx.clip(); ctx.fillStyle = '#0f172a'; ctx.strokeStyle = '#64748b'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(cx, cy, R * 0.92, 0, 7); ctx.fill(); ctx.restore();
    const sp = 0.6 * Math.sqrt((d.T + 273) / 293), hot = clamp(d.T / 80, 0, 1); ctx.fillStyle = `rgb(${Math.round(90 + 160 * hot)},${Math.round(180 - 70 * hot)},${Math.round(250 - 190 * hot)})`;
    for (let i = 0; i < 46; i++) { const a = i * 2.399 + t * sp * (i % 2 ? 1 : -1), rr = R * (0.58 + 0.3 * Math.abs(Math.sin(t * sp * 2.2 + i))), y = Math.min(gy - 6, cy + Math.sin(a) * rr); ctx.beginPath(); ctx.arc(cx + Math.cos(a) * rr, y, 3, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#94a3b8'; ctx.beginPath(); ctx.arc(cx, cy, R * 0.5, 0, 7); ctx.fill(); ctx.strokeStyle = '#475569'; ctx.lineWidth = 5; for (let i = 0; i < 5; i++) { const a = i * 1.2566 + t; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * R * 0.48, cy + Math.sin(a) * R * 0.48); ctx.stroke(); }
    const hw = R * Math.sqrt(2 * squash); ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(cx - hw, gy + 2); ctx.lineTo(cx + hw, gy + 2); ctx.stroke(); label(ctx, 'pegada', cx, gy + 22, '#fbbf24', 12);
    label(ctx, `${fmtNum(d.p2, 1)} psi`, w - 78, h / 2, '#fbbf24', 20, 'center', 'bold'); label(ctx, `a ${fmtNum(d.T, 0)} °C`, w - 78, h / 2 + 20, '#94a3b8', 12);
  }
});

/* ======================= TRÂNSITO ======================= */
FV.register({
  id: 'cinto', cat: 1, level: 2, icon: '💺', title: 'Cinto de Segurança & Airbag',
  subtitle: 'Por que alguns centímetros a mais de freada salvam a sua vida?',
  keywords: 'cinto seguranca airbag batida colisao acidente carro forca g desaceleracao impacto capacete',
  tryIt: 'Troque “sem cinto” (2 cm) por “cinto + airbag” (60 cm) e compare a força.',
  presets: [{ name: 'Sem cinto, bate no painel (2 cm)', values: { v: 50, m: 70, d: 2 } }, { name: 'Só com cinto (30 cm)', values: { v: 50, m: 70, d: 30 } }, { name: 'Cinto + airbag (60 cm)', values: { v: 50, m: 70, d: 60 } }, { name: 'Criança no colo, 60 km/h', values: { v: 60, m: 12, d: 30 } }],
  controls: [rng('v', 'Velocidade na batida', 5, 140, 1, 'km/h', 50), rng('m', 'Massa da pessoa', 3, 150, 1, 'kg', 70), rng('d', 'Distância em que o corpo para', 1, 120, 1, 'cm', 30)],
  compute(v) {
    const u = v.v / 3.6, d = v.d / 100, a = u * u / (2 * d), F = v.m * a, tp = 2 * d / u, H = u * u / (2 * PHYS.g), g = a / PHYS.g;
    return {
      alert: g > 80 ? '⚠️ Acima de ~80 g no tronco, a chance de lesão grave ou morte é muito alta.' : '',
      results: [res('Força média sobre o corpo', F / 1000, 'kN', 1, `Como sustentar ${fmtNum(F / PHYS.g, 0)} kg`, true), res('Desaceleração', g, 'g', 1, `Parada em ${fmtNum(tp * 1000, 0)} ms (um piscar leva 150 ms)`), res('Queda equivalente', H, 'm', 1, `Como cair do ${fmtNum(Math.max(1, Math.round(H / 3)), 0)}º andar`)],
      scale: `Ninguém consegue “se segurar com os braços”: seria preciso empurrar <strong>${fmtNum(F / PHYS.g, 0)} kg</strong>. E os braços aguentam uns 50 a 100 kg por um instante.`,
      simple: 'Quando o carro para de repente, você <strong>continua andando</strong> (isso é a inércia). O cinto e o airbag fazem você parar aos poucos, numa distância maior. Mais distância, menos força, menos machucado.',
      tech: { formula: 'F · d = ½ · m · v²\na = v² / (2d)\nh_equivalente = v² / (2g)', steps: `v = ${v.v}/3,6 = ${fmtNum(u, 2)} m/s\na = ${fmtNum(u, 2)}² / (2 × ${d}) = ${fmtNum(a, 0)} m/s² = ${fmtNum(g, 1)} g\nF = ${v.m} × ${fmtNum(a, 0)} = ${fmtNum(F, 0)} N\nh = ${fmtNum(H, 1)} m`, consts: ['g = 9,81 m/s²', 'Desaceleração constante (média)'] },
      expert: 'O impulso m·Δv é o mesmo com ou sem cinto; muda o trabalho por unidade de distância, F̄ = ΔE_c/d. O valor é médio: o pico real é 1,5–2× maior. Critérios de lesão usam aceleração filtrada no tempo: HIC₁₅ = max[(t₂−t₁)(ā)^2,5] &lt; 700 para a cabeça e 60 g por 3 ms no tórax. A zona de deformação do carro soma-se ao alongamento do cinto e ao colapso do airbag; pré-tensionadores antecipam o início da desaceleração.',
      anim: { d: v.d, v: v.v, g }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    const gy = h - 40, wall = w - 60, cyc = (t % 3.2) / 3.2, hit = 0.5, x = cyc < hit ? 50 + (wall - 130) * (cyc / hit) : wall - 80;
    ctx.fillStyle = '#334155'; ctx.fillRect(0, gy, w, 40); ctx.fillStyle = '#64748b'; ctx.fillRect(wall, gy - 150, 26, 150); ctx.strokeStyle = '#475569'; for (let i = 0; i < 6; i++) ctx.strokeRect(wall, gy - 150 + i * 25, 26, 25);
    ctx.save(); const cr = cyc > hit ? 0.88 : 1; ctx.translate(x, gy); ctx.scale(cr, 1); drawCar(ctx, 0, 0, 2, '#3b82f6'); ctx.restore();
    const p = cyc > hit ? Math.min(1, (cyc - hit) / 0.13) : 0, move = Math.min(38, 6 + d.d * 0.5) * (1 - (1 - p) ** 2), hx = x - 14 + move, hy = gy - 58;
    if (cyc > hit && d.d >= 45) { ctx.fillStyle = 'rgba(248,250,252,.9)'; ctx.beginPath(); ctx.arc(x + 34, hy + 6, 15 * p, 0, 7); ctx.fill(); }
    ctx.fillStyle = d.g > 80 && cyc > hit ? '#ef4444' : '#fde047'; ctx.beginPath(); ctx.arc(hx, hy, 8, 0, 7); ctx.fill(); ctx.fillRect(hx - 5, hy + 8, 10, 20);
    if (d.d >= 20) { ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(hx - 6, hy + 8); ctx.lineTo(hx + 6, hy + 26); ctx.stroke(); }
    if (cyc > hit && cyc < hit + 0.15) for (let i = 0; i < 8; i++) { const a = Math.PI + (i - 3.5) * 0.3, r = 90 * (cyc - hit) / 0.15; ctx.fillStyle = '#fbbf24'; ctx.fillRect(wall + Math.cos(a) * r, gy - 40 + Math.sin(a) * r, 4, 4); }
    label(ctx, `${fmtNum(d.v, 0)} km/h`, 60, 32, '#e2e8f0', 14, 'center', 'bold'); label(ctx, `${fmtNum(d.g, 0)} g`, w / 2, 34, d.g > 80 ? '#f87171' : d.g > 40 ? '#fbbf24' : '#4ade80', 20, 'center', 'bold');
  }
});

FV.register({
  id: 'curva', cat: 2, level: 2, icon: '↪️', title: 'Carro na Curva (Derrapagem)',
  subtitle: 'Qual é a velocidade máxima de uma curva seca, molhada ou inclinada?',
  keywords: 'curva carro derrapar aquaplanagem chuva atrito centripeta pista rodovia inclinacao autodromo moto',
  tryIt: 'Compare asfalto seco e molhado na mesma curva: quanto a velocidade precisa cair?',
  presets: [{ name: 'Alça de acesso seca', values: { r: 60, mu: 0.8, th: 0, v: 60 } }, { name: 'A mesma alça com chuva', values: { r: 60, mu: 0.4, th: 0, v: 60 } }, { name: 'Oval inclinado', values: { r: 300, mu: 0.9, th: 24, v: 300 } }],
  controls: [rng('v', 'Velocidade do carro', 10, 350, 1, 'km/h', 60), rng('r', 'Raio da curva', 10, 600, 5, 'm', 60), sel('mu', 'Piso', [['Asfalto seco (μ = 0,8)', 0.8], ['Pneu esportivo (μ = 0,9)', 0.9], ['Asfalto molhado (μ = 0,4)', 0.4], ['Terra solta (μ = 0,3)', 0.3], ['Gelo (μ = 0,1)', 0.1]], 0.8), rng('th', 'Inclinação da pista', 0, 35, 1, '°', 0)],
  compute(v) {
    const th = v.th * Math.PI / 180, u = v.v / 3.6, den = 1 - v.mu * Math.tan(th), vm = Math.sqrt(PHYS.g * v.r * (v.mu + Math.tan(th)) / den), ac = u * u / v.r, over = u / vm;
    return {
      alert: over > 1 ? '⚠️ Rápido demais: o carro sai pela tangente!' : '',
      results: [res('Velocidade máxima', vm * 3.6, 'km/h', 0, over > 1 ? 'Você passou do limite' : `Você usa ${fmtNum(over * over * 100, 0)}% do limite de força`, true), res('Aceleração centrípeta', ac / PHYS.g, 'g', 2, `${fmtNum(ac, 1)} m/s² para o centro`), res('Empurrão lateral em 70 kg', 70 * ac, 'N', 0, `Como ${fmtNum(70 * ac / PHYS.g, 0)} kg empurrando você`)],
      scale: `Na chuva (μ = 0,4), esta curva sem inclinação só aguenta <strong>${fmtNum(Math.sqrt(0.4 * PHYS.g * v.r) * 3.6, 0)} km/h</strong>. A massa do carro não aparece na conta: caminhão e moto têm o mesmo limite de derrapagem (mas o caminhão pode tombar antes).`,
      simple: 'O carro quer seguir reto. Quem o puxa para dentro da curva é o <strong>atrito dos pneus</strong>. Se você vai rápido demais ou o chão está molhado, o atrito não dá conta e o carro escapa reto.',
      tech: { formula: 'Pista plana: v_máx = √(μ·g·r)\nInclinada: v_máx = √[g·r·(μ + tan θ)/(1 − μ·tan θ)]\na_c = v²/r', steps: `v_máx = √[9,81 × ${v.r} × (${v.mu} + ${fmtNum(Math.tan(th), 3)}) / ${fmtNum(den, 3)}]\n= ${fmtNum(vm, 2)} m/s = ${fmtNum(vm * 3.6, 0)} km/h\na_c = ${fmtNum(u, 2)}²/${v.r} = ${fmtNum(ac, 2)} m/s²`, consts: ['g = 9,81 m/s²', 'μ estático, sem sustentação aerodinâmica'] },
      expert: 'Modelo de massa pontual. No carro real a transferência lateral de carga reduz o μ efetivo (sensibilidade à carga vertical) e o ângulo de deriva do pneu governa a força (modelo de Pacejka). Frear dentro da curva divide o orçamento do “círculo de atrito”: √(F_x² + F_y²) ≤ μN; por isso se freia antes. O tombamento ocorre se v² &gt; g·r·(b/2)/h_cm, crítico para SUVs e caminhões.',
      anim: { over, th: v.th, v: v.v }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    const cx = w * 0.5, cy = h * 0.55, rx = Math.min(w * 0.36, h * 0.62), ry = Math.min(h * 0.36, rx), slip = d.over > 1;
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 46; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, 7); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 2; ctx.setLineDash([10, 12]); ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    const w0 = clamp(d.v / 90, 0.25, 2), per = 2 * Math.PI / w0, tt = t % per, exit = slip ? 0.72 * per : 1e9; let a = -tt * w0, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry, dir = Math.atan2(-Math.cos(a) * ry, Math.sin(a) * rx);
    if (tt > exit) { const a0 = -exit * w0, tx = Math.sin(a0) * rx, ty = -Math.cos(a0) * ry, k = (tt - exit) * w0; x = cx + Math.cos(a0) * rx + tx * k; y = cy + Math.sin(a0) * ry + ty * k; dir = Math.atan2(ty, tx) + k * 2.5; ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 3; ctx.setLineDash([4, 5]); ctx.beginPath(); ctx.moveTo(cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry); ctx.lineTo(x, y); ctx.stroke(); ctx.setLineDash([]); }
    else arrow(ctx, x, y, x + (cx - x) * 0.4, y + (cy - y) * 0.4, '#4ade80', 3);
    ctx.save(); ctx.translate(x, y); ctx.rotate(dir); ctx.fillStyle = slip ? '#ef4444' : '#3b82f6'; ctx.beginPath(); ctx.roundRect(-16, -9, 32, 18, 5); ctx.fill(); ctx.fillStyle = '#0f172a'; ctx.fillRect(2, -7, 6, 14); ctx.restore();
    label(ctx, slip ? 'DERRAPOU' : 'atrito segura', cx, cy + 5, slip ? '#f87171' : '#4ade80', 15, 'center', 'bold');
  }
});

FV.register({
  id: 'elevador', cat: 2, level: 1, icon: '🏢', title: 'Balança no Elevador (Peso Aparente)',
  subtitle: 'Por que você fica “mais leve” quando o elevador desce?',
  keywords: 'elevador balanca peso aparente aceleracao newton frio na barriga queda livre imponderabilidade montanha russa',
  tryIt: 'Coloque aceleração de −9,81 m/s²: a balança zera. É o que os astronautas sentem!',
  presets: [{ name: 'Partindo para cima', values: { m: 70, a: 1.2 } }, { name: 'Partindo para baixo', values: { m: 70, a: -1.2 } }, { name: 'Cabo rompido', values: { m: 70, a: -9.81 } }, { name: 'Lançamento de foguete (3 g)', values: { m: 70, a: 19.62 } }],
  controls: [rng('m', 'Sua massa', 10, 150, 1, 'kg', 70), rng('a', 'Aceleração (+ para cima, − para baixo)', -9.81, 20, 0.01, 'm/s²', 1.2)],
  compute(v) {
    const N = Math.max(0, v.m * (9.81 + v.a)), lido = N / 9.81, G = N / (v.m * 9.81);
    return {
      results: [res('A balança marca', lido, 'kg', 1, `Sua massa continua ${v.m} kg`, true), res('Força do piso (normal)', N, 'N', 0, 'É ela que você sente como peso'), res('Você sente', G, 'g', 2, G < 0.01 ? 'Imponderabilidade!' : G > 1 ? 'Mais pesado' : G < 1 ? 'Mais leve' : 'Normal')],
      scale: G < 0.01 ? 'Na Estação Espacial a gravidade ainda é <strong>~89% da nossa</strong>. Os astronautas flutuam porque estão em queda livre o tempo todo, como neste elevador.' : `Repare: com velocidade constante, subindo ou descendo, a balança marca o normal. O que muda o peso aparente é a <strong>aceleração</strong>, não a velocidade.`,
      simple: 'A balança mede <strong>quanto o chão empurra você</strong>. Quando o elevador arranca para cima, o chão empurra mais forte. Quando começa a descer, o chão “foge” dos seus pés e empurra menos: é o frio na barriga!',
      tech: { formula: 'N − m·g = m·a\nN = m · (g + a)\nleitura = N / g', steps: `N = ${v.m} × (9,81 + (${v.a})) = ${fmtNum(N, 1)} N\nleitura = ${fmtNum(N, 1)} / 9,81 = ${fmtNum(lido, 1)} kg`, consts: ['g = 9,81 m/s²'] },
      expert: 'Num referencial acelerado surge a força inercial −ma, indistinguível localmente da gravidade: o princípio da equivalência de Einstein (1907), “a ideia mais feliz da minha vida”. Acelerômetros medem força específica (N/m), não aceleração coordenada: um celular parado sobre a mesa indica +g, e em queda livre indica zero. Use a aba Sensores para comprovar.',
      anim: { a: v.a, lido, G }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    const cx = w * 0.4, bw = Math.min(170, w * 0.36), bh = h * 0.68, off = Math.sin(t * 1.2) * 0, cy = h / 2 + off, sh = ((t * d.a * 22) % 40 + 40) % 40;
    ctx.strokeStyle = 'rgba(148,163,184,.25)'; ctx.lineWidth = 2; for (let y = -40; y < h + 40; y += 40) { ctx.beginPath(); ctx.moveTo(cx - bw * 0.75, y + sh); ctx.lineTo(cx - bw * 0.62, y + sh); ctx.moveTo(cx + bw * 0.62, y + sh); ctx.lineTo(cx + bw * 0.75, y + sh); ctx.stroke(); }
    if (d.a > -9.8) { ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx, cy - bh / 2); ctx.stroke(); }
    ctx.fillStyle = 'rgba(30,41,59,.85)'; ctx.strokeStyle = '#64748b'; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(cx - bw / 2, cy - bh / 2, bw, bh, 8); ctx.fill(); ctx.stroke();
    const fl = cy + bh / 2 - 6, floatY = d.G < 0.02 ? 26 + Math.sin(t * 1.5) * 9 : 0, sq = clamp(1 - (d.G - 1) * 0.12, 0.75, 1.06), H = 86 * sq, fy = fl - 16 - floatY;
    ctx.fillStyle = '#e2e8f0'; ctx.fillRect(cx - 28, fl - 14, 56, 12); ctx.strokeStyle = '#1e88d6'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.save(); if (floatY) { ctx.translate(cx, fy - H / 2); ctx.rotate(Math.sin(t * 0.8) * 0.2); ctx.translate(-cx, -(fy - H / 2)); }
    ctx.beginPath(); ctx.moveTo(cx - 9, fy); ctx.lineTo(cx, fy - H * 0.4); ctx.lineTo(cx + 9, fy); ctx.moveTo(cx, fy - H * 0.4); ctx.lineTo(cx, fy - H * 0.75); const arm = d.G < 0.02 ? -H * 0.95 : d.G < 0.8 ? -H * 0.62 : -H * 0.42; ctx.moveTo(cx - 18, fy + arm); ctx.lineTo(cx, fy - H * 0.7); ctx.lineTo(cx + 18, fy + arm); ctx.stroke(); ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(cx, fy - H * 0.9, 11, 0, 7); ctx.fill(); ctx.restore(); ctx.lineCap = 'butt';
    if (Math.abs(d.a) > 0.05) arrow(ctx, cx + bw * 0.9, cy, cx + bw * 0.9, cy - clamp(d.a * 14, -90, 90), '#fbbf24', 4);
    label(ctx, `${fmtNum(d.lido, 1)} kg`, w - 72, h / 2, '#7dd3fc', 20, 'center', 'bold'); label(ctx, 'balança', w - 72, h / 2 + 20, '#94a3b8', 12);
  }
});

/* ======================= ESPORTE & AR ======================= */
FV.register({
  id: 'bicicleta', cat: 2, level: 2, icon: '🚴', title: 'Pedalando (Vento, Subida & Atrito)',
  subtitle: 'Quantos watts suas pernas precisam para vencer o ar, o chão e a ladeira?',
  keywords: 'bicicleta bike pedalar ciclismo vento arrasto subida ladeira potencia watts rolamento',
  tryIt: 'No plano, passe de 20 para 40 km/h: a potência não dobra, multiplica por uns 6!',
  presets: [{ name: 'Passeio no parque', values: { v: 15, m: 85, i: 0, vento: 0, cda: 0.5 } }, { name: 'Subida de 8%', values: { v: 10, m: 80, i: 8, vento: 0, cda: 0.45 } }, { name: 'Vento contra', values: { v: 25, m: 80, i: 0, vento: 25, cda: 0.4 } }, { name: 'Ciclista profissional', values: { v: 45, m: 78, i: 0, vento: 0, cda: 0.28 } }],
  controls: [rng('v', 'Velocidade', 3, 70, 1, 'km/h', 25), rng('m', 'Massa (você + bicicleta)', 30, 160, 1, 'kg', 85), rng('i', 'Inclinação da rua', -5, 20, 0.5, '%', 0), rng('vento', 'Vento contra (negativo = a favor)', -40, 60, 1, 'km/h', 0), sel('cda', 'Postura', [['Ereto, roupa larga (0,50 m²)', 0.5], ['Bicicleta urbana (0,45 m²)', 0.45], ['Inclinado (0,40 m²)', 0.4], ['Aerodinâmico (0,28 m²)', 0.28]], 0.45)],
  compute(v) {
    const u = v.v / 3.6, r = u + v.vento / 3.6, th = Math.atan(v.i / 100), Fa = 0.5 * 1.2 * v.cda * r * Math.abs(r), Fr = 0.005 * v.m * PHYS.g * Math.cos(th), Fg = v.m * PHYS.g * Math.sin(th), F = Fa + Fr + Fg, P = Math.max(0, F * u / 0.97), kcalh = P / 0.24 * 3600 / 4184;
    return {
      results: [res('Potência nas pernas', P, 'W', 0, P === 0 ? 'Desce sozinho!' : P < 100 ? 'Ritmo de passeio' : P < 220 ? 'Bom treino' : P < 400 ? 'Nível de atleta' : 'Só um profissional aguenta', true), res('Força do ar', Fa, 'N', 1, `${fmtNum(F > 0 ? clamp(Fa / F * 100, 0, 100) : 0, 0)}% da resistência total`), res('Energia gasta', kcalh, 'kcal/h', 0, 'Corpo com ~24% de eficiência')],
      scale: `Força do ar ${fmtNum(Fa, 1)} N · chão ${fmtNum(Fr, 1)} N · ladeira ${fmtNum(Fg, 1)} N. Pedalar no “vácuo” atrás de outro ciclista corta a força do ar em <strong>25 a 40%</strong>.`,
      simple: 'No plano e rápido, quem mais segura você é o <strong>ar</strong>. Na subida, é o seu <strong>peso</strong>. Por isso ciclista de corrida se abaixa no plano, e na montanha quer ser leve.',
      tech: { formula: 'F = ½ρC_dA·(v+v_vento)² + C_rr·m·g·cosθ + m·g·senθ\nP = F · v / η', steps: `F_ar = ½ × 1,2 × ${v.cda} × ${fmtNum(r, 2)}² = ${fmtNum(Fa, 1)} N\nF_rol = 0,005 × ${v.m} × 9,81 = ${fmtNum(Fr, 1)} N\nF_ladeira = ${fmtNum(Fg, 1)} N\nP = ${fmtNum(F, 1)} × ${fmtNum(u, 2)} / 0,97 = ${fmtNum(P, 0)} W`, consts: ['ρ_ar = 1,2 kg/m³', 'C_rr = 0,005', 'η_corrente = 0,97'] },
      expert: 'P_ar ∝ v³ em ar parado. Com vento, a potência depende de (v+w)²·v: um vento contra de 25 km/h a 25 km/h exige 4× a potência aerodinâmica. A velocidade em que arrasto e rolamento se igualam é √(2C_rr·m·g/(ρC_dA)) ≈ 14 km/h. O modelo despreza a inércia das rodas e o vento lateral (que aumenta C_dA efetivo). Recordistas da hora sustentam ~400 W com C_dA ≈ 0,19 m².',
      anim: { v: v.v, i: v.i, Fa, Fg, Fr, w: v.vento }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    ctx.save(); ctx.translate(w * 0.42, h * 0.72); ctx.rotate(-Math.atan(d.i / 100) * 1.6);
    ctx.strokeStyle = '#475569'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-w, 0); ctx.lineTo(w, 0); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2; const o = (t * d.v * 5) % 50; for (let x = -w; x < w; x += 50) { ctx.beginPath(); ctx.moveTo(x - o, 8); ctx.lineTo(x - o + 22, 8); ctx.stroke(); }
    const R = 25, a = t * d.v / 7; ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 3; [-38, 38].forEach(x => { ctx.beginPath(); ctx.arc(x, -R - 3, R, 0, 7); ctx.stroke(); ctx.lineWidth = 1; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(x, -R - 3); ctx.lineTo(x + Math.cos(a + k * 1.047) * R, -R - 3 + Math.sin(a + k * 1.047) * R); ctx.stroke(); } ctx.lineWidth = 3; });
    ctx.strokeStyle = '#1e88d6'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-38, -28); ctx.lineTo(-4, -28); ctx.lineTo(26, -62); ctx.lineTo(-16, -62); ctx.closePath(); ctx.moveTo(-4, -28); ctx.lineTo(-19, -70); ctx.moveTo(38, -28); ctx.lineTo(26, -70); ctx.stroke();
    ctx.lineCap = 'round'; ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 6; const pa = a * 0.55; [0, Math.PI].forEach(k => { const fx = -4 + Math.cos(pa + k) * 11, fy = -28 + Math.sin(pa + k) * 11, kx = (fx - 19) / 2 + 13, ky = (fy - 72) / 2 - 3; ctx.beginPath(); ctx.moveTo(-19, -74); ctx.lineTo(kx, ky); ctx.lineTo(fx, fy); ctx.stroke(); }); ctx.beginPath(); ctx.moveTo(-19, -74); ctx.lineTo(8, -108); ctx.lineTo(26, -74); ctx.stroke(); ctx.fillStyle = '#fde68a'; ctx.beginPath(); ctx.arc(16, -120, 10, 0, 7); ctx.fill(); ctx.lineCap = 'butt';
    if (Math.abs(d.Fa) > 0.5) arrow(ctx, 110 + clamp(Math.abs(d.Fa) * 1.6, 8, 90) * (d.Fa > 0 ? 1 : -0), -95, 110 + (d.Fa > 0 ? 0 : clamp(-d.Fa * 1.6, 8, 90)), -95, '#7dd3fc', 4); ctx.restore();
    const n = 9; ctx.strokeStyle = 'rgba(125,211,252,.35)'; ctx.lineWidth = 2; for (let i = 0; i < n; i++) { const p = (t * (0.15 + Math.max(0, d.v + d.w) / 60) + i * 0.7549) % 1, y = 24 + i * h * 0.06; ctx.beginPath(); ctx.moveTo(w - p * (w + 60), y); ctx.lineTo(w - p * (w + 60) + 36, y); ctx.stroke(); }
    [['ar', d.Fa, '#7dd3fc'], ['chão', d.Fr, '#a3e635'], ['ladeira', d.Fg, '#fb923c']].forEach(([n, F, c], i) => label(ctx, `${n}: ${fmtNum(F, 1)} N`, w - 14, 24 + i * 18, c, 12, 'right', 'bold'));
  }
});

FV.register({
  id: 'chuva', cat: 2, level: 2, icon: '🌧️', title: 'Gota de Chuva & Granizo (Velocidade Terminal)',
  subtitle: 'Uma gota cai de 2 km de altura. Por que ela não machuca como uma bala?',
  keywords: 'chuva gota granizo queda resistencia do ar arrasto velocidade terminal paraquedas nuvem moeda predio',
  tryIt: 'Compare a gota de 2 mm com o granizo de 40 mm. E sem ar, o que aconteceria?',
  presets: [{ name: 'Gota de chuva (2 mm)', values: { D: 2, rho: 1000, H: 2000 } }, { name: 'Pingo de tempestade (5 mm)', values: { D: 5, rho: 1000, H: 2000 } }, { name: 'Granizo (40 mm)', values: { D: 40, rho: 900, H: 3000 } }, { name: 'Bola de gude do 10º andar', values: { D: 16, rho: 2500, H: 30 } }],
  controls: [rng('D', 'Diâmetro', 1, 100, 0.5, 'mm', 2), rng('rho', 'Densidade do material', 100, 8000, 50, 'kg/m³', 1000), rng('H', 'Altura da queda', 1, 5000, 1, 'm', 2000)],
  compute(v) {
    const D = v.D / 1000, Cd = 0.47, vt = Math.sqrt(4 * PHYS.g * D * v.rho / (3 * Cd * 1.2)), m = v.rho * Math.PI * D ** 3 / 6, vi = vt * Math.sqrt(1 - Math.exp(-2 * PHYS.g * v.H / (vt * vt))), vv = Math.sqrt(2 * PHYS.g * v.H), E = 0.5 * m * vi * vi;
    const arg = PHYS.g * v.H / (vt * vt), tq = arg > 300 ? v.H / vt + vt * Math.LN2 / PHYS.g : vt / PHYS.g * Math.acosh(Math.exp(arg));
    return {
      alert: E > 40 ? '⚠️ Energia suficiente para ferir gravemente uma pessoa.' : '',
      results: [res('Velocidade ao chegar', vi * 3.6, 'km/h', 1, `Velocidade terminal: ${fmtNum(vt * 3.6, 1)} km/h`, true), res('Sem ar chegaria a', vv * 3.6, 'km/h', 0, `${fmtNum(vv / vi, 1)}× mais rápido`), res('Energia do impacto', E, 'J', 3, `Massa de ${fmtNum(m * 1000, 3)} g; queda de ${fmtTime(tq)}`)],
      scale: `Sem atmosfera, cada chuva seria uma rajada de projéteis a <strong>${fmtNum(vv * 3.6, 0)} km/h</strong>. O ar freia a gota até o peso empatar com a resistência: a partir daí a velocidade não aumenta mais.`,
      simple: 'Quanto mais rápido a gota cai, mais o ar empurra para cima. Chega uma hora em que o empurrão do ar fica <strong>igual ao peso</strong>, e a gota para de acelerar. Coisas pequenas chegam nesse ponto rapidinho.',
      tech: { formula: 'm·g = ½·ρ_ar·C_d·A·v_t²\nv_t = √(4·g·D·ρ / (3·C_d·ρ_ar))\nv(h) = v_t·√(1 − e^(−2gh/v_t²))', steps: `v_t = √(4 × 9,81 × ${D} × ${v.rho} / (3 × 0,47 × 1,2)) = ${fmtNum(vt, 2)} m/s\nv(${v.H} m) = ${fmtNum(vi, 2)} m/s = ${fmtNum(vi * 3.6, 1)} km/h\nSem ar: √(2·9,81·${v.H}) = ${fmtNum(vv, 1)} m/s`, consts: ['C_d (esfera) = 0,47', 'ρ_ar = 1,2 kg/m³'] },
      expert: 'C_d = 0,47 vale para esferas lisas com Re entre ~10³ e 2×10⁵. Gotas de 1 mm (Re ≈ 270) têm C_d maior e caem ~20% mais devagar que o modelo (medido: 4,0 m/s para 1 mm, 6,5 m/s para 2 mm, 9,1 m/s para 5 mm). Acima de ~3 mm a gota se achata, e perto de 6 mm se rompe: não existem gotas de 1 cm. Abaixo de ~0,1 mm vale Stokes, v_t ∝ D², e por isso as nuvens “flutuam”.',
      anim: { D: v.D, vt, rho: v.rho }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    const sp = clamp(d.vt / 25, 0.25, 1.6), col = d.rho <= 1000 && d.D < 8 ? '#60a5fa' : d.rho <= 950 ? '#e0f2fe' : '#fbbf24';
    ctx.strokeStyle = 'rgba(125,211,252,.35)'; ctx.lineWidth = 1.5; for (let i = 0; i < 40; i++) { const p = (t * sp * 1.4 + i * 0.7549) % 1, x = ((i * 0.5698) % 1) * w; ctx.beginPath(); ctx.moveTo(x, h - p * h); ctx.lineTo(x, h - p * h + 14); ctx.stroke(); }
    const cx = w * 0.42, cy = h / 2, r = clamp(12 + d.D * 0.8, 14, 64);
    ctx.strokeStyle = 'rgba(203,213,225,.5)'; ctx.lineWidth = 2; for (let k = -3; k <= 3; k++) { ctx.beginPath(); for (let i = 0; i <= 40; i++) { const y = cy + r * 2.4 - i / 40 * r * 4.8, u = (y - cy) / r, def = r * 1.15 * Math.exp(-u * u * 0.45) * (k === 0 ? 0 : Math.sign(k)), wob = u < -1 ? Math.sin(u * 5 + t * 8 + k) * 3 : 0, x = cx + k * r * 0.42 + def * (1 - Math.abs(k) * 0.16) + wob; if (k === 0 && Math.abs(u) < 1.15) { ctx.moveTo(x, y); continue; } i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
    const g = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, 2, cx, cy, r); g.addColorStop(0, '#fff'); g.addColorStop(0.4, col); g.addColorStop(1, '#1e3a8a'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
    arrow(ctx, cx + r + 30, cy, cx + r + 30, cy + 62, '#f87171', 4); arrow(ctx, cx - r - 30, cy, cx - r - 30, cy - 62, '#4ade80', 4); label(ctx, 'peso', cx + r + 30, cy + 78, '#f87171', 12); label(ctx, 'ar', cx - r - 30, cy - 70, '#4ade80', 12);
    label(ctx, `${fmtNum(d.vt * 3.6, 0)} km/h`, w - 72, 34, '#fbbf24', 17, 'center', 'bold'); label(ctx, 'terminal', w - 72, 52, '#94a3b8', 12);
  }
});

FV.register({
  id: 'magnus', cat: 2, level: 3, icon: '⚽', title: 'Chute com Efeito (Magnus)',
  subtitle: 'Como a bola faz curva no ar? A física da falta perfeita.',
  keywords: 'futebol falta efeito curva bola magnus rotacao trivela tenis golfe roberto carlos chute',
  tryIt: 'Zere o giro e veja a bola seguir reto. Depois aumente para 10 voltas por segundo.',
  presets: [{ name: 'Falta à la Roberto Carlos', values: { v: 125, rps: 12, d: 35, m: 0.43, r: 11 } }, { name: 'Falta por cima da barreira', values: { v: 90, rps: 8, d: 20, m: 0.43, r: 11 } }, { name: 'Saque de tênis com efeito', values: { v: 160, rps: 50, d: 18, m: 0.058, r: 3.35 } }],
  controls: [rng('v', 'Velocidade do chute', 30, 220, 1, 'km/h', 90), rng('rps', 'Giro da bola', 0, 80, 1, 'voltas/s', 8), rng('d', 'Distância até o gol', 5, 40, 1, 'm', 20), rng('m', 'Massa da bola', 0.04, 0.7, 0.001, 'kg', 0.43), rng('r', 'Raio da bola', 2, 13, 0.05, 'cm', 11)],
  compute(v) {
    const u = v.v / 3.6, r = v.r / 100, om = 2 * Math.PI * v.rps, S = om * r / u, Cl = S / (2 * S + 1), A = Math.PI * r * r, F = 0.5 * 1.2 * Cl * A * u * u, a = F / v.m, tt = v.d / u, y = 0.5 * a * tt * tt, ang = Math.atan2(a * tt, u) * 180 / Math.PI;
    return {
      results: [res('Desvio lateral', y, 'm', 2, y > 7.32 / 2 ? 'Mais que meio gol!' : 'O gol tem 7,32 m de largura', true), res('Força Magnus', F, 'N', 2, `${fmtNum(F / (v.m * PHYS.g) * 100, 0)}% do peso da bola`), res('Tempo até o gol', tt, 's', 2, `Reação do goleiro ≈ 0,25 s; a trajetória gira ${fmtNum(ang, 1)}°`)],
      scale: `Em ${fmtNum(tt, 2)} s a bola dá <strong>${fmtNum(v.rps * tt, 1)} voltas</strong>. O desvio cresce com o quadrado do tempo: na metade do caminho a curva ainda é só ${fmtNum(y / 4, 2)} m, e isso engana o goleiro.`,
      simple: 'A bola girando <strong>arrasta o ar</strong> junto com ela. De um lado o ar é jogado para trás com mais força, e a bola é empurrada para o outro lado. É assim que ela faz curva sem ninguém tocar!',
      tech: { formula: 'S = ω·r / v\nC_L ≈ S / (2S + 1)\nF = ½·ρ·C_L·A·v²\ndesvio ≈ ½·(F/m)·(d/v)²', steps: `S = ${fmtNum(om, 1)} × ${fmtNum(r, 4)} / ${fmtNum(u, 1)} = ${fmtNum(S, 3)}\nC_L = ${fmtNum(Cl, 3)}\nF = ½ × 1,2 × ${fmtNum(Cl, 3)} × ${fmtNum(A, 4)} × ${fmtNum(u, 1)}² = ${fmtNum(F, 2)} N\ndesvio = ½ × ${fmtNum(a, 1)} × ${fmtNum(tt, 3)}² = ${fmtNum(y, 2)} m`, consts: ['ρ_ar = 1,2 kg/m³', 'Sem arrasto na direção do chute'] },
      expert: 'A sustentação vem da deflexão da esteira pela separação assimétrica da camada-limite (3ª lei de Newton), não apenas de “Bernoulli”. C_L = 1/(2 + v/(ωr)) é um ajuste empírico; medições em bolas de futebol dão 0,15–0,35 para S entre 0,1 e 0,4. O desprezo do arrasto subestima o tempo de voo e, portanto, a curva. Perto do número de Reynolds crítico, uma bola quase sem giro oscila de forma errática (a “folha seca”/knuckleball), e bolas lisas podem exibir efeito Magnus inverso.',
      anim: { y, d: v.d, rps: v.rps, v: v.v }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    ctx.fillStyle = 'rgba(22,101,52,.35)'; ctx.fillRect(0, 0, w, h); const x0 = 44, x1 = w - 56, yb = h * 0.72, sc = Math.min(h * 0.55 / Math.max(3.8, d.y), h / 11), goal = 7.32 * sc;
    ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 4; const gy = yb - d.y * sc; ctx.beginPath(); ctx.moveTo(x1 + 6, gy - goal * 0.15); ctx.lineTo(x1 + 26, gy - goal * 0.15); ctx.lineTo(x1 + 26, gy + goal * 0.85); ctx.lineTo(x1 + 6, gy + goal * 0.85); ctx.stroke();
    ctx.setLineDash([5, 7]); ctx.strokeStyle = 'rgba(248,250,252,.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, yb); ctx.lineTo(x1, yb); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#ef4444'; const bx = x0 + (x1 - x0) * clamp(9.15 / d.d, 0.2, 0.8); for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(bx, yb - d.y * ((bx - x0) / (x1 - x0)) ** 2 * sc - 26 - i * 16, 7, 0, 7); ctx.fill(); }
    const p = Math.min(1, (t % 2.4) / 1.6); ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3; ctx.beginPath(); for (let i = 0; i <= 50; i++) { const k = p * i / 50, x = x0 + (x1 - x0) * k, y = yb - d.y * k * k * sc; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
    const X = x0 + (x1 - x0) * p, Y = yb - d.y * p * p * sc; ctx.save(); ctx.translate(X, Y); ctx.rotate(-t * Math.min(d.rps, 6) * 2); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, 11, 0, 7); ctx.fill(); ctx.fillStyle = '#0f172a'; for (let i = 0; i < 5; i++) { ctx.rotate(1.2566); ctx.beginPath(); ctx.arc(0, -7, 2.6, 0, 7); ctx.fill(); } ctx.restore();
    label(ctx, `desvio: ${fmtNum(d.y, 2)} m`, w / 2, 28, '#fbbf24', 16, 'center', 'bold'); label(ctx, 'vista de cima', w / 2, h - 12, '#cbd5e1', 11);
  }
});
