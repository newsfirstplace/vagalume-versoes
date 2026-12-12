// Fundos temáticos atrás do avatar no miniperfil (pedido de 2026-12-12). Desenhos em SVG, no formato da
// área do avatar do jogo (68 × 130), com o chão perto de onde ficam os pés. Os nomes e a validação ficam em
// conexoes-perfil.js (FUNDOS); aqui só o desenho de cada um.
(function (raiz) {
  'use strict';
  const L = 68, A = 130;
  // Sorteio com semente fixa: as estrelas e flores ficam sempre no mesmo lugar.
  function sorteio(semente) {
    let s = semente >>> 0;
    return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }
  const ret = (x, y, w, h, c, extra) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + c + '"' + (extra || '') + '/>';
  const circ = (x, y, r, c, extra) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '" shape-rendering="auto"' + (extra || '') + '/>';
  const poli = (pontos, c, extra) => '<polygon points="' + pontos + '" fill="' + c + '"' + (extra || '') + '/>';
  function degrade(id, cores) {
    const passo = cores.length > 1 ? 100 / (cores.length - 1) : 0;
    return '<linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1">'
      + cores.map((c, i) => '<stop offset="' + (i * passo) + '%" stop-color="' + c + '"/>').join('') + '</linearGradient>';
  }
  function pontos(semente, quantos, x0, y0, x1, y1, desenhar) {
    const r = sorteio(semente);
    let saida = '';
    for (let i = 0; i < quantos; i++) saida += desenhar(Math.floor(x0 + r() * (x1 - x0)), Math.floor(y0 + r() * (y1 - y0)), r);
    return saida;
  }
  // Nuvem em pixel: três blocos brancos com sombra azulada embaixo.
  const nuvem = (x, y, s) => ret(x + 2 * s, y, 6 * s, 2 * s, '#fff') + ret(x, y + 2 * s, 10 * s, 2 * s, '#fff') + ret(x + s, y + 4 * s, 8 * s, s, '#d6ecfb');
  const pinheiro = (x, base, alt, c) => poli(x + ',' + (base - alt) + ' ' + (x - alt * 0.38) + ',' + base + ' ' + (x + alt * 0.38) + ',' + base, c);

  const DESENHOS = {
    ceu() {
      return '<defs>' + degrade('g', ['#3d9be6', '#7cc3f4', '#b9e3ff']) + '</defs>' + ret(0, 0, L, A, 'url(#g)')
        + nuvem(4, 14, 2) + nuvem(40, 40, 2) + nuvem(10, 70, 1) + nuvem(46, 84, 1)
        // Chão de nuvem onde o avatar pisa.
        + ret(0, 112, L, 18, '#ffffff') + circ(8, 112, 8, '#fff') + circ(24, 109, 9, '#fff') + circ(42, 111, 8, '#fff') + circ(60, 108, 9, '#fff')
        + ret(0, 124, L, 6, '#d6ecfb');
    },
    noite() {
      return '<defs>' + degrade('g', ['#050821', '#121b4a', '#26346f']) + '</defs>' + ret(0, 0, L, A, 'url(#g)')
        + pontos(7, 26, 0, 0, L, 96, (x, y, r) => ret(x, y, r() > 0.8 ? 2 : 1, r() > 0.8 ? 2 : 1, r() > 0.5 ? '#ffffff' : '#fff4b0'))
        + ret(11, 18, 1, 5, '#fff') + ret(9, 20, 5, 1, '#fff')
        + circ(50, 22, 8, '#fff6cf') + circ(47, 20, 1.6, '#e8dca8') + circ(53, 25, 1.2, '#e8dca8') + circ(51, 18, 0.9, '#e8dca8')
        + poli('0,108 14,100 28,106 44,98 58,104 68,100 68,130 0,130', '#0b1233') + ret(0, 116, L, 14, '#070c24');
    },
    piso() {
      // Parede de quarto do hotel com listras, rodapé e piso de tacos em losango.
      let piso = '';
      for (let linha = 0; linha < 5; linha++) {
        const y = 92 + linha * 8, deslocar = linha % 2 ? 8 : 0;
        for (let x = -16 + deslocar; x < L + 16; x += 16) {
          const cor = (linha + Math.floor(x / 16)) % 2 ? '#c99e63' : '#b8894f';
          piso += poli(x + ',' + (y + 4) + ' ' + (x + 8) + ',' + y + ' ' + (x + 16) + ',' + (y + 4) + ' ' + (x + 8) + ',' + (y + 8), cor, ' stroke="#8a6236" stroke-width="0.6"');
        }
      }
      let listras = '';
      for (let x = 2; x < L; x += 8) listras += ret(x, 0, 3, 86, '#7f8da2');
      return ret(0, 0, L, 86, '#8c9bb0') + listras + ret(0, 0, L, 3, '#5e6b80')
        + ret(6, 22, 22, 16, '#5b4630') + ret(8, 24, 18, 12, '#9fd3f2') + ret(8, 30, 18, 6, '#6fb36a') + circ(22, 27, 2, '#ffe680')
        + ret(0, 84, L, 6, '#5c4630') + ret(0, 84, L, 1, '#7a5c3e') + piso;
    },
    floresta() {
      let fundo = '', perto = '';
      for (let x = -4; x < L + 8; x += 9) fundo += pinheiro(x, 100, 34 + ((x * 7) % 12), '#5e9e6c');
      for (let x = -8; x < L + 12; x += 15) perto += pinheiro(x, 110, 46 + ((x * 5) % 14), '#2d6a3c') + ret(x - 1, 106, 3, 6, '#5a3a22');
      return '<defs>' + degrade('g', ['#8fd0c3', '#c9ecd2', '#e3f6d6']) + '</defs>' + ret(0, 0, L, A, 'url(#g)')
        + fundo + perto + ret(0, 108, L, 22, '#3f8a3a') + ret(0, 108, L, 2, '#5fae4c')
        + pontos(3, 14, 0, 112, L, 128, (x, y) => ret(x, y, 1, 3, '#5fae4c'));
    },
    praia() {
      let ondas = '';
      for (let y = 74; y < 96; y += 6) ondas += pontos(y, 5, 0, y, L, y + 1, (x) => ret(x, y, 6, 1, '#7fd0f4'));
      return '<defs>' + degrade('g', ['#4fb8f0', '#9fdcfb', '#d4f1ff']) + '</defs>' + ret(0, 0, L, 72, 'url(#g)')
        + circ(54, 16, 7, '#ffe066') + circ(54, 16, 10, '#ffe066', ' opacity=".25"') + nuvem(4, 26, 1)
        + ret(0, 70, L, 28, '#1f8fd0') + ondas + ret(0, 70, L, 2, '#69c6f2')
        + ret(0, 98, L, 32, '#f3d58c') + ret(0, 98, L, 2, '#fff2c4')
        + pontos(11, 12, 0, 102, L, 128, (x, y) => ret(x, y, 1, 1, '#d9b766')) + circ(12, 120, 2.2, '#f29a8e') + ret(52, 114, 4, 3, '#e8826f');
    },
    'por-do-sol'() {
      let sol = circ(34, 98, 20, '#ffd36b');
      for (let y = 86; y < 98; y += 4) sol += ret(14, y, 40, 1, '#f58a4f');
      return '<defs>' + degrade('g', ['#2b1a4e', '#7a2f6b', '#e8566b', '#f78f4f', '#ffc46b']) + '</defs>' + ret(0, 0, L, 98, 'url(#g)')
        + sol + pontos(5, 8, 0, 0, L, 40, (x) => ret(x, (x * 3) % 40, 1, 1, '#ffe8c2'))
        + ret(0, 98, L, 32, '#2a1a2e') + ret(0, 98, L, 1, '#ff9a5a')
        + ret(54, 70, 2, 30, '#1c1020') + poli('55,70 44,74 55,72', '#1c1020') + poli('55,70 66,73 55,72', '#1c1020') + poli('55,70 50,64 56,70', '#1c1020');
    },
    neve() {
      return '<defs>' + degrade('g', ['#9cc0e3', '#c9def2', '#eaf4fc']) + '</defs>' + ret(0, 0, L, A, 'url(#g)')
        + pinheiro(54, 104, 40, '#3c6b5a') + poli('54,64 47,82 61,82', '#ffffff', ' opacity=".85"')
        + pinheiro(12, 104, 30, '#4d7d6a') + poli('12,74 7,86 17,86', '#ffffff', ' opacity=".85"')
        + pontos(9, 30, 0, 0, L, 104, (x, y, r) => ret(x, y, r() > 0.7 ? 2 : 1, r() > 0.7 ? 2 : 1, '#ffffff'))
        + ret(0, 102, L, 28, '#ffffff') + ret(0, 118, L, 12, '#d8e8f6') + circ(20, 104, 6, '#fff') + circ(46, 103, 7, '#fff');
    },
    cidade() {
      const r = sorteio(21);
      let predios = '', janelas = '';
      for (let x = -2; x < L; ) {
        const largura = 9 + Math.floor(r() * 8), topo = 50 + Math.floor(r() * 46);
        predios += ret(x, topo, largura, A - topo, r() > 0.5 ? '#150f2c' : '#1d1638');
        for (let jy = topo + 4; jy < 120; jy += 6) for (let jx = x + 2; jx < x + largura - 2; jx += 4) if (r() > 0.55) janelas += ret(jx, jy, 2, 2, r() > 0.3 ? '#ffd86b' : '#9fd3ff');
        x += largura + 1;
      }
      return '<defs>' + degrade('g', ['#14123a', '#3b2a66', '#80508a']) + '</defs>' + ret(0, 0, L, A, 'url(#g)')
        + pontos(13, 10, 0, 0, L, 40, (x) => ret(x, (x * 5) % 40, 1, 1, '#ffffff')) + circ(12, 16, 5, '#fff2c4')
        + predios + janelas + ret(0, 120, L, 10, '#0c0920');
    },
    espaco() {
      return '<defs><radialGradient id="n1"><stop offset="0" stop-color="#9b3cc9" stop-opacity=".75"/><stop offset="1" stop-color="#9b3cc9" stop-opacity="0"/></radialGradient>'
        + '<radialGradient id="n2"><stop offset="0" stop-color="#e0457b" stop-opacity=".55"/><stop offset="1" stop-color="#e0457b" stop-opacity="0"/></radialGradient></defs>'
        + ret(0, 0, L, A, '#07031a') + circ(20, 46, 30, 'url(#n1)') + circ(52, 82, 26, 'url(#n2)')
        + pontos(17, 34, 0, 0, L, 110, (x, y, r) => ret(x, y, 1, 1, r() > 0.6 ? '#ffffff' : '#c7b8ff'))
        + circ(46, 28, 9, '#f2a65a') + circ(43, 25, 3, '#ffd49a', ' opacity=".7"')
        + '<ellipse cx="46" cy="28" rx="16" ry="3.5" fill="none" stroke="#ffe3b3" stroke-width="1.6" shape-rendering="auto"/>'
        + poli('0,116 10,110 26,113 40,108 56,112 68,109 68,130 0,130', '#4b4560') + ret(0, 122, L, 8, '#363048') + circ(16, 118, 2, '#363048') + circ(50, 116, 1.5, '#363048');
    },
    mar() {
      let algas = '';
      for (const x of [6, 14, 55, 62]) for (let y = 96; y < 114; y += 4) algas += ret(x + ((y / 4) % 2 ? 1 : -1), y, 2, 4, '#2f9a5b');
      return '<defs>' + degrade('g', ['#38b3e0', '#1a73a8', '#0b3b66']) + '</defs>' + ret(0, 0, L, A, 'url(#g)')
        + poli('10,0 22,0 34,110 18,110', '#ffffff', ' opacity=".09"') + poli('40,0 48,0 60,110 48,110', '#ffffff', ' opacity=".07"')
        + pontos(19, 9, 4, 10, 64, 100, (x, y, r) => '<circle cx="' + x + '" cy="' + y + '" r="' + (1 + Math.floor(r() * 2)) + '" fill="none" stroke="#d9f3ff" stroke-width=".8" opacity=".8" shape-rendering="auto"/>')
        + algas + ret(0, 112, L, 18, '#d9c08a') + ret(0, 112, L, 2, '#efdcae')
        + pontos(23, 8, 0, 116, L, 128, (x, y) => ret(x, y, 1, 1, '#b89a62')) + poli('30,114 34,108 38,114', '#ff8a6e');
    },
    flores() {
      const cores = ['#ff7fb0', '#ffe05a', '#ffffff', '#b98cff'];
      return '<defs>' + degrade('g', ['#8fd3ff', '#cdeeff', '#eefaff']) + degrade('c', ['#86cf5c', '#5aa843', '#3f8a35']) + '</defs>'
        + ret(0, 0, L, 74, 'url(#g)') + nuvem(36, 18, 1) + nuvem(6, 36, 1)
        + ret(0, 72, L, 58, 'url(#c)') + ret(0, 72, L, 2, '#a5df73')
        + pontos(29, 34, 0, 76, L, 128, (x, y, r) => { const c = cores[Math.floor(r() * cores.length)]; return ret(x - 1, y, 3, 1, c) + ret(x, y - 1, 1, 3, c) + ret(x, y, 1, 1, '#ffd23a'); });
    },
    vagalumes() {
      return '<defs>' + degrade('g', ['#020a07', '#06180f', '#0d2a1c']) + '<radialGradient id="b"><stop offset="0" stop-color="#d6f24a" stop-opacity=".6"/><stop offset="1" stop-color="#d6f24a" stop-opacity="0"/></radialGradient></defs>'
        + ret(0, 0, L, A, 'url(#g)') + pontos(31, 8, 0, 0, L, 50, (x) => ret(x, (x * 7) % 50, 1, 1, '#9fb4a6'))
        + pontos(37, 14, 4, 30, 64, 108, (x, y, r) => circ(x, y, 4 + r() * 3, 'url(#b)') + circ(x, y, 1, '#eaff8a'))
        + poli('0,110 4,102 7,110 10,98 14,110 19,104 23,110 27,99 31,110 36,103 40,110 45,97 49,110 54,102 58,110 62,100 66,110 68,106 68,130 0,130', '#04140b')
        + ret(0, 118, L, 12, '#020c06');
    },
  };
  const cache = new Map();
  function svg(id) {
    const desenhar = DESENHOS[id];
    if (!desenhar) return '';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + L + ' ' + A + '" preserveAspectRatio="xMidYMax slice" shape-rendering="crispEdges">' + desenhar() + '</svg>';
  }
  function url(id) {
    if (!cache.has(id)) cache.set(id, DESENHOS[id] ? 'url("data:image/svg+xml,' + encodeURIComponent(svg(id)) + '")' : '');
    return cache.get(id);
  }
  // CSS do miniperfil: a área do avatar ganha o fundo escolhido (atributo data-vl-fundo).
  function css(seletor) {
    return Object.keys(DESENHOS).map((id) => seletor + '[data-vl-fundo="' + id + '"] { background: ' + url(id) + ' center bottom / cover no-repeat, #656565 !important; }').join('');
  }
  const api = { ids: Object.keys(DESENHOS), svg, url, css };
  (raiz.VL = raiz.VL || {}).fundosPerfil = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
