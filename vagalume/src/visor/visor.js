// Vagalume — navegador do visor: um navegador pequeno por cima do Habblet, com guias, barra de
// endereço e busca, que some e volta com Shift+Tab (pedido do usuário em 2026-12-17, "igual ao Shift+Tab
// da Steam"). Cada site fica num quadro isolado (sandbox), sem acesso ao Habblet nem à extensão. A janela
// em si (posição, minimizar, fechar) é da página do hotel (conteudo/navegador.js), que fala com esta por
// mensagens com o código "t" que ela mesma pôs no endereço.
'use strict';
(function () {
  const N = VL.navegacao;
  const busca = new URLSearchParams(location.search);
  const TOKEN = busca.get('t') || '';
  const ORIGEM_DO_HOTEL = (location.ancestorOrigins && location.ancestorOrigins[0]) || '*';
  const MAX_GUIAS = 8;
  const $ = (id) => document.getElementById(id);
  const faixa = $('guias'), lista = $('lista'), inicio = $('inicio'), aviso = $('aviso'), texto = $('texto'), permitir = $('permitir');
  const campo = $('endereco'), campoBusca = $('busca'), estadoEl = $('estado'), modelo = $('modeloQuadro');
  const btVoltar = $('voltar'), btAvancar = $('avancar'), btRecarregar = $('recarregar'), btNova = $('nova');
  const guias = [];
  let ativa = null, contador = 0, minimizado = false, atalho = busca.get('a') !== '0', motor = 'google', livre = false;

  function falarComHotel(dado) { window.parent.postMessage(dado, ORIGEM_DO_HOTEL); }
  let relogioEstado = 0;
  function dizer(t) { estadoEl.textContent = t; clearTimeout(relogioEstado); relogioEstado = setTimeout(function () { estadoEl.textContent = ''; }, 4000); }

  // ---------- som: o volume é o do próprio site; cada guia pode ser silenciada, como num navegador, e
  // minimizado tudo fica mudo (pedido do usuário em 2026-12-17: sem o volume master) ----------
  const btMudo = $('mudo');
  function enviarVolume(alvo) {
    for (const g of alvo ? [alvo] : guias) {
      if (g.quadro && g.quadro.contentWindow) { try { g.quadro.contentWindow.postMessage({ vagalume: 'volume', valor: minimizado || g.mudo ? 0 : 1, livre }, '*'); } catch (erro) { /* quadro fechado */ } }
    }
  }
  const SVG = 'http://www.w3.org/2000/svg';
  function iconeSom(mudo) {
    const s = document.createElementNS(SVG, 'svg');
    s.setAttribute('viewBox', '0 0 16 16'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('class', 'ico-som');
    for (const d of ['M1.5 6h3l4-3.2v10.4l-4-3.2h-3z', mudo ? 'M11 6l4 4M15 6l-4 4' : 'M11 5.6a3.2 3.2 0 0 1 0 4.8M12.8 3.6a6 6 0 0 1 0 8.8']) {
      const p = document.createElementNS(SVG, 'path'); p.setAttribute('d', d); s.append(p);
    }
    return s;
  }
  function silenciar(g, mudo) {
    g.mudo = !!mudo;
    enviarVolume(g);
    desenharGuia(g);
    if (g === ativa) mostrarMudo();
    dizer(g.mudo ? 'Guia silenciada.' : 'Som da guia de volta.');
  }
  function mostrarMudo() {
    const m = !!(ativa && ativa.mudo);
    btMudo.replaceChildren(iconeSom(m));
    btMudo.title = m ? 'Ativar o som desta guia' : 'Silenciar esta guia';
    btMudo.setAttribute('aria-label', btMudo.title);
    btMudo.setAttribute('aria-pressed', String(m));
  }
  btMudo.addEventListener('click', function () { if (ativa) silenciar(ativa, !ativa.mudo); });
  chrome.storage.local.get('vl.navegadorBusca').then(function (r) {
    if (N.BUSCAS[r['vl.navegadorBusca']]) motor = r['vl.navegadorBusca'];
    desenharMotores();
  }, function () {});

  // Com a permissão de todos os sites, o que o próprio site abre dentro do quadro também funciona; então
  // os cliques em links do mesmo site ficam com o site (troca de página sem recarregar, como num navegador).
  function conferirPermissao() {
    chrome.permissions.contains({ origins: ['https://*/*'] }).then(function (ok) {
      livre = !!ok;
      $('semPermissao').hidden = livre;
      enviarVolume();
    }, function () {});
  }
  if (chrome.permissions.onAdded) chrome.permissions.onAdded.addListener(conferirPermissao);
  if (chrome.permissions.onRemoved) chrome.permissions.onRemoved.addListener(conferirPermissao);
  conferirPermissao();
  function pedirTodos(depois) {
    chrome.permissions.request({ origins: ['https://*/*'] }).then(function (ok) {
      if (ok) { conferirPermissao(); if (depois) depois(); } else dizer('Sem a permissão, use Abrir em janela.');
    }, function () {
      // Fora de um clique direto o Chrome pode recusar: pede pela janelinha da extensão.
      chrome.runtime.sendMessage({ tipo: 'link:permitir', url: (ativa && ativa.url) || 'https://www.google.com/' });
      dizer('Responda na janelinha que abriu e abra o site de novo.');
    });
  }
  $('permitirTodos').addEventListener('click', function () { pedirTodos(); });

  // ---------- guias ----------
  function elementoGuia(g) {
    const icone = document.createElement('img'); icone.className = 'icone'; icone.alt = ''; icone.hidden = true;
    const letra = document.createElement('span'); letra.className = 'letra'; letra.setAttribute('aria-hidden', 'true');
    const titulo = document.createElement('span'); titulo.className = 'titulo';
    const som = document.createElement('button'); som.type = 'button'; som.className = 'som-guia'; som.hidden = true;
    const x = document.createElement('button'); x.type = 'button'; x.className = 'x'; x.textContent = '✕'; x.title = 'Fechar guia'; x.setAttribute('aria-label', 'Fechar guia');
    icone.addEventListener('error', function () { icone.hidden = true; letra.hidden = false; });
    icone.addEventListener('load', function () { letra.hidden = true; icone.hidden = false; });
    const no = document.createElement('div');
    no.className = 'guia'; no.setAttribute('role', 'tab'); no.tabIndex = 0;
    no.append(icone, letra, titulo, som, x);
    x.addEventListener('click', function (ev) { ev.stopPropagation(); fecharGuia(g); });
    som.addEventListener('click', function (ev) { ev.stopPropagation(); silenciar(g, !g.mudo); });
    no.addEventListener('click', function () { ativar(g); });
    no.addEventListener('auxclick', function (ev) { if (ev.button === 1) { ev.preventDefault(); fecharGuia(g); } });
    no.addEventListener('mousedown', function (ev) { if (ev.button === 1) ev.preventDefault(); }); // sem a rolagem do botão do meio
    no.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); ativar(g); } });
    g.partes = { icone, letra, titulo, som };
    return no;
  }
  function desenharGuia(g) {
    const p = g.partes;
    const nome = g.estado === 'inicio' ? 'Nova guia' : (g.titulo || N.rotulo(g.url) || 'Carregando…');
    p.titulo.textContent = nome;
    g.el.title = g.url ? nome + '\n' + g.url : nome;
    p.letra.textContent = g.estado === 'inicio' ? '+' : (N.rotulo(g.url) || '?').charAt(0).toUpperCase();
    if (g.icone && p.icone.getAttribute('src') !== g.icone) { p.icone.src = g.icone; }
    else if (!g.icone) { p.icone.removeAttribute('src'); p.icone.hidden = true; p.letra.hidden = false; }
    const somVisivel = g.mudo || g.somAte > Date.now();
    g.tocandoVisto = somVisivel;
    p.som.hidden = !somVisivel;
    if (somVisivel && p.som.dataset.mudo !== String(g.mudo)) { p.som.dataset.mudo = String(g.mudo); p.som.replaceChildren(iconeSom(g.mudo)); }
    p.som.classList.toggle('mudo', g.mudo);
    p.som.title = g.mudo ? 'Ativar o som desta guia' : 'Silenciar esta guia';
    p.som.setAttribute('aria-label', p.som.title);
    g.el.classList.toggle('ativa', g === ativa);
    g.el.classList.toggle('carregando', g.estado === 'preparando');
    g.el.setAttribute('aria-selected', String(g === ativa));
  }
  function novaGuia(url, opcoes) {
    const o = opcoes || {};
    if (guias.length >= MAX_GUIAS) { dizer('Máximo de ' + MAX_GUIAS + ' guias. Feche uma para abrir outra.'); return null; }
    const g = { id: ++contador, url: '', titulo: '', icone: '', quadro: null, hist: [], fut: [], estado: 'inicio', msg: '', esperando: false, pedido: 0, mudo: false, somAte: 0 };
    g.el = elementoGuia(g);
    guias.push(g);
    lista.appendChild(g.el);
    if (url) ir(g, url, false);
    desenharGuia(g);
    if (o.ativar !== false || !ativa) ativar(g);
    btNova.disabled = guias.length >= MAX_GUIAS;
    return g;
  }
  function ativar(g) {
    ativa = g;
    for (const outra of guias) desenharGuia(outra);
    mostrar();
    atualizarBarra(true);
    if (!minimizado) focarAtiva();
  }
  function focarAtiva() {
    if (!ativa) return;
    if (ativa.estado === 'inicio') campoBusca.focus();
    else if (ativa.estado === 'site' && ativa.quadro) ativa.quadro.focus();
  }
  function fecharGuia(g) {
    const i = guias.indexOf(g);
    if (i < 0) return;
    g.pedido++;
    if (g.quadro) { descarregar(g); g.quadro.remove(); }
    g.el.remove();
    guias.splice(i, 1);
    btNova.disabled = guias.length >= MAX_GUIAS;
    if (!guias.length) { falarComHotel({ vagalume: 'visor:fechar' }); return; }
    if (ativa === g) ativar(guias[Math.min(i, guias.length - 1)]);
  }
  btNova.addEventListener('click', function () { novaGuia(''); });

  function mostrar() {
    for (const g of guias) if (g.quadro) g.quadro.hidden = !(g === ativa && g.estado === 'site');
    const e = ativa ? ativa.estado : 'inicio';
    inicio.hidden = e !== 'inicio';
    aviso.hidden = !(e === 'preparando' || e === 'permissao' || e === 'erro');
    if (aviso.hidden) return;
    permitir.hidden = e !== 'permissao';
    if (e === 'permissao') texto.textContent = 'Para mostrar ' + (ativa.dominio || N.rotulo(ativa.url)) + ' aqui dentro, o Vagalume precisa da sua permissão. Permita uma vez e todos os links abrem aqui, inclusive os que passam por outro site no caminho. Os bloqueios de quadro saem só neste navegador; o site numa aba normal não muda.';
    else texto.textContent = ativa.msg || 'Preparando…';
  }
  function atualizarBarra(forcar) {
    if (forcar || document.activeElement !== campo) campo.value = ativa && ativa.estado !== 'inicio' ? ativa.url : '';
    btVoltar.disabled = !ativa || !ativa.hist.length;
    btAvancar.disabled = !ativa || !ativa.fut.length;
    btRecarregar.disabled = !ativa || !ativa.url;
    $('janela').disabled = $('aba').disabled = !ativa || !ativa.url;
    mostrarMudo();
  }

  // ---------- navegação ----------
  // Página antiga sai na hora (som de uma página só; relato de 2026-11-15), antes de a nova carregar ou de
  // pedir permissão. O replace não deixa as páginas no histórico da aba do hotel.
  function descarregar(g) {
    if (!g.quadro) return;
    try { g.quadro.contentWindow.location.replace('about:blank'); } catch (erro) { g.quadro.src = 'about:blank'; }
  }
  function ir(g, url, comHistorico) {
    let u;
    try { u = new URL(url); } catch (erro) { return; }
    if (u.protocol === 'http:') u.protocol = 'https:';
    if (u.protocol !== 'https:') return;
    if (comHistorico !== false && g.url && g.estado !== 'inicio') { g.hist.push(g.url); if (g.hist.length > 50) g.hist.shift(); g.fut = []; }
    g.url = u.href;
    g.titulo = '';
    g.icone = '';
    g.somAte = 0;
    g.esperando = true;
    g.estado = 'preparando';
    g.msg = 'Abrindo ' + N.rotulo(g.url) + '…';
    descarregar(g);
    desenharGuia(g);
    if (g === ativa) { mostrar(); atualizarBarra(true); }
    const pedido = ++g.pedido;
    chrome.runtime.sendMessage({ tipo: 'visor:preparar', url: g.url }).then(function (r) {
      if (pedido !== g.pedido || !guias.includes(g)) return;
      if (r && r.ok) { mostrarSite(g); return; }
      if (r && r.erro === 'sem-permissao') { g.estado = 'permissao'; g.dominio = r.dominio; }
      else { g.estado = 'erro'; g.msg = 'Não deu para abrir este endereço aqui. Use Abrir em janela.'; }
      desenharGuia(g);
      if (g === ativa) mostrar();
    }, function () {
      if (pedido !== g.pedido) return;
      g.estado = 'erro'; g.msg = 'Não deu para falar com a extensão. Recarregue o hotel.';
      desenharGuia(g);
      if (g === ativa) mostrar();
    });
  }
  function mostrarSite(g) {
    if (!g.quadro) {
      const q = modelo.content.firstElementChild.cloneNode(true);
      q.addEventListener('load', function () { enviarVolume(g); setTimeout(function () { enviarVolume(g); }, 600); setTimeout(function () { enviarVolume(g); }, 2000); });
      $('conteudo').appendChild(q);
      g.quadro = q;
      q.src = g.url;
    } else {
      try { g.quadro.contentWindow.location.replace(g.url); } catch (erro) { g.quadro.src = g.url; }
    }
    g.estado = 'site';
    desenharGuia(g);
    if (g === ativa) { mostrar(); if (!minimizado && document.activeElement !== campo) g.quadro.focus(); }
  }
  function navegar(textoDigitado) {
    const url = N.endereco(textoDigitado, motor);
    if (!url) return;
    if (!ativa) { novaGuia(url); return; }
    ir(ativa, url, true);
    if (ativa.quadro) ativa.quadro.focus();
  }
  $('formEndereco').addEventListener('submit', function (ev) { ev.preventDefault(); campo.blur(); navegar(campo.value); });
  $('formBusca').addEventListener('submit', function (ev) { ev.preventDefault(); navegar(campoBusca.value); campoBusca.value = ''; });
  campo.addEventListener('focus', function () { campo.select(); });
  btVoltar.addEventListener('click', function () {
    const g = ativa;
    if (!g || !g.hist.length) return;
    g.fut.push(g.url);
    ir(g, g.hist.pop(), false);
  });
  btAvancar.addEventListener('click', function () {
    const g = ativa;
    if (!g || !g.fut.length) return;
    g.hist.push(g.url);
    ir(g, g.fut.pop(), false);
  });
  btRecarregar.addEventListener('click', function () { if (ativa && ativa.url) ir(ativa, ativa.url, false); });
  permitir.addEventListener('click', function () { const g = ativa; pedirTodos(function () { if (g && g.url) ir(g, g.url, false); }); });
  $('aba').addEventListener('click', function () { if (ativa && ativa.url) window.open(ativa.url, '_blank', 'noopener,noreferrer'); });
  $('janela').addEventListener('click', function () {
    if (!ativa || !ativa.url) return;
    const l = Math.min(960, Math.max(480, screen.availWidth - 80));
    const a = Math.min(600, Math.max(400, screen.availHeight - 80));
    window.open(ativa.url, 'vl-missao', 'popup=yes,noopener,noreferrer,width=' + l + ',height=' + a + ',left=' + Math.round((screen.availWidth - l) / 2) + ',top=' + Math.round((screen.availHeight - a) / 2));
  });

  // ---------- página de nova guia ----------
  function desenharMotores() {
    const caixa = $('motores');
    caixa.replaceChildren();
    const r = document.createElement('span'); r.textContent = 'Buscar com';
    caixa.append(r);
    for (const id of Object.keys(N.BUSCAS)) {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = N.BUSCAS[id].nome; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(id === motor));
      b.addEventListener('click', function () { motor = id; chrome.storage.local.set({ 'vl.navegadorBusca': id }).catch(function () {}); desenharMotores(); campoBusca.focus(); });
      caixa.append(b);
    }
    const dica = 'Pesquise no ' + N.BUSCAS[motor].nome + ' ou digite um endereço';
    campo.placeholder = dica; campoBusca.placeholder = dica;
  }
  (function desenharAtalhos() {
    const caixa = $('atalhos');
    for (const a of N.ATALHOS) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'atalho'; b.title = a.url;
      const bola = document.createElement('span'); bola.className = 'bola'; bola.style.background = a.cor; bola.textContent = a.letra;
      const nome = document.createElement('span'); nome.className = 'nome'; nome.textContent = a.nome;
      b.append(bola, nome);
      b.addEventListener('click', function () { if (ativa) ir(ativa, a.url, true); else novaGuia(a.url); });
      caixa.append(b);
    }
  })();
  desenharMotores();

  // ---------- mensagens dos sites (src/principal/volume.js) ----------
  function guiaDoQuadro(janela) { return guias.find((g) => g.quadro && g.quadro.contentWindow === janela) || null; }
  // Mensagem de um quadro dentro do site (player embutido): sobe até achar a guia.
  function guiaDaFonte(janela) {
    for (let w = janela, i = 0; w && i < 6; i++) {
      const g = guiaDoQuadro(w);
      if (g) return g;
      let pai = null;
      try { pai = w.parent; } catch (erro) { return null; }
      if (!pai || pai === w) return null;
      w = pai;
    }
    return null;
  }
  // Página nova ou troca de endereço dentro do site: guarda no histórico da guia (o "inicio" logo depois de
  // um pedido da guia substitui o endereço pedido, como num redirecionamento) e mostra título e ícone.
  function relato(g, d) {
    if (g.estado !== 'site') return; // a página anterior ainda falando depois de trocar de endereço
    let url;
    try { url = new URL(String(d.url)).href; } catch (erro) { return; }
    if (!/^https:/.test(url)) return;
    // Página que chega logo depois de outra (até 1,5 s) é redirecionamento do próprio site, como o Bing faz
    // ao abrir uma busca: substitui em vez de criar um Voltar que só pula de volta.
    const agora = Date.now();
    const redirecionou = d.modo === 'inicio' && agora - (g.ultimoInicio || 0) < 1500;
    if (url !== g.url) {
      if (d.modo === 'push' || (d.modo === 'inicio' && !g.esperando && !d.substituiu && !redirecionou)) { g.hist.push(g.url); if (g.hist.length > 50) g.hist.shift(); g.fut = []; }
      g.url = url;
    }
    if (d.modo === 'inicio') { g.esperando = false; g.ultimoInicio = agora; enviarVolume(g); }
    const titulo = typeof d.titulo === 'string' ? d.titulo.trim().slice(0, 120) : '';
    if (titulo || d.modo === 'inicio') g.titulo = titulo;
    const icone = N.iconeValido(d.icone);
    if (icone || d.modo === 'inicio') g.icone = icone;
    desenharGuia(g);
    if (g === ativa) atualizarBarra();
  }
  window.addEventListener('message', function (ev) {
    const d = ev.data;
    if (!d || typeof d.vagalume !== 'string') return;
    // Da página do hotel (com o código desta janela).
    if (ev.source === window.parent) {
      if (!TOKEN || d.t !== TOKEN) return;
      if (d.vagalume === 'nav:aba') novaGuia(typeof d.url === 'string' ? d.url : '');
      else if (d.vagalume === 'nav:estado') {
        if (typeof d.atalho === 'boolean') { atalho = d.atalho; $('dicaAtalho').hidden = $('minimizar').hidden = !atalho; }
        if (typeof d.minimizado === 'boolean' && d.minimizado !== minimizado) {
          minimizado = d.minimizado;
          enviarVolume();
          if (!minimizado) focarAtiva();
        }
      }
      return;
    }
    if (d.vagalume === 'visor:atalho') { if (guiaDaFonte(ev.source)) falarComHotel({ vagalume: 'visor:atalho' }); return; }
    // O site (ou um player dentro dele) avisa que está tocando: a guia mostra o alto-falante, como no Chrome.
    if (d.vagalume === 'visor:som') {
      const gs = guiaDaFonte(ev.source);
      if (!gs) return;
      gs.somAte = d.tocando ? Date.now() + 3500 : 0;
      desenharGuia(gs);
      return;
    }
    const g = guiaDoQuadro(ev.source);
    if (!g) return;
    if (d.vagalume === 'visor:pagina') relato(g, d);
    else if (d.vagalume === 'visor:abrir' && typeof d.url === 'string') {
      if (d.nova) novaGuia(d.url, { ativar: !d.fundo });
      else ir(g, d.url, true);
    }
  });

  // ---------- janela: minimizar, fechar, arrastar, teclas ----------
  $('minimizar').addEventListener('click', function () { falarComHotel({ vagalume: 'visor:minimizar' }); });
  $('fechar').addEventListener('click', function () { falarComHotel({ vagalume: 'visor:fechar' }); });
  // Arrastar pela faixa das guias (fora das guias e dos botões). A página do hotel move a janela; a conta é
  // pela tela inteira (screenX), que não muda quando a janela anda debaixo do ponteiro.
  let arrasto = null;
  faixa.addEventListener('pointerdown', function (ev) {
    if (ev.button !== 0 || (ev.target.closest && ev.target.closest('.guia, button, input'))) return;
    arrasto = { id: ev.pointerId, x: ev.screenX, y: ev.screenY };
    try { faixa.setPointerCapture(ev.pointerId); } catch (erro) { /* sem captura */ }
    falarComHotel({ vagalume: 'visor:mover', fase: 'inicio' });
    ev.preventDefault();
  });
  faixa.addEventListener('pointermove', function (ev) {
    if (!arrasto || ev.pointerId !== arrasto.id) return;
    falarComHotel({ vagalume: 'visor:mover', fase: 'mover', dx: ev.screenX - arrasto.x, dy: ev.screenY - arrasto.y });
  });
  function soltar(ev) {
    if (!arrasto || ev.pointerId !== arrasto.id) return;
    falarComHotel({ vagalume: 'visor:mover', fase: 'fim', dx: ev.screenX - arrasto.x, dy: ev.screenY - arrasto.y });
    arrasto = null;
  }
  faixa.addEventListener('pointerup', soltar);
  faixa.addEventListener('pointercancel', soltar);
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Tab' && ev.shiftKey && !ev.ctrlKey && !ev.altKey && !ev.metaKey && atalho) {
      ev.preventDefault();
      if (!ev.repeat) falarComHotel({ vagalume: 'visor:atalho' });
      return;
    }
    if (ev.key === 'Escape') {
      if (ev.target === campo) { campo.value = ativa && ativa.estado !== 'inicio' ? ativa.url : ''; campo.blur(); ev.preventDefault(); return; }
      if (atalho) falarComHotel({ vagalume: 'visor:minimizar' });
    }
  });
  window.addEventListener('pagehide', function () { for (const g of guias) descarregar(g); });
  // O alto-falante some quando o site para de avisar que está tocando.
  setInterval(function () {
    const agora = Date.now();
    for (const g of guias) if ((g.mudo || g.somAte > agora) !== g.tocandoVisto) desenharGuia(g);
  }, 1000);

  // Começa com o link que abriu o navegador, ou com a página de nova guia (Shift+Tab sem link).
  if (!atalho) $('dicaAtalho').hidden = $('minimizar').hidden = true;
  novaGuia(busca.get('u') || '');
  falarComHotel({ vagalume: 'visor:pronto' });
})();
