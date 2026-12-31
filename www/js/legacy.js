/* Física Don Viva — 20 módulos originais (preservados), registrados no novo motor. */
'use strict';
FV.legacy = [
      /* -----------------------------------------------------------------------
         CATEGORIA 1: FÍSICA DO DIA A DIA
         ----------------------------------------------------------------------- */
      {
        id: 'conta_luz', cat: 1, icon: '⚡', title: 'Custo de Energia Elétrica',
        subtitle: 'Calcule quanto cada aparelho pesa na sua conta de luz.',
        keywords: 'energia luz conta kwh chuveiro ar condicionado geladeira potencia tarifa',
        presets: [
          { name: 'Chuveiro 5500W', values: { potencia: 5500, horas: 0.5, dias: 30, tarifa: 0.85 } },
          { name: 'Ar-condicionado 1400W', values: { potencia: 1400, horas: 8, dias: 30, tarifa: 0.85 } },
          { name: 'Geladeira 150W', values: { potencia: 150, horas: 10, dias: 30, tarifa: 0.85 } },
          { name: 'Lâmpada LED 9W', values: { potencia: 9, horas: 6, dias: 30, tarifa: 0.85 } }
        ],
        controls: [
          { key: 'potencia', label: 'Potência do Aparelho', type: 'range', min: 1, max: 8000, step: 1, unit: 'W', default: 5500 },
          { key: 'horas', label: 'Uso por Dia', type: 'range', min: 0.1, max: 24, step: 0.1, unit: 'h/dia', default: 0.5 },
          { key: 'dias', label: 'Dias no Mês', type: 'range', min: 1, max: 31, step: 1, unit: 'dias', default: 30 },
          { key: 'tarifa', label: 'Tarifa de Energia', type: 'range', min: 0.2, max: 2.0, step: 0.01, unit: 'R$/kWh', default: 0.85 }
        ],
        compute(v) {
          const kwhDia = (v.potencia / 1000) * v.horas;
          const kwhMes = kwhDia * v.dias;
          const custoDia = kwhDia * v.tarifa;
          const custoMes = kwhMes * v.tarifa;
          const custoAno = custoMes * 12;
          const lampadas = Math.max(1, Math.round(v.potencia / 9));
          return {
            results: [
              { label: 'Custo Mensal', value: fmtBRL(custoMes), sub: `${fmtNum(kwhMes, 2)} kWh/mês`, primary: true },
              { label: 'Custo Diário', value: fmtBRL(custoDia), sub: `${fmtNum(kwhDia, 2)} kWh/dia` },
              { label: 'Custo Anual', value: fmtBRL(custoAno), sub: `${fmtNum(kwhMes * 12, 1)} kWh/ano` }
            ],
            scale: `Ligado agora, esse aparelho consome o equivalente a <strong>${lampadas} lâmpadas LED de 9W</strong> acesas ao mesmo tempo. Em um ano, o gasto daria para comprar cerca de <strong>${Math.max(1, Math.round(custoAno / 6))} cafés expressos</strong>.`,
            simple: `A conta de luz cobra pela <strong>energia</strong> (kWh), que é a potência do aparelho multiplicada pelo tempo que ele fica ligado. Um chuveiro forte usado por poucos minutos pode gastar tanto quanto uma geladeira ligada o dia inteiro!`,
            tech: {
              formula: 'E (kWh) = (P / 1000) × t_dia × dias\nCusto = E × Tarifa',
              steps: `E = (${v.potencia} / 1000) × ${v.horas} × ${v.dias} = ${fmtNum(kwhMes, 2)} kWh\nCusto mensal = ${fmtNum(kwhMes, 2)} × R$ ${v.tarifa.toFixed(2)} = ${fmtBRL(custoMes)}`,
              consts: ['1 kWh = 3,6 × 10⁶ J', '1 kW = 1000 W']
            },
            anim: { potencia: v.potencia, kwhMes }
          };
        },
        draw(ctx, w, h, t, d) {
          ctx.clearRect(0, 0, w, h);
          const cx = w * 0.5, cy = h * 0.52;
          const r = Math.min(w, h) * 0.34;
          const speed = 0.6 + (d.potencia / 1200) * 3.5;

          // Carcaça do medidor
          ctx.strokeStyle = 'rgba(16, 185, 129, 0.45)';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(cx, cy, r + 14, 0, Math.PI * 2);
          ctx.stroke();

          // Disco giratório metálico
          const grad = ctx.createRadialGradient(cx, cy, 6, cx, cy, r);
          grad.addColorStop(0, '#1e293b');
          grad.addColorStop(1, '#0f172a');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.fill();

          // Marcas girando no disco
          const angle = t * speed;
          for (let i = 0; i < 12; i++) {
            const a = angle + (i * Math.PI * 2) / 12;
            ctx.strokeStyle = i === 0 ? '#10b981' : 'rgba(148,163,184,0.35)';
            ctx.lineWidth = i === 0 ? 5 : 2;
            ctx.beginPath();
            ctx.moveTo(cx + Math.cos(a) * (r * 0.45), cy + Math.sin(a) * (r * 0.45));
            ctx.lineTo(cx + Math.cos(a) * (r * 0.92), cy + Math.sin(a) * (r * 0.92));
            ctx.stroke();
          }

          // Display digital central
          ctx.fillStyle = '#060913';
          ctx.fillRect(cx - 64, cy - 22, 128, 44);
          ctx.strokeStyle = '#10b981';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(cx - 64, cy - 22, 128, 44);
          ctx.fillStyle = '#10b981';
          ctx.font = 'bold 15px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(`${fmtNum(d.kwhMes, 1)} kWh`, cx, cy + 5);

          ctx.fillStyle = '#94a3b8';
          ctx.font = '12px sans-serif';
          ctx.fillText(`Potência instantânea: ${d.potencia} W`, cx, 24);
        }
      },

      {
        id: 'frenagem', cat: 1, icon: '🚗', title: 'Distância de Frenagem e Reação',
        subtitle: 'Quanto espaço um carro precisa para parar totalmente?',
        keywords: 'carro freio frenagem transito asfalto chuva gelo velocidade reacao',
        presets: [
          { name: 'Cidade 50 km/h seco', values: { vel: 50, reflexo: 0.75, mu: 0.8 } },
          { name: '100 km/h na chuva', values: { vel: 100, reflexo: 0.8, mu: 0.45 } },
          { name: 'Rodovia 120 km/h seco', values: { vel: 120, reflexo: 0.8, mu: 0.8 } },
          { name: 'Pista com gelo 60 km/h', values: { vel: 60, reflexo: 0.9, mu: 0.12 } }
        ],
        controls: [
          { key: 'vel', label: 'Velocidade do Carro', type: 'range', min: 10, max: 200, step: 1, unit: 'km/h', default: 100 },
          { key: 'reflexo', label: 'Tempo de Reflexo', type: 'range', min: 0.2, max: 2.5, step: 0.05, unit: 's', default: 0.8 },
          { key: 'mu', label: 'Tipo de Pista (Atrito μ)', type: 'select', default: 0.45, options: [
            { label: 'Asfalto Seco (μ = 0,80)', value: 0.8 },
            { label: 'Asfalto Molhado (μ = 0,45)', value: 0.45 },
            { label: 'Estrada de Terra (μ = 0,35)', value: 0.35 },
            { label: 'Pista com Gelo (μ = 0,12)', value: 0.12 }
          ]}
        ],
        compute(v) {
          const vms = v.vel / 3.6;
          const dReac = vms * v.reflexo;
          const dFren = (vms * vms) / (2 * v.mu * PHYS.g);
          const dTotal = dReac + dFren;
          const campos = dTotal / 100;
          const carros = Math.round(dTotal / 4.5);
          return {
            results: [
              { label: 'Distância Total de Parada', value: `${fmtNum(dTotal, 1)} m`, sub: `≈ ${carros} carros enfileirados`, primary: true },
              { label: 'Trecho de Reação', value: `${fmtNum(dReac, 1)} m`, sub: 'Antes de pisar no freio' },
              { label: 'Trecho de Frenagem', value: `${fmtNum(dFren, 1)} m`, sub: `Desaceleração: ${fmtNum(v.mu * PHYS.g, 1)} m/s²` }
            ],
            scale: `O carro precisa de <strong>${fmtNum(dTotal, 1)} metros</strong> para parar — isso equivale a <strong>${fmtNum(campos * 100, 0)}% de um campo de futebol</strong> (ou cerca de ${carros} carros estacionados em fila).`,
            simple: `Dobrar a velocidade <strong>quadruplica</strong> a distância de frenagem! Primeiro o carro anda enquanto seu cérebro reage (trecho amarelo); depois os pneus precisam dissipar toda a energia cinética pelo atrito (trecho vermelho).`,
            tech: {
              formula: 'v = V_km/h / 3,6\nd_reação = v · t_reflexo\nd_frenagem = v² / (2 · μ · g)\nd_total = d_reação + d_frenagem',
              steps: `v = ${fmtNum(vms, 2)} m/s\nd_reação = ${fmtNum(vms, 2)} × ${v.reflexo} = ${fmtNum(dReac, 2)} m\nd_frenagem = ${fmtNum(vms, 2)}² / (2 × ${v.mu} × ${PHYS.g}) = ${fmtNum(dFren, 2)} m\nd_total = ${fmtNum(dTotal, 2)} m`,
              consts: [`g = ${PHYS.g} m/s²`, `μ = ${v.mu}`]
            },
            anim: { dReac, dFren, dTotal, vms }
          };
        },
        draw(ctx, w, h, t, d) {
          ctx.clearRect(0, 0, w, h);
          const pad = 28;
          const roadY = h * 0.62;
          const maxScale = Math.max(40, d.dTotal * 1.15);
          const toX = m => pad + (m / maxScale) * (w - pad * 2);

          // Asfalto
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(0, roadY - 26, w, 52);
          ctx.strokeStyle = 'rgba(255,255,255,0.25)';
          ctx.setLineDash([12, 10]);
          ctx.beginPath(); ctx.moveTo(0, roadY); ctx.lineTo(w, roadY); ctx.stroke();
          ctx.setLineDash([]);

          // Faixa de reação (amarela) e frenagem (vermelha)
          const x0 = toX(0), x1 = toX(d.dReac), x2 = toX(d.dTotal);
          ctx.fillStyle = 'rgba(250, 204, 21, 0.35)';
          ctx.fillRect(x0, roadY - 22, x1 - x0, 44);
          ctx.fillStyle = 'rgba(239, 68, 68, 0.38)';
          ctx.fillRect(x1, roadY - 22, x2 - x1, 44);

          // Ciclo animado do carro
          const cycle = (t * 0.55) % 1.35;
          const p = Math.min(1, cycle);
          const curDist = p < 0.3
            ? (p / 0.3) * d.dReac
            : d.dReac + (1 - Math.pow(1 - (p - 0.3) / 0.7, 2)) * d.dFren;
          const carX = toX(curDist);

          // Marcas de pneu
          if (curDist > d.dReac) {
            ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(x1, roadY - 8); ctx.lineTo(carX - 10, roadY - 8);
            ctx.moveTo(x1, roadY + 8); ctx.lineTo(carX - 10, roadY + 8);
            ctx.stroke();
          }

          // Carro
          ctx.fillStyle = '#10b981';
          ctx.beginPath();
          ctx.roundRect(carX - 24, roadY - 14, 42, 24, 6);
          ctx.fill();
          ctx.fillStyle = '#060913';
          ctx.fillRect(carX - 10, roadY - 10, 16, 16);

          // Régua de metros
          ctx.fillStyle = '#94a3b8';
          ctx.font = '11px monospace';
          ctx.textAlign = 'center';
          for (let i = 0; i <= 4; i++) {
            const m = (maxScale * i) / 4;
            const gx = toX(m);
            ctx.fillText(`${Math.round(m)}m`, gx, roadY + 46);
          }

          // Legendas
          ctx.textAlign = 'left';
          ctx.fillStyle = '#facc15';
          ctx.fillText(`Reação: ${fmtNum(d.dReac, 1)}m`, pad, 26);
          ctx.fillStyle = '#f87171';
          ctx.fillText(`Frenagem: ${fmtNum(d.dFren, 1)}m`, pad + 140, 26);
          ctx.fillStyle = '#10b981';
          ctx.fillText(`Total: ${fmtNum(d.dTotal, 1)}m`, pad + 290, 26);
        }
      },

      {
        id: 'raio', cat: 1, icon: '⛈️', title: 'Distância de um Raio (Trovão)',
        subtitle: 'Conte os segundos entre o clarão e o trovão para saber onde o raio caiu.',
        keywords: 'raio trovao relampago tempestade som velocidade temperatura',
        presets: [
          { name: 'Quase em cima (1,5 s)', values: { seg: 1.5, temp: 25 } },
          { name: 'Bairro vizinho (5 s)', values: { seg: 5, temp: 25 } },
          { name: 'Tempestade distante (14 s)', values: { seg: 14, temp: 25 } },
          { name: 'Dia gelado (6 s, 0°C)', values: { seg: 6, temp: 0 } }
        ],
        controls: [
          { key: 'seg', label: 'Tempo entre Clarão e Trovão', type: 'range', min: 0.2, max: 30, step: 0.1, unit: 's', default: 5 },
          { key: 'temp', label: 'Temperatura do Ar', type: 'range', min: -20, max: 45, step: 1, unit: '°C', default: 25 }
        ],
        compute(v) {
          const vsom = 331.3 + 0.606 * v.temp;
          const distM = vsom * v.seg;
          const distKm = distM / 1000;
          const perigo = distKm < 1 ? 'PERIGO IMEDIATO! Procure abrigo fechado.' : distKm < 5 ? 'Tempestade próxima — evite áreas abertas.' : 'Tempestade a distância segura por enquanto.';
          return {
            results: [
              { label: 'Distância do Raio', value: distKm >= 1 ? `${fmtNum(distKm, 2)} km` : `${fmtNum(distM, 0)} m`, sub: `${fmtNum(distM, 0)} metros`, primary: true },
              { label: 'Velocidade do Som', value: `${fmtNum(vsom, 1)} m/s`, sub: `${fmtNum(vsom * 3.6, 0)} km/h a ${v.temp}°C` },
              { label: 'Nível de Alerta', value: distKm < 1 ? 'ALTO' : distKm < 5 ? 'MÉDIO' : 'BAIXO', sub: perigo }
            ],
            scale: `A luz do relâmpago chega até você praticamente na hora (em <strong>${fmtNum((distM / PHYS.c) * 1e6, 1)} microssegundos</strong>), enquanto o som viaja por <strong>${fmtNum(distM / 100, 1)} quarteirões</strong> até seus ouvidos.`,
            simple: `A luz é quase 1 milhão de vezes mais rápida que o som. Por isso você vê o clarão instantaneamente e ouve o trovão depois. A cada <strong>3 segundos</strong> de espera, o raio está cerca de <strong>1 km</strong> distante.`,
            tech: {
              formula: 'v_som(T) = 331,3 + 0,606 · T\nd = v_som · Δt',
              steps: `v_som = 331,3 + 0,606 × (${v.temp}) = ${fmtNum(vsom, 2)} m/s\nd = ${fmtNum(vsom, 2)} × ${v.seg} = ${fmtNum(distM, 1)} m (${fmtNum(distKm, 2)} km)`,
              consts: [`c = ${fmtNum(PHYS.c, 0)} m/s`, 'v_som(0°C) = 331,3 m/s']
            },
            anim: { seg: v.seg, distKm }
          };
        },
        draw(ctx, w, h, t, d) {
          ctx.clearRect(0, 0, w, h);
          const cloudX = w * 0.22, cloudY = h * 0.24;
          const obsX = w * 0.82, groundY = h * 0.82;

          // Solo
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(0, groundY, w, h - groundY);

          // Flash periódico
          const cycle = t % 3;
          if (cycle < 0.25) {
            ctx.fillStyle = 'rgba(250, 204, 21, 0.14)';
            ctx.fillRect(0, 0, w, h);
            ctx.strokeStyle = '#fef08a';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(cloudX, cloudY + 18);
            ctx.lineTo(cloudX - 12, cloudY + 60);
            ctx.lineTo(cloudX + 10, cloudY + 95);
            ctx.lineTo(cloudX - 6, groundY);
            ctx.stroke();
          }

          // Ondas sonoras propagando
          for (let i = 0; i < 3; i++) {
            const p = ((t * 0.55 + i * 0.33) % 1);
            const r = p * (obsX - cloudX + 40);
            ctx.strokeStyle = `rgba(16, 185, 129, ${(1 - p) * 0.85})`;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(cloudX, groundY - 20, r, -Math.PI * 0.65, 0.1);
            ctx.stroke();
          }

          // Nuvem
          ctx.fillStyle = '#334155';
          ctx.beginPath();
          ctx.arc(cloudX - 24, cloudY, 22, 0, Math.PI * 2);
          ctx.arc(cloudX, cloudY - 10, 28, 0, Math.PI * 2);
          ctx.arc(cloudX + 26, cloudY, 22, 0, Math.PI * 2);
          ctx.fill();

          // Observador
          ctx.fillStyle = '#10b981';
          ctx.beginPath(); ctx.arc(obsX, groundY - 26, 7, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#10b981'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(obsX, groundY - 19); ctx.lineTo(obsX, groundY); ctx.stroke();

          ctx.fillStyle = '#cbd5e1';
          ctx.font = '12px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(`Distância: ${fmtNum(d.distKm, 2)} km`, w * 0.52, groundY + 24);
        }
      },

      {
        id: 'alavanca', cat: 1, icon: '⚖️', title: 'Alavancas e Multiplicador de Força',
        subtitle: 'Descubra quanta força você precisa para erguer objetos pesados.',
        keywords: 'alavanca torque forca arquimedes gangorra peso vantagem mecanica',
        presets: [
          { name: 'Pedra de 200 kg', values: { massa: 200, dCarga: 0.4, dForca: 2.4 } },
          { name: 'Erguer Carro (1200 kg)', values: { massa: 1200, dCarga: 0.3, dForca: 3.6 } },
          { name: 'Caixa Pesada (60 kg)', values: { massa: 60, dCarga: 0.5, dForca: 1.5 } },
          { name: 'Desafio de Arquimedes', values: { massa: 5000, dCarga: 0.2, dForca: 8.0 } }
        ],
        controls: [
          { key: 'massa', label: 'Massa do Objeto', type: 'range', min: 10, max: 5000, step: 10, unit: 'kg', default: 200 },
          { key: 'dCarga', label: 'Distância Carga → Apoio', type: 'range', min: 0.1, max: 3.0, step: 0.1, unit: 'm', default: 0.4 },
          { key: 'dForca', label: 'Tamanho do Cabo (Braço)', type: 'range', min: 0.2, max: 10.0, step: 0.1, unit: 'm', default: 2.4 }
        ],
        compute(v) {
          const vm = v.dForca / v.dCarga;
          const pesoN = v.massa * PHYS.g;
          const forcaN = pesoN / vm;
          const forcaKgf = v.massa / vm;
          return {
            results: [
              { label: 'Força Necessária', value: `${fmtNum(forcaKgf, 1)} kgf`, sub: `${fmtNum(forcaN, 0)} Newtons`, primary: true },
              { label: 'Vantagem Mecânica', value: `${fmtNum(vm, 2)}×`, sub: vm >= 1 ? 'Multiplica sua força' : 'Reduz sua força' },
              { label: 'Peso da Carga', value: `${fmtNum(pesoN, 0)} N`, sub: `${v.massa} kg` }
            ],
            scale: `Com essa alavanca, erguer <strong>${v.massa} kg</strong> parece tão leve quanto levantar apenas <strong>${fmtNum(forcaKgf, 1)} kg</strong> com as mãos — ${forcaKgf < 25 ? 'uma única pessoa consegue!' : 'precisaria de apoio ou um cabo mais longo.'}`,
            simple: `Quanto mais longe do ponto de apoio você empurra, menos força precisa fazer. É o princípio do <strong>torque</strong>: você troca força por distância percorrida na ponta do cabo.`,
            tech: {
              formula: 'F_aplicada · d_força = P_carga · d_carga\nVM = d_força / d_carga',
              steps: `P_carga = ${v.massa} × ${PHYS.g} = ${fmtNum(pesoN, 1)} N\nVM = ${v.dForca} / ${v.dCarga} = ${fmtNum(vm, 2)}\nF = ${fmtNum(pesoN, 1)} / ${fmtNum(vm, 2)} = ${fmtNum(forcaN, 1)} N (${fmtNum(forcaKgf, 1)} kgf)`,
              consts: [`g = ${PHYS.g} m/s²`]
            },
            anim: { dCarga: v.dCarga, dForca: v.dForca, massa: v.massa, forcaKgf }
          };
        },
        draw(ctx, w, h, t, d) {
          ctx.clearRect(0, 0, w, h);
          const total = d.dCarga + d.dForca;
          const barW = w * 0.78;
          const leftX = w * 0.11;
          const pivotX = leftX + (d.dCarga / total) * barW;
          const pivotY = h * 0.65;
          const tilt = Math.sin(t * 2) * 0.09;

          // Solo
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(0, pivotY + 26, w, h);

          // Triângulo de apoio (fulcro)
          ctx.fillStyle = '#475569';
          ctx.beginPath();
          ctx.moveTo(pivotX, pivotY);
          ctx.lineTo(pivotX - 18, pivotY + 26);
          ctx.lineTo(pivotX + 18, pivotY + 26);
          ctx.closePath();
          ctx.fill();

          // Barra rotacionada
          ctx.save();
          ctx.translate(pivotX, pivotY);
          ctx.rotate(tilt);
          const lenL = pivotX - leftX;
          const lenR = barW - lenL;
          ctx.fillStyle = '#cbd5e1';
          ctx.fillRect(-lenL, -5, barW, 10);

          // Bloco da carga à esquerda
          ctx.fillStyle = '#f97316';
          ctx.fillRect(-lenL - 10, -45, 40, 40);
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 11px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(`${d.massa}kg`, -lenL + 10, -21);

          // Seta de força aplicada à direita
          ctx.strokeStyle = '#10b981';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(lenR - 8, -55);
          ctx.lineTo(lenR - 8, -10);
          ctx.stroke();
          ctx.fillStyle = '#10b981';
          ctx.fillText(`${fmtNum(d.forcaKgf, 1)} kgf`, lenR - 8, -62);
          ctx.restore();
        }
      },

      {
        id: 'calorimetria', cat: 1, icon: '🔥', title: 'Calorimetria na Cozinha (Ferver Água)',
        subtitle: 'Calcule a energia e o tempo necessários para aquecer água.',
        keywords: 'calorimetria agua ferver cozinha panela fogao chaleira energia kcal',
        presets: [
          { name: 'Xícara de chá (0,3L)', values: { litros: 0.3, ti: 22, tf: 95, pot: 1200 } },
          { name: 'Chaleira elétrica (1,5L)', values: { litros: 1.5, ti: 22, tf: 100, pot: 1850 } },
          { name: 'Panela macarrão (3L)', values: { litros: 3, ti: 22, tf: 100, pot: 2200 } },
          { name: 'Banheira quente (120L)', values: { litros: 120, ti: 20, tf: 40, pot: 5500 } }
        ],
        controls: [
          { key: 'litros', label: 'Volume de Água', type: 'range', min: 0.1, max: 150, step: 0.1, unit: 'L', default: 1.5 },
          { key: 'ti', label: 'Temperatura Inicial', type: 'range', min: 0, max: 95, step: 1, unit: '°C', default: 22 },
          { key: 'tf', label: 'Temperatura Final', type: 'range', min: 5, max: 100, step: 1, unit: '°C', default: 100 },
          { key: 'pot', label: 'Potência da Fonte', type: 'range', min: 200, max: 8000, step: 50, unit: 'W', default: 1850 }
        ],
        compute(v) {
          const dt = Math.max(0, v.tf - v.ti);
          const Q = v.litros * PHYS.cWater * dt; // 1 L água ≈ 1 kg
          const kcal = Q / 4184;
          const tempoS = dt === 0 ? 0 : Q / v.pot;
          const tempoMin = tempoS / 60;
          const alert = v.tf <= v.ti ? 'A temperatura final precisa ser maior que a inicial para aquecer a água.' : '';
          return {
            alert,
            results: [
              { label: 'Tempo Estimado', value: tempoMin >= 1 ? `${fmtNum(tempoMin, 1)} min` : `${fmtNum(tempoS, 0)} s`, sub: `${fmtNum(tempoS, 0)} segundos (ideal)`, primary: true },
              { label: 'Energia Térmica (Q)', value: `${fmtNum(Q / 1000, 1)} kJ`, sub: `${fmtNum(Q, 0)} Joules` },
              { label: 'Em Calorias', value: `${fmtNum(kcal, 1)} kcal`, sub: `ΔT = ${dt} °C` }
            ],
            scale: `Aquecer essa água exige <strong>${fmtNum(kcal, 1)} kcal</strong> — a mesma energia aproximada de <strong>${fmtNum(kcal / 250, 1)} pães franceses</strong> (ou subir cerca de ${Math.round(Q / (70 * 9.8 * 3))} andares de escada).`,
            simple: `A água tem um dos maiores <strong>calores específicos</strong> da natureza: ela exige muita energia para esquentar apenas 1°C. Por isso o mar demora para esfriar à noite e uma panela grande demora para ferver.`,
            tech: {
              formula: 'Q = m · c · ΔT\nt = Q / P',
              steps: `Q = ${v.litros} kg × ${PHYS.cWater} J/(kg·°C) × (${v.tf} - ${v.ti})°C = ${fmtNum(Q, 0)} J\nt = ${fmtNum(Q, 0)} / ${v.pot} = ${fmtNum(tempoS, 1)} s (${fmtNum(tempoMin, 2)} min)`,
              consts: [`c_água = ${PHYS.cWater} J/(kg·°C)`, '1 kcal = 4184 J']
            },
            anim: { tf: v.tf, pot: v.pot, dt }
          };
        },
        draw(ctx, w, h, t, d) {
          ctx.clearRect(0, 0, w, h);
          const cx = w * 0.5, potW = 150, potH = 110;
          const x = cx - potW / 2, y = h * 0.34;

          // Cor térmica da água (azul -> vermelho alaranjado)
          const heat = clamp((d.tf - 10) / 90, 0, 1);
          const r = Math.round(30 + heat * 210);
          const g = Math.round(140 - heat * 60);
          const b = Math.round(230 - heat * 180);

          ctx.fillStyle = `rgba(${r},${g},${b},0.75)`;
          ctx.fillRect(x + 6, y + 22, potW - 12, potH - 26);

          // Bolhas subindo
          const bubbleCount = Math.round(4 + heat * 18);
          ctx.strokeStyle = 'rgba(255,255,255,0.65)';
          for (let i = 0; i < bubbleCount; i++) {
            const bx = x + 16 + ((i * 37) % (potW - 32));
            const by = y + potH - 10 - (((t * (30 + heat * 90) + i * 23) % (potH - 34)));
            ctx.beginPath();
            ctx.arc(bx, by, 2 + (i % 3), 0, Math.PI * 2);
            ctx.stroke();
          }

          // Panela
          ctx.strokeStyle = '#94a3b8';
          ctx.lineWidth = 4;
          ctx.strokeRect(x, y, potW, potH);
          ctx.fillStyle = '#64748b';
          ctx.fillRect(x - 24, y + 18, 24, 8);
          ctx.fillRect(x + potW, y + 18, 24, 8);

          // Chama proporcional à potência
          const flameH = 12 + (d.pot / 8000) * 26 + Math.sin(t * 16) * 3;
          for (let i = 0; i < 5; i++) {
            const fx = x + 22 + i * 26;
            ctx.fillStyle = i % 2 === 0 ? '#f97316' : '#facc15';
            ctx.beginPath();
            ctx.moveTo(fx - 10, y + potH + 28);
            ctx.quadraticCurveTo(fx, y + potH + 28 - flameH, fx + 10, y + potH + 28);
            ctx.fill();
          }
        }
      },

      {
        id: 'pressao_agua', cat: 1, icon: '🚿', title: 'Pressão da Água (Caixa d\'Água)',
        subtitle: 'Veja como a altura da caixa d\'água define a força do seu chuveiro.',
        keywords: 'pressao agua caixa chuveiro mca bar psi hidrostática stevin',
        presets: [
          { name: 'Casa térrea (2,5 m)', values: { altura: 2.5 } },
          { name: 'Sobrado (6 m)', values: { altura: 6 } },
          { name: 'Prédio 5º andar (15 m)', values: { altura: 15 } },
          { name: 'Edifício alto (35 m)', values: { altura: 35 } }
        ],
        controls: [
          { key: 'altura', label: 'Altura da Coluna d\'Água', type: 'range', min: 0.5, max: 50, step: 0.5, unit: 'm', default: 6 }
        ],
        compute(v) {
          const pa = 1000 * PHYS.g * v.altura;
          const bar = pa / 1e5;
          const psi = bar * 14.5038;
          const diag = v.altura < 3 ? 'Fraca (chuveiro pode precisar de pressurizador)' : v.altura < 10 ? 'Boa pressão residencial' : v.altura < 25 ? 'Pressão forte (ótima para duchas)' : 'Muito alta (exige válvula redutora)';
          return {
            results: [
              { label: 'Pressão (m.c.a.)', value: `${fmtNum(v.altura, 1)} m.c.a.`, sub: diag, primary: true },
              { label: 'Em Bar / PSI', value: `${fmtNum(bar, 2)} bar`, sub: `${fmtNum(psi, 1)} PSI` },
              { label: 'Em Pascal (SI)', value: `${fmtNum(pa, 0)} Pa`, sub: `${fmtNum(pa / 1000, 1)} kPa` }
            ],
            scale: `Cada <strong>10 metros</strong> de coluna d'água adiciona quase <strong>1 atmosfera inteira</strong> de pressão — igual a mergulhar ${fmtNum(v.altura, 1)} m de profundidade no oceano!`,
            simple: `A pressão da água não depende do tamanho da caixa d'água, mas apenas da <strong>altura</strong> dela até a torneira. Quanto mais alta a caixa, mais forte o jato sai lá embaixo.`,
            tech: {
              formula: 'P = ρ · g · h',
              steps: `P = 1000 kg/m³ × ${PHYS.g} m/s² × ${v.altura} m = ${fmtNum(pa, 0)} Pa\nP_bar = ${fmtNum(pa, 0)} / 10⁵ = ${fmtNum(bar, 3)} bar`,
              consts: ['ρ_água = 1000 kg/m³', `g = ${PHYS.g} m/s²`, '1 bar = 10⁵ Pa']
            },
            anim: { altura: v.altura }
          };
        },
        draw(ctx, w, h, t, d) {
          ctx.clearRect(0, 0, w, h);
          const groundY = h * 0.86;
          const towerX = w * 0.2;
          const colH = 30 + (d.altura / 50) * (h * 0.56);
          const tankY = groundY - colH - 36;

          // Solo
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(0, groundY, w, h - groundY);

          // Tubo vertical
          ctx.fillStyle = '#0284c7';
          ctx.fillRect(towerX - 6, tankY + 34, 12, colH);

          // Caixa d'água
          ctx.fillStyle = '#0ea5e9';
          ctx.fillRect(towerX - 28, tankY, 56, 36);
          ctx.strokeStyle = '#bae6fd';
          ctx.lineWidth = 2;
          ctx.strokeRect(towerX - 28, tankY, 56, 36);

          // Jato parabólico proporcional à raiz da altura (Torricelli)
          const reach = 45 + Math.sqrt(d.altura) * 34;
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 4;
          ctx.beginPath();
          for (let i = 0; i <= 30; i++) {
            const p = i / 30;
            const jx = towerX + 6 + p * reach;
            const jy = groundY - 12 + (p * p) * 14 - Math.sin(p * Math.PI) * (6 + d.altura * 0.4);
            if (i === 0) ctx.moveTo(jx, jy); else ctx.lineTo(jx, jy);
          }
          ctx.stroke();

          // Gotículas animadas
          ctx.fillStyle = '#7dd3fc';
          for (let i = 0; i < 6; i++) {
            const p = ((t * 1.4 + i / 6) % 1);
            const jx = towerX + 6 + p * reach;
            const jy = groundY - 12 + (p * p) * 14 - Math.sin(p * Math.PI) * (6 + d.altura * 0.4);
            ctx.beginPath(); ctx.arc(jx, jy, 3, 0, Math.PI * 2); ctx.fill();
          }

          ctx.fillStyle = '#e2e8f0';
          ctx.font = '12px monospace';
          ctx.fillText(`h = ${d.altura} m`, towerX + 36, tankY + 22);
        }
      },

      /* -----------------------------------------------------------------------
         CATEGORIA 2: MECÂNICA CLÁSSICA & MOVIMENTO
         ----------------------------------------------------------------------- */
      {
        id: 'obliquo', cat: 2, icon: '🎯', title: 'Lançamento Oblíquo (Balística)',
        subtitle: 'Simule a trajetória parabólica de bolas, projéteis e saltos em qualquer astro.',
        keywords: 'lancamento obliquo parabola projetil canhao futebol basquete gravidade lua marte',
        presets: [
          { name: 'Chute de falta', values: { v0: 28, ang: 35, g: 9.81 } },
          { name: 'Arremesso basquete', values: { v0: 9, ang: 55, g: 9.81 } },
          { name: 'Canhão (45°)', values: { v0: 75, ang: 45, g: 9.81 } },
          { name: 'Tacada na Lua', values: { v0: 35, ang: 45, g: 1.62 } }
        ],
        controls: [
          { key: 'v0', label: 'Velocidade Inicial (v₀)', type: 'range', min: 2, max: 120, step: 1, unit: 'm/s', default: 28 },
          { key: 'ang', label: 'Ângulo de Lançamento', type: 'range', min: 5, max: 85, step: 1, unit: '°', default: 35 },
          { key: 'g', label: 'Gravidade Local', type: 'select', default: 9.81, options: [
            { label: 'Terra (9,81 m/s²)', value: 9.81 },
            { label: 'Lua (1,62 m/s²)', value: 1.62 },
            { label: 'Marte (3,72 m/s²)', value: 3.72 },
            { label: 'Júpiter (24,79 m/s²)', value: 24.79 }
          ]}
        ],
        compute(v) {
          const rad = (v.ang * Math.PI) / 180;
          const vx = v.v0 * Math.cos(rad);
          const vy = v.v0 * Math.sin(rad);
          const tVoo = (2 * vy) / v.g;
          const hMax = (vy * vy) / (2 * v.g);
          const alcance = vx * tVoo;
          return {
            results: [
              { label: 'Alcance Horizontal', value: `${fmtNum(alcance, 1)} m`, sub: `vₓ = ${fmtNum(vx, 1)} m/s`, primary: true },
              { label: 'Altura Máxima', value: `${fmtNum(hMax, 1)} m`, sub: `vᵧ₀ = ${fmtNum(vy, 1)} m/s` },
              { label: 'Tempo de Voo', value: `${fmtNum(tVoo, 2)} s`, sub: `g = ${v.g} m/s²` }
            ],
            scale: `O projétil viaja <strong>${fmtNum(alcance, 1)} metros</strong> — equivalente a <strong>${fmtNum(alcance / 100, 2)} campos de futebol</strong>, subindo à altura de um prédio de <strong>${Math.max(1, Math.round(hMax / 3))} andares</strong>.`,
            simple: `Sem resistência do ar, o movimento horizontal continua constante enquanto a gravidade puxa o objeto para baixo, desenhando uma <strong>parábola perfeita</strong>. O ângulo de <strong>45°</strong> sempre dá o maior alcance!`,
            tech: {
              formula: 'H_max = (v₀ · sen θ)² / (2g)\nR = (v₀² · sen 2θ) / g\nT = (2 · v₀ · sen θ) / g',
              steps: `H_max = (${v.v0} · sen ${v.ang}°)² / (2 × ${v.g}) = ${fmtNum(hMax, 2)} m\nR = (${v.v0}² · sen ${v.ang * 2}°) / ${v.g} = ${fmtNum(alcance, 2)} m\nT = ${fmtNum(tVoo, 2)} s`,
              consts: [`g = ${v.g} m/s²`]
            },
            anim: { vx, vy, g: v.g, tVoo, hMax, alcance }
          };
        },
        draw(ctx, w, h, t, d) {
          ctx.clearRect(0, 0, w, h);
          const pad = 32, groundY = h - 34;
          const scaleX = (w - pad * 2) / Math.max(1, d.alcance);
          const scaleY = (groundY - 36) / Math.max(1, d.hMax);
          const sc = Math.min(scaleX, scaleY);

          // Solo
          ctx.strokeStyle = 'rgba(148,163,184,0.35)';
          ctx.beginPath(); ctx.moveTo(pad, groundY); ctx.lineTo(w - pad, groundY); ctx.stroke();

          // Parábola completa
          ctx.strokeStyle = 'rgba(6, 182, 212, 0.45)';
          ctx.setLineDash([5, 5]);
          ctx.beginPath();
          for (let i = 0; i <= 50; i++) {
            const ti = (i / 50) * d.tVoo;
            const px = pad + d.vx * ti * sc;
            const py = groundY - (d.vy * ti - 0.5 * d.g * ti * ti) * sc;
            if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.stroke();
          ctx.setLineDash([]);

          // Projétil animado
          const p = (t * 0.45) % 1;
          const ti = p * d.tVoo;
          const bx = pad + d.vx * ti * sc;
          const by = groundY - (d.vy * ti - 0.5 * d.g * ti * ti) * sc;
          ctx.fillStyle = '#06b6d4';
          ctx.shadowColor = '#06b6d4';
          ctx.shadowBlur = 12;
          ctx.beginPath(); ctx.arc(bx, by, 7, 0, Math.PI * 2); ctx.fill();
          ctx.shadowBlur = 0;

          // Ponto mais alto
          const topX = pad + (d.alcance / 2) * sc;
          const topY = groundY - d.hMax * sc;
          ctx.fillStyle = '#f8fafc';
          ctx.font = '11px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(`H = ${fmtNum(d.hMax, 1)}m`, topX, Math.max(16, topY - 10));
          ctx.fillText(`Alcance = ${fmtNum(d.alcance, 1)}m`, pad + d.alcance * sc * 0.5, groundY + 20);
        }
      },

      {
        id: 'queda_livre', cat: 2, icon: '🍎', title: 'Queda Livre & Impacto',
        subtitle: 'Tempo de queda, velocidade final e energia cinética ao atingir o chão.',
        keywords: 'queda livre gravidade impacto velocidade energia cinetica altura',
        presets: [
          { name: 'Celular da mão (1,5 m)', values: { altura: 1.5, massa: 0.2 } },
          { name: 'Maçã de Newton (4 m)', values: { altura: 4, massa: 0.2 } },
          { name: 'Vaso 10º andar (30 m)', values: { altura: 30, massa: 5 } },
          { name: 'Burj Khalifa (828 m)', values: { altura: 828, massa: 75 } }
        ],
        controls: [
          { key: 'altura', label: 'Altura da Queda', type: 'range', min: 0.5, max: 1000, step: 0.5, unit: 'm', default: 30 },
          { key: 'massa', label: 'Massa do Objeto', type: 'range', min: 0.1, max: 500, step: 0.1, unit: 'kg', default: 5 }
        ],
        compute(v) {
          const tQueda = Math.sqrt((2 * v.altura) / PHYS.g);
          const vFinal = PHYS.g * tQueda;
          const vKmh = vFinal * 3.6;
          const ec = 0.5 * v.massa * vFinal * vFinal;
          return {
            results: [
              { label: 'Velocidade de Impacto', value: `${fmtNum(vKmh, 1)} km/h`, sub: `${fmtNum(vFinal, 1)} m/s`, primary: true },
              { label: 'Tempo de Queda', value: `${fmtNum(tQueda, 2)} s`, sub: 'No vácuo (sem arrasto)' },
              { label: 'Energia de Impacto', value: `${fmtNum(ec, 1)} J`, sub: `${fmtNum(ec / 1000, 2)} kJ` }
            ],
            scale: `Ao tocar o chão a <strong>${fmtNum(vKmh, 0)} km/h</strong>, a energia de impacto (${fmtNum(ec, 0)} J) equivale a <strong>${fmtNum(ec / 500, 1)} socos de um boxeador peso-pesado</strong>.`,
            simple: `Na queda livre (sem ar), <strong>todos os objetos caem no mesmo tempo</strong>, não importa o peso! Mas um objeto mais pesado chega com muito mais energia de impacto.`,
            tech: {
              formula: 't = √(2h / g)\nv = √(2 · g · h)\nEc = ½ · m · v²',
              steps: `t = √(2 × ${v.altura} / ${PHYS.g}) = ${fmtNum(tQueda, 2)} s\nv = √(2 × ${PHYS.g} × ${v.altura}) = ${fmtNum(vFinal, 2)} m/s (${fmtNum(vKmh, 1)} km/h)\nEc = 0,5 × ${v.massa} × ${fmtNum(vFinal, 2)}² = ${fmtNum(ec, 1)} J`,
              consts: [`g = ${PHYS.g} m/s²`]
            },
            anim: { tQueda, vFinal, altura: v.altura }
          };
        },
        draw(ctx, w, h, t, d) {
          ctx.clearRect(0, 0, w, h);
          const topY = 30, groundY = h - 30;
          const cx = w * 0.5;
          const cycle = (t * 0.7) % 1.4;
          const p = Math.min(1, cycle);
          const objY = topY + (p * p) * (groundY - topY - 12);
          const curV = p * d.vFinal * 3.6;

          // Régua lateral
          ctx.strokeStyle = 'rgba(148,163,184,0.3)';
          ctx.beginPath(); ctx.moveTo(cx - 70, topY); ctx.lineTo(cx - 70, groundY); ctx.stroke();
          ctx.fillStyle = '#94a3b8';
          ctx.font = '11px monospace';
          ctx.fillText(`${d.altura} m`, cx - 115, topY + 6);
          ctx.fillText('0 m', cx - 105, groundY);

          // Solo
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(0, groundY, w, h - groundY);

          // Onda de choque no impacto
          if (cycle > 1) {
            const shock = (cycle - 1) / 0.4;
            ctx.strokeStyle = `rgba(6, 182, 212, ${1 - shock})`;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.ellipse(cx, groundY, 12 + shock * 70, 5 + shock * 14, 0, 0, Math.PI * 2);
            ctx.stroke();
          }

          // Objeto caindo
          ctx.fillStyle = '#06b6d4';
          ctx.beginPath(); ctx.arc(cx, objY, 12, 0, Math.PI * 2); ctx.fill();

          // Velocímetro live
          ctx.fillStyle = '#e2e8f0';
          ctx.font = 'bold 14px monospace';
          ctx.textAlign = 'left';
          ctx.fillText(`v = ${fmtNum(curV, 0)} km/h`, cx + 40, h * 0.5);
        }
      },

      {
        id: 'planetas', cat: 2, icon: '🪐', title: 'Seu Peso e Pulo em Outros Planetas',
        subtitle: 'Descubra quanto você pesaria e quão alto pularia pelo Sistema Solar.',
        keywords: 'peso pulo planetas lua marte jupiter saturno sol gravidade massa',
        presets: [
          { name: 'Pessoa 70 kg', values: { massa: 70, pulo: 0.5 } },
          { name: 'Criança 30 kg', values: { massa: 30, pulo: 0.4 } },
          { name: 'Astronauta c/ traje 160 kg', values: { massa: 160, pulo: 0.35 } },
          { name: 'Atleta 90 kg', values: { massa: 90, pulo: 0.85 } }
        ],
        controls: [
          { key: 'massa', label: 'Sua Massa', type: 'range', min: 10, max: 200, step: 1, unit: 'kg', default: 70 },
          { key: 'pulo', label: 'Altura do Pulo na Terra', type: 'range', min: 0.1, max: 1.5, step: 0.05, unit: 'm', default: 0.5 }
        ],
        compute(v) {
          const worlds = [
            { name: 'Lua', g: 1.62, color: '#cbd5e1' },
            { name: 'Mercúrio', g: 3.70, color: '#94a3b8' },
            { name: 'Marte', g: 3.72, color: '#f97316' },
            { name: 'Terra', g: 9.81, color: '#06b6d4' },
            { name: 'Saturno', g: 10.44, color: '#eab308' },
            { name: 'Júpiter', g: 24.79, color: '#f59e0b' },
            { name: 'Sol', g: 274.0, color: '#ef4444' }
          ];
          const lua = worlds[0], marte = worlds[2], jup = worlds[5];
          const puloLua = v.pulo * (PHYS.g / lua.g);
          const pesoJup = v.massa * (jup.g / PHYS.g);
          return {
            results: [
              { label: 'Na Lua (g = 1,62)', value: `${fmtNum(v.massa * (lua.g / PHYS.g), 1)} kgf`, sub: `Pulo: ${fmtNum(puloLua, 2)} m`, primary: true },
              { label: 'Em Marte (g = 3,72)', value: `${fmtNum(v.massa * (marte.g / PHYS.g), 1)} kgf`, sub: `Pulo: ${fmtNum(v.pulo * (PHYS.g / marte.g), 2)} m` },
              { label: 'Em Júpiter (g = 24,79)', value: `${fmtNum(pesoJup, 1)} kgf`, sub: `Pulo: ${fmtNum(v.pulo * (PHYS.g / jup.g), 2)} m` }
            ],
            scale: `Na Lua você pularia <strong>${fmtNum(puloLua, 1)} metros</strong> de altura — o suficiente para quase encostar no teto de uma casa! Já no Sol, você pesaria esmagadores <strong>${fmtNum(v.massa * (274 / PHYS.g), 0)} kgf</strong>.`,
            simple: `Sua <strong>massa</strong> (quantidade de matéria) é sempre ${v.massa} kg em qualquer lugar do universo. O que muda é o <strong>peso</strong>, que é a força com que cada planeta puxa você para baixo.`,
            tech: {
              formula: 'P_astro = m · g_astro\nh_astro = h_Terra · (g_Terra / g_astro)',
              steps: `Lua: P = ${v.massa} × 1,62 = ${fmtNum(v.massa * 1.62, 1)} N | h = ${v.pulo} × (9,81/1,62) = ${fmtNum(puloLua, 2)} m\nJúpiter: P = ${v.massa} × 24,79 = ${fmtNum(v.massa * 24.79, 1)} N`,
              consts: ['g_Lua = 1,62 m/s²', 'g_Marte = 3,72 m/s²', 'g_Júpiter = 24,79 m/s²']
            },
            anim: { worlds, pulo: v.pulo }
          };
        },
        draw(ctx, w, h, t, d) {
          ctx.clearRect(0, 0, w, h);
          const list = d.worlds.slice(0, 6);
          const colW = w / list.length;
          const groundY = h - 38;

          list.forEach((pl, i) => {
            const cx = colW * i + colW / 2;
            const jumpM = d.pulo * (PHYS.g / pl.g);
            const maxH = Math.min(groundY - 40, jumpM * 42);
            const bounce = Math.abs(Math.sin(t * (1.8 / Math.sqrt(Math.max(0.3, jumpM)))));
            const y = groundY - 12 - bounce * maxH;

            // Barra de altura máxima
            ctx.strokeStyle = 'rgba(255,255,255,0.12)';
            ctx.beginPath(); ctx.moveTo(cx, groundY); ctx.lineTo(cx, groundY - maxH - 12); ctx.stroke();

            // Astronauta simplificado
            ctx.fillStyle = pl.color;
            ctx.beginPath(); ctx.arc(cx, y, 7, 0, Math.PI * 2); ctx.fill();

            // Rótulo
            ctx.fillStyle = '#cbd5e1';
            ctx.font = '11px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(pl.name, cx, groundY + 16);
            ctx.fillStyle = pl.color;
            ctx.font = '10px monospace';
            ctx.fillText(`${fmtNum(jumpM, 1)}m`, cx, groundY + 30);
          });
        }
      },

      {
        id: 'newton', cat: 2, icon: '🚀', title: '2ª Lei de Newton & Energia Mecânica',
        subtitle: 'Calcule Força Resultante (F = m·a), Energia Cinética e Potencial.',
        keywords: 'newton forca aceleracao energia cinetica potencial mecanica massa',
        presets: [
          { name: 'Carrinho de mercado', values: { m: 25, a: 1.5, v: 2, h: 0 } },
          { name: 'Carro esportivo', values: { m: 1400, a: 8.5, v: 30, h: 0 } },
          { name: 'Elevador subindo', values: { m: 800, a: 1.2, v: 2.5, h: 20 } },
          { name: 'Montanha-russa', values: { m: 600, a: 4, v: 22, h: 35 } }
        ],
        controls: [
          { key: 'm', label: 'Massa (m)', type: 'range', min: 1, max: 3000, step: 1, unit: 'kg', default: 600 },
          { key: 'a', label: 'Aceleração (a)', type: 'range', min: 0, max: 20, step: 0.1, unit: 'm/s²', default: 4 },
          { key: 'v', label: 'Velocidade (v)', type: 'range', min: 0, max: 60, step: 0.5, unit: 'm/s', default: 22 },
          { key: 'h', label: 'Altura (h)', type: 'range', min: 0, max: 100, step: 1, unit: 'm', default: 35 }
        ],
        compute(v) {
          const F = v.m * v.a;
          const Ec = 0.5 * v.m * v.v * v.v;
          const Ep = v.m * PHYS.g * v.h;
          const Em = Ec + Ep;
          return {
            results: [
              { label: 'Força Resultante (F)', value: `${fmtNum(F, 1)} N`, sub: `${fmtNum(F / PHYS.g, 1)} kgf`, primary: true },
              { label: 'Energia Cinética (Ec)', value: `${fmtNum(Ec, 0)} J`, sub: `${fmtNum(Ec / 1000, 1)} kJ` },
              { label: 'Energia Potencial (Ep)', value: `${fmtNum(Ep, 0)} J`, sub: `Total Em = ${fmtNum(Em / 1000, 1)} kJ` }
            ],
            scale: `A energia mecânica total (${fmtNum(Em / 1000, 1)} kJ) seria suficiente para acender uma <strong>lâmpada de 100W por ${fmtNum(Em / 100, 0)} segundos</strong>.`,
            simple: `A 2ª Lei de Newton diz que quanto maior a massa ou a aceleração desejada, maior a força necessária. Já a <strong>energia mecânica</strong> soma o movimento (cinética) com a altura (potencial).`,
            tech: {
              formula: 'F = m · a\nEc = ½ · m · v²\nEp = m · g · h\nEm = Ec + Ep',
              steps: `F = ${v.m} × ${v.a} = ${fmtNum(F, 1)} N\nEc = 0,5 × ${v.m} × ${v.v}² = ${fmtNum(Ec, 1)} J\nEp = ${v.m} × ${PHYS.g} × ${v.h} = ${fmtNum(Ep, 1)} J`,
              consts: [`g = ${PHYS.g} m/s²`]
            },
            anim: { F, Ec, Ep, v: v.v, h: v.h }
          };
        },
        draw(ctx, w, h, t, d) {
          ctx.clearRect(0, 0, w, h);
          const trackY = h * 0.72 - (d.h / 100) * (h * 0.42);
          ctx.strokeStyle = 'rgba(148,163,184,0.35)';
          ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(20, trackY + 20); ctx.lineTo(w - 150, trackY + 20); ctx.stroke();

          // Bloco em movimento
          const bx = 40 + ((t * (25 + d.v * 3)) % (w - 220));
          ctx.fillStyle = '#06b6d4';
          ctx.fillRect(bx, trackY - 16, 44, 34);

          // Vetor Força
          const vecLen = clamp(d.F / 80, 14, 90);
          ctx.strokeStyle = '#facc15';
          ctx.lineWidth = 4;
          ctx.beginPath(); ctx.moveTo(bx + 44, trackY); ctx.lineTo(bx + 44 + vecLen, trackY); ctx.stroke();
          ctx.fillStyle = '#facc15';
          ctx.font = 'bold 11px monospace';
          ctx.fillText(`F = ${fmtNum(d.F, 0)}N`, bx + 48, trackY - 8);

          // Gráfico de barras Ec e Ep à direita
          const maxE = Math.max(1, d.Ec + d.Ep);
          const barX = w - 115, baseY = h - 30, maxBarH = h - 70;
          const hEc = (d.Ec / maxE) * maxBarH;
          const hEp = (d.Ep / maxE) * maxBarH;
          ctx.fillStyle = '#06b6d4'; ctx.fillRect(barX, baseY - hEc, 32, hEc);
          ctx.fillStyle = '#c084fc'; ctx.fillRect(barX + 44, baseY - hEp, 32, hEp);
          ctx.fillStyle = '#cbd5e1'; ctx.font = '11px monospace'; ctx.textAlign = 'center';
          ctx.fillText('Ec', barX + 16, baseY + 15);
          ctx.fillText('Ep', barX + 60, baseY + 15);
        }
      },

      /* -----------------------------------------------------------------------
         CATEGORIA 3: ELETRICIDADE, MAGNETISMO & ONDAS
         ----------------------------------------------------------------------- */
      {
        id: 'ohm', cat: 3, icon: '💡', title: 'Lei de Ohm & Potência Elétrica',
        subtitle: 'Simulador de circuito com tensão, corrente, resistência e brilho da lâmpada.',
        keywords: 'ohm circuito eletricidade tensao corrente resistencia potencia lampada curto',
        presets: [
          { name: 'Pilha + LED (3V, 150Ω)', values: { calc: 'I', V: 3, R: 150, I: 0.02 } },
          { name: 'Ferro 127V (12Ω)', values: { calc: 'I', V: 127, R: 12, I: 10.58 } },
          { name: 'Chuveiro 220V (8,8Ω)', values: { calc: 'I', V: 220, R: 8.8, I: 25 } },
          { name: 'Sobrecarga (12V, 0,2Ω)', values: { calc: 'I', V: 12, R: 0.2, I: 60 } }
        ],
        controls: [
          { key: 'calc', label: 'Calcular qual variável?', type: 'select', default: 'I', options: [
            { label: 'Calcular Corrente (I = V / R)', value: 'I' },
            { label: 'Calcular Tensão (V = R · I)', value: 'V' },
            { label: 'Calcular Resistência (R = V / I)', value: 'R' }
          ]},
          { key: 'V', label: 'Tensão (V)', type: 'range', min: 1, max: 240, step: 1, unit: 'V', default: 127 },
          { key: 'R', label: 'Resistência (R)', type: 'range', min: 0.2, max: 500, step: 0.2, unit: 'Ω', default: 12 },
          { key: 'I', label: 'Corrente (I)', type: 'range', min: 0.01, max: 60, step: 0.05, unit: 'A', default: 10.5 }
        ],
        compute(v) {
          let V = v.V, R = v.R, I = v.I;
          if (v.calc === 'I') I = V / Math.max(0.001, R);
          else if (v.calc === 'V') V = R * I;
          else R = V / Math.max(0.001, I);
          const P = V * I;
          const overload = I > 30;
          return {
            alert: overload ? '⚠️ ALERTA DE SOBRECARGA! Corrente acima de 30 A — em um circuito comum o disjuntor desarmaria ou o fio superaqueceria.' : '',
            results: [
              { label: 'Corrente (I)', value: `${fmtNum(I, 2)} A`, sub: overload ? '⚠️ Sobrecarga!' : 'Fluxo de elétrons', primary: v.calc === 'I' },
              { label: 'Tensão (V)', value: `${fmtNum(V, 1)} V`, sub: 'Diferença de potencial', primary: v.calc === 'V' },
              { label: 'Resistência (R)', value: `${fmtNum(R, 2)} Ω`, sub: 'Oposição à corrente', primary: v.calc === 'R' },
              { label: 'Potência (P)', value: `${fmtNum(P, 1)} W`, sub: `${fmtNum(P / 1000, 2)} kW` }
            ],
            scale: `Por esse fio passam cerca de <strong>${fmtNum(I / PHYS.e, 2)} elétrons por segundo</strong>! A potência dissipada equivale a <strong>${fmtNum(P / 100, 1)} lâmpadas incandescentes de 100W</strong>.`,
            simple: `Imagine a eletricidade como água num cano: a <strong>Tensão (V)</strong> é a pressão, a <strong>Resistência (R)</strong> é o estreitamento do cano, e a <strong>Corrente (I)</strong> é o volume de água passando.`,
            tech: {
              formula: 'V = R · I\nP = V · I = R · I² = V² / R',
              steps: `V = ${fmtNum(V, 2)} V | R = ${fmtNum(R, 2)} Ω | I = ${fmtNum(I, 2)} A\nP = ${fmtNum(V, 2)} × ${fmtNum(I, 2)} = ${fmtNum(P, 2)} W`,
              consts: [`e = ${fmtNum(PHYS.e, 2)} C`]
            },
            anim: { V, R, I, P, overload }
          };
        },
        draw(ctx, w, h, t, d) {
          ctx.clearRect(0, 0, w, h);
          const l = w * 0.2, r = w * 0.8, top = h * 0.24, bot = h * 0.76;

          // Fio do circuito
          ctx.strokeStyle = d.overload ? '#ef4444' : '#475569';
          ctx.lineWidth = 4;
          ctx.strokeRect(l, top, r - l, bot - top);

          // Bateria à esquerda
          ctx.fillStyle = '#060913';
          ctx.fillRect(l - 18, h * 0.42, 36, 46);
          ctx.strokeStyle = '#facc15';
          ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(l - 16, h * 0.46); ctx.lineTo(l + 16, h * 0.46); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(l - 8, h * 0.56); ctx.lineTo(l + 8, h * 0.56); ctx.stroke();

          // Lâmpada no topo
          const glow = clamp(d.P / 1500, 0.08, 1);
          const lx = w * 0.5, ly = top;
          ctx.fillStyle = d.overload ? `rgba(239, 68, 68, ${0.4 + Math.sin(t * 25) * 0.3})` : `rgba(250, 204, 21, ${glow * 0.6})`;
          ctx.beginPath(); ctx.arc(lx, ly, 16 + glow * 26, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = d.overload ? '#fca5a5' : '#fef08a';
          ctx.beginPath(); ctx.arc(lx, ly, 14, 0, Math.PI * 2); ctx.fill();

          // Elétrons fluindo pelo retângulo
          const perim = 2 * ((r - l) + (bot - top));
          const speed = clamp(d.I * 18, 15, 320);
          ctx.fillStyle = '#38bdf8';
          for (let i = 0; i < 14; i++) {
            const pos = ((t * speed + (i * perim) / 14) % perim);
            let ex = l, ey = top;
            const wRect = r - l, hRect = bot - top;
            if (pos < wRect) { ex = l + pos; ey = top; }
            else if (pos < wRect + hRect) { ex = r; ey = top + (pos - wRect); }
            else if (pos < 2 * wRect + hRect) { ex = r - (pos - wRect - hRect); ey = bot; }
            else { ex = l; ey = bot - (pos - 2 * wRect - hRect); }
            ctx.beginPath(); ctx.arc(ex, ey, 4, 0, Math.PI * 2); ctx.fill();
          }

          ctx.fillStyle = '#e2e8f0';
          ctx.font = '12px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(`I = ${fmtNum(d.I, 2)} A  |  P = ${fmtNum(d.P, 0)} W`, w * 0.5, bot + 26);
        }
      },

      {
        id: 'doppler', cat: 3, icon: '🚑', title: 'Efeito Doppler (Som em Movimento)',
        subtitle: 'Por que a sirene fica mais aguda ao se aproximar e mais grave ao se afastar?',
        keywords: 'doppler som sirene ambulancia frequencia mach supersonico onda',
        presets: [
          { name: 'Ambulância (80 km/h)', values: { f0: 700, vel: 80, dir: 1 } },
          { name: 'Fórmula 1 (320 km/h)', values: { f0: 1100, vel: 320, dir: 1 } },
          { name: 'Trem afastando (90 km/h)', values: { f0: 420, vel: 90, dir: -1 } },
          { name: 'Caça Supersônico', values: { f0: 500, vel: 1300, dir: 1 } }
        ],
        controls: [
          { key: 'f0', label: 'Frequência Original (f₀)', type: 'range', min: 100, max: 2000, step: 10, unit: 'Hz', default: 700 },
          { key: 'vel', label: 'Velocidade da Fonte', type: 'range', min: 0, max: 1600, step: 5, unit: 'km/h', default: 80 },
          { key: 'dir', label: 'Direção em relação a você', type: 'select', default: 1, options: [
            { label: 'Aproximando-se (+ agudo)', value: 1 },
            { label: 'Afastando-se (+ grave)', value: -1 }
          ]}
        ],
        compute(v) {
          const vsom = 343; // m/s a 20°C
          const vf = v.vel / 3.6;
          const mach = vf / vsom;
          const supersonic = v.dir === 1 && vf >= vsom;
          const fObs = supersonic ? Infinity : v.f0 * (vsom / (vsom - v.dir * vf));
          const diffPct = supersonic ? Infinity : ((fObs - v.f0) / v.f0) * 100;
          return {
            alert: supersonic ? '💥 ESTRONDO SÔNICO! A fonte atingiu ou superou a velocidade do som (Mach ≥ 1), formando um Cone de Mach.' : '',
            results: [
              { label: 'Frequência Percebida', value: supersonic ? 'Cone de Mach!' : `${fmtNum(fObs, 1)} Hz`, sub: supersonic ? 'Barreira do som rompida' : `${diffPct >= 0 ? '+' : ''}${fmtNum(diffPct, 1)}% de variação`, primary: true },
              { label: 'Número de Mach', value: `Mach ${fmtNum(mach, 2)}`, sub: `${fmtNum(vf, 1)} m/s` },
              { label: 'Som Percebido', value: v.dir === 1 ? 'Mais Agudo' : 'Mais Grave', sub: `Original: ${v.f0} Hz` }
            ],
            scale: supersonic
              ? `A fonte viaja a <strong>${fmtNum(mach, 2)} vezes a velocidade do som</strong> — você só ouviria o estrondo sônico depois que ela já passou por você!`
              : `A mudança de ${fmtNum(Math.abs(diffPct), 1)}% equivale a alterar o tom musical em cerca de <strong>${fmtNum(Math.abs(12 * Math.log2(fObs / v.f0)), 1)} semitons</strong>.`,
            simple: `Quando uma ambulância corre na sua direção, ela "espreme" as ondas sonoras na frente dela, deixando o som mais agudo. Ao passar, ela estica as ondas atrás, deixando o som mais grave.`,
            tech: {
              formula: 'f_obs = f₀ · [ v_som / (v_som ∓ v_fonte) ]',
              steps: `v_fonte = ${v.vel} / 3,6 = ${fmtNum(vf, 2)} m/s\nf_obs = ${v.f0} × [ 343 / (343 ${v.dir === 1 ? '-' : '+'} ${fmtNum(vf, 2)}) ] = ${supersonic ? '∞ (Mach ≥ 1)' : fmtNum(fObs, 1) + ' Hz'}`,
              consts: ['v_som(20°C) = 343 m/s']
            },
            anim: { mach, dir: v.dir }
          };
        },
        draw(ctx, w, h, t, d) {
          ctx.clearRect(0, 0, w, h);
          const cy = h * 0.5;
          const speedPx = clamp(d.mach * 110, 0, 175);
          const srcX = ((t * speedPx) % (w + 100)) - 50;

          // Frentes de onda circulares emitidas no passado
          for (let i = 1; i <= 10; i++) {
            const age = (i * 0.16) + ((t * 0.8) % 0.16);
            const emitX = srcX - speedPx * age;
            const radius = 110 * age;
            ctx.strokeStyle = `rgba(250, 204, 21, ${Math.max(0.08, 1 - age * 0.55)})`;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(emitX, cy, radius, 0, Math.PI * 2);
            ctx.stroke();
          }

          // Fonte sonora
          ctx.fillStyle = '#ef4444';
          ctx.beginPath(); ctx.arc(srcX, cy, 8, 0, Math.PI * 2); ctx.fill();
        }
      },

      {
        id: 'snell', cat: 3, icon: '💎', title: 'Refração da Luz (Lei de Snell)',
        subtitle: 'Observe um laser dobrar de direção e o segredo da fibra óptica.',
        keywords: 'refracao luz snell laser fibra optica diamante agua vidro reflexao total',
        presets: [
          { name: 'Ar → Água (45°)', values: { ang: 45, n1: 1.0003, n2: 1.333 } },
          { name: 'Fibra Óptica (Vidro → Ar)', values: { ang: 50, n1: 1.52, n2: 1.0003 } },
          { name: 'Brilho do Diamante', values: { ang: 30, n1: 2.417, n2: 1.0003 } },
          { name: 'Ar → Vidro (60°)', values: { ang: 60, n1: 1.0003, n2: 1.52 } }
        ],
        controls: [
          { key: 'ang', label: 'Ângulo de Incidência (θ₁)', type: 'range', min: 1, max: 89, step: 1, unit: '°', default: 45 },
          { key: 'n1', label: 'Meio 1 (Origem)', type: 'select', default: 1.0003, options: [
            { label: 'Vácuo (n = 1,000)', value: 1.0 },
            { label: 'Ar (n = 1,0003)', value: 1.0003 },
            { label: 'Água (n = 1,333)', value: 1.333 },
            { label: 'Vidro (n = 1,520)', value: 1.52 },
            { label: 'Diamante (n = 2,417)', value: 2.417 }
          ]},
          { key: 'n2', label: 'Meio 2 (Destino)', type: 'select', default: 1.333, options: [
            { label: 'Vácuo (n = 1,000)', value: 1.0 },
            { label: 'Ar (n = 1,0003)', value: 1.0003 },
            { label: 'Água (n = 1,333)', value: 1.333 },
            { label: 'Vidro (n = 1,520)', value: 1.52 },
            { label: 'Diamante (n = 2,417)', value: 2.417 }
          ]}
        ],
        compute(v) {
          const rad1 = (v.ang * Math.PI) / 180;
          const sin2 = (v.n1 / v.n2) * Math.sin(rad1);
          const tir = sin2 > 1;
          const ang2 = tir ? null : (Math.asin(sin2) * 180) / Math.PI;
          const crit = v.n1 > v.n2 ? (Math.asin(v.n2 / v.n1) * 180) / Math.PI : null;
          const v2 = PHYS.c / v.n2;
          return {
            results: [
              { label: 'Ângulo Refratado (θ₂)', value: tir ? 'Reflexão Total!' : `${fmtNum(ang2, 1)}°`, sub: tir ? 'Princípio da Fibra Óptica' : 'Desvio do feixe', primary: true },
              { label: 'Ângulo Crítico', value: crit ? `${fmtNum(crit, 1)}°` : 'Não ocorre', sub: crit ? 'Acima disso, reflete 100%' : 'n₁ ≤ n₂' },
              { label: 'Velocidade no Meio 2', value: `${fmtNum(v2 / 1e6, 1)} Mm/s`, sub: `${fmtNum((1 / v.n2) * 100, 1)}% de c` }
            ],
            scale: tir
              ? `A luz ficou <strong>100% presa no Meio 1</strong>! É exatamente assim que cabos de fibra óptica levam internet pelos oceanos na velocidade da luz.`
              : `Ao entrar no Meio 2, a luz desacelera para <strong>${fmtNum(v2 / 1e3, 0)} km/s</strong> — ainda rápida o bastante para dar ${fmtNum(v2 / 40075000, 1)} voltas na Terra por segundo.`,
            simple: `Quando a luz muda de material (como do ar para a água), sua velocidade muda e o feixe "entorta". Se ela tentar sair de um meio muito denso num ângulo inclinado demais, ela bate e volta como num espelho perfeito.`,
            tech: {
              formula: 'n₁ · sen(θ₁) = n₂ · sen(θ₂)\nθ_crítico = arcsen(n₂ / n₁)',
              steps: `sen(θ₂) = (${v.n1} / ${v.n2}) × sen(${v.ang}°) = ${fmtNum(sin2, 4)}\n${tir ? 'Como sen(θ₂) > 1, ocorre Reflexão Interna Total!' : `θ₂ = ${fmtNum(ang2, 2)}°`}`,
              consts: [`c = ${fmtNum(PHYS.c, 0)} m/s`]
            },
            anim: { ang1: v.ang, ang2, tir, n1: v.n1, n2: v.n2 }
          };
        },
        draw(ctx, w, h, t, d) {
          ctx.clearRect(0, 0, w, h);
          const cx = w * 0.5, cy = h * 0.5;
          const len = Math.min(w, h) * 0.44;

          // Meio 1 (topo) e Meio 2 (base)
          ctx.fillStyle = `rgba(6, 182, 212, ${clamp((d.n1 - 1) * 0.14, 0.02, 0.22)})`;
          ctx.fillRect(0, 0, w, cy);
          ctx.fillStyle = `rgba(56, 189, 248, ${clamp((d.n2 - 1) * 0.18, 0.05, 0.32)})`;
          ctx.fillRect(0, cy, w, cy);

          // Interface e Linha Normal
          ctx.strokeStyle = 'rgba(255,255,255,0.35)';
          ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(w, cy); ctx.stroke();
          ctx.setLineDash([5, 5]);
          ctx.beginPath(); ctx.moveTo(cx, 16); ctx.lineTo(cx, h - 16); ctx.stroke();
          ctx.setLineDash([]);

          // Raio incidente
          const r1 = (d.ang1 * Math.PI) / 180;
          const ix = cx - Math.sin(r1) * len, iy = cy - Math.cos(r1) * len;
          ctx.strokeStyle = '#facc15';
          ctx.lineWidth = 3.5;
          ctx.shadowColor = '#facc15';
          ctx.shadowBlur = 10;
          ctx.beginPath(); ctx.moveTo(ix, iy); ctx.lineTo(cx, cy); ctx.stroke();

          // Raio refletido
          const rx = cx + Math.sin(r1) * len, ry = cy - Math.cos(r1) * len;
          ctx.strokeStyle = d.tir ? '#facc15' : 'rgba(250, 204, 21, 0.28)';
          ctx.lineWidth = d.tir ? 3.5 : 2;
          ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(rx, ry); ctx.stroke();

          // Raio refratado
          if (!d.tir && d.ang2 !== null) {
            const r2 = (d.ang2 * Math.PI) / 180;
            const tx = cx + Math.sin(r2) * len, ty = cy + Math.cos(r2) * len;
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 3.5;
            ctx.shadowColor = '#38bdf8';
            ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(tx, ty); ctx.stroke();
          }
          ctx.shadowBlur = 0;
        }
      },

      /* -----------------------------------------------------------------------
         CATEGORIA 4: TERMODINÂMICA & FLUIDOS
         ----------------------------------------------------------------------- */
      {
        id: 'gases', cat: 4, icon: '🌡️', title: 'Gases Ideais (P·V = n·R·T)',
        subtitle: 'Observe moléculas agitando-se e a pressão mudar dentro de um cilindro.',
        keywords: 'gas ideal pressao volume temperatura moleculas termodinamica pistao panela',
        presets: [
          { name: 'Ar ambiente (1 mol)', values: { temp: 25, vol: 22.4, mols: 1 } },
          { name: 'Panela de pressão', values: { temp: 120, vol: 5, mols: 0.4 } },
          { name: 'Balão no freezer', values: { temp: -20, vol: 4, mols: 0.2 } },
          { name: 'Cilindro de mergulho', values: { temp: 25, vol: 12, mols: 98 } }
        ],
        controls: [
          { key: 'temp', label: 'Temperatura (T)', type: 'range', min: -100, max: 300, step: 1, unit: '°C', default: 25 },
          { key: 'vol', label: 'Volume do Cilindro (V)', type: 'range', min: 1, max: 50, step: 0.5, unit: 'L', default: 22.4 },
          { key: 'mols', label: 'Quantidade de Gás (n)', type: 'range', min: 0.1, max: 100, step: 0.1, unit: 'mol', default: 1 }
        ],
        compute(v) {
          const T = v.temp + 273.15;
          const Vm3 = v.vol / 1000;
          const Ppa = (v.mols * PHYS.R * T) / Vm3;
          const Patm = Ppa / 101325;
          return {
            results: [
              { label: 'Pressão (atm)', value: `${fmtNum(Patm, 2)} atm`, sub: `${fmtNum(Ppa / 1000, 1)} kPa`, primary: true },
              { label: 'Temperatura Absoluta', value: `${fmtNum(T, 2)} K`, sub: `${v.temp} °C` },
              { label: 'Pressão em Pascal', value: `${fmtNum(Ppa, 0)} Pa`, sub: `${v.mols} mol em ${v.vol} L` }
            ],
            scale: `Essa pressão equivale a <strong>${fmtNum(Patm, 1)} atmosferas</strong> — como se você estivesse a <strong>${fmtNum(Math.max(0, (Patm - 1) * 10), 1)} metros</strong> de profundidade debaixo d'água.`,
            simple: `Temperatura é o quanto as moléculas estão agitadas! Quando você esquenta o gás ou diminui o espaço do pistão, as moléculas batem com mais força e frequência nas paredes, aumentando a pressão.`,
            tech: {
              formula: 'P · V = n · R · T  ⇒  P = (n · R · T) / V',
              steps: `T = ${v.temp} + 273,15 = ${fmtNum(T, 2)} K\nV = ${v.vol} L = ${fmtNum(Vm3, 4)} m³\nP = (${v.mols} × ${PHYS.R} × ${fmtNum(T, 2)}) / ${fmtNum(Vm3, 4)} = ${fmtNum(Ppa, 0)} Pa (${fmtNum(Patm, 2)} atm)`,
              consts: [`R = ${PHYS.R} J/(mol·K)`, '1 atm = 101.325 Pa']
            },
            anim: { T, vol: v.vol, Patm, temp: v.temp }
          };
        },
        draw(ctx, w, h, t, d) {
          ctx.clearRect(0, 0, w, h);
          const cylX = w * 0.22, cylY = 30, cylW = w * 0.56, maxH = h - 60;
          const fillH = 55 + (d.vol / 50) * (maxH - 55);
          const pistonY = cylY + maxH - fillH;

          // Cilindro
          ctx.strokeStyle = '#64748b';
          ctx.lineWidth = 4;
          ctx.strokeRect(cylX, cylY, cylW, maxH);

          // Pistão
          ctx.fillStyle = '#475569';
          ctx.fillRect(cylX + 2, pistonY - 14, cylW - 4, 14);
          ctx.fillRect(w * 0.5 - 8, cylY, 16, pistonY - cylY - 14);

          // Cor térmica das moléculas
          const heat = clamp((d.temp + 100) / 400, 0, 1);
          const col = `rgb(${Math.round(50 + heat * 205)}, ${Math.round(160 - heat * 70)}, ${Math.round(255 - heat * 215)})`;
          const spd = 25 + heat * 160;

          // 45 moléculas quicando deterministicamente
          ctx.fillStyle = col;
          for (let i = 0; i < 45; i++) {
            const sx = ((i * 73.1 + t * spd * (0.7 + (i % 5) * 0.15)) % ((cylW - 20) * 2));
            const sy = ((i * 41.7 + t * spd * (0.6 + (i % 4) * 0.2)) % ((fillH - 16) * 2));
            const mx = cylX + 10 + (sx > cylW - 20 ? (cylW - 20) * 2 - sx : sx);
            const my = pistonY + 8 + (sy > fillH - 16 ? (fillH - 16) * 2 - sy : sy);
            ctx.beginPath(); ctx.arc(mx, my, 3.5, 0, Math.PI * 2); ctx.fill();
          }

          ctx.fillStyle = '#f97316';
          ctx.font = 'bold 13px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(`P = ${fmtNum(d.Patm, 2)} atm`, w * 0.5, h - 10);
        }
      },

      {
        id: 'empuxo', cat: 4, icon: '⚓', title: 'Empuxo e Flutuação (Arquimedes)',
        subtitle: 'Descubra se o objeto boia ou afunda e quanto fica submerso.',
        keywords: 'empuxo arquimedes boia afunda densidade agua mar morto mercurio iceberg',
        presets: [
          { name: 'Iceberg no oceano', values: { rhoObj: 917, vol: 100, rhoLiq: 1025 } },
          { name: 'Madeira na água', values: { rhoObj: 600, vol: 20, rhoLiq: 1000 } },
          { name: 'Pessoa no Mar Morto', values: { rhoObj: 985, vol: 70, rhoLiq: 1240 } },
          { name: 'Ferro no Mercúrio', values: { rhoObj: 7870, vol: 10, rhoLiq: 13600 } }
        ],
        controls: [
          { key: 'rhoObj', label: 'Material do Objeto', type: 'select', default: 917, options: [
            { label: 'Madeira (600 kg/m³)', value: 600 },
            { label: 'Gelo (917 kg/m³)', value: 917 },
            { label: 'Corpo Humano (985 kg/m³)', value: 985 },
            { label: 'Alumínio (2700 kg/m³)', value: 2700 },
            { label: 'Ferro (7870 kg/m³)', value: 7870 },
            { label: 'Ouro (19320 kg/m³)', value: 19320 }
          ]},
          { key: 'vol', label: 'Volume do Objeto', type: 'range', min: 1, max: 200, step: 1, unit: 'L', default: 100 },
          { key: 'rhoLiq', label: 'Líquido do Tanque', type: 'select', default: 1000, options: [
            { label: 'Óleo (850 kg/m³)', value: 850 },
            { label: 'Água Doce (1000 kg/m³)', value: 1000 },
            { label: 'Água do Mar (1025 kg/m³)', value: 1025 },
            { label: 'Mar Morto (1240 kg/m³)', value: 1240 },
            { label: 'Mercúrio Líquido (13600 kg/m³)', value: 13600 }
          ]}
        ],
        compute(v) {
          const Vm3 = v.vol / 1000;
          const massa = v.rhoObj * Vm3;
          const peso = massa * PHYS.g;
          const empuxoMax = v.rhoLiq * Vm3 * PHYS.g;
          const boia = v.rhoObj <= v.rhoLiq;
          const subPct = boia ? (v.rhoObj / v.rhoLiq) * 100 : 100;
          return {
            results: [
              { label: 'Resultado', value: boia ? 'BOIA! 🏊' : 'AFUNDA! ⚓', sub: `${fmtNum(subPct, 1)}% submerso`, primary: true },
              { label: 'Peso do Objeto', value: `${fmtNum(peso, 1)} N`, sub: `Massa: ${fmtNum(massa, 1)} kg` },
              { label: 'Empuxo Máximo', value: `${fmtNum(empuxoMax, 1)} N`, sub: `ρ_líq = ${v.rhoLiq} kg/m³` }
            ],
            scale: boia
              ? `Exatamente <strong>${fmtNum(subPct, 1)}%</strong> do volume fica embaixo do líquido e <strong>${fmtNum(100 - subPct, 1)}%</strong> fica para fora — é por isso que a maior parte de um iceberg fica escondida!`
              : `O peso vence o empuxo por <strong>${fmtNum(peso - empuxoMax, 1)} N</strong>, fazendo o objeto ir direto para o fundo do tanque.`,
            simple: `Um objeto boia sempre que for <strong>menos denso</strong> que o líquido. Até um bloco pesado de ferro consegue boiar se você colocá-lo em mercúrio líquido!`,
            tech: {
              formula: 'E = ρ_líq · V_sub · g\nP = ρ_obj · V · g\n% submersa = (ρ_obj / ρ_líq) × 100%',
              steps: `P = ${v.rhoObj} × ${Vm3} × ${PHYS.g} = ${fmtNum(peso, 1)} N\nE_max = ${v.rhoLiq} × ${Vm3} × ${PHYS.g} = ${fmtNum(empuxoMax, 1)} N`,
              consts: [`g = ${PHYS.g} m/s²`]
            },
            anim: { boia, subPct, rhoLiq: v.rhoLiq }
          };
        },
        draw(ctx, w, h, t, d) {
          ctx.clearRect(0, 0, w, h);
          const waterY = h * 0.42;
          const col = d.rhoLiq === 13600 ? 'rgba(148,163,184,0.65)' : d.rhoLiq === 850 ? 'rgba(234,179,8,0.45)' : 'rgba(14,165,233,0.48)';

          // Líquido com onda suave
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.moveTo(0, h);
          for (let x = 0; x <= w; x += 20) {
            ctx.lineTo(x, waterY + Math.sin(t * 2.5 + x * 0.03) * 4);
          }
          ctx.lineTo(w, h);
          ctx.closePath();
          ctx.fill();

          // Bloco flutuando ou no fundo
          const size = 66;
          const bx = w * 0.5 - size / 2;
          const bob = d.boia ? Math.sin(t * 2.5) * 4 : 0;
          const by = d.boia
            ? waterY - size * (1 - d.subPct / 100) + bob
            : h - size - 14;

          ctx.fillStyle = '#f97316';
          ctx.fillRect(bx, by, size, size);
          ctx.strokeStyle = '#ffedd5';
          ctx.lineWidth = 2;
          ctx.strokeRect(bx, by, size, size);

          ctx.fillStyle = '#fff';
          ctx.font = 'bold 12px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(d.boia ? `${fmtNum(d.subPct, 0)}%` : 'FUNDO', w * 0.5, by + size / 2 + 4);
        }
      },

      /* -----------------------------------------------------------------------
         CATEGORIA 5: FÍSICA EXCEPCIONAL & EXTREMA
         ----------------------------------------------------------------------- */
      {
        id: 'relatividade', cat: 5, icon: '⏳', title: 'Dilatação Temporal de Einstein',
        subtitle: 'Viaje perto da velocidade da luz e veja o tempo desacelerar na nave.',
        keywords: 'einstein relatividade tempo viagem nave luz lorentz dilatacao futuro',
        presets: [
          { name: 'Foguete Apollo (0,0037% c)', values: { vPct: 0.004, anos: 1 } },
          { name: 'Nave a 50% de c', values: { vPct: 50, anos: 5 } },
          { name: 'Interestelar (90% c)', values: { vPct: 90, anos: 5 } },
          { name: 'Limite extremo (99,9% c)', values: { vPct: 99.9, anos: 1 } }
        ],
        controls: [
          { key: 'vPct', label: 'Velocidade da Nave (% de c)', type: 'range', min: 0, max: 99.999, step: 0.001, unit: '% c', default: 90 },
          { key: 'anos', label: 'Tempo na Nave (Δt₀)', type: 'range', min: 0.5, max: 50, step: 0.5, unit: 'anos', default: 5 }
        ],
        compute(v) {
          let alert = '';
          let beta = v.vPct / 100;
          if (beta >= 1) {
            beta = 0.99999;
            alert = '🚀 OPS! Einstein proíbe: objetos com massa precisariam de energia INFINITA para atingir 100% da velocidade da luz! Limitamos para 99,999% de c.';
          }
          const gamma = 1 / Math.sqrt(1 - beta * beta);
          const tTerra = v.anos * gamma;
          const diff = tTerra - v.anos;
          return {
            alert,
            results: [
              { label: 'Tempo na Terra', value: `${fmtNum(tTerra, 2)} anos`, sub: `Enquanto passaram ${v.anos} anos na nave`, primary: true },
              { label: 'Fator de Lorentz (γ)', value: `${fmtNum(gamma, 3)}×`, sub: 'Fator de dilatação' },
              { label: 'Salto para o Futuro', value: `+${fmtNum(diff, 2)} anos`, sub: 'Diferença de idade' }
            ],
            scale: `Ao voltar para a Terra após <strong>${v.anos} anos</strong> no seu relógio, seus amigos terão envelhecido <strong>${fmtNum(tTerra, 1)} anos</strong> — uma viagem real de <strong>${fmtNum(diff, 1)} anos para o futuro</strong>!`,
            simple: `A velocidade da luz é a mesma para todos. Para que isso funcione, o próprio <strong>tempo passa mais devagar</strong> para quem se move muito rápido. Isso não é ficção: satélites GPS corrigem esse efeito todo dia!`,
            tech: {
              formula: 'γ = 1 / √(1 - v²/c²)\nΔt_Terra = γ · Δt_nave',
              steps: `β = v/c = ${beta.toFixed(5)}\nγ = 1 / √(1 - ${beta.toFixed(5)}²) = ${fmtNum(gamma, 4)}\nΔt_Terra = ${fmtNum(gamma, 4)} × ${v.anos} = ${fmtNum(tTerra, 2)} anos`,
              consts: [`c = ${fmtNum(PHYS.c, 0)} m/s`]
            },
            anim: { gamma, beta }
          };
        },
        draw(ctx, w, h, t, d) {
          ctx.clearRect(0, 0, w, h);
          // Estrelas em movimento
          ctx.fillStyle = 'rgba(255,255,255,0.45)';
          for (let i = 0; i < 30; i++) {
            const sx = ((i * 97 - t * (20 + d.beta * 220)) % w + w) % w;
            const sy = (i * 53) % h;
            ctx.fillRect(sx, sy, 2 + d.beta * 14, 1.5);
          }

          const drawClock = (cx, cy, label, speed, color) => {
            const r = Math.min(w, h) * 0.24;
            ctx.strokeStyle = color;
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
            const a = t * speed - Math.PI / 2;
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(cx + Math.cos(a) * (r * 0.78), cy + Math.sin(a) * (r * 0.78));
            ctx.stroke();
            ctx.fillStyle = '#e2e8f0';
            ctx.font = 'bold 12px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(label, cx, cy + r + 22);
          };

          const earthSpeed = Math.min(28, 1.2 * d.gamma);
          drawClock(w * 0.3, h * 0.48, 'Relógio da Nave', 1.2, '#c084fc');
          drawClock(w * 0.7, h * 0.48, `Relógio da Terra (${fmtNum(d.gamma, 1)}×)`, earthSpeed, '#06b6d4');
        }
      },

      {
        id: 'emc2', cat: 5, icon: '💥', title: 'Equivalência Massa-Energia (E = m·c²)',
        subtitle: 'Quanta energia pura está escondida dentro de qualquer objeto?',
        keywords: 'einstein emc2 massa energia nuclear moeda areia bomba tnt',
        presets: [
          { name: '1 grão de areia (1 mg)', values: { massa: 1, unit: 1e-6 } },
          { name: '1 clipe de papel (1 g)', values: { massa: 1, unit: 1e-3 } },
          { name: 'Moeda de 1 Real (7 g)', values: { massa: 7, unit: 1e-3 } },
          { name: '1 maçã (150 g)', values: { massa: 150, unit: 1e-3 } }
        ],
        controls: [
          { key: 'massa', label: 'Massa do Objeto', type: 'range', min: 0.1, max: 500, step: 0.1, unit: 'un.', default: 7 },
          { key: 'unit', label: 'Unidade da Massa', type: 'select', default: 1e-3, options: [
            { label: 'Miligramas (mg)', value: 1e-6 },
            { label: 'Gramas (g)', value: 1e-3 },
            { label: 'Quilogramas (kg)', value: 1 },
            { label: 'Toneladas (t)', value: 1000 }
          ]}
        ],
        compute(v) {
          const mKg = v.massa * v.unit;
          const E = mKg * PHYS.c * PHYS.c;
          const kwh = E / 3.6e6;
          const mtTNT = E / 4.184e15;
          const casasMes = kwh / 200;
          return {
            results: [
              { label: 'Energia Pura (E)', value: `${fmtNum(E, 2)} J`, sub: bigName(E) + ' de Joules', primary: true },
              { label: 'Em Megatons de TNT', value: `${fmtNum(mtTNT, 3)} Mt`, sub: '1 Mt = 1 milhão ton TNT' },
              { label: 'Em Energia Elétrica', value: `${fmtNum(kwh, 2)} kWh`, sub: `${fmtNum(casasMes, 1)} casas por 1 mês` }
            ],
            scale: `Se toda essa massa virasse energia pura, ela manteria cerca de <strong>${fmtNum(casasMes, 1)} casas ligadas por um mês</strong> (ou equivaleria a <strong>${fmtNum(mtTNT * 66.7, 1)} bombas de Hiroshima</strong>)!`,
            simple: `Matéria é "energia congelada". Como a velocidade da luz ao quadrado (c²) é um número gigantesco (~90 quatrilhões), até uma simples moeda guarda energia para abastecer uma cidade inteira.`,
            tech: {
              formula: 'E = m · c²',
              steps: `m = ${fmtNum(mKg, 6)} kg\nE = ${fmtNum(mKg, 6)} × (${PHYS.c})² = ${fmtNum(E, 3)} J`,
              consts: [`c = ${PHYS.c} m/s`, '1 Mt TNT = 4,184 × 10¹⁵ J']
            },
            anim: { E }
          };
        },
        draw(ctx, w, h, t, d) {
          ctx.clearRect(0, 0, w, h);
          const cx = w * 0.5, cy = h * 0.5;
          const intensity = clamp(Math.log10(Math.max(1, d.E)) / 20, 0.3, 1);

          // Ondas de choque radiais
          for (let i = 0; i < 4; i++) {
            const p = (t * 0.7 + i * 0.25) % 1;
            const r = 10 + p * Math.min(w, h) * 0.45;
            ctx.strokeStyle = `rgba(217, 70, 239, ${(1 - p) * intensity})`;
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
          }

          // Núcleo brilhante
          const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, 45 * intensity);
          grad.addColorStop(0, '#ffffff');
          grad.addColorStop(0.4, '#e879f9');
          grad.addColorStop(1, 'rgba(192, 132, 252, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath(); ctx.arc(cx, cy, 45 * intensity, 0, Math.PI * 2); ctx.fill();
        }
      },

      {
        id: 'buraco_negro', cat: 5, icon: '🕳️', title: 'Criador de Buracos Negros',
        subtitle: 'Calcule o Raio de Schwarzschild: o tamanho para virar um buraco negro.',
        keywords: 'buraco negro schwarzschild horizonte eventos gravidade sol terra everest',
        presets: [
          { name: 'Terra (5,97×10²⁴ kg)', values: { mant: 5.97, exp: 24 } },
          { name: 'Sol (1,99×10³⁰ kg)', values: { mant: 1.99, exp: 30 } },
          { name: 'Monte Everest (1,6×10¹⁴ kg)', values: { mant: 1.6, exp: 14 } },
          { name: 'Sagitário A* (8,54×10³⁶ kg)', values: { mant: 8.54, exp: 36 } }
        ],
        controls: [
          { key: 'mant', label: 'Massa (Mantissa)', type: 'range', min: 1, max: 9.99, step: 0.01, unit: '×10ⁿ', default: 5.97 },
          { key: 'exp', label: 'Expoente de 10 (kg)', type: 'range', min: 1, max: 40, step: 1, unit: '10ⁿ kg', default: 24 }
        ],
        compute(v) {
          const M = v.mant * Math.pow(10, v.exp);
          const Rs = (2 * PHYS.G * M) / (PHYS.c * PHYS.c);
          let rsFmt = `${fmtNum(Rs, 2)} m`;
          if (Rs >= 1e3) rsFmt = `${fmtNum(Rs / 1e3, 2)} km`;
          else if (Rs < 1 && Rs >= 1e-3) rsFmt = `${fmtNum(Rs * 1e3, 2)} mm`;
          else if (Rs < 1e-3 && Rs >= 1e-9) rsFmt = `${fmtNum(Rs * 1e9, 2)} nm`;
          return {
            results: [
              { label: 'Raio de Schwarzschild (Rₛ)', value: rsFmt, sub: `${fmtNum(Rs, 2)} metros`, primary: true },
              { label: 'Diâmetro do Horizonte', value: `${fmtNum(Rs * 2, 2)} m`, sub: 'Ponto sem retorno' },
              { label: 'Massa Inserida', value: `${v.mant.toFixed(2).replace('.', ',')} × 10${toSup(v.exp)} kg`, sub: `${fmtNum(M / 5.972e24, 2)} Massas Terrestres` }
            ],
            scale: Rs < 0.02 && Rs > 0.005
              ? `A Terra inteira precisaria ser esmagada até o tamanho de uma <strong>bolinha de gude (~9 mm de raio)</strong> para virar um buraco negro!`
              : `Qualquer coisa que cruzar esse raio de <strong>${rsFmt}</strong> nunca mais escapa — nem mesmo a luz.`,
            simple: `Um buraco negro não precisa ser gigante: qualquer objeto pode virar um se toda a sua massa for comprimida dentro do seu <strong>Raio de Schwarzschild</strong>.`,
            tech: {
              formula: 'Rₛ = (2 · G · M) / c²',
              steps: `M = ${v.mant} × 10^${v.exp} kg\nRₛ = (2 × ${PHYS.G} × M) / (${PHYS.c})² = ${fmtNum(Rs, 3)} m`,
              consts: [`G = ${PHYS.G} N·m²/kg²`, `c = ${PHYS.c} m/s`]
            },
            anim: { exp: v.exp }
          };
        },
        draw(ctx, w, h, t, d) {
          ctx.clearRect(0, 0, w, h);
          const cx = w * 0.5, cy = h * 0.5;
          const r = 24 + (d.exp / 40) * 32;

          // Anel de lente gravitacional
          ctx.strokeStyle = 'rgba(217, 70, 239, 0.55)';
          ctx.lineWidth = 4;
          ctx.beginPath(); ctx.arc(cx, cy, r + 14, 0, Math.PI * 2); ctx.stroke();

          // Disco de acreção girando
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(0.25);
          for (let i = 0; i < 3; i++) {
            ctx.strokeStyle = i === 0 ? '#f97316' : '#c084fc';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.ellipse(0, 0, r * (1.8 + i * 0.35), r * (0.45 + i * 0.1), 0, t + i, t + i + Math.PI * 1.4);
            ctx.stroke();
          }
          ctx.restore();

          // Horizonte de eventos (negro absoluto)
          ctx.fillStyle = '#000000';
          ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
        }
      },

      {
        id: 'escape', cat: 5, icon: '🛸', title: 'Velocidade de Escape Cósmica',
        subtitle: 'Qual velocidade um foguete precisa para vencer a gravidade de um astro?',
        keywords: 'velocidade escape foguete espaco gravidade lua terra jupiter sol estrela neutrons',
        presets: [
          { name: 'Terra', values: { mRel: 1, rRel: 1 } },
          { name: 'Lua', values: { mRel: 0.0123, rRel: 0.273 } },
          { name: 'Júpiter', values: { mRel: 317.8, rRel: 11.2 } },
          { name: 'Sol', values: { mRel: 333000, rRel: 109 } }
        ],
        controls: [
          { key: 'mRel', label: 'Massa (em Massas Terrestres)', type: 'range', min: 0.01, max: 350000, step: 0.1, unit: 'M⊕', default: 1 },
          { key: 'rRel', label: 'Raio (em Raios Terrestres)', type: 'range', min: 0.1, max: 120, step: 0.1, unit: 'R⊕', default: 1 }
        ],
        compute(v) {
          const M = v.mRel * 5.9722e24;
          const R = v.rRel * 6.371e6;
          const ve = Math.sqrt((2 * PHYS.G * M) / R);
          const veKms = ve / 1000;
          const pctC = (ve / PHYS.c) * 100;
          return {
            results: [
              { label: 'Velocidade de Escape', value: `${fmtNum(veKms, 2)} km/s`, sub: `${fmtNum(ve * 3.6, 0)} km/h`, primary: true },
              { label: 'Em % da Luz (c)', value: `${fmtNum(pctC, 4)}% c`, sub: pctC >= 100 ? 'Buraco Negro!' : 'Abaixo de c' },
              { label: 'Em m/s (SI)', value: `${fmtNum(ve, 0)} m/s`, sub: `M = ${fmtNum(v.mRel, 2)} M⊕` }
            ],
            scale: `Isso é cerca de <strong>${fmtNum((ve * 3.6) / 900, 1)} vezes mais rápido que um avião comercial</strong>! Sem atingir essa velocidade, o foguete acaba caindo de volta.`,
            simple: `Velocidade de escape é o "impulso inicial" mínimo para um foguete desligar os motores e nunca mais ser puxado de volta pela gravidade do planeta.`,
            tech: {
              formula: 'v_e = √(2 · G · M / R)',
              steps: `M = ${fmtNum(M, 2)} kg | R = ${fmtNum(R, 2)} m\nv_e = √(2 × ${PHYS.G} × M / R) = ${fmtNum(ve, 1)} m/s (${fmtNum(veKms, 2)} km/s)`,
              consts: [`G = ${PHYS.G}`, 'M⊕ = 5,972 × 10²⁴ kg', 'R⊕ = 6.371 km']
            },
            anim: { veKms }
          };
        },
        draw(ctx, w, h, t, d) {
          ctx.clearRect(0, 0, w, h);
          const px = w * 0.25, py = h * 0.5;
          // Astro
          ctx.fillStyle = '#06b6d4';
          ctx.beginPath(); ctx.arc(px, py, 36, 0, Math.PI * 2); ctx.fill();

          // Linhas de campo gravitacional
          ctx.strokeStyle = 'rgba(192, 132, 252, 0.25)';
          for (let r = 52; r <= 96; r += 22) {
            ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.stroke();
          }

          // Foguete escapando
          const p = (t * 0.6) % 1;
          const rx = px + 44 + p * (w - px - 80);
          const ry = py - Math.sin(p * Math.PI * 0.5) * 40;
          ctx.fillStyle = '#f8fafc';
          ctx.beginPath();
          ctx.moveTo(rx + 14, ry);
          ctx.lineTo(rx - 10, ry - 7);
          ctx.lineTo(rx - 10, ry + 7);
          ctx.closePath();
          ctx.fill();

          // Chama do propulsor
          ctx.fillStyle = '#f97316';
          ctx.beginPath();
          ctx.moveTo(rx - 10, ry - 4);
          ctx.lineTo(rx - 26 - Math.sin(t * 30) * 5, ry);
          ctx.lineTo(rx - 10, ry + 4);
          ctx.fill();
        }
      },

      {
        id: 'fotoeletrico', cat: 5, icon: '🌈', title: 'Efeito Fotoelétrico & Fóton',
        subtitle: 'Explore o espectro eletromagnético e arranque elétrons com a luz.',
        keywords: 'fotoeletrico foton luz espectro quantica planck eletron laser uv raio x',
        presets: [
          { name: 'Wi-Fi (12,5 cm)', values: { logNm: 8.1, metal: 2.1 } },
          { name: 'Laser Verde (532 nm)', values: { logNm: 2.726, metal: 2.1 } },
          { name: 'Luz Violeta (400 nm)', values: { logNm: 2.602, metal: 2.3 } },
          { name: 'Luz UV (200 nm)', values: { logNm: 2.301, metal: 4.3 } },
          { name: 'Raio-X (0,1 nm)', values: { logNm: -1, metal: 5.1 } }
        ],
        controls: [
          { key: 'logNm', label: 'Espectro (log₁₀ nm)', type: 'range', min: -2, max: 9, step: 0.01, unit: 'log nm', default: 2.602 },
          { key: 'metal', label: 'Placa Metálica (Função Trabalho φ)', type: 'select', default: 2.3, options: [
            { label: 'Césio (φ = 2,1 eV)', value: 2.1 },
            { label: 'Sódio (φ = 2,3 eV)', value: 2.3 },
            { label: 'Zinco (φ = 4,3 eV)', value: 4.3 },
            { label: 'Ouro (φ = 5,1 eV)', value: 5.1 }
          ]}
        ],
        compute(v) {
          const nm = Math.pow(10, v.logNm);
          const lambdaM = nm * 1e-9;
          const freq = PHYS.c / lambdaM;
          const E_J = PHYS.h * freq;
          const E_eV = E_J / PHYS.e;
          const eject = E_eV >= v.metal;
          const kMax = eject ? E_eV - v.metal : 0;

          let band = 'Rádio';
          if (nm < 0.01) band = 'Raios Gama';
          else if (nm < 10) band = 'Raios-X';
          else if (nm < 380) band = 'Ultravioleta (UV)';
          else if (nm <= 750) band = 'Luz Visível';
          else if (nm < 1e6) band = 'Infravermelho';
          else if (nm < 1e8) band = 'Micro-ondas';

          return {
            results: [
              { label: 'Energia do Fóton', value: `${fmtNum(E_eV, 2)} eV`, sub: `${fmtNum(E_J, 2)} J (${band})`, primary: true },
              { label: 'Efeito Fotoelétrico', value: eject ? 'ARRANCA ELÉTRON! ⚡' : 'Não arranca', sub: eject ? `Ec_max = ${fmtNum(kMax, 2)} eV` : `Precisa ≥ ${v.metal} eV` },
              { label: 'Comprimento de Onda', value: nm >= 1e6 ? `${fmtNum(nm / 1e7, 2)} cm` : `${fmtNum(nm, 2)} nm`, sub: `f = ${fmtNum(freq, 2)} Hz` }
            ],
            scale: eject
              ? `Cada fóton de <strong>${band}</strong> tem energia suficiente para arrancar um elétron da placa metálica — é exatamente esse efeito que faz <strong>painéis solares</strong> gerarem eletricidade!`
              : `Mesmo usando um holofote fortíssimo de <strong>${band}</strong>, nenhum elétron sairá, pois cada fóton individual não tem energia suficiente (${fmtNum(E_eV, 2)} eV < ${v.metal} eV).`,
            simple: `Einstein ganhou o Prêmio Nobel explicando que a luz viaja em "pacotinhos" chamados <strong>fótons</strong>. Só fótons com energia acima do limite do metal conseguem arrancar elétrons.`,
            tech: {
              formula: 'E = h · f = (h · c) / λ\nEc_max = E - φ',
              steps: `λ = ${fmtNum(lambdaM, 2)} m | f = ${fmtNum(freq, 2)} Hz\nE = ${fmtNum(E_eV, 3)} eV | φ = ${v.metal} eV\nEc_max = ${eject ? fmtNum(kMax, 3) + ' eV' : '0 (E < φ)'}`,
              consts: [`h = ${fmtNum(PHYS.h, 3)} J·s`, `1 eV = ${fmtNum(PHYS.e, 3)} J`]
            },
            anim: { nm, eject, kMax }
          };
        },
        draw(ctx, w, h, t, d) {
          ctx.clearRect(0, 0, w, h);
          const col = wavelengthToRGB(d.nm);
          const plateX = w * 0.62;

          // Placa metálica
          ctx.fillStyle = '#475569';
          ctx.fillRect(plateX, 30, 18, h - 60);

          // Fótons senoidais chegando
          for (let i = 0; i < 3; i++) {
            const py = 70 + i * 75;
            const p = (t * 0.9 + i * 0.33) % 1;
            const fx = 20 + p * (plateX - 30);
            ctx.strokeStyle = col;
            ctx.lineWidth = 3;
            ctx.beginPath();
            for (let k = -24; k <= 0; k += 3) {
              const wx = fx + k;
              const wy = py + Math.sin(k * 0.45 + t * 14) * 7;
              if (k === -24) ctx.moveTo(wx, wy); else ctx.lineTo(wx, wy);
            }
            ctx.stroke();

            // Elétrons ejetados se E >= φ
            if (d.eject) {
              const ep = (t * (0.6 + Math.min(2, d.kMax * 0.25)) + i * 0.33) % 1;
              const ex = plateX + 22 + ep * (w - plateX - 36);
              ctx.fillStyle = '#38bdf8';
              ctx.shadowColor = '#38bdf8';
              ctx.shadowBlur = 10;
              ctx.beginPath(); ctx.arc(ex, py, 5, 0, Math.PI * 2); ctx.fill();
              ctx.shadowBlur = 0;
            }
          }
        }
      }
    ];
