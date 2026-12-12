// Vagalume — guarda-roupa ilimitado com pastas e histórico de visuais (pedido do usuário em 2026-12-11:
// "exatamente igual ao guarda-roupa nativo, porém com mais espaços, e pastas para guardar por temas").
// Uma aba "Meus visuais" ao lado da aba Guarda-roupa do editor de visual do jogo. Por dentro usa as mesmas
// peças do guarda-roupa do jogo (".nitro-avatar-editor-wardrobe-figure-preview", botões "btn btn-secondary"),
// então pega o mesmo visual, com a grade de 5 colunas. "Usar" põe o visual no editor (o jogador aperta
// "Salvar mudanças", como no nativo); se o gênero for outro, veste direto.
// Os visuais ficam no chrome.storage.local, por conta: { pastas: [{ id, nome }], looks: [{ id, f, g, p, quando }],
// hist: [{ f, g, quando }] }. O histórico guarda os últimos 60 visuais que a pessoa vestiu.
// Iniciado pelo módulo Visual (VL.guardaRoupaMais.iniciar(ctx, api)).
(function (raiz) {
  'use strict';
  const VL = raiz.VL;
  if (!VL) return;
  const MAX_LOOKS = 500, MAX_PASTAS = 30, MAX_HIST = 60;
  const FIGURA = /^[a-z]{2}-\d{1,6}(-\d{1,6}){0,3}(\.[a-z]{2}-\d{1,6}(-\d{1,6}){0,3}){0,20}$/;
  const CSS = ''
    + '.nitro-avatar-editor [data-vl-gr] > :not(.vl-gr) { display: none !important; }'
    + '.vl-gr { display: flex; flex-direction: column; gap: 6px; height: 100%; min-height: 0; }'
    + '.vl-gr-pastas { display: flex; flex-wrap: wrap; gap: 4px; align-items: center; }'
    + '.vl-gr-pastas .btn { padding: 2px 8px; font-size: 12px; }'
    + '.vl-gr-pastas input { width: 110px; height: 24px; font-size: 12px; padding: 0 6px; border-radius: 4px; border: 1px solid #000; }'
    + '.vl-gr-barra { display: flex; flex-wrap: wrap; gap: 4px; align-items: center; }'
    + '.vl-gr-barra .btn { padding: 2px 8px; font-size: 12px; }'
    + '.vl-gr-barra small { margin-left: auto; opacity: .75; font-size: 11px; }'
    + '.vl-gr-grade { display: grid; gap: .5rem; grid-template-columns: repeat(auto-fill, minmax(80px, 1fr)); grid-auto-rows: 170px; overflow-y: auto; min-height: 0; flex: 1; align-content: start; }'
    + '.vl-gr-grade .nitro-avatar-editor-wardrobe-figure-preview { position: relative; overflow: hidden; display: flex; flex-direction: column; align-items: center; border-radius: .25rem; }'
    + '.vl-gr-grade .avatar-image { position: relative; left: auto; top: 0; flex: none; background-repeat: no-repeat; }'
    + '.vl-gr-grade .button-container { position: absolute; left: 0; right: 0; bottom: 0; z-index: 5; display: flex; gap: 2px; padding: 0 2px 2px; }'
    + '.vl-gr-grade .button-container .btn { flex: 1; padding: 1px 2px; font-size: 11px; }'
    + '.vl-gr-icone { position: absolute; top: 3px; z-index: 6; width: 18px; height: 18px; display: grid; place-items: center; border-radius: 4px; border: 1px solid rgba(0,0,0,.6); background: rgba(255,255,255,.85); color: #111; font: 700 11px/1 system-ui, sans-serif; cursor: pointer; padding: 0; }'
    + '.vl-gr-icone:hover { background: #fff; }'
    + '.vl-gr-icone.apagar { right: 3px; } .vl-gr-icone.pasta { left: 3px; } .vl-gr-icone.confirma { background: #e34a3a; color: #fff; width: auto; padding: 0 4px; }'
    + '.vl-gr-data { position: absolute; left: 0; right: 0; bottom: 26px; z-index: 5; text-align: center; font-size: 10px; color: #fff; text-shadow: 0 1px 0 #000; }'
    + '.vl-gr-menu { position: absolute; z-index: 20; min-width: 130px; max-height: 180px; overflow-y: auto; padding: 3px; border-radius: 6px; border: 1px solid #000; background: #fff; color: #111; box-shadow: 0 4px 12px rgba(0,0,0,.35); font-size: 12px; }'
    + '.vl-gr-menu button { display: block; width: 100%; text-align: left; border: 0; background: none; padding: 4px 6px; border-radius: 4px; cursor: pointer; color: inherit; }'
    + '.vl-gr-menu button:hover { background: #e3e7ee; }'
    + '.vl-gr-vazio { grid-column: 1 / -1; text-align: center; padding: 24px 8px; opacity: .8; font-size: 12px; }';

  function el(tag, atrs, filhos) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(atrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'texto') e.textContent = v;
      else if (k === 'class') e.className = v;
      else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    }
    for (const f of filhos || []) if (f) e.appendChild(f);
    return e;
  }
  const genero = (g) => (String(g || '').toUpperCase() === 'F' ? 'F' : 'M');
  const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  function normalizar(d) {
    const s = d && typeof d === 'object' ? d : {};
    const pastas = (Array.isArray(s.pastas) ? s.pastas : []).filter((p) => p && typeof p.id === 'string' && typeof p.nome === 'string').slice(0, MAX_PASTAS)
      .map((p) => ({ id: p.id.slice(0, 20), nome: p.nome.slice(0, 24) }));
    const ids = new Set(pastas.map((p) => p.id));
    const looks = (Array.isArray(s.looks) ? s.looks : []).filter((l) => l && FIGURA.test(String(l.f || ''))).slice(0, MAX_LOOKS)
      .map((l) => ({ id: String(l.id || novoId()).slice(0, 20), f: l.f, g: genero(l.g), p: ids.has(l.p) ? l.p : '', quando: Number(l.quando) || 0 }));
    const hist = (Array.isArray(s.hist) ? s.hist : []).filter((h) => h && FIGURA.test(String(h.f || ''))).slice(0, MAX_HIST)
      .map((h) => ({ f: h.f, g: genero(h.g), quando: Number(h.quando) || 0 }));
    return { pastas, looks, hist };
  }

  function iniciar(ctx, api) {
    const { camada } = VL;
    if (!camada) return null;
    let conta = '', dados = normalizar(null), carregado = false;
    let aba = 'todos'; // 'todos' | 'hist' | 'sem' | id da pasta
    let ativo = false, criandoPasta = false, renomeando = false;
    let ultimoVisto = '';
    const tirarCss = camada.estiloPagina('guarda-roupa-mais', CSS);
    ctx.aoParar(tirarCss);
    const contaAtual = () => { const id = VL.pessoas && VL.pessoas.meuId && VL.pessoas.meuId(); return /^[1-9]\d{0,14}$/.test(String(id || '')) ? String(id) : ''; };
    const chave = () => 'vl.guardaRoupaMais.' + conta;
    async function carregar() {
      const id = contaAtual();
      if (!id || (id === conta && carregado)) return;
      conta = id; carregado = false;
      try { const r = await chrome.storage.local.get(chave()); if (conta !== id) return; dados = normalizar(r[chave()]); carregado = true; desenhar(); } catch (e) { /* tenta de novo depois */ }
    }
    function gravar() {
      if (!conta || !carregado) return Promise.resolve();
      return chrome.storage.local.set({ [chave()]: dados }).catch(function () { camada.aviso('Não deu para guardar o guarda-roupa.', { tipo: 'erro' }); });
    }

    // Conversa com o editor do jogo (src/principal/avatar.js).
    let pedidos = 0;
    function editor(acao, figura, g) {
      return new Promise(function (resolver) {
        const id = 'gr' + (++pedidos);
        const fim = function (r) { document.removeEventListener('vl:editor:resposta', ouvir); clearTimeout(tempo); resolver(r); };
        const ouvir = function (ev) { let r = null; try { r = JSON.parse(String(ev.detail || '')); } catch (e) { return; } if (r && r.id === id) fim(r); };
        const tempo = setTimeout(function () { fim({ ok: false, motivo: 'sem-resposta' }); }, 700);
        document.addEventListener('vl:editor:resposta', ouvir);
        document.dispatchEvent(new CustomEvent('vl:editor:pedir', { detail: JSON.stringify({ id, acao, figura, genero: g }) }));
      });
    }
    function meuVisual() {
      const eu = VL.pessoas && VL.pessoas.eu && VL.pessoas.eu();
      const v = eu && VL.pessoas.visualDe ? VL.pessoas.visualDe(eu) : null;
      return v && FIGURA.test(String(v.visual || '')) ? { f: v.visual, g: genero(v.genero) } : null;
    }
    async function usar(f, g) {
      const r = await editor('carregar', f, g);
      if (r.ok) { camada.aviso('Visual no editor. Clique em "Salvar mudanças" para vestir.'); return; }
      api.vestir(f, g);
    }
    async function salvarAtual() {
      await carregar();
      if (!carregado) { camada.aviso('Espere o hotel carregar.', { tipo: 'erro' }); return; }
      const r = await editor('ler');
      const v = r.ok && FIGURA.test(r.figura || '') ? { f: r.figura, g: genero(r.genero) } : meuVisual();
      if (!v) { camada.aviso('Não achei o visual para salvar.', { tipo: 'erro' }); return; }
      const pasta = aba !== 'todos' && aba !== 'hist' && aba !== 'sem' ? aba : '';
      if (dados.looks.some((l) => l.f === v.f && l.p === pasta)) { camada.aviso('Esse visual já está salvo aqui.'); return; }
      if (dados.looks.length >= MAX_LOOKS) { camada.aviso('O guarda-roupa está cheio (' + MAX_LOOKS + ' visuais). Apague alguns.', { tipo: 'erro' }); return; }
      dados.looks.unshift({ id: novoId(), f: v.f, g: v.g, p: pasta, quando: Date.now() });
      if (aba === 'hist') aba = 'todos';
      await gravar(); desenhar();
      camada.aviso('Visual salvo' + (pasta ? ' na pasta ' + nomePasta(pasta) : '') + '.');
    }
    async function trazerDoJogo() {
      await carregar();
      const lista = api.visuaisDoJogo ? await api.visuaisDoJogo() : null;
      if (!lista) { camada.aviso('O jogo não mandou os visuais salvos. Tente de novo.', { tipo: 'erro' }); return; }
      const pasta = aba !== 'todos' && aba !== 'hist' && aba !== 'sem' ? aba : '';
      let n = 0;
      for (const v of lista) {
        if (!FIGURA.test(String(v.visual || '')) || dados.looks.some((l) => l.f === v.visual) || dados.looks.length >= MAX_LOOKS) continue;
        dados.looks.push({ id: novoId(), f: v.visual, g: genero(v.genero), p: pasta, quando: Date.now() }); n++;
      }
      await gravar(); desenhar();
      camada.aviso(n ? n + ' visual(is) do guarda-roupa do jogo trazido(s).' : 'Os visuais do jogo já estão aqui.');
    }
    const nomePasta = (id) => { const p = dados.pastas.find((x) => x.id === id); return p ? p.nome : ''; };

    // Histórico: a cada 4 s olha o visual que a pessoa está usando.
    const relogioHist = setInterval(function () {
      carregar();
      const v = meuVisual();
      if (!v || !carregado || v.f === ultimoVisto) return;
      ultimoVisto = v.f;
      if (dados.hist[0] && dados.hist[0].f === v.f) return;
      dados.hist = [{ f: v.f, g: v.g, quando: Date.now() }].concat(dados.hist.filter((h) => h.f !== v.f)).slice(0, MAX_HIST);
      gravar();
      if (aba === 'hist') desenhar();
    }, 4000);
    if (relogioHist && relogioHist.unref) relogioHist.unref(); // nos testes (Node) não segura o processo
    ctx.aoParar(function () { clearInterval(relogioHist); });

    // ---------- tela ----------
    const painel = el('div', { class: 'vl-gr' });
    const pastasEl = el('div', { class: 'vl-gr-pastas', role: 'tablist', 'aria-label': 'Pastas' });
    const barra = el('div', { class: 'vl-gr-barra' });
    const grade = el('div', { class: 'vl-gr-grade' });
    painel.append(pastasEl, barra, grade);
    let menu = null;
    const fecharMenu = () => { if (menu) { menu.remove(); menu = null; } };
    painel.addEventListener('keydown', function (ev) { ev.stopPropagation(); }); // o hotel não pega as teclas
    const foraDoMenu = function (ev) { if (menu && !menu.contains(ev.target)) fecharMenu(); };
    document.addEventListener('click', foraDoMenu, true);
    ctx.aoParar(function () { document.removeEventListener('click', foraDoMenu, true); });

    const imagens = typeof IntersectionObserver === 'function' ? new IntersectionObserver(function (lista) {
      for (const it of lista) {
        if (!it.isIntersecting) continue;
        const d = it.target;
        imagens.unobserve(d);
        d.style.backgroundImage = 'url("https://imaging.habblet.city/avatarimage?figure=' + encodeURIComponent(d.dataset.f) + '&gender=' + d.dataset.g + '&direction=2&head_direction=2&size=m")';
      }
    }, { root: grade, rootMargin: '200px' }) : null;
    ctx.aoParar(function () { if (imagens) imagens.disconnect(); });

    function botao(texto, fn, extra) { return el('div', { class: 'btn btn-secondary ' + (extra || ''), role: 'button', tabindex: '0', texto, onclick: fn, onkeydown(ev) { if (ev.key === 'Enter') fn(ev); } }); }
    function cartao(f, g, opcoes) {
      const fig = el('div', { class: 'avatar-image', 'data-f': f, 'data-g': g });
      if (imagens) imagens.observe(fig); else fig.dataset.f && (fig.style.backgroundImage = 'url("https://imaging.habblet.city/avatarimage?figure=' + encodeURIComponent(f) + '&gender=' + g + '&direction=2&head_direction=2&size=m")');
      const c = el('div', { class: 'nitro-avatar-editor-wardrobe-figure-preview', title: opcoes.titulo || '' }, [fig, el('div', { class: 'avatar-shadow' })]);
      if (opcoes.data) c.appendChild(el('div', { class: 'vl-gr-data', texto: opcoes.data }));
      if (opcoes.apagar) {
        const x = el('button', { type: 'button', class: 'vl-gr-icone apagar', title: 'Apagar', 'aria-label': 'Apagar visual', texto: '×' });
        let armado = null;
        x.addEventListener('click', function (ev) {
          ev.stopPropagation();
          if (!armado) { x.classList.add('confirma'); x.textContent = 'Apagar?'; armado = setTimeout(function () { armado = null; x.classList.remove('confirma'); x.textContent = '×'; }, 2500); return; }
          clearTimeout(armado); opcoes.apagar();
        });
        c.appendChild(x);
      }
      if (opcoes.mover) {
        const m = el('button', { type: 'button', class: 'vl-gr-icone pasta', title: 'Mover para uma pasta', 'aria-label': 'Mover para uma pasta', texto: '📁' });
        m.addEventListener('click', function (ev) { ev.stopPropagation(); abrirMenuPastas(m, opcoes.mover); });
        c.appendChild(m);
      }
      c.appendChild(el('div', { class: 'button-container' }, opcoes.botoes));
      return c;
    }
    function abrirMenuPastas(alvo, mover) {
      fecharMenu();
      menu = el('div', { class: 'vl-gr-menu', role: 'menu' }, [
        el('button', { type: 'button', texto: 'Sem pasta', onclick() { mover(''); fecharMenu(); } }),
        ...dados.pastas.map((p) => el('button', { type: 'button', texto: p.nome, onclick() { mover(p.id); fecharMenu(); } })),
      ]);
      painel.appendChild(menu);
      const a = alvo.getBoundingClientRect(), b = painel.getBoundingClientRect();
      menu.style.left = Math.max(0, a.left - b.left) + 'px';
      menu.style.top = (a.bottom - b.top + 2) + 'px';
    }
    function quando(t) { if (!t) return ''; const d = new Date(t); return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) + ' ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); }

    function desenhar() {
      if (!ativo) return;
      fecharMenu();
      if (aba !== 'todos' && aba !== 'hist' && aba !== 'sem' && !dados.pastas.some((p) => p.id === aba)) aba = 'todos';
      // pastas
      pastasEl.textContent = '';
      const chip = (id, texto) => el('div', { class: 'btn btn-secondary' + (aba === id ? ' active' : ''), role: 'tab', tabindex: '0', 'aria-selected': String(aba === id), texto, onclick() { aba = id; criandoPasta = renomeando = false; desenhar(); } });
      pastasEl.append(chip('todos', 'Todos (' + dados.looks.length + ')'));
      for (const p of dados.pastas) pastasEl.append(chip(p.id, '📁 ' + p.nome + ' (' + dados.looks.filter((l) => l.p === p.id).length + ')'));
      if (dados.looks.some((l) => !l.p) && dados.pastas.length) pastasEl.append(chip('sem', 'Sem pasta'));
      pastasEl.append(chip('hist', '🕘 Histórico'));
      if (criandoPasta || renomeando) {
        const campo = el('input', { type: 'text', maxlength: '24', placeholder: renomeando ? 'Novo nome' : 'Nome da pasta', 'aria-label': 'Nome da pasta' });
        if (renomeando) campo.value = nomePasta(aba);
        const ok = async function () {
          const nome = campo.value.trim().slice(0, 24);
          if (!nome) { criandoPasta = renomeando = false; desenhar(); return; }
          if (renomeando) { const p = dados.pastas.find((x) => x.id === aba); if (p) p.nome = nome; }
          else { if (dados.pastas.length >= MAX_PASTAS) { camada.aviso('Limite de ' + MAX_PASTAS + ' pastas.', { tipo: 'erro' }); return; } const id = novoId(); dados.pastas.push({ id, nome }); aba = id; }
          criandoPasta = renomeando = false; await gravar(); desenhar();
        };
        campo.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') ok(); if (ev.key === 'Escape') { criandoPasta = renomeando = false; desenhar(); } });
        pastasEl.append(campo, botao('OK', ok));
        setTimeout(function () { campo.focus(); }, 0);
      } else pastasEl.append(botao('+ Pasta', function () { criandoPasta = true; desenhar(); }));
      // barra de ações
      barra.textContent = '';
      const daPasta = aba !== 'todos' && aba !== 'hist' && aba !== 'sem';
      if (aba !== 'hist') barra.append(botao('Salvar visual atual', salvarAtual), botao('Trazer do jogo', trazerDoJogo));
      if (daPasta) {
        barra.append(botao('Renomear', function () { renomeando = true; desenhar(); }));
        const apagar = botao('Apagar pasta', async function () {
          const ok = await camada.confirmar('Apagar a pasta "' + nomePasta(aba) + '"? Os visuais dela ficam em "Todos".', { titulo: 'Apagar pasta', sim: 'Apagar' });
          if (!ok) return;
          for (const l of dados.looks) if (l.p === aba) l.p = '';
          dados.pastas = dados.pastas.filter((p) => p.id !== aba); aba = 'todos';
          await gravar(); desenhar();
        });
        barra.append(apagar);
      }
      barra.append(el('small', { texto: aba === 'hist' ? 'Os últimos ' + MAX_HIST + ' visuais que você vestiu' : dados.looks.length + ' de ' + MAX_LOOKS + ' espaços' }));
      // grade
      grade.textContent = '';
      if (!carregado) { grade.append(el('div', { class: 'vl-gr-vazio', texto: conta ? 'Carregando…' : 'Entre num quarto para carregar o seu guarda-roupa.' })); return; }
      if (aba === 'hist') {
        if (!dados.hist.length) { grade.append(el('div', { class: 'vl-gr-vazio', texto: 'Os visuais que você vestir vão aparecer aqui.' })); return; }
        for (const h of dados.hist) {
          grade.append(cartao(h.f, h.g, { data: quando(h.quando), titulo: 'Vestido em ' + quando(h.quando), botoes: [
            botao('Guardar', async function () {
              if (dados.looks.some((l) => l.f === h.f)) { camada.aviso('Esse visual já está guardado.'); return; }
              if (dados.looks.length >= MAX_LOOKS) { camada.aviso('O guarda-roupa está cheio.', { tipo: 'erro' }); return; }
              dados.looks.unshift({ id: novoId(), f: h.f, g: h.g, p: '', quando: Date.now() }); await gravar(); camada.aviso('Visual guardado em "Todos".');
            }),
            botao('Usar', function () { usar(h.f, h.g); }),
          ] }));
        }
        return;
      }
      const lista = dados.looks.filter((l) => aba === 'todos' || (aba === 'sem' ? !l.p : l.p === aba));
      if (!lista.length) { grade.append(el('div', { class: 'vl-gr-vazio', texto: 'Nenhum visual aqui ainda. Monte o visual no editor e clique em "Salvar visual atual".' })); return; }
      for (const l of lista) {
        grade.append(cartao(l.f, l.g, {
          titulo: (l.p ? 'Pasta: ' + nomePasta(l.p) : 'Sem pasta'),
          apagar: async function () { dados.looks = dados.looks.filter((x) => x.id !== l.id); await gravar(); desenhar(); },
          mover: async function (p) { l.p = p; await gravar(); desenhar(); camada.aviso(p ? 'Movido para ' + nomePasta(p) + '.' : 'Tirado da pasta.'); },
          botoes: [botao('Usar', function () { usar(l.f, l.g); })],
        }));
      }
    }

    // ---------- aba no editor do jogo ----------
    let estilosTrocados = [];
    function abaDe(editorEl) { return editorEl.querySelector('.vl-gr-aba'); }
    function coluna(editorEl) {
      const grade = editorEl.querySelector('.content-area > .grid');
      return grade ? grade.querySelector(':scope > .g-col-9') || grade.firstElementChild : null;
    }
    function desligar(editorEl) {
      ativo = false;
      for (const [e, s] of estilosTrocados) e.setAttribute('style', s || '');
      estilosTrocados = [];
      if (editorEl) {
        const a = abaDe(editorEl); if (a) a.classList.remove('active');
        editorEl.querySelectorAll('[data-vl-gr]').forEach((e) => e.removeAttribute('data-vl-gr'));
      }
      painel.remove(); fecharMenu();
    }
    function ligar(editorEl) {
      const col = coluna(editorEl), a = abaDe(editorEl);
      if (!col || !a) return;
      ativo = true;
      col.setAttribute('data-vl-gr', '');
      if (painel.parentNode !== col) col.appendChild(painel);
      a.classList.add('active');
      // As outras abas parecem desmarcadas enquanto esta está aberta (o React do jogo não sabe desta aba).
      const solta = [...a.parentNode.children].find((x) => x !== a && !x.classList.contains('active'));
      const cs = solta ? getComputedStyle(solta) : null;
      for (const x of a.parentNode.children) {
        if (x === a || !x.classList.contains('active') || !cs || estilosTrocados.some((t) => t[0] === x)) continue;
        estilosTrocados.push([x, x.getAttribute('style')]);
        for (const [k, v] of [['background', cs.background], ['color', cs.color], ['box-shadow', cs.boxShadow], ['border-color', cs.borderColor]]) x.style.setProperty(k, v, 'important');
      }
      carregar();
      desenhar();
    }
    function montar() {
      const editorEl = document.querySelector('.nitro-avatar-editor');
      if (!editorEl) { if (ativo) desligar(null); return; }
      const menuAbas = editorEl.querySelector(':scope > .menu') || editorEl.querySelector('.menu');
      if (!menuAbas) return;
      if (!abaDe(editorEl)) {
        const modelo = [...menuAbas.children].find((x) => !x.classList.contains('active')) || menuAbas.firstElementChild;
        const nova = el('div', { class: ((modelo && modelo.className) || 'btn btn-secondary').replace(/\bactive\b/, '').trim() + ' vl-gr-aba', role: 'button', tabindex: '0', title: 'Guarda-roupa sem limite, com pastas e histórico (Vagalume)' }, [el('div', { texto: 'Meus visuais' })]);
        nova.addEventListener('click', function (ev) { ev.stopPropagation(); ligar(editorEl); });
        menuAbas.appendChild(nova);
        // Clicar numa aba do jogo volta para ela.
        menuAbas.addEventListener('click', function (ev) { if (ativo && !ev.target.closest('.vl-gr-aba')) desligar(editorEl); }, true);
      }
      if (ativo) {
        const col = coluna(editorEl);
        if (col && (painel.parentNode !== col || !col.hasAttribute('data-vl-gr'))) ligar(editorEl);
      }
    }
    let pendente = false;
    const observador = new MutationObserver(function () {
      if (pendente) return;
      pendente = true;
      queueMicrotask(function () { pendente = false; montar(); });
    });
    if (document.body) observador.observe(document.body, { childList: true, subtree: true });
    montar();
    ctx.aoParar(function () {
      observador.disconnect();
      desligar(document.querySelector('.nitro-avatar-editor'));
      document.querySelectorAll('.vl-gr-aba').forEach((e) => e.remove());
    });
    return { historico: () => dados.hist.slice(), looks: () => dados.looks.slice() };
  }

  VL.guardaRoupaMais = { iniciar, normalizar };
  if (typeof module !== 'undefined' && module.exports) module.exports = VL.guardaRoupaMais;
})(typeof globalThis !== 'undefined' ? globalThis : this);
