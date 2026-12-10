// Vagalume — Cidade dorme na mesa de jogos (regras em core/cidade.js, palco em conteudo/mesa-palco.js).
// Todos em roda em volta de uma fogueira num quarto do hotel. À noite o quarto escurece, a lua sobe e os avatares
// fecham os olhos (só quem age fica acordado); de manhã volta a luz. Quem sai vira fantasminha. Os papéis têm desenhos
// em pixel art; a carta vira no começo. Chat em balões em cima dos avatares; à noite ninguém fala.
(function (raiz) {
  'use strict';
  const VL = raiz.VL;
  if (!VL || !VL.mesa || !VL.cidade || !VL.camada || !VL.mesaPalco) return;
  const CD = VL.cidade, PL = VL.mesaPalco, el = VL.camada.el;
  const { FONTE, CONTORNO } = PL;

  // ---------- desenhos em pixel dos papéis e da fogueira ----------
  const MASCARADO = [
    '....######....', '...#cccccc#...', '..#cccccccs#..', '.#ccc####cs#..', '.#cc#mmmm#cs#.', '.#cc#mommo#s#.', '.#cc#mmmm#cs#.', '.#ccc#pp#ccs#.',
    '..#cccccccss#.', '.#cccccccccs#.', '#ccccc#cccccs#', '#ccccc#ccccss#', '#ccccccccccss#', '.############.',
  ];
  const LUPA = [
    '..######......', '.#gggggg#.....', '#gwwggggg#....', '#gwgggggg#....', '#gggggggg#....', '#gggggggg#....', '#gggggggg#....',
    '.#gggggg#.....', '..######h.....', '........hh....', '.........hhh..', '..........hhh.', '...........hh.', '..............',
  ];
  const ANJO = [
    '....########....', '...#yyyyyyyy#...', '....########....', '................', '##....####....##', '#w#..#pppp#..#w#', '#ww#.#pppp#.#ww#',
    '#www##pppp##www#', '.#www#####.#www#', '..#ww#cccc#ww#..', '...##cccccc##...', '....#cccccc#....', '....#cccccc#....', '....########....',
  ];
  const CASA = [
    '.......##.......', '......#rr#......', '.....#rrrr#.....', '....#rrrrrr#....', '...#rrrrrrrr#...', '..#rrrrrrrrrr#..', '.##############.',
    '..#wwwwwwwwww#..', '..#wbbwwwwddw#..', '..#wbbwwwwddw#..', '..#wwwwwwwddw#..', '..#wwwwwwwddw#..', '..############..', '................',
  ];
  const FOGO = [
    '.......o........', '.......oo.......', '......oyo..o....', '.....oyyoooo....', '....oyyyyyoo....', '...ooyywyyyoo...', '...oyywwwyyyo...', '..ooyywwwwyyoo..',
    '..oyyywwwwyyyo..', '...oyyyyyyyyo...', '....oooooooo....', '.tttt......tttt.', '..ttttt..ttttt..', '....tttttttt....', '..ttttt..ttttt..', '................',
  ];
  let IMGS = null;
  const imgs = () => IMGS || (IMGS = {
    assassino: PL.sprite(MASCARADO, { '#': '#111', c: '#2a2a2e', s: '#151518', m: '#d62a3d', o: '#fff', p: '#f3c9a0' }),
    detetive: PL.sprite(LUPA, { '#': '#111', g: '#8fd3ff', w: '#fff', h: '#8a5a2b' }),
    anjo: PL.sprite(ANJO, { '#': '#111', y: '#ffd23a', w: '#fff', p: '#f3c9a0', c: '#dfeaff' }),
    cidadao: PL.sprite(CASA, { '#': '#111', r: '#d6453a', w: '#f6ecd0', b: '#ffe27a', d: '#8a5a2b' }),
    fogo: PL.sprite(FOGO, { o: '#ff7a1a', y: '#ffd23a', w: '#fff6b0', t: '#6b3f1d' }),
  });
  const PAPEL = {
    assassino: { nome: 'Assassino', cor: '#ff5a6e', texto: 'À noite, escolha quem sai do jogo. De dia, finja ser da cidade.' },
    detetive: { nome: 'Detetive', cor: '#8fd3ff', texto: 'À noite, investigue alguém e descubra se é assassino.' },
    anjo: { nome: 'Anjo', cor: '#ffe27a', texto: 'À noite, proteja alguém (pode ser você), mas não a mesma pessoa duas noites seguidas.' },
    cidadao: { nome: 'Cidadão', cor: '#b8f28a', texto: 'Descubra quem são os assassinos e vote neles de dia.' },
  };
  const ACAO = { assassino: 'quem sai do jogo esta noite', detetive: 'quem você quer investigar', anjo: 'quem você quer proteger' };

  const CSS = `
  .vl-cd { --pl-barra: linear-gradient(#3d5a8c, #1f3358); }
  .vl-cd .vl-pl { --pl-moldura: #2b3d5e; }
  .vl-cd-cena { position: relative; }
  .vl-cd-cena > .vl-cd-topo { position: absolute; top: 10px; left: 37%; transform: translateX(-50%); z-index: 960; padding: 6px 14px 7px; border-radius: 6px; border: 2px solid #000;
    background: linear-gradient(#6b4428, #4a2f1a); box-shadow: inset 0 0 0 2px #c79a3a, 0 4px 0 rgba(0,0,0,.5); white-space: nowrap; }
  .vl-cd-cena > .vl-cd-topo .fase { font-size: 18px; }
  .vl-cd-quadro { position: absolute; right: 10px; top: 10px; bottom: 10px; width: 250px; z-index: 960; box-sizing: border-box; display: flex; flex-direction: column; gap: 16px; padding: 22px 16px 16px;
    overflow-y: auto; scrollbar-width: thin; border: 2px solid #000; border-radius: 6px; background: radial-gradient(rgba(90,50,20,.28) 1px, transparent 1.6px) 0 0 / 7px 7px, linear-gradient(#d3a266, #b9844a);
    box-shadow: inset 0 0 0 8px #6b4428, inset 0 0 0 10px #000, 0 6px 0 rgba(0,0,0,.45); }
  .vl-cd-quadro > * { flex: none; position: relative; }
  .vl-cd-quadro > *::before { content: ''; position: absolute; top: -9px; left: 50%; width: 14px; height: 14px; margin-left: -7px; border-radius: 50%; border: 2px solid #000; background: #d6453a; z-index: 3; box-shadow: inset -2px -2px 0 rgba(0,0,0,.3); }
  .vl-cd-quadro > .vl-cd-carta { min-height: 140px; margin: 0 4px; transform: rotate(-2deg); }
  .vl-cd-quadro .vl-cd-grande { font-size: 15px; }
  .vl-cd-quadro > .vl-cd-painel.vl-pl-caixa { overflow: visible; border-radius: 3px; background: #fffaf0; transform: rotate(1deg); box-shadow: 0 4px 0 rgba(0,0,0,.35); }
  .vl-cd-quadro > .vl-cd-painel > h4 { background: none; color: #6b4428; text-shadow: none; border-bottom: 2px dashed #c8b48c; }
  .vl-cd-mural { padding: 10px 8px 8px; border-radius: 3px; border: 2px solid #000; background: #f3e6c4; box-shadow: 0 4px 0 rgba(0,0,0,.35); transform: rotate(-1.5deg); }
  .vl-cd-mural h5 { margin: 0 0 6px; text-align: center; font: 700 15px/1 ${FONTE}; color: #6b4428; letter-spacing: 1px; }
  .vl-cd-mural .vl-cd-vivos { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; }
  .vl-cd-mural .vl-cd-vivos span { min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; font-size: 12px; background: #fffaf0; color: #2a1a0c; justify-content: flex-start; }
  .vl-cd-mural .vl-cd-vivos span.eu { background: #ffcc00; }
  .vl-cd-mural .vl-cd-vivos em { color: #b4453a; }
  .vl-cd-jornal { position: absolute; left: 37%; top: 38%; width: min(440px, 80%); transform: translate(-50%, -50%) rotate(-2deg); z-index: 970; padding: 12px 18px 16px; border: 2px solid #000; border-radius: 3px;
    background: repeating-linear-gradient(0deg, #f4efe2 0 18px, #ebe4d2 18px 19px); color: #1d1d1d; text-align: center; box-shadow: 0 10px 0 rgba(0,0,0,.4); }
  .vl-cd-jornal small { display: block; padding-bottom: 6px; margin-bottom: 8px; border-bottom: 3px double #1d1d1d; font: 700 13px/1 ${FONTE}; letter-spacing: 2px; }
  .vl-cd-jornal b { display: block; font: 700 30px/1.05 ${FONTE}; text-transform: uppercase; }
  .vl-cd-jornal p { margin: 8px 0 0; font: italic 14px/1.35 Georgia, serif; }
  .vl-cd-jornal.cai { animation: vl-cd-jornal .6s cubic-bezier(.2,1.4,.4,1); }
  @keyframes vl-cd-jornal { from { transform: translate(-50%, -160%) rotate(-25deg); opacity: 0; } }
  .vl-cd-topo { display: flex; align-items: center; gap: 10px; }
  .vl-cd-topo .fase { flex: 1; text-align: center; font: 700 22px/1 ${FONTE}; color: #fff; text-shadow: ${CONTORNO}, 0 4px 0 rgba(0,0,0,.35); }
  .vl-cd-topo .pilula { padding: 5px 10px 6px; border-radius: 6px; border: 2px solid #000; background: linear-gradient(#3d5a8c, #1f3358); color: #fff; font: 700 15px/1 ${FONTE}; box-shadow: 0 2px 0 #000; }
  .vl-cd-topo .pilula.noite { background: linear-gradient(#2a2f5e, #121633); }
  .vl-cd-fogo img { display: block; width: 48px; height: 48px; image-rendering: pixelated; transform-origin: 50% 100%; animation: vl-cd-chama .35s steps(1) infinite; filter: drop-shadow(0 0 12px rgba(255,140,40,.8)); }
  .vl-pl.noite .vl-cd-fogo img { filter: drop-shadow(0 0 18px rgba(255,140,40,1)); }
  .vl-cd-carta { position: relative; perspective: 600px; min-height: 160px; }
  .vl-cd-carta .lado { position: absolute; inset: 0; border-radius: 10px; border: 2px solid #000; box-shadow: 0 4px 0 rgba(0,0,0,.45); backface-visibility: hidden; transition: transform .7s cubic-bezier(.3,1.3,.5,1);
    display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; padding: 10px; text-align: center; box-sizing: border-box; }
  .vl-cd-carta .verso { background: repeating-linear-gradient(45deg, #1f3358 0 10px, #26406b 10px 20px); color: #cfe0ff; font: 700 34px/1 ${FONTE}; text-shadow: ${CONTORNO}; }
  .vl-cd-carta .frente { transform: rotateY(180deg); background: linear-gradient(#26314a, #141b2b); color: #eef3fb; }
  .vl-cd-carta.virada .verso { transform: rotateY(-180deg); } .vl-cd-carta.virada .frente { transform: rotateY(0); }
  .vl-cd-carta img { width: 44px; height: 44px; image-rendering: pixelated; filter: drop-shadow(0 2px 0 #000); }
  .vl-cd-carta b { font: 700 24px/1.1 ${FONTE}; text-shadow: ${CONTORNO}; }
  .vl-cd-carta em { font: 12px/1.35 system-ui, sans-serif; font-style: normal; opacity: .9; }
  .vl-cd-carta small { font: 11.5px/1.3 system-ui, sans-serif; color: #ffb4bd; }
  .vl-cd-carta .frente.fora { filter: grayscale(.7); }
  .vl-cd-painel { display: flex; flex-direction: column; }
  .vl-cd-painel .vl-pl-corpo { flex: 1; display: flex; flex-direction: column; gap: 8px; justify-content: center; }
  .vl-cd-grande { font: 700 19px/1.25 ${FONTE}; text-align: center; color: #1d1d1d; }
  .vl-cd-grande b { color: #2a5bd7; } .vl-cd-grande b.mau { color: #c0263d; } .vl-cd-grande b.bom { color: #1f8a3a; }
  .vl-cd-linha { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; justify-content: center; }
  .vl-cd-segredo { padding: 6px 10px; border-radius: 6px; border: 2px dashed #2a5bd7; background: #eaf1ff; font: 13px/1.35 system-ui, sans-serif; text-align: center; }
  .vl-cd-zzz { font: 700 26px/1 ${FONTE}; color: #5a6d96; text-align: center; animation: vl-cd-zzz 1.6s ease-in-out infinite alternate; }
  .vl-cd-vivos { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; }
  .vl-cd-vivos span { display: inline-flex; align-items: center; gap: 5px; padding: 2px 8px 2px 2px; border-radius: 6px; border: 2px solid #000; background: rgba(0,0,0,.35); color: #fff; font: 14px/1 ${FONTE}; }
  .vl-cd-vivos span.fora { opacity: .5; text-decoration: line-through; }
  .vl-cd-vivos span.eu { background: #ffcc00; color: #2b1d00; }
  .vl-cd-vivos .vl-jg-cabeca { width: 22px; height: 22px; border-radius: 4px; font-size: 12px; }
  .vl-cd-vivos .vl-jg-cabeca img { transform: translate(-51.8%, -41%) scale(.55); }
  .vl-cd-vivos em { font-style: normal; font-size: 12px; color: #ffe27a; }
  @keyframes vl-cd-chama { 50% { transform: scaleX(-1) scaleY(1.06); } }
  @keyframes vl-cd-zzz { to { transform: translateY(-5px); opacity: .6; } }
  @media (prefers-reduced-motion: reduce) { .vl-cd-carta .lado, .vl-cd-fogo img, .vl-cd-zzz { transition: none; animation: none; } }
  `;
  // ---------- cenário: praça da vila ao ar livre (céu, morros, grama, praça de pedra, casinhas, árvores e postes) ----------
  // As janelas e os postes acendem à noite (camada de luzes do palco, que aparece por cima do escuro).
  // casinhas nas duas bordas de trás (x0, y0, cor da parede, cor do telhado)
  const PAREDES = ['#e8d6b0', '#cfe0f0', '#f0c9c0', '#e0e6c0', '#f3e0b0', '#f0d0a0', '#d8e0f0'], TELHADOS = ['#b4453a', '#3d5a8c', '#7a3f8a', '#2f7a4a', '#b07a2a'];
  const CASAS = [];
  for (let q = 0, a = -5.7; a < 11; a += 1.75, q++) CASAS.push([-5.7, a, PAREDES[q % 7], TELHADOS[q % 5]]);
  for (let q = 1, a = -3.95; a < 11; a += 1.75, q++) CASAS.push([a, -5.7, PAREDES[(q * 3) % 7], TELHADOS[(q * 2) % 5]]);
  const POSTES = [[-3.1, -3.1], [-3.1, 6.1], [6.1, -3.1]];
  const escurecer = (hex, f) => '#' + [1, 3, 5].map((i) => Math.max(0, Math.round(parseInt(hex.slice(i, i + 2), 16) * f)).toString(16).padStart(2, '0')).join('');
  function janelasDa(c) {
    const [x0, y0] = c, x1 = x0 + 1.25, y1 = y0 + 1.25;
    return { esq: [[x0 + 0.2, x0 + 0.5]], dir: [[y0 + 0.2, y0 + 0.5], [y0 + 0.75, y0 + 1.05]], porta: [x0 + 0.7, x0 + 1.0], x1, y1 };
  }
  function praca(g, I, W, H, k) {
    const ceu = g.createLinearGradient(0, 0, 0, H * 0.55); ceu.addColorStop(0, '#5fb0ff'); ceu.addColorStop(1, '#cdeeff'); g.fillStyle = ceu; g.fillRect(0, 0, W, H);
    for (const [fx, y, n] of [[0.12, 10, 5], [0.58, 16, 7], [0.86, 6, 4]]) { const x = Math.round(W * fx); for (let q = 0; q < n; q++) k.circ(x + q * 6, y + (q % 2 ? -3 : 0), 5, '#ffffff'); k.ret(x - 4, y + 2, n * 6 + 6, 4, '#ffffff'); }
    k.poli([[0, 62], [W * 0.18, 44], [W * 0.38, 58], [W * 0.6, 38], [W * 0.8, 54], [W, 44], [W, 120], [0, 120]], '#5d9a4c');
    // grama em xadrez suave e a praça de pedra no meio
    const A = -6, B = 13;
    k.piso(A, A, B, B, '#5aa646');
    for (let y = A; y < B; y++) for (let x = A; x < B; x++) if (((x + y) % 2 + 2) % 2 === 0) k.piso(x, y, x + 1, y + 1, '#63b04f');
    for (let q = 0; q < 160; q++) { const [x, y] = I(A + ((q * 37) % 190) / 10, A + ((q * 53) % 190) / 10, 0); k.ret(x, y, 1, 2, '#4a8f3a'); }
    k.piso(-3.15, -3.15, 6.15, 6.15, '#8c8578'); k.piso(-3, -3, 6, 6, '#bdb6a6');
    for (let t = -3; t <= 6.01; t += 0.5) { k.linha(I(-3, t, 0), I(6, t, 0), '#a29b8b'); k.linha(I(t, -3, 0), I(t, 6, 0), '#a29b8b'); }
    // casinhas nas bordas de trás (de trás para a frente)
    for (const c of CASAS.slice().sort((a, b) => a[0] + a[1] - b[0] - b[1])) {
      const [x0, y0, parede, telhado] = c, j = janelasDa(c), Z = 40;
      k.caixa(x0, y0, j.x1, j.y1, 0, Z, { esq: parede, dir: escurecer(parede, 0.82), topo: parede, linha: '#3a2a1a' });
      const topo = I(x0 + 0.62, y0 + 0.62, Z + 34);
      k.poli([I(x0 - 0.08, j.y1 + 0.08, Z), I(j.x1 + 0.08, j.y1 + 0.08, Z), topo], telhado);
      k.poli([I(j.x1 + 0.08, y0 - 0.08, Z), I(j.x1 + 0.08, j.y1 + 0.08, Z), topo], escurecer(telhado, 0.75));
      k.linha(I(j.x1 + 0.08, j.y1 + 0.08, Z), topo, escurecer(telhado, 0.55));
      for (const [a, b] of j.esq) { k.naDir(j.y1, a, b, 13, 26, '#3a2a1a'); k.naDir(j.y1, a + 0.03, b - 0.03, 14, 25, '#33456b'); }
      for (const [a, b] of j.dir) { k.naEsq(j.x1, a, b, 13, 26, '#3a2a1a'); k.naEsq(j.x1, a + 0.03, b - 0.03, 14, 25, '#2c3c5e'); }
      k.naDir(j.y1, j.porta[0], j.porta[1], 0, 22, '#5a3a22');
    }
    // árvores nos lados
    for (const [x, y] of [[-4.2, 8.6], [8.6, -4.2], [-4.4, 3.2], [3.2, -4.4]]) {
      const [tx, ty] = I(x, y, 0);
      k.ret(tx - 2, ty - 18, 5, 18, '#6b4428');
      k.circ(tx, ty - 30, 13, '#2f7a3a'); k.circ(tx - 6, ty - 24, 9, '#2f7a3a'); k.circ(tx + 6, ty - 25, 9, '#2f7a3a'); k.circ(tx - 3, ty - 34, 7, '#3f9a4a');
    }
    // postes de luz
    for (const [x, y] of POSTES) { const [px, py] = I(x, y, 0); k.ret(px - 1, py - 74, 3, 74, '#2c2c34'); k.ret(px - 6, py - 82, 13, 8, '#2c2c34'); k.ret(px - 4, py - 80, 9, 4, '#d8d0a0'); }
  }
  function luzesDaPraca(g, I, W, H, k) {
    for (const c of CASAS) {
      const j = janelasDa(c);
      for (const [a, b] of j.esq) { k.naDir(j.y1, a + 0.03, b - 0.03, 14, 25, '#ffd65a'); const [x, y] = I((a + b) / 2, j.y1, 20); k.brilho(x, y, 14, 'rgba(255,200,80,.35)'); }
      for (const [a, b] of j.dir) { k.naEsq(j.x1, a + 0.03, b - 0.03, 14, 25, '#ffc94a'); const [x, y] = I(j.x1, (a + b) / 2, 20); k.brilho(x, y, 14, 'rgba(255,200,80,.3)'); }
    }
    for (const [x, y] of POSTES) { const [px, py] = I(x, y, 0); k.ret(px - 4, py - 80, 9, 4, '#fff3b0'); k.brilho(px, py - 78, 30, 'rgba(255,230,140,.55)'); k.brilho(px, py - 2, 40, 'rgba(255,220,120,.18)'); }
  }
  const FASES = { papeis: 'Cada um recebe um papel', noite: 'A cidade dorme…', amanhecer: 'A cidade acorda', dia: 'Dia: conversem e votem', julgamento: 'A cidade decidiu', fim: 'Fim de jogo' };

  function montar(api) {
    const eu = api.eu;
    const assistindo = () => !!(api.assistindo && api.assistindo());
    let v = null;
    const palco = PL.criar({
      altura: 476, centro: 0.8, meioX: 0.37, profundo: 150, disposicao: 'roda', eu, figura: (n) => api.figura(n), caras: ['std', 'sml', 'sad', 'srp', 'agr', 'eyb', 'spk'],
      fundo: praca, luzes: luzesDaPraca,
      aoClicar(nome) {
        if (!v || assistindo() || !v.vivos.includes(eu)) return;
        if (v.fase === 'noite' && ACAO[v.meuPapel]) { api.agir({ tipo: 'noite', alvo: nome }); api.som('cid-alvo'); }
        else if (v.fase === 'dia') { api.agir({ tipo: 'voto', alvo: nome }); }
      },
    });
    palco.centro(el('div', { class: 'vl-cd-fogo' }, [el('img', { alt: '', src: imgs().fogo })]));
    const fase = el('span', { class: 'fase', role: 'status', 'aria-live': 'polite' });
    const rodadaEl = el('span', { class: 'pilula' });
    const relogio = PL.relogio(api, 'cid-tique');
    const carta = el('div', { class: 'vl-cd-carta' }, [el('div', { class: 'lado verso', texto: '?' }), el('div', { class: 'lado frente' })]);
    const painelTitulo = el('span', { texto: 'Cidade dorme' });
    const painelCorpo = el('div', { class: 'vl-pl-corpo' });
    const painel = el('div', { class: 'vl-pl-caixa vl-cd-painel' }, [el('h4', null, [painelTitulo, el('span', { class: 'esp' }), relogio.el]), painelCorpo]);
    const vivosEl = el('div', { class: 'vl-cd-vivos', 'aria-label': 'Quem está no jogo' });
    const jornal = el('div', { class: 'vl-cd-jornal', hidden: true, role: 'status', 'aria-live': 'polite' });
    const raizEl = el('div', { class: 'vl-pl-tela vl-cd' }, [el('style', { texto: PL.CSS + CSS }), el('div', { class: 'vl-cd-cena' }, [palco.el,
      el('div', { class: 'vl-cd-topo' }, [rodadaEl, fase]), el('div', { class: 'vl-cd-quadro' }, [carta, painel, el('div', { class: 'vl-cd-mural' }, [el('h5', { texto: 'Moradores' }), vivosEl])]), jornal])]);
    // Jornal da vila: cai na tela de manhã e depois do julgamento, com a manchete da noite.
    let relogioJornal = 0;
    function manchete(titulo, texto) {
      if (document.hidden) return;
      clearTimeout(relogioJornal);
      jornal.replaceChildren(el('small', { texto: 'JORNAL DA VILA · ' + (v.fase === 'julgamento' ? 'Edição da tarde' : 'Dia ' + v.rodada) }), el('b', { texto: titulo }), el('p', { texto: texto }));
      jornal.hidden = false; jornal.classList.remove('cai'); void jornal.offsetWidth; jornal.classList.add('cai');
      relogioJornal = setTimeout(() => { jornal.hidden = true; }, 5200);
    }

    let visto = null, chavePainel = '', chaveCarta = '', virou = false, faseAntes = null;
    const nomeVisto = (n) => (n === eu ? 'Você' : n);
    const papelDe = (n) => (v.papeis && v.papeis[n]) || null;
    const souVivo = () => !!v && v.vivos.includes(eu);
    function desenharCarta() {
      const papel = v.meuPapel, fora = !souVivo() && !!papel;
      const chave = [papel, fora, (v.investigacoes || []).length, v.protegidoAntes, Object.keys(v.papeis || {}).length].join('|');
      if (chave === chaveCarta) return;
      chaveCarta = chave;
      const frente = carta.querySelector('.frente');
      frente.className = 'lado frente' + (fora ? ' fora' : '');
      if (!papel) frente.replaceChildren(el('b', { texto: 'Assistindo' }), el('em', { texto: 'Você não sabe o papel de ninguém.' }));
      else {
        const P = PAPEL[papel];
        const extra = [];
        if (papel === 'assassino') {
          const outros = v.ordem.filter((n) => n !== eu && papelDe(n) === 'assassino');
          if (outros.length) extra.push(el('small', { texto: 'Seu parceiro: ' + outros.join(', ') }));
        }
        if (papel === 'detetive' && v.investigacoes.length) extra.push(el('small', { style: 'color:#bfe3ff', texto: v.investigacoes.map((x) => x.alvo + (x.assassino ? ': assassino!' : ': inocente')).join(' · ') }));
        if (papel === 'anjo' && v.protegidoAntes) extra.push(el('small', { style: 'color:#fff3b0', texto: 'Ontem você protegeu ' + nomeVisto(v.protegidoAntes) + '.' }));
        if (fora) extra.push(el('small', { texto: 'Você saiu da partida. Agora só assiste.' }));
        frente.replaceChildren(el('img', { alt: '', src: imgs()[papel] }), el('b', { style: 'color:' + P.cor, texto: P.nome }), el('em', { texto: P.texto }), ...extra);
      }
      if (!virou) { virou = true; carta.classList.remove('virada'); setTimeout(() => carta.classList.add('virada'), document.hidden ? 0 : 700); }
    }
    function desenharPainel() {
      const meu = v.meuPapel, vivo = souVivo(), age = v.fase === 'noite' && vivo && ACAO[meu] && !assistindo();
      const chave = [v.fase, v.rodada, v.minhaAcao, JSON.stringify(v.votos[eu] || null), Object.keys(v.votos).length, v.prontosNoite, v.fim ? 1 : 0, vivo, JSON.stringify(v.alvosAssassinos)].join('|');
      if (chave === chavePainel) return;
      chavePainel = chave;
      painelTitulo.textContent = FASES[v.fase] || 'Cidade dorme';
      const itens = [];
      if (v.fase === 'papeis') itens.push(el('div', { class: 'vl-cd-grande', texto: meu ? 'Olhe sua carta e guarde segredo!' : 'Distribuindo os papéis…' }),
        el('div', { class: 'vl-pl-nota', style: 'color:#4a5563', texto: 'Nesta partida: ' + v.quantos.assassinos + ' assassino(s), 1 detetive' + (v.quantos.anjo ? ', 1 anjo' : '') + ' e cidadãos.' }));
      else if (v.fase === 'noite') {
        if (age) {
          itens.push(el('div', { class: 'vl-cd-grande' }, ['Clique em ', el('b', { class: meu === 'assassino' ? 'mau' : '', texto: ACAO[meu] }), '.']));
          if (v.minhaAcao) itens.push(el('div', { class: 'vl-cd-linha' }, ['Você escolheu: ', el('b', { texto: nomeVisto(v.minhaAcao) }), ' (dá para mudar)']));
          if (meu === 'assassino' && v.alvosAssassinos) {
            const outros = Object.entries(v.alvosAssassinos).filter(([n]) => n !== eu);
            if (outros.length) itens.push(el('div', { class: 'vl-cd-segredo', texto: outros.map(([n, a]) => n + (a ? ' quer ' + a : ' ainda não escolheu')).join(' · ') }));
          }
        } else itens.push(el('div', { class: 'vl-cd-zzz', texto: 'z Z z' }), el('div', { class: 'vl-cd-grande', texto: vivo ? 'Você está dormindo…' : 'A cidade dorme…' }));
        itens.push(el('div', { class: 'vl-pl-nota', style: 'color:#4a5563', texto: 'O chat volta de manhã.' }));
      } else if (v.fase === 'amanhecer' && v.amanhecer) {
        const a = v.amanhecer;
        itens.push(el('div', { class: 'vl-cd-grande' }, a.saiu ? [el('b', { class: 'mau', texto: nomeVisto(a.saiu) }), a.saiu === eu ? ' saiu do jogo esta noite.' : ' saiu do jogo esta noite.']
          : a.salvo ? ['O ', el('b', { class: 'bom', texto: 'anjo' }), ' salvou alguém esta noite!'] : ['Noite tranquila: ', el('b', { class: 'bom', texto: 'ninguém saiu' }), '.']));
        const s = a.saiu && (v.saidas.find((x) => x.nome === a.saiu) || {}).papel;
        if (s) itens.push(el('div', { class: 'vl-pl-nota', style: 'color:#4a5563', texto: nomeVisto(a.saiu) + ' era ' + PAPEL[s].nome.toLowerCase() + '.' }));
        const inv = meu === 'detetive' && v.investigacoes.find((x) => x.rodada === a.rodada);
        if (inv) itens.push(el('div', { class: 'vl-cd-segredo', texto: 'Só você sabe: ' + inv.alvo + (inv.assassino ? ' É ASSASSINO!' : ' não é assassino.') }));
      } else if (v.fase === 'dia') {
        const meuVoto = v.votos[eu];
        itens.push(el('div', { class: 'vl-cd-grande' }, !vivo || assistindo() ? ['A cidade está votando…'] : meuVoto ? ['Seu voto: ', el('b', { texto: meuVoto === 'pular' ? 'ninguém' : nomeVisto(meuVoto) }), '. Dá para mudar.'] : ['Conversem e cliquem em quem deve sair.']));
        itens.push(el('div', { class: 'vl-pl-nota', style: 'color:#4a5563', texto: Object.keys(v.votos).length + ' de ' + v.vivos.length + ' votaram · empate: ninguém sai' }));
        if (vivo && !assistindo()) itens.push(el('div', { class: 'vl-cd-linha' }, [el('button', { type: 'button', class: 'vl-pl-b', 'aria-pressed': String(meuVoto === 'pular'), texto: 'Ninguém sai', onclick() { api.agir({ tipo: 'voto', alvo: 'pular' }); } })]));
      } else if (v.fase === 'julgamento' && v.julgamento) {
        const j = v.julgamento;
        itens.push(el('div', { class: 'vl-cd-grande' }, j.saiu ? ['A cidade tirou ', el('b', { class: 'mau', texto: nomeVisto(j.saiu) }), j.papel ? ', que era ' + PAPEL[j.papel].nome.toLowerCase() + '!' : '.'] : ['Empate: ', el('b', { texto: 'ninguém saiu' }), '.']));
      }
      painelCorpo.replaceChildren(...itens);
    }
    function desenharPalco() {
      palco.jogadores(v.ordem);
      palco.noite(v.fase === 'noite' || v.fase === 'papeis');
      const meu = v.meuPapel, vivo = souVivo();
      const age = v.fase === 'noite' && vivo && ACAO[meu] && !assistindo();
      const votaDia = v.fase === 'dia' && vivo && !assistindo();
      const conta = {};
      if (v.fase === 'dia' || v.fase === 'julgamento') for (const a of Object.values(v.votos)) if (a !== 'pular') conta[a] = (conta[a] || 0) + 1;
      if (meu === 'assassino' && v.alvosAssassinos) for (const a of Object.values(v.alvosAssassinos)) if (a) conta[a] = (conta[a] || 0) + 1;
      for (const n of v.ordem) {
        const naRoda = v.vivos.includes(n), papel = papelDe(n);
        const valido = age && naRoda && !(meu === 'assassino' && papel === 'assassino') && !(meu === 'detetive' && n === eu) && !(meu === 'anjo' && n === v.protegidoAntes);
        const escolha = v.fase === 'noite' ? v.minhaAcao === n : v.fase === 'dia' ? v.votos[eu] === n : false;
        const sinal = papel && (!naRoda || v.fim) ? (papel === 'assassino' ? '🎭 assassino' : papel === 'detetive' ? '🔎 detetive' : papel === 'anjo' ? '😇 anjo' : '🏠 cidadão') : '';
        palco.marcar(n, {
          fora: !naRoda, pode: (valido || (votaDia && naRoda && n !== eu)), escolhido: escolha,
          aliado: meu === 'assassino' && papel === 'assassino' && naRoda && (v.fase === 'noite' || v.fase === 'papeis'),
          acordado: (n === eu && age) || (meu === 'assassino' && papel === 'assassino' && naRoda),
          conta: conta[n] || 0, selo: sinal, extra: v.fase === 'dia' && v.votos[n] ? '✓' : '',
          gesto: !naRoda ? 'sad' : v.fase === 'dia' && (conta[n] || 0) >= 2 ? 'srp' : 'std',
        });
      }
    }
    function tocarEventos(evs) {
      for (const ev of evs) {
        if (ev.t === 'papeis') { api.som('cid-papel'); palco.anunciar('CIDADE DORME', '#cfe0ff', 'Olhe o seu papel'); }
        else if (ev.t === 'noite') { api.som('cid-noite'); palco.anunciar('NOITE ' + ev.rodada, '#cfe0ff', 'A cidade dorme…', 2000); }
        else if (ev.t === 'amanhecer') {
          api.som('cid-dia');
          if (ev.saiu) { setTimeout(() => { api.som('cid-ataque'); manchete(nomeVisto(ev.saiu) + ' sumiu!', 'Os moradores acordaram e ' + nomeVisto(ev.saiu) + ' já não estava na vila.'); palco.faiscas(ev.saiu, '#ff5a6e', 16); }, 700); }
          else if (ev.salvo) { setTimeout(() => { api.som('cid-salvo'); manchete('Salvo por um anjo!', 'Alguém foi atacado à noite, mas o anjo chegou a tempo.'); }, 700); }
          else setTimeout(() => manchete('Noite tranquila', 'Nenhum morador sumiu esta noite.'), 500);
        } else if (ev.t === 'dia') { palco.anunciar('VOTAÇÃO', '#ffcc00', 'Quem deve sair?'); for (const n of v.vivos) palco.gesto(n, 'sml', 1200); }
        else if (ev.t === 'voto') { api.som('cid-voto'); palco.gesto(ev.nome, 'agr', 900); if (ev.alvo && ev.alvo !== 'pular') palco.falar(ev.nome, 'Voto em ' + nomeVisto(ev.alvo) + '!', '', 2600, false); }
        else if (ev.t === 'julgamento') {
          if (ev.saiu) { api.som('cid-sai'); manchete('A vila decidiu', nomeVisto(ev.saiu) + ' foi mandado embora' + (v.julgamento && v.julgamento.papel ? ': era ' + PAPEL[v.julgamento.papel].nome.toLowerCase() + '.' : '.')); palco.gesto(ev.saiu, 'sad', 3000); }
          else manchete('Votação empatada', 'Ninguém saiu da vila hoje.');
        } else if (ev.t === 'saiu') palco.anunciar(nomeVisto(ev.nome) + ' saiu', '#ccc');
        else if (ev.t === 'fala') { palco.falar(ev.nome, ev.texto, /assassino!/.test(ev.texto) ? 'vermelho' : '', 4500); palco.gesto(ev.nome, /assassino!|desconfiando|Explica/.test(ev.texto) ? 'agr' : 'spk', 1400); }
        else if (ev.t === 'fim') { for (const n of (v.fim && v.fim.vencedores) || []) palco.gesto(n, 'sml', 6000, 'wav'); }
      }
    }
    function atualizar(nova) {
      if (!nova) return;
      v = nova;
      fase.textContent = FASES[v.fase] || '';
      rodadaEl.textContent = (v.fase === 'noite' ? '🌙 Noite ' : '☀ Dia ') + v.rodada;
      rodadaEl.classList.toggle('noite', v.fase === 'noite');
      relogio.definir(v.fim || v.fase === 'papeis' ? null : v.falta);
      desenharPalco();
      desenharCarta();
      desenharPainel();
      vivosEl.replaceChildren(...v.ordem.map((n) => el('span', { class: (n === eu ? 'eu ' : '') + (v.vivos.includes(n) ? '' : 'fora') }, [api.cabeca(n), nomeVisto(n),
        !v.vivos.includes(n) && papelDe(n) ? el('em', { texto: PAPEL[papelDe(n)].nome }) : null])));
      const evs = v.ev || [];
      const novos = visto == null ? evs.filter((e) => e.t === 'papeis' && v.fase === 'papeis') : evs.filter((e) => e.n > visto);
      visto = v.n;
      if (!document.hidden) tocarEventos(novos);
      if (faseAntes !== v.fase && v.fase === 'noite' && souVivo() && ACAO[v.meuPapel] && !assistindo()) setTimeout(() => palco.anunciar('ACORDE!', PAPEL[v.meuPapel].cor, 'Escolha ' + ACAO[v.meuPapel], 2200), 1800);
      faseAntes = v.fase;
    }
    return {
      el: raizEl, atualizar,
      fala(de, texto) { if (v && v.ordem.includes(de)) { palco.falar(de, texto, '', 4500); palco.gesto(de, 'spk', 1000); } },
      resumo() {
        if (!v) return null;
        const age = v.fase === 'noite' && souVivo() && ACAO[v.meuPapel];
        if (age) return { texto: v.minhaAcao ? 'Noite · você já escolheu' : 'Noite: escolha ' + ACAO[v.meuPapel], minha: !v.minhaAcao };
        if (v.fase === 'dia') return { texto: v.votos[eu] ? 'Votação · ' + Object.keys(v.votos).length + '/' + v.vivos.length : souVivo() ? 'Dia: vote em quem sai' : 'Dia · votação', minha: souVivo() && !v.votos[eu] };
        return { texto: (FASES[v.fase] || 'Cidade dorme'), minha: false };
      },
    };
  }

  VL.mesa.registrar('cidade', {
    nome: 'Cidade dorme', glifo: '🌙', min: 4, minPessoas: 1, max: 12, bots: [['facil', 'Fácil'], ['medio', 'Médio'], ['dificil', 'Difícil']],
    texto: 'Cada um recebe um papel em segredo. À noite os assassinos tiram alguém do jogo, o detetive investiga e o anjo protege. De dia todos conversam e votam em quem sai. Quem vence: a cidade ou os assassinos?',
    fatos: ['4 a 12 jogadores', 'Bots em 3 níveis', 'Assassino, detetive e anjo'],
    opcoes: [
      { id: 'dia', rotulo: 'Tempo do dia', valores: [['60', '1 minuto'], ['90', '1 min e meio'], ['120', '2 minutos']], padrao: '90' },
      { id: 'revelar', rotulo: 'Quem sai', valores: [['sim', 'Mostra o papel'], ['nao', 'Esconde o papel']], padrao: 'sim' },
    ],
    nova: (jogadores, op) => CD.nova(jogadores, op),
    aplicar: (e, nome, a) => CD.aplicar(e, nome, a),
    tick: (e) => CD.tick(e),
    sair: (e, nome) => CD.sair(e, nome),
    visao: (e, nome) => CD.visao(e, nome),
    chatProibido: (e, texto, nome) => CD.chatProibido(e, texto, nome),
    fim: (e) => (e.fim ? {
      ordem: e.fim.vencedores.concat(e.ordem.filter((n) => !e.fim.vencedores.includes(n))), vencedores: e.fim.vencedores,
      titulo: e.fim.vencedor === 'cidade' ? 'A cidade venceu!' : 'Os assassinos venceram!',
      sub: 'Assassino(s): ' + e.ordem.filter((n) => e.papel[n] === 'assassino').join(', '),
      texto: e.fim.vencedor === 'cidade' ? 'A cidade venceu' : 'Os assassinos venceram',
      detalhe: Object.fromEntries(e.ordem.map((n) => [n, PAPEL[e.papel[n]].nome])),
    } : null),
    arte: () => [el('img', { alt: '', src: imgs().fogo, draggable: 'false' })],
    cssArte: `.vl-jg-cartao .vl-jg-mini.cidade, .vl-jg-arte.cidade, .vl-ms-convite-arte.cidade { background: radial-gradient(circle at 72% 26%, #fff6c8 0 9%, rgba(255,246,200,.35) 10%, transparent 16%), radial-gradient(ellipse at 50% 100%, #3a2a5a, #1a2244 55%, #0b0f22); box-shadow: inset 0 0 0 2px #000, inset 0 3px 0 2px rgba(255,255,255,.14); }
      .vl-ms-arte.cidade img { position: absolute; left: 22%; top: 30%; width: 56%; height: 58%; object-fit: contain; image-rendering: pixelated; filter: drop-shadow(0 0 .1em rgba(255,140,40,.9)); }`,
    montar,
  });
  VL.cidadeArte = { icone: (p) => imgs()[p] || '', MASCARADO, LUPA, ANJO, CASA, FOGO };
})(typeof globalThis !== 'undefined' ? globalThis : this);
