// Vagalume — Impostor na mesa de jogos (regras em core/impostor.js, palco em conteudo/mesa-palco.js).
// Um quarto escuro do hotel, com todos em roda em volta de uma mesinha com a carta secreta. A dica de cada um sai num
// balão e fica numa plaquinha embaixo do nome; na votação, clica-se no avatar de quem parece o impostor. Sons de suspense.
(function (raiz) {
  'use strict';
  const VL = raiz.VL;
  if (!VL || !VL.mesa || !VL.impostor || !VL.camada || !VL.mesaPalco) return;
  const IM = VL.impostor, PL = VL.mesaPalco, el = VL.camada.el;
  const { FONTE, CONTORNO } = PL;

  // ---------- desenhos em pixel ----------
  // # contorno, c capuz, s sombra do capuz, p pele, o olho, m máscara, r brilho da máscara, i interrogação
  const ENCAPUZADO = [
    '....######....', '...#cccccc#...', '..#cccccccs#..', '.#ccc####cs#..', '.#cc#mmmm#cs#.', '.#cc#mommo#s#.', '.#cc#mmmm#cs#.', '.#ccc#pp#ccs#.',
    '..#cccccccss#.', '.#cccccccccs#.', '#ccccc#cccccs#', '#ccccc#ccccss#', '#ccccccccccss#', '.############.',
  ];
  const MESINHA = [
    '......############......', '.....#wwwwwwwwwwww#.....', '....#wwwwww##wwwwww#....', '...#wwwwww#ii#wwwwww#...', '..#wwwwwwwwwi#wwwwwww#..', '.#wwwwwwwww#i#wwwwwwww#.',
    '#wwwwwwwwwww##wwwwwwwww#', '#wwwwwwwwwww##wwwwwwwww#', '.#wwwwwwwwwwwwwwwwwwww#.', '..#ttttttttttttttttt#...', '..#tTTTTTTTTTTTTTTTTt#..', '...####t######t####.....',
    '......#t#....#t#........', '......#t#....#t#........', '.....##t##..##t##.......', '.....#####..#####.......',
  ];
  let IMGS = null;
  const imgs = () => IMGS || (IMGS = {
    impostor: PL.sprite(ENCAPUZADO, { '#': '#111', c: '#4b2a6b', s: '#2e1844', m: '#e0344c', o: '#fff', p: '#f3c9a0' }),
    mesinha: PL.sprite(MESINHA, { '#': '#111', w: '#f4efe0', i: '#7a2cc4', t: '#7a4a22', T: '#9c6431' }),
  });

  const CSS = `
  .vl-im { --pl-barra: linear-gradient(#7a3fb8, #4a1f7a); }
  .vl-im .vl-pl { --pl-moldura: #4a2a6b; }
  .vl-im-cena { position: relative; }
  .vl-im-cena > .vl-im-topo { position: absolute; top: 10px; left: 50%; transform: translateX(-50%); z-index: 960; padding: 6px 14px 7px; border-radius: 6px; border: 2px solid #000;
    background: linear-gradient(#4a2f1a, #2e1c0d); box-shadow: inset 0 0 0 2px #c79a3a, 0 4px 0 rgba(0,0,0,.5); white-space: nowrap; }
  .vl-im-cena > .vl-im-topo .fase { font-size: 18px; }
  .vl-im-cena > .vl-im-carta { position: absolute; left: 14px; top: 14px; width: 196px; min-height: 132px; z-index: 960; transform: rotate(-3deg); transition: transform .25s; }
  .vl-im-cena > .vl-im-carta:hover { transform: rotate(0) scale(1.04); }
  .vl-im-cena > .vl-im-painel { position: absolute; left: 50%; bottom: 10px; transform: translateX(-50%); width: min(560px, calc(100% - 420px)); min-width: 380px; z-index: 960; box-shadow: 0 6px 0 rgba(0,0,0,.45), 0 0 0 3px rgba(122,63,184,.55); }
  .vl-im-cena > .vl-im-painel > h4, .vl-im-cena .vl-im-dicas { display: none; }
  .vl-im-cena > .vl-im-painel .vl-pl-corpo { padding: 8px 12px 10px; gap: 6px; }
  .vl-im-suspeitos { position: absolute; right: 14px; top: 14px; width: 176px; z-index: 960; padding: 8px 8px 10px; border-radius: 6px; border: 2px solid #000;
    background: linear-gradient(#3a2414, #24150b); box-shadow: inset 0 0 0 2px #8a5a30, 0 4px 0 rgba(0,0,0,.5); }
  .vl-im-suspeitos h5 { margin: 0 0 6px; text-align: center; font: 700 15px/1 ${FONTE}; color: #ffe27a; text-shadow: 0 2px 0 #000; letter-spacing: 1px; }
  .vl-im-suspeitos .vl-im-placar { flex-direction: column; flex-wrap: nowrap; gap: 4px; }
  .vl-im-suspeitos .vl-im-placar span { justify-content: space-between; background: #f1e4c6; color: #2a1a0c; border-color: #000; box-shadow: 1px 1px 0 rgba(0,0,0,.4); transform: rotate(-1deg); }
  .vl-im-suspeitos .vl-im-placar span:nth-child(2n) { transform: rotate(1deg); }
  .vl-im-suspeitos .vl-im-placar span b { color: #7a2cc4; }
  .vl-im-suspeitos .vl-im-placar span.eu { background: #ffcc00; }
  .vl-im-topo { display: flex; align-items: center; gap: 10px; }
  .vl-im-topo .fase { flex: 1; text-align: center; font: 700 22px/1 ${FONTE}; color: #fff; text-shadow: ${CONTORNO}, 0 4px 0 rgba(0,0,0,.35); }
  .vl-im-topo .pilula { padding: 5px 10px 6px; border-radius: 6px; border: 2px solid #000; background: linear-gradient(#7a3fb8, #4a1f7a); color: #fff; font: 700 15px/1 ${FONTE}; box-shadow: 0 2px 0 #000; }
  .vl-im-centro img { display: block; width: 72px; height: 48px; image-rendering: pixelated; filter: drop-shadow(0 0 10px rgba(160,90,255,.55)); animation: vl-im-paira 2.2s ease-in-out infinite alternate; }
  .vl-im-carta { position: relative; perspective: 600px; min-height: 150px; }
  .vl-im-carta .lado { position: absolute; inset: 0; border-radius: 10px; border: 2px solid #000; box-shadow: 0 4px 0 rgba(0,0,0,.45); backface-visibility: hidden; transition: transform .6s cubic-bezier(.3,1.3,.5,1);
    display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; padding: 10px; text-align: center; box-sizing: border-box; }
  .vl-im-carta .verso { background: repeating-linear-gradient(45deg, #3b1d5c 0 10px, #4a2475 10px 20px); color: #e9d8ff; font: 700 40px/1 ${FONTE}; text-shadow: ${CONTORNO}; }
  .vl-im-carta .frente { transform: rotateY(180deg); background: linear-gradient(#fffaf0, #ece2c6); color: #2a2418; }
  .vl-im-carta.virada .verso { transform: rotateY(-180deg); } .vl-im-carta.virada .frente { transform: rotateY(0); }
  .vl-im-carta .frente.impostor { background: linear-gradient(#3a1630, #1c0a17); color: #ffd6dc; }
  .vl-im-carta small { font: 700 12px/1.2 system-ui, sans-serif; text-transform: uppercase; letter-spacing: 1px; opacity: .75; }
  .vl-im-carta b { font: 700 25px/1.1 ${FONTE}; text-transform: uppercase; letter-spacing: 1px; overflow-wrap: anywhere; }
  .vl-im-carta .impostor b { color: #ff5a6e; text-shadow: ${CONTORNO}; font-size: 22px; }
  .vl-im-carta img { width: 42px; height: 42px; image-rendering: pixelated; }
  .vl-im-carta em { font: 12px/1.3 system-ui, sans-serif; font-style: normal; opacity: .85; }
  .vl-im-painel { display: flex; flex-direction: column; }
  .vl-im-painel .vl-pl-corpo { flex: 1; display: flex; flex-direction: column; gap: 8px; justify-content: center; }
  .vl-im-linha { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; justify-content: center; }
  .vl-im-linha .vl-pl-campo { flex: 1; min-width: 160px; font-size: 16px; }
  .vl-im-grande { font: 700 19px/1.25 ${FONTE}; text-align: center; color: #1d1d1d; }
  .vl-im-grande b { color: #7a2cc4; }
  .vl-im-erro { color: #c0392b; font: 12px/1.3 system-ui, sans-serif; text-align: center; min-height: 15px; }
  .vl-im-dicas { display: flex; flex-wrap: wrap; gap: 5px; justify-content: center; }
  .vl-im-dicas span { padding: 2px 8px 3px; border-radius: 5px; border: 2px solid #000; background: #fff; font: 700 12px/1.2 system-ui, sans-serif; color: #222; }
  .vl-im-dicas span i { font-style: normal; color: #7a2cc4; margin-right: 3px; }
  .vl-im-res { display: grid; gap: 6px; text-align: center; }
  .vl-im-res .titulo { font: 700 22px/1.15 ${FONTE}; }
  .vl-im-res .titulo.bom { color: #1f8a3a; } .vl-im-res .titulo.mau { color: #b3233a; }
  .vl-im-pontos { display: flex; flex-wrap: wrap; gap: 5px; justify-content: center; }
  .vl-im-pontos span { padding: 2px 8px 3px; border-radius: 5px; border: 2px solid #000; background: #fff; font: 12px/1.2 system-ui, sans-serif; }
  .vl-im-pontos span.mais { background: #fff07a; font-weight: 700; }
  .vl-im-placar { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; }
  .vl-im-placar span { display: inline-flex; align-items: center; gap: 5px; padding: 2px 8px 2px 2px; border-radius: 6px; border: 2px solid #000; background: rgba(0,0,0,.35); color: #fff; font: 14px/1 ${FONTE}; }
  .vl-im-placar span.eu { background: #ffcc00; color: #2b1d00; }
  .vl-im-placar .vl-jg-cabeca { width: 22px; height: 22px; border-radius: 4px; font-size: 12px; }
  .vl-im-placar .vl-jg-cabeca img { transform: translate(-51.8%, -41%) scale(.55); }
  .vl-im-placar b { color: #ffe27a; } .vl-im-placar span.eu b { color: #6b4b00; }
  @keyframes vl-im-paira { to { transform: translateY(-4px); } }
  @media (prefers-reduced-motion: reduce) { .vl-im-carta .lado, .vl-im-centro img { transition: none; animation: none; } }
  `;
  // ---------- cenário: sala de mistério (papel de parede roxo, piso xadrez escuro, lustre com cone de luz, retratos, estante, cortina) ----------
  function salaDeMisterio(g, I, W, H, k) {
    const A = -5, B = 12, ALT = 214;
    k.ret(0, 0, W, H, '#0b0614');
    k.naEsq(A, A, B, 0, ALT, '#3b1d5c'); k.naDir(A, A, B, 0, ALT, '#30174d');
    for (let a = A + 0.25, n = 0; a < B; a += 0.5, n++) for (let z = 46; z < ALT - 4; z += 16) {
      const zz = z + (n % 2 ? 8 : 0);
      const [x1, y1] = I(A, a, zz); k.ret(x1 - 1, y1, 3, 1, '#55307f'); k.ret(x1, y1 - 1, 1, 3, '#55307f');
      const [x2, y2] = I(a, A, zz); k.ret(x2 - 1, y2, 3, 1, '#47286b'); k.ret(x2, y2 - 1, 1, 3, '#47286b');
    }
    k.naEsq(A, A, B, 0, 34, '#24122f'); k.naDir(A, A, B, 0, 34, '#1c0e26');
    k.linha(I(A, A, 34), I(A, B, 34), '#8a5cc4'); k.linha(I(A, A, 34), I(B, A, 34), '#7a4fb0');
    k.linha(I(A, A, 0), I(A, A, ALT), '#14091f');
    // piso xadrez escuro com rejunte
    k.piso(A, A, B, B, '#1d1229');
    for (let y = A; y < B; y++) for (let x = A; x < B; x++) if (((x + y) % 2 + 2) % 2 === 0) k.piso(x, y, x + 1, y + 1, '#2b1b40');
    for (let t = A; t <= B; t++) { k.linha(I(A, t, 0), I(B, t, 0), '#150c20'); k.linha(I(t, A, 0), I(t, B, 0), '#150c20'); }
    // tapete com barra dourada debaixo da roda
    const tap = (m, cor) => k.piso(-3 + m, -3 + m, 6 - m, 6 - m, cor);
    tap(0, '#c79a3a'); tap(0.14, '#4a1430'); tap(0.45, '#c79a3a'); tap(0.55, '#5e1a3c');
    for (let t = -2.2; t < 5.4; t += 0.6) k.linha(I(-2.4, t, 0), I(5.4, t, 0), '#561836');
    // retrato com "?" na parede da esquerda e o retrato de um vulto na da direita
    k.naEsq(A, -2.6, -0.6, 96, 162, '#c79a3a'); k.naEsq(A, -2.45, -0.75, 102, 156, '#1a0f2a');
    const [qx, qy] = I(A, -1.6, 142); k.texto('?', qx - 9, qy - 6, '#e9d8ff', 6);
    k.naDir(A, 3.4, 5.4, 86, 156, '#c79a3a'); k.naDir(A, 3.55, 5.25, 92, 150, '#2e1f45');
    const [vx, vy] = I(4.4, A, 130); k.circ(vx, vy - 4, 9, '#0b0614'); k.poli([[vx - 16, vy + 22], [vx - 10, vy + 8], [vx + 10, vy + 8], [vx + 16, vy + 22]], '#0b0614');
    // estante encostada na parede da direita, com livros
    k.caixa(-1.6, A, 1.8, A + 0.7, 0, 116, { esq: '#3a2414', dir: '#4a2f1a', topo: '#5a3a22', linha: '#140a05' });
    const cores = ['#c0392b', '#2a5bd7', '#d8a849', '#38c172', '#7b4fd0', '#e0743a', '#e9d8ff'];
    for (const [z0, z1] of [[10, 34], [42, 66], [74, 98]]) {
      k.naDir(A + 0.7, -1.55, 1.75, z0 - 4, z0, '#24150b');
      for (let x = -1.5, n = 0; x < 1.65; n++) { const w = 0.1 + ((n * 7) % 3) * 0.045, h = z1 - z0 - ((n * 5) % 4) * 3; k.naDir(A + 0.7, x, x + w, z0, z0 + h, cores[n % cores.length]); x += w + 0.02; }
    }
    // cortina vinho na parede da esquerda
    k.naEsq(A, 1.6, 4.0, 0, 176, '#5a1020');
    for (let a = 1.8; a < 3.9; a += 0.35) k.linha(I(A, a, 4), I(A, a, 170), '#3d0a15');
    k.naEsq(A, 1.5, 4.1, 170, 182, '#c79a3a');
    // lustre no meio, com o cone de luz até a mesinha
    const [lx, ly] = I(1.5, 1.5, 236);
    k.linha([lx, 0], [lx, ly - 14], '#000');
    k.poli([[lx - 13, ly], [lx + 13, ly], [lx + 7, ly - 14], [lx - 7, ly - 14]], '#7a4fb0'); k.ret(lx - 13, ly, 26, 3, '#c79a3a');
    const piso = []; for (let q = 0; q <= 32; q++) { const a = 2 * Math.PI * q / 32; piso.push(I(1.5 + 2.6 * Math.cos(a), 1.5 + 2.6 * Math.sin(a), 0)); }
    const dir = piso.reduce((m, p) => (p[0] > m[0] ? p : m)), esq = piso.reduce((m, p) => (p[0] < m[0] ? p : m));
    g.fillStyle = 'rgba(255,226,150,.08)'; g.beginPath(); g.moveTo(lx - 11, ly + 3); g.lineTo(lx + 11, ly + 3); g.lineTo(dir[0], dir[1]); g.lineTo(esq[0], esq[1]); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,226,150,.11)'; g.beginPath(); piso.forEach((p, q) => (q ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.fill();
    const v = g.createRadialGradient(lx, ly + 80, 60, lx, ly + 80, W * 0.68); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  }
  const FASES = { revelar: 'Cada um olha a sua carta', dicas: 'Hora das dicas', votacao: 'Quem é o impostor?', chute: 'Última chance do impostor', resultado: 'Fim da rodada' };

  function montar(api) {
    const eu = api.eu;
    const assistindo = () => !!(api.assistindo && api.assistindo());
    const palco = PL.criar({
      altura: 476, centro: 0.78, profundo: 150, disposicao: 'roda', eu, figura: (n) => api.figura(n), caras: ['std', 'sml', 'sad', 'srp', 'agr', 'spk'],
      fundo: salaDeMisterio,
      aoClicar(nome) { if (v && v.fase === 'votacao' && v.joga && !assistindo()) { api.agir({ tipo: 'voto', alvo: nome }); api.som('imp-voto'); } },
    });
    palco.centro(el('div', { class: 'vl-im-centro' }, [el('img', { alt: '', src: imgs().mesinha })]));
    const fase = el('span', { class: 'fase', role: 'status', 'aria-live': 'polite' });
    const rodadaEl = el('span', { class: 'pilula' });
    const relogio = PL.relogio(api, 'imp-tique');
    const carta = el('div', { class: 'vl-im-carta' }, [el('div', { class: 'lado verso', texto: '?' }), el('div', { class: 'lado frente' })]);
    const painelTitulo = el('span', { texto: 'Impostor' });
    const painelCorpo = el('div', { class: 'vl-pl-corpo' });
    const painel = el('div', { class: 'vl-pl-caixa vl-im-painel' }, [el('h4', null, [painelTitulo]), painelCorpo]);
    const placar = el('div', { class: 'vl-im-placar', 'aria-label': 'Placar' });
    const raizEl = el('div', { class: 'vl-pl-tela vl-im' }, [el('style', { texto: PL.CSS + CSS }), el('div', { class: 'vl-im-cena' }, [palco.el,
      el('div', { class: 'vl-im-topo' }, [rodadaEl, fase, relogio.el]), carta, painel, el('div', { class: 'vl-im-suspeitos' }, [el('h5', { texto: 'Suspeitos' }), placar])])]);

    // campo da dica e do chute (o hotel não pega as teclas)
    const campo = el('input', { type: 'text', class: 'vl-pl-campo', maxlength: '24', autocomplete: 'off' });
    for (const t of ['keyup', 'keypress']) campo.addEventListener(t, (ev) => ev.stopPropagation());
    campo.addEventListener('keydown', (ev) => { ev.stopPropagation(); if (ev.key === 'Enter') enviar(); });
    campo.addEventListener('input', conferirCampo);
    const erro = el('div', { class: 'vl-im-erro', role: 'alert' });
    const botao = el('button', { type: 'button', class: 'vl-pl-b ouro', onclick: () => enviar() });
    function conferirCampo() {
      const x = campo.value.trim();
      const ruim = v && v.fase === 'dicas' && v.palavra && x && IM.contem(x, v.palavra);
      erro.textContent = ruim ? 'Não vale dizer a palavra: dê uma dica.' : '';
      campo.classList.toggle('ruim', !!ruim);
      botao.disabled = !x || !!ruim;
    }
    function enviar() {
      conferirCampo();
      if (botao.disabled || !v) return;
      if (v.fase === 'dicas') api.agir({ tipo: 'dica', texto: campo.value.trim() });
      else if (v.fase === 'chute') api.agir({ tipo: 'chute', palavra: campo.value.trim() });
      campo.value = ''; conferirCampo();
    }

    let v = null, visto = null, chavePainel = '', rodadaVista = 0, chaveCarta = '', eraMinha = false, vezAntes = null;
    const nomeVisto = (n) => (n === eu ? 'Você' : n);
    function desenharCarta() {
      const chave = [v.rodada, v.souImpostor, v.tema, v.palavra, v.joga, v.fase === 'revelar'].join('|');
      if (chave === chaveCarta) return;
      const novaRodada = rodadaVista !== v.rodada;
      chaveCarta = chave;
      const frente = carta.querySelector('.frente');
      frente.className = 'lado frente' + (v.souImpostor ? ' impostor' : '');
      if (!v.joga) frente.replaceChildren(el('small', { texto: 'Assistindo' }), el('b', { texto: v.palavra || '???' }), el('em', { texto: v.tema ? 'Tema: ' + v.tema : 'Você não vê a palavra secreta.' }));
      else if (v.souImpostor) frente.replaceChildren(el('img', { alt: '', src: imgs().impostor }), el('b', { texto: 'Você é o impostor!' }),
        el('em', { texto: v.tema ? 'Tema: ' + v.tema + '. Dê uma dica que combine e não se entregue.' : 'Você não sabe nem o tema: preste atenção nas dicas.' }));
      else frente.replaceChildren(el('small', { texto: 'Tema: ' + (v.tema || '') }), el('b', { texto: v.palavra || '' }), el('em', { texto: 'Dê dicas sem entregar a palavra ao impostor.' }));
      if (novaRodada) {
        rodadaVista = v.rodada;
        carta.classList.remove('virada');
        setTimeout(() => carta.classList.add('virada'), document.hidden ? 0 : 650);
      } else carta.classList.add('virada');
    }
    function desenharPainel() {
      const minhaVez = v.fase === 'dicas' && v.vez === eu && !assistindo();
      const chave = [v.fase, v.rodada, v.vez, minhaVez, v.meuVoto, (v.votaram || []).length, v.fim ? 1 : 0, v.resultado ? v.resultado.tipo : '', v.dicas.length].join('|');
      if (chave === chavePainel) return;
      const tinhaFoco = raizEl.getRootNode && raizEl.getRootNode().activeElement === campo;
      chavePainel = chave;
      painelTitulo.textContent = FASES[v.fase] || 'Impostor';
      const itens = [];
      const dicasEl = () => el('div', { class: 'vl-im-dicas', 'aria-label': 'Dicas dadas' }, v.dicas.filter((d) => d.texto).map((d) => el('span', null, [el('i', { texto: nomeVisto(d.nome) + ':' }), d.texto])));
      if (v.fase === 'revelar') itens.push(el('div', { class: 'vl-im-grande', texto: v.souImpostor ? 'Shhh… ninguém pode saber.' : 'Guarde a palavra e não conte a ninguém!' }));
      else if (v.fase === 'dicas') {
        if (minhaVez) {
          campo.maxLength = 24; campo.placeholder = 'Sua dica (uma palavra)'; botao.textContent = 'Dar dica';
          itens.push(el('div', { class: 'vl-im-grande' }, ['Sua vez! ', el('b', { texto: 'Dê uma dica.' })]), el('div', { class: 'vl-im-linha' }, [campo, botao]), erro);
          conferirCampo();
        } else itens.push(el('div', { class: 'vl-im-grande' }, v.vez ? ['Vez de ', el('b', { texto: nomeVisto(v.vez) }), ' dar a dica…'] : ['…']));
        if (v.dicas.length) itens.push(dicasEl());
      } else if (v.fase === 'votacao') {
        const votei = v.meuVoto;
        itens.push(el('div', { class: 'vl-im-grande' }, !v.joga ? ['Votação em andamento…'] : votei ? ['Seu voto: ', el('b', { texto: votei === 'pular' ? 'pular' : nomeVisto(votei) }), '. Dá para mudar.'] : ['Clique no avatar de quem você acha que é o impostor.']));
        itens.push(el('div', { class: 'vl-pl-nota', texto: (v.votaram || []).length + ' de ' + v.ordem.length + ' votaram · conversem no chat' }));
        if (v.joga && !assistindo()) itens.push(el('div', { class: 'vl-im-linha' }, [el('button', { type: 'button', class: 'vl-pl-b', 'aria-pressed': String(votei === 'pular'), texto: 'Pular voto', onclick() { api.agir({ tipo: 'voto', alvo: 'pular' }); api.som('imp-voto'); } })]));
        itens.push(dicasEl());
      } else if (v.fase === 'chute') {
        if (v.souImpostor && !assistindo()) {
          campo.maxLength = 40; campo.placeholder = 'Qual é a palavra secreta?'; botao.textContent = 'Chutar';
          itens.push(el('div', { class: 'vl-im-grande' }, ['Pegaram você! ', el('b', { texto: 'Acerte a palavra para escapar.' })]), el('div', { class: 'vl-im-linha' }, [campo, botao]), erro, dicasEl());
          conferirCampo();
        } else itens.push(el('div', { class: 'vl-im-grande' }, [el('b', { texto: nomeVisto(v.impostor) }), ' é o impostor! Agora tenta adivinhar a palavra…']), dicasEl());
      } else if (v.fase === 'resultado' && v.resultado) {
        const r = v.resultado, impEu = r.impostor === eu;
        const ganhouImpostor = r.tipo === 'errou' || r.tipo === 'empate' || r.tipo === 'chutou';
        const titulo = r.tipo === 'saiu' ? 'O impostor saiu da mesa.' : ganhouImpostor ? (impEu ? 'Você escapou!' : 'O impostor escapou!') : (impEu ? 'Pegaram você!' : 'Pegaram o impostor!');
        const bom = impEu ? ganhouImpostor : !ganhouImpostor;
        const motivo = r.tipo === 'empate' ? 'A votação empatou (ou ninguém foi escolhido).' : r.tipo === 'errou' ? 'Votaram em ' + nomeVisto(r.escolhido) + ', que era inocente.'
          : r.tipo === 'chutou' ? 'Foi pego, mas acertou a palavra: “' + r.chute + '”.' : r.tipo === 'pego' ? (r.chute ? 'Chutou “' + r.chute + '” e errou.' : 'Não acertou a palavra.') : '';
        itens.push(el('div', { class: 'vl-im-res' }, [
          el('div', { class: 'titulo ' + (bom ? 'bom' : 'mau'), texto: titulo }),
          el('div', null, ['O impostor era ', el('b', { texto: nomeVisto(r.impostor) }), ' · a palavra era ', el('b', { texto: r.palavra.toUpperCase() }), ' (' + r.tema + ')']),
          motivo ? el('div', { class: 'vl-pl-nota', style: 'color:#4a5563', texto: motivo }) : null,
          el('div', { class: 'vl-im-pontos' }, Object.entries(r.pontos).map(([n, p]) => el('span', { class: p ? 'mais' : '', texto: nomeVisto(n) + ' +' + p }))),
        ]));
      }
      painelCorpo.replaceChildren(...itens);
      if ((tinhaFoco || minhaVez || (v.fase === 'chute' && v.souImpostor)) && campo.isConnected && !assistindo()) campo.focus();
    }
    function desenharPalco() {
      palco.jogadores(v.ordem);
      const votos = v.votos || {}, conta = {};
      for (const alvo of Object.values(votos)) if (alvo !== 'pular') conta[alvo] = (conta[alvo] || 0) + 1;
      const dicasDe = {};
      for (const d of v.dicas) if (d.texto) (dicasDe[d.nome] = dicasDe[d.nome] || []).push(d.texto);
      const votando = v.fase === 'votacao' && v.joga && !assistindo();
      for (const n of v.ordem) {
        const revelado = (v.fase === 'resultado' || v.fase === 'chute') && v.impostor === n;
        palco.marcar(n, {
          vez: v.fase === 'dicas' && v.vez === n,
          pode: votando && n !== eu, escolhido: v.meuVoto === n,
          extra: v.fase === 'votacao' && (v.votaram || []).includes(n) ? '✓' : '',
          selo: dicasDe[n] ? '💬 ' + dicasDe[n].join(' · ') : '',
          conta: conta[n] || 0,
          gesto: revelado ? (v.resultado && (v.resultado.tipo === 'chutou') ? 'sml' : 'srp') : v.fase === 'votacao' && conta[n] >= 2 ? 'srp' : 'std',
          aliado: revelado,
        });
      }
    }
    // Eventos novos: balões, caras e sons.
    function tocarEventos(evs) {
      for (const ev of evs) {
        if (ev.t === 'rodada') { api.som('imp-papel'); palco.anunciar('RODADA ' + ev.rodada, '#e9d8ff'); }
        else if (ev.t === 'dicas') api.som('imp-vez');
        else if (ev.t === 'dica') {
          if (ev.texto) { palco.falar(ev.nome, ev.texto, '', 4200); palco.gesto(ev.nome, 'spk', 1200); api.som('imp-dica'); }
          else { palco.falar(ev.nome, '…', '', 2000); palco.gesto(ev.nome, 'sad', 1500); }
        } else if (ev.t === 'votacao') { palco.anunciar('VOTAÇÃO!', '#ffcc00', 'Quem é o impostor?'); api.som('imp-vez'); }
        else if (ev.t === 'voto') { palco.gesto(ev.nome, 'agr', 900); api.som('imp-voto'); }
        else if (ev.t === 'pego') { palco.anunciar('IMPOSTOR!', '#ff5a6e', 'Pegaram ' + nomeVisto(ev.nome)); palco.gesto(ev.nome, 'srp', 3000); palco.pular(ev.nome); palco.faiscas(ev.nome, '#ff5a6e', 18); api.som('imp-pego'); }
        else if (ev.t === 'resultado') {
          const r = v.resultado;
          if (!r) continue;
          if (r.tipo === 'pego') { api.som('ponto'); for (const n of v.ordem) if (n !== r.impostor) palco.gesto(n, 'sml', 2500, 'wav'); palco.gesto(r.impostor, 'sad', 3000); }
          else if (r.tipo !== 'saiu') { api.som('imp-escapou'); palco.gesto(r.impostor, 'sml', 3000, 'wav'); palco.falar(r.impostor, r.tipo === 'chutou' ? 'Era “' + r.chute + '”!' : 'Hehe!', 'forte', 3000); palco.faiscas(r.impostor, '#b07aff', 16); }
        } else if (ev.t === 'saiu') palco.anunciar(nomeVisto(ev.nome) + ' saiu', '#ccc');
      }
    }
    function atualizar(nova) {
      if (!nova) return;
      v = nova;
      fase.textContent = v.fim ? 'Fim de jogo' : FASES[v.fase] || '';
      rodadaEl.textContent = 'Rodada ' + v.rodada + '/' + v.rodadas;
      relogio.definir(v.fim || v.fase === 'resultado' ? null : v.falta);
      desenharPalco();
      desenharCarta();
      desenharPainel();
      placar.replaceChildren(...v.ordem.slice().sort((a, b) => (v.placar[b] || 0) - (v.placar[a] || 0)).map((n) => el('span', { class: n === eu ? 'eu' : '' }, [api.cabeca(n), nomeVisto(n), el('b', { texto: String(v.placar[n] || 0) })])));
      const novos = visto == null ? (v.ev || []).filter((e) => e.t === 'rodada' && e.rodada === 1 && v.fase === 'revelar') : (v.ev || []).filter((e) => e.n > visto);
      visto = v.n;
      if (!document.hidden) tocarEventos(novos);
      if (v.fase === 'dicas' && v.vez && v.vez !== vezAntes && /^Bot /.test(v.vez) && !document.hidden) palco.falar(v.vez, 'Hmm…', '', 1800, true);
      vezAntes = v.fase === 'dicas' ? v.vez : null;
      const minha = v.fase === 'dicas' && v.vez === eu && !assistindo();
      if (minha && !eraMinha) { palco.anunciar('SUA VEZ!', '#ffcc00', 'Dê uma dica'); }
      eraMinha = minha;
    }
    return {
      el: raizEl, atualizar,
      fala(de, texto) { if (v && v.ordem.includes(de)) { palco.falar(de, texto, '', 4500); palco.gesto(de, 'spk', 1000); } },
      resumo() {
        if (!v) return null;
        if (v.fase === 'dicas') return v.vez === eu ? { texto: 'Sua vez: dê uma dica', minha: true } : { texto: 'Dica de ' + v.vez, minha: false };
        if (v.fase === 'votacao') return { texto: v.meuVoto ? 'Votação · ' + (v.votaram || []).length + '/' + v.ordem.length : 'Vote no impostor!', minha: !v.meuVoto && v.joga };
        if (v.fase === 'chute') return { texto: v.souImpostor ? 'Chute a palavra!' : 'O impostor está chutando', minha: v.souImpostor };
        return { texto: (FASES[v.fase] || 'Impostor') + ' · rodada ' + v.rodada, minha: false };
      },
    };
  }

  VL.mesa.registrar('impostor', {
    nome: 'Impostor', glifo: '🕵', min: 3, minPessoas: 1, max: 10, bots: [['facil', 'Fácil'], ['medio', 'Médio'], ['dificil', 'Difícil']],
    texto: 'Todos recebem a mesma palavra secreta, menos o impostor, que só sabe o tema. Cada um dá uma dica; depois todos votam em quem é o impostor. Se for pego, ele ainda pode chutar a palavra!',
    fatos: ['3 a 10 jogadores', 'Bots em 3 níveis', 'Dicas e votação'],
    opcoes: [
      { id: 'rodadas', rotulo: 'Rodadas', valores: [['3', '3 rodadas'], ['5', '5 rodadas'], ['7', '7 rodadas']], padrao: '5' },
      { id: 'dicas', rotulo: 'Dicas', valores: [['1', '1 dica cada'], ['2', '2 dicas cada']], padrao: '1' },
      { id: 'tema', rotulo: 'O impostor', valores: [['sim', 'Sabe o tema'], ['nao', 'Não sabe nada']], padrao: 'sim' },
    ],
    nova: (jogadores, op) => IM.nova(jogadores, op),
    aplicar: (e, nome, a) => IM.aplicar(e, nome, a),
    tick: (e) => IM.tick(e),
    sair: (e, nome) => IM.sair(e, nome),
    visao: (e, nome) => IM.visao(e, nome),
    chatProibido: (e, texto) => IM.chatProibido(e, texto),
    fim: (e) => (e.fim ? {
      ordem: e.fim.ordem, texto: 'Mais pontos depois de ' + e.rodadas + ' rodadas',
      detalhe: Object.fromEntries(Object.entries(e.fim.placar).map(([n, p]) => [n, p + ' pts'])),
    } : null),
    arte: () => [el('img', { alt: '', src: imgs().impostor, draggable: 'false' })],
    cssArte: `.vl-jg-cartao .vl-jg-mini.impostor, .vl-jg-arte.impostor, .vl-ms-convite-arte.impostor { background: radial-gradient(ellipse at 50% 35%, #7a3fb8, #3b1d5c 60%, #1d0d30); box-shadow: inset 0 0 0 2px #000, inset 0 3px 0 2px rgba(255,255,255,.18); }
      .vl-ms-arte.impostor img { position: absolute; left: 18%; top: 14%; width: 64%; height: 72%; object-fit: contain; image-rendering: pixelated; filter: drop-shadow(0 .03em 0 rgba(0,0,0,.5)); }`,
    montar,
  });
  VL.impostorArte = { icone: () => imgs().impostor, mesinha: () => imgs().mesinha, ENCAPUZADO };
})(typeof globalThis !== 'undefined' ? globalThis : this);
