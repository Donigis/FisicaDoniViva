/* Física Don Viva — novos módulos: Calor & Fluidos, Astronomia, Física Moderna. */
'use strict';

/* ======================= CALOR & FLUIDOS ======================= */
FV.register({
  id: 'resfriamento', cat: 5, level: 1, icon: '☕', title: 'Café Esfriando (Lei de Newton)',
  subtitle: 'Quanto tempo até o café chegar na temperatura ideal para beber?',
  keywords: 'resfriamento newton cafe cha temperatura esfriar xicara garrafa termica exponencial',
  tryIt: 'Troque a xícara pela garrafa térmica e compare os tempos.',
  presets: [
    { name: 'Café na xícara', values: { T0: 90, Ta: 25, k: 0.045, Tal: 60 } },
    { name: 'Sopa no prato', values: { T0: 85, Ta: 22, k: 0.08, Tal: 55 } },
    { name: 'Garrafa térmica', values: { T0: 90, Ta: 25, k: 0.0015, Tal: 60 } }
  ],
  controls: [
    { key: 'T0', label: 'Temperatura inicial', type: 'range', min: 30, max: 100, step: 1, unit: '°C', default: 90 },
    { key: 'Ta', label: 'Temperatura do ambiente', type: 'range', min: -10, max: 40, step: 1, unit: '°C', default: 25 },
    { key: 'k', label: 'Recipiente', type: 'select', default: 0.045, options: [
      { label: 'Prato raso (k = 0,080/min)', value: 0.08 }, { label: 'Xícara de porcelana (k = 0,045/min)', value: 0.045 },
      { label: 'Caneca grossa (k = 0,030/min)', value: 0.03 }, { label: 'Copo de isopor (k = 0,012/min)', value: 0.012 }, { label: 'Garrafa térmica (k = 0,0015/min)', value: 0.0015 }] },
    { key: 'Tal', label: 'Temperatura desejada', type: 'range', min: 0, max: 95, step: 1, unit: '°C', default: 60 }
  ],
  compute(v) {
    const ok = (v.Tal - v.Ta) / (v.T0 - v.Ta);
    const tmin = ok > 0 && ok < 1 ? -Math.log(ok) / v.k : NaN, half = Math.log(2) / v.k;
    return {
      alert: !(ok > 0 && ok < 1) ? 'A temperatura desejada precisa estar entre a do ambiente e a inicial.' : '',
      results: [res('Tempo até o alvo', tmin, 'min', 1, isFinite(tmin) ? fmtTime(tmin * 60) : '—', true), res('Meia-vida térmica', half, 'min', 1, 'A diferença cai à metade'), res('Temperatura após 10 min', v.Ta + (v.T0 - v.Ta) * Math.exp(-v.k * 10), '°C', 1, 'Previsão do modelo')],
      scale: `A cada <strong>${fmtNum(half, 0)} minutos</strong> a diferença entre o café e o ambiente cai pela metade. Por isso ele esfria rápido no início e devagar no fim.`,
      simple: `Coisas quentes perdem calor mais rápido quando estão MUITO mais quentes que o ar. Conforme esfriam, vão perdendo calor cada vez mais devagar.`,
      tech: { formula: 'T(t) = T_amb + (T₀ − T_amb) · e^(−k·t)\nt = −ln[(T − T_amb)/(T₀ − T_amb)] / k', steps: `t = −ln[(${v.Tal} − ${v.Ta})/(${v.T0} − ${v.Ta})] / ${v.k}\nt = ${fmtNum(tmin, 2)} min\nt½ = ln 2 / k = ${fmtNum(half, 2)} min`, consts: ['k depende da área, do material e da convecção'] },
      expert: 'dT/dt = −k(T − T_amb), com k = hA/(mc) (coeficiente convectivo h, área A, capacidade térmica mc). Vale bem para convecção forçada e diferenças moderadas; com convecção natural h ∝ ΔT^(1/4) e a radiação (∝ T⁴ − T_amb⁴) somam correções. A evaporação na superfície do café é responsável por boa parte da perda inicial.',
      anim: { T0: v.T0, Ta: v.Ta, k: v.k, tmin }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    const tm = (t * Math.max(6, 3 / d.k / 10)) % (5 / d.k), T = d.Ta + (d.T0 - d.Ta) * Math.exp(-d.k * tm);
    const heat = clamp((T - 20) / 80, 0, 1), cx = w * 0.22, cy = h * 0.6;
    ctx.fillStyle = '#e2e8f0'; ctx.beginPath(); ctx.moveTo(cx - 50, cy - 40); ctx.lineTo(cx + 50, cy - 40); ctx.lineTo(cx + 40, cy + 40); ctx.lineTo(cx - 40, cy + 40); ctx.fill();
    ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx + 52, cy, 18, -1.2, 1.2); ctx.stroke();
    ctx.fillStyle = '#6b3a1e'; ctx.fillRect(cx - 46, cy - 36, 92, 10);
    for (let i = 0; i < 3; i++) { ctx.strokeStyle = `rgba(226,232,240,${heat * 0.6})`; ctx.lineWidth = 3; ctx.beginPath(); for (let k = 0; k < 20; k++) { const yy = cy - 50 - k * 4, xx = cx - 20 + i * 20 + Math.sin(k * 0.5 + t * 3 + i) * 6; k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); }
    const gx = w * 0.42, gw = w * 0.52, gy = h - 30, gh = h - 70, span = 5 / d.k;
    ctx.strokeStyle = 'rgba(148,163,184,.4)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(gx, gy - gh); ctx.lineTo(gx, gy); ctx.lineTo(gx + gw, gy); ctx.stroke();
    const Y = T2 => gy - (T2 - Math.min(d.Ta, 0)) / (100 - Math.min(d.Ta, 0)) * gh;
    ctx.strokeStyle = '#fb923c'; ctx.lineWidth = 2.5; ctx.beginPath();
    for (let i = 0; i <= 100; i++) { const tt = span * i / 100; const yy = Y(d.Ta + (d.T0 - d.Ta) * Math.exp(-d.k * tt)); i ? ctx.lineTo(gx + gw * i / 100, yy) : ctx.moveTo(gx, yy); } ctx.stroke();
    if (isFinite(d.tmin)) { ctx.setLineDash([4, 4]); ctx.strokeStyle = '#86efac'; const xx = gx + gw * d.tmin / span; ctx.beginPath(); ctx.moveTo(xx, gy); ctx.lineTo(xx, gy - gh); ctx.stroke(); ctx.setLineDash([]); }
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(gx + gw * tm / span, Y(T), 5, 0, 7); ctx.fill();
    label(ctx, `${fmtNum(T, 1)} °C`, cx, 30, `rgb(${Math.round(120 + heat * 135)},${Math.round(180 - heat * 80)},${Math.round(255 - heat * 200)})`, 18, 'center', 'bold');
    label(ctx, `t = ${fmtNum(tm, 0)} min`, gx + gw, gy - gh - 6, '#94a3b8', 11, 'right');
  }
});

FV.register({
  id: 'dilatacao', cat: 5, level: 2, icon: '🛤️', title: 'Dilatação Térmica',
  subtitle: 'Por que trilhos e pontes têm juntas de dilatação?',
  keywords: 'dilatacao termica linear trilho ponte junta coeficiente alfa expansao aço',
  tryIt: 'Compare o aço com o alumínio na mesma variação de temperatura.',
  presets: [
    { name: 'Trilho de 25 m no verão', values: { alfa: 12, L0: 25, dT: 40 } },
    { name: 'Ponte Rio-Niterói (13 km)', values: { alfa: 12, L0: 13000, dT: 30 } },
    { name: 'Fio de cobre', values: { alfa: 17, L0: 100, dT: 50 } }
  ],
  controls: [
    { key: 'alfa', label: 'Material', type: 'select', default: 12, options: [
      { label: 'Vidro Pyrex (α = 3,3 ×10⁻⁶/°C)', value: 3.3 }, { label: 'Concreto (α = 10)', value: 10 }, { label: 'Aço (α = 12)', value: 12 },
      { label: 'Cobre (α = 17)', value: 17 }, { label: 'Alumínio (α = 23)', value: 23 }, { label: 'Plástico PVC (α = 52)', value: 52 }] },
    { key: 'L0', label: 'Comprimento inicial', type: 'range', min: 0.1, max: 20000, step: 0.1, unit: 'm', default: 25 },
    { key: 'dT', label: 'Variação de temperatura (ΔT)', type: 'range', min: -60, max: 300, step: 1, unit: '°C', default: 40 }
  ],
  compute(v) {
    const a = v.alfa * 1e-6, dL = a * v.L0 * v.dT, sigma = 200e9 * a * v.dT;
    return {
      results: [res('Variação de comprimento', dL * 1000, 'mm', 2, `${fmtLen(Math.abs(dL))} ${dL >= 0 ? 'a mais' : 'a menos'}`, true), res('Comprimento final', v.L0 + dL, 'm', 4, `${fmtNum(a * v.dT * 100, 4)}% de variação`), res('Tensão se travado (aço)', Math.abs(sigma) / 1e6, 'MPa', 0, 'Sem junta de dilatação')],
      scale: `Se o material estivesse preso nas pontas, surgiria uma tensão de ~<strong>${fmtNum(Math.abs(sigma) / 1e6, 0)} MPa</strong> — ${Math.abs(sigma) > 250e6 ? 'acima do limite do aço comum: entortaria!' : 'abaixo do limite do aço, mas ainda perigosa.'}`,
      simple: `Quando esquentam, os átomos vibram mais e ficam um pouquinho mais afastados: o objeto cresce! Por isso deixam espaços entre os trilhos do trem.`,
      tech: { formula: 'ΔL = α · L₀ · ΔT\nσ = E · α · ΔT  (se impedido)', steps: `ΔL = ${fmtNum(a, 3)} × ${v.L0} × ${v.dT} = ${fmtNum(dL, 5)} m\nσ ≈ 200 GPa × ${fmtNum(a, 3)} × ${v.dT} = ${fmtNum(sigma / 1e6, 1)} MPa`, consts: ['E_aço ≈ 200 GPa', 'β = 2α, γ = 3α'] },
      expert: 'A dilatação vem da assimetria (anarmonicidade) do potencial interatômico: a média da distância cresce com a amplitude de vibração. α varia com T (Grüneisen). A água entre 0 e 4 °C tem α &lt; 0 — por isso lagos congelam de cima para baixo. Tiras bimetálicas convertem diferença de α em curvatura (termostatos).',
      anim: { frac: clamp(dL / v.L0 * 200, -0.3, 0.3), dT: v.dT }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    const pulse = (Math.sin(t * 1.5) + 1) / 2, L0 = w * 0.6, x0 = (w - L0) / 2, y = h / 2;
    const L = L0 * (1 + d.frac * pulse), heat = clamp(d.dT / 200, -1, 1) * pulse;
    ctx.fillStyle = '#475569'; ctx.fillRect(x0, y + 30, L0, 6);
    ctx.fillStyle = heat >= 0 ? `rgb(${Math.round(148 + heat * 107)},${Math.round(163 - heat * 90)},${Math.round(184 - heat * 150)})` : `rgb(120,170,${Math.round(220)})`;
    ctx.fillRect(x0, y - 14, L, 28);
    ctx.strokeStyle = '#fbbf24'; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(x0 + L0, y - 40); ctx.lineTo(x0 + L0, y + 40); ctx.stroke(); ctx.setLineDash([]);
    label(ctx, 'L₀', x0 + L0, y - 46, '#fbbf24', 12); label(ctx, `ΔT = ${fmtNum(d.dT * pulse, 0)} °C  (dilatação exagerada ×200)`, w / 2, h - 24, '#94a3b8', 12);
  }
});

FV.register({
  id: 'conducao', cat: 5, level: 2, icon: '🧱', title: 'Condução de Calor (Isolamento)',
  subtitle: 'Quanto calor atravessa uma parede, janela ou isopor? Lei de Fourier.',
  keywords: 'conducao calor fourier isolamento termico parede janela vidro isopor condutividade',
  tryIt: 'Troque a janela de vidro simples por isopor de mesma espessura.',
  presets: [
    { name: 'Janela de vidro', values: { k: 0.8, esp: 0.4, A: 2, dT: 15 } },
    { name: 'Parede de tijolo', values: { k: 0.7, esp: 15, A: 10, dT: 15 } },
    { name: 'Caixa de isopor', values: { k: 0.033, esp: 2, A: 0.5, dT: 30 } }
  ],
  controls: [
    { key: 'k', label: 'Material', type: 'select', default: 0.8, options: [
      { label: 'Cobre (k = 400 W/m·K)', value: 400 }, { label: 'Aço (k = 50)', value: 50 }, { label: 'Concreto (k = 1,4)', value: 1.4 },
      { label: 'Vidro (k = 0,8)', value: 0.8 }, { label: 'Tijolo (k = 0,7)', value: 0.7 }, { label: 'Madeira (k = 0,12)', value: 0.12 },
      { label: 'Lã de rocha (k = 0,04)', value: 0.04 }, { label: 'Isopor (k = 0,033)', value: 0.033 }] },
    { key: 'esp', label: 'Espessura', type: 'range', min: 0.1, max: 50, step: 0.1, unit: 'cm', default: 0.4 },
    { key: 'A', label: 'Área', type: 'range', min: 0.1, max: 100, step: 0.1, unit: 'm²', default: 2 },
    { key: 'dT', label: 'Diferença de temperatura', type: 'range', min: 1, max: 100, step: 1, unit: '°C', default: 15 }
  ],
  compute(v) {
    const P = v.k * v.A * v.dT / (v.esp / 100), kwh = P * 24 / 1000, Rv = (v.esp / 100) / v.k;
    return {
      results: [res('Fluxo de calor', P, 'W', 1, 'Energia por segundo', true), res('Energia por dia', kwh, 'kWh', 2, `≈ ${fmtBRL(kwh * 0.85)} de ar-condicionado*`), res('Resistência térmica (R)', Rv, 'm²·K/W', 3, 'Quanto maior, melhor isola')],
      scale: `Esse fluxo é como deixar <strong>${fmtNum(P / 9, 0)} lâmpadas LED</strong> ligadas o tempo todo. *Supondo energia elétrica para repor 1:1 o calor.`,
      simple: `O calor sempre vai do quente para o frio. Materiais como metais deixam o calor passar fácil; isopor e lã prendem ar e “seguram” o calor.`,
      tech: { formula: 'Φ = k · A · ΔT / L\nR = L / k', steps: `Φ = ${v.k} × ${v.A} × ${v.dT} / ${fmtNum(v.esp / 100, 4)} = ${fmtNum(P, 2)} W\nR = ${fmtNum(Rv, 4)} m²·K/W`, consts: ['k em W/(m·K)'] },
      expert: 'Lei de Fourier q = −k∇T em regime estacionário. Camadas em série somam resistências (R_total = ΣL_i/k_i + 1/h_int + 1/h_ext); as películas de ar convectivas dominam em vidros finos, então o valor real de uma janela simples é bem menor que o calculado só com o vidro (U ≈ 5,8 W/m²K). Vidros duplos exploram a baixa k do ar/argônio aprisionado.',
      anim: { P, k: v.k }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    const g = ctx.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(239,68,68,.35)'); g.addColorStop(1, 'rgba(59,130,246,.35)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    const wx = w / 2 - 30; ctx.fillStyle = '#64748b'; ctx.fillRect(wx, 20, 60, h - 40);
    const n = Math.round(clamp(Math.log10(d.P + 1) * 3, 1, 14)), sp = clamp(Math.log10(d.k * 100 + 1) * 40, 20, 200);
    for (let i = 0; i < n; i++) { const x = ((t * sp + i * (w / n)) % w), y = 30 + ((i * 53) % (h - 60)); ctx.fillStyle = '#fb923c'; ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.fill(); }
    label(ctx, 'QUENTE', 40, 26, '#fca5a5', 12, 'left', 'bold'); label(ctx, 'FRIO', w - 40, 26, '#93c5fd', 12, 'right', 'bold');
    label(ctx, `${fmtNum(d.P, 1)} W`, w / 2, h - 6, '#fbbf24', 13, 'center', 'bold');
  }
});

FV.register({
  id: 'carnot', cat: 5, level: 3, icon: '⚙️', title: 'Máquinas Térmicas (Ciclo de Carnot)',
  subtitle: 'O limite máximo de eficiência de qualquer motor ou geladeira.',
  keywords: 'carnot maquina termica eficiencia rendimento motor geladeira cop entropia segunda lei',
  tryIt: 'Aproxime as temperaturas: a eficiência despenca. Afaste-as: sobe.',
  presets: [
    { name: 'Motor de carro', values: { Tq: 900, Tf: 30, Q: 1000 } },
    { name: 'Usina termelétrica', values: { Tq: 550, Tf: 30, Q: 1000 } },
    { name: 'Geladeira', values: { Tq: 40, Tf: -18, Q: 1000 } }
  ],
  controls: [
    { key: 'Tq', label: 'Fonte quente (T_q)', type: 'range', min: -50, max: 1500, step: 1, unit: '°C', default: 900 },
    { key: 'Tf', label: 'Fonte fria (T_f)', type: 'range', min: -150, max: 300, step: 1, unit: '°C', default: 30 },
    { key: 'Q', label: 'Calor retirado da fonte quente', type: 'range', min: 1, max: 10000, step: 1, unit: 'J', default: 1000 }
  ],
  compute(v) {
    const Tq = v.Tq + 273.15, Tf = v.Tf + 273.15, ok = Tq > Tf, eta = ok ? 1 - Tf / Tq : 0;
    const W = eta * v.Q, COP = ok ? Tf / (Tq - Tf) : 0;
    return {
      alert: ok ? '' : 'A fonte quente precisa estar mais quente que a fria.',
      results: [res('Eficiência máxima', eta * 100, '%', 1, 'Nenhum motor real pode superar', true), res('Trabalho útil', W, 'J', 1, `Rejeita ${fmtNum(v.Q - W, 1)} J para o frio`), res('COP como geladeira', COP, '', 2, 'Calor retirado por joule gasto')],
      scale: `Mesmo um motor perfeito jogaria fora <strong>${fmtNum((1 - eta) * 100, 0)}%</strong> do calor. Motores reais de carro ficam em ~25–35%.`,
      simple: `Um motor usa a diferença entre algo quente e algo frio para fazer trabalho, como uma cachoeira usa a diferença de altura. Quanto maior a diferença de temperatura, melhor ele pode funcionar.`,
      tech: { formula: 'η_Carnot = 1 − T_f / T_q  (Kelvin!)\nW = η · Q_q\nCOP_ref = T_f / (T_q − T_f)', steps: `T_q = ${fmtNum(Tq, 2)} K, T_f = ${fmtNum(Tf, 2)} K\nη = 1 − ${fmtNum(Tf, 2)}/${fmtNum(Tq, 2)} = ${fmtNum(eta, 4)}\nW = ${fmtNum(W, 2)} J\nCOP = ${fmtNum(COP, 3)}`, consts: ['T(K) = T(°C) + 273,15'] },
      expert: 'Pela 2ª lei (ΔS_universo ≥ 0), um ciclo reversível entre dois reservatórios tem Q_f/Q_q = T_f/T_q, fixando o limite de Carnot. O ciclo é formado por duas isotermas e duas adiabáticas (PV^γ = cte). Para potência finita, a eficiência na potência máxima é a de Curzon–Ahlborn: η = 1 − √(T_f/T_q), que prevê bem usinas reais.',
      anim: { eta }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    const gx = 60, gy = h - 40, gw = w - 120, gh = h - 90, gam = 1.4;
    const V1 = 1, V2 = 2.2, Tr = 1 / Math.max(1e-3, 1 - d.eta), V3 = V2 * Math.pow(Tr, 1 / (gam - 1)), V4 = V1 * Math.pow(Tr, 1 / (gam - 1));
    const Vmax = V3 * 1.05, Pmax = 1 / V1 * 1.05;
    const X = V => gx + gw * Math.log(V / 0.8) / Math.log(Vmax / 0.8), Y = P => gy - gh * Math.log(P / (1 / V3 / Tr * 0.8)) / Math.log(Pmax / (1 / V3 / Tr * 0.8));
    const seg = [];
    for (let i = 0; i <= 40; i++) { const V = V1 + (V2 - V1) * i / 40; seg.push([V, 1 / V]); }
    for (let i = 0; i <= 40; i++) { const V = V2 + (V3 - V2) * i / 40; seg.push([V, (1 / V2) * Math.pow(V2 / V, gam)]); }
    for (let i = 0; i <= 40; i++) { const V = V3 + (V4 - V3) * i / 40; seg.push([V, 1 / Tr / V]); }
    for (let i = 0; i <= 40; i++) { const V = V4 + (V1 - V4) * i / 40; seg.push([V, (1 / Tr / V4) * Math.pow(V4 / V, gam)]); }
    ctx.strokeStyle = 'rgba(148,163,184,.4)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(gx, gy - gh); ctx.lineTo(gx, gy); ctx.lineTo(gx + gw, gy); ctx.stroke();
    ctx.fillStyle = 'rgba(217,69,43,.2)'; ctx.beginPath(); seg.forEach(([V, P], i) => i ? ctx.lineTo(X(V), Y(P)) : ctx.moveTo(X(V), Y(P))); ctx.closePath(); ctx.fill();
    ctx.lineWidth = 2.5; [0, 41, 82, 123].forEach((s, k) => { ctx.strokeStyle = ['#ef4444', '#fbbf24', '#3b82f6', '#a78bfa'][k]; ctx.beginPath(); for (let i = s; i < s + 41; i++) { const [V, P] = seg[i]; i > s ? ctx.lineTo(X(V), Y(P)) : ctx.moveTo(X(V), Y(P)); } ctx.stroke(); });
    const p = seg[Math.floor((t * 30) % seg.length)]; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(X(p[0]), Y(p[1]), 6, 0, 7); ctx.fill();
    label(ctx, 'P', gx - 12, gy - gh + 6, '#94a3b8', 12); label(ctx, 'V (escala log)', gx + gw, gy + 18, '#94a3b8', 11, 'right');
    label(ctx, 'Área = trabalho útil', w / 2, 22, '#fdba74', 12); label(ctx, `η = ${fmtNum(d.eta * 100, 1)}%`, w - 20, 22, '#fbbf24', 14, 'right', 'bold');
  }
});

FV.register({
  id: 'torricelli', cat: 5, level: 2, icon: '🚰', title: 'Tanque Furado (Torricelli & Bernoulli)',
  subtitle: 'Com que velocidade a água sai por um furo, e até onde o jato vai?',
  keywords: 'torricelli bernoulli tanque furo jato vazao velocidade fluido hidrodinamica',
  tryIt: 'Ache a altura do furo que dá o maior alcance para um tanque cheio.',
  presets: [
    { name: 'Balde furado', values: { hAgua: 0.3, hFuro: 0.3, dFuro: 5 } },
    { name: 'Caixa d’água 1000 L', values: { hAgua: 1, hFuro: 3, dFuro: 20 } },
    { name: 'Represa', values: { hAgua: 40, hFuro: 2, dFuro: 500 } }
  ],
  controls: [
    { key: 'hAgua', label: 'Coluna de água acima do furo', type: 'range', min: 0.01, max: 50, step: 0.01, unit: 'm', default: 1 },
    { key: 'hFuro', label: 'Altura do furo até o chão', type: 'range', min: 0.01, max: 30, step: 0.01, unit: 'm', default: 1 },
    { key: 'dFuro', label: 'Diâmetro do furo', type: 'range', min: 1, max: 1000, step: 1, unit: 'mm', default: 10 }
  ],
  compute(v) {
    const vel = Math.sqrt(2 * PHYS.g * v.hAgua), tq = Math.sqrt(2 * v.hFuro / PHYS.g), x = vel * tq;
    const A = Math.PI * (v.dFuro / 2000) ** 2, Q = 0.62 * A * vel;
    return {
      results: [res('Velocidade de saída', vel, 'm/s', 2, `${fmtNum(vel * 3.6, 1)} km/h`, true), res('Alcance do jato', x, 'm', 2, `Máximo teórico 2√(h·y)`), res('Vazão real', Q * 1000, 'L/s', 3, `${fmtNum(Q * 60000, 0)} L/min (C_d = 0,62)`)],
      scale: `A água sai com a mesma velocidade que teria se caísse livremente de <strong>${fmtNum(v.hAgua, 2)} m</strong>. Nesse ritmo, enche-se um balde de 10 L em <strong>${fmtTime(0.01 / Q)}</strong>.`,
      simple: `Quanto mais água tiver em cima do furo, mais forte ela é empurrada para fora. É a mesma velocidade de algo que cai daquela altura!`,
      tech: { formula: 'v = √(2·g·h)  (Torricelli)\nx = v · √(2y/g)\nQ = C_d · A · v', steps: `v = √(2 × ${PHYS.g} × ${v.hAgua}) = ${fmtNum(vel, 3)} m/s\nx = ${fmtNum(vel, 3)} × √(2 × ${v.hFuro}/${PHYS.g}) = ${fmtNum(x, 3)} m\nQ = 0,62 × ${fmtNum(A, 4)} × ${fmtNum(vel, 3)} = ${fmtNum(Q, 5)} m³/s`, consts: ['P + ½ρv² + ρgh = cte (Bernoulli)', 'C_d ≈ 0,62 (vena contracta)'] },
      expert: 'Bernoulli entre a superfície (v ≈ 0, área grande) e o furo (P = P_atm) dá v = √(2gh). O coeficiente de descarga C_d ≈ 0,61–0,62 de um orifício de aresta viva vem da contração do jato (vena contracta). O tanque esvazia em t = (A_t/(C_dA))√(2H/g), não linearmente, porque h decresce. Para furo a altura y num tanque de altura H, o alcance máximo ocorre em y = H/2.',
      anim: { vel, hAgua: v.hAgua, hFuro: v.hFuro, x }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    const tot = d.hAgua + d.hFuro, sc = Math.min((h - 50) / tot, (w - 160) / Math.max(d.x, 0.1)), gy = h - 20, tx = 30, tw = 90;
    ctx.fillStyle = '#334155'; ctx.fillRect(0, gy, w, 20);
    const yh = gy - d.hFuro * sc, ytop = yh - d.hAgua * sc;
    ctx.fillStyle = 'rgba(14,165,233,.55)'; ctx.fillRect(tx, ytop, tw, yh - ytop + 8);
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 3; ctx.strokeRect(tx, ytop - 10, tw, yh - ytop + 18);
    ctx.fillStyle = '#475569'; ctx.fillRect(tx + 10, yh + 8, 10, gy - yh - 8); ctx.fillRect(tx + tw - 20, yh + 8, 10, gy - yh - 8);
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 4; ctx.beginPath();
    const tq = Math.sqrt(2 * d.hFuro / PHYS.g);
    for (let i = 0; i <= 40; i++) { const tt = tq * i / 40; const xx = tx + tw + d.vel * tt * sc, yy = yh + 0.5 * PHYS.g * tt * tt * sc; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke();
    ctx.fillStyle = '#bae6fd'; for (let k = 0; k < 6; k++) { const tt = tq * ((t * 0.8 + k / 6) % 1); ctx.beginPath(); ctx.arc(tx + tw + d.vel * tt * sc, yh + 0.5 * PHYS.g * tt * tt * sc, 3, 0, 7); ctx.fill(); }
    label(ctx, `${fmtNum(d.x, 2)} m`, tx + tw + d.x * sc / 2, gy + 15, '#e2e8f0', 11);
    label(ctx, `v = ${fmtNum(d.vel, 2)} m/s`, w - 16, 26, '#38bdf8', 13, 'right', 'bold');
  }
});

/* ======================= ASTRONOMIA ======================= */
const BODIES = [
  { label: 'Terra', value: 'terra', M: 5.9722e24, R: 6.371e6 }, { label: 'Lua', value: 'lua', M: 7.342e22, R: 1.7374e6 },
  { label: 'Marte', value: 'marte', M: 6.4171e23, R: 3.3895e6 }, { label: 'Júpiter', value: 'jupiter', M: 1.89813e27, R: 6.9911e7 },
  { label: 'Sol', value: 'sol', M: 1.98847e30, R: 6.957e8 }
];
FV.register({
  id: 'orbitas', cat: 6, level: 2, icon: '🛰️', title: 'Órbitas & 3ª Lei de Kepler',
  subtitle: 'Velocidade e período de satélites, luas e planetas em órbita circular.',
  keywords: 'orbita satelite kepler periodo iss gps geoestacionario lua planeta gravitacao',
  tryIt: 'Ache a altitude em que o período é 24 h: a órbita geoestacionária.',
  presets: [
    { name: 'Estação Espacial (ISS)', values: { corpo: 'terra', logr: 3.8306 } },
    { name: 'Satélite GPS', values: { corpo: 'terra', logr: 4.4242 } },
    { name: 'Geoestacionário', values: { corpo: 'terra', logr: 4.6250 } },
    { name: 'A Lua', values: { corpo: 'terra', logr: 5.5848 } },
    { name: 'A Terra em volta do Sol', values: { corpo: 'sol', logr: 8.1749 } }
  ],
  controls: [
    { key: 'corpo', label: 'Astro central', type: 'select', default: 'terra', options: BODIES.map(b => ({ label: b.label, value: b.value })) },
    { key: 'logr', label: 'Raio da órbita (log₁₀ km, a partir do centro)', type: 'range', min: 3, max: 10, step: 0.0001, unit: 'log km', default: 3.8306 }
  ],
  compute(v) {
    const B = BODIES.find(b => b.value === v.corpo) || BODIES[0], r = Math.pow(10, v.logr) * 1000, GM = PHYS.G * B.M;
    const vo = Math.sqrt(GM / r), T = 2 * Math.PI * Math.sqrt(r ** 3 / GM), alt = r - B.R;
    return {
      alert: alt < 0 ? `Raio menor que o próprio ${B.label} — a órbita está dentro do astro!` : '',
      results: [res('Período orbital', T / 3600, 'h', 2, fmtTime(T), true), res('Velocidade orbital', vo / 1000, 'km/s', 3, `${fmtNum(vo * 3.6, 0)} km/h`), res('Altitude', alt / 1000, 'km', 0, `r = ${fmtNum(r / 1000, 0)} km do centro`)],
      scale: `Nessa órbita dá-se <strong>${fmtNum(86400 / T, 2)} voltas por dia</strong>. Um avião comercial levaria ${fmtTime(2 * Math.PI * r / 250)} para percorrer a mesma circunferência.`,
      simple: `Um satélite está sempre caindo, mas anda tão rápido de lado que nunca alcança o chão! Quanto mais longe, mais devagar ele precisa andar e mais demora para dar uma volta.`,
      tech: { formula: 'v = √(G·M / r)\nT = 2π √(r³ / (G·M))   (3ª lei de Kepler)', steps: `GM = ${fmtNum(GM, 4)} m³/s²\nv = √(${fmtNum(GM, 3)} / ${fmtNum(r, 4)}) = ${fmtNum(vo, 1)} m/s\nT = ${fmtNum(T, 1)} s = ${fmtNum(T / 3600, 3)} h`, consts: [`G = ${PHYS.G}`, `M_${B.label} = ${fmtNum(B.M, 4)} kg`] },
      expert: 'Para órbitas elípticas use o semieixo maior a: T² = 4π²a³/(G(M + m)), e a vis-viva v² = GM(2/r − 1/a). A energia específica é ε = −GM/(2a). Perto da Terra, o achatamento (J₂) faz o plano orbital precessar — usado para criar órbitas heliossíncronas. Em baixa órbita, o arrasto atmosférico causa decaimento: a ISS precisa de reboosts periódicos.',
      anim: { B, r, T, alt }
    };
  },
  draw(ctx, w, h, t, d) {
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) { ctx.fillStyle = `rgba(255,255,255,${0.2 + (i % 5) * 0.1})`; ctx.fillRect((i * 137) % w, (i * 71) % h, 1.5, 1.5); }
    const cx = w / 2, cy = h / 2, Rmax = Math.min(w, h) * 0.42, ratio = d.B.R / d.r;
    const ro = Rmax, rb = clamp(ro * ratio, 3, ro * 1.2);
    const col = { terra: '#3b82f6', lua: '#cbd5e1', marte: '#f97316', jupiter: '#f59e0b', sol: '#fde047' }[d.B.value];
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(cx, cy, rb, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(148,163,184,.4)'; ctx.setLineDash([4, 6]); ctx.beginPath(); ctx.arc(cx, cy, ro, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    const a = t * 2 * Math.PI / 6;
    ctx.fillStyle = '#e2e8f0'; ctx.beginPath(); ctx.arc(cx + ro * Math.cos(a), cy + ro * Math.sin(a), 5, 0, 7); ctx.fill();
    label(ctx, `1 volta = ${fmtTime(d.T)}  (animação: 6 s)`, cx, h - 14, '#94a3b8', 11);
  }
});

FV.register({
  id: 'gravitacao', cat: 6, level: 2, icon: '🌍', title: 'Gravitação Universal de Newton',
  subtitle: 'A força com que quaisquer duas massas se atraem — de pessoas a galáxias.',
  keywords: 'gravitacao universal newton atracao massa distancia forca terra lua sol mare',
  tryIt: 'Calcule a atração entre você e um amigo a 1 m: é minúscula!',
  presets: [
    { name: 'Terra × Lua', values: { m1: 24.776, m2: 22.866, d: 8.585 } },
    { name: 'Sol × Terra', values: { m1: 30.299, m2: 24.776, d: 11.175 } },
    { name: 'Duas pessoas a 1 m', values: { m1: 1.845, m2: 1.845, d: 0 } }
  ],
  controls: [
    { key: 'm1', label: 'Massa 1 (log₁₀ kg)', type: 'range', min: -3, max: 42, step: 0.001, unit: 'log kg', default: 24.776 },
    { key: 'm2', label: 'Massa 2 (log₁₀ kg)', type: 'range', min: -3, max: 42, step: 0.001, unit: 'log kg', default: 22.866 },
    { key: 'd', label: 'Distância (log₁₀ m)', type: 'range', min: -2, max: 22, step: 0.001, unit: 'log m', default: 8.585 }
  ],
  compute(v) {
    const m1 = 10 ** v.m1, m2 = 10 ** v.m2, r = 10 ** v.d, F = PHYS.G * m1 * m2 / (r * r), a2 = PHYS.G * m1 / (r * r), U = -PHYS.G * m1 * m2 / r;
    return {
      results: [res('Força de atração', F, 'N', 3, `≈ peso de ${fmtNum(F / PHYS.g, 3)} kg na Terra`, true), res('Aceleração causada em m₂', a2, 'm/s²', 3, `${fmtNum(a2 / PHYS.g, 3)} g`), res('Energia potencial', U, 'J', 3, 'Negativa = ligado')],
      scale: `Massas: <strong>${fmtNum(m1, 2)} kg</strong> e <strong>${fmtNum(m2, 2)} kg</strong> separadas por <strong>${fmtLen(r)}</strong>. A gravidade é fraquíssima, mas nunca se cancela — por isso domina o Universo em grande escala.`,
      simple: `Tudo que tem massa puxa tudo que tem massa! Você puxa a Terra e a Terra puxa você com a mesma força. Só que a Terra é tão pesada que quem se move é você.`,
      tech: { formula: 'F = G · m₁ · m₂ / r²\na₂ = G · m₁ / r²\nU = −G · m₁ · m₂ / r', steps: `F = ${PHYS.G} × ${fmtNum(m1, 3)} × ${fmtNum(m2, 3)} / (${fmtNum(r, 3)})²\nF = ${fmtNum(F, 4)} N`, consts: ['G = 6,674 × 10⁻¹¹ N·m²/kg²'] },
      expert: 'Válida para massas pontuais ou esféricas (teorema das cascas). G é a constante fundamental medida com menor precisão (~22 ppm), desde a balança de torção de Cavendish (1798). A relatividade geral substitui a força por curvatura do espaço-tempo; a precessão do periélio de Mercúrio (43″/século) foi seu primeiro triunfo. Forças de maré ∝ 2GMΔr/r³.',
      anim: { m1: v.m1, m2: v.m2, F }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    const r1 = clamp(6 + (d.m1 + 3) * 1.1, 6, 60), r2 = clamp(6 + (d.m2 + 3) * 1.1, 6, 60), wob = Math.sin(t * 2) * 4;
    const x1 = w * 0.28 + wob, x2 = w * 0.72 - wob, y = h / 2;
    ctx.fillStyle = '#5a5fd6'; ctx.beginPath(); ctx.arc(x1, y, r1, 0, 7); ctx.fill();
    ctx.fillStyle = '#9aa0f0'; ctx.beginPath(); ctx.arc(x2, y, r2, 0, 7); ctx.fill();
    const L = clamp(Math.log10(d.F + 1e-30) * 4 + 60, 15, (x2 - x1) / 2 - 20);
    arrow(ctx, x1 + r1, y, x1 + r1 + L, y, '#fbbf24', 3); arrow(ctx, x2 - r2, y, x2 - r2 - L, y, '#fbbf24', 3);
    label(ctx, `F = ${fmtNum(d.F, 2)} N`, w / 2, 30, '#fbbf24', 14, 'center', 'bold');
  }
});

FV.register({
  id: 'foguete', cat: 6, level: 3, icon: '🚀', title: 'Equação do Foguete (Tsiolkovsky)',
  subtitle: 'Quanto combustível um foguete precisa para chegar à órbita, à Lua ou a Marte?',
  keywords: 'foguete tsiolkovsky delta v combustivel orbita lua marte propulsao impulso especifico',
  tryIt: 'Tente chegar à órbita (9,4 km/s) com um único estágio a querosene.',
  presets: [
    { name: 'Estágio a querosene', values: { ve: 3.0, m0: 550, mf: 50 } },
    { name: 'Hidrogênio/oxigênio', values: { ve: 4.4, m0: 550, mf: 50 } },
    { name: 'Propulsão iônica', values: { ve: 30, m0: 1.5, mf: 1 } }
  ],
  controls: [
    { key: 've', label: 'Combustível (velocidade de exaustão)', type: 'select', default: 3.0, options: [
      { label: 'Pólvora (2,0 km/s)', value: 2.0 }, { label: 'Querosene + O₂ (3,0 km/s)', value: 3.0 }, { label: 'Metano + O₂ (3,3 km/s)', value: 3.3 },
      { label: 'Hidrogênio + O₂ (4,4 km/s)', value: 4.4 }, { label: 'Nuclear térmico (9 km/s)', value: 9 }, { label: 'Iônico (30 km/s)', value: 30 }] },
    { key: 'm0', label: 'Massa inicial (com combustível)', type: 'range', min: 1, max: 3000, step: 1, unit: 't', default: 550 },
    { key: 'mf', label: 'Massa final (seco + carga)', type: 'range', min: 0.5, max: 2000, step: 0.5, unit: 't', default: 50 }
  ],
  compute(v) {
    const ok = v.m0 > v.mf, dv = ok ? v.ve * Math.log(v.m0 / v.mf) : 0, frac = ok ? (1 - v.mf / v.m0) * 100 : 0;
    const goals = [[9.4, 'Órbita baixa'], [11.2, 'Escapar da Terra'], [15.9, 'Pousar na Lua (ida)'], [18, 'Órbita de Marte']];
    const reach = goals.filter(g => dv >= g[0]).map(g => g[1]);
    return {
      alert: ok ? '' : 'A massa inicial precisa ser maior que a final (senão não há combustível).',
      results: [res('Δv disponível', dv, 'km/s', 2, reach.length ? 'Alcança: ' + reach[reach.length - 1] : 'Não alcança a órbita', true), res('Fração de combustível', frac, '%', 1, `${fmtNum(v.m0 - v.mf, 1)} t queimadas`), res('Razão de massas', v.m0 / v.mf, '', 2, 'm₀ / m_f')],
      scale: `Para a órbita baixa (9,4 km/s) com esse combustível seria preciso <strong>${fmtNum((1 - Math.exp(-9.4 / v.ve)) * 100, 1)}%</strong> da massa em combustível — por isso foguetes usam vários estágios.`,
      simple: `O foguete empurra gás para trás e o gás empurra o foguete para frente (3ª lei de Newton). O problema: ele também precisa carregar o próprio combustível. Ir ao espaço é quase só tanque!`,
      tech: { formula: 'Δv = v_e · ln(m₀ / m_f)\nm₀ / m_f = e^(Δv / v_e)', steps: `Δv = ${v.ve} × ln(${v.m0} / ${v.mf}) = ${fmtNum(dv, 3)} km/s\nCombustível p/ 9,4 km/s: ${fmtNum((1 - Math.exp(-9.4 / v.ve)) * 100, 2)}%`, consts: ['v_e = I_sp · g₀', 'Δv órbita ≈ 9,4 km/s (com perdas)'] },
      expert: 'Deriva da conservação do momento: m dv = −v_e dm. A dependência logarítmica é a “tirania da equação do foguete”. Os 9,4 km/s para LEO incluem ~7,8 km/s orbitais + ~1,5–2 km/s de perdas por gravidade e arrasto. Estagiamento descarta massa seca; no limite relativístico, Δv = c·tanh((v_e/c)·ln(m₀/m_f)).',
      anim: { dv, frac }
    };
  },
  draw(ctx, w, h, t, d) {
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < 50; i++) { ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect((i * 97) % w, ((i * 61) + t * 60 * clamp(d.dv / 5, 0.2, 3)) % h, 1.5, 3); }
    const x = w * 0.4, y = h * 0.5 + Math.sin(t * 3) * 3;
    ctx.fillStyle = '#e2e8f0'; ctx.beginPath(); ctx.moveTo(x, y - 70); ctx.quadraticCurveTo(x + 22, y - 40, x + 18, y + 40); ctx.lineTo(x - 18, y + 40); ctx.quadraticCurveTo(x - 22, y - 40, x, y - 70); ctx.fill();
    ctx.fillStyle = '#5a5fd6'; ctx.beginPath(); ctx.arc(x, y - 25, 7, 0, 7); ctx.fill();
    const fl = 30 + Math.sin(t * 30) * 8; ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.moveTo(x - 14, y + 40); ctx.lineTo(x, y + 40 + fl); ctx.lineTo(x + 14, y + 40); ctx.fill();
    const gx = w * 0.72, gh = h - 80; ctx.fillStyle = '#1e293b'; ctx.fillRect(gx, 40, 30, gh);
    ctx.fillStyle = '#f97316'; ctx.fillRect(gx, 40 + gh * (1 - d.frac / 100), 30, gh * d.frac / 100);
    label(ctx, 'combustível', gx + 15, 30, '#94a3b8', 11); label(ctx, `${fmtNum(d.frac, 0)}%`, gx + 50, 40 + gh * (1 - d.frac / 100) + 4, '#fdba74', 12, 'left', 'bold');
    label(ctx, `Δv = ${fmtNum(d.dv, 2)} km/s`, 20, 28, '#a5b4fc', 14, 'left', 'bold');
  }
});

FV.register({
  id: 'estrelas', cat: 6, level: 3, icon: '⭐', title: 'Cor das Estrelas (Corpo Negro)',
  subtitle: 'Temperatura, cor, pico de emissão (Wien) e luminosidade (Stefan-Boltzmann).',
  keywords: 'estrela corpo negro wien stefan boltzmann temperatura cor espectro luminosidade sol classe espectral',
  tryIt: 'Compare Betelgeuse (fria e enorme) com Sirius (quente e pequena).',
  presets: [
    { name: 'Sol', values: { T: 5772, R: 1 } },
    { name: 'Betelgeuse', values: { T: 3600, R: 760 } },
    { name: 'Sirius A', values: { T: 9940, R: 1.71 } },
    { name: 'Rigel', values: { T: 12100, R: 78.9 } },
    { name: 'Próxima Centauri', values: { T: 3042, R: 0.154 } }
  ],
  controls: [
    { key: 'T', label: 'Temperatura da superfície', type: 'range', min: 2000, max: 40000, step: 10, unit: 'K', default: 5772 },
    { key: 'R', label: 'Raio (em raios solares)', type: 'range', min: 0.01, max: 1000, step: 0.01, unit: 'R☉', default: 1 }
  ],
  compute(v) {
    const lam = PHYS.b / v.T * 1e9, L = v.R ** 2 * (v.T / 5772) ** 4, flux = PHYS.sigma * v.T ** 4;
    const cls = v.T >= 30000 ? 'O (azul)' : v.T >= 10000 ? 'B (azul-branca)' : v.T >= 7500 ? 'A (branca)' : v.T >= 6000 ? 'F (amarelo-branca)' : v.T >= 5200 ? 'G (amarela)' : v.T >= 3700 ? 'K (laranja)' : 'M (vermelha)';
    return {
      results: [res('Pico de emissão (λ_max)', lam, 'nm', 0, lam < 380 ? 'Ultravioleta' : lam > 750 ? 'Infravermelho' : 'Luz visível', true), res('Luminosidade', L, 'L☉', 3, `${fmtNum(L * 3.828e26, 2)} W`), { label: 'Classe espectral', value: cls.split(' ')[0], sub: cls }],
      scale: `Cada m² da superfície emite <strong>${fmtNum(flux / 1e6, 1)} MW</strong>. Esta estrela brilha como <strong>${fmtNum(L, 2)} Sóis</strong>.`,
      simple: `Como um ferro que esquenta e fica vermelho, depois laranja e quase branco: a cor de uma estrela mostra a temperatura dela. Estrelas azuis são as mais quentes!`,
      tech: { formula: 'λ_max = b / T  (Wien)\nF = σ · T⁴  (Stefan-Boltzmann)\nL/L☉ = (R/R☉)² · (T/T☉)⁴', steps: `λ_max = 2,898×10⁻³ / ${v.T} = ${fmtNum(lam, 1)} nm\nF = ${fmtNum(flux, 3)} W/m²\nL = ${v.R}² × (${v.T}/5772)⁴ = ${fmtNum(L, 4)} L☉`, consts: ['b = 2,898 × 10⁻³ m·K', 'σ = 5,670 × 10⁻⁸ W/m²K⁴', 'L☉ = 3,828 × 10²⁶ W'] },
      expert: 'A lei de Planck B_λ(T) = (2hc²/λ⁵)/(e^{hc/λk_BT} − 1) resolveu a “catástrofe do ultravioleta” e inaugurou a física quântica (1900). Wien e Stefan-Boltzmann são suas consequências (derivada nula e integral). Estrelas não são corpos negros perfeitos: linhas de absorção da fotosfera definem as classes O-B-A-F-G-K-M, que formam o diagrama de Hertzsprung-Russell com L.',
      anim: { T: v.T, lam }
    };
  },
  draw(ctx, w, h, t, d) {
    ctx.clearRect(0, 0, w, h);
    const col = kelvinToRGB(d.T), cx = w * 0.25, cy = h * 0.48, r = Math.min(w, h) * 0.2;
    const g = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r * 1.8); g.addColorStop(0, '#fff'); g.addColorStop(0.35, col); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r * (1.8 + Math.sin(t * 2) * 0.03), 0, 7); ctx.fill();
    const gx = w * 0.5, gw = w * 0.45, gy = h - 40, gh = h - 90, lmax = 3000;
    for (let i = 0; i < gw; i++) { const nm = 380 + 370 * ((i / gw * lmax) - 380) / 370; const l = i / gw * lmax; if (l >= 380 && l <= 750) { ctx.fillStyle = wavelengthToRGB(l); ctx.globalAlpha = 0.25; ctx.fillRect(gx + i, gy - gh, 1, gh); } void nm; }
    ctx.globalAlpha = 1;
    const B = l => { const x = 1e-9 * l; return 1 / (x ** 5 * (Math.exp(PHYS.h * PHYS.c / (x * PHYS.kB * d.T)) - 1)); };
    const bmax = B(Math.min(d.lam, lmax));
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath();
    for (let i = 1; i <= 200; i++) { const l = lmax * i / 200; const yy = gy - B(l) / bmax * gh; i > 1 ? ctx.lineTo(gx + gw * i / 200, yy) : ctx.moveTo(gx + gw * i / 200, yy); } ctx.stroke();
    ctx.strokeStyle = 'rgba(148,163,184,.4)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + gw, gy); ctx.stroke();
    label(ctx, '0', gx, gy + 14, '#94a3b8', 10); label(ctx, '3000 nm', gx + gw, gy + 14, '#94a3b8', 10, 'right');
    label(ctx, `${fmtNum(d.T, 0)} K`, cx, h - 16, col, 16, 'center', 'bold');
  }
});

/* ======================= FÍSICA MODERNA ======================= */
FV.register({
  id: 'meia_vida', cat: 7, level: 2, icon: '☢️', title: 'Radioatividade & Datação (Meia-vida)',
  subtitle: 'Quantos anos tem um fóssil? Quanto resta de um material radioativo?',
  keywords: 'meia vida radioatividade datacao carbono 14 decaimento isotopo uranio iodo fossil nuclear',
  tryIt: 'Um osso com 25% do carbono-14 original: quantos anos ele tem?',
  presets: [
    { name: 'Múmia egípcia (C-14, 66%)', values: { iso: 5730, pct: 66, m0: 1 } },
    { name: 'Mamute (C-14, 25%)', values: { iso: 5730, pct: 25, m0: 1 } },
    { name: 'Iodo-131 após exame (10%)', values: { iso: 0.02196, pct: 10, m0: 1 } },
    { name: 'Rochas mais antigas (U-238, 50%)', values: { iso: 4.468e9, pct: 50, m0: 1 } }
  ],
  controls: [
    { key: 'iso', label: 'Isótopo (meia-vida)', type: 'select', default: 5730, options: [
      { label: 'Radônio-222 (3,8 dias)', value: 0.010459 }, { label: 'Iodo-131 (8,02 dias)', value: 0.02196 }, { label: 'Cobalto-60 (5,27 anos)', value: 5.27 },
      { label: 'Césio-137 (30,1 anos)', value: 30.08 }, { label: 'Carbono-14 (5730 anos)', value: 5730 }, { label: 'Plutônio-239 (24 110 anos)', value: 24110 }, { label: 'Urânio-238 (4,47 bilhões de anos)', value: 4.468e9 }] },
    { key: 'pct', label: 'Quantidade que ainda resta', type: 'range', min: 0.1, max: 100, step: 0.1, unit: '%', default: 25 },
    { key: 'm0', label: 'Massa inicial', type: 'range', min: 0.001, max: 100, step: 0.001, unit: 'g', default: 1 }
  ],
  compute(v) {
    const n = Math.log2(100 / v.pct), age = n * v.iso, lambda = Math.log(2) / v.iso;
    return {
      results: [{ label: 'Tempo decorrido', value: fmtTime(age * 3.15576e7), raw: age, unit: 'anos', sub: `${fmtNum(age, 2)} anos`, primary: true }, res('Meias-vidas passadas', n, '', 2, `Cada uma corta pela metade`), res('Massa restante', v.m0 * v.pct / 100, 'g', 4, `Constante λ = ${fmtNum(lambda, 3)} /ano`)],
      scale: `Depois de 10 meias-vidas resta menos de <strong>0,1%</strong> do material. Para este isótopo, isso leva <strong>${fmtTime(10 * v.iso * 3.15576e7)}</strong>.`,
      simple: `Átomos radioativos se transformam ao acaso, mas em grupo seguem uma regra: depois de uma “meia-vida”, metade deles já se transformou. Medindo quanto sobrou, descobrimos a idade das coisas!`,
      tech: { formula: 'N(t) = N₀ · (½)^(t / T½)\nt = T½ · log₂(N₀ / N)\nλ = ln 2 / T½', steps: `n = log₂(100 / ${v.pct}) = ${fmtNum(n, 4)}\nt = ${fmtNum(n, 4)} × ${fmtNum(v.iso, 4)} anos = ${fmtNum(age, 4)} anos`, consts: ['T½(C-14) = 5730 anos'] },
      expert: 'Decaimento é um processo de Poisson: cada núcleo tem probabilidade λ dt de decair, independente da idade (sem memória). A atividade A = λN (Bq). Na datação por C-14 assume-se razão ¹⁴C/¹²C atmosférica constante — calibrada com anéis de árvores (curva IntCal), pois variou com o campo magnético e com testes nucleares (“bomb pulse”). O limite prático é ~50 000 anos.',
      anim: { pct: v.pct }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    const cols = 20, rows = 10, cw = Math.min((w * 0.55) / cols, (h - 60) / rows), x0 = 24, y0 = (h - rows * cw) / 2;
    const alive = Math.round(d.pct / 100 * cols * rows);
    for (let i = 0; i < cols * rows; i++) {
      const k = (i * 7919) % (cols * rows), on = k < alive, x = x0 + (i % cols) * cw + cw / 2, y = y0 + Math.floor(i / cols) * cw + cw / 2;
      ctx.fillStyle = on ? `rgba(168,85,247,${0.75 + Math.sin(t * 6 + i) * 0.25})` : 'rgba(100,116,139,.35)';
      ctx.beginPath(); ctx.arc(x, y, cw * 0.35, 0, 7); ctx.fill();
    }
    const gx = w * 0.64, gw = w * 0.32, gy = h - 30, gh = h - 70;
    ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 2; ctx.beginPath();
    for (let i = 0; i <= 100; i++) { const n = 6 * i / 100; const yy = gy - Math.pow(0.5, n) * gh; i ? ctx.lineTo(gx + gw * i / 100, yy) : ctx.moveTo(gx, yy); } ctx.stroke();
    const nn = Math.log2(100 / d.pct); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(gx + gw * Math.min(nn, 6) / 6, gy - d.pct / 100 * gh, 5, 0, 7); ctx.fill();
    label(ctx, 'meias-vidas →', gx + gw, gy + 16, '#94a3b8', 10, 'right'); label(ctx, `${fmtNum(d.pct, 1)}% restam`, gx + gw / 2, 24, '#d8b4fe', 13, 'center', 'bold');
  }
});

FV.register({
  id: 'bohr', cat: 7, level: 3, icon: '⚛️', title: 'Átomo de Hidrogênio (Bohr)',
  subtitle: 'Saltos quânticos, níveis de energia e as cores das linhas espectrais.',
  keywords: 'bohr atomo hidrogenio nivel energia espectro balmer lyman foton salto quantico rydberg',
  tryIt: 'Do nível 3 para o 2: a famosa linha vermelha H-alfa (656 nm).',
  presets: [
    { name: 'H-alfa (3 → 2)', values: { ni: 3, nf: 2 } },
    { name: 'H-beta (4 → 2)', values: { ni: 4, nf: 2 } },
    { name: 'Lyman-alfa (2 → 1)', values: { ni: 2, nf: 1 } },
    { name: 'Absorção (1 → 3)', values: { ni: 1, nf: 3 } }
  ],
  controls: [
    { key: 'ni', label: 'Nível inicial (n_i)', type: 'range', min: 1, max: 7, step: 1, unit: '', default: 3 },
    { key: 'nf', label: 'Nível final (n_f)', type: 'range', min: 1, max: 7, step: 1, unit: '', default: 2 }
  ],
  compute(v) {
    const E = n => -13.6057 / (n * n), dE = E(v.ni) - E(v.nf), em = dE > 0;
    const lam = dE ? PHYS.h * PHYS.c / (Math.abs(dE) * PHYS.e) * 1e9 : Infinity;
    const serie = ['', 'Lyman (UV)', 'Balmer (visível)', 'Paschen (IV)', 'Brackett (IV)', 'Pfund (IV)', 'Humphreys (IV)'][Math.min(v.ni, v.nf)] || '—';
    return {
      alert: v.ni === v.nf ? 'Escolha níveis diferentes para haver salto.' : '',
      results: [res('Comprimento de onda', lam, 'nm', 1, lam >= 380 && lam <= 750 ? 'Luz visível' : lam < 380 ? 'Ultravioleta' : 'Infravermelho', true), res('Energia do fóton', Math.abs(dE), 'eV', 3, em ? 'Emitido (elétron desce)' : 'Absorvido (elétron sobe)'), { label: 'Série espectral', value: serie.split(' ')[0], sub: serie }],
      scale: `Raio da órbita n = ${v.ni}: <strong>${fmtNum(0.0529 * v.ni * v.ni, 3)} nm</strong>. Cada elemento tem um “código de barras” de cores — é assim que sabemos do que as estrelas são feitas.`,
      simple: `No átomo, o elétron só pode ficar em certos “degraus” de energia. Quando ele pula de um degrau alto para um mais baixo, solta um pacotinho de luz com uma cor exata!`,
      tech: { formula: 'E_n = −13,6 eV / n²\nΔE = 13,6 (1/n_f² − 1/n_i²) eV\nλ = h·c / ΔE', steps: `E_${v.ni} = ${fmtNum(E(v.ni), 4)} eV, E_${v.nf} = ${fmtNum(E(v.nf), 4)} eV\n|ΔE| = ${fmtNum(Math.abs(dE), 4)} eV\nλ = 1239,84 / ${fmtNum(Math.abs(dE), 4)} = ${fmtNum(lam, 2)} nm`, consts: ['R_∞ = 1,097 × 10⁷ m⁻¹', 'a₀ = 0,0529 nm', 'hc = 1239,84 eV·nm'] },
      expert: 'O modelo de Bohr (1913) quantiza o momento angular L = nħ e acerta os níveis do hidrogênio, mas falha para átomos multieletrônicos e na estrutura fina. A equação de Schrödinger reproduz E_n e acrescenta degenerescência n² (ℓ, m); Dirac adiciona estrutura fina (α²), e a eletrodinâmica quântica o desvio de Lamb. Use μ (massa reduzida) para precisão: R_H = R_∞/(1 + m_e/m_p).',
      anim: { ni: v.ni, nf: v.nf, lam }
    };
  },
  draw(ctx, w, h, t, d) {
    ctx.clearRect(0, 0, w, h);
    const cx = w * 0.38, cy = h / 2, rmax = Math.min(w * 0.36, h * 0.46), R = n => rmax * (n * n) / 49 + 10;
    for (let n = 1; n <= 7; n++) { ctx.strokeStyle = n === d.ni || n === d.nf ? 'rgba(196,181,253,.7)' : 'rgba(148,163,184,.2)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, R(n), 0, 7); ctx.stroke(); }
    ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(cx, cy, 6, 0, 7); ctx.fill();
    const cyc = (t * 0.5) % 2, from = cyc < 1 ? d.ni : d.nf, frac = cyc < 1 ? 0 : Math.min(1, (cyc - 1) * 3);
    const rr = R(d.ni) + (R(d.nf) - R(d.ni)) * (cyc < 1 ? 0 : frac), a = t * 2;
    ctx.fillStyle = '#60a5fa'; ctx.beginPath(); ctx.arc(cx + rr * Math.cos(a), cy + rr * Math.sin(a), 5, 0, 7); ctx.fill(); void from;
    if (cyc >= 1.3 && isFinite(d.lam)) {
      const p = (cyc - 1.3) / 0.7, col = wavelengthToRGB(d.lam), sx = cx + rr * Math.cos(a), sy = cy + rr * Math.sin(a);
      ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.beginPath();
      for (let k = 0; k < 40; k++) { const xx = sx + (w - sx) * p * k / 40, yy = sy + Math.sin(k * 0.8 + t * 10) * 6; k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke();
    }
    const sx0 = w * 0.78, sw = w * 0.18;
    for (let i = 0; i < sw; i++) { ctx.fillStyle = wavelengthToRGB(380 + 370 * i / sw); ctx.globalAlpha = 0.25; ctx.fillRect(sx0 + i, 30, 1, h - 60); }
    ctx.globalAlpha = 1;
    if (d.lam >= 380 && d.lam <= 750) { ctx.fillStyle = wavelengthToRGB(d.lam); ctx.fillRect(sx0 + sw * (d.lam - 380) / 370 - 2, 30, 4, h - 60); }
    label(ctx, `${d.ni} → ${d.nf}`, cx, 24, '#c4b5fd', 14, 'center', 'bold'); label(ctx, `${fmtNum(d.lam, 0)} nm`, sx0 + sw / 2, h - 12, '#e2e8f0', 12);
  }
});

FV.register({
  id: 'debroglie', cat: 7, level: 3, icon: '〰️', title: 'Ondas de Matéria (de Broglie)',
  subtitle: 'Tudo que se move tem um comprimento de onda — até você!',
  keywords: 'de broglie onda materia dualidade particula eletron microscopio comprimento onda quantica',
  tryIt: 'Compare um elétron com uma bola de tênis na mesma velocidade.',
  presets: [
    { name: 'Elétron de microscópio', values: { p: 'e', logv: 7.8 } },
    { name: 'Nêutron térmico', values: { p: 'n', logv: 3.34 } },
    { name: 'Bola de tênis (50 m/s)', values: { p: 'bola', logv: 1.7 } },
    { name: 'Você correndo', values: { p: 'pessoa', logv: 0.7 } }
  ],
  controls: [
    { key: 'p', label: 'Objeto', type: 'select', default: 'e', options: [{ label: 'Elétron', value: 'e' }, { label: 'Próton', value: 'p' }, { label: 'Nêutron', value: 'n' }, { label: 'Molécula de C₆₀', value: 'c60' }, { label: 'Bola de tênis (58 g)', value: 'bola' }, { label: 'Pessoa (70 kg)', value: 'pessoa' }] },
    { key: 'logv', label: 'Velocidade (log₁₀ m/s)', type: 'range', min: -2, max: 8.47, step: 0.01, unit: 'log m/s', default: 6.3 }
  ],
  compute(v) {
    const m = { e: PHYS.me, p: PHYS.mp, n: PHYS.mn, c60: 1.1967e-24, bola: 0.058, pessoa: 70 }[v.p];
    const vel = Math.min(10 ** v.logv, 0.9999 * PHYS.c), gam = 1 / Math.sqrt(1 - (vel / PHYS.c) ** 2), pm = gam * m * vel, lam = PHYS.h / pm;
    const ek = (gam - 1) * m * PHYS.c ** 2;
    return {
      results: [res('Comprimento de onda', lam, 'm', 3, fmtLen(lam), true), res('Velocidade', vel, 'm/s', 3, `${fmtNum(vel / PHYS.c * 100, 4)}% de c`), res('Energia cinética', ek / PHYS.e, 'eV', 3, `${fmtNum(ek, 3)} J`)],
      scale: lam > 1e-11 && lam < 1e-8 ? `Esse λ é do tamanho de átomos (${fmtLen(lam)}): ondas assim <strong>difratam em cristais</strong> — base dos microscópios eletrônicos.` : lam < 1e-20 ? `Esse λ é <strong>${fmtNum(1e-15 / lam, 2)}× menor que um próton</strong>: nenhum efeito ondulatório pode ser observado em objetos do dia a dia.` : `λ = ${fmtLen(lam)}.`,
      simple: `Na escala quântica, partículas também se comportam como ondas. Quanto mais pesadas e rápidas, menor a onda. Para coisas grandes, como você, a onda é tão pequena que nunca aparece.`,
      tech: { formula: 'λ = h / p\np = γ · m · v', steps: `p = ${fmtNum(gam, 6)} × ${fmtNum(m, 4)} × ${fmtNum(vel, 4)} = ${fmtNum(pm, 4)} kg·m/s\nλ = ${fmtNum(PHYS.h, 4)} / ${fmtNum(pm, 4)} = ${fmtNum(lam, 4)} m`, consts: ['h = 6,626 × 10⁻³⁴ J·s'] },
      expert: 'De Broglie (1924) estendeu E = hf, p = h/λ à matéria; Davisson–Germer (1927) confirmaram com difração de elétrons em níquel. Interferência foi observada até com moléculas de C₆₀ e maiores (~2000 átomos). A decoerência explica por que objetos macroscópicos não mostram superposições: o ambiente “mede” continuamente.',
      anim: { lam }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    const k = clamp(-Math.log10(d.lam) - 8, 0.2, 30), cy = h / 2;
    ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 2.5; ctx.beginPath();
    for (let x = 0; x <= w; x += 2) { const env = Math.exp(-(((x - w / 2) / (w * 0.22)) ** 2)); const yy = cy + env * 60 * Math.cos(x * k * 0.05 - t * 6); x ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy); } ctx.stroke();
    label(ctx, `λ = ${fmtLen(d.lam)}`, w / 2, 30, '#d8b4fe', 15, 'center', 'bold');
    label(ctx, 'pacote de onda (oscilações não estão em escala)', w / 2, h - 16, '#94a3b8', 11);
  }
});
