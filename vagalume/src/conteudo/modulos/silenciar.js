// Vagalume — módulo "silenciar", agora **Bloquear** (pedido do usuário em 2026-12-17: "trocar a função de
// silenciar alguém por bloquear"). Quem você bloqueia some da sua tela: o boneco sai do quarto (filtro de
// pessoas do módulo Amigos), as falas, sussurros, "digitando", mensagens privadas, pedidos de amizade e
// convites param no adaptador da conexão, o perfil não abre e o nome some das listas do jogo (amigos,
// barra de amigos, membros de grupo, quartos dela no navegador, lista do :chooser). Vale só na sua tela:
// a pessoa não é avisada e continua vendo você. A lista é a mesma de antes (silenciar.apelidos).
// Os filtros de falas por termo, por tipo (pessoas, bots, pets) e por pontos continuam aqui.
(function (raiz) {
  'use strict';
  const VL = raiz.VL;
  if (!VL || !VL.nucleo || !VL.camada || !VL.jogo) return;
  const { nucleo, camada, jogo } = VL;
  const MARCA = 'data-vl-silenciado';
  const MARCA_LINHA = 'data-vl-bloqueado';
  const CSS = {
    esconder: '[' + MARCA + '] { display: none !important; }',
    esmaecer: '[' + MARCA + '] { opacity: .25 !important; filter: grayscale(1) !important; }',
  };
  // Linhas de listas do jogo com o nome da pessoa (classes lidas no cliente): amigos e pedidos, barra de
  // amigos, membros de grupo, lista do :chooser e quartos do navegador (dono marcado por ids-quartos.js).
  const LINHAS = '.friend-row, .friend-bar-item, .member-list-item, .nitro-user-chooser-widget .user-row, .nitro-navigator .navigator-item[data-vl-dono]';
  const CHAVE_IDS = 'vl.bloqueadosIds'; // apelido em minúsculas -> id da conta (para as mensagens que só têm o id)

  function chave(apelido) {
    return String(apelido || '').trim().toLowerCase();
  }

  nucleo.definirModulo({
    id: 'silenciar',
    iniciar(ctx) {
      let nomes = new Set();
      let termos = [];
      let removerEstilo = null;
      let idsGuardados = {};
      const area = raiz.chrome && raiz.chrome.storage && raiz.chrome.storage.local;

      function lerLista() {
        nomes = new Set((ctx.secao().apelidos || []).map(chave).filter(Boolean));
        termos = (ctx.secao().termos || []).map(chave).filter(Boolean);
      }

      function aplicarEstilo() {
        if (removerEstilo) removerEstilo();
        removerEstilo = camada.estiloPagina('silenciar', (CSS[ctx.secao().modo] || CSS.esconder) + '\n[' + MARCA_LINHA + '] { display: none !important; }');
      }

      // ---------- ids das contas bloqueadas (mensagem privada, pedido de amizade e convite só têm o id) ----------
      function idConhecido(nome) {
        const n = chave(nome);
        if (idsGuardados[n]) return idsGuardados[n];
        const doQuarto = VL.pessoas && VL.pessoas.idDe ? VL.pessoas.idDe(n) : null;
        const doAmigo = VL.amigos && VL.amigos.idDe ? VL.amigos.idDe(n) : null;
        return doQuarto || doAmigo || null;
      }
      function guardarId(nome, id) {
        const n = chave(nome);
        if (!n || !Number.isInteger(id) || id <= 0 || idsGuardados[n] === id) return;
        idsGuardados[n] = id;
        if (area) area.set({ [CHAVE_IDS]: idsGuardados }).catch(function () {});
      }
      function mandarIds() {
        if (!VL.conexao || !VL.conexao.ocultar) return;
        const ids = [];
        for (const n of nomes) {
          const id = idConhecido(n);
          if (id) { guardarId(n, id); ids.push(id); }
        }
        VL.conexao.ocultar('bloqueados', ids.length ? { ids } : null);
      }
      // Quem foi bloqueado antes de o Vagalume saber o id (ex.: a lista antiga de silenciados): procura em
      // silêncio pela busca de pessoas do console, um de cada vez.
      let procurando = false;
      function procurarIdsQueFaltam() {
        if (procurando || !VL.pessoas || !VL.pessoas.buscarConta) return;
        const falta = [...nomes].filter((n) => !idConhecido(n)).slice(0, 20);
        if (!falta.length) return;
        procurando = true;
        falta.reduce(function (cadeia, n) {
          return cadeia.then(function () {
            if (!nomes.has(n)) return null;
            return VL.pessoas.buscarConta(n).then(function (conta) { if (conta && conta.id) guardarId(n, conta.id); });
          });
        }, Promise.resolve()).then(function () { procurando = false; mandarIds(); }, function () { procurando = false; });
      }
      (area ? area.get(CHAVE_IDS) : Promise.resolve({})).then(function (r) {
        const v = r[CHAVE_IDS];
        if (v && typeof v === 'object') for (const [n, id] of Object.entries(v)) if (Number.isInteger(id) && id > 0) idsGuardados[chave(n)] = id;
        mandarIds();
      }, function () { mandarIds(); });
      if (VL.conexao && VL.conexao.ouvir && VL.codigos) ctx.aoParar(VL.conexao.ouvir('entrada', VL.codigos.ENTRADA.USUARIOS, function () { if (nomes.size) setTimeout(mandarIds, 0); }));
      const relogioIds = setInterval(function () { if (nomes.size) { mandarIds(); procurarIdsQueFaltam(); } }, 15000);
      if (relogioIds && typeof relogioIds.unref === 'function') relogioIds.unref(); // só nos testes em Node
      ctx.aoParar(function () { clearInterval(relogioIds); if (VL.conexao && VL.conexao.ocultar) VL.conexao.ocultar('bloqueados', null); });

      // ---------- falas ----------
      // Esconder balões por tipo (pessoas, bots, pets), com exceção dos meus e dos de amigos.
      // Sem a Conexão do jogo, não dá para saber o tipo: todos contam como pessoas.
      function ocultaPorTipo(nome, autor) {
        const s = ctx.secao();
        if (!s.ocultarPessoas && !s.ocultarBots && !s.ocultarPets) return false;
        const eu = VL.pessoas && VL.pessoas.eu();
        if (eu && chave(eu) === autor) return !s.excetoMeus && !!s.ocultarPessoas;
        if (s.excetoAmigos && VL.amigos && VL.amigos.eAmigo(nome)) return false;
        const tipo = VL.pessoas ? VL.pessoas.tipoDe(nome) : null;
        if (tipo === 2) return !!s.ocultarPets;
        if (tipo === 3 || tipo === 4) return !!s.ocultarBots;
        return !!s.ocultarPessoas;
      }

      // Bloqueado, ou um dos termos no apelido ou no texto da fala.
      function silenciada(fala) {
        if (!fala) return false;
        const autor = chave(fala.autor);
        if (nomes.has(autor)) return true;
        if (ocultaPorTipo(fala.autor, autor)) return true;
        const minimo = ctx.secao().minimoPontos || 0;
        if (minimo > 0 && VL.pessoas) { const p = VL.pessoas.pontosDe(fala.autor); if (p != null && p < minimo) return true; }
        if (!termos.length) return false;
        const texto = chave(fala.texto);
        return termos.some((t) => autor.includes(t) || texto.includes(t));
      }

      function marcar(balao) {
        const fala = jogo.lerFala(balao);
        if (silenciada(fala)) balao.setAttribute(MARCA, '');
        else balao.removeAttribute(MARCA);
      }

      // Também vale para as falas que já estavam na tela.
      function remarcar() {
        document.querySelectorAll(jogo.seletor('balao')).forEach(function (no) {
          marcar(jogo.balaoDe(no) || no);
        });
      }

      function desmarcar() {
        document.querySelectorAll('[' + MARCA + '], [' + MARCA_LINHA + ']').forEach(function (no) { no.removeAttribute(MARCA); no.removeAttribute(MARCA_LINHA); });
      }

      // ---------- listas do jogo ----------
      function temNomeBloqueado(linha) {
        const dono = linha.getAttribute('data-vl-dono');
        if (dono != null) return nomes.has(chave(dono));
        const passos = document.createTreeWalker(linha, 4); // 4 = NodeFilter.SHOW_TEXT
        for (let t = passos.nextNode(); t; t = passos.nextNode()) if (nomes.has(chave(t.nodeValue))) return true;
        return false;
      }
      function marcarLinhas() {
        if (!document.querySelectorAll) return;
        document.querySelectorAll(LINHAS).forEach(function (linha) {
          if (nomes.size && temNomeBloqueado(linha)) { if (!linha.hasAttribute(MARCA_LINHA)) linha.setAttribute(MARCA_LINHA, ''); }
          else if (linha.hasAttribute(MARCA_LINHA)) linha.removeAttribute(MARCA_LINHA);
        });
      }
      // As listas mudam o tempo todo (React): passa de novo no máximo a cada 250 ms, só com alguém bloqueado.
      let relogioLinhas = null;
      if (typeof MutationObserver === 'function' && document.body) {
        const observador = new MutationObserver(function () {
          if (!nomes.size || relogioLinhas) return;
          relogioLinhas = setTimeout(function () { relogioLinhas = null; marcarLinhas(); }, 250);
        });
        observador.observe(document.body, { childList: true, subtree: true, characterData: true });
        ctx.aoParar(function () { observador.disconnect(); clearTimeout(relogioLinhas); });
      }

      function gravarLista(lista) {
        return ctx.alterar('silenciar', { apelidos: lista });
      }

      lerLista();
      aplicarEstilo();
      remarcar();
      marcarLinhas();
      ctx.aoParar(jogo.observarFalas(function (fala) {
        if (fala.el && silenciada(fala)) fala.el.setAttribute(MARCA, '');
      }));
      ctx.aoParar(function () {
        if (removerEstilo) removerEstilo();
        removerEstilo = null;
        desmarcar();
        if (VL.bloqueio && VL.bloqueio.dono === ctx) delete VL.bloqueio;
      });
      ctx.aoConfig(function (secao) {
        if (secao !== 'silenciar') return;
        lerLista();
        aplicarEstilo();
        remarcar();
        marcarLinhas();
        mandarIds();
      });

      // Para os outros módulos (mídia, comunidade, jogos, listas do quarto): saber se alguém está bloqueado.
      VL.bloqueio = { dono: ctx, bloqueado(nome) { return nomes.has(chave(nome)); }, lista() { return [...nomes]; }, bloquear: (n) => bloquear(n), desbloquear: (n) => desbloquear(n) };

      function prefixo() { return VL.comandos ? VL.comandos.inicioDigitado(ctx.secao('comandos').prefixo) : '/'; }
      function semArroba(texto) { return String(texto || '').trim().replace(/^@+/, '').trim(); }
      function bloquear(apelido) {
        if (!apelido) { camada.aviso('Diga quem bloquear. Exemplo: ' + prefixo() + 'bloquear Fulano', { tipo: 'erro' }); return undefined; }
        const eu = VL.pessoas && VL.pessoas.eu();
        if (eu && chave(eu) === chave(apelido)) { camada.aviso('Você não pode bloquear a si mesmo.', { tipo: 'erro' }); return undefined; }
        if (nomes.has(chave(apelido))) { camada.aviso(apelido + ' já está bloqueado.'); return undefined; }
        const lista = (ctx.secao().apelidos || []).concat(apelido);
        if (lista.length > VL.config.LIMITES.silenciados) {
          camada.aviso('A lista já tem o máximo de ' + VL.config.LIMITES.silenciados + ' pessoas bloqueadas.', { tipo: 'erro' });
          return undefined;
        }
        const id = idConhecido(apelido);
        if (id) guardarId(apelido, id);
        return gravarLista(lista).then(function () {
          if (!id) procurarIdsQueFaltam();
          const semAmigos = !ctx.ativo('amigos') ? ' Para o boneco sumir do quarto, ligue também "Amigos e console".' : '';
          camada.aviso(apelido + ' foi bloqueado: some do quarto, do chat e das suas listas, só na sua tela.' + semAmigos + ' Para desfazer: ' + prefixo() + 'desbloquear ' + apelido, { tipo: 'ok' });
        });
      }
      function desbloquear(apelido) {
        const alvo = chave(apelido);
        const lista = ctx.secao().apelidos || [];
        const resto = lista.filter((n) => chave(n) !== alvo);
        if (!alvo || resto.length === lista.length) { camada.aviso('Essa pessoa não está na sua lista de bloqueados.', { tipo: 'erro' }); return undefined; }
        return gravarLista(resto).then(function () { camada.aviso(apelido + ' foi desbloqueado e volta a aparecer.', { tipo: 'ok' }); });
      }

      ctx.comando({
        nome: 'bloquear',
        alvoX: true,
        apelidos: ['silenciar'],
        uso: 'bloquear <apelido>',
        descricao: 'Bloqueia a pessoa só na sua tela: o boneco, as falas, as mensagens e o nome dela somem.',
        executar(pedido) { return bloquear(semArroba(pedido.resto)); },
      });

      ctx.comando({
        nome: 'desbloquear',
        alvoX: true,
        apelidos: ['liberar', 'dessilenciar'],
        uso: 'desbloquear <apelido>',
        descricao: 'Tira a pessoa da sua lista de bloqueados: ela volta a aparecer.',
        executar(pedido) { return desbloquear(semArroba(pedido.resto)); },
      });

      // Janela de bloqueados, no jeito da lista de amigos: apelido e o botão Desbloquear.
      function abrirBloqueados() {
        const el = camada.el;
        const corpo = el('div', { class: 'vl-amigos-lista' });
        function desenhar() {
          const lista = (ctx.secao().apelidos || []).slice().sort((a, b) => String(a).localeCompare(String(b)));
          if (!lista.length) { corpo.replaceChildren(el('p', { class: 'vl-nota', texto: 'Ninguém está bloqueado. Para bloquear, use o item Vagalume › Bloquear no menu da pessoa ou ' + prefixo() + 'bloquear <apelido>.' })); return; }
          corpo.replaceChildren(...lista.map(function (apelido) {
            const visual = visualDe(apelido);
            const foto = el('div', { class: 'vl-amigo-foto', 'data-letra': visual ? '' : String(apelido).slice(0, 1).toUpperCase() });
            if (visual) foto.append(cabeca(visual));
            const tirar = el('button', { type: 'button', class: 'vl-amigo-botao', texto: 'Desbloquear', title: 'Voltar a mostrar ' + apelido });
            tirar.addEventListener('click', function () {
              tirar.disabled = true;
              const resto = (ctx.secao().apelidos || []).filter((n) => chave(n) !== chave(apelido));
              ctx.alterar('silenciar', { apelidos: resto }).then(function () { camada.aviso(apelido + ' foi desbloqueado.'); setTimeout(desenhar, 50); });
            });
            return el('div', { class: 'vl-amigo online' }, [foto, el('div', { class: 'vl-amigo-texto' }, [el('div', { class: 'vl-amigo-nome', texto: apelido }), el('div', { class: 'vl-amigo-missao', texto: 'Some da sua tela: quarto, chat, mensagens e listas' })]), el('div', { class: 'vl-amigo-botoes' }, [tirar])]);
          }));
        }
        desenhar();
        // Rosto de quem ainda não tem visual conhecido: procura a conta na busca de pessoas, uma por vez.
        const semRosto = (ctx.secao().apelidos || []).filter((n) => !visualDe(n)).slice(0, 30);
        if (semRosto.length && VL.pessoas && VL.pessoas.buscarConta) {
          semRosto.reduce(function (cadeia, n) {
            return cadeia.then(function () { return VL.pessoas.buscarConta(n).then(function (conta) { if (conta && conta.visual) visuais.set(chave(n), conta.visual); }, function () {}); });
          }, Promise.resolve()).then(function () { if (corpo.isConnected) desenhar(); });
        }
        camada.dialogo({ titulo: 'Bloqueados', texto: 'Só você deixa de ver essas pessoas; elas continuam vendo você.', conteudo: el('div', { class: 'vl-amigos' }, [corpo]), largo: true });
      }
      const visuais = new Map(); // apelido em minúsculas -> visual achado na busca
      function visualDe(apelido) {
        const k = chave(apelido);
        if (visuais.has(k)) return visuais.get(k);
        const v = VL.pessoas && VL.pessoas.visualDe ? VL.pessoas.visualDe(apelido) : null;
        return v && v.visual ? v.visual : '';
      }
      function cabeca(visual) {
        const img = document.createElement('img');
        img.className = 'vl-amigo-cabeca';
        img.alt = '';
        img.src = 'https://imaging.habblet.city/avatarimage?figure=' + encodeURIComponent(visual) + '&headonly=1&direction=2&head_direction=3';
        return img;
      }

      // Ícone da lista de bloqueados na barra do jogo, à esquerda do botão da lista de amigos (pedido do
      // usuário em 2026-12-18): abre a janela com todos os bloqueados e o botão de desbloquear.
      // Pessoa com a placa de proibido por cima, em pixel art 15 x 15 (fica nítida no dobro, 30 px).
      const PESSOA = ['...kkkkk...', '..kpppppk..', '.kpppppppk.', '.kpppppppk.', '.kpppppppk.', '..kpppppk..', '...kkkkk...',
        '..kkkkkkk..', '.kpppppppk.', 'kpppppppppk', 'kpppppppppk', 'kpppppppppk', 'kkkkkkkkkkk'];
      const PROIBIDO = ['..RRRRR..', '.RrrrrrR.', 'RrrwwwrrR', 'RrwrwwwrR', 'RrwwrwwrR', 'RrwwwrwrR', 'RrrwwwrrR', '.RrrrrrR.', '..RRRRR..'];
      const CORES_ICONE = { k: '#0e1118', p: '#d4dbe8', R: '#5a0808', r: '#e0312f', w: '#ffffff' };
      function svgBloqueados() {
        let r = '';
        const desenhar = (mapa, x0, y0) => mapa.forEach((linha, y) => [...linha].forEach((c, x) => {
          if (CORES_ICONE[c]) r += '<rect x="' + (x + x0) + '" y="' + (y + y0) + '" width="1" height="1" fill="' + CORES_ICONE[c] + '"/>';
        }));
        desenhar(PESSOA, 0, 0);
        desenhar(PROIBIDO, 6, 6);
        return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 15 15" shape-rendering="crispEdges">' + r + '</svg>');
      }
      const tirarEstiloIcone = camada.estiloPagina('bloqueados-icone',
        '.nitro-toolbar .vl-icone-bloqueados { position: relative; width: 32px; height: 32px; flex: none; align-self: center; cursor: pointer; '
        + 'background: url("' + svgBloqueados() + '") center / 30px 30px no-repeat; image-rendering: pixelated; }'
        + '.nitro-toolbar .vl-icone-bloqueados[data-n]::after { content: attr(data-n); position: absolute; right: -3px; top: -3px; min-width: 15px; height: 15px; padding: 0 3px; box-sizing: border-box; '
        + 'border-radius: 8px; background: #e0312f; border: 1px solid #000; color: #fff; font: 700 9px/13px Ubuntu, system-ui, sans-serif; text-align: center; }');
      let icone = null;
      function cuidarDoIcone() {
        if (typeof document.querySelector !== 'function') return;
        const amigos = document.querySelector('.nitro-toolbar .navigation-item.icon-friendall');
        if (!amigos) { if (icone) icone.remove(); return; }
        if (!icone) {
          icone = document.createElement('div');
          icone.className = 'navigation-item vl-icone-bloqueados';
          icone.setAttribute('role', 'button');
          icone.tabIndex = 0;
          icone.addEventListener('click', function (ev) { ev.stopPropagation(); abrirBloqueados(); });
          icone.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); abrirBloqueados(); } });
        }
        const n = (ctx.secao().apelidos || []).length;
        const titulo = 'Bloqueados' + (n ? ' (' + n + ')' : ': ninguém');
        if (icone.title !== titulo) { icone.title = titulo; icone.setAttribute('aria-label', titulo); }
        if (n) icone.dataset.n = n > 99 ? '99+' : String(n); else delete icone.dataset.n;
        if (amigos.previousElementSibling !== icone) amigos.before(icone);
      }
      let iconePendente = false;
      const observarBarra = typeof MutationObserver === 'function' && document.body ? new MutationObserver(function () {
        if (iconePendente) return;
        iconePendente = true;
        setTimeout(function () { iconePendente = false; cuidarDoIcone(); }, 300);
      }) : null;
      if (observarBarra) observarBarra.observe(document.body, { childList: true, subtree: true });
      cuidarDoIcone();
      ctx.aoConfig(function (secao) { if (secao === 'silenciar') cuidarDoIcone(); });
      ctx.aoParar(function () {
        if (observarBarra) observarBarra.disconnect();
        if (icone) icone.remove();
        if (typeof tirarEstiloIcone === 'function') tirarEstiloIcone();
      });
      ctx.comando({
        nome: 'bloqueados',
        apelidos: ['silenciados'],
        uso: 'bloqueados',
        descricao: 'Abre a lista de quem você bloqueou, com o botão de desbloquear.',
        executar() { abrirBloqueados(); },
      });
    },
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
