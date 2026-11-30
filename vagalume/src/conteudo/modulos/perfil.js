// Substitui a apresentação do perfil sem desmontar os controles e o estado do cliente.
(function (raiz) {
  'use strict';
  const VL = raiz.VL;
  if (!VL?.nucleo || !VL.camada || !VL.perfilTela) return;
  const { camada, codigos } = VL;
  const el = camada.el;
  const CSS = `
    html[data-vl-perfil-ligado] .user-profile:not([data-vl-perfil-ativo]):not([data-vl-perfil-fallback]) { visibility: hidden !important; }
    html body .user-profile[data-vl-perfil-ativo] {
      width: min(var(--vl-perfil-largura, 780px), calc(100vw - 24px)) !important;
      height: auto !important; max-height: calc(100vh - 24px) !important;
      min-width: 0 !important; min-height: 0 !important;
      background: transparent !important; border: 0 !important;
      border-image: none !important; box-shadow: none !important;
      display: block !important; overflow: visible !important; padding: 0 !important;
    }
    html body .user-profile[data-vl-perfil-ativo] > :not(.vl-perfil-host) { display: none !important; }
    .vl-perfil-host { display: block; width: 100%; }
  `;
  const ACOES = new Set(['fechar', 'quartos', 'adicionar-amigo', 'selecionar-grupo', 'favorito', 'participar', 'quarto-grupo',
    'grupo-membros', 'grupo-pendentes', 'grupo-gerenciar', 'grupo-mobis', 'grupo-grupos', 'grupo-excluir', 'grupo-forum',
    'aba-grupos', 'aba-amigos', 'aba-quartos', 'abrir-quarto', 'editar-banner', 'editar-avatar', 'mensagem-amigo', 'remover-amigo',
    'ajustar-banner', 'remover-banner', 'ajustar-avatar', 'remover-avatar']);

  VL.nucleo.definirModulo({
    id: 'perfil',
    iniciar(ctx) {
      const janelas = new Map(), pedidos = new Map(), prestigios = new Map();
      let disposicao = {};
      try { disposicao = JSON.parse(localStorage.getItem('vl.perfil.disposicao') || '{}') || {}; } catch {}
      function salvarDisposicao() { try { localStorage.setItem('vl.perfil.disposicao', JSON.stringify(disposicao)); } catch {} }
      function posicionar(j) {
        const largura = Math.max(540, Math.min(1060, Number(disposicao.largura) || 780));
        const altura = Math.max(140, Math.min(Math.max(440, Math.min(900, Number(disposicao.altura) || 680)), Math.floor(innerHeight * .86), innerHeight - 24));
        const x = Math.max(12, Math.min(innerWidth - Math.min(largura, innerWidth - 24) - 12, Number.isFinite(disposicao.x) ? disposicao.x : (innerWidth - Math.min(largura, innerWidth - 24)) / 2));
        const y = Math.max(12, Math.min(innerHeight - altura - 12, Number.isFinite(disposicao.y) ? disposicao.y : 24));
        j.nativo.style.setProperty('--vl-perfil-largura', largura + 'px');
        j.host.style.setProperty('--perfil-altura', altura + 'px');
        j.host.toggleAttribute('data-perfil-cabecalho-fixo', altura >= 600 && Math.min(largura, innerWidth - 24) >= 540);
        Object.assign(j.janela.style, { position: 'fixed', transform: 'none', left: x + 'px', top: y + 'px' });
      }
      let sequencia = 0, ativo = true, pediuMeusDados = false;
      ctx.aoParar(camada.estiloPagina('perfil-nativo', CSS));
      document.documentElement.setAttribute('data-vl-perfil-ligado', '');
      const enviar = dado => document.dispatchEvent(new CustomEvent('vl:perfil:extensao', { detail: JSON.stringify(dado) }));
      const meu = dado => dado.id === VL.pessoas?.meuId?.();
      const chaveLocal = id => 'vl.perfilPersonalizado.' + id;
      const vivo = (j, id = j.dado.id) => ativo && janelas.get(j.chave) === j && j.nativo.isConnected && j.dado.id === id;

      function atualizar(j) {
        if (!vivo(j)) return;
        const dado = Object.assign({}, j.dado);
        if (dado.prestigio == null && prestigios.has(dado.id)) dado.prestigio = prestigios.get(dado.id);
        j.tela.atualizar(dado, dado.bannerDoHotel ? dado.banner : j.banner, j.prefs);
      }
      function limpar(chave) {
        const j = janelas.get(chave);
        if (!j) return;
        janelas.delete(chave);
        j.soltarArraste?.();
        j.host.remove();
        j.nativo.removeAttribute('data-vl-perfil-ativo');
        j.nativo.style.removeProperty('--vl-perfil-largura');
        if (j.estiloAnterior == null) j.janela.removeAttribute('style');
        else j.janela.setAttribute('style', j.estiloAnterior);
      }
      async function carregar(j) {
        const id = j.dado.id;
        j.banner = ''; j.prefs = {};
        try {
          const salvo = (await chrome.storage.local.get(chaveLocal(id)))[chaveLocal(id)];
          if (!vivo(j, id)) return;
          j.banner = VL.perfilTela.imagemValida(salvo?.banner);
          j.prefs = { status: salvo?.status !== false, favorito: salvo?.favorito !== false };
          atualizar(j);
        } catch { /* O perfil continua disponível quando o armazenamento está indisponível. */ }
      }
      async function gravar(j, alteracao) {
        const id = j.dado.id;
        if (!vivo(j, id) || !meu(j.dado)) return;
        const salvo = { banner: j.banner, ...j.prefs, ...alteracao };
        try {
          await chrome.storage.local.set({ [chaveLocal(id)]: salvo });
          if (!vivo(j, id)) return;
          j.banner = salvo.banner || ''; j.prefs = { status: salvo.status, favorito: salvo.favorito };
          atualizar(j);
        } catch { camada.aviso('Não foi possível salvar a personalização do perfil.'); }
      }
      function acao(j, nome, grupo) {
        if (!vivo(j) || !ACOES.has(nome)) return;
        if([...pedidos.values()].some(p=>p.j===j&&p.nome===nome))return;
        const pedido = 'perfil-acao-' + (++sequencia);
        const relogio = setTimeout(() => {
          pedidos.delete(pedido);
          if (vivo(j)) camada.aviso('O perfil mudou. Feche e abra novamente para tentar esta ação.');
        }, 3000);
        pedidos.set(pedido, { j, relogio, nome });
        enviar({ tipo: 'acao', chave: j.chave, id: j.dado.id, acao: nome, grupo, pedido });
      }
      function abrirPerfil(id) {
        if (Number.isSafeInteger(id) && id > 0) VL.conexao?.enviar(codigos.SAIDA.PERFIL, [['i', id], ['b', true]]);
      }
      function arrastar(j, ev, alca) {
        j.soltarArraste?.();
        const inicio = j.janela.getBoundingClientRect(), x = ev.clientX, y = ev.clientY;
        ev.preventDefault(); ev.stopPropagation();
        alca.setPointerCapture(ev.pointerId);
        function mover(e) {
          j.janela.style.left = Math.max(0, Math.min(innerWidth - inicio.width, inicio.left + e.clientX - x)) + 'px';
          j.janela.style.top = Math.max(12, Math.min(innerHeight - inicio.height - 12, inicio.top + e.clientY - y)) + 'px';
        }
        function soltar() {
          disposicao = { ...disposicao, x: parseFloat(j.janela.style.left), y: parseFloat(j.janela.style.top) };
          salvarDisposicao();
          alca.removeEventListener('pointermove', mover);
          alca.removeEventListener('pointerup', soltar);
          alca.removeEventListener('pointercancel', soltar);
          if (alca.hasPointerCapture(ev.pointerId)) alca.releasePointerCapture(ev.pointerId);
          j.soltarArraste = null;
        }
        j.soltarArraste = soltar;
        alca.addEventListener('pointermove', mover);
        alca.addEventListener('pointerup', soltar);
        alca.addEventListener('pointercancel', soltar);
      }
      async function banner(j, arquivo) {
        const id = j.dado.id;
        if (!meu(j.dado)) return;
        if (!/^image\/(png|jpeg|webp)$/.test(arquivo.type) || arquivo.size > 4 * 1024 * 1024) {
          camada.aviso('Escolha uma imagem PNG, JPG ou WebP de até 4 MB.'); return;
        }
        try {
          const url = await new Promise((resolve, reject) => {
            const leitor = new FileReader(); leitor.onload = () => resolve(leitor.result); leitor.onerror = reject; leitor.readAsDataURL(arquivo);
          });
          const imagem = new Image(); imagem.src = url; await imagem.decode();
          if (!vivo(j, id)) return;
          const canvas = document.createElement('canvas'); canvas.width = 1600; canvas.height = 400;
          const escala = Math.max(canvas.width / imagem.width, canvas.height / imagem.height);
          canvas.getContext('2d').drawImage(imagem, (1600 - imagem.width * escala) / 2, (400 - imagem.height * escala) / 2, imagem.width * escala, imagem.height * escala);
          await gravar(j, { banner: canvas.toDataURL('image/jpeg', 0.88) });
        } catch { camada.aviso('Não foi possível abrir esta imagem.'); }
      }
      async function missao(j) {
        const id = j.dado.id;
        if (!meu(j.dado)) return;
        const campo = el('input', { type: 'text', value: j.dado.missao, maxlength: '38', 'aria-label': 'Missão' });
        const salvar = await camada.dialogo({ titulo: 'Editar missão', acimaDoHotel: true, conteudo: campo,
          botoes: [{ rotulo: 'Cancelar', valor: false }, { rotulo: 'Salvar', valor: true, destaque: true }] });
        if (!salvar || !vivo(j, id) || !meu(j.dado)) return;
        VL.conexao?.enviar(codigos.SAIDA.MISSAO, [['s', campo.value.slice(0, 38)]]);
        abrirPerfil(id);
      }
      async function configurar(j) {
        const id = j.dado.id;
        if (!meu(j.dado)) return;
        const status = el('input', { type: 'checkbox', checked: j.prefs.status !== false });
        const favorito = el('input', { type: 'checkbox', checked: j.prefs.favorito !== false });
        const remover = el('input', { type: 'checkbox' });
        const conteudo = el('div', {}, [el('p', { texto: j.dado.bannerDoHotel ? 'Estes ajustes de exibição ficam neste navegador. O banner e a imagem do perfil continuam salvos pelo próprio hotel.' : 'Personalização salva para esta conta, neste navegador.' }),
          el('label', {}, [status, ' Mostrar status']), el('br'),
          el('label', {}, [favorito, ' Mostrar grupo favorito']), el('br'),
          ...(j.dado.bannerDoHotel ? [] : [el('label', {}, [remover, ' Remover banner'])])]);
        const rotulos = { 'ajustar-banner': 'Ajustar banner', 'remover-banner': 'Remover banner do hotel', 'ajustar-avatar': 'Ajustar imagem', 'remover-avatar': 'Remover imagem do perfil' };
        const salvar = await camada.dialogo({ titulo: 'Personalizar perfil', acimaDoHotel: true, conteudo,
          botoes: [{ rotulo: 'Cancelar', valor: false }, ...(j.dado.acoesImagem || []).map(a => ({ rotulo: rotulos[a], valor: a })), { rotulo: 'Salvar', valor: true, destaque: true }] });
        if (typeof salvar === 'string' && vivo(j, id) && meu(j.dado)) { acao(j, salvar); return; }
        if (salvar && vivo(j, id) && meu(j.dado)) await gravar(j, { status: status.checked, favorito: favorito.checked, banner: remover.checked ? '' : j.banner });
      }
      function montar(chave, nativo, dado) {
        const host = el('div', { class: 'vl-perfil-host' });
        const janela = nativo.closest('.draggable-window') || nativo;
        const j = { chave, nativo, janela, host, dado, banner: '', prefs: {}, estiloAnterior: janela.getAttribute('style') };
        j.tela = VL.perfilTela.montar(host, { meu, acao: (a, g) => acao(j, a, g),
          amigos: () => VL.amigos?.lista?.() || null, perfil: abrirPerfil,
          banner: f => banner(j, f), missao: () => missao(j), configurar: () => configurar(j),
          largura: () => Number(disposicao.largura) || 780,
          altura: () => Number(disposicao.altura) || 680,
          redimensionar: largura => {
            disposicao = { ...disposicao, largura: Math.max(540, Math.min(1060, largura)) };
            posicionar(j); salvarDisposicao();
          },
          redimensionarAltura: altura => {
            disposicao = { ...disposicao, altura: Math.max(440, Math.min(900, altura)) };
            posicionar(j); salvarDisposicao();
          },
          arrastar: (e, alca) => arrastar(j, e, alca) });
        janelas.set(chave, j);
        j.tela.atualizar(dado, dado.banner || '', {});
        nativo.append(host);
        nativo.setAttribute('data-vl-perfil-ativo', '');
        posicionar(j);
        carregar(j); j.tela.focar();
        return j;
      }
      ctx.escutar(document, 'vl:perfil:pagina', ev => {
        if (typeof ev.detail !== 'string' || ev.detail.length > 12000000) return;
        let m; try { m = JSON.parse(ev.detail); } catch { return; }
        if (m.tipo === 'resultado') {
          const p = pedidos.get(m.pedido); if (!p) return;
          clearTimeout(p.relogio); pedidos.delete(m.pedido);
          if (!m.ok && vivo(p.j)) camada.aviso('Esta ação não está disponível neste perfil agora.');
          return;
        }
        if (!/^perfil-\d+$/.test(m.chave)) return;
        if (m.tipo === 'fechar') { limpar(m.chave); return; }
        const d = m.dado;
        if (m.tipo !== 'dados' || !d || !Number.isSafeInteger(d.id) || d.id <= 0 || typeof d.nome !== 'string'
          || !Array.isArray(d.grupos) || d.grupos.length > 300 || !Array.isArray(d.relacoes) || d.relacoes.length !== 3) return;
        const nativo = [...document.querySelectorAll('.user-profile')].find(e => e.dataset.vlPerfilChave === m.chave);
        if (!nativo) return;
        let j = janelas.get(m.chave);
        if (j && j.nativo !== nativo) { limpar(m.chave); j = null; }
        if (!j) {
          try { j = montar(m.chave, nativo, d); }
          catch {
            limpar(m.chave);
            nativo.setAttribute('data-vl-perfil-fallback', '');
            return;
          }
        }
        else {
          const mudou = j.dado.id !== d.id;
          j.dado = d;
          if (mudou) carregar(j);
          atualizar(j);
        }
        if (meu(d) && !pediuMeusDados && VL.conexao?.disponivel?.()) {
          pediuMeusDados = true; VL.conexao.enviar(codigos.SAIDA.MEUS_DADOS, []);
        }
      });
      if (VL.conexao?.ouvir) ctx.aoParar(VL.conexao.ouvir('entrada', codigos.ENTRADA.MEUS_DADOS, l => {
        try {
          const id = l.inteiro(); for (let i = 0; i < 5; i++) l.texto(); l.booleano();
          const valor = l.inteiro(); if (!Number.isSafeInteger(id) || valor < 0) return;
          prestigios.set(id, valor); for (const j of janelas.values()) if (j.dado.id === id) atualizar(j);
        } catch { /* Um pacote incompatível deixa o valor como não informado. */ }
      }));
      const observador = new MutationObserver(() => {
        let remontar = false;
        for (const [chave, j] of janelas) if (!j.nativo.isConnected || !j.host.isConnected) {
          remontar = remontar || j.nativo.isConnected;
          limpar(chave);
        }
        if (remontar) enviar({ tipo: 'atualizar' });
      });
      observador.observe(document.documentElement, { childList: true, subtree: true });
      ctx.escutar(window, 'resize', () => { for (const j of janelas.values()) { posicionar(j); atualizar(j); } });
      ctx.aoParar(() => {
        ativo = false; observador.disconnect(); enviar({ tipo: 'ligar', ligado: false });
        document.documentElement.removeAttribute('data-vl-perfil-ligado');
        for (const no of document.querySelectorAll('[data-vl-perfil-fallback]')) no.removeAttribute('data-vl-perfil-fallback');
        for (const chave of [...janelas.keys()]) limpar(chave);
        for (const p of pedidos.values()) clearTimeout(p.relogio);
        pedidos.clear();
      });
      enviar({ tipo: 'ligar', ligado: true });
    },
  });
})(globalThis);
