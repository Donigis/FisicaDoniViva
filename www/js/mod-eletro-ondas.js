/* Física Don Viva — novos módulos: Eletricidade & Magnetismo, Ondas & Óptica. */
'use strict';

FV.register({
  id: 'coulomb', cat: 3, level: 2, icon: '🧲', title: 'Lei de Coulomb & Campo Elétrico',
  subtitle: 'Força entre duas cargas e o mapa de setas do campo elétrico ao redor.',
  keywords: 'coulomb carga eletrica campo eletrico forca atracao repulsao eletrostatica',
  tryIt: 'Inverta o sinal de uma carga: as setas passam a ir de uma para a outra.',
  presets: [
    { name: 'Atração (+5 / −5 µC)', values: { q1: 5, q2: -5, d: 10 } },
    { name: 'Repulsão (+5 / +5 µC)', values: { q1: 5, q2: 5, d: 10 } },
    { name: 'Balão no cabelo', values: { q1: 0.1, q2: -0.1, d: 2 } }
  ],
  controls: [
    { key: 'q1', label: 'Carga 1 (q₁)', type: 'range', min: -20, max: 20, step: 0.1, unit: 'µC', default: 5 },
    { key: 'q2', label: 'Carga 2 (q₂)', type: 'range', min: -20, max: 20, step: 0.1, unit: 'µC', default: -5 },
    { key: 'd', label: 'Distância', type: 'range', min: 0.5, max: 100, step: 0.5, unit: 'cm', default: 10 }
  ],
  compute(v) {
    const q1 = v.q1 * 1e-6, q2 = v.q2 * 1e-6, r = v.d / 100, F = PHYS.k * q1 * q2 / (r * r);
    const U = PHYS.k * q1 * q2 / r, E1 = PHYS.k * Math.abs(q1) / (r * r);
    return {
      results: [res('Força entre as cargas', Math.abs(F), 'N', 2, F < 0 ? 'Atração ⟷' : F > 0 ? 'Repulsão ⟵ ⟶' : 'Nenhuma', true), res('Campo de q₁ na posição de q₂', E1, 'N/C', 2, 'Intensidade'), res('Energia potencial', U, 'J', 3, U < 0 ? 'Sistema ligado' : 'Sistema “empurra”')],
      scale: `Essa força equivale ao peso de <strong>${fmtNum(Math.abs(F) / PHYS.g, 3)} kg</strong>. A força elétrica é ~10³⁶ vezes mais forte que a gravitacional entre dois prótons!`,
      simple: `Cargas iguais se empurram, cargas diferentes se atraem. A força fica 4 vezes mais fraca quando você dobra a distância.`,
      tech: { formula: 'F = k · |q₁·q₂| / r²\nE = k · |q| / r²\nU = k · q₁·q₂ / r', steps: `F = ${fmtNum(PHYS.k, 4)} × ${fmtNum(Math.abs(q1 * q2), 3)} / ${fmtNum(r * r, 4)} = ${fmtNum(Math.abs(F), 4)} N\nE₁ = ${fmtNum(E1, 4)} N/C\nU = ${fmtNum(U, 4)} J`, consts: ['k = 8,988 × 10⁹ N·m²/C²', 'ε₀ = 8,854 × 10⁻¹² F/m'] },
      expert: 'k = 1/(4πε₀). O campo é conservativo, E = −∇V, e obedece à lei de Gauss ∮E·dA = Q_int/ε₀. A superposição linear permite o mapa vetorial mostrado (E₁ + E₂ em cada ponto). Em meios materiais, ε₀ → ε = κε₀ (água: κ ≈ 80, por isso dissolve sais).',
      anim: { q1: v.q1, q2: v.q2, d: v.d }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    const sep = clamp(d.d / 100, 0.1, 1) * w * 0.55 + 40, p1 = { x: w / 2 - sep / 2, y: h / 2, q: d.q1 }, p2 = { x: w / 2 + sep / 2, y: h / 2, q: d.q2 };
    for (let y = 20; y < h; y += 30) for (let x = 20; x < w; x += 30) {
      let ex = 0, ey = 0;
      [p1, p2].forEach(p => { const dx = x - p.x, dy = y - p.y, r2 = dx * dx + dy * dy + 80; const s = p.q / (r2 * Math.sqrt(r2)); ex += s * dx; ey += s * dy; });
      const m = Math.hypot(ex, ey); if (!m) continue;
      const L = 10, a = clamp(Math.log10(m * 1e5 + 1) / 3, 0.1, 1);
      ctx.globalAlpha = a; arrow(ctx, x - ex / m * L / 2, y - ey / m * L / 2, x + ex / m * L / 2, y + ey / m * L / 2, '#fcd34d', 1.2); ctx.globalAlpha = 1;
    }
    [p1, p2].forEach(p => {
      ctx.fillStyle = p.q >= 0 ? '#ef4444' : '#3b82f6'; ctx.beginPath(); ctx.arc(p.x, p.y, 16 + Math.sin(t * 4) * 1.2, 0, 7); ctx.fill();
      label(ctx, p.q >= 0 ? '+' : '−', p.x, p.y + 6, '#fff', 18, 'center', 'bold');
    });
  }
});

FV.register({
  id: 'resistores', cat: 3, level: 2, icon: '🔌', title: 'Associação de Resistores',
  subtitle: 'Série ou paralelo: resistência equivalente, correntes e potências.',
  keywords: 'resistor serie paralelo resistencia equivalente circuito corrente tensao divisor',
  tryIt: 'Coloque os três em paralelo: a resistência total fica menor que a menor delas!',
  presets: [
    { name: 'Pisca-pisca em série', values: { R1: 10, R2: 10, R3: 10, V: 127, modo: 's' } },
    { name: 'Tomadas da casa (paralelo)', values: { R1: 12, R2: 30, R3: 60, V: 127, modo: 'p' } },
    { name: 'Divisor de tensão', values: { R1: 1000, R2: 2000, R3: 0.1, V: 9, modo: 's' } }
  ],
  controls: [
    { key: 'modo', label: 'Ligação', type: 'select', default: 's', options: [{ label: 'Em série', value: 's' }, { label: 'Em paralelo', value: 'p' }] },
    { key: 'R1', label: 'R₁', type: 'range', min: 0.1, max: 5000, step: 0.1, unit: 'Ω', default: 10 },
    { key: 'R2', label: 'R₂', type: 'range', min: 0.1, max: 5000, step: 0.1, unit: 'Ω', default: 20 },
    { key: 'R3', label: 'R₃', type: 'range', min: 0.1, max: 5000, step: 0.1, unit: 'Ω', default: 30 },
    { key: 'V', label: 'Tensão da fonte', type: 'range', min: 1, max: 240, step: 1, unit: 'V', default: 127 }
  ],
  compute(v) {
    const Rs = [v.R1, v.R2, v.R3], ser = v.modo === 's';
    const Req = ser ? Rs.reduce((a, b) => a + b) : 1 / Rs.reduce((a, b) => a + 1 / b, 0), I = v.V / Req, P = v.V * I;
    const parts = Rs.map(R => ser ? { I, V: I * R, P: I * I * R } : { I: v.V / R, V: v.V, P: v.V * v.V / R });
    return {
      results: [res('Resistência equivalente', Req, 'Ω', 2, ser ? 'Soma direta' : 'Menor que a menor', true), res('Corrente total', I, 'A', 3, `Potência total: ${fmtNum(P, 1)} W`), { label: 'Em cada resistor', value: parts.map(p => fmtNum(p.P, 1)).join(' · ') + ' W', sub: parts.map((p, i) => `R${i + 1}: ${fmtNum(p.V, 1)} V/${fmtNum(p.I, 2)} A`).join(' | ') }],
      scale: ser ? 'Em série, se uma lâmpada queimar, <strong>todas apagam</strong> — era assim nos pisca-piscas antigos.' : 'Em paralelo cada aparelho recebe a tensão inteira e funciona independente — é assim que as <strong>tomadas da sua casa</strong> são ligadas.',
      simple: `Em <strong>série</strong> a corrente passa por um resistor depois do outro: fica mais difícil passar. Em <strong>paralelo</strong> ela tem vários caminhos ao mesmo tempo: fica mais fácil!`,
      tech: { formula: 'Série: R_eq = R₁ + R₂ + R₃\nParalelo: 1/R_eq = 1/R₁ + 1/R₂ + 1/R₃\nI = V / R_eq', steps: `R_eq = ${fmtNum(Req, 4)} Ω\nI = ${v.V} / ${fmtNum(Req, 4)} = ${fmtNum(I, 4)} A\nP = ${fmtNum(P, 2)} W`, consts: ['Leis de Kirchhoff: ΣI_nó = 0, ΣV_malha = 0'] },
      expert: 'Os resultados vêm das leis de Kirchhoff (conservação da carga e da energia). Para redes que não são série/paralelo puras (ponte de Wheatstone), use análise nodal G·V = I ou a transformação Δ–Y. Em CA, troque R por impedâncias complexas Z = R + j(ωL − 1/ωC).',
      anim: { ser, I, parts, Rs }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    const l = 50, r = w - 50, top = h * 0.25, bot = h * 0.8;
    ctx.strokeStyle = '#64748b'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(l, bot); ctx.lineTo(l, top); ctx.moveTo(r, top); ctx.lineTo(r, bot); ctx.lineTo(l, bot); ctx.stroke();
    ctx.fillStyle = '#fbbf24'; ctx.fillRect(l - 14, (top + bot) / 2 - 3, 28, 4); ctx.fillRect(l - 8, (top + bot) / 2 + 6, 16, 4);
    const zig = (x1, y, x2, heat) => {
      ctx.strokeStyle = `rgb(${Math.round(148 + heat * 107)},${Math.round(163 - heat * 100)},${Math.round(184 - heat * 150)})`; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x1, y); const n = 8; for (let i = 1; i < n; i++) ctx.lineTo(x1 + (x2 - x1) * i / n, y + (i % 2 ? -8 : 8)); ctx.lineTo(x2, y); ctx.stroke();
    };
    const maxP = Math.max(...d.parts.map(p => p.P), 1e-9);
    if (d.ser) {
      ctx.strokeStyle = '#64748b'; ctx.beginPath(); ctx.moveTo(l, top); ctx.lineTo(r, top); ctx.stroke();
      const seg = (r - l) / 3;
      d.parts.forEach((p, i) => { ctx.fillStyle = '#0b1411'; ctx.fillRect(l + seg * i + 18, top - 12, seg - 36, 24); zig(l + seg * i + 20, top, l + seg * (i + 1) - 20, p.P / maxP); label(ctx, `R${i + 1}`, l + seg * (i + 0.5), top - 18, '#cbd5e1', 11); });
    } else {
      d.parts.forEach((p, i) => {
        const y = top + (bot - top) * 0.75 * i / 2; ctx.strokeStyle = '#64748b'; ctx.beginPath(); ctx.moveTo(l, y); ctx.lineTo(r, y); ctx.stroke();
        ctx.fillStyle = '#0b1411'; ctx.fillRect(w / 2 - 70, y - 12, 140, 24); zig(w / 2 - 60, y, w / 2 + 60, p.P / maxP); label(ctx, `R${i + 1}  ${fmtNum(p.I, 2)} A`, w / 2, y - 16, '#cbd5e1', 11);
      });
    }
    const sp = clamp(d.I * 30, 10, 220); ctx.fillStyle = '#38bdf8';
    for (let i = 0; i < 6; i++) { const yy = bot - ((t * sp + i * (bot - top) / 6) % (bot - top)); ctx.beginPath(); ctx.arc(l, yy, 3.5, 0, 7); ctx.fill(); }
    label(ctx, `I = ${fmtNum(d.I, 3)} A`, w / 2, bot + 24, '#e2e8f0', 12);
  }
});

FV.register({
  id: 'rc', cat: 3, level: 3, icon: '🔋', title: 'Circuito RC (Carga e Descarga)',
  subtitle: 'Constante de tempo τ = RC e a curva exponencial do capacitor.',
  keywords: 'capacitor rc constante de tempo carga descarga exponencial flash filtro',
  tryIt: 'Em 5τ o capacitor está 99,3% carregado. Mude R e veja τ mudar.',
  presets: [
    { name: 'Flash de câmera', values: { R: 1, C: 100, V: 300, modo: 'c' } },
    { name: 'Temporizador 555', values: { R: 100, C: 47, V: 9, modo: 'c' } },
    { name: 'Descarga lenta', values: { R: 470, C: 1000, V: 12, modo: 'd' } }
  ],
  controls: [
    { key: 'modo', label: 'Processo', type: 'select', default: 'c', options: [{ label: 'Carregando', value: 'c' }, { label: 'Descarregando', value: 'd' }] },
    { key: 'R', label: 'Resistência (R)', type: 'range', min: 0.1, max: 1000, step: 0.1, unit: 'kΩ', default: 100 },
    { key: 'C', label: 'Capacitância (C)', type: 'range', min: 0.1, max: 2200, step: 0.1, unit: 'µF', default: 47 },
    { key: 'V', label: 'Tensão da fonte', type: 'range', min: 1, max: 400, step: 1, unit: 'V', default: 9 }
  ],
  compute(v) {
    const R = v.R * 1e3, C = v.C * 1e-6, tau = R * C, Q = C * v.V, E = 0.5 * C * v.V ** 2, I0 = v.V / R;
    return {
      results: [res('Constante de tempo (τ)', tau, 's', 3, `99% em ${fmtNum(tau * Math.log(100), 2)} s`, true), res('Carga máxima', Q * 1e6, 'µC', 2, `Energia: ${fmtNum(E, 3)} J`), res('Corrente inicial', I0 * 1000, 'mA', 3, 'Cai exponencialmente')],
      scale: `Depois de <strong>1τ</strong> o capacitor chega a 63,2%; depois de <strong>5τ</strong> (${fmtTime(5 * tau)}) a 99,3% — na prática, “cheio”.`,
      simple: `Um capacitor é como um balde que guarda carga elétrica. O resistor é uma torneira estreita. No começo enche rápido; quanto mais cheio, mais devagar ele enche.`,
      tech: { formula: v.modo === 'c' ? 'V_C(t) = V₀ (1 − e^(−t/τ))\nI(t) = (V₀/R) e^(−t/τ)\nτ = R·C' : 'V_C(t) = V₀ e^(−t/τ)\nτ = R·C', steps: `τ = ${fmtNum(R, 0)} Ω × ${fmtNum(C, 3)} F = ${fmtNum(tau, 4)} s\nQ = C·V = ${fmtNum(Q, 4)} C\nE = ½CV² = ${fmtNum(E, 4)} J`, consts: ['1 − e⁻¹ ≈ 63,2%'] },
      expert: 'Da malha: V₀ = RI + q/C ⇒ dq/dt + q/(RC) = V₀/R, EDO linear de 1ª ordem. Curiosamente, na carga por fonte constante metade da energia fornecida (CV₀²) é sempre dissipada no resistor, qualquer que seja R. No domínio da frequência, o RC é um filtro passa-baixas com f_c = 1/(2πRC).',
      anim: { tau, modo: v.modo, V: v.V }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    const gx = 50, gy = h - 40, gw = w - 90, gh = h - 90, span = 5;
    ctx.strokeStyle = 'rgba(148,163,184,.4)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(gx, gy - gh); ctx.lineTo(gx, gy); ctx.lineTo(gx + gw, gy); ctx.stroke();
    for (let k = 1; k <= 5; k++) { const x = gx + gw * k / span; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x, gy - gh); ctx.stroke(); ctx.setLineDash([]); label(ctx, `${k}τ`, x, gy + 16, '#94a3b8', 11); }
    const f = x => d.modo === 'c' ? 1 - Math.exp(-x) : Math.exp(-x);
    ctx.strokeStyle = '#fcd34d'; ctx.lineWidth = 2.5; ctx.beginPath();
    for (let i = 0; i <= 200; i++) { const x = span * i / 200; const px = gx + gw * i / 200, py = gy - f(x) * gh; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke();
    const x = (t * 0.8) % (span + 1), xc = Math.min(x, span), yy = gy - f(xc) * gh;
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(gx + gw * xc / span, yy, 5, 0, 7); ctx.fill();
    label(ctx, `V_C = ${fmtNum(f(xc) * d.V, 2)} V  (${fmtNum(f(xc) * 100, 1)}%)`, gx + 10, 26, '#fcd34d', 13, 'left', 'bold');
    label(ctx, `t = ${fmtTime(xc * d.tau)}`, w - 20, 26, '#e2e8f0', 12, 'right');
  }
});

FV.register({
  id: 'lorentz', cat: 3, level: 3, icon: '🌀', title: 'Partícula em Campo Magnético',
  subtitle: 'Força de Lorentz, raio de Larmor e frequência de cíclotron.',
  keywords: 'lorentz campo magnetico particula raio ciclotron eletron proton espectrometro aurora',
  tryIt: 'Troque o elétron pelo próton com o mesmo campo: o raio fica ~1836× maior.',
  presets: [
    { name: 'Elétron num tubo de TV', values: { p: 'e', v: 30, B: 1 } },
    { name: 'Próton em cíclotron', values: { p: 'p', v: 10, B: 1500 } },
    { name: 'Partícula alfa (aurora)', values: { p: 'a', v: 1, B: 0.05 } }
  ],
  controls: [
    { key: 'p', label: 'Partícula', type: 'select', default: 'e', options: [{ label: 'Elétron', value: 'e' }, { label: 'Próton', value: 'p' }, { label: 'Partícula alfa (He²⁺)', value: 'a' }] },
    { key: 'v', label: 'Velocidade', type: 'range', min: 0.01, max: 100, step: 0.01, unit: '×10⁶ m/s', default: 30 },
    { key: 'B', label: 'Campo magnético (B)', type: 'range', min: 0.01, max: 3000, step: 0.01, unit: 'mT', default: 1 }
  ],
  compute(v) {
    const P = { e: { m: PHYS.me, q: PHYS.e, n: 'elétron' }, p: { m: PHYS.mp, q: PHYS.e, n: 'próton' }, a: { m: 6.6446573e-27, q: 2 * PHYS.e, n: 'alfa' } }[v.p];
    const vel = v.v * 1e6, beta = vel / PHYS.c, gam = 1 / Math.sqrt(Math.max(1e-12, 1 - beta * beta)), B = v.B / 1000;
    const r = gam * P.m * vel / (P.q * B), f = P.q * B / (2 * Math.PI * gam * P.m), F = P.q * vel * B;
    return {
      alert: beta > 0.1 ? `A ${fmtNum(beta * 100, 1)}% de c os efeitos relativísticos já aparecem (γ = ${fmtNum(gam, 3)}) e foram incluídos.` : '',
      results: [res('Raio da órbita', r, 'm', 3, fmtLen(r), true), res('Frequência de cíclotron', f, 'Hz', 3, `Período: ${fmtTime(1 / f)}`), res('Força magnética', F, 'N', 3, 'Sempre ⟂ à velocidade')],
      scale: `O ${P.n} dá <strong>${fmtNum(f, 2)} voltas por segundo</strong>. A força magnética não muda o módulo da velocidade — só a direção — por isso ela não realiza trabalho.`,
      simple: `Um ímã empurra partículas carregadas sempre “de lado”. Assim elas andam em círculos! É por isso que as auroras aparecem perto dos polos.`,
      tech: { formula: 'F = q·v·B (v ⟂ B)\nr = γ·m·v / (|q|·B)\nf = |q|·B / (2π·γ·m)', steps: `r = ${fmtNum(gam, 4)} × ${fmtNum(P.m, 4)} × ${fmtNum(vel, 3)} / (${fmtNum(P.q, 4)} × ${fmtNum(B, 4)}) = ${fmtNum(r, 4)} m\nf = ${fmtNum(f, 4)} Hz`, consts: ['m_e = 9,109 × 10⁻³¹ kg', 'm_p = 1,673 × 10⁻²⁷ kg', 'e = 1,602 × 10⁻¹⁹ C'] },
      expert: 'F = q(E + v×B). Com v ⟂ B a trajetória é circular; com componente paralela, helicoidal (passo 2πmv∥/(qB)). A frequência de cíclotron não relativística independe de v — o que permite aceleradores cíclotron com RF fixa; perto de c isso falha (γ cresce) e surgem síncrotrons. Espectrômetros de massa usam r ∝ m/q.',
      anim: { r, f, sign: v.p === 'e' ? -1 : 1 }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    ctx.fillStyle = 'rgba(148,163,184,.35)';
    for (let y = 24; y < h; y += 36) for (let x = 24; x < w; x += 36) { ctx.beginPath(); ctx.moveTo(x - 4, y - 4); ctx.lineTo(x + 4, y + 4); ctx.moveTo(x + 4, y - 4); ctx.lineTo(x - 4, y + 4); ctx.strokeStyle = 'rgba(148,163,184,.3)'; ctx.stroke(); }
    const R = Math.min(w, h) * 0.32, cx = w / 2, cy = h / 2, a = t * 1.6 * d.sign;
    ctx.strokeStyle = 'rgba(214,161,0,.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
    const x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
    arrow(ctx, x, y, x - d.sign * Math.sin(a) * 50, y + d.sign * Math.cos(a) * 50, '#22d3ee', 3);
    arrow(ctx, x, y, x + (cx - x) * 0.35, y + (cy - y) * 0.35, '#f87171', 3);
    ctx.fillStyle = d.sign < 0 ? '#3b82f6' : '#ef4444'; ctx.beginPath(); ctx.arc(x, y, 9, 0, 7); ctx.fill();
    label(ctx, 'B entrando na tela (×)', 16, 22, '#94a3b8', 11, 'left'); label(ctx, `r = ${fmtLen(d.r)}`, w - 16, 22, '#fcd34d', 13, 'right', 'bold');
  }
});

/* ======================= ONDAS & ÓPTICA ======================= */
const NOTES = ['Dó', 'Dó♯', 'Ré', 'Ré♯', 'Mi', 'Fá', 'Fá♯', 'Sol', 'Sol♯', 'Lá', 'Lá♯', 'Si'];
function noteName(f) { const n = Math.round(12 * Math.log2(f / 440)) + 57; const cents = Math.round(1200 * Math.log2(f / (440 * Math.pow(2, (n - 57) / 12)))); return `${NOTES[((n % 12) + 12) % 12]}${Math.floor(n / 12)} ${cents >= 0 ? '+' : ''}${cents} cents`; }

FV.register({
  id: 'cordas', cat: 4, level: 2, icon: '🎸', title: 'Cordas Vibrantes & Notas Musicais',
  subtitle: 'Ondas estacionárias, harmônicos e a nota que o violão toca.',
  keywords: 'corda violao guitarra harmonico onda estacionaria frequencia nota musical tensao',
  tone: v => v.n * Math.sqrt(v.T / (v.mu / 1000)) / (2 * v.L),
  tryIt: 'Aperte a tarraxa (mais tensão) e veja a nota subir. Dobre a tensão: sobe √2.',
  presets: [
    { name: 'Violão — corda Mi (aguda)', values: { L: 0.65, T: 70, mu: 0.4, n: 1 } },
    { name: 'Baixo elétrico — Mi grave', values: { L: 0.864, T: 180, mu: 18, n: 1 } },
    { name: '3º harmônico', values: { L: 0.65, T: 70, mu: 0.4, n: 3 } }
  ],
  controls: [
    { key: 'L', label: 'Comprimento da corda', type: 'range', min: 0.1, max: 2, step: 0.005, unit: 'm', default: 0.65 },
    { key: 'T', label: 'Tensão', type: 'range', min: 5, max: 400, step: 1, unit: 'N', default: 70 },
    { key: 'mu', label: 'Densidade linear', type: 'range', min: 0.1, max: 30, step: 0.05, unit: 'g/m', default: 0.4 },
    { key: 'n', label: 'Harmônico (n)', type: 'range', min: 1, max: 8, step: 1, unit: '', default: 1 }
  ],
  compute(v) {
    const vel = Math.sqrt(v.T / (v.mu / 1000)), f = v.n * vel / (2 * v.L), lam = 2 * v.L / v.n;
    return {
      results: [res('Frequência', f, 'Hz', 1, noteName(f), true), res('Velocidade da onda', vel, 'm/s', 1, 'Na corda'), res('Comprimento de onda', lam, 'm', 3, `${v.n - 1} nó(s) intermediário(s)`)],
      scale: `Essa corda vibra <strong>${fmtNum(f, 0)} vezes por segundo</strong>. Encostando o dedo de leve no meio, você força o 2º harmônico (uma oitava acima).`,
      simple: `A corda vibra presa nas duas pontas, formando “barrigas”. Corda mais curta, mais esticada ou mais fina = som mais agudo!`,
      tech: { formula: 'v = √(T / μ)\nf_n = n · v / (2L)\nλ_n = 2L / n', steps: `v = √(${v.T} / ${fmtNum(v.mu / 1000, 5)}) = ${fmtNum(vel, 2)} m/s\nf = ${v.n} × ${fmtNum(vel, 2)} / (2 × ${v.L}) = ${fmtNum(f, 2)} Hz\nNota: ${noteName(f)}`, consts: ['Lá4 = 440 Hz', 'Semitom = 2^(1/12)'] },
      expert: 'A equação de onda ∂²y/∂t² = (T/μ)∂²y/∂x² com y(0)=y(L)=0 dá modos sen(nπx/L)cos(2πf_n t). O timbre depende das amplitudes dos harmônicos, fixadas pelo ponto onde a corda é tocada (tocar a L/n anula o n-ésimo). Cordas reais têm rigidez e são levemente inarmônicas: f_n ≈ n f₁ √(1 + Bn²).',
      anim: { n: v.n, f }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    const x0 = 40, x1 = w - 40, y = h / 2, A = h * 0.25, om = 2 * Math.PI * clamp(d.f / 200, 0.4, 3);
    ctx.fillStyle = '#94a3b8'; ctx.fillRect(x0 - 6, y - 30, 6, 60); ctx.fillRect(x1, y - 30, 6, 60);
    for (let k = 0; k < 6; k++) {
      const ph = om * t - k * 0.35; ctx.strokeStyle = k ? `rgba(212,61,116,${0.25 - k * 0.04})` : '#f472b6'; ctx.lineWidth = k ? 1.5 : 3;
      ctx.beginPath(); for (let i = 0; i <= 200; i++) { const x = x0 + (x1 - x0) * i / 200; const yy = y + A * Math.sin(d.n * Math.PI * i / 200) * Math.cos(ph); i ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy); } ctx.stroke();
    }
    ctx.fillStyle = '#fcd34d'; for (let k = 1; k < d.n; k++) { ctx.beginPath(); ctx.arc(x0 + (x1 - x0) * k / d.n, y, 4, 0, 7); ctx.fill(); }
    label(ctx, noteName(d.f), w / 2, 30, '#f9a8d4', 15, 'center', 'bold');
  }
});

FV.register({
  id: 'decibeis', cat: 4, level: 1, icon: '🔊', title: 'Barulho em Decibéis (Saúde Auditiva)',
  subtitle: 'Quão alto é um som? E por quanto tempo é seguro escutá-lo?',
  keywords: 'decibel som barulho intensidade audicao fone ouvido show volume db',
  tryIt: 'Afaste-se da caixa de som pela metade da distância: o nível cai 6 dB.',
  presets: [
    { name: 'Conversa (1 m)', values: { P: 0.00001, r: 1 } },
    { name: 'Show de rock (10 m)', values: { P: 10, r: 10 } },
    { name: 'Fone no máximo', values: { P: 0.0004, r: 0.05 } },
    { name: 'Avião a jato (50 m)', values: { P: 10000, r: 50 } }
  ],
  controls: [
    { key: 'P', label: 'Potência sonora da fonte', type: 'range', min: 0.000001, max: 10000, step: 0.000001, unit: 'W', default: 10 },
    { key: 'r', label: 'Sua distância até a fonte', type: 'range', min: 0.05, max: 500, step: 0.05, unit: 'm', default: 10 }
  ],
  compute(v) {
    const I = v.P / (4 * Math.PI * v.r * v.r), dB = 10 * Math.log10(I / 1e-12);
    const safeH = 8 / Math.pow(2, (dB - 85) / 3);
    const ref = [[20, 'Sussurro'], [40, 'Biblioteca'], [60, 'Conversa'], [80, 'Trânsito pesado'], [100, 'Motosserra'], [110, 'Show de rock'], [120, 'Limiar da dor'], [140, 'Jato decolando']];
    const near = ref.reduce((a, b) => Math.abs(b[0] - dB) < Math.abs(a[0] - dB) ? b : a);
    return {
      alert: dB >= 120 ? '⚠️ Acima do limiar da dor: dano auditivo pode ocorrer em segundos.' : '',
      results: [res('Nível sonoro', dB, 'dB', 1, `Parecido com: ${near[1]}`, true), { label: 'Tempo seguro por dia', value: dB <= 85 ? 'Ilimitado' : fmtTime(safeH * 3600), raw: dB <= 85 ? 24 : safeH, unit: 'h', sub: 'Critério NIOSH (85 dB/8 h, troca 3 dB)' }, res('Intensidade', I, 'W/m²', 2, `${fmtNum(I / 1e-12, 2)}× o limiar de audição`)],
      scale: `Cada +10 dB parece <strong>2× mais alto</strong> ao ouvido, mas é <strong>10× mais energia</strong>. Este som tem ${fmtNum(Math.pow(10, (dB - 60) / 10), 2)}× a energia de uma conversa.`,
      simple: `Decibel mede o “volume”. O ouvido é tão sensível que a escala precisa ser especial: 3 dB a mais já é o dobro de energia! Sons muito altos por muito tempo machucam o ouvido para sempre.`,
      tech: { formula: 'I = P / (4πr²)\nβ = 10 · log₁₀(I / I₀)\nt_seguro = 8 h / 2^((β − 85)/3)', steps: `I = ${fmtNum(v.P, 3)} / (4π × ${v.r}²) = ${fmtNum(I, 4)} W/m²\nβ = 10 log(${fmtNum(I, 3)} / 10⁻¹²) = ${fmtNum(dB, 2)} dB`, consts: ['I₀ = 10⁻¹² W/m²', 'Fonte pontual, campo livre'] },
      expert: 'Lei do inverso do quadrado ⇒ −6 dB por dobra de distância (campo livre). Em ambientes fechados, o campo reverberante limita a queda. A percepção de intensidade (sones) segue aproximadamente a lei de Stevens L ∝ I^0,3, daí “+10 dB ≈ 2× mais alto”. As curvas isoaudíveis (ISO 226) mostram que o ouvido é mais sensível perto de 3–4 kHz — motivo da ponderação dB(A).',
      anim: { dB }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    const sx = 70, sy = h / 2;
    ctx.fillStyle = '#475569'; ctx.fillRect(sx - 30, sy - 40, 30, 80); ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(sx - 15, sy, 12, 0, 7); ctx.fill();
    for (let i = 0; i < 6; i++) { const p = (t * 0.7 + i / 6) % 1, r = 20 + p * (w * 0.55); ctx.strokeStyle = `rgba(244,114,182,${(1 - p) * clamp(d.dB / 120, 0.15, 1)})`; ctx.lineWidth = 2 + d.dB / 40; ctx.beginPath(); ctx.arc(sx, sy, r, -0.7, 0.7); ctx.stroke(); }
    const mx = w - 60, mh = h - 60, my = 30, f = clamp(d.dB / 140, 0, 1);
    ctx.fillStyle = '#1e293b'; ctx.fillRect(mx - 14, my, 28, mh);
    const col = d.dB < 70 ? '#22c55e' : d.dB < 85 ? '#eab308' : d.dB < 110 ? '#f97316' : '#ef4444';
    ctx.fillStyle = col; ctx.fillRect(mx - 14, my + mh * (1 - f), 28, mh * f);
    [0, 40, 85, 120, 140].forEach(v => label(ctx, `${v}`, mx - 22, my + mh * (1 - v / 140) + 4, '#94a3b8', 10, 'right'));
    label(ctx, `${fmtNum(d.dB, 0)} dB`, mx, my - 8, col, 14, 'center', 'bold');
  }
});

FV.register({
  id: 'dupla_fenda', cat: 4, level: 3, icon: '🌈', title: 'Dupla Fenda de Young (Interferência)',
  subtitle: 'A luz se comporta como onda: franjas claras e escuras numa tela.',
  keywords: 'dupla fenda young interferencia difracao franjas luz onda laser comprimento',
  tryIt: 'Troque o laser vermelho pelo azul: as franjas ficam mais juntas.',
  presets: [
    { name: 'Laser vermelho', values: { nm: 650, d: 100, a: 20, D: 2 } },
    { name: 'Laser verde', values: { nm: 532, d: 100, a: 20, D: 2 } },
    { name: 'Fendas bem juntas', values: { nm: 650, d: 25, a: 10, D: 1 } }
  ],
  controls: [
    { key: 'nm', label: 'Comprimento de onda (λ)', type: 'range', min: 380, max: 750, step: 1, unit: 'nm', default: 650 },
    { key: 'd', label: 'Distância entre fendas (d)', type: 'range', min: 10, max: 1000, step: 1, unit: 'µm', default: 100 },
    { key: 'a', label: 'Largura de cada fenda (a)', type: 'range', min: 1, max: 200, step: 1, unit: 'µm', default: 20 },
    { key: 'D', label: 'Distância até a tela (D)', type: 'range', min: 0.1, max: 10, step: 0.05, unit: 'm', default: 2 }
  ],
  compute(v) {
    const lam = v.nm * 1e-9, d = v.d * 1e-6, a = v.a * 1e-6, dy = lam * v.D / d, wc = 2 * lam * v.D / a;
    return {
      alert: v.a >= v.d ? 'A largura da fenda deve ser menor que a separação entre elas.' : '',
      results: [res('Espaçamento das franjas', dy * 1000, 'mm', 3, 'Entre máximos vizinhos', true), res('Largura do envelope central', wc * 1000, 'mm', 2, 'Difração de cada fenda'), res('Franjas no envelope', Math.floor(wc / dy), 'franjas', 0, `Ordem ausente: m = ${fmtNum(v.d / v.a, 1)}`)],
      scale: `Medindo Δy com uma régua, você mede um comprimento de onda de <strong>${v.nm} nm</strong> — ${fmtNum(v.nm / 1e5 * 100, 2)}% da espessura de um fio de cabelo — usando só uma trena!`,
      simple: `A luz passa pelas duas fendas e as ondas se encontram. Onde crista encontra crista, fica claro; onde crista encontra vale, elas se apagam. Isso prova que a luz é uma onda!`,
      tech: { formula: 'd · sen θ = m · λ  (máximos)\nΔy = λ · D / d\nI(θ) = I₀ cos²(πd sen θ/λ) · sinc²(πa sen θ/λ)', steps: `Δy = ${fmtNum(lam, 3)} × ${v.D} / ${fmtNum(d, 3)} = ${fmtNum(dy, 4)} m\nEnvelope: 2λD/a = ${fmtNum(wc, 4)} m`, consts: ['Aproximação de Fraunhofer: D ≫ d'] },
      expert: 'O padrão é o produto do fator de interferência de duas fontes coerentes pelo fator de difração de fenda única (transformada de Fourier da abertura). Com fótons enviados um a um, o padrão emerge estatisticamente — o experimento que Feynman chamou de “o único mistério” da mecânica quântica; medir por qual fenda o fóton passou destrói as franjas.',
      anim: { lam, d, a, D: v.D, nm: v.nm, dy }
    };
  },
  draw(ctx, w, h, t, d) {
    ctx.clearRect(0, 0, w, h);
    const col = wavelengthToRGB(d.nm), sx = w * 0.16, scx = w * 0.82;
    ctx.fillStyle = '#334155'; ctx.fillRect(sx - 3, 0, 6, h); ctx.clearRect(sx - 3, h / 2 - 22, 6, 8); ctx.clearRect(sx - 3, h / 2 + 14, 6, 8);
    for (let i = 0; i < 9; i++) { const r = ((t * 40 + i * 30) % 260); ctx.strokeStyle = col; ctx.globalAlpha = 0.35 * (1 - r / 260); [h / 2 - 18, h / 2 + 18].forEach(yy => { ctx.beginPath(); ctx.arc(sx, yy, r, -1.2, 1.2); ctx.stroke(); }); }
    ctx.globalAlpha = 1;
    const ymax = Math.max(d.dy * 6, 2 * d.lam * d.D / d.a * 0.9);
    for (let py = 0; py < h; py++) {
      const y = (py - h / 2) / (h / 2) * ymax, th = Math.atan(y / d.D), s = Math.sin(th);
      const b = Math.PI * d.a * s / d.lam, sinc = b === 0 ? 1 : Math.sin(b) / b, I = Math.cos(Math.PI * d.d * s / d.lam) ** 2 * sinc * sinc;
      ctx.globalAlpha = I; ctx.fillStyle = col; ctx.fillRect(scx, py, 26, 1);
      ctx.globalAlpha = 1; ctx.fillStyle = col; ctx.fillRect(scx + 34 + 0, py, I * (w - scx - 44), 1);
    }
    ctx.globalAlpha = 1; label(ctx, `Δy = ${fmtNum(d.dy * 1000, 2)} mm`, w * 0.48, 22, '#e2e8f0', 13, 'center', 'bold');
  }
});

FV.register({
  id: 'lentes', cat: 4, level: 2, icon: '🔍', title: 'Lentes & Formação de Imagens',
  subtitle: 'Lupa, câmera, projetor ou óculos: onde a imagem se forma e qual o tamanho.',
  keywords: 'lente convergente divergente imagem foco lupa camera oculos gauss aumento optica',
  tryIt: 'Aproxime o objeto para dentro do foco: a imagem vira virtual e ampliada (lupa).',
  presets: [
    { name: 'Lupa', values: { f: 10, p: 6, o: 2 } },
    { name: 'Câmera fotográfica', values: { f: 5, p: 200, o: 40 } },
    { name: 'Projetor', values: { f: 10, p: 11, o: 2 } },
    { name: 'Lente de miopia', values: { f: -25, p: 60, o: 5 } }
  ],
  controls: [
    { key: 'f', label: 'Distância focal (f) — negativa = divergente', type: 'range', min: -50, max: 50, step: 0.5, unit: 'cm', default: 10 },
    { key: 'p', label: 'Distância do objeto (p)', type: 'range', min: 1, max: 300, step: 0.5, unit: 'cm', default: 30 },
    { key: 'o', label: 'Altura do objeto', type: 'range', min: 0.5, max: 50, step: 0.5, unit: 'cm', default: 5 }
  ],
  compute(v) {
    const f = Math.abs(v.f) < 0.5 ? 0.5 : v.f, inf = Math.abs(v.p - f) < 1e-9;
    const q = inf ? Infinity : 1 / (1 / f - 1 / v.p), A = -q / v.p, i = A * v.o;
    const real = q > 0, dioptria = 100 / f;
    return {
      alert: inf ? 'Objeto exatamente no foco: os raios saem paralelos, a imagem vai para o infinito.' : '',
      results: [res('Posição da imagem (q)', q, 'cm', 2, real ? 'Real (projetável numa tela)' : 'Virtual (só vista através da lente)', true), res('Aumento (A)', A, '×', 2, `${Math.abs(A) > 1 ? 'Ampliada' : 'Reduzida'}, ${A < 0 ? 'invertida' : 'direita'}`), res('Vergência', dioptria, 'di', 2, f > 0 ? 'Convergente (+ “graus” de hipermetropia)' : 'Divergente (“graus” de miopia)')],
      scale: `A imagem tem <strong>${fmtNum(Math.abs(i), 1)} cm</strong> de altura. Uma lente de ${fmtNum(dioptria, 1)} dioptrias equivale a óculos de <strong>${fmtNum(dioptria, 1)} “graus”</strong>.`,
      simple: `Lentes curvam a luz. As convergentes juntam os raios num ponto (foco) e podem projetar imagens; as divergentes espalham os raios. Os óculos usam isso para corrigir onde a imagem cai no olho.`,
      tech: { formula: '1/f = 1/p + 1/q  (Gauss)\nA = i/o = −q/p\nV = 1/f (m) em dioptrias', steps: `1/q = 1/${f} − 1/${v.p} ⇒ q = ${fmtNum(q, 3)} cm\nA = −${fmtNum(q, 3)}/${v.p} = ${fmtNum(A, 3)}\ni = ${fmtNum(i, 3)} cm`, consts: ['Convenção: real > 0, virtual < 0'] },
      expert: 'A equação de Gauss é a aproximação paraxial (sen θ ≈ θ) para lentes delgadas; f vem da equação do fabricante 1/f = (n − 1)(1/R₁ − 1/R₂). Fora da aproximação surgem aberrações esférica, coma, astigmatismo e a cromática (n depende de λ), corrigida por dupletos acromáticos. No formalismo matricial (ABCD) sistemas complexos são produtos de matrizes 2×2.',
      anim: { f, p: v.p, q, o: v.o, i }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    const cx = w / 2, ax = h / 2, span = Math.max(d.p * 1.15, Math.abs(d.f) * 2.4, isFinite(d.q) ? Math.abs(d.q) * 1.1 : 0, 10);
    const sc = (w / 2 - 20) / span, vs = Math.min((h / 2 - 20) / Math.max(d.o, isFinite(d.i) ? Math.abs(d.i) : 0, 1), sc * 4);
    ctx.strokeStyle = 'rgba(148,163,184,.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, ax); ctx.lineTo(w, ax); ctx.stroke();
    ctx.strokeStyle = '#93c5fd'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx, ax - h * 0.42); ctx.lineTo(cx, ax + h * 0.42); ctx.stroke();
    const tip = d.f > 0 ? 1 : -1; [[ax - h * 0.42, -1], [ax + h * 0.42, 1]].forEach(([y, s]) => { ctx.beginPath(); ctx.moveTo(cx - 8, y - s * 8 * tip); ctx.lineTo(cx, y); ctx.lineTo(cx + 8, y - s * 8 * tip); ctx.stroke(); });
    [d.f, -d.f].forEach(ff => { ctx.fillStyle = '#fcd34d'; ctx.beginPath(); ctx.arc(cx + ff * sc, ax, 3.5, 0, 7); ctx.fill(); });
    const ox = cx - d.p * sc, oy = ax - d.o * vs;
    arrow(ctx, ox, ax, ox, oy, '#86efac', 3);
    if (isFinite(d.q)) {
      const ix = cx + d.q * sc, iy = ax - d.i * vs;
      ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(251,191,36,.85)';
      ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(cx, oy); ctx.lineTo(cx + (w) * 1, oy + (ax - oy) / (d.f * sc) * w); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(cx + (cx - ox) * 3, ax + (ax - oy) * 3); ctx.stroke();
      if (d.q < 0) { ctx.setLineDash([4, 4]); ctx.strokeStyle = 'rgba(251,191,36,.45)'; ctx.beginPath(); ctx.moveTo(cx, oy); ctx.lineTo(ix, iy); ctx.moveTo(ox, oy); ctx.lineTo(ix, iy); ctx.stroke(); ctx.setLineDash([]); }
      ctx.globalAlpha = d.q > 0 ? 1 : 0.55; arrow(ctx, ix, ax, ix, iy, '#f472b6', 3); ctx.globalAlpha = 1;
      label(ctx, d.q > 0 ? 'imagem real' : 'imagem virtual', ix, iy + (d.i > 0 ? -8 : 16), '#f9a8d4', 11);
    }
    label(ctx, 'objeto', ox, oy - 8, '#86efac', 11); label(ctx, 'F', cx + d.f * sc, ax + 16, '#fcd34d', 11);
  }
});
