/* Física Don Viva — dados das ferramentas: fórmulas, unidades, tabelas, glossário, conquistas. */
'use strict';

/* Resolvedor: [nome, área, fórmula exibida, variáveis "chave:rótulo:unidade:padrão|…", resíduo(o) = lado esquerdo − lado direito] */
const FORMULAS = [
  ['Velocidade média', 'Mecânica', 'v = Δs / Δt', 'v:Velocidade média:m/s:|d:Deslocamento:m:100|t:Tempo:s:5', o => o.v * o.t - o.d],
  ['MRUV — velocidade', 'Mecânica', 'v = v₀ + a·t', 'v:Velocidade final:m/s:|v0:Velocidade inicial:m/s:0|a:Aceleração:m/s²:2|t:Tempo:s:10', o => o.v - (o.v0 + o.a * o.t)],
  ['MRUV — deslocamento', 'Mecânica', 'Δs = v₀·t + ½·a·t²', 'd:Deslocamento:m:|v0:Velocidade inicial:m/s:0|a:Aceleração:m/s²:2|t:Tempo:s:10', o => o.d - (o.v0 * o.t + 0.5 * o.a * o.t * o.t)],
  ['Torricelli', 'Mecânica', 'v² = v₀² + 2·a·Δs', 'v:Velocidade final:m/s:|v0:Velocidade inicial:m/s:0|a:Aceleração:m/s²:9.81|d:Deslocamento:m:20', o => o.v * o.v - (o.v0 * o.v0 + 2 * o.a * o.d)],
  ['2ª Lei de Newton', 'Mecânica', 'F = m·a', 'F:Força:N:|m:Massa:kg:10|a:Aceleração:m/s²:2', o => o.F - o.m * o.a],
  ['Peso', 'Mecânica', 'P = m·g', 'P:Peso:N:|m:Massa:kg:70|g:Gravidade:m/s²:9.81', o => o.P - o.m * o.g],
  ['Força de atrito', 'Mecânica', 'F_at = μ·N', 'F:Força de atrito:N:|mu:Coeficiente μ::0.3|N:Força normal:N:500', o => o.F - o.mu * o.N],
  ['Energia cinética', 'Mecânica', 'E_c = ½·m·v²', 'E:Energia cinética:J:|m:Massa:kg:1000|v:Velocidade:m/s:20', o => o.E - 0.5 * o.m * o.v * o.v],
  ['Energia potencial gravitacional', 'Mecânica', 'E_p = m·g·h', 'E:Energia potencial:J:|m:Massa:kg:70|g:Gravidade:m/s²:9.81|h:Altura:m:10', o => o.E - o.m * o.g * o.h],
  ['Energia elástica', 'Mecânica', 'E = ½·k·x²', 'E:Energia:J:|k:Constante da mola:N/m:200|x:Deformação:m:0.1', o => o.E - 0.5 * o.k * o.x * o.x],
  ['Trabalho', 'Mecânica', 'W = F·d·cos θ', 'W:Trabalho:J:|F:Força:N:50|d:Deslocamento:m:10|th:Ângulo:°:0', o => o.W - o.F * o.d * Math.cos(o.th * Math.PI / 180)],
  ['Potência mecânica', 'Mecânica', 'P = W / Δt', 'P:Potência:W:|W:Trabalho:J:1000|t:Tempo:s:10', o => o.P * o.t - o.W],
  ['Quantidade de movimento', 'Mecânica', 'p = m·v', 'p:Momento:kg·m/s:|m:Massa:kg:2|v:Velocidade:m/s:5', o => o.p - o.m * o.v],
  ['Impulso', 'Mecânica', 'I = F·Δt', 'I:Impulso:N·s:|F:Força:N:100|t:Duração:s:0.1', o => o.I - o.F * o.t],
  ['Força centrípeta', 'Mecânica', 'F = m·v² / r', 'F:Força:N:|m:Massa:kg:1000|v:Velocidade:m/s:20|r:Raio:m:50', o => o.F * o.r - o.m * o.v * o.v],
  ['Período do pêndulo', 'Mecânica', 'T = 2π·√(L/g)', 'T:Período:s:|L:Comprimento:m:1|g:Gravidade:m/s²:9.81', o => o.T - 2 * Math.PI * Math.sqrt(Math.abs(o.L / o.g))],
  ['Período massa-mola', 'Mecânica', 'T = 2π·√(m/k)', 'T:Período:s:|m:Massa:kg:1|k:Constante:N/m:100', o => o.T - 2 * Math.PI * Math.sqrt(Math.abs(o.m / o.k))],
  ['Gravitação universal', 'Astronomia', 'F = G·m₁·m₂ / r²', 'F:Força:N:|m1:Massa 1:kg:5.97e24|m2:Massa 2:kg:7.35e22|r:Distância:m:3.84e8', o => o.F * o.r * o.r - PHYS.G * o.m1 * o.m2],
  ['Velocidade de escape', 'Astronomia', 'v = √(2·G·M / R)', 'v:Velocidade:m/s:|M:Massa do astro:kg:5.97e24|R:Raio:m:6.371e6', o => o.v * o.v - 2 * PHYS.G * o.M / o.R],
  ['3ª Lei de Kepler', 'Astronomia', 'T² = 4π²·r³ / (G·M)', 'T:Período:s:|r:Raio da órbita:m:4.2164e7|M:Massa central:kg:5.97e24', o => o.T * o.T * PHYS.G * o.M - 4 * Math.PI ** 2 * o.r ** 3],
  ['Densidade', 'Fluidos & Calor', 'ρ = m / V', 'rho:Densidade:kg/m³:|m:Massa:kg:1|V:Volume:m³:0.001', o => o.rho * o.V - o.m],
  ['Pressão', 'Fluidos & Calor', 'P = F / A', 'P:Pressão:Pa:|F:Força:N:700|A:Área:m²:0.05', o => o.P * o.A - o.F],
  ['Pressão hidrostática (Stevin)', 'Fluidos & Calor', 'P = ρ·g·h', 'P:Pressão:Pa:|rho:Densidade:kg/m³:1000|g:Gravidade:m/s²:9.81|h:Profundidade:m:10', o => o.P - o.rho * o.g * o.h],
  ['Empuxo', 'Fluidos & Calor', 'E = ρ·V·g', 'E:Empuxo:N:|rho:Densidade do líquido:kg/m³:1000|V:Volume submerso:m³:0.01|g:Gravidade:m/s²:9.81', o => o.E - o.rho * o.V * o.g],
  ['Calor sensível', 'Fluidos & Calor', 'Q = m·c·ΔT', 'Q:Calor:J:|m:Massa:kg:1|c:Calor específico:J/(kg·°C):4186|dT:Variação de temperatura:°C:80', o => o.Q - o.m * o.c * o.dT],
  ['Gases ideais', 'Fluidos & Calor', 'P·V = n·R·T', 'P:Pressão:Pa:|V:Volume:m³:0.0224|n:Quantidade:mol:1|T:Temperatura:K:273.15', o => o.P * o.V - o.n * PHYS.R * o.T],
  ['Dilatação linear', 'Fluidos & Calor', 'ΔL = α·L₀·ΔT', 'dL:Variação de comprimento:m:|a:Coeficiente α:1/°C:1.2e-5|L0:Comprimento inicial:m:10|dT:Variação de temperatura:°C:40', o => o.dL - o.a * o.L0 * o.dT],
  ['Eficiência de Carnot', 'Fluidos & Calor', 'η = 1 − T_f / T_q', 'eta:Eficiência (0 a 1)::|Tf:Fonte fria:K:300|Tq:Fonte quente:K:800', o => o.eta - (1 - o.Tf / o.Tq)],
  ['Lei de Ohm', 'Eletricidade', 'V = R·I', 'V:Tensão:V:|R:Resistência:Ω:100|I:Corrente:A:0.5', o => o.V - o.R * o.I],
  ['Potência elétrica', 'Eletricidade', 'P = V·I', 'P:Potência:W:|V:Tensão:V:220|I:Corrente:A:10', o => o.P - o.V * o.I],
  ['Lei de Coulomb', 'Eletricidade', 'F = k·q₁·q₂ / r²', 'F:Força:N:|q1:Carga 1:C:1e-6|q2:Carga 2:C:1e-6|r:Distância:m:0.1', o => o.F * o.r * o.r - PHYS.k * o.q1 * o.q2],
  ['Capacitor', 'Eletricidade', 'Q = C·V', 'Q:Carga:C:|C:Capacitância:F:1e-4|V:Tensão:V:12', o => o.Q - o.C * o.V],
  ['Energia elétrica consumida', 'Eletricidade', 'E = P·Δt', 'E:Energia:kWh:|P:Potência:kW:5.5|t:Tempo:h:0.5', o => o.E - o.P * o.t],
  ['Equação das ondas', 'Ondas & Óptica', 'v = λ·f', 'v:Velocidade:m/s:|lam:Comprimento de onda:m:0.78|f:Frequência:Hz:440', o => o.v - o.lam * o.f],
  ['Lentes (Gauss)', 'Ondas & Óptica', '1/f = 1/p + 1/q', 'f:Distância focal:cm:|p:Objeto:cm:30|q:Imagem:cm:15', o => o.p * o.q - o.f * (o.p + o.q)],
  ['Lei de Snell', 'Ondas & Óptica', 'n₁·sen θ₁ = n₂·sen θ₂', 'n1:Índice n₁::1|t1:Ângulo θ₁:°:45|n2:Índice n₂::1.33|t2:Ângulo θ₂:°:', o => o.n1 * Math.sin(o.t1 * Math.PI / 180) - o.n2 * Math.sin(o.t2 * Math.PI / 180)],
  ['Energia do fóton', 'Física Moderna', 'E = h·f', 'E:Energia:J:|f:Frequência:Hz:5.6e14', o => o.E - PHYS.h * o.f],
  ['Massa-energia', 'Física Moderna', 'E = m·c²', 'E:Energia:J:|m:Massa:kg:0.001', o => o.E - o.m * PHYS.c ** 2],
  ['Fator de Lorentz', 'Física Moderna', 'γ = 1 / √(1 − v²/c²)', 'g:Fator γ::|v:Velocidade:m/s:2.6e8', o => o.g * Math.sqrt(Math.max(1e-300, 1 - (o.v / PHYS.c) ** 2)) - 1],
  ['Comprimento de onda de de Broglie', 'Física Moderna', 'λ = h / (m·v)', 'lam:Comprimento de onda:m:|m:Massa:kg:9.109e-31|v:Velocidade:m/s:1e6', o => o.lam * o.m * o.v - PHYS.h],
  ['Decaimento radioativo', 'Física Moderna', 'N = N₀·(½)^(t/T½)', 'N:Quantidade final::|N0:Quantidade inicial::100|t:Tempo:anos:11460|T:Meia-vida:anos:5730', o => o.N - o.N0 * Math.pow(0.5, o.t / o.T)]
].map(([name, area, text, spec, f]) => ({ name, area, text, f, vars: spec.split('|').map(s => { const [key, label, unit, def] = s.split(':'); return { key, label, unit, def: def === '' ? null : Number(def) }; }) }));

/* Conversor: fator para a unidade SI (primeira da lista) */
const UNITS = {
  'Comprimento': [['metro (m)', 1], ['quilômetro (km)', 1e3], ['centímetro (cm)', 1e-2], ['milímetro (mm)', 1e-3], ['micrômetro (µm)', 1e-6], ['nanômetro (nm)', 1e-9], ['polegada (in)', 0.0254], ['pé (ft)', 0.3048], ['jarda (yd)', 0.9144], ['milha (mi)', 1609.344], ['milha náutica', 1852], ['unidade astronômica (UA)', 1.495978707e11], ['ano-luz', 9.4607304725808e15], ['parsec', 3.0856775814913673e16]],
  'Área': [['m²', 1], ['km²', 1e6], ['cm²', 1e-4], ['hectare (ha)', 1e4], ['alqueire paulista', 24200], ['alqueire mineiro', 48400], ['acre', 4046.8564224], ['pé²', 0.09290304]],
  'Volume': [['m³', 1], ['litro (L)', 1e-3], ['mililitro (mL)', 1e-6], ['cm³', 1e-6], ['galão americano', 3.785411784e-3], ['pé³', 0.028316846592], ['barril de petróleo', 0.158987294928], ['xícara (240 mL)', 2.4e-4]],
  'Massa': [['quilograma (kg)', 1], ['grama (g)', 1e-3], ['miligrama (mg)', 1e-6], ['tonelada (t)', 1e3], ['libra (lb)', 0.45359237], ['onça (oz)', 0.028349523125], ['arroba (@)', 15], ['unidade de massa atômica (u)', 1.66053906660e-27], ['massa da Terra', 5.9722e24], ['massa do Sol', 1.98847e30]],
  'Tempo': [['segundo (s)', 1], ['milissegundo (ms)', 1e-3], ['minuto', 60], ['hora', 3600], ['dia', 86400], ['semana', 604800], ['ano (365,25 d)', 3.15576e7], ['século', 3.15576e9]],
  'Velocidade': [['m/s', 1], ['km/h', 1 / 3.6], ['mph', 0.44704], ['nó', 1852 / 3600], ['Mach (ar a 20 °C)', 343], ['velocidade da luz (c)', 299792458]],
  'Aceleração': [['m/s²', 1], ['g (gravidade padrão)', 9.80665], ['Gal (cm/s²)', 0.01], ['pé/s²', 0.3048]],
  'Força': [['newton (N)', 1], ['quilonewton (kN)', 1e3], ['quilograma-força (kgf)', 9.80665], ['dina', 1e-5], ['libra-força (lbf)', 4.4482216152605]],
  'Pressão': [['pascal (Pa)', 1], ['quilopascal (kPa)', 1e3], ['bar', 1e5], ['atmosfera (atm)', 101325], ['mmHg', 133.322387415], ['psi', 6894.757293168], ['metro de coluna d’água (m.c.a.)', 9806.65]],
  'Energia': [['joule (J)', 1], ['quilojoule (kJ)', 1e3], ['caloria (cal)', 4.184], ['quilocaloria (kcal)', 4184], ['watt-hora (Wh)', 3600], ['quilowatt-hora (kWh)', 3.6e6], ['elétron-volt (eV)', 1.602176634e-19], ['BTU', 1055.05585262], ['megaton de TNT', 4.184e15]],
  'Potência': [['watt (W)', 1], ['quilowatt (kW)', 1e3], ['megawatt (MW)', 1e6], ['cavalo-vapor (cv)', 735.49875], ['horsepower (hp)', 745.69987158227], ['BTU/h', 0.29307107017], ['luminosidade solar (L☉)', 3.828e26]],
  'Temperatura': 'temp',
  'Ângulo': [['radiano (rad)', 1], ['grau (°)', Math.PI / 180], ['minuto de arco (′)', Math.PI / 10800], ['segundo de arco (″)', Math.PI / 648000], ['grado (gon)', Math.PI / 200], ['volta completa', 2 * Math.PI]],
  'Frequência': [['hertz (Hz)', 1], ['quilohertz (kHz)', 1e3], ['megahertz (MHz)', 1e6], ['gigahertz (GHz)', 1e9], ['rotações por minuto (rpm)', 1 / 60]],
  'Carga elétrica': [['coulomb (C)', 1], ['miliampère-hora (mAh)', 3.6], ['ampère-hora (Ah)', 3600], ['carga elementar (e)', 1.602176634e-19]],
  'Densidade': [['kg/m³', 1], ['g/cm³', 1000], ['g/L', 1], ['lb/pé³', 16.01846337]]
};
const TEMP_UNITS = [
  ['Celsius (°C)', c => c, c => c], ['Fahrenheit (°F)', f => (f - 32) * 5 / 9, c => c * 9 / 5 + 32],
  ['Kelvin (K)', k => k - 273.15, c => c + 273.15], ['Rankine (°R)', r => (r - 491.67) * 5 / 9, c => (c + 273.15) * 9 / 5]
];

const CONSTANTS = [
  ['Velocidade da luz no vácuo', 'c', 299792458, 'm/s', 'exata'], ['Constante de Planck', 'h', 6.62607015e-34, 'J·s', 'exata'],
  ['Constante de Planck reduzida', 'ħ', 1.054571817e-34, 'J·s', ''], ['Carga elementar', 'e', 1.602176634e-19, 'C', 'exata'],
  ['Constante de Boltzmann', 'k_B', 1.380649e-23, 'J/K', 'exata'], ['Número de Avogadro', 'N_A', 6.02214076e23, 'mol⁻¹', 'exata'],
  ['Constante dos gases', 'R', 8.314462618, 'J/(mol·K)', ''], ['Constante gravitacional', 'G', 6.67430e-11, 'N·m²/kg²', '±0,00015'],
  ['Gravidade padrão', 'g₀', 9.80665, 'm/s²', 'definida'], ['Permissividade do vácuo', 'ε₀', 8.8541878128e-12, 'F/m', ''],
  ['Permeabilidade do vácuo', 'μ₀', 1.25663706212e-6, 'N/A²', ''], ['Constante de Coulomb', 'k', 8.9875517923e9, 'N·m²/C²', ''],
  ['Massa do elétron', 'mₑ', 9.1093837015e-31, 'kg', ''], ['Massa do próton', 'mₚ', 1.67262192369e-27, 'kg', ''],
  ['Massa do nêutron', 'mₙ', 1.67492749804e-27, 'kg', ''], ['Unidade de massa atômica', 'u', 1.66053906660e-27, 'kg', ''],
  ['Constante de Stefan-Boltzmann', 'σ', 5.670374419e-8, 'W/(m²·K⁴)', ''], ['Constante de Wien', 'b', 2.897771955e-3, 'm·K', ''],
  ['Constante de Rydberg', 'R_∞', 10973731.568160, 'm⁻¹', ''], ['Raio de Bohr', 'a₀', 5.29177210903e-11, 'm', ''],
  ['Constante de estrutura fina', 'α', 7.2973525693e-3, '(≈ 1/137,036)', ''], ['Atmosfera padrão', 'atm', 101325, 'Pa', 'definida']
];
const SOLAR = [
  ['Sol', 1.989e30, 696340, 274.0, 617.7, '—', '—'], ['Mercúrio', 3.301e23, 2439.7, 3.70, 4.25, 0.387, 0.241],
  ['Vênus', 4.867e24, 6051.8, 8.87, 10.36, 0.723, 0.615], ['Terra', 5.972e24, 6371.0, 9.81, 11.19, 1.000, 1.000],
  ['Lua', 7.342e22, 1737.4, 1.62, 2.38, '0,00257 (da Terra)', '0,0748 (27,3 d)'], ['Marte', 6.417e23, 3389.5, 3.72, 5.03, 1.524, 1.881],
  ['Júpiter', 1.898e27, 69911, 24.79, 59.5, 5.203, 11.86], ['Saturno', 5.683e26, 58232, 10.44, 35.5, 9.537, 29.46],
  ['Urano', 8.681e25, 25362, 8.69, 21.3, 19.19, 84.01], ['Netuno', 1.024e26, 24622, 11.15, 23.5, 30.07, 164.8]
];
const MATERIALS = [
  ['Água (20 °C)', 998, 4186, 0.60, '—', 1.333], ['Gelo', 917, 2090, 2.2, '—', 1.31], ['Ar (20 °C, 1 atm)', 1.204, 1005, 0.026, '—', 1.0003],
  ['Alumínio', 2700, 897, 237, 2.65e-8, '—'], ['Cobre', 8960, 385, 401, 1.68e-8, '—'], ['Ferro', 7870, 449, 80, 9.7e-8, '—'],
  ['Aço carbono', 7850, 490, 50, 1.43e-7, '—'], ['Ouro', 19320, 129, 318, 2.44e-8, '—'], ['Prata', 10490, 235, 429, 1.59e-8, '—'],
  ['Chumbo', 11340, 129, 35, 2.2e-7, '—'], ['Vidro comum', 2500, 840, 0.8, 1e11, 1.52], ['Diamante', 3510, 509, 2200, 1e13, 2.417],
  ['Madeira (pinho)', 500, 1700, 0.12, '—', '—'], ['Concreto', 2400, 880, 1.4, '—', '—'], ['Mercúrio', 13534, 140, 8.3, 9.6e-7, '—'],
  ['Etanol', 789, 2440, 0.17, '—', 1.361], ['Isopor (EPS)', 20, 1300, 0.033, '—', '—']
];
const PREFIXES = [['quetta', 'Q', 30], ['ronna', 'R', 27], ['yotta', 'Y', 24], ['zetta', 'Z', 21], ['exa', 'E', 18], ['peta', 'P', 15], ['tera', 'T', 12], ['giga', 'G', 9], ['mega', 'M', 6], ['quilo', 'k', 3], ['hecto', 'h', 2], ['deca', 'da', 1], ['deci', 'd', -1], ['centi', 'c', -2], ['mili', 'm', -3], ['micro', 'µ', -6], ['nano', 'n', -9], ['pico', 'p', -12], ['femto', 'f', -15], ['atto', 'a', -18], ['zepto', 'z', -21], ['yocto', 'y', -24], ['ronto', 'r', -27], ['quecto', 'q', -30]];

const GLOSSARY = [
  ['Aceleração', 'O quanto a velocidade muda a cada segundo. Acelerar é ganhar (ou perder) velocidade.', 'mruv'],
  ['Amplitude', 'O “tamanho” de uma oscilação: até onde o pêndulo ou a onda vai a partir do meio.', 'pendulo'],
  ['Atrito', 'Força que aparece quando superfícies se esfregam e tenta impedir o escorregamento.', 'plano'],
  ['Buraco negro', 'Região onde a gravidade é tão forte que nem a luz consegue escapar.', 'buraco_negro'],
  ['Calor', 'Energia que passa de um corpo mais quente para um mais frio.', 'conducao'],
  ['Calor específico', 'Quanta energia é preciso para esquentar 1 kg de um material em 1 °C. A água tem um dos maiores.', 'calorimetria'],
  ['Campo elétrico', 'A “influência” que uma carga cria ao redor de si e que empurra ou puxa outras cargas.', 'coulomb'],
  ['Carga elétrica', 'Propriedade das partículas que as faz se atraírem (cargas opostas) ou se repelirem (iguais).', 'coulomb'],
  ['Comprimento de onda (λ)', 'Distância entre duas cristas seguidas de uma onda.', 'cordas'],
  ['Corrente elétrica', 'Quantidade de carga que passa por um fio a cada segundo, medida em ampères (A).', 'ohm'],
  ['Decibel (dB)', 'Unidade que mede o nível de um som em escala logarítmica: +10 dB = 10× mais energia.', 'decibeis'],
  ['Densidade', 'Quanta massa cabe em um volume. Ferro é mais denso que madeira.', 'empuxo'],
  ['Efeito Doppler', 'Mudança do tom de um som (ou da cor da luz) quando a fonte se aproxima ou se afasta.', 'doppler'],
  ['Empuxo', 'Força para cima que um líquido faz em qualquer objeto mergulhado nele.', 'empuxo'],
  ['Energia', 'A capacidade de realizar trabalho ou causar mudanças. Nunca é criada nem destruída, só se transforma.', 'newton'],
  ['Energia cinética', 'Energia do movimento. Dobrar a velocidade quadruplica essa energia.', 'queda_livre'],
  ['Energia potencial', 'Energia guardada pela posição, como um objeto no alto ou uma mola esticada.', 'newton'],
  ['Entropia', 'Medida da “desordem” ou do número de formas de um sistema se organizar; nunca diminui num sistema isolado.', 'carnot'],
  ['Fóton', 'Partícula (pacotinho) de luz, com energia proporcional à frequência.', 'fotoeletrico'],
  ['Força', 'Um empurrão ou puxão capaz de mudar o movimento de um corpo. Medida em newtons (N).', 'newton'],
  ['Frequência', 'Quantas vezes algo se repete por segundo, medida em hertz (Hz).', 'cordas'],
  ['Gravidade', 'Atração entre tudo que tem massa. É ela que nos mantém no chão e a Lua em órbita.', 'gravitacao'],
  ['Inércia', 'Tendência de um corpo continuar parado ou em movimento retilíneo se nada o empurrar.', 'colisao'],
  ['Interferência', 'Soma de duas ondas: podem se reforçar (claro/alto) ou se anular (escuro/silêncio).', 'dupla_fenda'],
  ['Massa', 'Quantidade de matéria de um corpo. Não muda de planeta para planeta.', 'planetas'],
  ['Meia-vida', 'Tempo para metade dos átomos radioativos de uma amostra se transformarem.', 'meia_vida'],
  ['Momento linear', 'Massa vezes velocidade. Em colisões, o total sempre se conserva.', 'colisao'],
  ['Órbita', 'Caminho de um corpo que gira em torno de outro, “caindo” sem nunca chegar ao chão.', 'orbitas'],
  ['Peso', 'Força com que a gravidade puxa um corpo. Muda de planeta para planeta.', 'planetas'],
  ['Potência', 'Rapidez com que a energia é usada ou transformada, medida em watts (W).', 'escada'],
  ['Pressão', 'Força dividida pela área em que ela atua. Faca afiada = área pequena = pressão grande.', 'pressao_agua'],
  ['Refração', 'Mudança de direção da luz ao passar de um material para outro.', 'snell'],
  ['Relatividade', 'Teoria de Einstein: o tempo e o espaço dependem da velocidade e da gravidade.', 'relatividade'],
  ['Resistência elétrica', 'O quanto um material dificulta a passagem de corrente, medida em ohms (Ω).', 'resistores'],
  ['Temperatura', 'Medida do grau de agitação das partículas de um corpo.', 'gases'],
  ['Tensão elétrica', 'A “pressão” que empurra as cargas num circuito, medida em volts (V).', 'ohm'],
  ['Torque', 'O “poder de giro” de uma força: força vezes a distância até o eixo.', 'alavanca'],
  ['Trabalho', 'Energia transferida por uma força ao longo de um deslocamento.', 'escada'],
  ['Velocidade', 'Quanto a posição muda por unidade de tempo, com direção e sentido.', 'mruv'],
  ['Velocidade de escape', 'Velocidade mínima para sair de um planeta sem precisar de mais impulso.', 'escape']
];

const ACHIEVEMENTS = [
  ['primeiro', '🔭', 'Primeiro experimento', 'Abra o seu primeiro módulo.', s => Object.keys(s.visited).length >= 1],
  ['explorador', '🧭', 'Explorador', 'Visite 10 módulos diferentes.', s => Object.keys(s.visited).length >= 10],
  ['cientista', '🧪', 'Cientista completo', 'Visite um módulo de cada uma das 7 áreas.', s => new Set(Object.keys(s.visited).map(id => FV.byId[id] && FV.byId[id].cat)).size >= 7],
  ['enciclopedia', '📚', 'Enciclopédia viva', 'Visite todos os módulos.', s => FV.modules.every(m => s.visited[m.id])],
  ['acerto', '✅', 'Primeiro acerto', 'Acerte um desafio.', s => s.quiz.ok >= 1],
  ['sequencia', '🔥', 'Em chamas', 'Acerte 5 desafios seguidos.', s => s.quiz.best >= 5],
  ['mestre', '🏆', 'Mestre dos desafios', 'Acerte 50 desafios.', s => s.quiz.ok >= 50],
  ['engenheiro', '🛠️', 'Engenheiro', 'Resolva uma equação no Resolvedor.', s => !!s.flags.solver],
  ['analista', '📈', 'Analista de dados', 'Ajuste uma curva no Laboratório de Dados.', s => !!s.flags.fit],
  ['curioso', '📖', 'Curioso', 'Abra o Glossário.', s => !!s.flags.glossary],
  ['colecionador', '⭐', 'Colecionador', 'Marque 5 módulos como favoritos.', s => s.fav.length >= 5],
  ['pesquisador', '🗂️', 'Pesquisador', 'Salve um cenário próprio.', s => Object.values(s.saved).some(a => a.length)]
];
const FACTS = [
  ['A luz do Sol que você vê agora saiu de lá há cerca de <b>8 minutos e 20 segundos</b>.', 'escape'],
  ['Se a Terra fosse esmagada até virar um buraco negro, ela teria o tamanho de uma <b>bolinha de gude</b> (cerca de 9 mm de raio).', 'buraco_negro'],
  ['Os relógios dos satélites GPS adiantam cerca de <b>38 microssegundos por dia</b> por causa da relatividade. Sem correção, o GPS erraria 11 km por dia!', 'relatividade'],
  ['Um raio a 1 km de você: o clarão chega em 3 microssegundos, mas o trovão leva <b>3 segundos</b>.', 'raio'],
  ['Na Lua você pularia cerca de <b>6 vezes mais alto</b> do que na Terra.', 'planetas'],
  ['A Estação Espacial Internacional dá uma volta na Terra a cada <b>92 minutos</b>, a 27 600 km/h.', 'orbitas'],
  ['Dobrar a velocidade do carro <b>quadruplica</b> a distância de frenagem.', 'frenagem'],
  ['Cerca de <b>90% de um iceberg</b> fica escondido debaixo da água.', 'empuxo'],
  ['A massa de um clipe de papel (1 g), convertida toda em energia, equivale a <b>21 mil toneladas de TNT</b>.', 'emc2'],
  ['Estrelas azuis são muito mais quentes que as vermelhas: Rigel passa de <b>12 000 K</b>; Betelgeuse tem só 3 600 K.', 'estrelas'],
  ['Um pêndulo de exatamente <b>24,8 cm</b> leva 1 segundo para cada ida e volta.', 'pendulo'],
  ['A cada 10 metros de mergulho no mar, a pressão aumenta em quase <b>1 atmosfera inteira</b>.', 'pressao_agua'],
  ['Elétrons se comportam como ondas: é por isso que microscópios eletrônicos enxergam <b>átomos</b>.', 'debroglie'],
  ['A linha vermelha das nebulosas (656 nm) vem do elétron do hidrogênio caindo do <b>nível 3 para o nível 2</b>.', 'bohr'],
  ['Com o carbono-14 dá para datar ossos e madeira de até uns <b>50 mil anos</b>.', 'meia_vida'],
  ['Para chegar à órbita, quase <b>90% da massa</b> de um foguete é combustível.', 'foguete']
];
const RANKS = ['Aprendiz', 'Curioso', 'Explorador', 'Experimentador', 'Cientista', 'Pesquisador', 'Doutor(a)', 'Laureado(a)', 'Lenda da Física'];
