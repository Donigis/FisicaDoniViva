/* Física Don Viva — módulos do cotidiano II: energia, som, luz, céu e radiação. */
'use strict';

/* ======================= ELETRICIDADE ======================= */
FV.register({
  id: 'bateria', cat: 3, level: 1, icon: '📱', title: 'Bateria do Celular',
  subtitle: 'O que significam mAh e watts? Quanto custa carregar o celular o ano inteiro?',
  keywords: 'bateria celular carregador mah watt hora carga rapida energia custo tempo notebook powerbank',
  tryIt: 'Troque o carregador de 5 W pelo de 45 W e veja o tempo de carga.',
  presets: [{ name: 'Celular comum', values: { C: 5000, P: 20, u: 1.5, tar: 0.95 } }, { name: 'Jogando com brilho máximo', values: { C: 5000, P: 20, u: 6, tar: 0.95 } }, { name: 'Tablet', values: { C: 10000, P: 45, u: 5, tar: 0.95 } }],
  controls: [rng('C', 'Capacidade da bateria', 500, 20000, 100, 'mAh', 5000), rng('P', 'Potência do carregador', 2.5, 120, 0.5, 'W', 20), rng('u', 'Consumo médio em uso', 0.1, 15, 0.1, 'W', 1.5), rng('tar', 'Tarifa de energia', 0.3, 1.6, 0.01, 'R$/kWh', 0.95)],
  compute(v) {
    const E = v.C * 3.85 / 1000, tc = E / (v.P * 0.8), tu = E / v.u, ano = E / 0.75 * 365 / 1000, custo = ano * v.tar, h = E * 3600 / (70 * PHYS.g), I = v.P / 3.85;
    return {
      results: [res('Energia guardada', E, 'Wh', 1, `${fmtNum(E * 3.6, 1)} kJ`, true), res('Tempo mínimo de carga', tc * 60, 'min', 0, 'Na prática demora mais: o fim da carga é lento'), res('Duração em uso', tu, 'h', 1, `Gastando ${fmtNum(v.u, 1)} W`), { label: 'Custo por ano', value: fmtBRL(custo), raw: custo, unit: 'R$', sub: `Uma carga completa por dia: ${fmtNum(ano, 1)} kWh` }],
      scale: `Essa bateria guarda energia para erguer uma pessoa de 70 kg a <strong>${fmtNum(h, 0)} metros</strong> de altura, e carregar todo dia custa só ${fmtBRL(custo)} por ano. Um banho de 10 min no chuveiro de 5500 W gasta como <strong>${fmtNum(5500 / 6 / (E / 0.75), 0)} cargas</strong> dessas.`,
      simple: 'A bateria é como uma caixa d’água de energia. Os <strong>mAh</strong> dizem o tamanho da caixa e os <strong>watts</strong> do carregador dizem a grossura do cano que a enche.',
      tech: { formula: 'E = Q · V\nt = E / (η · P)', steps: `E = ${v.C / 1000} Ah × 3,85 V = ${fmtNum(E, 2)} Wh\nt_carga = ${fmtNum(E, 2)} / (0,8 × ${v.P}) = ${fmtNum(tc, 2)} h\nt_uso = ${fmtNum(E, 2)} / ${v.u} = ${fmtNum(tu, 1)} h\nEnergia/ano = ${fmtNum(E, 2)} / 0,75 × 365 = ${fmtNum(ano, 1)} kWh`, consts: ['V_nominal = 3,85 V (íon-lítio)', 'η da tomada à bateria ≈ 75%'] },
      expert: `Íon-lítio carrega em CC-CV: corrente constante até ~80% e depois tensão constante (4,2–4,45 V) com corrente decaindo exponencialmente, então o tempo real é 1,3–2× o mínimo. Aqui a taxa inicial seria ${fmtNum(I / (v.C / 1000), 1)} C. A densidade de energia é ~250 Wh/kg, contra ~12 000 Wh/kg da gasolina. O envelhecimento (camada SEI) cresce com temperatura e com o tempo passado em 100%: manter entre 20% e 80% alonga a vida útil.`,
      anim: { P: v.P, E }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    const pw = Math.min(120, w * 0.26), ph = Math.min(h * 0.8, pw * 1.9), x = w * 0.6 - pw / 2, y = (h - ph) / 2, p = (t * clamp(d.P / d.E, 0.2, 6) * 0.08) % 1;
    ctx.fillStyle = '#0f172a'; ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(x, y, pw, ph, 16); ctx.fill(); ctx.stroke();
    const lv = ph - 28, col = p < 0.2 ? '#ef4444' : p < 0.6 ? '#eab308' : '#22c55e'; ctx.save(); ctx.beginPath(); ctx.roundRect(x + 10, y + 14, pw - 20, lv, 8); ctx.clip(); ctx.fillStyle = '#1e293b'; ctx.fillRect(x, y, pw, ph); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y + ph); for (let i = 0; i <= 20; i++) ctx.lineTo(x + pw * i / 20, y + 14 + lv * (1 - p) + Math.sin(i * 0.7 + t * 3) * 3); ctx.lineTo(x + pw, y + ph); ctx.fill(); ctx.restore();
    label(ctx, `${Math.floor(p * 100)}%`, x + pw / 2, y + ph / 2 + 6, '#fff', 22, 'center', 'bold');
    ctx.fillStyle = '#e2e8f0'; ctx.fillRect(30, h / 2 - 22, 44, 44); ctx.fillStyle = '#64748b'; ctx.fillRect(22, h / 2 - 12, 8, 5); ctx.fillRect(22, h / 2 + 7, 8, 5); label(ctx, `${fmtNum(d.P, 0)}W`, 52, h / 2 + 5, '#0f172a', 12, 'center', 'bold');
    const path = s => [74 + (x - 74) * s, h / 2 + Math.sin(s * Math.PI * 2) * 22]; ctx.strokeStyle = '#475569'; ctx.lineWidth = 6; ctx.beginPath(); for (let i = 0; i <= 40; i++) { const [a, b] = path(i / 40); i ? ctx.lineTo(a, b) : ctx.moveTo(a, b); } ctx.stroke();
    ctx.fillStyle = '#fde047'; const n = Math.round(clamp(d.P / 5, 3, 16)); for (let i = 0; i < n; i++) { const [a, b] = path((t * 0.4 + i / n) % 1); ctx.beginPath(); ctx.arc(a, b, 3.5, 0, 7); ctx.fill(); }
  }
});

FV.register({
  id: 'extensao', cat: 3, level: 2, icon: '🔥', title: 'Extensão Elétrica que Esquenta',
  subtitle: 'Por que um fio fino e comprido esquenta, derruba a tensão e pode causar incêndio?',
  keywords: 'extensao fio cabo bitola queda de tensao efeito joule incendio benjamim tomada seguranca aquecedor',
  tryIt: 'Ligue um aquecedor de 2000 W em 127 V numa extensão de 0,75 mm² com 20 m.',
  presets: [{ name: 'Aquecedor na extensão fina', values: { P: 2000, V: 127, L: 20, A: 0.75 } }, { name: 'Carregador de celular', values: { P: 20, V: 127, L: 20, A: 0.75 } }, { name: 'Chuveiro com fio certo', values: { P: 5500, V: 220, L: 15, A: 6 } }],
  controls: [rng('P', 'Potência do aparelho', 5, 7500, 5, 'W', 2000), sel('V', 'Tensão da rede', [['127 V', 127], ['220 V', 220]], 127), rng('L', 'Comprimento do cabo', 1, 100, 1, 'm', 20), sel('A', 'Bitola do fio', [['0,5 mm²', 0.5], ['0,75 mm²', 0.75], ['1,0 mm²', 1], ['1,5 mm²', 1.5], ['2,5 mm²', 2.5], ['4 mm²', 4], ['6 mm²', 6]], 0.75)],
  compute(v) {
    const cap = { 0.5: 9, 0.75: 11, 1: 14, 1.5: 17.5, 2.5: 24, 4: 32, 6: 41 }[v.A], Rf = 1.72e-8 * 2 * v.L / (v.A * 1e-6), Rc = v.V * v.V / v.P, I = v.V / (Rf + Rc), dV = I * Rf, pc = dV / v.V * 100, Pf = I * I * Rf, over = I > cap;
    return {
      alert: over ? `⚠️ PERIGO: ${fmtNum(I, 1)} A num fio que suporta ${cap} A. A isolação derrete e pode pegar fogo.` : pc > 5 ? '⚠️ Queda de tensão acima de 5%: o aparelho rende menos e o fio desperdiça energia.' : '',
      results: [res('Calor gerado no fio', Pf, 'W', 1, `${fmtNum(Pf / v.L, 1)} W por metro de cabo`, true), res('Corrente', I, 'A', 1, `Este fio suporta cerca de ${cap} A`), res('Queda de tensão', pc, '%', 1, `Chegam só ${fmtNum(v.V - dV, 0)} V ao aparelho`)],
      scale: `O mesmo aparelho em ${v.V === 127 ? '220 V puxaria pouco mais da metade da corrente, e o fio esquentaria <strong>~3× menos</strong>' : '127 V puxaria quase o dobro da corrente, e o fio esquentaria <strong>~3× mais</strong>'}. Extensão enrolada é pior ainda: o calor não consegue sair.`,
      simple: 'Os elétrons se espremem dentro do fio. Se ele é <strong>fino ou comprido demais</strong>, há muito “esfrega-esfrega” e ele esquenta. Aparelhos que esquentam (chuveiro, ferro, aquecedor) nunca devem ir em extensão ou benjamim.',
      tech: { formula: 'R_fio = ρ · 2L / A\nI = V / (R_fio + R_aparelho)\nP_fio = I² · R_fio', steps: `R_fio = 1,72×10⁻⁸ × 2×${v.L} / ${v.A}×10⁻⁶ = ${fmtNum(Rf, 3)} Ω\nR_aparelho = ${v.V}²/${v.P} = ${fmtNum(Rc, 2)} Ω\nI = ${v.V} / ${fmtNum(Rf + Rc, 2)} = ${fmtNum(I, 2)} A\nP_fio = ${fmtNum(I, 2)}² × ${fmtNum(Rf, 3)} = ${fmtNum(Pf, 1)} W`, consts: ['ρ_cobre = 1,72×10⁻⁸ Ω·m', 'Fator 2: ida e volta', 'Capacidades: referência NBR 5410, método B1'] },
      expert: 'O aparelho foi modelado como carga resistiva constante; motores e fontes chaveadas são de potência constante e puxam mais corrente quando a tensão cai, agravando o quadro. A capacidade de condução vem do balanço I²R′ = (T_cond − T_amb)/R′_térmica com T_cond ≤ 70 °C (PVC). ρ sobe 0,39%/°C, o que gera realimentação térmica positiva. A maioria dos incêndios nasce em <em>conexões</em> frouxas, onde a resistência de contato concentra toda a dissipação num ponto. Use este módulo para entender, não para dimensionar: isso cabe a um eletricista.',
      anim: { I, cap, Pf: Pf / v.L }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    const x0 = 58, x1 = w - 84, cy = h * 0.5, k = clamp(d.I / d.cap, 0, 1.6), path = s => [x0 + (x1 - x0) * s, cy + Math.sin(s * Math.PI * 3) * h * 0.18], col = `rgb(${Math.round(80 + 175 * Math.min(1, k))},${Math.round(110 - 60 * Math.min(1, k))},${Math.round(130 - 110 * Math.min(1, k))})`;
    const stroke = (c, l) => { ctx.strokeStyle = c; ctx.lineWidth = l; ctx.beginPath(); for (let i = 0; i <= 60; i++) { const [a, b] = path(i / 60); i ? ctx.lineTo(a, b) : ctx.moveTo(a, b); } ctx.stroke(); };
    if (k > 0.5) stroke(`rgba(239,68,68,${0.15 + 0.1 * Math.sin(t * 4)})`, 34 * k); stroke(col, 13);
    const n = Math.round(clamp(d.I * 1.6, 2, 34)); ctx.fillStyle = '#fde047'; for (let i = 0; i < n; i++) { const [a, b] = path((t * 0.15 + i / n) % 1); ctx.beginPath(); ctx.arc(a, b, 3, 0, 7); ctx.fill(); }
    if (k > 1) for (let i = 0; i < 9; i++) { const p = (t * 0.45 + i / 9) % 1, [a, b] = path(0.2 + 0.07 * i); ctx.fillStyle = `rgba(148,163,184,${0.4 * (1 - p)})`; ctx.beginPath(); ctx.arc(a + Math.sin(t * 2 + i) * 6, b - p * h * 0.4, 5 + 13 * p, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#e2e8f0'; ctx.fillRect(14, cy - 26, 40, 52); ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(28, cy, 4, 0, 7); ctx.arc(41, cy, 4, 0, 7); ctx.fill();
    ctx.fillStyle = '#334155'; ctx.beginPath(); ctx.roundRect(x1, cy - 36, 62, 72, 8); ctx.fill(); ctx.strokeStyle = `rgba(251,146,60,${0.6 + 0.3 * Math.sin(t * 3)})`; ctx.lineWidth = 4; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x1 + 10, cy - 22 + i * 15); ctx.lineTo(x1 + 52, cy - 22 + i * 15); ctx.stroke(); }
    label(ctx, `${fmtNum(d.I, 1)} A de ${d.cap} A`, w / 2, 30, k > 1 ? '#f87171' : k > 0.8 ? '#fbbf24' : '#4ade80', 16, 'center', 'bold');
  }
});

FV.register({
  id: 'solar', cat: 3, level: 1, icon: '☀️', title: 'Energia Solar no Telhado',
  subtitle: 'Quantos painéis zeram a conta de luz e em quantos anos eles se pagam?',
  keywords: 'solar painel fotovoltaico placa telhado economia payback energia renovavel sol irradiacao conta de luz',
  tryIt: 'Compare a mesma área em Curitiba e no oeste da Bahia.',
  presets: [{ name: 'Casa em São Paulo', values: { A: 20, H: 4.5, ef: 21, tar: 0.95, k: 4000 } }, { name: 'Sertão da Bahia', values: { A: 20, H: 6, ef: 21, tar: 0.95, k: 4000 } }, { name: 'Um painel na varanda', values: { A: 2, H: 4.5, ef: 21, tar: 0.95, k: 5000 } }],
  controls: [rng('A', 'Área de painéis', 1, 100, 1, 'm²', 20), sel('H', 'Sol da região (média anual)', [['Curitiba (4,1)', 4.1], ['São Paulo / Porto Alegre (4,5)', 4.5], ['Rio / Salvador (5,0)', 5], ['Brasília / Goiânia (5,4)', 5.4], ['Fortaleza / Natal (5,7)', 5.7], ['Oeste da Bahia (6,0)', 6]], 4.5), rng('ef', 'Eficiência do painel', 10, 25, 0.5, '%', 21), rng('tar', 'Tarifa de energia', 0.3, 1.6, 0.01, 'R$/kWh', 0.95), rng('k', 'Preço instalado por kWp', 2000, 9000, 100, 'R$', 4000)],
  compute(v) {
    const kWp = v.A * v.ef / 100, mes = kWp * v.H * 0.8 * 30.4, eco = mes * v.tar, custo = kWp * v.k, anos = custo / (eco * 12), sun = v.A * v.H * 30.4;
    return {
      results: [res('Energia por mês', mes, 'kWh', 0, `Uma casa média gasta ~160 a 200 kWh`, true), res('Potência do sistema', kWp, 'kWp', 2, `≈ ${fmtNum(Math.max(1, Math.round(kWp / 0.55)), 0)} painel(is) de 550 W`), { label: 'Economia máxima por mês', value: fmtBRL(eco), raw: eco, unit: 'R$', sub: 'Sem descontar taxa mínima e uso da rede' }, res('Paga-se em', anos, 'anos', 1, `Investimento de ${fmtBRL(custo)}; o painel dura 25+ anos`)],
      scale: `O Sol despeja <strong>${fmtNum(sun, 0)} kWh por mês</strong> nessa área. Você aproveita ${fmtNum(mes / sun * 100, 0)}%. Em uma hora, a Terra recebe do Sol mais energia do que a humanidade usa em um ano.`,
      simple: 'Cada raio de sol é feito de pacotinhos de luz. Quando um pacotinho bate no painel, ele <strong>empurra um elétron</strong>, e muitos elétrons andando juntos viram eletricidade para a sua casa.',
      tech: { formula: 'P_pico = A · η · 1 kW/m²\nE = P_pico · HSP · PR · dias', steps: `P_pico = ${v.A} × ${v.ef / 100} = ${fmtNum(kWp, 2)} kWp\nE = ${fmtNum(kWp, 2)} × ${v.H} × 0,8 × 30,4 = ${fmtNum(mes, 0)} kWh/mês\nRetorno = ${fmtNum(custo, 0)} / (${fmtNum(eco, 0)} × 12) = ${fmtNum(anos, 1)} anos`, consts: ['HSP = horas de sol pleno/dia', 'PR = 0,80 (perdas)', 'Valores de sol: médias aproximadas'] },
      expert: 'O limite de Shockley–Queisser para uma junção é ~33,7% (E_g ≈ 1,34 eV); o silício (1,12 eV) tem teto prático de ~29%. Fótons com hf &lt; E_g atravessam; o excesso hf − E_g vira calor. A potência cai ~0,35%/°C acima de 25 °C, então painel no calor do sertão perde 10–15%. O retorno real depende de simultaneidade, da cobrança gradual do Fio B (Lei 14.300/2022), degradação (~0,5%/ano) e reajuste tarifário. É uma estimativa física, não uma proposta comercial.',
      anim: { kWp, n: clamp(Math.round(v.A / 2.6), 1, 12) }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    const p = (t * 0.05 + 0.3) % 1, a = Math.PI * p, sx = w * 0.5 - Math.cos(a) * w * 0.42, sy = h * 0.72 - Math.sin(a) * h * 0.6, pow = Math.max(0, Math.sin(a));
    const g = ctx.createRadialGradient(sx, sy, 4, sx, sy, 70); g.addColorStop(0, 'rgba(253,224,71,.9)'); g.addColorStop(1, 'rgba(253,224,71,0)'); ctx.fillStyle = g; ctx.fillRect(sx - 70, sy - 70, 140, 140); ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(sx, sy, 17, 0, 7); ctx.fill();
    const hx = w * 0.5, by = h - 26, W = Math.min(260, w * 0.6), H = h * 0.24; ctx.fillStyle = '#475569'; ctx.fillRect(hx - W / 2 + 14, by - H, W - 28, H); ctx.fillStyle = pow > 0.15 ? '#fde68a' : '#1e293b'; ctx.fillRect(hx - W * 0.28, by - H * 0.7, 28, 26); ctx.fillStyle = '#92400e'; ctx.fillRect(hx + W * 0.15, by - H * 0.72, 26, H * 0.72);
    ctx.fillStyle = '#7f1d1d'; ctx.beginPath(); ctx.moveTo(hx - W / 2 - 6, by - H); ctx.lineTo(hx - W * 0.32, by - H * 2); ctx.lineTo(hx + W * 0.32, by - H * 2); ctx.lineTo(hx + W / 2 + 6, by - H); ctx.fill();
    const cols = 6, rows = Math.ceil(d.n / cols), cw = W * 0.6 / cols, ch = H * 0.36; for (let i = 0; i < d.n; i++) { const c = i % cols, r = Math.floor(i / cols), x = hx - W * 0.3 + c * cw, y = by - H * 1.88 + r * (ch + 4) + (rows === 1 ? ch / 2 : 0); ctx.fillStyle = '#1e3a8a'; ctx.fillRect(x + 1.5, y, cw - 3, ch); ctx.strokeStyle = `rgba(147,197,253,${0.3 + 0.5 * pow})`; ctx.lineWidth = 1; ctx.strokeRect(x + 1.5, y, cw - 3, ch); }
    for (let i = 0; i < 7; i++) { const q = (t * 0.7 + i / 7) % 1, tx = hx - W * 0.25 + i * W * 0.08, ty = by - H * 1.6, X = sx + (tx - sx) * q, Y = sy + (ty - sy) * q; ctx.fillStyle = `rgba(253,224,71,${pow * (1 - q * 0.3)})`; ctx.beginPath(); ctx.arc(X, Y, 3, 0, 7); ctx.fill(); }
    label(ctx, `agora: ${fmtNum(d.kWp * pow * 0.8, 2)} kW`, w - 14, 26, '#fbbf24', 14, 'right', 'bold');
  }
});

/* ======================= SOM & LUZ ======================= */
FV.register({
  id: 'garrafa', cat: 4, level: 2, icon: '🍾', title: 'Assobiando na Garrafa (Ressonância)',
  subtitle: 'Por que a garrafa muda de nota quando você coloca água?',
  keywords: 'garrafa sopro nota musical ressonancia helmholtz som flauta agua ar violao caixa apito',
  tryIt: 'Afine: coloque água até tocar um Lá (220 Hz) e aperte “Ouvir este som”.',
  tone: v => FV.byId.garrafa.compute(v).results[0].raw,
  presets: [{ name: 'Garrafa de vinho vazia', values: { V: 750, ag: 0, r: 0.95, L: 8 } }, { name: 'Garrafa long neck', values: { V: 355, ag: 0, r: 1, L: 7 } }, { name: 'Meio litro com metade de água', values: { V: 500, ag: 250, r: 1.1, L: 3 } }],
  controls: [rng('V', 'Volume da garrafa', 100, 5000, 5, 'mL', 750), rng('ag', 'Água dentro', 0, 4900, 5, 'mL', 0), rng('r', 'Raio do gargalo', 0.5, 3, 0.05, 'cm', 0.95), rng('L', 'Comprimento do gargalo', 1, 12, 0.5, 'cm', 8)],
  compute(v) {
    const ag = Math.min(v.ag, v.V * 0.95), Var = (v.V - ag) * 1e-6, r = v.r / 100, A = Math.PI * r * r, Le = v.L / 100 + 1.46 * r, f = 343 / (2 * Math.PI) * Math.sqrt(A / (Var * Le)), lam = 343 / f;
    return {
      alert: v.ag > v.V * 0.95 ? 'Mais água do que cabe: usei 95% do volume.' : '',
      results: [res('Som da garrafa', f, 'Hz', 1, noteName(f), true), res('Ar que vibra como mola', Var * 1e6, 'mL', 0, 'Menos ar = mola mais dura = mais agudo'), res('Comprimento de onda no ar', lam, 'm', 2, `${fmtNum(lam / 0.3, 0)}× maior que uma garrafa de 30 cm`)],
      scale: `Para subir uma oitava (dobrar a frequência), encha até sobrar <strong>1/4 do ar</strong>. É o mesmo efeito do som que fica mais agudo quando você enche a garrafa na torneira.`,
      simple: 'O ar dentro da garrafa é uma <strong>mola invisível</strong>, e o ar do gargalo é um pesinho que sobe e desce nessa mola. Com água sobra menos ar, a mola fica mais dura e o som fica mais fininho.',
      tech: { formula: 'f = (v_som / 2π) · √[A / (V · L_ef)]\nL_ef = L + 1,46·r', steps: `A = π × ${fmtNum(r, 4)}² = ${fmtNum(A * 1e4, 2)} cm²\nV_ar = ${fmtNum(Var * 1e6, 0)} mL\nL_ef = ${fmtNum(v.L, 1)} + 1,46 × ${v.r} = ${fmtNum(Le * 100, 2)} cm\nf = 54,6 × √(${fmtNum(A, 6)} / (${fmtNum(Var, 6)} × ${fmtNum(Le, 4)})) = ${fmtNum(f, 1)} Hz`, consts: ['v_som = 343 m/s (20 °C)'] },
      expert: 'Ressonador de Helmholtz: massa ρAL_ef presa à mola adiabática k = γP₀A²/V, logo ω² = k/m = c²A/(VL_ef). A correção de extremidade (0,85r na ponta flangeada + 0,61r na livre) representa o ar arrastado fora do gargalo. O modelo vale para λ ≫ dimensões; quando a cavidade fica esguia, aproxima-se de um tubo fechado (f = v/4L). É o mesmo princípio da caixa bass-reflex, do violão (~100 Hz) e do ruído de vento na janela do carro.',
      anim: { f, frac: ag / v.V, r: v.r }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    const cx = w * 0.36, bw = Math.min(110, w * 0.24), top = h * 0.12, nk = h * 0.24, by = h - 26, nw = clamp(d.r * 16, 9, bw * 0.45), sh = top + nk + 26, body = () => { ctx.beginPath(); ctx.moveTo(cx - nw, top); ctx.lineTo(cx - nw, top + nk); ctx.quadraticCurveTo(cx - bw / 2, top + nk + 6, cx - bw / 2, sh + 22); ctx.lineTo(cx - bw / 2, by); ctx.lineTo(cx + bw / 2, by); ctx.lineTo(cx + bw / 2, sh + 22); ctx.quadraticCurveTo(cx + bw / 2, top + nk + 6, cx + nw, top + nk); ctx.lineTo(cx + nw, top); };
    ctx.save(); body(); ctx.clip(); const wy = by - (by - sh) * d.frac; ctx.fillStyle = 'rgba(56,130,246,.6)'; ctx.fillRect(cx - bw, wy, bw * 2, by - wy); const om = clamp(d.f / 25, 5, 24), s = Math.sin(t * om);
    for (let i = 0; i < 60; i++) { const u = (i * 0.7549) % 1, k = (i * 0.5698) % 1, y = sh + (wy - sh) * k; if (wy - sh < 6) break; ctx.fillStyle = 'rgba(244,114,182,.75)'; ctx.beginPath(); ctx.arc(cx + (u - 0.5) * (bw - 12), y + s * 6 * (1 - k), 2.4, 0, 7); ctx.fill(); }
    ctx.fillStyle = 'rgba(253,224,71,.55)'; ctx.fillRect(cx - nw, top + 12 + s * 9, nw * 2, nk - 22); ctx.restore(); ctx.strokeStyle = '#86efac'; ctx.lineWidth = 3.5; body(); ctx.stroke();
    for (let i = 0; i < 5; i++) { const p = (t * 0.6 + i / 5) % 1; ctx.strokeStyle = `rgba(244,114,182,${0.7 * (1 - p)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, top, 14 + p * w * 0.5, -Math.PI * 0.45, 0.25); ctx.stroke(); }
    arrow(ctx, cx - 96, top - 10, cx - nw - 6, top - 4, '#7dd3fc', 3); label(ctx, 'sopro', cx - 76, top + 14, '#7dd3fc', 12); label(ctx, `${fmtNum(d.f, 0)} Hz`, w - 80, h * 0.62, '#f9a8d4', 20, 'center', 'bold'); label(ctx, noteName(d.f).split(' ')[0], w - 80, h * 0.62 + 24, '#fde047', 17, 'center', 'bold');
  }
});

FV.register({
  id: 'piscina', cat: 4, level: 1, icon: '🏊', title: 'A Piscina que Engana (Profundidade Aparente)',
  subtitle: 'Por que a piscina parece rasa e a colher parece quebrada no copo?',
  keywords: 'piscina profundidade aparente refracao agua raso peixe pesca colher copo canudo quebrado mergulho',
  tryIt: 'Uma piscina de 2 m: quão funda ela parece? Cuidado antes de pular!',
  presets: [{ name: 'Piscina de adulto', values: { d: 2, n: 1.333 } }, { name: 'Copo d’água', values: { d: 0.12, n: 1.333 } }, { name: 'Moeda atrás de vidro grosso', values: { d: 0.05, n: 1.52 } }],
  controls: [rng('d', 'Profundidade real', 0.02, 10, 0.01, 'm', 2), sel('n', 'Meio transparente', [['Água (n = 1,33)', 1.333], ['Água do mar (n = 1,34)', 1.34], ['Óleo de cozinha (n = 1,47)', 1.47], ['Vidro (n = 1,52)', 1.52], ['Diamante (n = 2,42)', 2.42]], 1.333)],
  compute(v) {
    const a = v.d / v.n, lim = Math.asin(1 / v.n) * 180 / Math.PI, r = v.d * Math.tan(lim * Math.PI / 180);
    return {
      alert: v.d < 1.4 && v.d >= 0.4 ? '⚠️ Raso demais para mergulhar de cabeça: nunca pule sem conferir a profundidade.' : '',
      results: [{ label: 'Profundidade que você vê', value: fmtLen(a), raw: a, unit: 'm', sub: 'Olhando de cima, na vertical', primary: true }, res('Parece mais raso em', (1 - 1 / v.n) * 100, '%', 0, `O fundo “sobe” ${fmtLen(v.d - a)}`), res('Ângulo limite', lim, '°', 1, `O peixe vê o céu inteiro num círculo de ${fmtLen(2 * r)} de diâmetro`)],
      scale: `O pescador que mira onde <strong>vê</strong> o peixe erra: o peixe está mais fundo e mais perto do que parece. Quem pesca com arpão e as garças aprendem a mirar <strong>abaixo</strong> da imagem.`,
      simple: 'A luz <strong>muda de direção</strong> quando sai da água para o ar. Seu cérebro acha que ela veio reto, e por isso “desenha” o fundo num lugar mais raso do que o verdadeiro.',
      tech: { formula: 'd_aparente = d_real · n_ar / n_meio\nsen θ_limite = n_ar / n_meio', steps: `d_ap = ${v.d} / ${v.n} = ${fmtNum(a, 3)} m\nθ_lim = arcsen(1/${v.n}) = ${fmtNum(lim, 1)}°`, consts: ['Ângulos pequenos (visão quase vertical)'] },
      expert: 'd′ = d/n é a aproximação paraxial. Com visada inclinada a imagem fica ainda mais rasa e se desloca: para o plano tangencial, d′ = d·n²cos³θ/(n² − sen²θ)^(3/2). Como a posição tangencial e a sagital diferem, a imagem é astigmática. O cone de 97° visto de dentro d’água é a “janela de Snell”; fora dele a superfície age como espelho por reflexão total interna, o mesmo efeito que guia a luz na fibra óptica.',
      anim: { n: v.n }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    const s = h * 0.36, bot = h - 30, dep = bot - s, ap = s + dep / d.n; const g = ctx.createLinearGradient(0, s, 0, bot); g.addColorStop(0, 'rgba(56,189,248,.35)'); g.addColorStop(1, 'rgba(30,64,175,.6)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, h); for (let x = 0; x <= w; x += 6) ctx.lineTo(x, s + Math.sin(x * 0.05 + t * 2) * 2); ctx.lineTo(w, h); ctx.fill(); ctx.fillStyle = '#334155'; ctx.fillRect(0, bot, w, 30);
    const fx = w * 0.3, fish = (y, al, c) => { ctx.globalAlpha = al; ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(fx, y, 24, 11, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(fx - 20, y); ctx.lineTo(fx - 38, y - 10 + Math.sin(t * 7) * 3); ctx.lineTo(fx - 38, y + 10 + Math.sin(t * 7) * 3); ctx.fill(); ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(fx + 13, y - 3, 2.5, 0, 7); ctx.fill(); ctx.globalAlpha = 1; };
    const yr = bot - 16, ya = s + (yr - s) / d.n, th = 0.42; [0, 0.13].forEach(k => { const r = Math.asin(Math.sin(th + k) / d.n), xs = fx + (yr - s) * Math.tan(r), len = s - 30, xe = xs + len * Math.tan(th + k); ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(fx, yr); ctx.lineTo(xs, s); ctx.lineTo(xe, 30); ctx.stroke(); ctx.setLineDash([5, 5]); ctx.strokeStyle = 'rgba(253,224,71,.5)'; ctx.beginPath(); ctx.moveTo(xs, s); ctx.lineTo(fx + (xs - fx) * 0.05, ya); ctx.stroke(); ctx.setLineDash([]); if (!k) { ctx.fillStyle = '#e2e8f0'; ctx.beginPath(); ctx.ellipse(xe + 12, 24, 16, 9, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#1e88d6'; ctx.beginPath(); ctx.arc(xe + 10, 24, 6, 0, 7); ctx.fill(); } });
    fish(ya, 0.4, '#fed7aa'); fish(yr, 1, '#fb923c'); label(ctx, 'onde parece estar', fx - 46, ya + 4, '#fed7aa', 11, 'right'); label(ctx, 'onde está', fx - 46, yr + 4, '#fb923c', 11, 'right');
    const X = w - 40; arrow(ctx, X, s, X, bot, '#94a3b8', 2); arrow(ctx, X - 26, s, X - 26, ap, '#fde047', 2); label(ctx, 'real', X, s - 8, '#94a3b8', 11); label(ctx, 'visto', X - 30, s - 8, '#fde047', 11, 'right');
  }
});

FV.register({
  id: 'espelho', cat: 4, level: 1, icon: '👤', title: 'Espelho de Corpo Inteiro',
  subtitle: 'Qual o menor espelho em que você se vê dos pés à cabeça?',
  keywords: 'espelho plano reflexao imagem corpo inteiro altura tamanho parede quarto provador luz',
  tryIt: 'Afaste-se do espelho. O tamanho necessário muda? (Quase todo mundo erra!)',
  presets: [{ name: 'Adulto de 1,70 m', values: { H: 1.7, o: 11, d: 1.5 } }, { name: 'Criança de 1,20 m', values: { H: 1.2, o: 10, d: 1 } }, { name: 'Bem longe', values: { H: 1.7, o: 11, d: 6 } }],
  controls: [rng('H', 'Sua altura', 0.5, 2.2, 0.01, 'm', 1.7), rng('o', 'Do topo da cabeça aos olhos', 5, 16, 0.5, 'cm', 11), rng('d', 'Distância até o espelho', 0.3, 8, 0.1, 'm', 1.5)],
  compute(v) {
    const eye = v.H - v.o / 100, L = v.H / 2, base = eye / 2;
    return {
      results: [res('Menor espelho possível', L * 100, 'cm', 1, 'Sempre metade da sua altura', true), res('Altura da borda de baixo', base * 100, 'cm', 1, 'Metade da altura dos seus olhos'), res('Sua imagem parece estar a', 2 * v.d, 'm', 1, 'Tão longe atrás do espelho quanto você na frente')],
      scale: 'Afastar-se <strong>não ajuda</strong> a ver mais do corpo num espelho pequeno: a imagem diminui, mas a janela por onde você olha diminui na mesma proporção. A distância nem aparece na conta!',
      simple: 'A luz sai do seu pé, bate no espelho e vai até o seu olho, como uma bolinha quicando. Ela bate <strong>bem no meio do caminho</strong>. Por isso só metade da sua altura de espelho já basta.',
      tech: { formula: 'θ_incidência = θ_reflexão\nL = H / 2\ny_base = h_olhos / 2', steps: `h_olhos = ${v.H} − ${v.o / 100} = ${fmtNum(eye, 2)} m\nL = ${v.H} / 2 = ${fmtNum(L, 3)} m\ny_base = ${fmtNum(eye, 2)} / 2 = ${fmtNum(base, 3)} m`, consts: ['Espelho plano vertical, pessoa ereta'] },
      expert: 'Por semelhança de triângulos, com a imagem a 2d do observador e o espelho a d, a janela mínima é H·(d/2d) = H/2, independente de d. O espelho não “troca esquerda e direita”: ele inverte o eixo normal ao plano (frente-trás), uma transformação de paridade; a troca lateral é interpretação do cérebro, que imagina uma rotação de 180°.',
      anim: { H: v.H, eye, d: v.d }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    const gy = h - 30, mx = w * 0.5, sc = (h - 70) / 2.2, dx = clamp(d.d * 42, 34, w * 0.4), Y = m => gy - m * sc, px = mx - dx, ix = mx + dx; ctx.fillStyle = '#334155'; ctx.fillRect(0, gy, w, 30);
    const person = (x, dir, al) => { ctx.globalAlpha = al; ctx.strokeStyle = '#f472b6'; ctx.lineWidth = 5; ctx.lineCap = 'round'; const H = d.H; ctx.beginPath(); ctx.moveTo(x - 9, gy); ctx.lineTo(x, Y(H * 0.47)); ctx.lineTo(x + 9, gy); ctx.moveTo(x, Y(H * 0.47)); ctx.lineTo(x, Y(H * 0.82)); ctx.moveTo(x, Y(H * 0.78)); ctx.lineTo(x + dir * 15, Y(H * 0.6 + 0.03 * Math.sin(t * 3))); ctx.stroke(); ctx.fillStyle = '#fbcfe8'; ctx.beginPath(); ctx.arc(x, Y(H * 0.92), H * 0.08 * sc, 0, 7); ctx.fill(); ctx.lineCap = 'butt'; ctx.globalAlpha = 1; };
    person(px, 1, 1); person(ix, -1, 0.35); const y1 = d.eye / 2, y2 = (d.eye + d.H) / 2; ctx.fillStyle = 'rgba(125,211,252,.18)'; ctx.fillRect(mx, 14, 4, gy - 14); ctx.fillStyle = '#7dd3fc'; ctx.fillRect(mx - 2, Y(y2), 8, (y2 - y1) * sc);
    [[0, y1, '#fde047'], [d.H, y2, '#4ade80']].forEach(([f, m, c]) => { ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px, Y(f)); ctx.lineTo(mx, Y(m)); ctx.lineTo(px, Y(d.eye)); ctx.stroke(); ctx.setLineDash([4, 5]); ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.moveTo(mx, Y(m)); ctx.lineTo(ix, Y(f)); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1; const p = (t * 0.5) % 1, a = p < 0.5 ? [px + (mx - px) * p * 2, f + (m - f) * p * 2] : [mx + (px - mx) * (p * 2 - 1), m + (d.eye - m) * (p * 2 - 1)]; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(a[0], Y(a[1]), 4, 0, 7); ctx.fill(); });
    label(ctx, `${fmtNum((y2 - y1) * 100, 0)} cm`, mx + 12, Y((y1 + y2) / 2), '#7dd3fc', 14, 'left', 'bold'); label(ctx, 'você', px, h - 10, '#e2e8f0', 12); label(ctx, 'imagem', ix, h - 10, '#94a3b8', 12);
  }
});

FV.register({
  id: 'arco_iris', cat: 4, level: 2, icon: '🌦️', title: 'Arco-íris: Onde Procurar?',
  subtitle: 'Por que ele sempre aparece de costas para o Sol e some perto do meio-dia?',
  keywords: 'arco-iris arco iris chuva sol gota refracao reflexao cores dispersao mangueira prisma ceu',
  tryIt: 'Suba o Sol até passar de 42°: o arco-íris desaparece debaixo do horizonte.',
  presets: [{ name: 'Fim de tarde', values: { s: 10, lam: 650, sal: 0 } }, { name: 'Pôr do sol (meio círculo)', values: { s: 0, lam: 650, sal: 0 } }, { name: 'Meio-dia', values: { s: 60, lam: 650, sal: 0 } }],
  controls: [rng('s', 'Altura do Sol acima do horizonte', 0, 80, 1, '°', 10), rng('lam', 'Cor (comprimento de onda)', 400, 700, 5, 'nm', 650), sel('sal', 'Gotas de', [['Água doce (chuva)', 0], ['Água do mar (borrifo)', 0.0065]], 0)],
  compute(v) {
    const nOf = l => 1.31848 + 0.006662 / (l / 1000 - 0.129) + v.sal, ang = n => { const i = Math.acos(Math.sqrt((n * n - 1) / 3)); return (4 * Math.asin(Math.sin(i) / n) - 2 * i) * 180 / Math.PI; }, ang2 = n => { const i = Math.acos(Math.sqrt((n * n - 1) / 8)); return 180 + (2 * i - 6 * Math.asin(Math.sin(i) / n)) * 180 / Math.PI; };
    const n = nOf(v.lam), a = ang(n), top = a - v.s, a2 = ang2(n), larg = ang(nOf(700)) - ang(nOf(400));
    return {
      alert: top <= 0 ? '🌞 Sol alto demais: o arco inteiro fica abaixo do horizonte. Só dá para vê-lo de um avião ou com uma mangueira.' : '',
      results: [res('Topo do arco no céu', top, '°', 1, top > 0 ? `≈ ${fmtNum(top / 10, 1)} punhos fechados com o braço esticado` : 'Escondido abaixo do horizonte', true), res('Raio do arco nesta cor', a, '°', 2, `n = ${n.toFixed(4).replace('.', ',')}; medido a partir da sombra da sua cabeça`), res('Arco secundário', a2, '°', 1, 'Mais fraco e com as cores invertidas')],
      scale: `Do vermelho ao violeta são <strong>${fmtNum(larg, 1)}°</strong>, cerca de ${fmtNum(larg / 0.52, 0)} Luas cheias lado a lado. E cada pessoa vê o <strong>seu próprio</strong> arco-íris, feito por gotas diferentes.`,
      simple: 'A luz do Sol entra na gota, <strong>quica no fundo dela</strong> e volta. Cada cor sai num ângulo um pouquinho diferente. Para ver, fique de costas para o Sol e olhe para a chuva!',
      tech: { formula: 'θ = 4·arcsen(sen i / n) − 2·i\ncos i = √[(n² − 1)/3]\naltura = θ − h_Sol', steps: `n(${v.lam} nm) = ${n.toFixed(4).replace('.', ',')}\ni = ${fmtNum(Math.acos(Math.sqrt((n * n - 1) / 3)) * 180 / Math.PI, 2)}°\nθ = ${fmtNum(a, 2)}°\naltura do topo = ${fmtNum(a, 1)} − ${v.s} = ${fmtNum(top, 1)}°`, consts: ['Descartes (1637), Newton (1666)', '1 punho ≈ 10°'] },
      expert: 'O arco é uma cáustica: dD/di = 0 concentra raios no desvio mínimo (Descartes). Nele a intensidade geométrica diverge; Airy (1838) corrigiu com difração, prevendo os arcos supranumerários. Entre 42° e 51° fica a faixa escura de Alexandre. A luz é ~95% polarizada tangencialmente, pois a reflexão interna ocorre perto do ângulo de Brewster: óculos polarizados podem apagar trechos do arco. Gotas < 0,05 mm geram o arco branco de nevoeiro.'.replace('< 0', '&lt; 0'),
      anim: { s: v.s, sal: v.sal, a }
    };
  },
  draw(ctx, w, h, t, d) {
    ctx.clearRect(0, 0, w, h); const hz = h * 0.8, k = hz / 56, cx = w * 0.5, cy = hz + d.s * k; const g = ctx.createLinearGradient(0, 0, 0, hz); g.addColorStop(0, '#1e293b'); g.addColorStop(1, '#475569'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, hz + 12);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, hz); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.beginPath(); ctx.arc(cx, cy, 40.6 * k, 0, 7); ctx.fill();
    for (let i = 0; i <= 30; i++) { const l = 400 + 10 * i, r = (40.6 + 1.8 * i / 30) * k; ctx.strokeStyle = wavelengthToRGB(l); ctx.globalAlpha = 0.5; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI, 2 * Math.PI); ctx.stroke(); const r2 = (53.6 - 3.2 * i / 30) * k; ctx.globalAlpha = 0.14; ctx.beginPath(); ctx.arc(cx, cy, r2, Math.PI, 2 * Math.PI); ctx.stroke(); } ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(191,219,254,.3)'; ctx.lineWidth = 1; for (let i = 0; i < 70; i++) { const p = (t * 1.3 + i * 0.7549) % 1, x = ((i * 0.5698) % 1) * w; ctx.beginPath(); ctx.moveTo(x, p * hz); ctx.lineTo(x - 2, p * hz + 9); ctx.stroke(); } ctx.restore();
    ctx.fillStyle = '#14532d'; ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(0, hz); ctx.quadraticCurveTo(w * 0.3, hz - 14, w * 0.6, hz); ctx.quadraticCurveTo(w * 0.8, hz + 8, w, hz - 4); ctx.lineTo(w, h); ctx.fill(); ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx, h - 6); ctx.lineTo(cx, hz + 6); ctx.stroke(); ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.arc(cx, hz, 6, 0, 7); ctx.fill();
    label(ctx, `Sol atrás de você, a ${fmtNum(d.s, 0)}°`, 14, h - 10, '#fde047', 12, 'left', 'bold'); if (d.a - d.s <= 0) label(ctx, 'arco abaixo do horizonte', cx, hz * 0.5, '#fca5a5', 15, 'center', 'bold');
  }
});

FV.register({
  id: 'wifi', cat: 4, level: 2, icon: '📶', title: 'Sinal do Wi-Fi (2,4 x 5 GHz)',
  subtitle: 'Por que o Wi-Fi rápido não atravessa a parede da cozinha?',
  keywords: 'wifi wi-fi roteador sinal parede internet 5ghz 2.4ghz antena onda radio dbm celular distancia',
  tryIt: 'Coloque 2 paredes e compare 2,4 GHz com 5 GHz à mesma distância.',
  presets: [{ name: 'Mesmo cômodo', values: { f: 5, d: 4, p: 0, P: 20 } }, { name: 'Do outro lado da casa', values: { f: 5, d: 15, p: 3, P: 20 } }, { name: 'Do outro lado, em 2,4 GHz', values: { f: 2.4, d: 15, p: 3, P: 20 } }],
  controls: [sel('f', 'Faixa do roteador', [['2,4 GHz (vai longe)', 2.4], ['5 GHz (rápida)', 5], ['6 GHz (Wi-Fi 6E)', 6]], 5), rng('d', 'Distância até o roteador', 0.5, 100, 0.5, 'm', 15), rng('p', 'Paredes de alvenaria no caminho', 0, 8, 1, 'paredes', 2), rng('P', 'Potência do roteador', 10, 30, 1, 'dBm', 20)],
  compute(v) {
    const per = { 2.4: 6, 5: 11, 6: 13 }[v.f], fs = 20 * Math.log10(4 * Math.PI * v.d * v.f * 1e9 / PHYS.c), rx = v.P - fs - per * v.p, W = Math.pow(10, rx / 10) / 1000, q = rx > -55 ? 'Excelente' : rx > -67 ? 'Bom: dá para vídeo' : rx > -75 ? 'Fraco: páginas lentas' : rx > -85 ? 'Muito fraco: vive caindo' : 'Sem conexão', lam = PHYS.c / (v.f * 1e9);
    return {
      results: [res('Sinal recebido', rx, 'dBm', 0, q, true), res('Perda total', fs + per * v.p, 'dB', 0, `${fmtNum(fs, 0)} dB pela distância + ${per * v.p} dB pelas paredes`), res('Comprimento de onda', lam * 100, 'cm', 1, 'Tamanho dos obstáculos que atrapalham')],
      scale: `Chegam ao aparelho cerca de <strong>${fmtNum(W * 1e12, W * 1e12 < 0.01 ? 4 : 2)} trilionésimos de watt</strong>, e mesmo assim ele entende tudo. Cada 3 dB a menos corta a potência pela metade; 10 dB a menos, por dez.`,
      simple: 'O Wi-Fi é uma <strong>luz invisível</strong> que o roteador espalha para todos os lados. Quanto mais longe, mais espalhada e fraca. A de 5 GHz carrega mais informação, mas se cansa mais nas paredes.',
      tech: { formula: 'L(dB) = 20·log₁₀(4π·d·f / c)\nP_r = P_t − L − n·L_parede', steps: `L = 20·log₁₀(4π × ${v.d} × ${v.f}×10⁹ / 3×10⁸) = ${fmtNum(fs, 1)} dB\nparedes = ${v.p} × ${per} = ${per * v.p} dB\nP_r = ${v.P} − ${fmtNum(fs, 1)} − ${per * v.p} = ${fmtNum(rx, 1)} dBm`, consts: ['Parede de tijolo: ~6, 11 e 13 dB em 2,4, 5 e 6 GHz (típico)', '0 dBm = 1 mW'] },
      expert: 'A equação de Friis em si não “perde mais” com a frequência no espaço: o termo f² vem da área efetiva da antena isotrópica, A_e = λ²/4π. O que cresce de fato é a absorção no material (tan δ) e a difração cai. Em interiores o expoente de perda sobe de 2 para 3–4 e o multipercurso cria desvanecimento de Rayleigh com nulos a cada ~λ/2: mover o roteador 3–6 cm pode mudar 20 dB. O MIMO transforma esse multipercurso em capacidade.',
      anim: { rx, p: v.p, f: v.f }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    const x0 = 50, x1 = w - 60, cy = h * 0.52, walls = Array.from({ length: d.p }, (_, i) => x0 + (x1 - x0) * (i + 1) / (d.p + 1)), lam = 52 / d.f * 2.4; for (let i = 0; i < 26; i++) { const r = (t * 60) % lam + i * lam, X = x0 + r; if (X > w + 40) continue; const pass = walls.filter(a => a < X).length, al = clamp(1.1 / (1 + r / 120), 0, 1) * Math.pow(d.f > 3 ? 0.5 : 0.7, pass); if (al < 0.02) continue; ctx.strokeStyle = `rgba(244,114,182,${al})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x0, cy, r, -0.55, 0.55); ctx.stroke(); }
    walls.forEach(x => { ctx.fillStyle = '#9a3412'; ctx.fillRect(x - 6, 20, 12, h - 40); ctx.strokeStyle = '#431407'; ctx.lineWidth = 1; for (let y = 20; y < h - 20; y += 14) ctx.strokeRect(x - 6, y, 12, 14); });
    ctx.fillStyle = '#e2e8f0'; ctx.fillRect(x0 - 24, cy + 6, 48, 14); ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x0 - 16, cy + 6); ctx.lineTo(x0 - 20, cy - 26); ctx.moveTo(x0 + 16, cy + 6); ctx.lineTo(x0 + 20, cy - 26); ctx.stroke(); ctx.fillStyle = '#0f172a'; ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(x1 - 18, cy - 38, 40, 72, 7); ctx.fill(); ctx.stroke();
    const bars = d.rx > -55 ? 4 : d.rx > -67 ? 3 : d.rx > -75 ? 2 : d.rx > -85 ? 1 : 0; for (let i = 0; i < 4; i++) { ctx.fillStyle = i < bars ? (bars > 2 ? '#4ade80' : '#fbbf24') : '#334155'; ctx.fillRect(x1 - 12 + i * 8, cy + 8 - i * 7, 6, 8 + i * 7); } if (!bars) label(ctx, '×', x1 + 2, cy - 14, '#f87171', 20, 'center', 'bold');
    label(ctx, `${fmtNum(d.rx, 0)} dBm`, x1, h - 26, bars > 2 ? '#4ade80' : bars ? '#fbbf24' : '#f87171', 14, 'center', 'bold');
  }
});

/* ======================= CÉU ======================= */
FV.register({
  id: 'duracao_dia', cat: 6, level: 1, icon: '🌅', title: 'Quanto Dura o Dia na Sua Cidade?',
  subtitle: 'Por que no Sul o verão tem dias tão longos e em Macapá quase nada muda?',
  keywords: 'dia noite nascer por do sol estacoes verao inverno solsticio equinocio latitude cidade horario eixo terra',
  tryIt: 'Compare 21 de junho em Porto Alegre e em Belém.',
  presets: [{ name: 'Porto Alegre, verão', values: { lat: -30, dia: 355 } }, { name: 'Porto Alegre, inverno', values: { lat: -30, dia: 172 } }, { name: 'São Paulo, equinócio de março', values: { lat: -23.5, dia: 80 } }, { name: 'Macapá (Equador)', values: { lat: 0, dia: 172 } }, { name: 'Estação Comandante Ferraz (Antártica)', values: { lat: -62, dia: 355 } }],
  controls: [rng('lat', 'Latitude (Sul é negativo)', -90, 90, 0.5, '°', -23.5), rng('dia', 'Dia do ano (1 = 1º de janeiro)', 1, 365, 1, '', 172)],
  compute(v) {
    const dec = -23.44 * Math.cos(2 * Math.PI * (v.dia + 10) / 365), R = Math.PI / 180, den = Math.cos(v.lat * R) * Math.cos(dec * R), c = (Math.sin(-0.833 * R) - Math.sin(v.lat * R) * Math.sin(dec * R)) / Math.max(1e-9, den), H = c >= 1 ? 0 : c <= -1 ? 24 : 2 * Math.acos(c) / R / 15, alt = 90 - Math.abs(v.lat - dec);
    const hm = x => { const m = Math.round(x * 60); return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`; }, data = new Date(2025, 0, v.dia).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' }), rel = Math.max(0, Math.sin(alt * R));
    return {
      results: [{ label: 'Duração do dia claro', value: H >= 24 ? '24 h (sol da meia-noite)' : H <= 0 ? '0 h (noite polar)' : hm(H), raw: H, unit: 'h', sub: data, primary: true }, res('Altura do Sol ao meio-dia solar', alt, '°', 1, alt > 89 ? 'A pino: sem sombra!' : `A sombra de 1 m mede ${alt > 1 ? fmtNum(1 / Math.tan(alt * R), 2) + ' m' : 'muito'}`), res('Força do Sol ao meio-dia', rel * 100, '%', 0, 'Comparado ao Sol a pino')],
      scale: `O verão <strong>não</strong> acontece por estarmos mais perto do Sol: a Terra passa mais perto dele no começo de janeiro, quando é inverno no hemisfério Norte. O que manda é a <strong>inclinação de 23,4°</strong> do eixo.`,
      simple: 'A Terra gira <strong>inclinada</strong>, como um pião torto. Em dezembro o nosso lado (Sul) fica virado para o Sol: dias longos e quentes. Em junho é a vez do Norte, e aqui escurece cedo.',
      tech: { formula: 'δ = −23,44° · cos[360°·(N + 10)/365]\ncos H = [sen(−0,833°) − sen φ·sen δ] / (cos φ·cos δ)\nduração = 2H / 15°', steps: `δ = ${fmtNum(dec, 2)}°\nφ = ${v.lat}°\ncos H = ${fmtNum(c, 4)}\nduração = ${fmtNum(H, 2)} h`, consts: ['Eixo da Terra: 23,44°', '−0,833°: refração + raio do Sol'] },
      expert: 'A fórmula da declinação supõe órbita circular (erro ≤ 1°). A equação do tempo (até ±16 min) desloca nascer e pôr em relação ao relógio, e por isso o pôr do sol mais cedo do ano não cai no solstício. No Equador o dia tem ~12h07 por causa da refração atmosférica (~34′) e do raio solar (~16′). A insolação diária no topo da atmosfera é Q = (S₀/π)(H₀ sen φ sen δ + cos φ cos δ sen H₀), máxima, curiosamente, no polo durante o solstício.',
      anim: { dec, lat: v.lat, H }
    };
  },
  draw(ctx, w, h, t, d) {
    ctx.clearRect(0, 0, w, h); STAR_BG(ctx, w, h); const cx = w * 0.56, cy = h / 2, R = Math.min(w * 0.26, h * 0.4), g = ctx.createLinearGradient(0, 0, w * 0.35, 0); g.addColorStop(0, 'rgba(253,224,71,.55)'); g.addColorStop(1, 'rgba(253,224,71,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, w * 0.35, h);
    for (let i = 0; i < 7; i++) { const y = cy + (i - 3) * R * 0.3, x = 10 + ((t * 30) % 24); ctx.strokeStyle = 'rgba(253,224,71,.6)'; ctx.setLineDash([10, 14]); ctx.lineDashOffset = -t * 40; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(10, y); ctx.lineTo(cx - Math.sqrt(Math.max(0, R * R - (y - cy) ** 2)) - 6, y); ctx.stroke(); } ctx.setLineDash([]); ctx.lineDashOffset = 0;
    ctx.fillStyle = '#1d4ed8'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(2,6,23,.72)'; ctx.beginPath(); ctx.arc(cx, cy, R, -Math.PI / 2, Math.PI / 2); ctx.fill();
    /* Sol à esquerda: o polo norte se inclina para ele quando a declinação é positiva. */
    const T = -d.dec * Math.PI / 180, nx = Math.sin(T), ny = -Math.cos(T), ex = -ny, ey = nx, pt = (la, u) => { const s = Math.sin(la), c = Math.cos(la) * u; return [cx + R * (nx * s + ex * c), cy + R * (ny * s + ey * c)]; };
    ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - nx * R * 1.2, cy - ny * R * 1.2); ctx.lineTo(cx + nx * R * 1.2, cy + ny * R * 1.2); ctx.stroke(); label(ctx, 'N', cx + nx * R * 1.32, cy + ny * R * 1.32 + 4, '#e2e8f0', 12, 'center', 'bold');
    [[0, 'rgba(255,255,255,.35)', 1.5], [d.lat * Math.PI / 180, '#f97316', 4]].forEach(([la, c, l]) => { const [a, b] = pt(la, -1), [e, f] = pt(la, 1); ctx.strokeStyle = c; ctx.lineWidth = l; ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(e, f); ctx.stroke(); }); const [px, py] = pt(d.lat * Math.PI / 180, Math.cos(t * 0.7)); ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(px, py, 6, 0, 7); ctx.fill();
    label(ctx, `dia: ${fmtNum(d.H, 1)} h`, w - 14, 26, '#fde047', 14, 'right', 'bold'); label(ctx, `noite: ${fmtNum(24 - d.H, 1)} h`, w - 14, 46, '#a5b4fc', 14, 'right', 'bold');
  }
});
function STAR_BG(ctx, w, h) { ctx.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 60; i++) ctx.fillRect(((i * 0.7549) % 1) * w, ((i * 0.5698 + 0.13 * (i % 7)) % 1) * h, 1.5, 1.5); }

FV.register({
  id: 'mares', cat: 6, level: 2, icon: '🌊', title: 'Marés: Lua x Sol',
  subtitle: 'Por que a maré sobe duas vezes por dia e fica maior na Lua cheia?',
  keywords: 'mare lua cheia nova sol praia mar sizigia quadratura pesca surf gravidade oceano sao luis',
  tryIt: 'Mude da Lua cheia (dia 14,8) para o quarto crescente (dia 7,4).',
  presets: [{ name: 'Lua nova', values: { f: 0, d: 384.4, k: 1.7 } }, { name: 'Quarto crescente', values: { f: 7.4, d: 384.4, k: 1.7 } }, { name: 'Superlua cheia em São Luís', values: { f: 14.8, d: 357, k: 8 } }],
  controls: [rng('f', 'Dias desde a Lua nova', 0, 29.5, 0.1, 'dias', 0), rng('d', 'Distância da Lua', 356, 407, 0.1, 'mil km', 384.4), sel('k', 'Lugar (amplificação da costa)', [['Oceano aberto (1×)', 1], ['Rio de Janeiro (~1,7×)', 1.7], ['Fortaleza (~3,5×)', 3.5], ['São Luís, MA (~8×)', 8], ['Baía de Fundy, Canadá (~20×)', 20]], 1.7)],
  compute(v) {
    const RT = 6.371e6, MT = 5.972e24, dl = v.d * 1e6, a = 1.5 * 7.342e22 / MT * RT ** 4 / dl ** 3, b = 1.5 * 1.989e30 / MT * RT ** 4 / 1.496e11 ** 3, ph = 2 * Math.PI * v.f / 29.53, r = Math.sqrt(a * a + b * b + 2 * a * b * Math.cos(2 * ph)), am = 2 * PHYS.G * 7.342e22 * RT / dl ** 3, nome = ['Lua nova', 'Crescente', 'Quarto crescente', 'Gibosa crescente', 'Lua cheia', 'Gibosa minguante', 'Quarto minguante', 'Minguante'][Math.round(v.f / 29.53 * 8) % 8];
    return {
      results: [res('Diferença entre maré alta e baixa', r * v.k, 'm', 2, `${nome}: ${r > (a + b) * 0.93 ? 'maré de sizígia (grande)' : r < a - b * 0.6 ? 'maré de quadratura (pequena)' : 'maré intermediária'}`, true), res('Parte da Lua', a * v.k, 'm', 2, `${fmtNum(a / b, 1)}× a do Sol`), res('Parte do Sol', b * v.k, 'm', 2, 'Muito mais massa, mas muito mais longe')],
      scale: `A Lua no alto do céu deixa uma pessoa de 70 kg mais leve em apenas <strong>${fmtNum(70 * am / PHYS.g * 1e6, 1)} miligramas</strong>. O efeito só aparece porque o oceano inteiro responde junto.`,
      simple: 'A Lua puxa mais forte o mar que está perto dela e mais fraco o que está do outro lado da Terra. O mar fica <strong>esticado como um ovo</strong>, com duas pontas. A Terra gira por dentro desse ovo, e por isso há duas marés altas por dia.',
      tech: { formula: 'a_maré ≈ 2·G·M·R / d³\nΔh = (3/2)·(M/M_T)·R⁴/d³\nΔh_total = √(L² + S² + 2·L·S·cos 2φ)', steps: `Lua: 1,5 × 0,01229 × R⁴/d³ = ${fmtNum(a, 3)} m\nSol: ${fmtNum(b, 3)} m\nφ = 360° × ${v.f}/29,53 = ${fmtNum(ph * 180 / Math.PI, 0)}°\nΔh = ${fmtNum(r, 3)} m × ${v.k} = ${fmtNum(r * v.k, 2)} m`, consts: ['R_Terra = 6371 km', 'Mês sinódico = 29,53 dias', 'Amplificação: valor típico aproximado'] },
      expert: 'A força de maré é o gradiente do campo, daí 1/d³: a Lua vence o Sol porque o que importa é a densidade média × (diâmetro angular)³. O valor é o da teoria de equilíbrio (Newton); a maré real é dinâmica (Laplace): ondas de Kelvin girando em torno de pontos anfidrômicos, com ressonância em plataformas rasas e baías, resumida aqui num único fator. Uma tábua de marés usa dezenas de harmônicos (M2, S2, N2, K1, O1…). O atrito das marés alonga o dia em ~2 ms/século e afasta a Lua 3,8 cm/ano.',
      anim: { ph, r: r / (a + b) }
    };
  },
  draw(ctx, w, h, t, d) {
    ctx.clearRect(0, 0, w, h); STAR_BG(ctx, w, h); const cx = w * 0.46, cy = h / 2, R = Math.min(w, h) * 0.16, g = ctx.createRadialGradient(-10, cy, 5, -10, cy, h * 0.4); g.addColorStop(0, '#fff7cc'); g.addColorStop(0.3, '#fbbf24'); g.addColorStop(1, 'rgba(251,191,36,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, h * 0.42, h);
    /* Sol à esquerda; Lua nova do lado do Sol. O bojo é a soma vetorial (Lua ≈ 2,2 × Sol). */
    const am = Math.PI + d.ph, orb = Math.min(w * 0.36, h * 0.4), mx = cx + Math.cos(am) * orb, my = cy - Math.sin(am) * orb, bx = 2.2 * Math.cos(2 * am) + 1, by = 2.2 * Math.sin(2 * am), ax = Math.atan2(by, bx) / 2;
    ctx.strokeStyle = 'rgba(148,163,184,.3)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, orb, 0, 7); ctx.stroke(); ctx.save(); ctx.translate(cx, cy); ctx.rotate(-ax); ctx.fillStyle = 'rgba(56,189,248,.75)'; ctx.beginPath(); ctx.ellipse(0, 0, R * (1.16 + 0.42 * d.r), R * (1.2 - 0.1 * d.r), 0, 0, 7); ctx.fill(); ctx.restore();
    ctx.fillStyle = '#166534'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill(); const s = t * 0.6; ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(cx + Math.cos(s) * R, cy - Math.sin(s) * R, 5, 0, 7); ctx.fill(); label(ctx, 'você', cx + Math.cos(s) * R * 0.6, cy - Math.sin(s) * R * 0.6 + 4, '#fef9c3', 11);
    ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(mx, my, 15, 0, 7); ctx.fill(); ctx.fillStyle = '#e2e8f0'; ctx.beginPath(); ctx.arc(mx, my, 15, Math.PI / 2, 1.5 * Math.PI); ctx.fill(); label(ctx, 'Lua', mx, my + 30, '#e2e8f0', 12); label(ctx, 'Sol', 22, cy + 5, '#422006', 13, 'center', 'bold'); label(ctx, 'fora de escala', w - 12, h - 10, '#94a3b8', 11, 'right');
  }
});

/* ======================= MODERNA ======================= */
FV.register({
  id: 'radiacao', cat: 7, level: 1, icon: '🍌', title: 'Radiação no Dia a Dia (Dose da Banana)',
  subtitle: 'Banana é radioativa? E o avião, o raio-X e a tomografia?',
  keywords: 'radiacao banana raio-x tomografia aviao dose sievert potassio radioatividade exame medico celular',
  tryIt: 'Quantas bananas equivalem a uma tomografia?',
  presets: [{ name: 'Vida normal', values: { ban: 3, voo: 4, rx: 0, tc: 0 } }, { name: 'Piloto de avião', values: { ban: 3, voo: 800, rx: 1, tc: 0 } }, { name: 'Ano com exames', values: { ban: 3, voo: 4, rx: 2, tc: 1 } }],
  controls: [rng('ban', 'Bananas por semana', 0, 50, 1, 'bananas', 3), rng('voo', 'Horas de voo por ano', 0, 1000, 1, 'h', 4), rng('rx', 'Radiografias de tórax por ano', 0, 20, 1, 'exames', 0), rng('tc', 'Tomografias de tórax por ano', 0, 5, 1, 'exames', 0)],
  compute(v) {
    const nat = 2.4, b = v.ban * 52 * 1e-4, a = v.voo * 0.004, r = v.rx * 0.02, c = v.tc * 6, extra = b + a + r + c, tot = nat + extra;
    return {
      results: [res('Dose total no ano', tot, 'mSv', 2, tot < 5 ? 'Dentro do comum' : tot < 20 ? 'Acima da média, abaixo do limite ocupacional (20 mSv/ano)' : 'Acima do limite médio de quem trabalha com radiação', true), res('Além do fundo natural', extra, 'mSv', 3, `Fundo natural: ${nat} mSv/ano (média mundial)`), res('Isso em bananas', tot / 1e-4, 'bananas', 0, '1 banana ≈ 0,1 µSv')],
      scale: `Uma tomografia ≈ 60 mil bananas ≈ 300 radiografias de tórax ≈ 2,5 anos de radiação natural. Se o médico indicou, o benefício do exame costuma ser <strong>muito maior</strong> que o risco.`,
      simple: 'Tudo à nossa volta solta um pouquinho de radiação: o chão, o céu, a banana e até <strong>você</strong>! Nosso corpo convive com isso desde sempre. Celular e micro-ondas são de outro tipo, que não tem força para quebrar átomos.',
      tech: { formula: 'D = Σ (quantidade × dose unitária)', steps: `Natural = 2,4 mSv\nBananas = ${v.ban} × 52 × 0,0001 = ${fmtNum(b, 4)} mSv\nVoos = ${v.voo} × 0,004 = ${fmtNum(a, 3)} mSv\nRaio-X = ${v.rx} × 0,02 = ${fmtNum(r, 3)} mSv\nTomografia = ${v.tc} × 6 = ${fmtNum(c, 1)} mSv\nTotal = ${fmtNum(tot, 3)} mSv`, consts: ['Valores típicos (UNSCEAR)', 'O exame real varia com aparelho e protocolo'] },
      expert: 'Uma banana tem ~0,42 g de K, com 0,0117% de K-40: atividade ≈ 13 Bq. A “dose equivalente à banana” é didática: o corpo regula o potássio (homeostase, ~140 g, ~4400 Bq), logo comer mais bananas quase não altera a dose acumulada. O modelo linear sem limiar (LNT) atribui ~5% de risco fatal por Sv; abaixo de 100 mSv não há excesso detectável com clareza na epidemiologia. O sievert pondera tipo de radiação (w_R) e tecido (w_T).',
      anim: { nat, b, a, r, c, tot }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    const it = [['Natural', d.nat, '#4ade80'], ['Bananas', d.b, '#fde047'], ['Voos', d.a, '#7dd3fc'], ['Raio-X', d.r, '#c084fc'], ['Tomografia', d.c, '#f87171']], x0 = 92, W = w - x0 - 84, mx = Math.max(...it.map(i => i[1])), rh = (h - 60) / it.length; it.forEach(([n, v, c], i) => { const y = 26 + i * rh; label(ctx, n, x0 - 10, y + rh * 0.42, '#e2e8f0', 12, 'right'); ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.roundRect(x0, y + 4, W, rh * 0.55, 6); ctx.fill(); const L = Math.max(2, W * v / mx); ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(x0, y + 4, L, rh * 0.55, 6); ctx.fill(); label(ctx, `${fmtNum(v, v < 0.1 ? 3 : 1)}`, x0 + W + 10, y + rh * 0.42, c, 12, 'left', 'bold'); const k = Math.min(8, Math.ceil(v * 2)); for (let j = 0; j < k; j++) { const p = (t * 0.5 + j / k) % 1; ctx.fillStyle = `rgba(255,255,255,${0.8 * (1 - p)})`; ctx.beginPath(); ctx.arc(x0 + L * p, y + 4 + rh * 0.275, 2.5, 0, 7); ctx.fill(); } });
    label(ctx, `total ${fmtNum(d.tot, 2)} mSv por ano`, w / 2, h - 12, '#e2e8f0', 13, 'center', 'bold');
  }
});

FV.register({
  id: 'fotons', cat: 7, level: 2, icon: '🕯️', title: 'Quantos Fótons Saem da Lâmpada?',
  subtitle: 'A luz é feita de grãos. Quantos chegam ao seu olho por segundo?',
  keywords: 'foton lampada led luz olho pupila quantos planck energia laser vela particula',
  tryIt: 'Afaste a lâmpada para 100 m. Quantos fótons ainda entram no olho?',
  presets: [{ name: 'Lâmpada LED na sala', values: { P: 9, ef: 40, lam: 555, d: 2 } }, { name: 'Caneta laser vermelha', values: { P: 0.005, ef: 100, lam: 650, d: 1 } }, { name: 'LED visto a 1 km', values: { P: 9, ef: 40, lam: 555, d: 1000 } }],
  controls: [rng('P', 'Potência elétrica', 0.001, 100, 0.001, 'W', 9), rng('ef', 'Eficiência (elétrica → luz)', 1, 100, 1, '%', 40), rng('lam', 'Cor (comprimento de onda)', 400, 700, 5, 'nm', 555), rng('d', 'Distância até o olho', 0.5, 2000, 0.5, 'm', 2)],
  compute(v) {
    const E = PHYS.h * PHYS.c / (v.lam * 1e-9), Po = v.P * v.ef / 100, N = Po / E, rp = 0.002, ne = N * rp * rp / (4 * v.d * v.d), dmax = 0.0035 / 2 * Math.sqrt(N / 1000);
    return {
      results: [res('Fótons emitidos por segundo', N, '', 2, `${bigName(N) || ''}`.trim() || 'por segundo', true), res('Fótons que entram na pupila', ne, 'por s', 2, 'Pupila de 4 mm, luz espalhada por igual'), res('Energia de cada fóton', E / PHYS.e, 'eV', 2, `${fmtNum(E, 2)} J`)],
      scale: `Se cada fóton fosse um grão de areia de 1 mm³, um segundo de luz ocuparia <strong>${fmtNum(N * 1e-9 / 1e9, 2)} km³</strong>. No escuro total e sem ar, o olho adaptado notaria essa lâmpada a cerca de ${fmtLen(dmax)}.`,
      simple: 'A luz parece contínua, como a água da torneira. Mas, assim como a água é feita de gotinhas minúsculas, a luz é feita de <strong>grãozinhos chamados fótons</strong>. São tantos que você não percebe cada um.',
      tech: { formula: 'E = h·c / λ\nN = P·η / E\nn_olho = N · (π r²)/(4π d²)', steps: `E = 6,626×10⁻³⁴ × 3×10⁸ / ${v.lam}×10⁻⁹ = ${fmtNum(E, 3)} J\nN = ${fmtNum(Po, 4)} / ${fmtNum(E, 3)} = ${fmtNum(N, 2)}\nn_olho = N × (0,002)²/(4 × ${v.d}²) = ${fmtNum(ne, 2)}`, consts: ['h = 6,626×10⁻³⁴ J·s', 'Pupila: raio 2 mm (3,5 mm no escuro)'] },
      expert: 'A luz de uma lâmpada é térmica/incoerente: a contagem flutua mais que Poisson (agrupamento de Hanbury Brown–Twiss), enquanto um laser ideal tem ΔN = √N. Bastões respondem a um único fóton (Hecht, Shlaer e Pirenne, 1942; Tinsley et al., 2016), mas a percepção confiável exige ~100 fótons na córnea em ~0,1 s, limiar usado aqui. Cuidado: um laser não se espalha por igual, então o valor na pupila não se aplica a ele, e olhar para o feixe é perigoso.',
      anim: { lam: v.lam, ne, d: v.d }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    const x0 = w * 0.18, cy = h / 2, col = wavelengthToRGB(d.lam), g = ctx.createRadialGradient(x0, cy, 4, x0, cy, h * 0.42); g.addColorStop(0, col.replace('rgb', 'rgba').replace(')', ',.7)')); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.arc(x0, cy, 20, 0, 7); ctx.fill(); ctx.fillStyle = '#64748b'; ctx.fillRect(x0 - 9, cy + 18, 18, 17);
    ctx.fillStyle = col; for (let i = 0; i < 90; i++) { const a = i * 2.399963, p = (t * 0.35 + i * 0.7549) % 1, r = 22 + p * w * 0.75; ctx.globalAlpha = 1 - p * 0.7; ctx.beginPath(); ctx.arc(x0 + Math.cos(a) * r, cy + Math.sin(a) * r, 2.6, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
    const ex = w - 58; ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.ellipse(ex, cy, 30, 20, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#92400e'; ctx.beginPath(); ctx.arc(ex - 8, cy, 13, 0, 7); ctx.fill(); ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(ex - 10, cy, 6.5, 0, 7); ctx.fill(); for (let i = 0; i < 4; i++) { const p = (t * 0.6 + i / 4) % 1; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x0 + 22 + (ex - x0 - 40) * p, cy + Math.sin(p * 40) * 3, 3.6, 0, 7); ctx.fill(); }
    label(ctx, `${fmtNum(d.ne, 1)} por segundo`, w - 14, cy + 44, col, 13, 'right', 'bold'); label(ctx, `${fmtNum(d.d, 1)} m`, (x0 + ex) / 2, cy + 58, '#94a3b8', 12);
  }
});
