/* Física Don Viva — ABERTURA: partículas se juntam, formam o átomo da marca e revelam o nome.
   Dura uns 4 segundos; qualquer toque ou tecla pula. Aparece uma vez cada vez que o programa é aberto. */
'use strict';
FV.abertura = function (forcar) {
  const visto = 'fisicadonviva.abertura';
  try { if (!forcar && sessionStorage.getItem(visto)) return; sessionStorage.setItem(visto, '1'); } catch (e) { /* sem armazenamento: mostra mesmo assim */ }
  const calmo = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, FIM = calmo ? 1.6 : 4.2;
  const el = document.createElement('div'); el.className = 'abertura' + (calmo ? ' calma' : ''); el.setAttribute('role', 'img'); el.setAttribute('aria-label', MARCA.nome);
  el.innerHTML = `<canvas></canvas><div class="ab-t"><p class="ab-n"><span>Física</span><b>Don Viva<sup>${MARCA.simbolo}</sup></b></p><p class="ab-s">Truques, experimentos e a física do seu dia a dia</p></div><button class="ab-p" type="button">Pular ›</button><p class="ab-d">© ${MARCA.ano} ${MARCA.dono} · versão ${MARCA.versao}</p>`;
  document.body.appendChild(el);
  const can = el.querySelector('canvas'), c = can.getContext('2d'); let w = 0, h = 0, fim = false, t0 = performance.now();
  const fit = () => { const k = window.devicePixelRatio || 1; w = el.clientWidth; h = el.clientHeight; can.width = w * k; can.height = h * k; c.setTransform(k, 0, 0, k, 0, 0); };
  const sair = () => { if (fim) return; fim = true; el.classList.add('sai'); removeEventListener('resize', fit); removeEventListener('keydown', sair); setTimeout(() => el.remove(), 480); };
  fit(); addEventListener('resize', fit); addEventListener('keydown', sair); el.addEventListener('pointerdown', sair);
  const CORES = ['#ffd25a', '#ff8a3d', '#ff5d8f', '#5ac8fa', '#4ade80'], N = 210;
  const ps = Array.from({ length: N }, (_, i) => ({ orb: i % 3, a: (i / N) * Math.PI * 2 * 3, ax: Math.random() * Math.PI * 2, d: 0.7 + Math.random() * 0.9, at: Math.random() * 0.5, cor: CORES[i % 5], s: 1 + Math.random() * 2 }));
  const suave = x => 1 - Math.pow(1 - x, 3);
  const quadro = now => {
    if (!el.isConnected) return; const t = (now - t0) / 1000; if (t > FIM) sair(); requestAnimationFrame(quadro);
    c.fillStyle = 'rgba(8,16,14,.34)'; c.fillRect(0, 0, w, h); const R = Math.min(w, h) * 0.2, cx = w / 2, cy = h * 0.37, gira = t * 0.9;
    const orb = (k, a) => { const x = Math.cos(a) * R * 1.35, y = Math.sin(a) * R * 0.48, r = k * Math.PI / 3 + 0.35; return [cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)]; };
    const junto = clamp((t - 1.1) / 0.7, 0, 1); for (let k = 0; k < 3; k++) { c.strokeStyle = `rgba(230,238,232,${0.22 * junto})`; c.lineWidth = 2; c.beginPath(); c.ellipse(cx, cy, R * 1.35, R * 0.48, k * Math.PI / 3 + 0.35, 0, 7); c.stroke(); }
    ps.forEach(p => { const q = calmo ? 1 : suave(clamp((t - p.at) / 1.25, 0, 1)), [ox, oy] = orb(p.orb, p.a + gira), far = Math.max(w, h) * p.d, a = p.ax + (1 - q) * 2.6, sx = cx + Math.cos(a) * far, sy = cy + Math.sin(a) * far, x = sx + (ox - sx) * q, y = sy + (oy - sy) * q; c.globalAlpha = 0.35 + 0.65 * q; c.fillStyle = p.cor; c.beginPath(); c.arc(x, y, p.s, 0, 7); c.fill(); }); c.globalAlpha = 1;
    const n = suave(clamp((t - 0.9) / 0.6, 0, 1)), pul = 1 + 0.06 * Math.sin(t * 5); if (n > 0) { const g = c.createRadialGradient(cx, cy, 0, cx, cy, R * 0.75 * n * pul); g.addColorStop(0, '#fffbe8'); g.addColorStop(0.25, '#ffd25a'); g.addColorStop(0.5, 'rgba(240,138,36,.5)'); g.addColorStop(1, 'rgba(240,138,36,0)'); c.fillStyle = g; c.beginPath(); c.arc(cx, cy, R * 0.75 * n * pul, 0, 7); c.fill(); }
    for (let k = 0; k < 3; k++) { const [x, y] = orb(k, t * 3.2 + k * 2.1); c.fillStyle = '#fff'; c.shadowColor = CORES[k + 1]; c.shadowBlur = 18; c.globalAlpha = junto; c.beginPath(); c.arc(x, y, Math.max(4, R * 0.055), 0, 7); c.fill(); c.shadowBlur = 0; } c.globalAlpha = 1;
    const o = (t - 1.45) / 0.9; if (!calmo && o > 0 && o < 1) { c.strokeStyle = `rgba(255,210,90,${0.7 * (1 - o)})`; c.lineWidth = 5 * (1 - o) + 0.5; c.beginPath(); c.arc(cx, cy, R * (0.4 + o * 3.4), 0, 7); c.stroke(); }
  };
  requestAnimationFrame(quadro);
  setTimeout(sair, (FIM + 1.5) * 1000); // garantia: nunca prende a tela, mesmo com a janela escondida
};
