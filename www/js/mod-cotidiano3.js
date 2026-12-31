/* Física Don Viva — módulos do cotidiano III: chuva, rua, casa, truques e céu. */
'use strict';

/* ======================= DIA A DIA ======================= */
FV.register({
  id: 'correr_chuva', cat: 1, level: 1, icon: '🌧️', title: 'Correr ou Andar na Chuva?',
  subtitle: 'Sem guarda-chuva: quem corre se molha menos ou mais? A conta responde.',
  keywords: 'chuva correr andar molhar guarda-chuva temporal vento velocidade agua roupa',
  tryIt: 'Aumente a velocidade e compare a água na cabeça com a água no peito.',
  presets: [{ name: 'Andando até o ponto', values: { v: 5, d: 100, R: 30, w: 0 } }, { name: 'Correndo até o ponto', values: { v: 18, d: 100, R: 30, w: 0 } }, { name: 'Temporal com vento nas costas', values: { v: 12, d: 200, R: 90, w: 12 } }],
  controls: [rng('v', 'Sua velocidade', 2, 36, 0.5, 'km/h', 5), rng('d', 'Distância até o abrigo', 10, 1000, 10, 'm', 100), rng('R', 'Força da chuva', 1, 120, 1, 'mm/h', 30), rng('w', 'Vento (positivo = nas costas)', -30, 30, 1, 'km/h', 0)],
  compute(v) {
    const At = 0.15, Af = 0.7, vt = 6.5, J = v.R / 3.6e6, conc = J / vt, vel = v.v / 3.6, w = v.w / 3.6, t = v.d / vel;
    const topo = At * J * t * 1e6, frente = Af * conc * Math.abs(vel - w) * t * 1e6, tot = topo + frente, corre = 25 / 3.6, tc = v.d / corre, totC = (At * J + Af * conc * Math.abs(corre - w)) * tc * 1e6;
    return {
      results: [res('Água que cai em você', tot, 'mL', 0, `${fmtNum(tot / 200, 1)} copo(s) de 200 mL`, true), res('Na cabeça e nos ombros', topo, 'mL', 0, 'Quanto menos tempo na chuva, menos água'), res(vel >= w ? 'No peito' : 'Nas costas', frente, 'mL', 0, 'As gotas que você “varre” no caminho'), res('Tempo na chuva', t, 's', 0, `Correndo a 25 km/h seriam ${fmtNum(tc, 0)} s`)],
      scale: tot > totC * 1.03 ? `Correndo a 25 km/h você levaria ${fmtNum(totC, 0)} mL, ou seja, <strong>${fmtNum((1 - totC / tot) * 100, 0)}% menos água</strong>. Vale a pena correr, com cuidado para não escorregar.` : 'Nesse ritmo você já está perto do mínimo possível. Correr mais quase não muda nada, porque a água do peito não depende da pressa.',
      simple: 'Na cabeça, a chuva cai o tempo todo: quem chega antes <strong>se molha menos</strong>. No peito, você bate sempre na mesma quantidade de gotas, porque o caminho é o mesmo. Somando tudo, <strong>correr ganha</strong>.',
      tech: { formula: 'V_topo = A_t · J · (d/v)\nV_frente = A_f · (J/v_gota) · |v − v_vento| · (d/v)', steps: `J = ${v.R} mm/h = ${fmtNum(J, 2)} m/s\nt = ${v.d} / ${fmtNum(vel, 2)} = ${fmtNum(t, 1)} s\nV_topo = 0,15 × J × ${fmtNum(t, 1)} = ${fmtNum(topo, 0)} mL\nV_frente = 0,7 × (J/6,5) × ${fmtNum(Math.abs(vel - w), 2)} × ${fmtNum(t, 1)} = ${fmtNum(frente, 0)} mL`, consts: ['Pessoa: 0,15 m² de topo e 0,7 m² de frente', 'Gota média: 6,5 m/s'] },
      expert: 'O fluxo de chuva é um vetor J = n·V·u; a água captada é a integral de |J·dA| no referencial da pessoa. Sem vento, V(v) = d·(A_t·J/v + A_f·J/v_t) é monotonicamente decrescente: o ótimo é v → ∞. Com vento de cauda w, o termo frontal zera em v = w, e aí existe um mínimo se A_f·w/v_t > A_t, isto é, w ≳ 1,4 m/s neste modelo. A roupa saturada escorre, então a água retida é menor que a captada.',
      anim: { v: vel, w, R: v.R }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    const gy = h - 34, px = w * 0.42, n = Math.round(clamp(d.R * 1.5, 14, 130)), rel = (d.w - d.v) / 6.5, sl = clamp(rel, -3, 3) * 14;
    ctx.fillStyle = '#64748b'; for (let i = 0; i < 4; i++) { const x = ((i * w / 3 - t * d.v * 6) % (w + 160) + w + 160) % (w + 160) - 80; ctx.beginPath(); ctx.ellipse(x, 24, 58, 16, 0, 0, 7); ctx.fill(); }
    ctx.strokeStyle = 'rgba(125,211,252,.75)'; ctx.lineWidth = 2; for (let i = 0; i < n; i++) { const p = (t * 1.3 + i * 0.5698) % 1, u = (i * 0.7549) % 1, y = 34 + p * (gy - 34), x = (((u * w + sl * p * 9) % w) + w) % w; ctx.beginPath(); ctx.moveTo(x - sl * 0.5, y - 10); ctx.lineTo(x, y); ctx.stroke(); }
    ctx.fillStyle = '#334155'; ctx.fillRect(0, gy, w, 34); ctx.fillStyle = '#94a3b8'; for (let i = 0; i < 8; i++) { const x = ((i * w / 7 - t * d.v * 34) % (w + 60) + w + 60) % (w + 60) - 30; ctx.fillRect(x, gy + 15, 26, 3); }
    const ph = t * clamp(d.v * 2.2, 2, 14), H = Math.min(120, h * 0.42), hip = gy - H * 0.47, sh = gy - H * 0.8, lean = clamp(d.v * 1.6, 1, 14); ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    [0, Math.PI].forEach(k => { const a = Math.sin(ph + k) * clamp(d.v / 5, 0.25, 0.9); ctx.beginPath(); ctx.moveTo(px, hip); ctx.lineTo(px + Math.sin(a) * H * 0.47, gy - Math.max(0, Math.cos(ph + k)) * 9); ctx.stroke(); ctx.beginPath(); ctx.moveTo(px + lean, sh); ctx.lineTo(px + lean - Math.sin(a) * H * 0.33, sh + H * 0.26); ctx.stroke(); });
    ctx.beginPath(); ctx.moveTo(px, hip); ctx.lineTo(px + lean, sh); ctx.stroke(); ctx.lineCap = 'butt'; ctx.fillStyle = '#fde68a'; ctx.beginPath(); ctx.arc(px + lean * 1.3, sh - H * 0.12, H * 0.1, 0, 7); ctx.fill();
    for (let i = 0; i < 6; i++) { const p = (t * 2.4 + i / 6) % 1; ctx.fillStyle = `rgba(125,211,252,${1 - p})`; ctx.beginPath(); ctx.arc(px + lean * 1.3 + (i - 2.5) * 9 * p * 1.6, sh - H * 0.22 - 12 * p + 26 * p * p, 2.2, 0, 7); ctx.fill(); }
    if (Math.abs(d.w) > 0.3) { const s = Math.sign(d.w), x0 = w - 70 - s * 34; arrow(ctx, x0, 62, x0 + s * 68, 62, '#cbd5e1', 3); label(ctx, 'vento', w - 70, 82, '#cbd5e1', 12); }
    label(ctx, `${fmtNum(d.v * 3.6, 0)} km/h`, 16, gy + 22, '#fde68a', 14, 'left', 'bold');
  }
});

const SOLOS = [['neve fofa', 5], ['lama', 30], ['gramado úmido', 100], ['terra firme', 300], ['madeira macia', 4000]];
FV.register({
  id: 'salto_alto', cat: 1, level: 1, icon: '👠', title: 'Salto Alto x Elefante (Pressão)',
  subtitle: 'Quem aperta mais o chão: uma pessoa de salto agulha ou um elefante?',
  keywords: 'pressao salto alto elefante area forca prego faca esqui neve grama afundar pneu trator',
  tryIt: 'Compare o cenário do salto agulha com o do elefante. A surpresa é grande!',
  presets: [{ name: 'Salto agulha (um calcanhar)', values: { m: 60, A: 1 } }, { name: 'Tênis (um pé)', values: { m: 60, A: 150 } }, { name: 'Elefante (4 patas)', values: { m: 4000, A: 4000 } }, { name: 'Esquis na neve', values: { m: 75, A: 3000 } }, { name: 'Deitado em 200 pregos', values: { m: 70, A: 4 } }],
  controls: [rng('m', 'Massa apoiada', 1, 6000, 1, 'kg', 60), rng('A', 'Área de contato total', 0.5, 5000, 0.5, 'cm²', 1)],
  compute(v) {
    const F = v.m * PHYS.g, A = v.A * 1e-4, P = F / A, k = P / 1000, el = 4000 * PHYS.g / 0.4, sink = SOLOS.filter(s => k > s[1]).map(s => s[0]);
    return {
      results: [res('Pressão no chão', k, 'kPa', 1, `${fmtNum(P / PHYS.atm, 2)} atmosferas`, true), res('Por centímetro quadrado', v.m / v.A, 'kgf', 2, 'Quilos apoiados em cada cm²'), res('Comparado ao elefante', P / el, 'vezes', 2, 'Elefante de 4 t em 4 patas: ≈ 98 kPa')],
      scale: sink.length ? `Com essa pressão você afunda em: <strong>${sink.join(', ')}</strong> (valores aproximados).` : 'Pressão tão baixa que não afunda nem em <strong>neve fofa</strong>.',
      simple: 'O que marca o chão não é só o peso: é o peso <strong>dividido pela área</strong>. No salto fininho, todo o peso fica espremido numa pontinha. O elefante pesa muito, mas tem patas enormes.',
      tech: { formula: 'P = F / A = m · g / A', steps: `F = ${v.m} × 9,81 = ${fmtNum(F, 0)} N\nA = ${v.A} cm² = ${fmtNum(A, 5)} m²\nP = ${fmtNum(F, 0)} / ${fmtNum(A, 5)} = ${fmtNum(k, 1)} kPa`, consts: ['1 atm = 101,3 kPa', 'g = 9,81 m/s²'] },
      expert: 'P é a tensão normal média; a distribuição real (contato de Hertz, bordas rígidas) concentra tensões e pode superar a média em várias vezes. A capacidade de carga do solo segue Terzaghi: q_u = c·N_c + q·N_q + ½γB·N_γ, de modo que o limite depende também da largura B da sapata, e não só de P. É por isso que tratores usam pneus largos e casas têm sapatas: baixar P além de aumentar q_u.',
      anim: { m: v.m, A: v.A, k }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    const gy = h * 0.6, cx = w * 0.38, half = clamp(Math.sqrt(d.A) * 1.5, 3, w * 0.25), sink = clamp(Math.log10(Math.max(1, d.k)) * 13, 0, h * 0.26), s = 1 + 0.02 * Math.sin(t * 2), bw = clamp(26 + Math.cbrt(d.m) * 5, 30, w * 0.24), bh = Math.min(bw * 0.8, h * 0.28);
    ctx.fillStyle = '#78552b'; ctx.fillRect(0, gy, w, h - gy); ctx.fillStyle = '#4d7c0f'; ctx.fillRect(0, gy, w, 8);
    for (let i = 0; i < 7; i++) { const r = half + 12 + i * 15, a = clamp(Math.log10(Math.max(1.01, d.k)) / 4, 0.08, 1) * (1 - i / 7) * (0.6 + 0.4 * Math.sin(t * 4 - i)); ctx.strokeStyle = `rgba(248,113,113,${a})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, gy + sink, r, 0.15, Math.PI - 0.15); ctx.stroke(); }
    ctx.fillStyle = '#1c1917'; ctx.fillRect(cx - half - 1, gy, half * 2 + 2, sink); ctx.fillStyle = '#e11d48'; ctx.beginPath(); ctx.moveTo(cx - bw * 0.42, gy - 34); ctx.lineTo(cx + bw * 0.42, gy - 34); ctx.lineTo(cx + half, gy + sink); ctx.lineTo(cx - half, gy + sink); ctx.fill();
    ctx.fillStyle = '#64748b'; ctx.beginPath(); ctx.roundRect(cx - bw / 2 * s, gy - 34 - bh, bw * s, bh, 12); ctx.fill(); label(ctx, `${fmtNum(d.m, 0)} kg`, cx, gy - 34 - bh / 2 + 5, '#fff', 14, 'center', 'bold');
    const bx = w * 0.7, top = 40, H = h - 80, y = k => top + H * (1 - clamp(Math.log10(Math.max(1, k)) / 5, 0, 1)); ctx.fillStyle = 'rgba(15,23,42,.8)'; ctx.fillRect(bx - 12, top - 14, w - bx + 12, H + 28); ctx.fillStyle = '#1e293b'; ctx.fillRect(bx, top, 12, H); ctx.fillStyle = '#f87171'; ctx.fillRect(bx, y(d.k), 12, top + H - y(d.k)); SOLOS.forEach(([n, k]) => { const on = d.k > k; ctx.fillStyle = on ? '#f87171' : '#64748b'; ctx.fillRect(bx - 4, y(k), 20, 2); label(ctx, n, bx + 22, y(k) + 4, on ? '#fecaca' : '#94a3b8', 11, 'left'); });
    label(ctx, `${fmtNum(d.k, 0)} kPa`, bx, 22, '#fca5a5', 15, 'left', 'bold');
  }
});

FV.register({
  id: 'aquaplanagem', cat: 1, level: 2, icon: '💦', title: 'Aquaplanagem: Quando o Carro Flutua',
  subtitle: 'Em que velocidade o pneu perde o contato com o asfalto molhado?',
  keywords: 'aquaplanagem hidroplanagem chuva pneu careca sulco estrada molhada poca seguranca calibragem',
  tryIt: 'Baixe os sulcos de 8 mm para 1,6 mm (o limite da lei) e veja quanta água sobra.',
  presets: [{ name: 'Pneu novo na chuva', values: { v: 80, p: 32, s: 8, a: 2, L: 185 } }, { name: 'Pneu careca na chuva', values: { v: 100, p: 32, s: 1.6, a: 3, L: 185 } }, { name: 'Pneu murcho', values: { v: 80, p: 18, s: 5, a: 3, L: 185 } }],
  controls: [rng('v', 'Velocidade', 20, 160, 1, 'km/h', 80), rng('p', 'Calibragem do pneu', 14, 45, 1, 'psi', 32), rng('s', 'Profundidade dos sulcos', 0, 8, 0.1, 'mm', 5), rng('a', 'Altura da água na pista', 0.5, 12, 0.5, 'mm', 3), rng('L', 'Largura do pneu', 145, 295, 5, 'mm', 185)],
  compute(v) {
    const vc = 6.35 * Math.sqrt(v.p * 6.894757), ms = v.v / 3.6, q = ms * v.L * v.a / 1000, cap = ms * v.L * v.s * 0.3 / 1000, sobra = Math.max(0, 1 - cap / q) * 100, risco = v.v >= vc && sobra > 5, quase = !risco && v.v > vc * 0.8 && sobra > 5;
    return {
      alert: risco ? '⚠️ O pneu sobe na água: sem freio e sem direção! Tire o pé do acelerador, segure o volante reto e não freie bruscamente.' : quase ? '⚠️ Perto do limite. Diminua a velocidade.' : v.s < 1.6 ? '⚠️ Sulco abaixo de 1,6 mm: pneu fora da lei e perigoso.' : '',
      results: [res('Velocidade crítica', vc, 'km/h', 0, 'Acima dela o pneu pode flutuar numa poça', true), res('Água a expulsar', q, 'L/s', 1, 'Por segundo, em cada pneu da frente'), res('Água que os sulcos não vencem', sobra, '%', 0, sobra > 5 ? 'O resto forma uma cunha sob o pneu' : 'Os sulcos dão conta')],
      scale: `A ${v.v} km/h, cada pneu precisa empurrar para fora <strong>${fmtNum(q, 1)} litros de água por segundo</strong>${q > 8 ? ': um balde a cada segundo' : ''}. Pneu bem calibrado e com sulco fundo salva vidas.`,
      simple: 'Os risquinhos do pneu são <strong>caminhos para a água fugir</strong>. Se o carro vai rápido demais, ou o pneu está careca, a água não tem tempo de sair e o carro desliza em cima dela, como um esqui.',
      tech: { formula: 'v_crítica ≈ 6,35 · √p      (km/h, p em kPa)\nQ = v · L · h_água\nQ_sulcos = v · L · (0,3 · s)', steps: `p = ${v.p} psi = ${fmtNum(v.p * 6.894757, 0)} kPa\nv_c = 6,35 × √${fmtNum(v.p * 6.894757, 0)} = ${fmtNum(vc, 0)} km/h\nQ = ${fmtNum(ms, 1)} × ${v.L / 1000} × ${v.a} = ${fmtNum(q, 1)} L/s\nSulcos: ${fmtNum(cap, 1)} L/s`, consts: ['Fórmula de Horne (NASA, 1963)', '30% da banda é sulco'] },
      expert: 'A pressão dinâmica da água, ½ρv²·C_L, iguala a pressão de contato (≈ pressão do pneu) na velocidade crítica: v = √(2p/(ρC_L)), com C_L ≈ 0,64, o que reproduz Horne. A fórmula vale para água mais funda que o sulco e pegada comprida; pneus de carro modernos, com pegada curta e larga, começam a perder contato um pouco antes. A capacidade dos sulcos aqui é uma estimativa geométrica (fração vazia de 30%).',
      anim: { v: v.v, vc, sobra, a: v.a, lift: risco ? 1 : 0 }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    const gy = h - 40, R = Math.min(h * 0.32, w * 0.22), cx = w * 0.46, wt = clamp(d.a * 3, 3, 32), lift = d.lift ? wt * 0.85 + Math.sin(t * 9) * 2 : wt * 0.55 * clamp((d.v / d.vc) ** 2, 0, 1) * d.sobra / 100, cy = gy - R - lift, a = -t * clamp(d.v / 9, 2, 16) * (d.lift ? 0.25 : 1);
    ctx.fillStyle = '#334155'; ctx.fillRect(0, gy, w, 40); ctx.fillStyle = '#e2e8f0'; for (let i = 0; i < 7; i++) { const x = ((i * w / 6 + t * d.v * 3) % (w + 60)) - 40; ctx.fillRect(x, gy + 18, 30, 4); }
    ctx.fillStyle = 'rgba(56,189,248,.55)'; ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(0, gy - wt); for (let x = 0; x <= cx - R * 0.2; x += 8) ctx.lineTo(x, gy - wt - Math.exp(-((cx - R * 0.55 - x) ** 2) / 700) * 18 * clamp(d.v / 80, 0, 2) + Math.sin(x * 0.08 + t * 6) * 1.4); ctx.lineTo(cx, gy - lift); ctx.lineTo(cx + R * 0.4, gy - lift * 0.6); ctx.lineTo(w, gy - wt * 0.4); ctx.lineTo(w, gy); ctx.fill();
    const n = Math.round(clamp(d.v / 5, 4, 28)); for (let i = 0; i < n; i++) { const p = (t * 1.6 + i / n) % 1, an = 2.5 + (i % 5) * 0.12; ctx.fillStyle = `rgba(186,230,253,${0.9 * (1 - p)})`; ctx.beginPath(); ctx.arc(cx - R * 0.6 + Math.cos(an) * p * R * 1.7, gy - wt - Math.sin(an) * p * R * 1.8 + p * p * R * 0.9, 3.2 - 2 * p, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#111827'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill(); ctx.strokeStyle = '#475569'; ctx.lineWidth = 3; for (let i = 0; i < 24; i++) { const k = a + i * Math.PI / 12; ctx.beginPath(); ctx.moveTo(cx + Math.cos(k) * R * 0.9, cy + Math.sin(k) * R * 0.9); ctx.lineTo(cx + Math.cos(k + 0.06) * R, cy + Math.sin(k + 0.06) * R); ctx.stroke(); }
    ctx.fillStyle = '#94a3b8'; ctx.beginPath(); ctx.arc(cx, cy, R * 0.55, 0, 7); ctx.fill(); ctx.strokeStyle = '#334155'; ctx.lineWidth = 6; for (let i = 0; i < 5; i++) { const k = a + i * Math.PI * 0.4; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(k) * R * 0.5, cy + Math.sin(k) * R * 0.5); ctx.stroke(); }
    label(ctx, d.lift ? 'AQUAPLANANDO!' : d.v > d.vc * 0.8 && d.sobra > 5 ? 'atenção: perto do limite' : 'pneu em contato com o chão', w / 2, 26, d.lift ? '#f87171' : d.v > d.vc * 0.8 && d.sobra > 5 ? '#fbbf24' : '#4ade80', 15, 'center', 'bold');
    label(ctx, `limite ≈ ${fmtNum(d.vc, 0)} km/h`, w - 12, 48, '#cbd5e1', 12, 'right');
  }
});

FV.register({
  id: 'ar_condicionado', cat: 1, level: 1, icon: '❄️', title: 'Ar-condicionado: BTUs e Conta de Luz',
  subtitle: 'De quantos BTUs o seu quarto precisa e quanto isso custa por mês?',
  keywords: 'ar condicionado btu split inverter quarto sala calor verao conta de luz economia temperatura 23 graus',
  tryIt: 'Suba o termostato de 18 para 23 °C e veja a conta cair.',
  presets: [{ name: 'Quarto de casal', values: { A: 12, n: 2, sol: 1, Te: 32, Ti: 23, hd: 8, eer: 5, tar: 0.95 } }, { name: 'Sala com sol da tarde', values: { A: 25, n: 5, sol: 1.333, Te: 35, Ti: 23, hd: 5, eer: 5, tar: 0.95 } }, { name: 'No gelo a noite toda', values: { A: 12, n: 2, sol: 1, Te: 32, Ti: 17, hd: 8, eer: 3.2, tar: 0.95 } }],
  controls: [rng('A', 'Área do cômodo', 5, 60, 1, 'm²', 12), rng('n', 'Pessoas', 1, 12, 1, '', 2), sel('sol', 'Sol no cômodo', [['Sombra ou sol da manhã', 1], ['Sol da tarde', 1.333]], 1), rng('Te', 'Temperatura lá fora', 24, 42, 1, '°C', 32), rng('Ti', 'Termostato', 16, 28, 1, '°C', 23), rng('hd', 'Uso por dia', 1, 24, 0.5, 'h', 8), sel('eer', 'Aparelho', [['Convencional (rende 3,2)', 3.2], ['Inverter (rende 5)', 5]], 5), rng('tar', 'Tarifa de energia', 0.3, 1.6, 0.01, 'R$/kWh', 0.95)],
  compute(v) {
    const btu = v.A * 600 * v.sol + Math.max(0, v.n - 1) * 600, W = btu * 0.29307, uso = clamp(0.15 + 0.055 * (v.Te - v.Ti), 0.1, 1), Pe = W * uso / v.eer, kwh = Pe * v.hd * 30 / 1000, custo = kwh * v.tar, com = [9000, 12000, 18000, 22000, 24000, 30000, 36000, 48000, 60000].find(b => b >= btu * 0.95) || 60000, cop = v.Te > v.Ti ? (v.Ti + 273.15) / (v.Te - v.Ti) : Infinity;
    const uso2 = clamp(0.15 + 0.055 * (v.Te - Math.min(28, v.Ti + 1)), 0.1, 1), eco = custo * (1 - uso2 / uso);
    return {
      alert: v.Ti < 20 ? 'Abaixo de 20 °C a conta dispara e o ar fica seco. Entre 23 e 25 °C costuma ser confortável.' : '',
      results: [res('Capacidade necessária', btu, 'BTU/h', 0, `Aparelho comercial: ${com.toLocaleString('pt-BR')} BTU/h`, true), { label: 'Custo por mês', value: fmtBRL(custo), raw: custo, unit: 'R$', sub: `${fmtNum(kwh, 0)} kWh, usando ${fmtNum(v.hd, 1)} h por dia` }, res('Potência elétrica média', Pe, 'W', 0, `Retira ${fmtNum(W * uso, 0)} W de calor do quarto`)],
      scale: eco > 0.5 ? `Subir o termostato <strong>só 1 °C</strong> economiza cerca de ${fmtBRL(eco)} por mês. Limpar o filtro e fechar as frestas ajuda ainda mais.` : 'O aparelho já está trabalhando no mínimo.',
      simple: 'O ar-condicionado não “fabrica frio”. Ele <strong>pega o calor de dentro e joga para fora</strong>, como quem tira água de um barco. Quanto maior a diferença entre fora e dentro, mais calor entra e mais ele trabalha.',
      tech: { formula: 'BTU/h = 600·A·f_sol + 600·(n − 1)\nP = (BTU/h · 0,293 · uso) / rendimento\nCusto = P · h · 30 · tarifa', steps: `BTU/h = 600 × ${v.A} × ${fmtNum(v.sol, 2)} + 600 × ${Math.max(0, v.n - 1)} = ${fmtNum(btu, 0)}\nFração de uso ≈ ${fmtNum(uso * 100, 0)}%\nP = ${fmtNum(W, 0)} × ${fmtNum(uso, 2)} / ${v.eer} = ${fmtNum(Pe, 0)} W\nE = ${fmtNum(kwh, 1)} kWh/mês`, consts: ['1 BTU/h = 0,293 W', 'Regra prática: 600 BTU/h por m²', 'Uso do compressor: estimativa'] },
      expert: `A regra de 600–800 BTU/h·m² resume a carga térmica: condução pelas paredes (U·A·ΔT), insolação nas janelas, infiltração, pessoas (~120 W cada) e aparelhos. O teto teórico de Carnot aqui seria COP = T_i/(T_e − T_i) ${isFinite(cop) ? `= ${fmtNum(cop, 0)}` : '→ ∞'}; máquinas reais ficam em 3 a 6 por causa das diferenças de temperatura nos trocadores e das perdas do compressor. A fração de uso linear em ΔT é uma aproximação; para dimensionar de verdade, use a NBR 16401 com um profissional.`,
      anim: { Te: v.Te, Ti: v.Ti, uso, n: v.n }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    const x0 = 22, x1 = w * 0.72, y0 = 36, gy = h - 32, T = clamp((d.Ti - 16) / 12, 0, 1);
    ctx.fillStyle = 'rgba(248,113,113,.16)'; ctx.fillRect(x1, 0, w - x1, h); ctx.fillStyle = `rgba(${Math.round(60 + 150 * T)},${Math.round(150 - 10 * T)},${Math.round(250 - 130 * T)},.2)`; ctx.fillRect(x0, y0, x1 - x0, gy - y0); ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 6; ctx.strokeRect(x0, y0, x1 - x0, gy - y0);
    const ax = x1 - 116, ay = y0 + 16; ctx.fillStyle = '#e2e8f0'; ctx.beginPath(); ctx.roundRect(ax, ay, 104, 32, 7); ctx.fill(); ctx.fillStyle = '#64748b'; ctx.fillRect(ax + 8, ay + 23, 88, 4); label(ctx, `${fmtNum(d.Ti, 0)}°`, ax + 84, ay + 17, '#0369a1', 13, 'center', 'bold');
    for (let i = 0; i < 6; i++) { ctx.strokeStyle = `rgba(125,211,252,${0.25 + 0.5 * d.uso})`; ctx.lineWidth = 3; ctx.beginPath(); for (let k = 0; k < 20; k++) { const p = k / 20, x = ax + 88 - i * 14 - p * p * 90, y = ay + 38 + p * (gy - ay - 60) + Math.sin(k * 0.6 - t * 6 + i) * 3; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
    const np = Math.min(5, d.n), sp = (x1 - x0 - 130) / 5; for (let i = 0; i < np; i++) { const x = x0 + 26 + i * Math.max(20, sp); ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(x, gy - 62, 9, 0, 7); ctx.fill(); ctx.beginPath(); ctx.roundRect(x - 9, gy - 50, 18, 46, 7); ctx.fill(); }
    const fx = x1 + 14, fw = Math.max(30, Math.min(74, w - x1 - 24)), fy = h * 0.5; ctx.fillStyle = '#cbd5e1'; ctx.beginPath(); ctx.roundRect(fx, fy, fw, fw * 0.8, 6); ctx.fill(); const cx = fx + fw / 2, cy = fy + fw * 0.4; ctx.strokeStyle = '#475569'; ctx.lineWidth = 5; for (let i = 0; i < 4; i++) { const a = t * (3 + 12 * d.uso) + i * Math.PI / 2; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * fw * 0.3, cy + Math.sin(a) * fw * 0.3); ctx.stroke(); }
    for (let i = 0; i < 8; i++) { const p = (t * (0.3 + d.uso) + i / 8) % 1; ctx.fillStyle = `rgba(248,113,113,${0.8 * (1 - p)})`; ctx.beginPath(); ctx.arc(cx + Math.sin(i * 2.4 + t) * 16, fy - p * h * 0.36, 4 + 5 * p, 0, 7); ctx.fill(); }
    label(ctx, `fora ${fmtNum(d.Te, 0)} °C`, w - 8, 24, '#fca5a5', 13, 'right', 'bold'); label(ctx, `compressor: ${fmtNum(d.uso * 100, 0)}% do tempo`, x0 + 4, 24, '#bae6fd', 12, 'left');
  }
});

/* ======================= MECÂNICA ======================= */
FV.register({
  id: 'gangorra', cat: 2, level: 1, icon: '🎠', title: 'Gangorra Equilibrada',
  subtitle: 'Onde o adulto deve sentar para brincar com a criança sem ninguém ficar preso no alto?',
  keywords: 'gangorra equilibrio torque alavanca parquinho crianca adulto centro de massa balanca',
  tryIt: 'Deixe 25 kg de um lado e 75 kg do outro e procure o equilíbrio.',
  presets: [{ name: 'Pai e filho', values: { m1: 25, d1: 1.8, m2: 75, d2: 0.6 } }, { name: 'Dois amigos', values: { m1: 40, d1: 1.5, m2: 45, d2: 1.5 } }, { name: 'Adulto na ponta', values: { m1: 25, d1: 1.8, m2: 75, d2: 1.8 } }],
  controls: [rng('m1', 'Massa à esquerda', 5, 120, 1, 'kg', 25), rng('d1', 'Distância ao centro (esquerda)', 0.1, 2, 0.05, 'm', 1.8), rng('m2', 'Massa à direita', 5, 120, 1, 'kg', 75), rng('d2', 'Distância ao centro (direita)', 0.1, 2, 0.05, 'm', 1.2)],
  compute(v) {
    const T1 = v.m1 * PHYS.g * v.d1, T2 = v.m2 * PHYS.g * v.d2, d = v.m1 * v.d1 / v.m2, dif = T2 - T1, eq = Math.abs(dif) < 0.02 * Math.max(T1, T2);
    return {
      results: [res('Onde a pessoa da direita deve sentar', d, 'm', 2, d > 2 ? 'Não cabe numa gangorra de 4 m: aproxime o da esquerda' : 'Distância ao centro para equilibrar', true), res('Giro da esquerda', T1, 'N·m', 0, `${v.m1} kg a ${fmtNum(v.d1, 2)} m`), res('Giro da direita', T2, 'N·m', 0, `${v.m2} kg a ${fmtNum(v.d2, 2)} m`), { label: 'Resultado', value: eq ? 'Equilibrada!' : dif > 0 ? 'Desce à direita' : 'Desce à esquerda', sub: eq ? 'Os dois giros se anulam' : `Sobram ${fmtNum(Math.abs(dif), 0)} N·m` }],
      scale: `Quem pesa <strong>${fmtNum(Math.max(v.m1, v.m2) / Math.min(v.m1, v.m2), 1)} vezes mais</strong> deve sentar ${fmtNum(Math.max(v.m1, v.m2) / Math.min(v.m1, v.m2), 1)} vezes mais perto do centro. A balança de feira antiga funciona exatamente assim.`,
      simple: 'Na gangorra contam duas coisas: <strong>o peso e a distância até o meio</strong>. Uma criança bem na ponta empata com um adulto sentado pertinho do centro.',
      tech: { formula: 'm₁ · d₁ = m₂ · d₂\nτ = m · g · d', steps: `τ₁ = ${v.m1} × 9,81 × ${v.d1} = ${fmtNum(T1, 1)} N·m\nτ₂ = ${v.m2} × 9,81 × ${v.d2} = ${fmtNum(T2, 1)} N·m\nd₂ = ${v.m1} × ${v.d1} / ${v.m2} = ${fmtNum(d, 2)} m`, consts: ['Prancha apoiada no centro', 'g = 9,81 m/s²'] },
      expert: 'O equilíbrio exige Στ = 0 em relação ao apoio; o peso da prancha não contribui porque seu centro de massa está no eixo. Se as pessoas ficam acima do eixo, o equilíbrio é instável (dτ/dθ > 0): o centro de massa sobe ao nivelar. Abaixo do eixo, como numa balança de pratos, é estável. Perto da ponta, o torque cresce, mas o momento de inércia m·d² cresce mais, e por isso a oscilação fica mais lenta.',
      anim: { m1: v.m1, m2: v.m2, d1: v.d1, d2: v.d2, k: eq ? 0 : clamp(dif / Math.max(T1, T2) * 1.6, -1, 1) }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    const gy = h - 34, cx = w / 2, H = h * 0.22, L = w * 0.42, mx = Math.min(0.42, Math.asin(clamp(H / L, 0, 1)) * 0.95), a = d.k === 0 ? Math.sin(t * 1.4) * 0.05 : d.k * mx * (1 - 0.06 * Math.abs(Math.sin(t * 2.4)));
    ctx.fillStyle = '#4d7c0f'; ctx.fillRect(0, gy, w, 34); ctx.fillStyle = '#94a3b8'; ctx.beginPath(); ctx.moveTo(cx, gy - H); ctx.lineTo(cx - 24, gy); ctx.lineTo(cx + 24, gy); ctx.fill();
    ctx.save(); ctx.translate(cx, gy - H); ctx.rotate(a); ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.roundRect(-L, -7, L * 2, 14, 7); ctx.fill(); ctx.fillStyle = 'rgba(15,23,42,.4)'; for (let i = -4; i <= 4; i++) ctx.fillRect(i * L / 4 - 1, -7, 2, 14);
    [[-1, d.m1, d.d1, '#38bdf8'], [1, d.m2, d.d2, '#f472b6']].forEach(([s, m, x, c]) => { const r = 9 + Math.sqrt(m) * 1.35, X = s * x / 2 * (L - 8); ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(X - r * 0.8, -9 - r * 2, r * 1.6, r * 2, r * 0.5); ctx.fill(); ctx.fillStyle = '#fde68a'; ctx.beginPath(); ctx.arc(X, -11 - r * 2.6, r * 0.72, 0, 7); ctx.fill(); label(ctx, `${fmtNum(m, 0)}`, X, -5 - r, '#0f172a', 13, 'center', 'bold'); arrow(ctx, X, 10, X, 10 + clamp(m * 0.5, 8, 54), c, 3); });
    ctx.restore(); label(ctx, d.k === 0 ? 'EQUILÍBRIO!' : d.k > 0 ? 'direita vence' : 'esquerda vence', cx, 28, d.k === 0 ? '#4ade80' : '#fbbf24', 16, 'center', 'bold');
  }
});

FV.register({
  id: 'pilha_livros', cat: 2, level: 2, icon: '📚', title: 'Truque da Pilha de Livros na Beirada',
  subtitle: 'Dá para o livro de cima ficar totalmente fora da mesa, sem cola?',
  keywords: 'truque livros pilha beirada mesa equilibrio centro de massa serie harmonica domino tijolo',
  tryIt: 'Com 5 livros iguais, coloque a ousadia em 100%: o de cima passa inteiro da mesa!',
  presets: [{ name: '5 livros: o de cima sai da mesa', values: { n: 5, L: 25, f: 97 } }, { name: '32 livros: dois comprimentos', values: { n: 32, L: 25, f: 97 } }, { name: 'Exagerou!', values: { n: 6, L: 25, f: 112 } }],
  controls: [rng('n', 'Quantidade de livros', 1, 50, 1, '', 5), rng('L', 'Comprimento do livro', 10, 40, 1, 'cm', 25), rng('f', 'Ousadia (100% = limite teórico)', 30, 120, 1, '%', 95)],
  compute(v) {
    const n = Math.round(v.n); let H = 0; for (let k = 1; k <= n; k++) H += 1 / k; const max = v.L / 2 * H, x = max * v.f / 100, cai = v.f > 100;
    return {
      alert: cai ? '💥 Passou do limite: o centro de massa saiu do apoio e a pilha cai.' : '',
      results: [res('Avanço para fora da mesa', x, 'cm', 1, cai ? 'Não se sustenta' : 'Da beirada até a ponta do livro de cima', true), res('Limite teórico', max, 'cm', 1, `${fmtNum(max / v.L, 2)} comprimento(s) de livro`), res('Livro de cima fora da mesa', clamp(x / v.L, 0, 1) * 100, '%', 0, x >= v.L ? 'Totalmente no ar!' : 'Ainda há um pedaço sobre a mesa')],
      scale: 'Com <strong>4 livros</strong> o de cima já passa inteiro da mesa. Para avançar 2 livros são necessários 31. Para avançar 3, <strong>227 livros</strong>! Não existe limite, mas fica cada vez mais difícil.',
      simple: 'Uma pilha só cai quando o seu <strong>ponto de equilíbrio</strong> passa da beirada. Se cada livro avança um pouquinho menos que o de cima, o ponto de equilíbrio continua sobre a mesa e tudo fica parado.',
      tech: { formula: 'avanço máx. = (L/2) · (1 + 1/2 + 1/3 + … + 1/n)', steps: `Soma para n = ${n}: ${fmtNum(H, 4)}\nLimite = ${v.L}/2 × ${fmtNum(H, 4)} = ${fmtNum(max, 2)} cm\nSua pilha: ${v.f}% → ${fmtNum(x, 2)} cm`, consts: ['Livros iguais e rígidos', 'De cima para baixo: L/2, L/4, L/6…'] },
      expert: 'O k-ésimo livro a partir do topo pode avançar L/(2k) sobre o de baixo, pois o centro de massa dos k superiores deve ficar no máximo na borda do apoio. A soma é a série harmônica, que diverge como ln n + γ: o avanço é ilimitado, mas cresce só logaritmicamente. Usando contrapesos (mais de um livro por camada), Paterson e Zwick mostraram que o avanço cresce como n^(1/3), muito melhor que a pilha simples.',
      anim: { n, f: v.f / 100, H }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    const gy = h - 40, vis = d.n, th = Math.min(20, (h - 110) / vis), maxu = Math.max(1, d.H / 2 * d.f), L = Math.min(150, (w * 0.56) / maxu), ex = w * 0.32, off = []; let acc = 0; for (let k = vis; k >= 1; k--) { acc += L / (2 * k) * d.f; off[k] = acc; }
    const cai = d.f > 1, p = cai ? (t * 0.45) % 1.5 : 0, ang = cai ? clamp(p * p * 1.5, 0, 1.3) : Math.sin(t * 1.5) * 0.004; ctx.fillStyle = '#7c4a21'; ctx.fillRect(0, gy, ex, 14); ctx.fillRect(18, gy + 14, 14, 26); ctx.fillStyle = 'rgba(148,163,184,.25)'; ctx.fillRect(0, h - 3, w, 3);
    ctx.save(); ctx.translate(ex, gy); ctx.rotate(ang); if (cai && p > 0.9) ctx.translate(0, (p - 0.9) ** 2 * h * 1.6); const cols = ['#e11d48', '#0ea5e9', '#22c55e', '#f59e0b', '#a855f7'];
    for (let k = vis; k >= 1; k--) { const y = -(vis - k + 1) * th, x = off[k] - L; ctx.fillStyle = cols[k % 5]; ctx.beginPath(); ctx.roundRect(x, y + 0.8, L, Math.max(1, th - 1.6), Math.min(3, th / 4)); ctx.fill(); if (th > 9) { ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fillRect(x + 10, y + th / 2 - 1, L * 0.4, 2); } }
    ctx.restore(); ctx.setLineDash([5, 5]); ctx.strokeStyle = '#fde047'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(ex, 46); ctx.lineTo(ex, gy); ctx.stroke(); ctx.setLineDash([]); label(ctx, 'beirada', ex, 40, '#fde047', 11);
    if (!cai) { const y = Math.max(58, gy - vis * th - 14); arrow(ctx, ex, y, ex + off[1], y, '#4ade80', 2.5); }
    label(ctx, cai ? 'caiu!' : off[1] >= L ? 'o de cima está todo no ar' : 'equilibrado', w - 12, 26, cai ? '#f87171' : '#4ade80', 14, 'right', 'bold');
  }
});

FV.register({
  id: 'toalha', cat: 2, level: 1, icon: '🍽️', title: 'Truque da Toalha de Mesa',
  subtitle: 'Por que a louça fica no lugar quando a toalha é puxada bem rápido?',
  keywords: 'truque magica toalha mesa inercia louca copo prato puxar atrito primeira lei de newton moeda cartao',
  tryIt: 'Puxe devagar (1 m/s) e depois rápido (6 m/s). Veja quanto o copo anda.',
  presets: [{ name: 'Puxão de mágico', values: { v: 6, c: 30, mu: 0.25 } }, { name: 'Com medo, devagar', values: { v: 1, c: 30, mu: 0.25 } }, { name: 'Toalha áspera', values: { v: 3, c: 30, mu: 0.55 } }],
  controls: [rng('v', 'Velocidade do puxão', 0.5, 12, 0.1, 'm/s', 5), rng('c', 'Toalha que passa debaixo do copo', 5, 100, 1, 'cm', 30), rng('mu', 'Atrito entre copo e toalha (μ)', 0.05, 0.8, 0.01, '', 0.25)],
  compute(v) {
    const t = v.c / 100 / v.v, a = v.mu * PHYS.g, vf = Math.min(v.v, a * t), arrasta = a * t > v.v, x = arrasta ? NaN : a * t * t * 100, ok = !arrasta && x < 5;
    const out = arrasta ? 100 : x;
    return {
      alert: arrasta ? '💥 Puxou devagar demais: o copo acompanhou a toalha e foi para o chão!' : x >= 5 ? 'O copo anda bastante e pode tombar. Puxe mais rápido.' : '',
      results: [{ label: 'O copo anda', value: arrasta ? 'vai junto com a toalha' : `${fmtNum(x, 1)} cm`, raw: out, unit: 'cm', sub: ok ? 'Quase não sai do lugar' : 'Metade na toalha, metade na mesa', primary: true }, res('Tempo do puxão', t * 1000, 'ms', 0, 'Um piscar de olhos dura ≈ 200 ms'), res('Velocidade que o copo ganha', vf * 100, 'cm/s', 0, `O atrito o acelera a ${fmtNum(a, 1)} m/s²`)],
      scale: 'A massa do copo <strong>não aparece na conta</strong>! Copo mais pesado tem mais atrito, mas também mais inércia. Mesmo assim, louça pesada e baixa tomba menos.',
      simple: 'Tudo que está parado <strong>quer continuar parado</strong>: isso é a inércia. A toalha até tenta levar o copo, mas, se ela foge muito rápido, não dá tempo.',
      tech: { formula: 't = c / v\na = μ · g\nx = μ · g · t²', steps: `t = ${v.c / 100} / ${v.v} = ${fmtNum(t, 4)} s\na = ${v.mu} × 9,81 = ${fmtNum(a, 2)} m/s²\nx = ${arrasta ? 'não se aplica: o copo alcança a toalha' : `${fmtNum(a, 2)} × ${fmtNum(t, 4)}² = ${fmtNum(x / 100, 4)} m`}`, consts: ['Mesmo μ na toalha e na mesa', 'g = 9,81 m/s²'] },
      expert: 'Durante t o atrito cinético acelera o copo (½μgt²); depois, o atrito com a mesa o freia por uma distância igual, o que dá x = μgt². O modelo supõe a toalha já em velocidade constante, sem dobras. A condição de deslizamento é v > μgt, isto é, v² > μgc. Para não tombar, é preciso μ < b/h (meia-base sobre altura do centro de massa): copos altos caem mesmo quando quase não andam. Toalha sem bainha e puxão para baixo, contra a borda, evitam o impulso vertical.',
      anim: { v: v.v, c: v.c / 100, a, arrasta: arrasta ? 1 : 0, x: arrasta ? 0 : x / 100 }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    const gy = h - 26, ty = h * 0.62, x0 = w * 0.1, x1 = w * 0.74, S = 230, tp = d.c / d.v, cy = 3.2, p = (t % cy) / cy, slow = 0.12, tau = clamp((p - 0.2) * cy * slow, 0, 1), lens = Math.min(tau, tp), pull = p < 0.2 ? 0 : d.v * tau * S;
    ctx.fillStyle = 'rgba(148,163,184,.25)'; ctx.fillRect(0, gy, w, 26); ctx.fillStyle = '#7c4a21'; ctx.fillRect(x0, ty, x1 - x0, 12); ctx.fillRect(x0 + 14, ty + 12, 12, gy - ty - 12); ctx.fillRect(x1 - 26, ty + 12, 12, gy - ty - 12);
    const a0 = Math.min(x0 + 8 + pull, x1 + 200); if (a0 < x1) { ctx.fillStyle = '#e11d48'; ctx.fillRect(a0, ty - 5, x1 - a0, 5); } ctx.strokeStyle = '#e11d48'; ctx.lineWidth = 6; const hx = Math.min(w - 16, x1 + 26 + Math.min(pull, w * 0.2)); if (pull < x1 - x0 + 260) { ctx.beginPath(); ctx.moveTo(Math.max(x1 - 2, Math.min(a0, hx - 4)), ty - 2); ctx.quadraticCurveTo(x1 + 14, ty + 6, hx, ty + 26); ctx.stroke(); }
    ctx.fillStyle = '#fcd34d'; ctx.beginPath(); ctx.arc(hx, ty + 28, 11, 0, 7); ctx.fill();
    let dx; if (d.arrasta) dx = pull; else { const s1 = 0.5 * d.a * lens * lens, r = Math.max(0, tau - tp), vf = d.a * tp, s2 = r > 0 ? Math.min(d.x / 2, Math.max(0, vf * Math.min(r, vf / d.a) - 0.5 * d.a * Math.min(r, vf / d.a) ** 2)) : 0; dx = (s1 + s2) * S; }
    [0.3, 0.56].forEach((k, i) => { let X = x0 + (x1 - x0) * k + dx, Y = ty - 5, ro = 0; if (X > x1) { const q = (X - x1) / 90; Y += q * q * 60; ro = q; X = Math.min(X, w - 20); Y = Math.min(Y, gy); } ctx.save(); ctx.translate(X, Y); ctx.rotate(ro); if (i) { ctx.fillStyle = '#e2e8f0'; ctx.beginPath(); ctx.ellipse(0, -5, 32, 6, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.arc(0, -15, 10, 0, 7); ctx.fill(); } else { ctx.fillStyle = 'rgba(125,211,252,.6)'; ctx.beginPath(); ctx.moveTo(-14, -46); ctx.lineTo(14, -46); ctx.lineTo(10, 0); ctx.lineTo(-10, 0); ctx.fill(); ctx.fillStyle = 'rgba(37,99,235,.7)'; ctx.fillRect(-11, -30, 22, 28); } ctx.restore(); });
    label(ctx, 'câmera lenta', 14, 26, '#94a3b8', 12, 'left'); label(ctx, d.arrasta ? 'foi tudo junto!' : `andou ${fmtNum(d.x * 100, 1)} cm`, w - 14, 26, d.arrasta ? '#f87171' : d.x < 0.05 ? '#4ade80' : '#fbbf24', 15, 'right', 'bold');
  }
});

FV.register({
  id: 'roldanas', cat: 2, level: 1, icon: '🏗️', title: 'Roldanas: Levante um Carro na Mão',
  subtitle: 'Como a talha da oficina e o guindaste multiplicam a sua força?',
  keywords: 'roldana polia talha moitao guindaste corda forca levantar carro motor oficina obra elevador',
  tryIt: 'Vá de 1 para 6 trechos de corda e veja a força cair, mas a corda aumentar.',
  presets: [{ name: 'Saco de cimento na obra', values: { m: 50, n: 2, H: 3, e: 95 } }, { name: 'Motor na oficina', values: { m: 180, n: 4, H: 1.2, e: 95 } }, { name: 'Carro com 8 trechos', values: { m: 1000, n: 8, H: 0.5, e: 97 } }],
  controls: [rng('m', 'Carga', 5, 2000, 5, 'kg', 100), sel('n', 'Trechos de corda segurando a carga', [['1 (roldana fixa)', 1], ['2', 2], ['3', 3], ['4', 4], ['6', 6], ['8', 8]], 4), rng('H', 'Altura a levantar', 0.1, 10, 0.1, 'm', 1), rng('e', 'Eficiência de cada roldana', 80, 100, 1, '%', 95)],
  compute(v) {
    const e = v.e / 100, W = v.m * PHYS.g; let s = 0; for (let k = 1; k <= v.n; k++) s += e ** k; const F = W / s, kg = F / PHYS.g, corda = v.n * v.H, Eu = W * v.H, Eg = F * corda;
    return {
      alert: v.m >= 300 ? '⚠️ Só no simulador! Carga pesada exige talha certificada, corrente e um profissional. Nunca fique embaixo da carga.' : '',
      results: [res('Força para puxar', kg, 'kgf', 1, `${fmtNum(F, 0)} N; sem roldanas seriam ${fmtNum(v.m, 0)} kgf`, true), res('Corda puxada', corda, 'm', 1, `Para subir só ${fmtNum(v.H, 1)} m`), res('Energia gasta', Eg, 'J', 0, `${fmtNum(Eu / Eg * 100, 0)}% viram altura; o resto é atrito`)],
      scale: kg <= 40 ? `Uma pessoa comum puxa uns 40 kgf com o próprio peso. Com ${v.n} trecho(s), ela <strong>consegue</strong> erguer ${fmtNum(v.m, 0)} kg.` : `Ainda é pesado para uma pessoa (≈ 40 kgf). Coloque <strong>mais trechos de corda</strong> ou use um guincho.`,
      simple: 'Cada pedaço de corda segura <strong>uma parte do peso</strong>. Com 4 pedaços, você faz só 1/4 da força. O preço é puxar 4 vezes mais corda: na física, nada sai de graça!',
      tech: { formula: 'F = P / (e + e² + … + eⁿ)\ncorda = n · H', steps: `P = ${v.m} × 9,81 = ${fmtNum(W, 0)} N\nSoma dos trechos = ${fmtNum(s, 3)}\nF = ${fmtNum(W, 0)} / ${fmtNum(s, 3)} = ${fmtNum(F, 0)} N\ncorda = ${v.n} × ${v.H} = ${fmtNum(corda, 1)} m`, consts: ['Sem atrito (e = 100%): F = P/n'] },
      expert: 'Numa talha com n trechos e eficiência e por roldana, as tensões formam uma progressão geométrica T_k = F·e^k, e a vantagem mecânica é MA = e(1 − eⁿ)/(1 − e), que satura em e/(1 − e) quando n → ∞: com e = 0,95 nunca passa de 19. Conservação de energia: F·(nH) ≥ PH, com igualdade só sem atrito. Quando o atrito é grande (MA/n < 50%), a talha torna-se autotravante, como a talha diferencial de corrente.',
      anim: { n: v.n, m: v.m, kg }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    const cx = w * 0.42, top = 38, n = d.n, up = (Math.sin(t * 0.8 - 1.57) + 1) / 2, my = h * 0.56 - up * h * 0.12, sp = Math.min(24, w * 0.055), W = (n - 1) * sp, bw = clamp(34 + Math.cbrt(d.m) * 6, 40, w * 0.3), bh = Math.min(bw * 0.62, h - my - 52);
    ctx.fillStyle = '#64748b'; ctx.fillRect(cx - W / 2 - 60, 14, W + 150, 12); const X = i => cx - W / 2 + i * sp; ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 3; for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.moveTo(X(i), top); ctx.lineTo(X(i), my); ctx.stroke(); }
    const px = X(n - 1) + sp, py = h * 0.62 + up * h * 0.14; ctx.beginPath(); ctx.moveTo(px, top); ctx.lineTo(px, py); ctx.stroke(); const mk = Math.floor(8); ctx.fillStyle = '#b45309'; for (let i = 0; i < mk; i++) { const y = top + ((i / mk * (py - top)) + up * n * 24) % Math.max(1, py - top); ctx.fillRect(px - 3, y, 6, 3); }
    const wheel = (x, y, r, a) => { ctx.fillStyle = '#94a3b8'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r); ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); ctx.stroke(); }; const r = sp * 0.5;
    wheel(px - r, top, r, up * 9); for (let i = n - 2; i > 0; i -= 2) wheel(X(i) - r, top, r, up * 7); for (let i = n - 1; i > 0; i -= 2) wheel(X(i) - r, my, r, up * 8);
    ctx.fillStyle = '#475569'; ctx.fillRect(cx - W / 2 - 10, my + r, W + 20, 7); ctx.fillRect(cx - 3, my + r + 6, 6, 14); ctx.fillStyle = '#e8772e'; ctx.beginPath(); ctx.roundRect(cx - bw / 2, my + r + 20, bw, Math.max(24, bh), 6); ctx.fill(); label(ctx, `${fmtNum(d.m, 0)} kg`, cx, my + r + 24 + Math.max(24, bh) / 2, '#fff', 14, 'center', 'bold');
    ctx.fillStyle = '#fcd34d'; ctx.beginPath(); ctx.arc(px, py, 9, 0, 7); ctx.fill(); arrow(ctx, px + 20, py - 6, px + 20, py + 34, '#4ade80', 4); label(ctx, `${fmtNum(d.kg, 0)} kgf`, Math.min(px + 32, w - 60), py + 14, '#4ade80', 15, 'left', 'bold');
  }
});

/* ======================= ELETRICIDADE & MAGNETISMO ======================= */
FV.register({
  id: 'eletroima', cat: 3, level: 2, icon: '🧲', title: 'Prego que Vira Ímã (Eletroímã)',
  subtitle: 'Quantos clipes o seu eletroímã caseiro levanta? Mais voltas ou mais pilhas?',
  keywords: 'eletroima prego pilha fio bobina espiras campo magnetico clipe ferro velho campainha motor',
  tryIt: 'Troque o prego de ferro por um tubo de plástico e veja a força quase sumir.',
  presets: [{ name: 'Experiência da escola', values: { N: 50, p: 1, D: 5, nuc: 1000 } }, { name: '200 voltas e 2 pilhas', values: { N: 200, p: 2, D: 6, nuc: 1000 } }, { name: 'Sem o prego', values: { N: 200, p: 2, D: 6, nuc: 1 } }],
  controls: [rng('N', 'Voltas de fio', 5, 500, 5, '', 50), sel('p', 'Pilhas AA em série', [['1 pilha (1,5 V)', 1], ['2 pilhas (3 V)', 2], ['3 pilhas (4,5 V)', 3], ['4 pilhas (6 V)', 4]], 1), rng('D', 'Diâmetro do prego', 3, 15, 0.5, 'mm', 5), sel('nuc', 'Núcleo da bobina', [['Prego de ferro', 1000], ['Tubo de plástico (ar)', 1]], 1000)],
  compute(v) {
    const L = 0.1, D = v.D / 1000, Rw = 1.72e-8 * v.N * Math.PI * D / 0.2e-6, Ri = 0.2 * v.p, I = 1.5 * v.p / (Rw + Ri), m = L / D, Nd = (Math.log(2 * m) - 1) / (m * m), mu = 1 / (1 / v.nuc + (v.nuc > 1 ? Nd : 0)), B = Math.min(1.6, PHYS.mu0 * mu * v.N * I / L) / 2, A = Math.PI * D * D / 4, F = B * B * A / (2 * PHYS.mu0), clip = F / PHYS.g * 1000, P = I * I * Rw;
    return {
      alert: I > 4 ? '⚠️ Corrente alta: o fio e a pilha esquentam em segundos. Ligue por no máximo 5 segundos. Nunca use tomada!' : '',
      results: [res('Clipes de 1 g, no máximo', Math.floor(clip), '', 0, `Com contato perfeito: ${fmtNum(F, 3)} N. Na prática, bem menos`, true), res('Campo na ponta', B * 1000, 'mT', 1, `${fmtNum(B / 5e-5, 0)} vezes o campo da Terra`), res('Corrente', I, 'A', 2, `O fio dissipa ${fmtNum(P, 1)} W em calor`)],
      scale: v.nuc > 1 ? `O ferro do prego multiplica o campo por cerca de <strong>${fmtNum(mu, 0)}</strong>. O guindaste do ferro-velho usa a mesma ideia, com milhares de voltas, e solta a sucata ao desligar.` : 'Sem o ferro, sobra só o campo do fio, bem fraquinho. O prego é o verdadeiro <strong>amplificador</strong>.',
      simple: 'Eletricidade andando num fio cria um <strong>ímã invisível</strong> em volta dele. Enrolando o fio, os “iminhas” se somam. O prego de ferro entra na dança e deixa tudo muito mais forte.',
      tech: { formula: 'I = V / (R_fio + R_pilha)\nB_ponta ≈ μ₀ · μ_ef · N · I / (2L)\nF = B² · A / (2μ₀)', steps: `R_fio = ${fmtNum(Rw, 3)} Ω; I = ${fmtNum(1.5 * v.p, 1)} / ${fmtNum(Rw + Ri, 3)} = ${fmtNum(I, 2)} A\nμ_ef = ${fmtNum(mu, 0)}\nB_ponta = ${fmtNum(B, 4)} T\nF = ${fmtNum(F, 4)} N → ${fmtNum(clip, 1)} g`, consts: ['Prego de 10 cm', 'Fio de cobre de 0,2 mm²', 'Pilha: 0,2 Ω interno', 'Saturação do ferro ≈ 1,6 T'] },
      expert: 'O núcleo aberto sofre desmagnetização: μ_ef = 1/(1/μ_r + N_d), com N_d ≈ (ln 2m − 1)/m² para m = L/D. Por isso, a permeabilidade do ferro (10³–10⁴) quase não importa e a geometria manda; fechar o circuito magnético (formato em U) aumenta muito a força. Na ponta de uma bobina, o campo é cerca de metade do campo do centro. F = B²A/2μ₀ é a tensão de Maxwell no contato perfeito e cai rápido com o entreferro; por isso, um eletroímã caseiro costuma segurar só uma parte dos clipes calculados. Mais voltas aumentam N, mas também R: com a pilha limitando, N·I satura em V/(R por volta).',
      anim: { N: v.N, I, clip: Math.floor(clip), fe: v.nuc > 1 ? 1 : 0, D: v.D }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    const cx = w * 0.42, y0 = 62, L = h * 0.42, r = clamp(d.D * 1.3, 5, 18), on = (t % 5) < 3.8; ctx.fillStyle = d.fe ? '#94a3b8' : 'rgba(226,232,240,.35)'; ctx.fillRect(cx - r, y0, r * 2, L); if (d.fe) { ctx.fillRect(cx - r * 2, y0 - 8, r * 4, 9); ctx.beginPath(); ctx.moveTo(cx - r, y0 + L); ctx.lineTo(cx, y0 + L + 14); ctx.lineTo(cx + r, y0 + L); ctx.fill(); }
    const n = Math.round(clamp(d.N / 8, 4, 30)), gap = (L - 24) / n; ctx.strokeStyle = '#e8772e'; ctx.lineWidth = clamp(gap * 0.6, 2, 6); for (let i = 0; i < n; i++) { const y = y0 + 12 + i * gap; ctx.beginPath(); ctx.moveTo(cx - r - 4, y); ctx.lineTo(cx + r + 4, y + gap * 0.5); ctx.stroke(); }
    const bx = w - 92, by = h * 0.32; ctx.strokeStyle = '#e8772e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx + r + 4, y0 + 12); ctx.lineTo(bx + 16, y0 + 12); ctx.lineTo(bx + 16, by); ctx.moveTo(cx + r + 4, y0 + L - 12); ctx.lineTo(bx + 16, y0 + L - 12); ctx.lineTo(bx + 16, by + 74); ctx.stroke(); ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.roundRect(bx, by, 32, 74, 5); ctx.fill(); ctx.fillStyle = '#1e293b'; ctx.fillRect(bx, by + 24, 32, 50); label(ctx, '+', bx + 16, by + 18, '#1e293b', 16, 'center', 'bold');
    if (on) { ctx.fillStyle = '#fde047'; const k = clamp(d.I / 4, 0.1, 2); for (let i = 0; i < 6; i++) { const p = (t * k + i / 6) % 1; ctx.beginPath(); ctx.arc(cx + r + 4 + (bx + 12 - cx - r) * p, y0 + 12, 3.2, 0, 7); ctx.fill(); } for (let i = 1; i <= 4; i++) { ctx.strokeStyle = `rgba(147,197,253,${clamp(Math.log10(1 + d.clip + 0.4) * 0.5, 0.06, 0.6) * (1 - i / 6)})`; ctx.lineWidth = 2; [-1, 1].forEach(s => { ctx.beginPath(); ctx.ellipse(cx + s * i * 15, y0 + L / 2, i * 15, L * 0.55 + i * 8, 0, 0, 7); ctx.stroke(); }); } }
    const c = Math.min(24, Math.max(0, d.clip)), fall = on ? 0 : clamp(((t % 5) - 3.8) * 2, 0, 1), fy = h - 14; for (let i = 0; i < c; i++) { const row = Math.floor(i / 6), col = i % 6 - 2.5, X = cx + col * (11 + row * 2), Y = y0 + L + (d.fe ? 22 : 10) + row * 15 + Math.abs(col) * 3, y = Y + (fy - Y) * fall * fall; ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(X, Math.min(y, fy), 3.5, 7, col * 0.15, 0, 7); ctx.stroke(); }
    label(ctx, on ? `ligado: ${d.clip} clipe(s)` : 'desligado: solta tudo', 14, 28, on ? '#4ade80' : '#f87171', 14, 'left', 'bold');
  }
});

FV.register({
  id: 'lampada', cat: 3, level: 1, icon: '💡', title: 'LED, Fluorescente ou Incandescente?',
  subtitle: 'Mesma luz, contas bem diferentes. Quanto você economiza trocando as lâmpadas?',
  keywords: 'lampada led fluorescente incandescente halogena economia luz lumens watts conta de luz trocar',
  tryIt: 'Compare a incandescente com a LED mantendo a mesma claridade.',
  presets: [{ name: 'Casa com LED', values: { ef: 100, lm: 800, h: 5, n: 8, tar: 0.95 } }, { name: 'Lâmpadas antigas', values: { ef: 13, lm: 800, h: 5, n: 8, tar: 0.95 } }, { name: 'Loja 12 h por dia', values: { ef: 60, lm: 1600, h: 12, n: 20, tar: 0.95 } }],
  controls: [sel('ef', 'Tipo de lâmpada', [['LED (100 lm/W)', 100], ['Fluorescente (60 lm/W)', 60], ['Halógena (18 lm/W)', 18], ['Incandescente (13 lm/W)', 13]], 13), rng('lm', 'Claridade de cada uma', 200, 3000, 50, 'lm', 800), rng('h', 'Horas acesas por dia', 0.5, 24, 0.5, 'h', 5), rng('n', 'Quantidade de lâmpadas', 1, 50, 1, '', 8), rng('tar', 'Tarifa de energia', 0.3, 1.6, 0.01, 'R$/kWh', 0.95)],
  compute(v) {
    const P = v.lm / v.ef, k = v.n * v.h * 30 / 1000, kwh = P * k, custo = kwh * v.tar, led = v.lm / 100 * k * v.tar, eco = custo - led, luz = v.ef / 330 * 100;
    return {
      results: [{ label: 'Custo por mês', value: fmtBRL(custo), raw: custo, unit: 'R$', sub: `${fmtNum(kwh, 1)} kWh com ${v.n} lâmpada(s)`, primary: true }, res('Potência de cada lâmpada', P, 'W', 1, `Para dar ${fmtNum(v.lm, 0)} lúmens`), { label: 'Economia por ano com LED', value: fmtBRL(eco * 12), raw: eco * 12, unit: 'R$', sub: eco < 0.01 ? 'Você já usa LED!' : 'Só trocando as lâmpadas' }, res('Energia que vira luz', luz, '%', 0, 'O resto vira calor')],
      scale: eco > 0.01 ? `Uma LED de R$ 10 no lugar de cada lâmpada se paga em cerca de <strong>${fmtNum(10 * v.n / eco, 1)} mês(es)</strong>, e ainda dura muito mais.` : 'Você já está na opção mais econômica. Agora o melhor truque é <strong>apagar a luz ao sair</strong>.',
      simple: 'A lâmpada antiga é um <strong>aquecedor que brilha</strong>: quase toda a energia vira calor. A LED transforma muito mais energia em luz, por isso gasta pouco e quase não esquenta.',
      tech: { formula: 'P = lúmens / eficácia\nE = P · n · h · 30\nCusto = E · tarifa', steps: `P = ${v.lm} / ${v.ef} = ${fmtNum(P, 1)} W\nE = ${fmtNum(P, 1)} × ${v.n} × ${v.h} × 30 / 1000 = ${fmtNum(kwh, 1)} kWh\nCusto = ${fmtNum(kwh, 1)} × ${v.tar} = ${fmtBRL(custo)}`, consts: ['Eficácias médias de mercado', 'Luz branca ideal ≈ 330 lm/W'] },
      expert: 'Lúmen é potência ponderada pela sensibilidade do olho, V(λ), com máximo de 683 lm/W em 555 nm; uma luz branca de boa reprodução de cor tem teto próximo de 300–350 lm/W. O filamento a 2700 K é um corpo quase negro com pico em 1,07 µm (Wien): menos de 10% cai no visível. A LED branca é um emissor azul de InGaN (~450 nm) com fósforo de YAG:Ce; as perdas são eletrônicas, de extração e de Stokes (azul → amarelo).',
      anim: { P, luz, ef: v.ef }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    const cx = w * 0.36, cy = h * 0.4, R = Math.min(h * 0.18, w * 0.13), cor = d.ef >= 60 ? '255,250,225' : '255,196,110', fl = 0.92 + 0.08 * Math.sin(t * 5), g = ctx.createRadialGradient(cx, cy, R * 0.4, cx, cy, R * 4.2); g.addColorStop(0, `rgba(${cor},${0.6 * fl})`); g.addColorStop(1, `rgba(${cor},0)`); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = `rgb(${cor})`; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill(); ctx.fillStyle = '#94a3b8'; ctx.fillRect(cx - R * 0.42, cy + R * 0.85, R * 0.84, R * 0.75); ctx.strokeStyle = '#475569'; ctx.lineWidth = 2; for (let i = 0; i < 4; i++) { const y = cy + R * (0.98 + i * 0.16); ctx.beginPath(); ctx.moveTo(cx - R * 0.42, y); ctx.lineTo(cx + R * 0.42, y + 3); ctx.stroke(); }
    if (d.ef < 60) { ctx.strokeStyle = '#c2410c'; ctx.lineWidth = 3; ctx.beginPath(); for (let i = 0; i <= 16; i++) { const x = cx - R * 0.45 + i * R * 0.9 / 16, y = cy + (i % 2 ? -7 : 7); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); } else { ctx.fillStyle = '#facc15'; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) ctx.fillRect(cx + i * R * 0.4 - 4, cy + j * R * 0.4 - 4, 8, 8); }
    const calor = 1 - d.luz / 100, nq = Math.round(clamp(d.P * calor / 3, 1, 34)); for (let i = 0; i < nq; i++) { const p = (t * 0.4 + i * 0.618) % 1, x = cx + Math.sin(i * 2.4) * R * 1.1 + Math.sin(t * 3 + i) * 5; ctx.strokeStyle = `rgba(248,113,113,${0.75 * (1 - p)})`; ctx.lineWidth = 3; ctx.beginPath(); const y = cy - R - p * h * 0.3; ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 7, y - 7, x, y - 14); ctx.stroke(); }
    const bx = w * 0.7, bw = w * 0.24, by = 48, bh = h - 100, hl = bh * d.luz / 100; ctx.fillStyle = '#ef4444'; ctx.fillRect(bx, by, bw, bh - hl); ctx.fillStyle = '#fde047'; ctx.fillRect(bx, by + bh - hl, bw, hl); label(ctx, 'calor', bx + bw / 2, by + (bh - hl) / 2 + 5, '#fff', 14, 'center', 'bold'); label(ctx, `luz ${fmtNum(d.luz, 0)}%`, bx + bw / 2, by + bh + 20, '#fde047', 14, 'center', 'bold'); label(ctx, `${fmtNum(d.P, 1)} W`, cx, h - 18, '#fde68a', 18, 'center', 'bold');
  }
});

const TUBOS = { cobre: 5.8e7, aluminio: 3.5e7, latao: 1.5e7, plastico: 0 };
FV.register({
  id: 'ima_tubo', cat: 3, level: 3, icon: '🐌', title: 'Ímã em Câmera Lenta (Lei de Lenz)',
  subtitle: 'O ímã não gruda no cobre, mas cai dentro do tubo como se estivesse no mel. Por quê?',
  keywords: 'ima tubo cobre aluminio lenz faraday inducao corrente parasita freio magnetico truque neodimio foucault',
  tryIt: 'Troque o tubo de cobre pelo de plástico e compare o tempo de queda.',
  presets: [{ name: 'Tubo de cobre', values: { mat: 'cobre', L: 1, w: 1.5, f: 1.5, D: 12 } }, { name: 'Rolo de papel-alumínio', values: { mat: 'aluminio', L: 0.3, w: 0.5, f: 8, D: 12 } }, { name: 'Cano de PVC', values: { mat: 'plastico', L: 1, w: 2, f: 2, D: 12 } }],
  controls: [sel('mat', 'Material do tubo', [['Cobre', 'cobre'], ['Alumínio', 'aluminio'], ['Latão', 'latao'], ['Plástico', 'plastico']], 'cobre'), rng('L', 'Comprimento do tubo', 0.1, 3, 0.1, 'm', 1), rng('w', 'Espessura da parede', 0.2, 6, 0.1, 'mm', 1.5), rng('f', 'Folga em volta do ímã', 0.5, 15, 0.5, 'mm', 1.5), rng('D', 'Diâmetro do ímã de neodímio', 5, 25, 1, 'mm', 12)],
  compute(v) {
    const D = v.D / 1000, V = Math.PI * D * D / 4 * D, m = 7500 * V, mom = 1.25 * V / PHYS.mu0, a = D / 2 + v.f / 1000 + v.w / 2000, k = 45 / 1024 * PHYS.mu0 ** 2 * mom ** 2 * (TUBOS[v.mat] || 0) * v.w / 1000 / a ** 4, livre = Math.sqrt(2 * v.L / PHYS.g);
    let t = livre, vt = Infinity, vf = PHYS.g * livre;
    if (k > 0) { vt = m * PHYS.g / k; const tau = vt / PHYS.g, X = s => vt * (s - tau * (1 - Math.exp(-s / tau))); let lo = livre, hi = v.L / vt + tau + livre; for (let i = 0; i < 80; i++) { const md = (lo + hi) / 2; X(md) < v.L ? lo = md : hi = md; } t = (lo + hi) / 2; vf = vt * (1 - Math.exp(-t / tau)); }
    return {
      aviso: '⚠️ Ímãs de neodímio são perigosos se engolidos e apertam os dedos. Mantenha longe de crianças pequenas e de marca-passos.',
      results: [res('Tempo para atravessar o tubo', t, 's', 2, `Em queda livre: ${fmtNum(livre, 2)} s`, true), res('Velocidade na saída', vf * 100, 'cm/s', 1, k > 0 ? 'Constante: o freio magnético empata com o peso' : 'Sem freio magnético'), res('Mais lento que a queda livre', t / livre, 'vezes', 1, `Ímã de ${fmtNum(m * 1000, 1)} g`)],
      scale: k > 0 ? 'O mesmo freio, sem encostar e sem gastar, para as <strong>torres de queda livre dos parques</strong> e alguns trens. Ele funciona até sem energia elétrica.' : 'O plástico não conduz eletricidade. Sem corrente, não há freio: <strong>o ímã cai como qualquer objeto</strong>.',
      simple: 'O ímã caindo cria <strong>eletricidade girando</strong> na parede do tubo. Essa eletricidade vira outro ímã, que empurra o primeiro para cima. É como cair num colchão invisível.',
      tech: { formula: 'F = (45/1024) · μ₀² · m² · σ · w · v / a⁴\nv_lim = M · g / (F/v)', steps: `Momento do ímã m = ${fmtNum(mom, 2)} A·m²\nRaio médio a = ${fmtNum(a * 1000, 2)} mm\nF/v = ${fmtNum(k, 3)} N·s/m\nv_lim = ${k > 0 ? fmtNum(vt * 100, 2) + ' cm/s' : 'não há'}\nt = ${fmtNum(t, 3)} s`, consts: ['Neodímio: 1,25 T e 7500 kg/m³', 'Ímã com altura = diâmetro'] },
      expert: 'A variação de fluxo induz correntes azimutais (Faraday), cuja dissipação ∮J²/σ dV = F·v dá uma força linear em v. A expressão usa a aproximação de dipolo pontual em tubo longo de parede fina (w ≪ a) e ignora autoindutância, válida se μ₀σvw ≪ 1. Com o ímã quase do tamanho do tubo ela superestima o freio, por isso os tempos reais costumam ser menores. A forte dependência a⁻⁴ explica por que a folga importa mais que a espessura.',
      anim: { t, L: v.L, livre, cor: { cobre: '#c2693a', aluminio: '#a8b4c0', latao: '#d1a93a', plastico: '#64748b' }[v.mat] || '#64748b', k: k > 0 ? 1 : 0 }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    const top = 50, bot = h - 34, H = bot - top, dur = clamp(d.t, 0.5, 9), cyc = dur + 1.2, s = (t % cyc), tube = (cx, cor, T, lens, nome) => {
      ctx.fillStyle = cor; ctx.fillRect(cx - 30, top, 12, H); ctx.fillRect(cx + 18, top, 12, H); ctx.fillStyle = 'rgba(148,163,184,.1)'; ctx.fillRect(cx - 18, top, 36, H);
      const p = clamp(s / T, 0, 1), y = top + (lens ? p : p * p) * (H - 24); if (lens && p < 1) for (let i = -2; i <= 2; i++) { const yy = y + 12 + i * 15; if (yy < top + 4 || yy > bot - 4) continue; ctx.strokeStyle = `rgba(253,224,71,${0.85 - Math.abs(i) * 0.25})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(cx, yy, 24, 6, 0, 0, 7); ctx.stroke(); const a = t * 6 * (i < 0 ? 1 : -1); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * 24, yy + Math.sin(a) * 6, 2.5, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#ef4444'; ctx.fillRect(cx - 12, y, 24, 12); ctx.fillStyle = '#3b82f6'; ctx.fillRect(cx - 12, y + 12, 24, 12); if (lens && p < 1) arrow(ctx, cx, y - 2, cx, Math.max(top - 14, y - 34), '#4ade80', 3); label(ctx, nome, cx, top - 26, '#e2e8f0', 12, 'center', 'bold'); label(ctx, `${fmtNum(T, 2)} s`, cx, bot + 22, lens ? '#4ade80' : '#94a3b8', 14, 'center', 'bold');
    };
    tube(w * 0.3, d.cor, dur, d.k, d.k ? 'metal' : 'plástico'); tube(w * 0.68, '#475569', Math.max(0.2, d.livre), 0, 'queda livre');
    if (d.t > 9) label(ctx, `real: ${fmtNum(d.t, 0)} s`, 12, h * 0.42, '#fbbf24', 12, 'left', 'bold'); if (d.t > 9) label(ctx, 'acelerado', 12, h * 0.42 + 16, '#fbbf24', 11, 'left');
  }
});

/* ======================= SOM ======================= */
FV.register({
  id: 'eco', cat: 4, level: 1, icon: '🦇', title: 'Eco, Sensor de Ré & Sonar',
  subtitle: 'Como medir distâncias só com o som, igual ao morcego e ao sensor do carro?',
  keywords: 'eco som sonar sensor de re ultrassom morcego navio profundidade distancia parede palma',
  tryIt: 'Ache a menor distância em que você ouve o eco separado da sua voz.',
  presets: [{ name: 'Grito no vale', values: { d: 170, m: 343, f: 1 } }, { name: 'Sensor de ré', values: { d: 0.8, m: 343, f: 40 } }, { name: 'Sonar do navio', values: { d: 3000, m: 1500, f: 12 } }, { name: 'Ultrassom do bebê', values: { d: 0.1, m: 1540, f: 3500 } }],
  controls: [rng('d', 'Distância até o obstáculo', 0.05, 5000, 0.05, 'm', 170), sel('m', 'Onde o som viaja', [['Ar (343 m/s)', 343], ['Água do mar (1500 m/s)', 1500], ['Corpo humano (1540 m/s)', 1540], ['Aço (5900 m/s)', 5900]], 343), rng('f', 'Frequência do som', 0.1, 5000, 0.1, 'kHz', 1)],
  compute(v) {
    const t = 2 * v.d / v.m, lam = v.m / (v.f * 1000), min = v.m * 0.1 / 2, ouve = v.f <= 20;
    return {
      results: [{ label: 'O eco volta em', value: fmtTime(t), raw: t, unit: 's', sub: `Ida e volta: ${fmtLen(2 * v.d)}`, primary: true }, { label: 'Você percebe o eco?', value: t >= 0.1 ? 'Sim, separado' : 'Não, mistura', sub: `Precisa de pelo menos ${fmtNum(min, 0)} m neste meio (0,1 s)` }, { label: 'Menor detalhe que ele “vê”', value: fmtLen(lam), raw: lam, unit: 'm', sub: ouve ? 'Comprimento de onda; som audível' : 'Comprimento de onda; ultrassom' }],
      scale: `Bata uma palma perto de um muro e conte: <strong>cada segundo de eco são ${fmtNum(v.m / 2, 0)} metros</strong> de distância. O sensor de ré faz essa conta dezenas de vezes por segundo.`,
      simple: 'O som é como uma bolinha que vai, bate na parede e volta. Se você sabe a velocidade dela e <strong>mede quanto demorou</strong>, descobre onde está a parede, mesmo no escuro.',
      tech: { formula: 'd = v · t / 2\nλ = v / f', steps: `t = 2 × ${v.d} / ${v.m} = ${fmtNum(t, 5)} s\nλ = ${v.m} / ${fmtNum(v.f * 1000, 0)} = ${fmtNum(lam, 5)} m\nEco separado: d > ${v.m} × 0,1 / 2 = ${fmtNum(min, 1)} m`, consts: ['O ouvido separa sons a ≥ 0,1 s', 'Audível: 20 Hz a 20 kHz'] },
      expert: 'A resolução axial de um sonar pulsado é c·τ/2 (τ = duração do pulso), e a lateral depende da difração, ~λ/D. Frequência alta resolve mais, porém a absorção cresce como f²: por isso o ultrassom médico usa 2–15 MHz a poucos centímetros e o sonar oceânico, poucos kHz. O eco retorna com amplitude proporcional ao contraste de impedância, R = (Z₂ − Z₁)/(Z₂ + Z₁): entre ar e pele R ≈ 0,999, daí o gel no exame. O radar é a mesma ideia com luz.',
      anim: { t, d: v.d, m: v.m, us: ouve ? 0 : 1 }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    const x0 = 62, x1 = w - 44, cy = h * 0.5, dur = clamp(1.6 + Math.log10(Math.max(1e-4, d.t)) * 0.35, 0.7, 3.4), p = (t % (dur + 0.5)) / dur, meio = { 343: 'rgba(148,163,184,.06)', 1500: 'rgba(37,99,235,.22)', 1540: 'rgba(244,114,182,.12)', 5900: 'rgba(148,163,184,.22)' }[d.m] || 'rgba(148,163,184,.06)'; ctx.fillStyle = meio; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#78716c'; ctx.fillRect(x1, 30, 44, h - 60); ctx.strokeStyle = '#57534e'; ctx.lineWidth = 2; for (let i = 0; i < 9; i++) { const y = 30 + i * (h - 60) / 9; ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(w, y); ctx.stroke(); }
    ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(34, cy, 17, 0, 7); ctx.fill(); ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(40, cy - 5, 2.5, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(46, cy + 5, 3, p < 0.12 ? 6 : 2, 0, 0, 7); ctx.fill();
    const go = p < 0.5, k = clamp(go ? p * 2 : (p - 0.5) * 2, 0, 1), X = go ? x0 + (x1 - x0) * k : x1 - (x1 - x0) * k; if (p < 1) for (let i = 0; i < (d.us ? 6 : 4); i++) { const g = d.us ? 6 : 13, x = X - (go ? 1 : -1) * i * g; if (x < x0 - 14 || x > x1) continue; ctx.strokeStyle = go ? `rgba(253,224,71,${0.95 - i * 0.15})` : `rgba(74,222,128,${0.75 - i * 0.12})`; ctx.lineWidth = 3; const R = 20 + (go ? k : 1 - k * 0.3) * h * 0.24; ctx.beginPath(); ctx.arc(x - (go ? R : -R), cy, R, go ? -0.6 : Math.PI - 0.6, go ? 0.6 : Math.PI + 0.6); ctx.stroke(); }
    arrow(ctx, x0, h - 18, x1, h - 18, '#94a3b8', 2); arrow(ctx, x1, h - 18, x0, h - 18, '#94a3b8', 2); label(ctx, fmtLen(d.d), w / 2, h - 26, '#e2e8f0', 13, 'center', 'bold'); label(ctx, p >= 1 ? 'ouviu o eco!' : go ? 'som indo…' : 'eco voltando…', w / 2, 26, go ? '#fde047' : '#4ade80', 14, 'center', 'bold');
  }
});

/* ======================= CALOR & FLUIDOS ======================= */
FV.register({
  id: 'canudo', cat: 5, level: 1, icon: '🥤', title: 'O Canudo Mais Alto do Mundo',
  subtitle: 'Até que altura dá para beber de canudinho? Existe um limite que ninguém vence!',
  keywords: 'canudo sucção pressao atmosferica bomba poco 10 metros vacuo barometro torricelli refrigerante',
  tryIt: 'Coloque a sucção no máximo: nem o vácuo perfeito passa de 10 metros com água.',
  presets: [{ name: 'Beber um suco', values: { s: 2, alt: 0, r: 1040 } }, { name: 'Sucção bem forte', values: { s: 20, alt: 0, r: 1000 } }, { name: 'Vácuo perfeito', values: { s: 102, alt: 0, r: 1000 } }, { name: 'Barômetro de Torricelli', values: { s: 102, alt: 0, r: 13595 } }],
  controls: [rng('s', 'Força da sucção', 0.5, 102, 0.5, 'kPa', 5), rng('alt', 'Altitude', 0, 8849, 50, 'm', 0), sel('r', 'Líquido', [['Água', 1000], ['Suco ou refrigerante', 1040], ['Óleo de cozinha', 920], ['Mel', 1420], ['Mercúrio (só no simulador!)', 13595]], 1000)],
  compute(v) {
    const Pa = pressureAt(v.alt), s = Math.min(v.s * 1000, Pa), H = s / (v.r * PHYS.g), Hm = Pa / (v.r * PHYS.g), cap = v.s * 1000 > Pa;
    return {
      alert: cap ? 'Não dá para sugar mais que a pressão do ar daqui. Você chegou ao vácuo perfeito.' : '',
      results: [{ label: 'O líquido sobe até', value: fmtLen(H), raw: H, unit: 'm', sub: `${fmtNum(H / 0.2, 1)} canudos de 20 cm em pé`, primary: true }, { label: 'Limite absoluto aqui', value: fmtLen(Hm), raw: Hm, unit: 'm', sub: 'Nem a melhor bomba do mundo suga mais alto' }, res('Pressão do ar', Pa / 1000, 'kPa', 1, `A ${fmtNum(v.alt, 0)} m de altitude`)],
      scale: 'É por isso que, em poço com mais de uns <strong>7 ou 8 metros</strong>, a bomba fica lá no fundo, empurrando a água. De cima, sugando, ela nunca chegaria.',
      simple: 'Você não puxa o suco! Ao sugar, você tira o ar do canudo, e <strong>o ar de fora empurra o suco para cima</strong>. Como o empurrão do ar tem limite, o canudo também tem.',
      tech: { formula: 'h = Δp / (ρ · g)\nh_máx = p_atm / (ρ · g)', steps: `Δp = ${fmtNum(s / 1000, 1)} kPa\nh = ${fmtNum(s, 0)} / (${v.r} × 9,81) = ${fmtNum(H, 3)} m\nh_máx = ${fmtNum(Pa, 0)} / (${v.r} × 9,81) = ${fmtNum(Hm, 2)} m`, consts: ['Atmosfera padrão ISA', 'g = 9,81 m/s²'] },
      expert: 'Na prática o limite é menor que p_atm/ρg: ao baixar a pressão até a de vapor (2,3 kPa a 20 °C), a água ferve e a coluna se rompe (cavitação), e ainda há perda de carga. Por isso bombas de superfície trabalham com NPSH e cerca de 7–8 m úteis. Árvores vencem os 10 m porque a água nos vasos do xilema está sob tensão (pressão negativa), sustentada pela coesão entre as moléculas. Torricelli usou mercúrio, 13,6 vezes mais denso, para encolher a coluna para 76 cm.',
      anim: { H, Hm, r: v.r, s: s / Pa }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    const gy = h - 28, top = 34, cx = w * 0.42, base = gy - 44, S = (base - top - 10) / Math.max(d.Hm, 0.01), y = base - clamp(d.H, 0, d.Hm) * S, cor = d.r > 5000 ? '#cbd5e1' : d.r === 920 ? '#facc15' : d.r === 1420 ? '#d97706' : d.r === 1040 ? '#fb923c' : '#38bdf8', bob = Math.sin(t * 3) * 2 * (d.s < 0.99 ? 1 : 0);
    ctx.fillStyle = 'rgba(148,163,184,.3)'; ctx.fillRect(0, gy, w, 28); ctx.fillStyle = cor; ctx.globalAlpha = 0.75; ctx.fillRect(cx - 44, base, 88, gy - base); ctx.globalAlpha = 1; ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - 46, base - 16); ctx.lineTo(cx - 46, gy); ctx.lineTo(cx + 46, gy); ctx.lineTo(cx + 46, base - 16); ctx.stroke();
    ctx.fillStyle = cor; ctx.fillRect(cx - 6, y + bob, 12, Math.max(1, gy - 8 - y - bob)); ctx.strokeStyle = '#f472b6'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - 8, top - 6); ctx.lineTo(cx - 8, gy - 6); ctx.moveTo(cx + 8, top - 6); ctx.lineTo(cx + 8, gy - 6); ctx.stroke(); ctx.fillStyle = '#fcd34d'; ctx.beginPath(); ctx.arc(cx, top - 14, 15, 0, 7); ctx.fill(); ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(cx - 5, top - 18, 2, 0, 7); ctx.arc(cx + 5, top - 18, 2, 0, 7); ctx.fill();
    for (let i = 0; i < 6; i++) { const p = (t * 0.9 + i / 6) % 1, x = cx + (i % 2 ? 1 : -1) * (18 + (i >> 1) * 10); arrow(ctx, x, base - 44 + p * 12, x, base - 14 + p * 12, `rgba(125,211,252,${0.35 + 0.6 * (1 - p)})`, 3); } label(ctx, 'o ar empurra', cx + 56, base - 26, '#7dd3fc', 12, 'left');
    ctx.setLineDash([6, 5]); ctx.strokeStyle = '#f87171'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - 74, base - d.Hm * S); ctx.lineTo(Math.min(w - 8, cx + 150), base - d.Hm * S); ctx.stroke(); ctx.setLineDash([]); label(ctx, `limite: ${fmtLen(d.Hm)}`, Math.min(w - 8, cx + 150), base - d.Hm * S - 7, '#fca5a5', 12, 'right');
    arrow(ctx, cx - 62, base, cx - 62, Math.min(base - 3, y), '#fde047', 2.5); label(ctx, fmtLen(d.H), cx - 70, (base + y) / 2 + 5, '#fde047', 14, 'right', 'bold');
  }
});

FV.register({
  id: 'baloes', cat: 5, level: 1, icon: '🎈', title: 'Quantos Balões para Voar?',
  subtitle: 'Quantos balões de festa levantariam você, um cachorro ou uma casa inteira?',
  keywords: 'balao helio voar casa up empuxo ar quente balonismo festa hidrogenio levantar densidade',
  tryIt: 'Troque o hélio pelo ar quente e veja por que os balões de passeio são gigantes.',
  presets: [{ name: 'Um bilhete de aniversário', values: { m: 0.005, D: 28, g: 'he' } }, { name: 'Você', values: { m: 70, D: 28, g: 'he' } }, { name: 'Uma casa de 40 toneladas', values: { m: 40000, D: 90, g: 'he' } }, { name: 'Balão de passeio (4 pessoas)', values: { m: 600, D: 1700, g: 'aq' } }],
  controls: [rng('m', 'Massa a levantar', 0.005, 40000, 0.005, 'kg', 70), rng('D', 'Diâmetro de cada balão', 15, 2000, 1, 'cm', 28), sel('g', 'Gás dentro do balão', [['Hélio', 'he'], ['Hidrogênio (inflamável!)', 'h2'], ['Ar quente (100 °C)', 'aq'], ['Ar soprado pela boca', 'ar']], 'he')],
  compute(v) {
    const ro = 1.204, rg = { he: 0.166, h2: 0.084, aq: 0.946, ar: 1.21 }[v.g], D = v.D / 100, V = Math.PI * D ** 3 / 6, casca = 0.012 * Math.PI * D * D, net = (ro - rg) * V - casca, n = net > 0 ? Math.ceil(v.m / net) : Infinity;
    return {
      alert: v.g === 'h2' ? '⚠️ Hidrogênio pega fogo com uma faísca. Por isso as festas usam hélio.' : net <= 0 ? 'Este balão não levanta nem a própria borracha. Aumente o tamanho ou troque o gás.' : '',
      results: [{ label: 'Balões necessários', value: isFinite(n) ? fmtNum(n, n >= 1e6 ? 2 : 0) : 'Impossível', raw: n, unit: '', sub: isFinite(n) ? `Para erguer ${v.m < 1 ? fmtNum(v.m * 1000, 0) + ' g' : fmtNum(v.m, 1) + ' kg'}` : 'O gás é pesado demais', primary: true }, res('Cada balão levanta', net * 1000, 'g', 1, `Já descontados ${fmtNum(casca * 1000, 1)} g de borracha`), res('Gás em cada balão', V * 1000, 'L', 1, isFinite(n) ? `Total: ${fmtNum(n * V, 1)} m³` : '')],
      scale: 'Regra de bolso: <strong>1 litro de hélio levanta cerca de 1 grama</strong>. Para erguer uma pessoa são milhares de balões de festa. Não tente: quem sobe não controla a descida, e já houve mortes.',
      simple: 'O ar tem peso! O balão de hélio é mais leve que o ar que ele “empurra para o lado”, e por isso <strong>o ar o joga para cima</strong>, igual a uma bola que você solta no fundo da piscina.',
      tech: { formula: 'sustentação = (ρ_ar − ρ_gás) · V − m_borracha\nn = massa / sustentação', steps: `V = π × ${fmtNum(D, 2)}³ / 6 = ${fmtNum(V, 4)} m³\nSustentação = (1,204 − ${fmtNum(rg, 3)}) × ${fmtNum(V, 4)} − ${fmtNum(casca, 4)} = ${fmtNum(net, 4)} kg\nn = ${isFinite(n) ? fmtNum(n, 0) : 'não existe'}`, consts: ['Ar a 20 °C: 1,204 kg/m³', 'Borracha: 12 g por m²'] },
      expert: 'Arquimedes: a força líquida é g·V·(ρ_ar − ρ_gás). A troca de hélio por hidrogênio rende só 8% a mais, porque o que importa é a diferença para o ar, e não a razão entre os gases. Volume cresce com D³ e casca com D²: balões grandes são muito mais eficientes. Subindo, ρ_ar cai ~exp(−z/8,5 km); um balão fechado e elástico expande e estoura, enquanto o de pressão zero encontra uma altitude de equilíbrio. O látex deixa o hélio escapar por difusão em cerca de um dia.',
      anim: { n: isFinite(n) ? n : 0, m: v.m, net, D: v.D, cor: v.g }
    };
  },
  draw(ctx, w, h, t, d) {
    ctx.clearRect(0, 0, w, h); const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0c4a6e'); g.addColorStop(1, '#38bdf8'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); ctx.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 4; i++) { const x = ((i * w / 3 + t * 8) % (w + 140)) - 70, y = 40 + (i * 67) % (h * 0.6); ctx.beginPath(); ctx.ellipse(x, y, 44, 12, 0, 0, 7); ctx.ellipse(x + 20, y - 8, 24, 12, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#4d7c0f'; ctx.fillRect(0, h - 22, w, 22); const voa = d.net > 0, up = voa ? (Math.sin(t * 0.7) + 1) * h * 0.05 : 0, vis = Math.round(clamp(d.n > 1 ? 4 + Math.log10(Math.max(1, d.n)) * 14 : 1, 1, 70)), cx = w * 0.45, by = h - 26 - up, bs = clamp(20 + Math.cbrt(d.m) * 5, 22, Math.min(110, h * 0.27)), r0 = d.n <= 1 && d.D > 200 ? h * 0.2 : clamp(24 - vis * 0.2, 9, 24), cy = Math.max(h * 0.27, by - bs - h * 0.36); const cols = ['#ef4444', '#facc15', '#a855f7', '#22c55e', '#fb923c', '#ec4899'];
    for (let i = 0; i < vis; i++) { const a = i * 2.39996, R = vis === 1 ? 0 : Math.sqrt(i / vis) * Math.min(w * 0.3, h * 0.24), x = cx + Math.cos(a) * R + Math.sin(t * 1.2 + i) * 2, y = (voa ? cy : by - 30) + Math.sin(a) * R * (voa ? 0.75 : 0.12) + Math.cos(t * 1.4 + i) * 2; ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y + r0); ctx.lineTo(cx, by - bs); ctx.stroke(); ctx.fillStyle = cols[i % 6]; ctx.beginPath(); ctx.ellipse(x, y, r0 * 0.86, r0, 0, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.beginPath(); ctx.ellipse(x - r0 * 0.3, y - r0 * 0.35, r0 * 0.16, r0 * 0.28, 0.5, 0, 7); ctx.fill(); }
    if (d.m >= 2000) { ctx.fillStyle = '#fde68a'; ctx.fillRect(cx - bs * 0.55, by - bs * 0.62, bs * 1.1, bs * 0.62); ctx.fillStyle = '#b91c1c'; ctx.beginPath(); ctx.moveTo(cx - bs * 0.66, by - bs * 0.6); ctx.lineTo(cx, by - bs * 1.08); ctx.lineTo(cx + bs * 0.66, by - bs * 0.6); ctx.fill(); ctx.fillStyle = '#7c2d12'; ctx.fillRect(cx - bs * 0.1, by - bs * 0.36, bs * 0.2, bs * 0.36); }
    else if (d.m >= 20) { const k = Math.min(bs, 62); ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx - 8, by); ctx.lineTo(cx, by - k * 0.45); ctx.lineTo(cx + 8, by); ctx.moveTo(cx, by - k * 0.45); ctx.lineTo(cx, by - k * 0.78); ctx.moveTo(cx, by - k * 0.7); ctx.lineTo(cx, by - bs); ctx.stroke(); ctx.lineCap = 'butt'; ctx.fillStyle = '#fcd34d'; ctx.beginPath(); ctx.arc(cx - 9, by - k * 0.88, 9, 0, 7); ctx.fill(); }
    else { ctx.fillStyle = '#fff7ed'; ctx.fillRect(cx - bs * 0.45, by - bs * 0.75, bs * 0.9, bs * 0.7); ctx.strokeStyle = '#e11d48'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx, by - bs); ctx.lineTo(cx, by - bs * 0.05); ctx.stroke(); }
    ctx.fillStyle = 'rgba(15,23,42,.65)'; ctx.fillRect(w - 170, 10, 160, 30); label(ctx, voa ? `${d.n >= 1e6 ? fmtNum(d.n, 1) : fmtNum(d.n, 0)} balão(ões)` : 'não sobe', w - 90, 30, voa ? '#fde047' : '#fca5a5', 14, 'center', 'bold');
  }
});

FV.register({
  id: 'fogao', cat: 5, level: 1, icon: '🍲', title: 'Gás, Elétrico ou Indução?',
  subtitle: 'Qual fogão ferve a água gastando menos dinheiro na sua casa?',
  keywords: 'fogao gas botijao inducao cooktop eletrico chaleira ferver agua custo economia tampa panela glp',
  tryIt: 'Mude o preço do botijão e descubra a partir de quanto a indução compensa.',
  presets: [{ name: 'Água do macarrão', values: { L: 3, T0: 22, tp: 'gas', bot: 110, tar: 0.95 } }, { name: 'Macarrão na indução', values: { L: 3, T0: 22, tp: 'ind', bot: 110, tar: 0.95 } }, { name: 'Um café na chaleira', values: { L: 0.3, T0: 22, tp: 'cha', bot: 110, tar: 0.95 } }],
  controls: [rng('L', 'Água para ferver', 0.1, 10, 0.1, 'L', 3), rng('T0', 'Temperatura inicial', 2, 35, 1, '°C', 22), sel('tp', 'Como ferver', [['Gás, panela destampada (40%)', 'gas0'], ['Gás, panela com tampa (50%)', 'gas'], ['Resistência elétrica (70%)', 'ele'], ['Indução (85%)', 'ind'], ['Chaleira elétrica (90%)', 'cha']], 'gas'), rng('bot', 'Preço do botijão de 13 kg', 60, 200, 1, 'R$', 110), rng('tar', 'Tarifa de energia', 0.3, 1.6, 0.01, 'R$/kWh', 0.95)],
  compute(v) {
    const T = { gas0: [0.4, 2300, 1], gas: [0.5, 2300, 1], ele: [0.7, 1500, 0], ind: [0.85, 2000, 0], cha: [0.9, 1500, 0] }, Q = v.L * PHYS.cWater * (100 - v.T0), kg = v.bot / 13 / 12.8, cost = k => Q / T[k][0] / 3.6e6 * (T[k][2] ? kg : v.tar), [ef, P, gas] = T[v.tp], E = Q / ef, c = cost(v.tp), t = E / P, best = Object.keys(T).reduce((a, b) => cost(b) < cost(a) ? b : a), nm = { gas0: 'gás sem tampa', gas: 'gás com tampa', ele: 'resistência elétrica', ind: 'indução', cha: 'chaleira elétrica' };
    return {
      results: [{ label: 'Custo para ferver', value: fmtBRL(c), raw: c, unit: 'R$', sub: `Todo dia, por um mês: ${fmtBRL(c * 30)}`, primary: true }, res('Tempo até ferver', t / 60, 'min', 1, `Com ${fmtNum(P, 0)} W de potência`), res('Energia usada', E / 3.6e6, 'kWh', 3, gas ? `${fmtNum(E / 46e6 * 1000, 0)} g de gás` : 'Da tomada'), res('Vai para a cozinha', (1 - ef) * 100, '%', 0, 'Calor que não entra na água')],
      scale: best === v.tp ? 'Com esses preços, você já escolheu a opção <strong>mais barata</strong>.' : `Com esses preços, o mais barato é <strong>${nm[best]}</strong>: ${fmtBRL(cost(best))} por fervura.`,
      simple: 'No gás, boa parte do calor <strong>foge pelos lados da panela</strong>. Na indução, a própria panela esquenta. E a tampa é o truque mais barato de todos: segura o vapor e economiza na hora.',
      tech: { formula: 'Q = m · c · (100 − T₀)\nE = Q / η\nCusto = E · preço', steps: `Q = ${v.L} × 4186 × ${100 - v.T0} = ${fmtNum(Q / 1000, 0)} kJ\nE = ${fmtNum(Q / 1000, 0)} / ${ef} = ${fmtNum(E / 1000, 0)} kJ = ${fmtNum(E / 3.6e6, 3)} kWh\nPreço: ${fmtBRL(gas ? kg : v.tar)} por kWh`, consts: ['GLP: 46 MJ/kg = 12,8 kWh/kg', 'Rendimentos médios'] },
      expert: 'O rendimento do queimador atmosférico depende da distância à panela, da vazão e do diâmetro do fundo (testes no Brasil exigem acima de ~60% em condição de ensaio, com panela grande e tampada; em casa cai para 40–50%). Em energia primária a comparação muda: numa rede térmica, 1 kWh elétrico gasta ~2,5 kWh de combustível; na rede brasileira, majoritariamente renovável, a indução emite bem menos CO₂. Em altitude a água ferve abaixo de 100 °C, o que reduz Q.',
      anim: { t, ef, gas, tp: v.tp }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    const cx = w * 0.46, gy = h - 66, pw = Math.min(190, w * 0.44), ph = h * 0.32, py = gy - ph - 14, p = (t * 0.09) % 1.25, T = Math.min(1, p); ctx.fillStyle = '#334155'; ctx.fillRect(0, gy + 14, w, h); ctx.fillStyle = '#1e293b'; ctx.fillRect(cx - pw * 0.75, gy + 6, pw * 1.5, 12);
    if (d.gas) for (let i = 0; i < 11; i++) { const x = cx - pw * 0.52 + i * pw * 0.104, H = 15 + 5 * Math.sin(t * 13 + i * 2), o = Math.abs(i - 5) / 5; ctx.fillStyle = `rgba(59,130,246,${0.9 - o * 0.2})`; ctx.beginPath(); ctx.moveTo(x - 6, gy + 6); ctx.quadraticCurveTo(x + (i - 5) * 1.4, gy + 6 - H * 1.5, x + 6, gy + 6); ctx.fill(); }
    else if (d.tp === 'ind') { for (let i = 0; i < 4; i++) { ctx.strokeStyle = `rgba(250,204,21,${0.35 + 0.35 * Math.sin(t * 9 + i)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(cx, gy - 1, pw * (0.12 + i * 0.1), 4 + i * 1.6, 0, 0, 7); ctx.stroke(); } } else { ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(cx - pw * 0.45, gy); ctx.lineTo(cx + pw * 0.45, gy); ctx.stroke(); }
    ctx.fillStyle = `rgb(${Math.round(56 + 150 * T)},${Math.round(150 - 20 * T)},${Math.round(240 - 100 * T)})`; ctx.fillRect(cx - pw / 2 + 5, py + ph * 0.25, pw - 10, ph * 0.75 - 4); ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(cx - pw / 2, py); ctx.lineTo(cx - pw / 2, py + ph); ctx.lineTo(cx + pw / 2, py + ph); ctx.lineTo(cx + pw / 2, py); ctx.stroke(); ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(cx + pw / 2, py + 14); ctx.lineTo(Math.min(w - 8, cx + pw / 2 + 54), py + 8); ctx.stroke();
    const nb = Math.round(T * T * 26); for (let i = 0; i < nb; i++) { const q = (t * (0.6 + (i % 5) * 0.12) + i * 0.37) % 1; ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.arc(cx - pw * 0.42 + ((i * 0.618) % 1) * pw * 0.84, py + ph - 8 - q * ph * 0.66, 2 + q * 4 * T, 0, 7); ctx.fill(); }
    if (d.tp === 'gas0') for (let i = 0; i < 7; i++) { const q = (t * 0.4 + i / 7) % 1; ctx.fillStyle = `rgba(226,232,240,${0.3 * T * (1 - q)})`; ctx.beginPath(); ctx.arc(cx - pw * 0.35 + i * pw * 0.115 + Math.sin(t * 2 + i) * 6, py - q * h * 0.25, 7 + 11 * q, 0, 7); ctx.fill(); } else { ctx.fillStyle = '#94a3b8'; ctx.beginPath(); ctx.roundRect(cx - pw / 2 - 6, py - 9 - (T > 0.96 ? Math.abs(Math.sin(t * 16)) * 3 : 0), pw + 12, 9, 4); ctx.fill(); ctx.beginPath(); ctx.arc(cx, py - 14, 6, 0, 7); ctx.fill(); }
    const lost = 1 - d.ef; for (let s = -1; s <= 1; s += 2) for (let i = 0; i < Math.round(lost * 10); i++) { const q = (t * 0.5 + i * 0.23) % 1; ctx.fillStyle = `rgba(248,113,113,${0.7 * (1 - q)})`; ctx.beginPath(); ctx.arc(cx + s * (pw * 0.58 + q * 26), gy - q * ph * 1.2, 4 + 3 * q, 0, 7); ctx.fill(); }
    label(ctx, `${fmtNum(22 + 78 * T, 0)} °C`, 16, 30, T > 0.96 ? '#f87171' : '#fde68a', 18, 'left', 'bold'); label(ctx, `aproveita ${fmtNum(d.ef * 100, 0)}% do calor`, w - 12, 28, '#4ade80', 13, 'right', 'bold');
  }
});

/* ======================= CÉU ======================= */
FV.register({
  id: 'eclipse', cat: 6, level: 1, icon: '🌘', title: 'A Moeda que Tapa a Lua (Eclipse)',
  subtitle: 'Por que a Lua, 400 vezes menor, consegue esconder o Sol inteiro?',
  keywords: 'eclipse lua sol moeda tamanho aparente angulo perspectiva distancia dedo tapar',
  tryIt: 'Afaste a moeda de 1 real até ela ficar do tamanho exato da Lua.',
  presets: [{ name: 'Moeda de R$ 1 no braço esticado', values: { D: 2.7, d: 0.65 } }, { name: 'Moeda do tamanho da Lua', values: { D: 2.7, d: 2.98 } }, { name: 'Dedo mindinho esticado', values: { D: 1.1, d: 0.65 } }, { name: 'Bola de basquete a 27 m', values: { D: 24.3, d: 27 } }],
  controls: [rng('D', 'Tamanho do objeto', 0.2, 100, 0.1, 'cm', 2.7), rng('d', 'Distância até o seu olho', 0.1, 120, 0.01, 'm', 0.65)],
  compute(v) {
    const D = v.D / 100, a = 2 * Math.atan(D / 2 / v.d) * 180 / Math.PI, lua = 0.518, k = a / lua, dl = D / 2 / Math.tan(lua / 2 * Math.PI / 180);
    return {
      aviso: '⚠️ Nunca olhe direto para o Sol, nem num eclipse, sem filtro próprio (vidro de solda nº 14 ou óculos certificados). Teste só com a Lua!',
      results: [res('Tamanho aparente', a, '°', 2, 'O ângulo que o objeto ocupa na sua visão', true), res('Comparado à Lua cheia', k, 'vezes', 2, k >= 1 ? 'Tapa a Lua inteira' : `Tapa ${fmtNum(k * k * 100, 0)}% da Lua`), { label: 'Distância para tapar a Lua certinho', value: fmtLen(dl), raw: dl, unit: 'm', sub: '≈ 110 vezes o tamanho do objeto' }],
      scale: 'O Sol é <strong>400 vezes maior</strong> que a Lua e está <strong>quase 400 vezes mais longe</strong>. Por essa coincidência, os dois parecem do mesmo tamanho e a Lua consegue tapar o Sol certinho.',
      simple: 'Coisa perto parece grande, coisa longe parece pequena. Seu dedinho, com o braço esticado, <strong>esconde a Lua inteira</strong>! Experimente hoje à noite.',
      tech: { formula: 'θ = 2 · arctan(D / 2d)', steps: `θ = 2 × arctan(${fmtNum(D, 4)} / (2 × ${v.d})) = ${fmtNum(a, 3)}°\nLua: 0,518° → razão ${fmtNum(k, 2)}\nd_Lua = ${fmtNum(D, 4)} / (2·tan 0,259°) = ${fmtNum(dl, 2)} m`, consts: ['Lua: 3474 km a 384 400 km', 'Sol: 1 391 400 km a 149,6 milhões de km'] },
      expert: 'O diâmetro angular da Lua varia de 0,49° (apogeu) a 0,56° (perigeu), e o do Sol, de 0,524° a 0,542°: daí existirem eclipses totais e anulares. A sombra (umbra) tem ~375 000 km de comprimento, quase igual à distância da Lua, então a faixa de totalidade tem no máximo ~270 km. As marés afastam a Lua 3,8 cm por ano; em cerca de 600 milhões de anos não haverá mais eclipses totais.',
      anim: { k }
    };
  },
  draw(ctx, w, h, t, d) {
    ctx.fillStyle = '#070b18'; ctx.fillRect(0, 0, w, h); STAR_BG(ctx, w, h); const cx = w * 0.5, cy = h * 0.5, R = Math.min(w, h) * 0.17, r = clamp(d.k * R, 2, Math.max(w, h)), x = cx + Math.sin(t * 0.55) * (R * 1.2 + Math.min(r, w * 0.3)) * (Math.abs(Math.sin(t * 0.55)) > 0.12 ? 1 : 0);
    const g = ctx.createRadialGradient(cx, cy, R * 0.8, cx, cy, R * 2.4); g.addColorStop(0, 'rgba(226,232,240,.35)'); g.addColorStop(1, 'rgba(226,232,240,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R * 2.4, 0, 7); ctx.fill(); ctx.fillStyle = '#e7e5dc'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(120,120,115,.4)'; [[-0.35, -0.3, 0.24], [0.28, -0.1, 0.18], [-0.1, 0.35, 0.28], [0.45, 0.4, 0.12], [0.1, -0.55, 0.13]].forEach(([a, b, c]) => { ctx.beginPath(); ctx.arc(cx + a * R, cy + b * R, c * R, 0, 7); ctx.fill(); });
    ctx.globalAlpha = 0.94; ctx.fillStyle = '#b8892f'; ctx.beginPath(); ctx.arc(x, cy, r, 0, 7); ctx.fill(); ctx.fillStyle = '#cbd5e1'; ctx.beginPath(); ctx.arc(x, cy, r * 0.68, 0, 7); ctx.fill(); if (r > 16) label(ctx, '1', x, cy + r * 0.22, '#475569', Math.round(clamp(r * 0.7, 10, 120)), 'center', 'bold'); ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(2,6,23,.82)'; ctx.beginPath(); ctx.roundRect(10, 10, 204, 30, 8); ctx.fill();
    label(ctx, d.k >= 1 ? 'tapa a Lua inteira' : 'a Lua aparece em volta', 112, 30, d.k >= 1 ? '#fde047' : '#93c5fd', 14, 'center', 'bold');
  }
});
