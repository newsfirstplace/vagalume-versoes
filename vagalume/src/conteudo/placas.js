// Vagalume — placas do Vagalume no jogo (pedido do usuário em 2026-12-17). No menu Sinais do próprio
// avatar, "Placas do Vagalume ›" abre as placas coloridas (core/placas.js); a escolhida aparece em cima da
// sua cabeça e na tela de quem usa o Vagalume no quarto (pela sala de presença). Quem não usa o Vagalume
// não vê: o jogo só conhece as placas dele. A "TO MUTADO" sobe sozinha quando o antiflood do jogo segura
// as falas, pelo tempo que ele disser (sempre, sem ajuste). Iniciado pelo módulo Conexão.
(function (raiz) {
  'use strict';
  const VL = raiz.VL;
  if (!VL || !VL.camada || !VL.placasDados) return;
  const D = VL.placasDados;
  const POR_PAGINA = 6;

  const CSS = `
  .vl-placa-sobre { position: fixed; left: 0; top: 0; z-index: 19; pointer-events: none; display: flex; flex-direction: column; align-items: center;
    transform: translate(-50%, calc(-100% + 8px)); animation: vl-placa-sobe .22s cubic-bezier(.2, 1.5, .4, 1); }
  .vl-placa-sobre[hidden] { display: none !important; }
  .vl-placa-tabua { padding: 4px 8px 5px; border: 2px solid var(--b); background: var(--f); color: var(--c); border-radius: 3px; white-space: nowrap;
    font: 700 12px/1 Volter, Goldfish, Ubuntu, system-ui, sans-serif; letter-spacing: .5px;
    box-shadow: inset 0 2px 0 rgba(255, 255, 255, .35), inset 0 -2px 0 rgba(0, 0, 0, .18), 0 2px 0 rgba(0, 0, 0, .5); }
  .vl-placa-cabo { width: 4px; height: 12px; background: #9a6a36; border: 1px solid #3d2410; border-top: 0; }
  @keyframes vl-placa-sobe { from { opacity: 0; margin-top: 12px; } to { opacity: 1; margin-top: 0; } }
  @media (prefers-reduced-motion: reduce) { .vl-placa-sobre { animation: none; } }`;
  // Menu Sinais do jogo (página): o item novo e a lista, no lugar dos itens do jogo enquanto aberta.
  const CSS_MENU = `
  .nitro-context-menu[data-vl-placas-aberto] > :not(.vl-placas-lista) { display: none !important; }
  .nitro-context-menu .vl-placas-lista { display: flex; flex-direction: column; gap: 3px; width: 100%; padding: 2px 0; }
  .nitro-context-menu .vl-placas-grade { display: grid; grid-template-columns: 1fr 1fr; gap: 3px; padding: 0 2px; }
  .nitro-context-menu .vl-placa-botao { min-width: 0; padding: 4px 2px 5px; border: 2px solid var(--b); background: var(--f); color: var(--c); border-radius: 3px; cursor: pointer;
    font: 700 9px/1 Volter, Goldfish, Ubuntu, system-ui, sans-serif; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, .35), 0 1px 0 rgba(0, 0, 0, .5); }
  .nitro-context-menu .vl-placa-botao[data-vl-placa="mutado"] { grid-column: 1 / -1; }
  .nitro-context-menu .vl-placa-botao:hover, .nitro-context-menu .vl-placa-botao:focus-visible { filter: brightness(1.15); outline: 1px solid #fff; }
  .nitro-context-menu .vl-placas-controle { font: inherit; color: inherit; background: transparent; border: 0; cursor: pointer; min-height: 24px; padding: 2px 5px; }
  .nitro-context-menu .vl-placas-controle:disabled { opacity: .35; cursor: default; }
  .nitro-context-menu .vl-placas-paginas { display: flex; align-items: center; justify-content: space-between; font-size: 11px; }`;

  function iniciar(ctx, api) {
    const camada = VL.camada;
    const el = camada.el;
    const estilo = el('style', { texto: CSS });
    camada.area().appendChild(estilo);
    const tirarEstiloMenu = camada.estiloPagina('placas', CSS_MENU);
    const ativos = new Map(); // índice no quarto -> { no, ate, id }
    let quadro = 0, ultimo = 0, pagina = 0;

    // ---------- placa em cima da cabeça ----------
    function cabecasNaTela(ids) {
      let r = null;
      const ouvir = (ev) => { try { const d = JSON.parse(ev.detail); if (d && d.tipo === 'resposta' && d.id === 'vl-placas') r = d; } catch (e) { /* outra resposta */ } };
      document.addEventListener('vl:construcao:pagina', ouvir);
      try { document.dispatchEvent(new CustomEvent('vl:construcao:extensao', { detail: JSON.stringify({ acao: 'cabecas', id: 'vl-placas', ids }) })); } finally { document.removeEventListener('vl:construcao:pagina', ouvir); }
      return r && r.ok ? r.cabecas : null;
    }
    function canvasDoQuarto() {
      for (const sel of (VL.jogo && VL.jogo.SELETORES && VL.jogo.SELETORES.quarto) || ['canvas']) { const c = document.querySelector(sel); if (c && c.offsetWidth > 100) return c; }
      return null;
    }
    function desenhar(t) {
      quadro = 0;
      const agora = Date.now();
      for (const [i, a] of ativos) if (a.ate <= agora) { a.no.remove(); ativos.delete(i); }
      if (!ativos.size) return;
      quadro = requestAnimationFrame(desenhar);
      if (t - ultimo < 33) return; // uns 30 quadros por segundo bastam para seguir o avatar e a câmera
      ultimo = t;
      const pos = cabecasNaTela([...ativos.keys()]), c = canvasDoQuarto();
      const r = c && c.getBoundingClientRect(), escala = r && r.width ? c.offsetWidth / r.width : 1;
      for (const [i, a] of ativos) {
        const p = pos && pos[i];
        if (!p || !r) { a.no.hidden = true; continue; }
        a.no.hidden = false;
        a.no.style.left = Math.round(r.left + p[0] / escala) + 'px';
        a.no.style.top = Math.round(r.top + p[1] / escala) + 'px';
      }
    }
    function mostrar(indice, placa, segundos) {
      if (indice == null) return;
      const antes = ativos.get(indice);
      if (antes) antes.no.remove();
      const no = el('div', { class: 'vl-placa-sobre', hidden: true, role: 'img', 'aria-label': 'Placa: ' + placa.texto }, [
        el('div', { class: 'vl-placa-tabua', texto: placa.texto }), el('div', { class: 'vl-placa-cabo' }),
      ]);
      no.style.setProperty('--f', placa.fundo); no.style.setProperty('--b', placa.borda); no.style.setProperty('--c', placa.cor);
      camada.area().appendChild(no);
      ativos.set(indice, { no, ate: Date.now() + segundos * 1000, id: placa.id });
      if (!quadro) quadro = requestAnimationFrame(desenhar);
    }
    function limpar() { for (const a of ativos.values()) a.no.remove(); ativos.clear(); }

    // ---------- levantar uma placa (a minha) e contar aos outros Vagalumes do quarto ----------
    let ultimoAviso = 0, avisoPendente = null;
    function contar(dado) {
      // A sala aceita uma ação por pessoa a cada 1,5 s: a mais nova espera a vez.
      clearTimeout(avisoPendente);
      const espera = Math.max(0, 1600 - (Date.now() - ultimoAviso));
      avisoPendente = setTimeout(function () { ultimoAviso = Date.now(); if (VL.comunidade && VL.comunidade.acao) VL.comunidade.acao(dado); }, espera);
    }
    function levantar(id, segundos) {
      const placa = D.placaDe(id);
      const s = Math.min(D.MAX_SEGUNDOS, Math.max(1, Math.round(segundos || D.SEGUNDOS_PADRAO)));
      const meu = VL.pessoas && VL.pessoas.meuIndice ? VL.pessoas.meuIndice() : null;
      if (!placa) return false;
      if (meu == null) { VL.camada.aviso('Entre num quarto para levantar uma placa.'); return false; }
      mostrar(meu, placa, s);
      contar({ t: 'placa', p: placa.id, s });
      return true;
    }
    // Antiflood: a "TO MUTADO" sobe sozinha e fica pelo tempo do bloqueio (o jogo manda de novo se a pessoa
    // insistir; aí só estica o tempo, sem repetir o aviso aos outros toda hora).
    function mutado(segundos) {
      const meu = VL.pessoas && VL.pessoas.meuIndice ? VL.pessoas.meuIndice() : null;
      const atual = meu != null ? ativos.get(meu) : null;
      const s = Math.min(D.MAX_SEGUNDOS, Math.max(5, Math.round(segundos) || 5));
      if (atual && atual.id === 'mutado' && atual.ate - Date.now() > 4000) { atual.ate = Math.max(atual.ate, Date.now() + s * 1000); return; }
      levantar('mutado', s);
    }

    // ---------- placas dos outros Vagalumes ----------
    let comunidadeOuvida = null, pararOuvir = null;
    function ouvirComunidade() {
      if (!VL.comunidade || VL.comunidade === comunidadeOuvida || !VL.comunidade.aoAcao) return;
      if (pararOuvir) pararOuvir();
      comunidadeOuvida = VL.comunidade;
      pararOuvir = VL.comunidade.aoAcao(function (m) {
        if (!m || m.tipo !== 'presenca:acao') return;
        const pedido = D.lerPedido(m.dado);
        if (!pedido || !VL.pessoas || !VL.pessoas.indiceDe) return;
        const indice = VL.pessoas.indiceDe(m.nome);
        if (indice != null && indice !== VL.pessoas.meuIndice()) mostrar(indice, pedido.placa, pedido.segundos);
      });
    }
    ouvirComunidade();
    const relogioComunidade = setInterval(ouvirComunidade, 2000); // a Comunidade pode começar depois ou reiniciar
    if (api && api.conexao && api.codigos) ctx.aoParar(api.conexao.ouvir('entrada', api.codigos.ENTRADA.QUARTO_PRONTO, limpar));

    // ---------- menu Sinais do jogo ----------
    function itemDeMenu(texto, acao, rotulo) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'd-flex w-100 align-items-center justify-content-center menu-item list-item vl-placas-controle';
      b.textContent = texto;
      b.dataset.vlPlacas = acao;
      if (rotulo) b.setAttribute('aria-label', rotulo);
      return b;
    }
    function montarLista(menu) {
      const lista = document.createElement('div');
      lista.className = 'vl-placas-lista';
      lista.setAttribute('role', 'group');
      lista.setAttribute('aria-label', 'Placas do Vagalume');
      const total = Math.ceil(D.PLACAS.length / POR_PAGINA);
      pagina = Math.min(pagina, total - 1);
      const grade = document.createElement('div');
      grade.className = 'vl-placas-grade';
      for (const p of D.PLACAS.slice(pagina * POR_PAGINA, (pagina + 1) * POR_PAGINA)) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'vl-placa-botao';
        b.textContent = p.texto;
        b.title = 'Levantar a placa ' + p.texto + ' (quem usa o Vagalume vê)';
        b.dataset.vlPlaca = p.id;
        b.style.setProperty('--f', p.fundo); b.style.setProperty('--b', p.borda); b.style.setProperty('--c', p.cor);
        grade.append(b);
      }
      const paginas = document.createElement('div');
      paginas.className = 'vl-placas-paginas';
      const ant = itemDeMenu('‹', 'anterior', 'Placas anteriores'); ant.disabled = pagina === 0;
      const pos = itemDeMenu('›', 'proxima', 'Mais placas'); pos.disabled = pagina >= total - 1;
      const n = document.createElement('span'); n.textContent = (pagina + 1) + '/' + total;
      ant.style.width = pos.style.width = '28px';
      paginas.append(ant, n, pos);
      lista.append(grade, paginas, itemDeMenu('‹ Voltar', 'fechar', 'Voltar às placas do jogo'));
      menu.setAttribute('data-vl-placas-aberto', '');
      menu.append(lista);
    }
    function fecharLista(menu) {
      menu.removeAttribute('data-vl-placas-aberto');
      menu.querySelectorAll(':scope > .vl-placas-lista').forEach((e) => e.remove());
    }
    // Página Sinais do próprio avatar: tem o coração e a caveira do jogo (classes lidas no cliente).
    function cuidarDoMenu() {
      for (const menu of document.querySelectorAll('.nitro-context-menu')) {
        const ehSinais = !!menu.querySelector(':scope .icon-sign-heart');
        const aberta = menu.hasAttribute('data-vl-placas-aberto');
        if (!ehSinais) { if (aberta) fecharLista(menu); menu.querySelectorAll('.vl-placas-abrir').forEach((e) => e.remove()); continue; }
        if (aberta) { if (!menu.querySelector(':scope > .vl-placas-lista')) montarLista(menu); continue; }
        if (menu.querySelector(':scope > .vl-placas-abrir')) continue;
        const abrir = itemDeMenu('Placas do Vagalume ›', 'abrir', 'Abrir as placas do Vagalume');
        abrir.classList.add('vl-placas-abrir');
        const voltar = [...menu.children].find((e) => e.querySelector && e.querySelector('.left.fa-icon'));
        menu.insertBefore(abrir, voltar || null);
      }
    }
    let pendente = false;
    const observador = new MutationObserver(function () {
      if (pendente) return;
      pendente = true;
      requestAnimationFrame(function () { pendente = false; cuidarDoMenu(); });
    });
    if (document.body) observador.observe(document.body, { childList: true, subtree: true });
    // O clique vai no apertar (o jogo redesenha o menu entre apertar e soltar), e não chega ao jogo.
    function aoApertar(ev) {
      const alvo = ev.target && ev.target.closest && ev.target.closest('.vl-placa-botao, .vl-placas-controle');
      if (!alvo || ev.button !== 0) return;
      const menu = alvo.closest('.nitro-context-menu');
      ev.preventDefault();
      ev.stopPropagation();
      if (!menu) return;
      if (alvo.dataset.vlPlaca) { levantar(alvo.dataset.vlPlaca); fecharLista(menu); return; }
      const acao = alvo.dataset.vlPlacas;
      if (acao === 'abrir') { pagina = 0; menu.querySelectorAll(':scope > .vl-placas-abrir').forEach((e) => e.remove()); montarLista(menu); }
      else if (acao === 'fechar') fecharLista(menu);
      else if (acao === 'anterior' || acao === 'proxima') { pagina += acao === 'proxima' ? 1 : -1; fecharLista(menu); montarLista(menu); }
    }
    function engolir(ev) { if (ev.target && ev.target.closest && ev.target.closest('.vl-placa-botao, .vl-placas-controle')) { ev.stopPropagation(); } }
    function aoTeclar(ev) {
      if (ev.key !== 'Enter' && ev.key !== ' ') return;
      const alvo = ev.target && ev.target.closest && ev.target.closest('.vl-placa-botao, .vl-placas-controle');
      if (!alvo) return;
      aoApertar({ target: alvo, button: 0, preventDefault() { ev.preventDefault(); }, stopPropagation() { ev.stopPropagation(); } });
    }
    document.addEventListener('pointerdown', aoApertar, true);
    for (const tipo of ['mousedown', 'mouseup', 'pointerup', 'click']) document.addEventListener(tipo, engolir, true);
    document.addEventListener('keydown', aoTeclar, true);
    cuidarDoMenu();

    ctx.aoParar(function () {
      cancelAnimationFrame(quadro);
      clearInterval(relogioComunidade);
      clearTimeout(avisoPendente);
      if (pararOuvir) pararOuvir();
      observador.disconnect();
      document.removeEventListener('pointerdown', aoApertar, true);
      for (const tipo of ['mousedown', 'mouseup', 'pointerup', 'click']) document.removeEventListener(tipo, engolir, true);
      document.removeEventListener('keydown', aoTeclar, true);
      document.querySelectorAll('.vl-placas-lista, .vl-placas-abrir').forEach((e) => e.remove());
      document.querySelectorAll('[data-vl-placas-aberto]').forEach((e) => e.removeAttribute('data-vl-placas-aberto'));
      tirarEstiloMenu();
      estilo.remove();
      limpar();
      if (VL.placas && VL.placas.levantar === levantar) { delete VL.placas.levantar; delete VL.placas.mutado; }
    });
    VL.placas.levantar = levantar;
    VL.placas.mutado = mutado;
  }

  VL.placas = { iniciar };
})(typeof globalThis !== 'undefined' ? globalThis : this);
