/* Física Don Viva — novos módulos: Dia a Dia e Mecânica. */
'use strict';
const G_OPTS = [
  { label: 'Terra (9,81 m/s²)', value: 9.81 }, { label: 'Lua (1,62 m/s²)', value: 1.62 },
  { label: 'Marte (3,72 m/s²)', value: 3.72 }, { label: 'Júpiter (24,79 m/s²)', value: 24.79 }
];

/* ======================= DIA A DIA ======================= */
FV.register({
  id: 'viagem', cat: 1, level: 1, icon: '🛣️', title: 'Planejador de Viagem (Velocidade Média)',
  subtitle: 'Quanto tempo e quanto combustível uma viagem de carro vai gastar?',
  keywords: 'viagem velocidade media tempo combustivel gasolina estrada carro distancia',
  tryIt: 'Compare ir a 100 km/h e a 120 km/h: quanto tempo você realmente ganha?',
  presets: [
    { name: 'São Paulo → Rio (430 km)', values: { dist: 430, vel: 90, paradas: 30, consumo: 12, preco: 6.1 } },
    { name: 'Ida à praia (80 km)', values: { dist: 80, vel: 70, paradas: 0, consumo: 11, preco: 6.1 } },
    { name: 'Viagem longa (1200 km)', values: { dist: 1200, vel: 95, paradas: 180, consumo: 13, preco: 6.1 } }
  ],
  controls: [
    { key: 'dist', label: 'Distância', type: 'range', min: 1, max: 3000, step: 1, unit: 'km', default: 430 },
    { key: 'vel', label: 'Velocidade média ao dirigir', type: 'range', min: 10, max: 130, step: 1, unit: 'km/h', default: 90 },
    { key: 'paradas', label: 'Tempo total de paradas', type: 'range', min: 0, max: 600, step: 5, unit: 'min', default: 30 },
    { key: 'consumo', label: 'Consumo do carro', type: 'range', min: 4, max: 25, step: 0.5, unit: 'km/L', default: 12 },
    { key: 'preco', label: 'Preço do combustível', type: 'range', min: 3, max: 10, step: 0.05, unit: 'R$/L', default: 6.1 }
  ],
  compute(v) {
    const tDir = v.dist / v.vel, tTot = tDir + v.paradas / 60;
    const litros = v.dist / v.consumo, custo = litros * v.preco, vm = v.dist / tTot;
    const ganho = v.dist / v.vel - v.dist / Math.min(130, v.vel + 20);
    const hm = h => `${Math.floor(h)} h ${String(Math.round((h % 1) * 60)).padStart(2, '0')} min`;
    return {
      results: [
        { label: 'Tempo total', value: hm(tTot), raw: tTot, unit: 'h', sub: `${hm(tDir)} dirigindo`, primary: true },
        { label: 'Combustível', value: fmtBRL(custo), raw: custo, unit: 'R$', sub: `${fmtNum(litros, 1)} litros` },
        res('Velocidade média real', vm, 'km/h', 1, 'Contando as paradas')
      ],
      scale: `Andar 20 km/h mais rápido economizaria só <strong>${Math.round(ganho * 60)} minutos</strong> — e aumenta a energia cinética do carro em ${fmtNum(((v.vel + 20) ** 2 / v.vel ** 2 - 1) * 100, 0)}%, tornando uma batida bem mais grave.`,
      simple: `<strong>Velocidade média</strong> é a distância dividida pelo tempo total. As paradas contam! Por isso a média real fica abaixo da velocidade do velocímetro.`,
      tech: {
        formula: 'v_m = Δs / Δt\nΔt = Δs / v + t_paradas\nV_comb = Δs / consumo',
        steps: `Δt_dirigindo = ${v.dist} / ${v.vel} = ${fmtNum(tDir, 2)} h\nΔt_total = ${fmtNum(tDir, 2)} + ${v.paradas}/60 = ${fmtNum(tTot, 2)} h\nv_m = ${v.dist} / ${fmtNum(tTot, 2)} = ${fmtNum(vm, 1)} km/h\nCombustível = ${v.dist}/${v.consumo} = ${fmtNum(litros, 1)} L → ${fmtBRL(custo)}`,
        consts: ['1 h = 60 min']
      },
      expert: 'A velocidade média é a média temporal da velocidade, ⟨v⟩ = (1/Δt)∫v dt, e não a média aritmética das velocidades: ir a 60 e voltar a 120 km/h dá média de 80 km/h (média harmônica). O consumo real cresce com v² acima de ~80 km/h, pois o arrasto aerodinâmico F = ½ρC_dAv² domina; a potência de arrasto cresce com v³.',
      anim: { vel: v.vel, dist: v.dist }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    const y = h * 0.58, x0 = 40, x1 = w - 40;
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 26; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x0, y); ctx.bezierCurveTo(w * 0.35, y - 60, w * 0.6, y + 60, x1, y); ctx.stroke();
    ctx.lineCap = 'butt'; ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 2; ctx.setLineDash([10, 10]);
    ctx.beginPath(); ctx.moveTo(x0, y); ctx.bezierCurveTo(w * 0.35, y - 60, w * 0.6, y + 60, x1, y); ctx.stroke(); ctx.setLineDash([]);
    const p = (t * d.vel / 400) % 1;
    const bz = (a, b, c, e, s) => (1 - s) ** 3 * a + 3 * (1 - s) ** 2 * s * b + 3 * (1 - s) * s * s * c + s ** 3 * e;
    const cx = bz(x0, w * 0.35, w * 0.6, x1, p), cy = bz(y, y - 60, y + 60, y, p);
    ctx.fillStyle = '#e8772e'; ctx.beginPath(); ctx.arc(cx, cy, 10, 0, 7); ctx.fill();
    ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.arc(x0, y, 7, 0, 7); ctx.arc(x1, y, 7, 0, 7); ctx.fill();
    label(ctx, 'Saída', x0, y + 34, '#94a3b8'); label(ctx, `${fmtNum(d.dist, 0)} km`, x1 - 10, y + 34, '#94a3b8');
    label(ctx, `${fmtNum(p * d.dist, 0)} km percorridos`, w / 2, 30, '#fbbf24', 14, 'center', 'bold');
  }
});

FV.register({
  id: 'escada', cat: 1, level: 1, icon: '🧗', title: 'Subindo Escadas (Trabalho & Potência)',
  subtitle: 'Quanta energia e potência seu corpo produz ao subir andares?',
  keywords: 'escada trabalho potencia energia calorias corpo humano andar watts exercicio',
  tryIt: 'Suba 10 andares em 1 minuto: você vira uma lâmpada de quantos watts?',
  presets: [
    { name: 'Criança, 3 andares', values: { massa: 30, andares: 3, tempo: 40 } },
    { name: 'Adulto, 10 andares', values: { massa: 70, andares: 10, tempo: 120 } },
    { name: 'Corrida no Empire State', values: { massa: 70, andares: 86, tempo: 600 } }
  ],
  controls: [
    { key: 'massa', label: 'Sua massa', type: 'range', min: 15, max: 150, step: 1, unit: 'kg', default: 70 },
    { key: 'andares', label: 'Andares (≈ 3 m cada)', type: 'range', min: 1, max: 100, step: 1, unit: 'andares', default: 10 },
    { key: 'tempo', label: 'Tempo de subida', type: 'range', min: 5, max: 1800, step: 5, unit: 's', default: 120 }
  ],
  compute(v) {
    const hgt = v.andares * 3, W = v.massa * PHYS.g * hgt, P = W / v.tempo;
    const kcal = W / 0.25 / 4184;
    return {
      results: [res('Potência útil', P, 'W', 0, `${fmtNum(P / 735.5, 2)} cavalo-vapor`, true), res('Trabalho (energia)', W / 1000, 'kJ', 1, `${fmtNum(hgt, 0)} m de altura`), res('Calorias gastas', kcal, 'kcal', 1, 'Músculo ~25% eficiente')],
      scale: `Durante a subida você produz a potência de <strong>${Math.max(1, Math.round(P / 9))} lâmpadas LED</strong>. As ${fmtNum(kcal, 0)} kcal equivalem a <strong>${fmtNum(kcal / 4, 0)} gramas de açúcar</strong>.`,
      simple: `Para subir, seus músculos levantam todo o seu peso. <strong>Trabalho</strong> é força × altura. <strong>Potência</strong> é a rapidez com que você faz esse trabalho: subir correndo exige mais potência, mas o trabalho é o mesmo!`,
      tech: { formula: 'W = m · g · h\nP = W / Δt\nE_corpo = W / η  (η ≈ 0,25)', steps: `h = ${v.andares} × 3 = ${hgt} m\nW = ${v.massa} × ${PHYS.g} × ${hgt} = ${fmtNum(W, 0)} J\nP = ${fmtNum(W, 0)} / ${v.tempo} = ${fmtNum(P, 1)} W\nE_corpo = ${fmtNum(W, 0)} / 0,25 / 4184 = ${fmtNum(kcal, 1)} kcal`, consts: [`g = ${PHYS.g} m/s²`, '1 kcal = 4184 J', '1 cv = 735,5 W'] },
      expert: 'O trabalho contra a gravidade é independente do caminho (força conservativa): W = ΔEp. A eficiência metabólica bruta do músculo esquelético é ~20–25%; o restante vira calor. Atletas sustentam ~400 W por uma hora e picos &gt; 1500 W em segundos. Custo metabólico de subir escada ≈ 8–9 MET.',
      anim: { frac: hgt, P }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    const n = 8, sw = (w - 80) / n, sh = (h - 80) / n;
    ctx.fillStyle = '#334155';
    for (let i = 0; i < n; i++) ctx.fillRect(40 + i * sw, h - 40 - (i + 1) * sh, w - 80 - i * sw, sh);
    const p = (t * clamp(d.P / 300, 0.15, 2) * 0.3) % 1, k = p * n;
    const px = 40 + k * sw + sw * 0.4, py = h - 40 - Math.ceil(k + 0.001) * sh;
    ctx.strokeStyle = '#e8772e'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(px, py - 44, 8, 0, 7); ctx.stroke();
    const sw2 = Math.sin(t * 10) * 7;
    ctx.beginPath(); ctx.moveTo(px, py - 36); ctx.lineTo(px, py - 16); ctx.lineTo(px - 6 + sw2, py); ctx.moveTo(px, py - 16); ctx.lineTo(px + 6 - sw2, py);
    ctx.moveTo(px, py - 30); ctx.lineTo(px + 10, py - 22 + sw2 / 2); ctx.stroke(); ctx.lineCap = 'butt';
    label(ctx, `${fmtNum(d.P, 0)} W`, w - 70, 34, '#fbbf24', 16, 'center', 'bold');
  }
});

FV.register({
  id: 'quique', cat: 1, level: 1, icon: '🏀', title: 'Bola Quicando (Restituição)',
  subtitle: 'Por que cada quique é mais baixo? Quantos pulos até a bola parar?',
  keywords: 'bola quique pulo restituicao energia colisao basquete tenis superbola chao',
  tryIt: 'Troque a superbola pela massinha e compare quantos quiques acontecem.',
  presets: [
    { name: 'Basquete de 1,8 m', values: { h0: 1.8, e: 0.78 } },
    { name: 'Superbola do 2º andar', values: { h0: 6, e: 0.92 } },
    { name: 'Bola de tênis 1 m', values: { h0: 1, e: 0.73 } }
  ],
  controls: [
    { key: 'h0', label: 'Altura inicial', type: 'range', min: 0.2, max: 20, step: 0.1, unit: 'm', default: 1.8 },
    { key: 'e', label: 'Tipo de bola (coef. de restituição e)', type: 'select', default: 0.78, options: [
      { label: 'Superbola (e = 0,92)', value: 0.92 }, { label: 'Ping-pong (e = 0,88)', value: 0.88 },
      { label: 'Basquete (e = 0,78)', value: 0.78 }, { label: 'Tênis (e = 0,73)', value: 0.73 },
      { label: 'Futebol (e = 0,65)', value: 0.65 }, { label: 'Massinha (e = 0,15)', value: 0.15 }] }
  ],
  compute(v) {
    const h1 = v.h0 * v.e * v.e;
    const n = Math.max(1, Math.ceil(Math.log(0.01 / v.h0) / (2 * Math.log(v.e))));
    const tTot = Math.sqrt(2 * v.h0 / PHYS.g) * (1 + v.e) / (1 - v.e);
    return {
      results: [res('Altura após 1º quique', h1 * 100, 'cm', 1, `${fmtNum(v.e * v.e * 100, 0)}% da altura anterior`, true), res('Quiques até < 1 cm', n, 'quiques', 0, 'Até praticamente parar'), res('Tempo total pulando', tTot, 's', 2, 'Soma de infinitos quiques (série!)')],
      scale: `A cada quique a bola perde <strong>${fmtNum((1 - v.e * v.e) * 100, 0)}% da energia</strong>, que vira calor e som. Mesmo com infinitos quiques, o tempo total é finito: <strong>${fmtNum(tTot, 1)} s</strong>.`,
      simple: `Quando a bola bate no chão ela amassa um pouquinho e perde energia. Bolas “vivas” como a superbola devolvem quase toda a energia; a massinha quase nada!`,
      tech: { formula: 'h_n = h₀ · e^(2n)\nt_total = √(2h₀/g) · (1 + e)/(1 − e)', steps: `h₁ = ${v.h0} × ${v.e}² = ${fmtNum(h1, 3)} m\nn = ⌈ln(0,01/${v.h0}) / (2 ln ${v.e})⌉ = ${n}\nt = √(2·${v.h0}/${PHYS.g}) · ${fmtNum(1 + v.e, 2)}/${fmtNum(1 - v.e, 2)} = ${fmtNum(tTot, 3)} s`, consts: [`g = ${PHYS.g} m/s²`, 'e = v_depois / v_antes'] },
      expert: 'O tempo total é uma série geométrica: t = t₀ + 2t₀(e + e² + …) = t₀(1+e)/(1−e) — um “paradoxo de Zenão” físico com infinitos quiques em tempo finito. Na prática e depende da velocidade de impacto (e cai em impactos fortes) e o modelo de contato de Hertz dá o tempo de contato ∝ v^(−1/5).',
      anim: { h0: v.h0, e: v.e }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    const ground = h - 30, top = 30, sc = (ground - top - 12) / d.h0;
    if (!d.s || d.s.e !== d.e) d.s = { e: d.e, y: d.h0, v: 0, lt: t, trail: [] };
    const s = d.s; let dt = Math.min(0.05, Math.max(0, t - s.lt)); s.lt = t;
    const g = PHYS.g * Math.max(1, d.h0 / 3);
    while (dt > 0) { const st = Math.min(dt, 0.004); s.v -= g * st; s.y += s.v * st; if (s.y < 0) { s.y = 0; s.v = -s.v * d.e; } dt -= st; }
    if (Math.abs(s.v) < 0.05 && s.y < 0.005) { s.y = d.h0; s.v = 0; s.trail = []; }
    const bx = w * 0.5, by = ground - 12 - s.y * sc;
    s.trail.push(by); if (s.trail.length > 120) s.trail.shift();
    ctx.strokeStyle = 'rgba(232,119,46,.35)'; ctx.lineWidth = 2; ctx.beginPath();
    s.trail.forEach((yy, i) => { const xx = bx - (s.trail.length - i) * 2.5; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }); ctx.stroke();
    ctx.fillStyle = '#334155'; ctx.fillRect(0, ground, w, h - ground);
    ctx.fillStyle = '#e8772e'; ctx.beginPath(); ctx.arc(bx, by, 12, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(148,163,184,.4)'; ctx.setLineDash([4, 4]);
    for (let k = 0; k < 4; k++) { const hy = ground - 12 - d.h0 * Math.pow(d.e, 2 * k) * sc; ctx.beginPath(); ctx.moveTo(w * 0.7, hy); ctx.lineTo(w - 20, hy); ctx.stroke(); label(ctx, `${fmtNum(d.h0 * Math.pow(d.e, 2 * k), 2)} m`, w - 24, hy - 4, '#94a3b8', 11, 'right'); }
    ctx.setLineDash([]);
  }
});

FV.register({
  id: 'sombra', cat: 1, level: 1, icon: '🌳', title: 'Medir Altura pela Sombra',
  subtitle: 'Descubra a altura de árvores e prédios usando só a sua sombra e uma trena.',
  keywords: 'sombra sol altura arvore predio luz triangulo semelhanca tales angulo',
  tryIt: 'Meça sua sombra no pátio da escola e descubra a altura do prédio!',
  presets: [
    { name: 'Árvore no fim da tarde', values: { hp: 1.6, sp: 2.4, sa: 18 } },
    { name: 'Prédio ao meio-dia', values: { hp: 1.7, sp: 0.6, sa: 11 } },
    { name: 'Pirâmide de Tales', values: { hp: 1.7, sp: 1.85, sa: 160 } }
  ],
  controls: [
    { key: 'hp', label: 'Sua altura', type: 'range', min: 0.5, max: 2.2, step: 0.01, unit: 'm', default: 1.6 },
    { key: 'sp', label: 'Sua sombra', type: 'range', min: 0.1, max: 10, step: 0.05, unit: 'm', default: 2.4 },
    { key: 'sa', label: 'Sombra do objeto', type: 'range', min: 0.5, max: 200, step: 0.5, unit: 'm', default: 18 }
  ],
  compute(v) {
    const H = v.hp * v.sa / v.sp, ang = Math.atan(v.hp / v.sp) * 180 / Math.PI;
    return {
      results: [res('Altura do objeto', H, 'm', 2, `≈ ${Math.max(1, Math.round(H / 3))} andares`, true), res('Altura do Sol no céu', ang, '°', 1, ang > 60 ? 'Perto do meio-dia' : ang < 25 ? 'Sol baixo (manhã/tarde)' : 'Meio da manhã/tarde'), res('Razão altura/sombra', v.hp / v.sp, '', 3, 'Igual para tudo ao seu redor')],
      scale: `Por volta de 600 a.C., Tales de Mileto teria medido a Grande Pirâmide exatamente assim. O objeto tem a altura de <strong>${fmtNum(H / 1.6, 1)} pessoas</strong> empilhadas.`,
      simple: `Os raios de Sol chegam paralelos. Então você e a árvore formam triângulos com o mesmo formato: se sua sombra é o dobro da sua altura, a sombra da árvore também é o dobro da altura dela!`,
      tech: { formula: 'H / S = h / s  (triângulos semelhantes)\nH = h · S / s\nα = arctan(h / s)', steps: `H = ${v.hp} × ${v.sa} / ${v.sp} = ${fmtNum(H, 3)} m\nα = arctan(${v.hp}/${v.sp}) = ${fmtNum(ang, 2)}°`, consts: ['Raios solares ≈ paralelos (Sol a 1 UA)'] },
      expert: 'Supõe propagação retilínea, raios paralelos (o Sol subtende 0,53°, o que cria penumbra de largura ≈ S·0,0093) e solo horizontal. Eratóstenes usou a mesma geometria (diferença de 7,2° entre Siena e Alexandria) para estimar a circunferência da Terra em ~40 000 km.',
      anim: { hp: v.hp, sp: v.sp, sa: v.sa, H }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    const g = h - 40, sc = Math.min((w - 120) / (d.sa + d.sp + 4), (g - 60) / Math.max(d.H, d.hp));
    const tx = 50, px = tx + d.sa * sc + 30;
    ctx.fillStyle = '#334155'; ctx.fillRect(0, g, w, h - g);
    ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(tx, g, d.sa * sc, 6); ctx.fillRect(px, g, d.sp * sc, 6);
    ctx.fillStyle = '#7c4a1e'; ctx.fillRect(tx - 4, g - d.H * sc * 0.4, 8, d.H * sc * 0.4);
    ctx.fillStyle = '#2f9e55'; ctx.beginPath(); ctx.ellipse(tx, g - d.H * sc * 0.68, Math.max(8, d.H * sc * 0.22), d.H * sc * 0.32, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#e8772e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px, g); ctx.lineTo(px, g - d.hp * sc); ctx.stroke();
    ctx.beginPath(); ctx.arc(px, g - d.hp * sc - 4, 4, 0, 7); ctx.stroke();
    ctx.strokeStyle = 'rgba(253,224,71,.55)'; ctx.lineWidth = 1.5; ctx.setLineDash([6, 5]);
    ctx.beginPath(); ctx.moveTo(tx, g - d.H * sc); ctx.lineTo(tx + d.sa * sc, g); ctx.moveTo(px, g - d.hp * sc); ctx.lineTo(px + d.sp * sc, g); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(w - 40, 40, 16 + Math.sin(t * 2) * 1.5, 0, 7); ctx.fill();
    label(ctx, `${fmtNum(d.H, 1)} m`, tx + 8, Math.max(16, g - d.H * sc - 8), '#86efac', 12, 'left', 'bold');
  }
});

/* ======================= MECÂNICA ======================= */
FV.register({
  id: 'mruv', cat: 2, level: 1, icon: '🏎️', title: 'MRU & MRUV — Movimento Acelerado',
  subtitle: 'Posição e velocidade de um carro que acelera ou freia. As marcas mostram cada segundo.',
  keywords: 'mru mruv aceleracao velocidade posicao torricelli cinematica movimento uniforme',
  tryIt: 'Coloque aceleração zero (MRU): as marcas ficam igualmente espaçadas.',
  presets: [
    { name: 'MRU a 20 m/s', values: { v0: 20, a: 0, t: 8 } },
    { name: 'Arrancada 0–100', values: { v0: 0, a: 3.5, t: 8 } },
    { name: 'Frenagem', values: { v0: 30, a: -6, t: 5 } },
    { name: 'Volta para trás', values: { v0: 10, a: -4, t: 6 } }
  ],
  controls: [
    { key: 'v0', label: 'Velocidade inicial (v₀)', type: 'range', min: -20, max: 50, step: 0.5, unit: 'm/s', default: 0 },
    { key: 'a', label: 'Aceleração (a)', type: 'range', min: -10, max: 10, step: 0.1, unit: 'm/s²', default: 3.5 },
    { key: 't', label: 'Tempo (t)', type: 'range', min: 0.5, max: 30, step: 0.5, unit: 's', default: 8 }
  ],
  compute(v) {
    const s = v.v0 * v.t + 0.5 * v.a * v.t ** 2, vf = v.v0 + v.a * v.t;
    const tStop = v.a !== 0 ? -v.v0 / v.a : -1;
    return {
      results: [res('Deslocamento (Δs)', s, 'm', 1, `Média: ${fmtNum(s / v.t, 1)} m/s`, true), res('Velocidade final', vf, 'm/s', 1, `${fmtNum(vf * 3.6, 0)} km/h`), res('Velocidade final (km/h)', vf * 3.6, 'km/h', 0, tStop > 0 && tStop < v.t ? `Inverteu o sentido em t = ${fmtNum(tStop, 2)} s` : 'Sem inversão de sentido')],
      scale: `Em ${v.t} s o carro anda <strong>${fmtNum(Math.abs(s), 0)} m</strong> — ${fmtNum(Math.abs(s) / 100, 2)} campos de futebol.`,
      simple: `Se a velocidade não muda, o carro anda distâncias iguais a cada segundo (MRU). Se acelera, cada segundo ele anda <strong>mais</strong> que no anterior — veja as marcas se afastando!`,
      tech: { formula: 's = s₀ + v₀t + ½at²\nv = v₀ + at\nv² = v₀² + 2aΔs  (Torricelli)', steps: `Δs = ${v.v0}·${v.t} + ½·${v.a}·${v.t}² = ${fmtNum(s, 2)} m\nv = ${v.v0} + ${v.a}·${v.t} = ${fmtNum(vf, 2)} m/s\nVerificação: v² = ${fmtNum(vf * vf, 2)} = ${fmtNum(v.v0 ** 2 + 2 * v.a * s, 2)} ✓`, consts: ['1 m/s = 3,6 km/h'] },
      expert: 'As equações do MRUV são integrais sucessivas de a = cte: v = ∫a dt, s = ∫v dt. A área sob v(t) é o deslocamento; a distância percorrida é ∫|v|dt (diferente se houver inversão de sentido). No gráfico s(t), a concavidade tem o sinal de a.',
      anim: { v0: v.v0, a: v.a, T: v.t }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    const X = tt => d.v0 * tt + 0.5 * d.a * tt * tt;
    let mn = 0, mx = 0; for (let i = 0; i <= 60; i++) { const x = X(d.T * i / 60); mn = Math.min(mn, x); mx = Math.max(mx, x); }
    const span = Math.max(1, mx - mn), toX = x => 40 + (x - mn) / span * (w - 80), y = h * 0.45;
    ctx.fillStyle = '#334155'; ctx.fillRect(0, y - 22, w, 44);
    for (let k = 0; k <= Math.floor(d.T); k++) { const px = toX(X(k)); ctx.fillStyle = '#fbbf24'; ctx.fillRect(px - 1.5, y + 26, 3, 14); label(ctx, `${k}s`, px, y + 54, '#94a3b8', 10); }
    const tt = (t * d.T / 4) % (d.T * 1.2), tc = Math.min(tt, d.T);
    const cx = toX(X(tc)), vel = d.v0 + d.a * tc;
    ctx.fillStyle = '#1e88d6'; ctx.beginPath(); ctx.roundRect(cx - 20, y - 12, 40, 22, 6); ctx.fill();
    arrow(ctx, cx, y - 26, cx + clamp(vel * 3, -120, 120), y - 26, '#22d3ee', 3);
    label(ctx, `t = ${fmtNum(tc, 1)} s   v = ${fmtNum(vel, 1)} m/s   x = ${fmtNum(X(tc), 1)} m`, w / 2, 28, '#e2e8f0', 13);
    // gráfico v(t)
    const gx = 40, gy = h - 20, gw = w - 80, gh = h * 0.22, vmax = Math.max(Math.abs(d.v0), Math.abs(d.v0 + d.a * d.T), 1);
    ctx.strokeStyle = 'rgba(148,163,184,.4)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(gx, gy - gh / 2); ctx.lineTo(gx + gw, gy - gh / 2); ctx.stroke();
    ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(gx, gy - gh / 2 - d.v0 / vmax * gh / 2); ctx.lineTo(gx + gw, gy - gh / 2 - (d.v0 + d.a * d.T) / vmax * gh / 2); ctx.stroke();
    label(ctx, 'v(t)', gx - 4, gy - gh, '#22d3ee', 11, 'left');
  }
});

FV.register({
  id: 'pendulo', cat: 2, level: 2, icon: '🕰️', title: 'Pêndulo Simples (Grandes Amplitudes)',
  subtitle: 'Período, velocidade e tensão — com integração numérica exata, não só a aproximação.',
  keywords: 'pendulo periodo oscilacao galileu relogio amplitude mhs gravidade fio',
  tryIt: 'Aumente a amplitude para 150°: veja o período real se afastar da fórmula escolar.',
  presets: [
    { name: 'Relógio de 1 s (L ≈ 0,25 m)', values: { L: 0.2485, th: 8, m: 0.5, g: 9.81 } },
    { name: 'Balanço de parque', values: { L: 2.5, th: 45, m: 30, g: 9.81 } },
    { name: 'Pêndulo de Foucault', values: { L: 67, th: 3, m: 28, g: 9.81 } },
    { name: 'Amplitude extrema', values: { L: 1, th: 160, m: 1, g: 9.81 } }
  ],
  controls: [
    { key: 'L', label: 'Comprimento do fio', type: 'range', min: 0.1, max: 70, step: 0.01, unit: 'm', default: 2.5 },
    { key: 'th', label: 'Amplitude (θ₀)', type: 'range', min: 1, max: 175, step: 1, unit: '°', default: 45 },
    { key: 'm', label: 'Massa', type: 'range', min: 0.1, max: 50, step: 0.1, unit: 'kg', default: 30 },
    { key: 'g', label: 'Gravidade', type: 'select', default: 9.81, options: G_OPTS }
  ],
  compute(v) {
    const th = v.th * Math.PI / 180, T0 = 2 * Math.PI * Math.sqrt(v.L / v.g);
    let a = 1, b = Math.cos(th / 2); for (let i = 0; i < 20; i++) { const an = (a + b) / 2; b = Math.sqrt(a * b); a = an; }
    const T = T0 / a, vmax = Math.sqrt(2 * v.g * v.L * (1 - Math.cos(th))), Tmax = v.m * v.g * (3 - 2 * Math.cos(th));
    return {
      alert: v.th > 90 ? 'Acima de 90° um fio afrouxaria — o modelo assume uma haste rígida sem massa.' : '',
      results: [res('Período real (T)', T, 's', 3, `Aproximação escolar: ${fmtNum(T0, 3)} s`, true), res('Velocidade máxima', vmax, 'm/s', 2, 'No ponto mais baixo'), res('Tensão máxima', Tmax, 'N', 1, `${fmtNum(Tmax / (v.m * v.g), 2)}× o peso`)],
      scale: `O erro da fórmula simples é de <strong>${fmtNum((T / T0 - 1) * 100, 2)}%</strong>. Em um dia, um relógio com esse erro ${T / T0 - 1 > 0.0001 ? `atrasaria <strong>${fmtTime(86400 * (1 - T0 / T))}</strong>` : 'seria praticamente perfeito'}.`,
      simple: `Galileu percebeu que o tempo de uma ida e volta (período) quase não depende do peso nem do quanto você empurra — só do <strong>comprimento do fio</strong>. Fio mais longo, balanço mais lento!`,
      tech: { formula: 'T₀ = 2π √(L/g)   (θ₀ pequeno)\nT = T₀ / AGM(1, cos(θ₀/2))   (exato)\nv_max = √(2gL(1 − cos θ₀))', steps: `T₀ = 2π √(${v.L}/${v.g}) = ${fmtNum(T0, 4)} s\nAGM(1, cos ${v.th / 2}°) = ${fmtNum(a, 5)}\nT = ${fmtNum(T, 4)} s\nv_max = ${fmtNum(vmax, 3)} m/s`, consts: [`g = ${v.g} m/s²`] },
      expert: 'A EDO θ̈ + (g/L)sen θ = 0 não é linear; o período exato é T = 4√(L/g)·K(sen(θ₀/2)), com K a integral elíptica completa de 1ª espécie, calculada aqui pela média aritmético-geométrica (convergência quadrática). Série: T ≈ T₀(1 + θ₀²/16 + 11θ₀⁴/3072 + …). A animação integra a EDO completa com Runge-Kutta de 4ª ordem.',
      anim: { L: v.L, th, g: v.g, T }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    if (!d.s) d.s = { th: d.th, om: 0, lt: t };
    const s = d.s; let dt = Math.min(0.05, Math.max(0, t - s.lt)); s.lt = t;
    const k = d.g / d.L, f = (th) => -k * Math.sin(th);
    while (dt > 0) {
      const hh = Math.min(dt, d.T / 400);
      const k1t = s.om, k1o = f(s.th), k2t = s.om + hh / 2 * k1o, k2o = f(s.th + hh / 2 * k1t);
      const k3t = s.om + hh / 2 * k2o, k3o = f(s.th + hh / 2 * k2t), k4t = s.om + hh * k3o, k4o = f(s.th + hh * k3t);
      s.th += hh / 6 * (k1t + 2 * k2t + 2 * k3t + k4t); s.om += hh / 6 * (k1o + 2 * k2o + 2 * k3o + k4o); dt -= hh;
    }
    const px = w / 2, py = h * 0.18, Lp = Math.min(h * 0.62, w * 0.4);
    const bx = px + Math.sin(s.th) * Lp, by = py + Math.cos(s.th) * Lp;
    ctx.strokeStyle = 'rgba(148,163,184,.25)'; ctx.beginPath(); ctx.arc(px, py, Lp, Math.PI / 2 - d.th, Math.PI / 2 + d.th); ctx.stroke();
    ctx.fillStyle = '#475569'; ctx.fillRect(px - 50, py - 6, 100, 6);
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(bx, by); ctx.stroke();
    ctx.fillStyle = '#1e88d6'; ctx.beginPath(); ctx.arc(bx, by, 16, 0, 7); ctx.fill();
    arrow(ctx, bx, by, bx + Math.cos(s.th) * s.om * Lp * 0.12, by - Math.sin(s.th) * s.om * Lp * 0.12, '#22d3ee', 3);
    label(ctx, `θ = ${fmtNum(s.th * 180 / Math.PI, 1)}°`, 20, 26, '#e2e8f0', 13, 'left');
    label(ctx, `T = ${fmtNum(d.T, 2)} s`, w - 20, 26, '#fbbf24', 13, 'right', 'bold');
  }
});

FV.register({
  id: 'mola', cat: 2, level: 2, icon: '🌀', title: 'Massa-Mola (MHS Amortecido)',
  subtitle: 'Lei de Hooke, frequência natural e amortecimento sub, crítico ou supercrítico.',
  keywords: 'mola hooke mhs oscilador amortecimento frequencia natural ressonancia suspensao',
  tryIt: 'Aumente o amortecimento até o regime crítico — é assim que se projeta a suspensão de um carro.',
  presets: [
    { name: 'Sem atrito', values: { m: 1, k: 40, A: 0.2, b: 0 } },
    { name: 'Subamortecido', values: { m: 1, k: 40, A: 0.2, b: 1.2 } },
    { name: 'Amortecimento crítico', values: { m: 1, k: 40, A: 0.2, b: 12.65 } },
    { name: 'Suspensão de carro (¼)', values: { m: 300, k: 25000, A: 0.08, b: 3000 } }
  ],
  controls: [
    { key: 'm', label: 'Massa (m)', type: 'range', min: 0.1, max: 500, step: 0.1, unit: 'kg', default: 1 },
    { key: 'k', label: 'Constante da mola (k)', type: 'range', min: 1, max: 30000, step: 1, unit: 'N/m', default: 40 },
    { key: 'A', label: 'Deslocamento inicial (A)', type: 'range', min: 0.01, max: 0.5, step: 0.01, unit: 'm', default: 0.2 },
    { key: 'b', label: 'Amortecimento (b)', type: 'range', min: 0, max: 5000, step: 0.05, unit: 'kg/s', default: 1.2 }
  ],
  compute(v) {
    const w0 = Math.sqrt(v.k / v.m), gm = v.b / (2 * v.m), f0 = w0 / (2 * Math.PI), E = 0.5 * v.k * v.A ** 2;
    const reg = Math.abs(gm - w0) / w0 < 0.02 ? 'Crítico' : gm < w0 ? 'Subamortecido' : 'Supercrítico';
    const wd = gm < w0 ? Math.sqrt(w0 * w0 - gm * gm) : 0, Q = gm > 0 ? w0 / (2 * gm) : Infinity;
    return {
      results: [res('Frequência natural', f0, 'Hz', 3, `T₀ = ${fmtNum(1 / f0, 3)} s`, true), res('Energia inicial', E, 'J', 3, `F_max = ${fmtNum(v.k * v.A, 1)} N`), { label: 'Regime', value: reg, sub: `Q = ${fmtNum(Q, 1)} · b_crít = ${fmtNum(2 * Math.sqrt(v.k * v.m), 1)} kg/s` }],
      scale: wd ? `A amplitude cai pela metade a cada <strong>${fmtTime(Math.log(2) / Math.max(gm, 1e-9))}</strong>${gm ? '' : ' (nunca, sem atrito!)'}.` : 'Sem oscilação: a massa volta ao equilíbrio sem cruzá-lo.',
      simple: `A mola puxa de volta com força proporcional ao quanto foi esticada (Lei de Hooke). Isso faz a massa ir e voltar. O amortecedor “rouba” energia e as oscilações diminuem.`,
      tech: { formula: 'F = −k·x − b·v\nω₀ = √(k/m),  γ = b/(2m)\nx(t) = A e^(−γt) cos(ω_d t),  ω_d = √(ω₀² − γ²)', steps: `ω₀ = √(${v.k}/${v.m}) = ${fmtNum(w0, 3)} rad/s\nγ = ${v.b}/(2·${v.m}) = ${fmtNum(gm, 3)} s⁻¹\nω_d = ${fmtNum(wd, 3)} rad/s → ${reg}\nE = ½·${v.k}·${v.A}² = ${fmtNum(E, 4)} J`, consts: ['Q = ω₀ / (2γ)'] },
      expert: 'Equação m ẍ + b ẋ + k x = 0, raízes r = −γ ± √(γ² − ω₀²). O fator de qualidade Q ≈ 2π·(energia armazenada)/(energia perdida por ciclo). Forçado em ω, a amplitude de regime é F₀/m / √((ω₀² − ω²)² + 4γ²ω²), com pico de ressonância em ω_r = √(ω₀² − 2γ²) — a base da sintonia de rádios e do colapso da ponte de Tacoma (mais exatamente, flutter aeroelástico).',
      anim: { A: v.A, gm, w0, wd }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    const per = d.wd ? 2 * Math.PI / d.wd : 2 * Math.PI / d.w0, Tspan = per * 8;
    const simT = (t * per / 1.5) % Tspan;
    const X = (tm) => {
      const g = d.gm, w0 = d.w0;
      if (d.wd && Math.abs(g - w0) / w0 >= 0.02) return d.A * Math.exp(-g * tm) * (Math.cos(d.wd * tm) + g / d.wd * Math.sin(d.wd * tm));
      if (Math.abs(g - w0) / w0 < 0.02) return d.A * (1 + w0 * tm) * Math.exp(-w0 * tm);
      const q = Math.sqrt(g * g - w0 * w0), r1 = -g + q, r2 = -g - q;
      return d.A * (r2 * Math.exp(r1 * tm) - r1 * Math.exp(r2 * tm)) / (r2 - r1);
    };
    const x = X(simT), cx = w * 0.25, eq = h * 0.5, sc = h * 0.32 / d.A;
    const top = 24, by = eq + x * sc;
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, top);
    const n = 14; for (let i = 1; i <= n; i++) ctx.lineTo(cx + (i % 2 ? 12 : -12), top + (by - 22 - top) * i / n);
    ctx.lineTo(cx, by - 22); ctx.stroke();
    ctx.fillStyle = '#475569'; ctx.fillRect(cx - 40, top - 8, 80, 8);
    ctx.fillStyle = '#1e88d6'; ctx.fillRect(cx - 24, by - 22, 48, 44);
    ctx.strokeStyle = 'rgba(148,163,184,.4)'; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(cx - 50, eq); ctx.lineTo(w - 20, eq); ctx.stroke(); ctx.setLineDash([]);
    const gx = w * 0.45, gw = w * 0.5;
    ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 2; ctx.beginPath();
    for (let i = 0; i <= 200; i++) { const tm = Tspan * i / 200; const yy = eq + X(tm) * sc; i ? ctx.lineTo(gx + gw * i / 200, yy) : ctx.moveTo(gx, yy); } ctx.stroke();
    ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(gx + gw * simT / Tspan, by, 5, 0, 7); ctx.fill();
    label(ctx, 'x(t)', gx, 22, '#22d3ee', 12, 'left');
  }
});

FV.register({
  id: 'colisao', cat: 2, level: 2, icon: '🎱', title: 'Colisões 1D (Momento Linear)',
  subtitle: 'Choques elásticos, parcialmente elásticos e perfeitamente inelásticos.',
  keywords: 'colisao choque momento quantidade de movimento elastica inelastica restituicao bilhar',
  tryIt: 'Bola de bilhar em bola parada, e = 1: a primeira para e a segunda sai com a mesma velocidade.',
  presets: [
    { name: 'Bilhar (elástico)', values: { m1: 0.17, v1: 3, m2: 0.17, v2: 0, e: 1 } },
    { name: 'Carros que grudam', values: { m1: 1200, v1: 15, m2: 1500, v2: -10, e: 0 } },
    { name: 'Caminhão × bicicleta', values: { m1: 10000, v1: 5, m2: 90, v2: 0, e: 0.5 } }
  ],
  controls: [
    { key: 'm1', label: 'Massa 1', type: 'range', min: 0.01, max: 10000, step: 0.01, unit: 'kg', default: 2 },
    { key: 'v1', label: 'Velocidade 1', type: 'range', min: -30, max: 30, step: 0.1, unit: 'm/s', default: 4 },
    { key: 'm2', label: 'Massa 2', type: 'range', min: 0.01, max: 10000, step: 0.01, unit: 'kg', default: 1 },
    { key: 'v2', label: 'Velocidade 2', type: 'range', min: -30, max: 30, step: 0.1, unit: 'm/s', default: -2 },
    { key: 'e', label: 'Coef. de restituição (e)', type: 'range', min: 0, max: 1, step: 0.01, unit: '', default: 1 }
  ],
  compute(v) {
    const M = v.m1 + v.m2, p = v.m1 * v.v1 + v.m2 * v.v2;
    const u1 = (p - v.m2 * v.e * (v.v1 - v.v2)) / M, u2 = (p + v.m1 * v.e * (v.v1 - v.v2)) / M;
    const Ki = 0.5 * v.m1 * v.v1 ** 2 + 0.5 * v.m2 * v.v2 ** 2, Kf = 0.5 * v.m1 * u1 ** 2 + 0.5 * v.m2 * u2 ** 2;
    const hit = v.v1 > v.v2;
    return {
      alert: hit ? '' : 'Com essas velocidades os corpos se afastam — não há colisão (precisa v₁ > v₂).',
      results: [res('Velocidade final 1', hit ? u1 : v.v1, 'm/s', 2, `Antes: ${v.v1} m/s`, true), res('Velocidade final 2', hit ? u2 : v.v2, 'm/s', 2, `Antes: ${v.v2} m/s`), res('Energia dissipada', hit ? Ki - Kf : 0, 'J', 1, `${fmtNum(Ki ? (Ki - Kf) / Ki * 100 : 0, 1)}% da energia cinética`)],
      scale: `O momento total (<strong>${fmtNum(p, 2)} kg·m/s</strong>) é o mesmo antes e depois — sempre! Já a energia “perdida” vira calor, som e deformação.`,
      simple: `Em qualquer batida, a “quantidade de movimento” total se conserva. Se as bolas quicam perfeitamente (e = 1), a energia também se conserva. Se grudam (e = 0), perde-se o máximo de energia.`,
      tech: { formula: 'm₁v₁ + m₂v₂ = m₁v₁′ + m₂v₂′\ne = (v₂′ − v₁′)/(v₁ − v₂)\nv₁′ = [p − m₂e(v₁ − v₂)]/(m₁ + m₂)', steps: `p = ${v.m1}·${v.v1} + ${v.m2}·${v.v2} = ${fmtNum(p, 3)} kg·m/s\nv₁′ = ${fmtNum(u1, 3)} m/s\nv₂′ = ${fmtNum(u2, 3)} m/s\nK: ${fmtNum(Ki, 2)} J → ${fmtNum(Kf, 2)} J`, consts: ['p = m·v'] },
      expert: 'No referencial do centro de massa (v_cm = p/M) as velocidades relativas apenas invertem e se multiplicam por e. A energia dissipada é ΔK = ½μ(1 − e²)(v₁ − v₂)², com μ = m₁m₂/M a massa reduzida — só a parte “relativa” da energia pode ser perdida; a energia do CM, ½Mv_cm², é intocável.',
      anim: { v1: v.v1, v2: v.v2, u1: hit ? u1 : v.v1, u2: hit ? u2 : v.v2, m1: v.m1, m2: v.m2, hit }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    const y = h * 0.55, vm = Math.max(Math.abs(d.v1), Math.abs(d.v2), Math.abs(d.u1), Math.abs(d.u2), 0.5), sc = (w * 0.38) / (vm * 2);
    const r1 = 14 + 22 * Math.log10(1 + d.m1) / 4, r2 = 14 + 22 * Math.log10(1 + d.m2) / 4;
    const tt = ((t * 0.5) % 4) - 2;
    let x1, x2;
    if (!d.hit || tt < 0) { x1 = w / 2 - r1 + d.v1 * tt * sc; x2 = w / 2 + r2 + d.v2 * tt * sc; }
    else { x1 = w / 2 - r1 + d.u1 * tt * sc; x2 = w / 2 + r2 + d.u2 * tt * sc; }
    ctx.fillStyle = '#334155'; ctx.fillRect(0, y + 40, w, 4);
    ctx.fillStyle = '#1e88d6'; ctx.beginPath(); ctx.arc(x1, y, r1, 0, 7); ctx.fill();
    ctx.fillStyle = '#e8772e'; ctx.beginPath(); ctx.arc(x2, y, r2, 0, 7); ctx.fill();
    const va = (!d.hit || tt < 0) ? [d.v1, d.v2] : [d.u1, d.u2];
    arrow(ctx, x1, y - r1 - 10, x1 + va[0] * sc * 0.5, y - r1 - 10, '#93c5fd', 3);
    arrow(ctx, x2, y - r2 - 10, x2 + va[1] * sc * 0.5, y - r2 - 10, '#fdba74', 3);
    label(ctx, tt < 0 || !d.hit ? 'ANTES' : 'DEPOIS', w / 2, 28, '#fbbf24', 14, 'center', 'bold');
  }
});

FV.register({
  id: 'plano', cat: 2, level: 2, icon: '⛷️', title: 'Plano Inclinado com Atrito',
  subtitle: 'Decomposição de forças: o bloco escorrega ou fica parado?',
  keywords: 'plano inclinado rampa atrito normal decomposicao forca escorregar esqui',
  tryIt: 'Encontre o ângulo exato em que o bloco começa a deslizar: tan θ = μ.',
  presets: [
    { name: 'Escorregador', values: { m: 30, ang: 35, mu: 0.3, L: 4 } },
    { name: 'Pista de esqui', values: { m: 80, ang: 20, mu: 0.05, L: 200 } },
    { name: 'Caixa na rampa (parada)', values: { m: 50, ang: 15, mu: 0.4, L: 3 } }
  ],
  controls: [
    { key: 'm', label: 'Massa', type: 'range', min: 0.5, max: 200, step: 0.5, unit: 'kg', default: 30 },
    { key: 'ang', label: 'Inclinação (θ)', type: 'range', min: 0, max: 85, step: 0.5, unit: '°', default: 35 },
    { key: 'mu', label: 'Coef. de atrito (μ)', type: 'range', min: 0, max: 1.2, step: 0.01, unit: '', default: 0.3 },
    { key: 'L', label: 'Comprimento da rampa', type: 'range', min: 0.5, max: 500, step: 0.5, unit: 'm', default: 4 }
  ],
  compute(v) {
    const th = v.ang * Math.PI / 180, P = v.m * PHYS.g, N = P * Math.cos(th), Px = P * Math.sin(th);
    const slides = Math.tan(th) > v.mu, a = slides ? PHYS.g * (Math.sin(th) - v.mu * Math.cos(th)) : 0;
    const tL = slides ? Math.sqrt(2 * v.L / a) : Infinity, vf = Math.sqrt(2 * a * v.L);
    return {
      results: [res('Aceleração', a, 'm/s²', 2, slides ? 'Desliza!' : 'Fica parado (atrito estático segura)', true), res('Velocidade no fim', vf, 'm/s', 2, `${fmtNum(vf * 3.6, 0)} km/h · tempo ${slides ? fmtNum(tL, 2) + ' s' : '∞'}`), res('Força normal', N, 'N', 1, `Atrito: ${fmtNum(slides ? v.mu * N : Px, 1)} N`)],
      scale: `Ângulo crítico para deslizar: <strong>${fmtNum(Math.atan(v.mu) * 180 / Math.PI, 1)}°</strong>. Sem atrito, chegaria a ${fmtNum(Math.sqrt(2 * PHYS.g * Math.sin(th) * v.L) * 3.6, 0)} km/h.`,
      simple: `O peso puxa para baixo, mas na rampa ele se divide em duas partes: uma empurra contra a rampa e outra puxa rampa abaixo. O atrito tenta segurar. Quem ganhar decide se escorrega!`,
      tech: { formula: 'Pₓ = m·g·sen θ    N = m·g·cos θ\nF_at = μ·N\na = g(sen θ − μ cos θ)', steps: `Pₓ = ${fmtNum(Px, 2)} N, N = ${fmtNum(N, 2)} N\nF_at,max = ${v.mu}·${fmtNum(N, 2)} = ${fmtNum(v.mu * N, 2)} N\na = ${fmtNum(a, 3)} m/s²\nv = √(2·a·L) = ${fmtNum(vf, 3)} m/s`, consts: [`g = ${PHYS.g} m/s²`] },
      expert: 'Modelo de Coulomb com μ_e = μ_c (na realidade μ_e &gt; μ_c, criando histerese: o bloco só começa a deslizar em tan θ = μ_e mas continua até tan θ = μ_c). Para um corpo que rola sem deslizar, a = g sen θ/(1 + I/(mr²)) — uma esfera maciça chega antes de um cilindro oco, independentemente de massa e raio.',
      anim: { th, slides, tL, a, Px, N, mu: v.mu }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    // rampa: topo em (x0, y1) desce até a base em (x1, y0)
    const x0 = 40, y0 = h - 30, len = Math.min(w - 80, (h - 70) / Math.max(0.05, Math.sin(d.th)), (w - 80) / Math.max(0.05, Math.cos(d.th)));
    const x1 = x0 + len * Math.cos(d.th), y1 = y0 - len * Math.sin(d.th);
    ctx.fillStyle = '#334155'; ctx.beginPath(); ctx.moveTo(x1, y0); ctx.lineTo(x0, y0); ctx.lineTo(x0, y1); ctx.closePath(); ctx.fill();
    const k = d.slides ? Math.min(1, Math.pow((t * 0.4) % 1.3, 2)) : 0.15;
    const BX = x0 + k * (x1 - x0), BY = y1 + k * (y0 - y1);
    ctx.save(); ctx.translate(BX, BY); ctx.rotate(d.th);
    ctx.fillStyle = '#1e88d6'; ctx.fillRect(-18, -30, 36, 30);
    arrow(ctx, 0, -15, -clamp(d.mu * d.N / (d.Px + d.N) * 60, 0, 50) - 1, -15, '#f87171', 3);
    arrow(ctx, 0, -15, 0, -15 - clamp(d.N / (d.Px + d.N) * 60, 10, 60), '#86efac', 3);
    ctx.restore();
    arrow(ctx, BX, BY - 15, BX, BY + 45, '#fbbf24', 3);
    label(ctx, 'P', BX + 10, BY + 45, '#fbbf24', 12, 'left'); label(ctx, `${fmtNum(d.th * 180 / Math.PI, 1)}°`, x1 - 40, y0 - 8, '#e2e8f0', 12);
    label(ctx, d.slides ? 'DESLIZANDO' : 'EM REPOUSO', w - 20, 26, d.slides ? '#f87171' : '#86efac', 13, 'right', 'bold');
  }
});

FV.register({
  id: 'circular', cat: 2, level: 2, icon: '🎢', title: 'Movimento Circular & Looping',
  subtitle: 'Força centrípeta, “força g” e a velocidade mínima para fazer um looping.',
  keywords: 'circular centripeta curva looping montanha russa forca g periodo rotacao',
  tryIt: 'Ache a velocidade mínima do looping e veja quantos “g” você sente lá em baixo.',
  presets: [
    { name: 'Curva de carro', values: { v: 20, r: 50, m: 1200 } },
    { name: 'Looping de montanha-russa', values: { v: 22, r: 10, m: 70 } },
    { name: 'Centrífuga de laboratório', values: { v: 60, r: 0.1, m: 0.01 } }
  ],
  controls: [
    { key: 'v', label: 'Velocidade', type: 'range', min: 0.5, max: 100, step: 0.5, unit: 'm/s', default: 22 },
    { key: 'r', label: 'Raio da curva', type: 'range', min: 0.1, max: 500, step: 0.1, unit: 'm', default: 10 },
    { key: 'm', label: 'Massa', type: 'range', min: 0.01, max: 5000, step: 0.01, unit: 'kg', default: 70 }
  ],
  compute(v) {
    const ac = v.v ** 2 / v.r, F = v.m * ac, T = 2 * Math.PI * v.r / v.v, vmin = Math.sqrt(PHYS.g * v.r);
    return {
      alert: ac / PHYS.g > 9 ? 'Acima de ~9 g uma pessoa comum desmaia — pilotos de caça usam trajes anti-g.' : '',
      results: [res('Aceleração centrípeta', ac / PHYS.g, 'g', 2, `${fmtNum(ac, 1)} m/s²`, true), res('Força centrípeta', F, 'N', 0, `${fmtNum(F / PHYS.g, 0)} kgf`), res('Período de uma volta', T, 's', 2, `${fmtNum(60 / T, 1)} rpm`)],
      scale: `Num looping desse raio, a velocidade mínima no topo é <strong>${fmtNum(vmin, 1)} m/s</strong> (${fmtNum(vmin * 3.6, 0)} km/h). No ponto mais baixo você sentiria <strong>${fmtNum(ac / PHYS.g + 1, 1)} g</strong>.`,
      simple: `Para fazer uma curva, algo precisa puxar você para o centro. No carro é o atrito dos pneus; na montanha-russa, o trilho. Quanto mais rápido e mais fechada a curva, maior o puxão!`,
      tech: { formula: 'a_c = v² / r\nF_c = m · v² / r\nT = 2πr / v\nv_min(looping) = √(g·r)', steps: `a_c = ${v.v}² / ${v.r} = ${fmtNum(ac, 2)} m/s² (${fmtNum(ac / PHYS.g, 2)} g)\nF_c = ${v.m} × ${fmtNum(ac, 2)} = ${fmtNum(F, 1)} N\nv_min = √(${PHYS.g}·${v.r}) = ${fmtNum(vmin, 2)} m/s`, consts: [`g = ${PHYS.g} m/s²`] },
      expert: 'Em coordenadas polares, a = (r̈ − rθ̇²) r̂ + (rθ̈ + 2ṙθ̇) θ̂; no movimento circular uniforme só sobra −rω² r̂. A “força centrífuga” é fictícia, surge no referencial girante junto com Coriolis (−2m ω×v). Loopings reais usam clotoides (curvatura variável) para limitar o “jerk” e os g no topo e na base.',
      anim: { v: v.v, r: v.r, ac }
    };
  },
  draw(ctx, w, h, t, d) {
    gridBg(ctx, w, h);
    const cx = w / 2, cy = h / 2 + 6, R = Math.min(w, h) * 0.34, om = clamp(d.v / d.r, 0.3, 6) * 0.6;
    const a = t * om, x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
    ctx.strokeStyle = 'rgba(148,163,184,.35)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
    ctx.fillStyle = '#64748b'; ctx.beginPath(); ctx.arc(cx, cy, 4, 0, 7); ctx.fill();
    arrow(ctx, x, y, x + (cx - x) * 0.45, y + (cy - y) * 0.45, '#f87171', 3);
    arrow(ctx, x, y, x - Math.sin(a) * 55, y + Math.cos(a) * 55, '#22d3ee', 3);
    ctx.fillStyle = '#1e88d6'; ctx.beginPath(); ctx.arc(x, y, 12, 0, 7); ctx.fill();
    label(ctx, 'v', x - Math.sin(a) * 66, y + Math.cos(a) * 66, '#22d3ee', 12); label(ctx, 'F_c', 20, 26, '#f87171', 12, 'left');
    label(ctx, `${fmtNum(d.ac / PHYS.g, 2)} g`, w - 20, 26, '#fbbf24', 14, 'right', 'bold');
  }
});
