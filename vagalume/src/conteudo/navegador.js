// Vagalume — janela do navegador do visor na página do hotel (pedido do usuário em 2026-12-17: "igual ao
// Shift+Tab da Steam"). A janela flutua por cima do jogo, sem tampar o hotel, pode ser arrastada pela
// faixa das guias e lembra onde foi deixada. Minimizada, some da tela sem deixar nada no lugar e os sites
// ficam sem som (Shift+Tab traz de volta). O conteúdo (guias, endereço, sites) é a página src/visor/visor.html.
(function (raiz) {
  'use strict';
  const VL = (raiz.VL = raiz.VL || {});
  if (VL.navegador) return;

  const CHAVE_POSICAO = 'vl.navegador.posicao';
  const ORIGEM = new URL(chrome.runtime.getURL('')).origin;
  let janela = null, quadro = null, token = '', pronto = false, fila = [];
  let minimizado = false, atalho = true, inicioArrasto = null;

  function falar(dado) {
    if (!quadro) return;
    const msg = Object.assign({ t: token }, dado);
    if (!pronto) { fila.push(msg); return; }
    try { quadro.contentWindow.postMessage(msg, ORIGEM); } catch (erro) { /* janela fechada */ }
  }
  function tamanho() { return { w: Math.max(320, Math.min(980, innerWidth - 24)), h: Math.max(260, Math.min(640, innerHeight - 24)) }; }
  function lerPosicao() {
    try { const p = JSON.parse(localStorage.getItem(CHAVE_POSICAO) || 'null'); return p && Number.isFinite(p.x) && Number.isFinite(p.y) ? p : null; } catch (erro) { return null; }
  }
  // A janela pode sair em parte da tela, mas sempre sobra um pedaço da faixa das guias para puxar de volta.
  function colocar(x, y) {
    const w = janela.offsetWidth || tamanho().w;
    const px = Math.round(Math.min(Math.max(x, 80 - w), innerWidth - 80));
    const py = Math.round(Math.min(Math.max(y, 0), innerHeight - 38));
    janela.style.left = px + 'px';
    janela.style.top = py + 'px';
    return { x: px, y: py };
  }
  function posicaoAtual() { return { x: parseFloat(janela.style.left) || 0, y: parseFloat(janela.style.top) || 0 }; }

  function criar(url) {
    const camada = VL.camada;
    const el = camada.el;
    token = Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, '0')).join('');
    pronto = false;
    fila = [];
    quadro = el('iframe', {
      class: 'vl-nav-quadro', title: 'Navegador do Vagalume',
      allow: 'autoplay; fullscreen; encrypted-media; picture-in-picture; clipboard-write',
      src: chrome.runtime.getURL('src/visor/visor.html') + '?t=' + token + '&a=' + (atalho ? '1' : '0') + (url ? '&u=' + encodeURIComponent(url) : ''),
    });
    janela = el('div', { class: 'vl-nav' }, [quadro]);
    janela.popover = 'manual'; // camada de cima da página: fica por cima das janelas do jogo
    const t = tamanho();
    janela.style.width = t.w + 'px';
    janela.style.height = t.h + 'px';
    camada.area().appendChild(janela);
    janela.showPopover();
    const p = lerPosicao();
    colocar(p ? p.x : (innerWidth - t.w) / 2, p ? p.y : (innerHeight - t.h) / 2);
    window.addEventListener('message', aoMensagem);
    window.addEventListener('resize', aoRedimensionar);
    minimizado = false;
    setTimeout(function () { if (quadro) quadro.focus(); }, 0);
  }

  function aoMensagem(ev) {
    if (!quadro || ev.source !== quadro.contentWindow) return;
    const d = ev.data;
    if (!d || typeof d.vagalume !== 'string') return;
    if (d.vagalume === 'visor:pronto') {
      pronto = true;
      const esperando = fila; fila = [];
      for (const m of esperando) { try { quadro.contentWindow.postMessage(m, ORIGEM); } catch (erro) { /* janela fechada */ } }
      falar({ vagalume: 'nav:estado', atalho, minimizado });
    } else if (d.vagalume === 'visor:fechar') fechar();
    else if (d.vagalume === 'visor:minimizar') minimizar();
    else if (d.vagalume === 'visor:atalho') { if (atalho) alternar(); }
    else if (d.vagalume === 'visor:mover') {
      if (d.fase === 'inicio') { inicioArrasto = posicaoAtual(); return; }
      if (!inicioArrasto || !Number.isFinite(d.dx) || !Number.isFinite(d.dy)) return;
      const p = colocar(inicioArrasto.x + d.dx, inicioArrasto.y + d.dy);
      if (d.fase === 'fim') {
        inicioArrasto = null;
        try { localStorage.setItem(CHAVE_POSICAO, JSON.stringify(p)); } catch (erro) { /* sem espaço */ }
      }
    }
  }
  function aoRedimensionar() {
    if (!janela) return;
    const t = tamanho();
    janela.style.width = t.w + 'px';
    janela.style.height = t.h + 'px';
    const p = posicaoAtual();
    colocar(p.x, p.y);
  }

  // Minimizada: some da tela, sem nada no lugar (pedido do usuário em 2026-12-17), e os sites ficam sem
  // som; as guias continuam abertas. Sem o atalho não haveria como trazer de volta: aí fecha.
  function minimizar() {
    if (!janela || minimizado) return;
    if (!atalho) { fechar(); return; }
    minimizado = true;
    falar({ vagalume: 'nav:estado', minimizado: true, atalho });
    try { quadro.blur(); } catch (erro) { /* nada */ }
    janela.hidePopover();
    window.focus();
  }
  function restaurar() {
    if (!janela || !minimizado) return;
    minimizado = false;
    janela.showPopover();
    aoRedimensionar();
    falar({ vagalume: 'nav:estado', minimizado: false, atalho });
    quadro.focus();
  }
  function fechar() {
    if (!janela) return;
    window.removeEventListener('message', aoMensagem);
    window.removeEventListener('resize', aoRedimensionar);
    try { quadro.src = 'about:blank'; } catch (erro) { /* nada */ }
    janela.remove();
    janela = quadro = null;
    pronto = false;
    fila = [];
    minimizado = false;
    inicioArrasto = null;
  }

  // Shift+Tab: abre (com a página de nova guia), minimiza e volta.
  function alternar() {
    if (!janela) criar('');
    else if (minimizado) restaurar();
    else minimizar();
  }
  // Link clicado no hotel (missão, perfil): guia nova, com a janela à vista.
  function abrir(url) {
    if (!janela) { criar(url); return; }
    falar({ vagalume: 'nav:aba', url });
    if (minimizado) restaurar(); else quadro.focus();
  }
  function definirAtalho(ligado) {
    atalho = !!ligado;
    if (janela) falar({ vagalume: 'nav:estado', atalho, minimizado });
    // Atalho desligado com a janela minimizada: ela ficaria escondida para sempre, então fecha. A espera
    // deixa passar o módulo que reinicia ao trocar de tema (desliga e liga o atalho logo em seguida).
    if (!atalho && minimizado) setTimeout(function () { if (!atalho && minimizado) fechar(); }, 1500);
  }

  VL.navegador = { abrir, alternar, minimizar, restaurar, fechar, definirAtalho, aberto: () => !!janela, minimizado: () => minimizado };
})(typeof globalThis !== 'undefined' ? globalThis : this);
