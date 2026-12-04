// Vagalume — câmera do jogo com tema de Natal (fixo, sem ajuste: pedido do usuário em 2026-12-04).
// Só desenha por cima da janela da câmera; a foto é tirada do quarto pelo jogo e não muda.
// Medidas lidas no CSS do cliente: .camera-canvas 340 × 462, visor (.camera-area) em (10, 37) com 320 × 320,
// botão de 94 px a 362 px do topo.
(function (raiz) {
  'use strict';
  if (raiz.__vlCameraNatal || !raiz.document) return;
  raiz.__vlCameraNatal = true;

  const svg = (corpo, w, h) => 'url("data:image/svg+xml,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '" shape-rendering="crispEdges">' + corpo + '</svg>') + '")';

  const lampadas = (x0, x1, y, curva) => {
    const cores = ['#ff3b3b', '#ffd23a', '#3bd16f', '#3aa8ff', '#ff7ae0'];
    let fio = '<path d="M' + x0 + ' ' + y + ' Q' + ((x0 + x1) / 2) + ' ' + (y + curva) + ' ' + x1 + ' ' + y + '" stroke="#5fae4a" stroke-width="1.6" fill="none" shape-rendering="auto"/>';
    const n = 6;
    for (let i = 1; i < n; i++) {
      const t = i / n, x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * ((x0 + x1) / 2) + t * t * x1;
      const yy = (1 - t) * (1 - t) * y + 2 * (1 - t) * t * (y + curva) + t * t * y;
      const c = cores[i % cores.length];
      fio += '<rect x="' + (x - 1.5) + '" y="' + (yy + 1) + '" width="3" height="2" fill="#2b2b2b"/>'
        + '<rect x="' + (x - 2.5) + '" y="' + (yy + 3) + '" width="5" height="6" rx="2" fill="' + c + '"/>'
        + '<rect x="' + (x - 1.5) + '" y="' + (yy + 4) + '" width="1.5" height="2" fill="#fff" opacity=".7"/>';
    }
    return fio;
  };
  const presente = (x, y, w, h, cor, fita) =>
    '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + cor + '" stroke="#1a1a1a" stroke-width="1.5"/>'
    + '<rect x="' + (x + w / 2 - 2) + '" y="' + y + '" width="4" height="' + h + '" fill="' + fita + '"/>'
    + '<rect x="' + x + '" y="' + (y + h / 2 - 2) + '" width="' + w + '" height="4" fill="' + fita + '"/>'
    + '<path d="M' + (x + w / 2) + ' ' + y + ' l-7 -6 l1 6 z M' + (x + w / 2) + ' ' + y + ' l7 -6 l-1 6 z" fill="' + fita + '" stroke="#1a1a1a" stroke-width="1"/>';
  const floco = (x, y, r) => '<g stroke="#fff" stroke-width="1.4" opacity=".9" shape-rendering="auto"><path d="M' + (x - r) + ' ' + y + 'h' + 2 * r + 'M' + x + ' ' + (y - r) + 'v' + 2 * r
    + 'M' + (x - r * .7) + ' ' + (y - r * .7) + 'l' + 1.4 * r + ' ' + 1.4 * r + 'M' + (x - r * .7) + ' ' + (y + r * .7) + 'l' + 1.4 * r + ' ' + -1.4 * r + '"/></g>';

  const DESENHO = svg(
    '<defs><pattern id="b" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="12" height="12" fill="#fff"/><rect width="6" height="12" fill="#d61f2c"/></pattern></defs>'
    // Moldura de bengala doce em volta do visor (fora da imagem).
    + '<rect x="7" y="34" width="326" height="326" fill="none" stroke="url(#b)" stroke-width="6"/>'
    + '<rect x="4" y="31" width="332" height="332" fill="none" stroke="#5a0a12" stroke-width="1"/>'
    // Neve no alto da câmera, com pingos.
    + '<path shape-rendering="auto" d="M8 0H332Q340 0 340 8V12Q326 18 314 12Q300 20 286 12Q270 22 252 12Q236 18 220 12Q204 24 186 12Q170 18 154 12Q138 20 120 12Q104 18 90 12Q74 22 56 12Q40 18 26 12Q12 20 0 12V8Q0 0 8 0Z" fill="#fff"/>'
    + '<path shape-rendering="auto" d="M0 12Q12 20 26 12Q40 18 56 12Q74 22 90 12Q104 18 120 12Q138 20 154 12Q170 18 186 12Q204 24 220 12Q236 18 252 12Q270 22 286 12Q300 20 314 12Q326 18 340 12" fill="none" stroke="#bfe3ff" stroke-width="2"/>'
    + '<rect x="196" y="18" width="5" height="7" rx="2.5" fill="#fff"/><rect x="64" y="17" width="4" height="6" rx="2" fill="#fff"/>'
    // Azevinho no meio do topo.
    + '<g shape-rendering="auto"><path d="M150 14q-10 -8 -20 -2q6 2 4 7q6 -2 8 3q4 -5 8 -8z" fill="#1f8a3b" stroke="#0e4a1f" stroke-width="1"/>'
    + '<path d="M190 14q10 -8 20 -2q-6 2 -4 7q-6 -2 -8 3q-4 -5 -8 -8z" fill="#1f8a3b" stroke="#0e4a1f" stroke-width="1"/>'
    + '<circle cx="165" cy="16" r="5" fill="#e01b2b" stroke="#7a0a12"/><circle cx="175" cy="16" r="5" fill="#e01b2b" stroke="#7a0a12"/><circle cx="170" cy="9" r="5" fill="#e01b2b" stroke="#7a0a12"/>'
    + '<circle cx="163" cy="14" r="1.5" fill="#fff" opacity=".8"/><circle cx="168" cy="7" r="1.5" fill="#fff" opacity=".8"/></g>'
    // Gorro de Papai Noel no canto de cima à esquerda.
    + '<g shape-rendering="auto" transform="rotate(-18 24 20)"><path d="M6 24Q14 -2 34 4Q46 8 44 22Z" fill="#d61f2c" stroke="#5a0a12" stroke-width="1.5"/>'
    + '<path d="M34 4Q48 -2 50 14" fill="none" stroke="#d61f2c" stroke-width="6" stroke-linecap="round"/><circle cx="51" cy="16" r="5" fill="#fff" stroke="#c9d6e0"/>'
    + '<rect x="2" y="21" width="46" height="8" rx="4" fill="#fff" stroke="#c9d6e0"/></g>'
    // Pisca-pisca dos dois lados do botão.
    + lampadas(14, 116, 366, 14) + lampadas(224, 326, 366, 14)
    // Presentes embaixo à esquerda e árvore embaixo à direita.
    + presente(18, 420, 26, 22, '#2f9e44', '#ffd23a') + presente(46, 428, 20, 14, '#d61f2c', '#fff') + presente(68, 424, 18, 18, '#3a7bd5', '#ff7ae0')
    + '<g><path d="M300 396l-16 22h8l-12 16h9l-13 16h48l-13 -16h9l-12 -16h8z" fill="#1f8a3b" stroke="#0e4a1f" stroke-width="1.5"/>'
    + '<rect x="296" y="450" width="8" height="7" fill="#7a4a22" stroke="#3a2210"/>'
    + '<path d="M300 388l2.4 4.8 5.3 .8 -3.8 3.7 .9 5.3 -4.8 -2.5 -4.8 2.5 .9 -5.3 -3.8 -3.7 5.3 -.8z" fill="#ffd23a" stroke="#a67c00" stroke-width=".8"/>'
    + '<circle cx="293" cy="420" r="2" fill="#ff3b3b"/><circle cx="306" cy="428" r="2" fill="#3aa8ff"/><circle cx="296" cy="438" r="2" fill="#ffd23a"/><circle cx="310" cy="444" r="2" fill="#ff7ae0"/><circle cx="288" cy="446" r="2" fill="#fff"/></g>'
    // Flocos espalhados no corpo.
    + floco(106, 438, 4) + floco(240, 446, 3.5) + floco(258, 408, 3) + floco(96, 404, 3) + floco(326, 384, 3) + floco(12, 392, 3),
    340, 462);

  // Neve caindo por cima do visor (só na tela; não entra na foto).
  const NEVE_A = svg('<g fill="#fff" shape-rendering="auto"><circle cx="12" cy="20" r="1.6"/><circle cx="58" cy="64" r="1.2"/><circle cx="96" cy="14" r="1.8"/><circle cx="130" cy="88" r="1.3"/><circle cx="34" cy="112" r="1.5"/><circle cx="84" cy="140" r="1.1"/><circle cx="148" cy="44" r="1.4"/></g>', 160, 160);
  const NEVE_B = svg('<g fill="#fff" opacity=".7" shape-rendering="auto"><circle cx="30" cy="40" r="1"/><circle cx="90" cy="10" r="1"/><circle cx="64" cy="100" r="1.2"/><circle cx="110" cy="70" r="1"/><circle cx="8" cy="96" r="1"/></g>', 120, 120);

  const C = '.nitro-camera-capture';
  const CSS = ''
    // Corpo da câmera em vermelho-natal (mantém luz e sombra do desenho; o visor fica de fora).
    + C + ' .camera-canvas::before{content:"";position:absolute;inset:0;z-index:0;pointer-events:none;background:linear-gradient(160deg,#e0283a,#8e0f1f);mix-blend-mode:color;'
    + 'clip-path:path(evenodd,"M8 0H332Q340 0 340 8V454Q340 462 332 462H8Q0 462 0 454V8Q0 0 8 0Z M10 37V357H330V37Z")}'
    + C + ' .camera-canvas .camera-button{position:relative;z-index:1}'
    + C + ' .camera-canvas::after{content:"";position:absolute;inset:0;z-index:3;pointer-events:none;background:' + DESENHO + ' no-repeat 0 0/340px 462px}'
    + C + ' .camera-area{overflow:hidden}'
    + C + ' .camera-area::after{content:"";position:absolute;inset:0;z-index:5;pointer-events:none;background:' + NEVE_A + ' 0 0/160px 160px,' + NEVE_B + ' 40px 20px/120px 120px;animation:vl-neve-cam 9s linear infinite}'
    + '@keyframes vl-neve-cam{to{background-position:30px 160px,10px 140px}}'
    + '@media (prefers-reduced-motion:reduce){' + C + ' .camera-area::after{animation:none}}'
    // Fechar no verde do Natal e rolo de fotos em creme com borda vermelha.
    + C + ' .header-close{border-color:#0e4a1f!important;background:repeating-linear-gradient(#2fb04f,#2fb04f 50%,#1f8a3b 0,#1f8a3b)!important}'
    + C + ' .camera-roll{background:#f6efe2!important;border-color:#8e0f1f!important;box-shadow:inset 0 3px 0 #d61f2c,inset 1px 0 #fff,inset -1px -1px #fff!important}';

  function instalar() {
    if (document.getElementById('vl-camera-natal')) return;
    const estilo = document.createElement('style');
    estilo.id = 'vl-camera-natal';
    estilo.textContent = CSS;
    (document.head || document.documentElement).appendChild(estilo);
  }
  if (document.head) instalar(); else document.addEventListener('DOMContentLoaded', instalar, { once: true });
})(typeof globalThis !== 'undefined' ? globalThis : this);
