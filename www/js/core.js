/* Física Don Viva — núcleo: constantes, formatação, registro de módulos. */
'use strict';

const PHYS = {
  c: 299792458, G: 6.67430e-11, h: 6.62607015e-34, hbar: 1.054571817e-34,
  g: 9.80665, R: 8.314462618, e: 1.602176634e-19, kB: 1.380649e-23,
  NA: 6.02214076e23, me: 9.1093837015e-31, mp: 1.67262192369e-27, mn: 1.67492749804e-27,
  eps0: 8.8541878128e-12, mu0: 1.25663706212e-6, k: 8.9875517923e9,
  sigma: 5.670374419e-8, b: 2.897771955e-3, cWater: 4186, atm: 101325
};

const SUPERSCRIPTS = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
const FROM_SUP = Object.fromEntries(Object.entries(SUPERSCRIPTS).map(([a, b]) => [b, a]));
function toSup(n) { return String(n).split('').map(ch => SUPERSCRIPTS[ch] || ch).join(''); }

/** Formata em pt-BR; notação científica para valores muito grandes/pequenos. */
function fmtNum(val, decimals = 2) {
  if (val === null || val === undefined || Number.isNaN(val)) return '—';
  if (!isFinite(val)) return '∞';
  if (val === 0) return '0';
  const abs = Math.abs(val);
  if (abs >= 1e6 || abs < 1e-3) {
    let exp = Math.floor(Math.log10(abs));
    let mant = val / Math.pow(10, exp);
    if (Math.abs(Number(mant.toFixed(decimals))) >= 10) { mant /= 10; exp += 1; }
    return `${mant.toFixed(decimals).replace('.', ',')} × 10${toSup(exp)}`;
  }
  return val.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: decimals });
}
/** 3 algarismos significativos (usado em gráficos e no quiz). */
function fmtSig(val, sig = 3) {
  if (!isFinite(val)) return fmtNum(val);
  const abs = Math.abs(val);
  if (val === 0) return '0';
  if (abs >= 1e6 || abs < 1e-3) return fmtNum(val, sig - 1);
  return val.toLocaleString('pt-BR', { maximumSignificantDigits: sig });
}
function bigName(val) {
  const a = Math.abs(val);
  if (!isFinite(a) || a < 1e6) return '';
  if (a >= 1e24) return 'septilhões+';
  if (a >= 1e21) return 'sextilhões';
  if (a >= 1e18) return 'quintilhões';
  if (a >= 1e15) return 'quatrilhões';
  if (a >= 1e12) return 'trilhões';
  if (a >= 1e9) return 'bilhões';
  return 'milhões';
}
function fmtBRL(val) { return 'R$ ' + val.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }
function fmtTime(s) {
  if (!isFinite(s)) return '∞';
  const a = Math.abs(s);
  if (a < 1e-6) return fmtNum(s * 1e9, 2) + ' ns';
  if (a < 1e-3) return fmtNum(s * 1e6, 2) + ' µs';
  if (a < 1) return fmtNum(s * 1e3, 2) + ' ms';
  if (a < 120) return fmtNum(s, 2) + ' s';
  if (a < 7200) return fmtNum(s / 60, 1) + ' min';
  if (a < 172800) return fmtNum(s / 3600, 1) + ' h';
  if (a < 3.15576e7 * 2) return fmtNum(s / 86400, 1) + ' dias';
  return fmtNum(s / 3.15576e7, 2) + ' anos';
}
function fmtLen(m) {
  const a = Math.abs(m);
  if (a >= 9.4607e15 * 0.1) return fmtNum(m / 9.4607e15, 2) + ' anos-luz';
  if (a >= 1.496e10) return fmtNum(m / 1.495978707e11, 3) + ' UA';
  if (a >= 1000) return fmtNum(m / 1000, 2) + ' km';
  if (a >= 1) return fmtNum(m, 2) + ' m';
  if (a >= 1e-2) return fmtNum(m * 100, 2) + ' cm';
  if (a >= 1e-3) return fmtNum(m * 1000, 2) + ' mm';
  if (a >= 1e-6) return fmtNum(m * 1e6, 2) + ' µm';
  if (a >= 1e-9) return fmtNum(m * 1e9, 2) + ' nm';
  return fmtNum(m * 1e12, 2) + ' pm';
}

/** Comprimento de onda (nm) → cor RGB aproximada. */
function wavelengthToRGB(nm) {
  let r = 0, g = 0, b = 0;
  if (nm >= 380 && nm < 440) { r = -(nm - 440) / 60; b = 1; }
  else if (nm >= 440 && nm < 490) { g = (nm - 440) / 50; b = 1; }
  else if (nm >= 490 && nm < 510) { g = 1; b = -(nm - 510) / 20; }
  else if (nm >= 510 && nm < 580) { r = (nm - 510) / 70; g = 1; }
  else if (nm >= 580 && nm < 645) { r = 1; g = -(nm - 645) / 65; }
  else if (nm >= 645 && nm <= 750) { r = 1; }
  else if (nm < 380) { r = 0.65; g = 0.25; b = 1; }
  else { r = 0.85; g = 0.2; b = 0.2; }
  return `rgb(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)})`;
}
/** Temperatura de corpo negro (K) → cor aproximada (algoritmo de Tanner Helland). */
function kelvinToRGB(K) {
  const t = clamp(K, 1000, 40000) / 100;
  let r, g, b;
  if (t <= 66) { r = 255; g = 99.47 * Math.log(t) - 161.12; }
  else { r = 329.7 * Math.pow(t - 60, -0.1332); g = 288.12 * Math.pow(t - 60, -0.0755); }
  if (t >= 66) b = 255; else if (t <= 19) b = 0; else b = 138.52 * Math.log(t - 10) - 305.04;
  const c = v => Math.round(clamp(v, 0, 255));
  return `rgb(${c(r)}, ${c(g)}, ${c(b)})`;
}

/** Desenha uma seta no canvas. */
function arrow(ctx, x1, y1, x2, y2, color, w = 3) {
  const a = Math.atan2(y2 - y1, x2 - x1), L = Math.hypot(x2 - x1, y2 - y1);
  if (L < 2) return;
  const hs = Math.min(10, L * 0.4);
  ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = w;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2 - Math.cos(a) * hs * 0.6, y2 - Math.sin(a) * hs * 0.6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - hs * Math.cos(a - 0.45), y2 - hs * Math.sin(a - 0.45));
  ctx.lineTo(x2 - hs * Math.cos(a + 0.45), y2 - hs * Math.sin(a + 0.45));
  ctx.closePath(); ctx.fill();
}
function label(ctx, text, x, y, color = '#e2e8f0', size = 12, align = 'center', weight = '') {
  ctx.fillStyle = color; ctx.font = `${weight} ${size}px ui-monospace, Consolas, monospace`; ctx.textAlign = align;
  ctx.fillText(text, x, y);
}

/** Cartão de resultado numérico (guarda o valor bruto para gráficos e desafios). */
function res(lbl, raw, unit, dec = 2, sub = '', primary = false) {
  return { label: lbl, value: `${fmtNum(raw, dec)}${unit ? ' ' + unit : ''}`, raw, unit, sub, primary };
}
/** Fundo de grade do visor (opcional nos módulos). */
function gridBg(ctx, w, h, step = 32) {
  ctx.clearRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(148,163,184,0.07)'; ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 0; x < w; x += step) { ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, h); }
  for (let y = 0; y < h; y += step) { ctx.moveTo(0, y + 0.5); ctx.lineTo(w, y + 0.5); }
  ctx.stroke();
}

/* ---------- Registro ---------- */
const CATEGORIES = {
  1: { name: 'Física do Dia a Dia', short: 'Dia a dia', color: '#e8772e', ink: '#fff', blurb: 'Contas de luz, carros, cozinha, chuveiro: a física que está na sua casa.' },
  2: { name: 'Mecânica & Movimento', short: 'Mecânica', color: '#1e88d6', ink: '#fff', blurb: 'Forças, quedas, pêndulos, colisões e tudo que se move.' },
  3: { name: 'Eletricidade & Magnetismo', short: 'Eletromag.', color: '#d6a100', ink: '#1a1405', blurb: 'Circuitos, cargas, campos e partículas em espiral.' },
  4: { name: 'Ondas, Som & Óptica', short: 'Ondas', color: '#d43d74', ink: '#fff', blurb: 'Música, decibéis, lentes, arco-íris e interferência.' },
  5: { name: 'Calor & Fluidos', short: 'Térmica', color: '#d9452b', ink: '#fff', blurb: 'Temperatura, gases, máquinas térmicas e água em movimento.' },
  6: { name: 'Astronomia & Gravitação', short: 'Astro', color: '#5a5fd6', ink: '#fff', blurb: 'Planetas, órbitas, foguetes, estrelas e buracos negros.' },
  7: { name: 'Física Moderna & Quântica', short: 'Moderna', color: '#9147c9', ink: '#fff', blurb: 'Einstein, fótons, átomos e a radioatividade.' }
};
const LEVELS = {
  1: { name: 'Iniciante', tag: 'Para crianças e curiosos', icon: '🧒' },
  2: { name: 'Estudante', tag: 'Ensino médio e técnico', icon: '🎓' },
  3: { name: 'Avançado', tag: 'Graduação e entusiastas', icon: '🔬' }
};

const FV = { modules: [], legacy: [], byId: {},
  register(m) {
    if (this.byId[m.id]) return;
    m.level = m.level || 2;
    m.presets = m.presets || [];
    this.modules.push(m); this.byId[m.id] = m;
  }
};
window.FV = FV;
