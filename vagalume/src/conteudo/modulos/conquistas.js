// Vagalume — módulo "conquistas": nível, conquistas, moldura do miniperfil e perfil personalizado
// (pedido do usuário em 2026-12-12). As regras ficam em core/progresso.js; aqui se contam os
// eventos (dia de uso, falas, quartos novos, partidas, visuais guardados, status), se mostram os
// avisos, a aba "Conquistas" do painel, o selo de nível no miniperfil e o cartão no perfil.
// O progresso fica neste navegador, por conta (chrome.storage.local, vl.progresso.<id>); o que os
// outros Vagalumes do quarto veem vai junto do perfil pela Comunidade (VL.comunidade.publicoDe).
(function (raiz) {
  'use strict';
  const VL = raiz.VL;
  if (!VL || !VL.nucleo || !VL.camada || !VL.progresso) return;
  const P = VL.progresso;
  const { camada } = VL;
  const el = camada.el;

  const COR = Object.fromEntries(P.CORES.map((x) => [x.id, x.cor]));
  const RM = '@media (prefers-reduced-motion: reduce) { .vl-np-nivel, .nitro-infostand[data-vl-moldura] { animation: none !important; } }';
  // Moldura no quadro do miniperfil (página do hotel).
  const SOMBRAS = {
    vagalume: '0 0 0 2px #d6f24a, 0 0 12px rgba(214,242,74,.55)',
    bronze: '0 0 0 2px #d08b4a, 0 0 0 4px #5c3414, 0 0 8px rgba(208,139,74,.4)',
    prata: '0 0 0 2px #e4ebf4, 0 0 0 4px #6b7686, 0 0 10px rgba(228,235,244,.45)',
    tagarela: '0 0 0 2px #4aa8ff, 0 0 0 4px #e8f4ff, 0 0 12px rgba(74,168,255,.55)',
    estilo: '0 0 0 2px #ff6fb5, 0 0 0 4px #ffd1e8, 0 0 12px rgba(255,111,181,.5)',
    noite: '0 0 0 2px #8fa0ff, 0 0 0 4px #1b2350, 0 0 14px rgba(143,160,255,.55)',
    ouro: '0 0 0 2px #ffcf4a, 0 0 0 4px #8a5a00, 0 0 14px rgba(255,207,74,.6)',
    campeao: '0 0 0 2px #ffcf4a, 0 0 0 4px #c8102e, 0 0 14px rgba(255,90,90,.55)',
  };
  const ANIMADAS = {
    diamante: ['0 0 0 2px #bff6ff, 0 0 0 4px #3a8fb7, 0 0 10px rgba(127,231,255,.5)', '0 0 0 2px #ffffff, 0 0 0 4px #7fe7ff, 0 0 18px rgba(191,246,255,.9)'],
    fogo: ['0 0 0 2px #ffcf4a, 0 0 0 4px #ff5a1f, 0 0 12px rgba(255,90,31,.6)', '0 0 0 2px #ff9a3c, 0 0 0 4px #c8102e, 0 0 20px rgba(255,154,60,.85)'],
    aurora: ['0 0 0 2px #9be15d, 0 0 0 4px #3fe0c8, 0 0 16px rgba(63,224,200,.6)', '0 0 0 2px #a77bff, 0 0 0 4px #ff6fb5, 0 0 16px rgba(255,111,181,.6)'],
  };
  // depois: seletor do elemento que recebe a sombra a partir do que tem o atributo (ex.: '::after', ' .portrait').
  // No miniperfil o jogo apaga a sombra com !important, então a moldura vai num ::after por cima do quadro.
  function cssMoldura(seletor, depois) {
    const base = depois === '::after' ? seletor + '[data-vl-moldura]::after { content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; z-index: 1; }' : '';
    let css = base;
    for (const [id, s] of Object.entries(SOMBRAS)) css += seletor + '[data-vl-moldura="' + id + '"]' + depois + ' { box-shadow: ' + s + '; }';
    for (const [id, [a, b]] of Object.entries(ANIMADAS)) {
      css += '@keyframes vl-md-' + id + ' { 0%, 100% { box-shadow: ' + a + '; } 50% { box-shadow: ' + b + '; } }';
      css += seletor + '[data-vl-moldura="' + id + '"]' + depois + ' { animation: vl-md-' + id + ' 2.4s ease-in-out infinite; box-shadow: ' + a + '; }';
    }
    return css;
  }
  const NIVEL_CSS = '.vl-np-nivel { flex: none; display: inline-flex; align-items: center; gap: 3px; padding: 0 7px; border-radius: 999px; font: 800 10px/17px system-ui, sans-serif; color: #14181f; background: #c8d0dc; box-shadow: inset 0 -2px 0 rgba(0,0,0,.22); white-space: nowrap; }'
    + '.vl-np-nivel.f-bronze { background: #d99a5e; } .vl-np-nivel.f-prata { background: #dfe6ef; } .vl-np-nivel.f-ouro { background: #ffcf4a; }'
    + '.vl-np-nivel.f-diamante { background: linear-gradient(135deg, #e8fdff, #7fe7ff); } '
    + '.vl-np-nivel.f-aurora { background: linear-gradient(90deg, #9be15d, #3fe0c8, #a77bff, #ff6fb5, #9be15d); background-size: 300% 100%; animation: vl-np-aurora 6s linear infinite; }'
    + '@keyframes vl-np-aurora { to { background-position: 300% 0; } }';
  const CSS_PAGINA = NIVEL_CSS
    + '.vl-np { box-sizing: border-box; display: flex; align-items: center; gap: 6px; margin: 0 0 4px; padding: 3px 6px; border-radius: 8px; background: rgba(255,255,255,.06); color: #e6eaf1; font: 600 11px system-ui, sans-serif; cursor: pointer; }'
    + '.vl-np:hover { background: rgba(255,255,255,.12); }'
    + '.vl-np-cq { display: flex; gap: 2px; } .vl-np-cq span { width: 18px; height: 18px; display: grid; place-items: center; border-radius: 5px; background: rgba(0,0,0,.28); font-size: 11px; line-height: 1; }'
    + '.vl-np-total { margin-left: auto; color: #9aa4b5; white-space: nowrap; }'
    + '.nitro-infostand[data-vl-moldura]::after { border-radius: 8px; }'
    + cssMoldura('.nitro-infostand-container .nitro-infostand', '::after') + RM.replace('.nitro-infostand[data-vl-moldura]', '.nitro-infostand[data-vl-moldura]::after');
  // Dentro do perfil (raiz de sombra do perfil): cartão e moldura no retrato.
  const CSS_PERFIL = NIVEL_CSS + cssMoldura('.portrait-wrap', ' .portrait')
    + '.vl-pfv { box-sizing: border-box; display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: 4px 10px; margin: 6px 12px 2px; padding: 7px 10px; border-radius: 10px; background: rgba(0,0,0,.18); border: 1px solid color-mix(in srgb, var(--vl-pc, #d6f24a) 55%, transparent); box-shadow: inset 3px 0 0 var(--vl-pc, #d6f24a); font: 12px system-ui, sans-serif; color: inherit; }'
    + '.vl-pfv-barra { height: 6px; border-radius: 6px; background: rgba(255,255,255,.12); overflow: hidden; } .vl-pfv-barra i { display: block; height: 100%; border-radius: 6px; background: var(--vl-pc, #d6f24a); }'
    + '.vl-pfv-meio { min-width: 0; display: flex; flex-direction: column; gap: 3px; } .vl-pfv-meio small { opacity: .72; font-size: 10.5px; }'
    + '.vl-pfv-jogo { align-self: flex-start; display: inline-flex; align-items: baseline; gap: 4px; padding: 2px 8px; border-radius: 6px; background: linear-gradient(90deg, #1b2838, #2a475e); border: 1px solid rgba(102,192,244,.45); color: #e6eaf1; font-size: 11px; } .vl-pfv-jogo small { color: #66c0f4; font-weight: 700; } .vl-pfv-jogo b { font-weight: 700; }'
    + '.vl-pfv-bio { margin: 0; font-style: italic; overflow-wrap: anywhere; } .vl-pfv-bio::before { content: "“"; } .vl-pfv-bio::after { content: "”"; }'
    + '.vl-pfv-cq { display: flex; gap: 4px; } .vl-pfv-cq span { width: 26px; height: 26px; display: grid; place-items: center; border-radius: 7px; background: rgba(0,0,0,.25); border: 1px solid color-mix(in srgb, var(--vl-pc, #d6f24a) 45%, transparent); font-size: 15px; line-height: 1; }'
    + '.vl-pfv button { grid-column: 1 / -1; justify-self: start; border: 1px solid color-mix(in srgb, var(--vl-pc, #d6f24a) 60%, transparent); background: transparent; color: inherit; border-radius: 7px; padding: 2px 9px; font: 600 11px system-ui, sans-serif; cursor: pointer; }'
    + '.vl-pfv button:hover { background: color-mix(in srgb, var(--vl-pc, #d6f24a) 20%, transparent); }'
    + '.portrait-wrap[data-vl-moldura] .portrait { border-radius: 50%; }' + RM.replace('.nitro-infostand[data-vl-moldura]', '.portrait-wrap[data-vl-moldura] .portrait');
  // Painel (camada do Vagalume): aba Conquistas e os avisos.
  const CSS_CAMADA = NIVEL_CSS
    + '.vl-cq-topo { display: grid; grid-template-columns: auto 1fr; gap: 6px 12px; align-items: center; padding: 12px; border-radius: 12px; background: rgba(0,0,0,.2); border: 1px solid var(--vl-borda, rgba(255,255,255,.1)); }'
    + '.vl-cq-topo .vl-np-nivel { grid-row: span 3; font-size: 15px; line-height: 30px; padding: 0 14px; }'
    + '.vl-cq-barra { height: 9px; border-radius: 9px; background: rgba(255,255,255,.1); overflow: hidden; } .vl-cq-barra i { display: block; height: 100%; background: var(--vl-acento, #d6f24a); border-radius: 9px; transition: width .4s; }'
    + '.vl-cq-topo small { opacity: .75; }'
    + '.vl-cq-secao { margin: 14px 0 6px; font: 700 12px system-ui, sans-serif; text-transform: uppercase; letter-spacing: .04em; opacity: .8; }'
    + '.vl-cq-molduras { display: grid; grid-template-columns: repeat(auto-fill, minmax(86px, 1fr)); gap: 8px; }'
    + '.vl-cq-md { position: relative; display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 10px 4px 7px; border-radius: 10px; border: 1px solid var(--vl-borda, rgba(255,255,255,.12)); background: rgba(0,0,0,.18); color: inherit; font: 600 11px system-ui, sans-serif; cursor: pointer; }'
    + '.vl-cq-md:hover:not([disabled]) { background: rgba(255,255,255,.06); } .vl-cq-md[aria-pressed="true"] { border-color: var(--vl-acento, #d6f24a); background: color-mix(in srgb, var(--vl-acento, #d6f24a) 14%, transparent); }'
    + '.vl-cq-md[disabled] { cursor: not-allowed; opacity: .55; } .vl-cq-md small { font-weight: 500; opacity: .8; text-align: center; font-size: 10px; }'
    + '.vl-cq-amostra { position: relative; width: 40px; height: 40px; border-radius: 8px; background: linear-gradient(160deg, #2b3242, #171b24); }'
    + cssMoldura('.vl-cq-amostra', '::after')
    + '.vl-cq-cores { display: flex; flex-wrap: wrap; gap: 8px; }'
    + '.vl-cq-cor { width: 30px; height: 30px; border-radius: 50%; border: 2px solid rgba(255,255,255,.25); cursor: pointer; padding: 0; }'
    + '.vl-cq-cor[aria-pressed="true"] { border-color: #fff; box-shadow: 0 0 0 2px var(--vl-acento, #d6f24a); } .vl-cq-cor[disabled] { cursor: not-allowed; opacity: .35; }'
    + '.vl-cq-bio { width: 100%; box-sizing: border-box; }'
    + '.vl-cq-lista { display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: 8px; }'
    + '.vl-cq-item { position: relative; display: grid; grid-template-columns: 38px 1fr; gap: 3px 10px; padding: 9px 10px; border-radius: 10px; background: rgba(0,0,0,.18); border: 1px solid var(--vl-borda, rgba(255,255,255,.1)); }'
    + '.vl-cq-item.ganha { border-color: color-mix(in srgb, var(--vl-acento, #d6f24a) 55%, transparent); }'
    + '.vl-cq-item .ic { grid-row: span 3; width: 38px; height: 38px; display: grid; place-items: center; border-radius: 10px; background: rgba(0,0,0,.3); font-size: 21px; }'
    + '.vl-cq-item:not(.ganha) .ic { filter: grayscale(1); opacity: .45; }'
    + '.vl-cq-item b { font-size: 12px; padding-right: 22px; } .vl-cq-item small { opacity: .75; font-size: 10.5px; }'
    + '.vl-cq-mini { height: 5px; border-radius: 5px; background: rgba(255,255,255,.1); overflow: hidden; } .vl-cq-mini i { display: block; height: 100%; background: var(--vl-acento, #d6f24a); }'
    + '.vl-cq-estrela { position: absolute; top: 6px; right: 6px; width: 22px; height: 22px; border: 0; border-radius: 6px; background: none; color: #f5c518; font-size: 15px; cursor: pointer; }'
    + '.vl-cq-estrela:hover { background: rgba(255,255,255,.08); }'
    + '.vl-cq-pop { position: fixed; left: 50%; top: 70px; z-index: 2147483600; display: grid; grid-template-columns: 52px 1fr; gap: 2px 12px; align-items: center; min-width: 270px; max-width: 360px; padding: 12px 16px; border-radius: 14px; background: linear-gradient(160deg, #222a38, #141922); color: #eef2f7; border: 1px solid var(--vl-acento, #d6f24a); box-shadow: 0 10px 30px rgba(0,0,0,.5), 0 0 22px color-mix(in srgb, var(--vl-acento, #d6f24a) 40%, transparent); font: 12px system-ui, sans-serif; cursor: pointer; transform: translate(-50%, -20px); opacity: 0; transition: transform .35s cubic-bezier(.2,1.4,.4,1), opacity .25s; }'
    + '.vl-cq-pop.dentro { transform: translate(-50%, 0); opacity: 1; }'
    + '.vl-cq-pop .ic { grid-row: span 3; width: 52px; height: 52px; display: grid; place-items: center; border-radius: 14px; background: rgba(0,0,0,.35); font-size: 30px; animation: vl-cq-pulo .6s ease-out; }'
    + '.vl-cq-pop small { color: var(--vl-acento, #d6f24a); font-weight: 700; text-transform: uppercase; letter-spacing: .05em; font-size: 10px; }'
    + '.vl-cq-pop b { font-size: 14px; } .vl-cq-pop span { opacity: .8; }'
    + '@keyframes vl-cq-pulo { 0% { transform: scale(.4) rotate(-20deg); } 60% { transform: scale(1.15) rotate(6deg); } 100% { transform: none; } }'
    + '@media (prefers-reduced-motion: reduce) { .vl-cq-pop, .vl-cq-pop .ic, .vl-np-nivel, .vl-cq-amostra { animation: none !important; transition: none !important; } }';

  function selo(nivel) { return el('span', { class: 'vl-np-nivel f-' + P.faixa(nivel), texto: 'Nv ' + nivel }); }
  const mesmo = (a, b) => String(a || '').toLowerCase() === String(b || '').toLowerCase();

  VL.nucleo.definirModulo({
    id: 'conquistas',
    iniciar(ctx) {
      ctx.aoParar(camada.estiloPagina('conquistas', CSS_PAGINA));
      const estiloCamada = el('style', { texto: CSS_CAMADA });
      camada.area().appendChild(estiloCamada);
      ctx.aoParar(function () { estiloCamada.remove(); });

      let conta = '', estado = P.novo(), carregado = false, tGravar = 0;
      const pendentes = []; // eventos que chegam antes de carregar
      const chave = () => 'vl.progresso.' + conta;
      const contaAtual = () => { const id = VL.pessoas && VL.pessoas.meuId && VL.pessoas.meuId(); return /^[1-9]\d{0,14}$/.test(String(id || '')) ? String(id) : ''; };
      const eu = () => (VL.pessoas && VL.pessoas.eu ? String(VL.pessoas.eu() || '') : '');
      let carregando = '';
      async function carregar() {
        const id = contaAtual();
        // Uma leitura por vez: uma segunda leitura apagaria o que foi contado enquanto a primeira chegava.
        if (!id || (id === conta && carregado) || carregando === id) return;
        conta = id; carregado = false; carregando = id;
        try { await carregarDe(id); } finally { if (carregando === id) carregando = ''; }
      }
      async function carregarDe(id) {
        try {
          const r = await chrome.storage.local.get(chave());
          if (conta !== id) return;
          estado = P.normalizar(r[chave()]);
          carregado = true;
          aplicar('dia');
          for (const e of pendentes.splice(0)) aplicar(e.evento, e.dado);
          mudouPublico();
        } catch (e) { /* tenta de novo depois */ }
      }
      function gravar() {
        clearTimeout(tGravar);
        tGravar = setTimeout(function () { if (conta && carregado) chrome.storage.local.set({ [chave()]: estado }).catch(function () {}); }, 800);
      }
      ctx.aoParar(function () { clearTimeout(tGravar); if (conta && carregado) chrome.storage.local.set({ [chave()]: estado }).catch(function () {}); });

      function aplicar(evento, dado) {
        if (!carregado) { if (pendentes.length < 50) pendentes.push({ evento, dado }); carregar(); return; }
        const antes = estado;
        const pubAntes = JSON.stringify(P.publico(antes));
        const r = P.registrar(antes, evento, dado, Date.now());
        estado = r.s;
        if (r.xp || r.novas.length || JSON.stringify(antes.cont) !== JSON.stringify(estado.cont) || antes.dia !== estado.dia) gravar();
        for (const id of r.novas) mostrarPop(P.PORID.get(id));
        if (r.depois > r.antes) mostrarNivel(r.depois, P.liberadasNovas(antes, estado));
        if (JSON.stringify(P.publico(estado)) !== pubAntes) mudouPublico();
        else if (r.xp || r.novas.length) redesenharAba();
      }
      function mudouPublico() {
        if (VL.comunidade && VL.comunidade.publicarPerfil) VL.comunidade.publicarPerfil();
        ctx.emitir('progresso:perfil', {});
        marcarAgora();
        redesenharAba();
      }
      function definirPref(k, v) {
        if (!carregado) return;
        estado = P.normalizar({ ...estado, prefs: { ...estado.prefs, [k]: v } });
        gravar();
        mudouPublico();
      }

      // ---------- eventos ----------
      ctx.ouvir('progresso', function (d) { if (d && typeof d.evento === 'string') aplicar(d.evento, d.dado); });
      const C = VL.codigos;
      if (VL.conexao && C) {
        const fala = function (l) {
          let texto = '';
          try { texto = l.texto(); } catch (e) { return; }
          if (!texto || /^\s*:/.test(texto)) return; // comandos do jogo não contam
          aplicar('fala', { madrugada: new Date().getHours() < 5 });
        };
        ctx.aoParar(VL.conexao.ouvir('saida', C.SAIDA.FALAR, fala));
        ctx.aoParar(VL.conexao.ouvir('saida', C.SAIDA.GRITAR, fala));
        ctx.aoParar(VL.conexao.ouvir('entrada', C.ENTRADA.QUARTO_PRONTO, function () {
          setTimeout(function () { const q = VL.pessoas && VL.pessoas.quartoAtual && VL.pessoas.quartoAtual(); if (q) aplicar('quarto', { id: String(q) }); }, 800);
        }));
      }
      // Um dia novo também vale com o hotel aberto de um dia para o outro.
      const relogio = setInterval(function () { carregar(); if (carregado) aplicar('dia'); }, 60000);
      if (relogio && relogio.unref) relogio.unref();
      ctx.aoParar(function () { clearInterval(relogio); });
      setTimeout(carregar, 0);

      // ---------- avisos ----------
      const filaPop = [];
      let mostrando = false;
      function tocar() {
        try {
          const A = raiz.AudioContext || raiz.webkitAudioContext;
          if (!A) return;
          const a = tocar.a = tocar.a || new A();
          const t0 = a.currentTime + 0.02;
          [784, 988, 1319].forEach(function (f, i) {
            const o = a.createOscillator(), g = a.createGain();
            o.type = 'triangle'; o.frequency.value = f;
            g.gain.setValueAtTime(0.0001, t0 + i * 0.09); g.gain.exponentialRampToValueAtTime(0.07, t0 + i * 0.09 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + i * 0.09 + 0.35);
            o.connect(g).connect(a.destination); o.start(t0 + i * 0.09); o.stop(t0 + i * 0.09 + 0.4);
          });
        } catch (e) { /* sem som */ }
      }
      function proximoPop() {
        if (mostrando || !filaPop.length) return;
        mostrando = true;
        const p = filaPop.shift();
        const caixa = el('div', { class: 'vl-cq-pop', role: 'status', title: 'Abrir as conquistas', onclick() { abrirAba(); } }, [
          el('div', { class: 'ic', texto: p.icone }), el('small', { texto: p.rotulo }), el('b', { texto: p.titulo }), el('span', { texto: p.sub }),
        ]);
        camada.area().appendChild(caixa);
        tocar();
        requestAnimationFrame(function () { requestAnimationFrame(function () { caixa.classList.add('dentro'); }); });
        setTimeout(function () { caixa.classList.remove('dentro'); setTimeout(function () { caixa.remove(); mostrando = false; proximoPop(); }, 350); }, 3600);
      }
      function mostrarPop(q) {
        if (!q) return;
        filaPop.push({ icone: q.icone, rotulo: 'Conquista desbloqueada!', titulo: q.nome, sub: q.desc + (q.xp ? '  +' + q.xp + ' XP' : '') });
        proximoPop();
      }
      function mostrarNivel(n, novas) {
        const sub = novas.length ? 'Liberado: ' + novas.map((x) => (x.tipo === 'cor' ? 'cor ' : 'moldura ') + x.nome).join(', ') : 'Continue usando o Vagalume para subir mais.';
        filaPop.push({ icone: '⬆️', rotulo: 'Subiu de nível!', titulo: 'Nível ' + n, sub });
        proximoPop();
      }
      function abrirAba() { VL.nucleo.emitir('painel:abrir', { aba: 'conquistas' }); }

      // ---------- miniperfil ----------
      function dadosDe(nome) {
        if (!nome) return null;
        if (mesmo(nome, eu())) return carregado ? P.lerPublico(P.publico(estado)) : null;
        const c = VL.comunidade;
        return c && c.publicoDe ? P.lerPublico(c.publicoDe(nome)) : null;
      }
      function marcar() {
        agendado = false;
        document.querySelectorAll('.nitro-infostand').forEach(function (q) {
          const nomeEl = q.querySelector('.goldfish.fw-bold');
          const nome = nomeEl ? nomeEl.textContent.trim() : '';
          const info = nome && q.querySelector('.body-image .avatar-image') ? dadosDe(nome) : null;
          const md = info && info.moldura !== 'nenhuma' ? info.moldura : '';
          if ((q.getAttribute('data-vl-moldura') || '') !== md) { if (md) q.setAttribute('data-vl-moldura', md); else q.removeAttribute('data-vl-moldura'); }
          let linha = q.querySelector('.vl-np');
          if (!info) { if (linha) linha.remove(); return; }
          const ass = JSON.stringify([nome, info.nivel, info.total, info.destaques]);
          if (!linha || linha.dataset.ass !== ass) {
            const novo = el('div', { class: 'vl-np', title: mesmo(nome, eu()) ? 'Seu nível e conquistas no Vagalume (clique para ver)' : 'Nível e conquistas de ' + nome + ' no Vagalume' }, [
              selo(info.nivel),
              el('span', { class: 'vl-np-cq' }, info.destaques.map(function (id) { const c = P.PORID.get(id); return el('span', { title: c.nome, texto: c.icone }); })),
              el('span', { class: 'vl-np-total', texto: '🏆 ' + info.total }),
            ]);
            novo.dataset.ass = ass;
            novo.addEventListener('click', function (ev) { ev.stopPropagation(); if (mesmo(nome, eu())) abrirAba(); });
            if (linha) linha.replaceWith(novo); else q.appendChild(novo);
            linha = novo;
          }
          // Logo antes da caixa da missão (as conexões ficam logo depois dela).
          const missao = q.querySelector('.motto-container');
          if (missao && missao.parentNode && linha.nextElementSibling !== missao) missao.parentNode.insertBefore(linha, missao);
        });
      }
      let agendado = false;
      function marcarAgora() { if (!agendado) { agendado = true; requestAnimationFrame(marcar); } }
      const observador = new MutationObserver(marcarAgora);
      if (document.body) observador.observe(document.body, { childList: true, subtree: true });
      ctx.aoParar(function () {
        observador.disconnect();
        document.querySelectorAll('.vl-np').forEach((e) => e.remove());
        document.querySelectorAll('[data-vl-moldura]').forEach((e) => e.removeAttribute('data-vl-moldura'));
      });
      ctx.ouvir('perfil:remoto', marcarAgora);

      // ---------- perfil (janela do perfil do Vagalume) ----------
      function cartaoPerfil(dado, meu) {
        const info = meu ? (carregado ? P.lerPublico(P.publico(estado)) : null) : dadosDe(dado && dado.nome);
        if (!info) return null;
        const nv = P.nivelDe(estado.xp);
        const cor = COR[info.cor] || COR.limao;
        const jogo = VL.comunidade && VL.comunidade.jogoDe ? VL.comunidade.jogoDe(dado && dado.nome) : null;
        const caixa = el('section', { class: 'vl-pfv', 'aria-label': 'Vagalume', style: '--vl-pc:' + cor }, [
          el('style', { texto: CSS_PERFIL }),
          selo(info.nivel),
          el('div', { class: 'vl-pfv-meio' }, [
            meu ? el('div', { class: 'vl-pfv-barra', title: nv.xp + ' XP' }, [el('i', { style: 'width:' + Math.round(nv.pct * 100) + '%' })]) : null,
            meu ? el('small', { texto: 'Faltam ' + nv.falta + ' XP para o nível ' + (nv.nivel + 1) + ' · ' + info.total + ' de ' + P.CONQUISTAS.length + ' conquistas' })
              : el('small', { texto: info.total + ' de ' + P.CONQUISTAS.length + ' conquistas no Vagalume' }),
            info.bio ? el('p', { class: 'vl-pfv-bio', texto: info.bio }) : null,
            jogo ? el('span', { class: 'vl-pfv-jogo', title: 'Jogo aberto no Steam agora' }, [el('small', { texto: '🎮 Jogando ' }), el('b', { texto: jogo.nome })]) : null,
          ]),
          el('div', { class: 'vl-pfv-cq' }, info.destaques.map(function (id) { const c = P.PORID.get(id); return el('span', { title: c.nome + ': ' + c.desc, texto: c.icone }); })),
          meu ? el('button', { type: 'button', texto: 'Personalizar perfil e ver conquistas', onclick() { abrirAba(); } }) : null,
        ]);
        return { el: caixa, moldura: info.moldura !== 'nenhuma' ? info.moldura : '' };
      }
      VL.conquistas = {
        publicoMeu: () => (carregado ? P.publico(estado) : null),
        cartaoPerfil,
        estado: () => estado,
      };
      ctx.aoParar(function () { delete VL.conquistas; });

      // ---------- aba Conquistas ----------
      let alvoAba = null;
      function redesenharAba() { if (alvoAba && alvoAba.isConnected) desenharAba(alvoAba); }
      function desenharAba(alvo) {
        alvoAba = alvo;
        if (!carregado) { camada.trocar(alvo, [el('p', { class: 'vl-nota', texto: conta ? 'Carregando…' : 'Entre num quarto para carregar o seu progresso.' })]); carregar(); return; }
        const nv = P.nivelDe(estado.xp);
        const ganhas = Object.keys(estado.conquistas).length;
        const topo = el('div', { class: 'vl-cq-topo' }, [
          selo(nv.nivel),
          el('b', { texto: 'Nível ' + nv.nivel + ' · ' + nv.xp + ' XP' }),
          el('div', { class: 'vl-cq-barra' }, [el('i', { style: 'width:' + Math.round(nv.pct * 100) + '%' })]),
          el('small', { texto: 'Faltam ' + nv.falta + ' XP para o nível ' + (nv.nivel + 1) + ' · ' + ganhas + ' de ' + P.CONQUISTAS.length + ' conquistas' }),
        ]);
        const molduras = el('div', { class: 'vl-cq-molduras' }, P.MOLDURAS.map(function (m) {
          const ok = P.liberado(estado, m.req);
          return el('button', { type: 'button', class: 'vl-cq-md', 'aria-pressed': String(estado.prefs.moldura === m.id), disabled: !ok,
            title: ok ? 'Usar a moldura ' + m.nome : 'Libera com: ' + P.textoReq(m.req), onclick() { definirPref('moldura', m.id); } }, [
            el('span', { class: 'vl-cq-amostra', 'data-vl-moldura': m.id === 'nenhuma' ? null : m.id }),
            el('span', { texto: (ok ? '' : '🔒 ') + m.nome }),
            ok ? null : el('small', { texto: P.textoReq(m.req) }),
          ]);
        }));
        const cores = el('div', { class: 'vl-cq-cores', role: 'group', 'aria-label': 'Cor do perfil' }, P.CORES.map(function (x) {
          const ok = P.liberado(estado, x.req);
          return el('button', { type: 'button', class: 'vl-cq-cor', style: 'background:' + x.cor, 'aria-pressed': String(estado.prefs.cor === x.id), disabled: !ok,
            title: x.nome + (ok ? '' : ' (libera com: ' + P.textoReq(x.req) + ')'), 'aria-label': 'Cor ' + x.nome, onclick() { definirPref('cor', x.id); } });
        }));
        const bio = el('input', { type: 'text', class: 'vl-campo vl-cq-bio', maxlength: String(P.MAX_BIO), placeholder: 'Uma frase sobre você (aparece no seu perfil)', 'aria-label': 'Frase do perfil' });
        bio.value = estado.prefs.bio;
        const salvarBio = function () { if (P.limparBio(bio.value) !== estado.prefs.bio) { definirPref('bio', bio.value); camada.aviso('Frase do perfil salva.'); } };
        bio.addEventListener('change', salvarBio);
        bio.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); bio.blur(); } });
        const destaques = P.destaques(estado);
        const lista = el('div', { class: 'vl-cq-lista' }, P.CONQUISTAS.map(function (q) {
          const ganha = P.temConquista(estado, q.id);
          const [atual, meta] = q.cond(estado);
          const fixada = estado.prefs.destaques.includes(q.id);
          return el('div', { class: 'vl-cq-item' + (ganha ? ' ganha' : '') }, [
            el('div', { class: 'ic', texto: q.icone }),
            el('b', { texto: q.nome }),
            el('small', { texto: q.desc + (q.xp ? ' · +' + q.xp + ' XP' : '') }),
            ganha ? el('small', { texto: estado.conquistas[q.id] > 1e12 ? 'Desbloqueada em ' + new Date(estado.conquistas[q.id]).toLocaleDateString('pt-BR') : 'Desbloqueada' })
              : el('div', { class: 'vl-cq-mini', title: Math.min(atual, meta) + ' de ' + meta }, [el('i', { style: 'width:' + Math.round(Math.min(1, atual / meta) * 100) + '%' })]),
            ganha ? el('button', { type: 'button', class: 'vl-cq-estrela', 'aria-pressed': String(fixada), title: fixada ? 'Tirar do destaque' : 'Destacar no perfil (até 3)', texto: fixada || (!estado.prefs.destaques.length && destaques.includes(q.id)) ? '★' : '☆',
              onclick() {
                const atuais = estado.prefs.destaques.slice();
                if (fixada) definirPref('destaques', atuais.filter((x) => x !== q.id));
                else if (atuais.length >= 3) camada.aviso('Você já destacou 3 conquistas. Tire uma antes.');
                else definirPref('destaques', atuais.concat(q.id));
              } }) : null,
          ]);
        }));
        camada.trocar(alvo, [el('div', {}, [
          topo,
          el('div', { class: 'vl-cq-secao', texto: 'Moldura do miniperfil' }), molduras,
          el('div', { class: 'vl-cq-secao', texto: 'Cor do perfil' }), cores,
          el('div', { class: 'vl-cq-secao', texto: 'Frase do perfil' }), bio,
          el('div', { class: 'vl-cq-secao', texto: 'Conquistas · ' + ganhas + ' de ' + P.CONQUISTAS.length }),
          el('p', { class: 'vl-nota', texto: 'Clique na estrela de uma conquista para destacá-la no seu miniperfil e no perfil (até 3). Sem escolher, aparecem as 3 mais recentes.' }),
          lista,
          el('p', { class: 'vl-nota', texto: 'Ganhe XP usando o Vagalume: cada dia de uso, falas no chat, quartos novos, partidas nos jogos e visuais guardados. Os outros Vagalumes do quarto veem o seu nível, a moldura, a cor, a frase e as conquistas em destaque. O progresso fica guardado neste navegador.' }),
        ])]);
      }
      ctx.aba({ id: 'conquistas', titulo: 'Conquistas', ordem: 6, montar: desenharAba });
      ctx.comando({ nome: 'conquistas', apelidos: ['nivel'], uso: 'conquistas', descricao: 'Mostra o seu nível, as conquistas e a moldura do miniperfil.', executar() { abrirAba(); } });
    },
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
