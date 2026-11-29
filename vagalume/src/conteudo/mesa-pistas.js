// Vagalume — Duelo de Pistas na mesa de jogos (regras e bots em core/pistas.js).
// Tela no jeito do hotel (como o ZERA!): fonte de pixel, contornos pretos, cartas de papel, os dois times nos lados.
(function (raiz) {
  'use strict';
  const VL = raiz.VL;
  if (!VL || !VL.mesa || !VL.pistas || !VL.camada) return;
  const P = VL.pistas;
  const el = VL.camada.el;
  const NOME = { lima: 'Time Lima', rosa: 'Time Rosa' };
  const PIXEL = "Goldfish, Volter, 'Ubuntu', system-ui, sans-serif";
  const CONTORNO = '2px 0 #000, -2px 0 #000, 0 2px #000, 0 -2px #000, 2px 2px #000, -2px -2px #000, 2px -2px #000, -2px 2px #000';
  const CSS = `
  .vl-dp { display: grid; gap: 10px; font-family: ${PIXEL}; color: #fff; }
  .vl-dp-topo { display: grid; grid-template-columns: 1fr auto 1fr; gap: 10px; align-items: stretch; }
  .vl-dp-time { position: relative; padding: 8px 12px 9px; border-radius: 8px; border: 2px solid #000; box-shadow: inset 0 0 0 2px rgba(255,255,255,.12), 0 3px 0 #000; min-width: 0; }
  .vl-dp-time.lima { background: linear-gradient(#7fae1e, #557812); } .vl-dp-time.rosa { background: linear-gradient(#e04d92, #9e2a63); text-align: right; }
  .vl-dp-time.vez { box-shadow: inset 0 0 0 2px rgba(255,255,255,.3), 0 3px 0 #000, 0 0 0 4px #ffcc00; }
  .vl-dp-time h4 { margin: 0; font: 700 17px/1 ${PIXEL}; text-shadow: 0 2px 0 rgba(0,0,0,.45); }
  .vl-dp-time .faltam { font: 700 34px/1 ${PIXEL}; color: #fff; text-shadow: ${CONTORNO}; margin: 4px 0 2px; }
  .vl-dp-time .faltam small { font-size: 13px; color: #fff; text-shadow: 0 2px 0 rgba(0,0,0,.45); margin-left: 4px; }
  .vl-dp-time ul { list-style: none; margin: 4px 0 0; padding: 0; display: flex; flex-wrap: wrap; gap: 4px; }
  .vl-dp-time.rosa ul { justify-content: flex-end; }
  .vl-dp-time li { padding: 2px 6px; border-radius: 4px; background: rgba(0,0,0,.28); font: 12px/1.2 system-ui, sans-serif; white-space: nowrap; }
  .vl-dp-time li.eu { background: rgba(255,255,255,.28); font-weight: 700; }
  .vl-dp-meio { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; min-width: 150px; }
  .vl-dp-relogio { padding: 5px 10px 6px; border-radius: 6px; border: 2px solid #000; background: linear-gradient(#5b616b, #3e434b); font: 700 15px/1 ${PIXEL}; box-shadow: 0 2px 0 #000; }
  .vl-dp-relogio.pouco { background: linear-gradient(#e2564f, #a3221c); }
  .vl-dp-voce { font-size: 12px; color: #cfe0ef; text-align: center; font-family: system-ui, sans-serif; }
  .vl-dp-pista { position: relative; margin: 0 auto; padding: 10px 18px 11px; min-width: 260px; text-align: center; border-radius: 8px; border: 2px solid #000; background: #fff; color: #1d1d1d; box-shadow: inset 0 -4px 0 #dadada, 0 3px 0 #000; font: 700 15px/1.3 system-ui, sans-serif; }
  .vl-dp-pista b { display: block; font: 700 26px/1.1 ${PIXEL}; letter-spacing: 1px; text-transform: uppercase; color: #000; }
  .vl-dp-pista .n { display: inline-block; margin-left: 8px; padding: 0 9px 2px; border-radius: 6px; border: 2px solid #000; background: #ffcc00; font: 700 22px/1.2 ${PIXEL}; }
  .vl-dp-pista.lima { box-shadow: inset 0 -4px 0 #b9dc2e, 0 3px 0 #000; } .vl-dp-pista.rosa { box-shadow: inset 0 -4px 0 #ea5a9e, 0 3px 0 #000; }
  .vl-dp-grade { display: grid; grid-template-columns: repeat(5, 1fr); gap: 7px; }
  .vl-dp-carta { all: unset; position: relative; box-sizing: border-box; min-height: 58px; padding: 6px 4px 8px; border-radius: 6px; text-align: center; display: grid; place-items: center;
    font: 700 14px/1.1 ${PIXEL}; text-transform: uppercase; letter-spacing: .4px; background: linear-gradient(#fbf6e6, #e6dcc0); color: #2a2418; border: 2px solid #000;
    box-shadow: inset 0 -4px 0 rgba(0,0,0,.12), 0 3px 0 #000; cursor: default; overflow-wrap: anywhere; transition: transform .12s; }
  .vl-dp-carta.pode { cursor: pointer; } .vl-dp-carta.pode:hover { transform: translateY(-3px); box-shadow: inset 0 -4px 0 rgba(0,0,0,.12), 0 6px 0 #000, 0 0 0 3px #ffcc00; }
  .vl-dp-carta.t-lima:not(.aberta) { box-shadow: inset 0 -7px 0 #8fc21b, 0 3px 0 #000; } .vl-dp-carta.t-rosa:not(.aberta) { box-shadow: inset 0 -7px 0 #e04d92, 0 3px 0 #000; }
  .vl-dp-carta.t-neutra:not(.aberta) { box-shadow: inset 0 -7px 0 #b7a98a, 0 3px 0 #000; } .vl-dp-carta.t-bomba:not(.aberta) { box-shadow: inset 0 -7px 0 #111, 0 3px 0 #000; background: linear-gradient(#d9d2bd, #bdb397); }
  .vl-dp-carta.aberta { color: #fff; text-shadow: 0 2px 0 rgba(0,0,0,.45); }
  .vl-dp-carta.aberta.t-lima { background: linear-gradient(#a6d33a, #6f9a14); } .vl-dp-carta.aberta.t-rosa { background: linear-gradient(#f07ab2, #c13a7c); }
  .vl-dp-carta.aberta.t-neutra { background: linear-gradient(#c9bc9c, #9c8f72); } .vl-dp-carta.aberta.t-bomba { background: linear-gradient(#3a3a3a, #111); color: #ff6b6b; }
  .vl-dp-carta .por { position: absolute; left: 4px; right: 4px; bottom: 2px; font: 10px/1 system-ui, sans-serif; text-transform: none; letter-spacing: 0; opacity: .85; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .vl-dp-carta .marcas { position: absolute; top: -8px; right: -6px; display: flex; gap: 2px; }
  .vl-dp-carta .marcas i { font-style: normal; padding: 1px 5px; border-radius: 9px; border: 2px solid #000; background: #ffcc00; color: #000; font: 700 10px/1.2 system-ui, sans-serif; text-transform: none; text-shadow: none; }
  .vl-dp-carta .pin { position: absolute; top: 2px; left: 3px; width: 18px; height: 18px; border: 0; padding: 0; border-radius: 4px; background: transparent; cursor: pointer; font-size: 12px; opacity: 0; }
  .vl-dp-carta.pode:hover .pin, .vl-dp-carta .pin:focus-visible { opacity: .8; }
  .vl-dp-barra { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; justify-content: center; }
  .vl-dp-barra b { font: 700 16px ${PIXEL}; }
  .vl-dp-barra input { padding: 9px 11px; border-radius: 6px; border: 2px solid #000; background: #fff; color: #111; font: 16px system-ui, sans-serif; box-shadow: inset 0 3px 0 #d6d6d6; outline: none; }
  .vl-dp-barra input.ruim { background: #ffe1df; box-shadow: inset 0 3px 0 #f0b8b4, 0 0 0 3px #e5484d; }
  .vl-dp-num { display: flex; align-items: center; gap: 4px; }
  .vl-dp-num span { min-width: 30px; text-align: center; font: 700 22px ${PIXEL}; }
  .vl-dp-erro { flex-basis: 100%; text-align: center; color: #ffb4ae; font: 13px system-ui, sans-serif; }
  .vl-dp-nota { flex-basis: 100%; text-align: center; color: #bcd0e2; font: 12px/1.35 system-ui, sans-serif; }
  .vl-dp-hist { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .vl-dp-hist section { padding: 8px 10px; border-radius: 8px; border: 2px solid #000; background: rgba(0,0,0,.25); min-height: 34px; }
  .vl-dp-hist h5 { margin: 0 0 4px; font: 700 13px ${PIXEL}; } .vl-dp-hist section.lima h5 { color: #b9e04a; } .vl-dp-hist section.rosa h5 { color: #ff8ec4; }
  .vl-dp-hist p { margin: 2px 0; font: 12px/1.35 system-ui, sans-serif; color: #dfe7ef; }
  .vl-dp-hist p b { text-transform: uppercase; } .vl-dp-hist p .ok { color: #b9e04a; } .vl-dp-hist p .ruim { color: #ffb4ae; } .vl-dp-hist p .neutra { color: #cfc4a8; }
  @media (max-width: 700px) { .vl-dp-topo { grid-template-columns: 1fr 1fr; } .vl-dp-meio { grid-column: 1 / -1; order: 3; } .vl-dp-carta { font-size: 12px; min-height: 50px; } }
  `;
  VL.mesa.registrar('pistas', {
    nome: 'Duelo de Pistas', glifo: '🕵', min: 4, minPessoas: 1, max: 10,
    texto: 'Dois times e 25 palavras. O mestre de cada time sabe quais são do time e dá uma pista de uma palavra e um número; o time adivinha. Cuidado com a bomba! De 4 a 10 jogadores; com bots dá para jogar sozinho para testar.',
    fatos: ['4 a 10 jogadores', 'Bots para testar', 'Pistas e chat sem as palavras da mesa'],
    opcoes: [
      { id: 'mestres', rotulo: 'Mestres', valores: [['pessoas', 'Pessoas'], ['bots', 'Bots']], padrao: 'pessoas' },
      { id: 'tempo', rotulo: 'Tempo por vez', valores: [['0', 'Sem tempo'], ['90', '90 s'], ['60', '60 s']], padrao: '0' },
    ],
    bots: [['normal', 'Bot']],
    maxBots: 9,
    notaBots: 'Os times se formam alternando a ordem da mesa. Com "Mestres: Bots", o bot de cada time dá as pistas e você adivinha; com "Pessoas", você dá as pistas e os bots adivinham.',
    nova: (jogadores, op) => P.nova(jogadores, { mestres: op && op.mestres, tempo: Number(op && op.tempo) || 0 }),
    aplicar: (e, nome, a) => P.aplicar(e, nome, a),
    tick: (e) => P.tick(e),
    sair: (e, nome) => P.sair(e, nome),
    // Ninguém fala no chat uma palavra da mesa (quem joga, quem é mestre e quem assiste).
    chatProibido: (e, texto) => P.chatProibido(e && e.cartas, texto),
    fim: (e) => (e.fim ? { ordem: e.fim.ordem, texto: NOME[e.fim.time] + ' venceu' + (e.fim.motivo === 'bomba' ? ': o outro time abriu a bomba!' : e.fim.motivo === 'saiu' ? ' (o outro time saiu).' : '!') } : null),
    visao: (e, nome) => P.visao(e, nome),
    montar(api) {
      const raizEl = el('div', { class: 'vl-dp' }, [el('style', { texto: CSS })]);
      const topo = el('div', { class: 'vl-dp-topo' });
      const pista = el('div', { class: 'vl-dp-pista', role: 'status', 'aria-live': 'polite' });
      const grade = el('div', { class: 'vl-dp-grade' });
      const barra = el('div', { class: 'vl-dp-barra' });
      const hist = el('div', { class: 'vl-dp-hist', 'aria-label': 'Pistas dadas' });
      raizEl.append(topo, pista, grade, barra, hist);
      // Campo da pista: avisa na hora se a palavra é da mesa (o anfitrião também recusa).
      const palavra = el('input', { type: 'text', maxlength: '24', placeholder: 'Pista (uma palavra)', 'aria-label': 'Pista' });
      const erro = el('span', { class: 'vl-dp-erro', role: 'alert' });
      let numero = 1;
      const numeroEl = el('span', { texto: '1' });
      const mudarNumero = (d) => { numero = Math.max(0, Math.min(9, numero + d)); numeroEl.textContent = String(numero); };
      const num = el('div', { class: 'vl-dp-num', role: 'group', 'aria-label': 'Quantas palavras' }, [
        el('button', { type: 'button', class: 'vl-jg-botao discreto', 'aria-label': 'Menos', texto: '−', onclick() { mudarNumero(-1); } }), numeroEl,
        el('button', { type: 'button', class: 'vl-jg-botao discreto', 'aria-label': 'Mais', texto: '+', onclick() { mudarNumero(1); } }),
      ]);
      const darBotao = el('button', { type: 'button', class: 'vl-jg-botao forte', texto: 'Dar pista', onclick: darPista });
      let v = null;
      function conferir() {
        const x = palavra.value.trim(), proibida = x && v ? P.pistaProibida(v.cartas, x) : null;
        const forma = x && !/^[a-zà-ú-]{2,24}$/i.test(x);
        erro.textContent = proibida ? '“' + x + '” não vale: é (ou contém) “' + proibida.toUpperCase() + '”, que está na mesa.' : forma ? 'Uma palavra só, sem espaço nem número.' : '';
        palavra.classList.toggle('ruim', !!(proibida || forma));
        darBotao.disabled = !x || !!proibida || forma;
      }
      palavra.addEventListener('input', conferir);
      palavra.addEventListener('keydown', (ev) => { ev.stopPropagation(); if (ev.key === 'Enter' && !darBotao.disabled) darPista(); });
      function darPista() { conferir(); if (darBotao.disabled) return; api.agir({ tipo: 'pista', palavra: palavra.value.trim(), n: numero }); palavra.value = ''; conferir(); }
      const relogio = el('span', { class: 'vl-dp-relogio', hidden: true });
      let faltaAte = null, tique = null;
      function pintarRelogio() {
        if (!faltaAte || !raizEl.isConnected || (v && v.fim)) { relogio.hidden = true; return; }
        const s = Math.max(0, Math.ceil((faltaAte - Date.now()) / 1000));
        relogio.hidden = false; relogio.textContent = '⏱ ' + s + ' s'; relogio.classList.toggle('pouco', s <= 10);
      }
      const marcaDe = (n) => String(n).slice(0, 3);
      return {
        el: raizEl,
        atualizar(nova) {
          v = nova;
          if (!v) return;
          const assistindo = api.assistindo && api.assistindo();
          const minhaVez = v.time === v.vez && !v.fim && !assistindo;
          const souAdivinho = minhaVez && (!v.mestre || v.sozinho);
          const time = (t) => el('div', { class: 'vl-dp-time ' + t + (v.vez === t && !v.fim ? ' vez' : '') }, [
            el('h4', { texto: NOME[t] + (v.vez === t && !v.fim ? ' · na vez' : '') }),
            el('div', { class: 'faltam' }, [String(v.faltam[t]), el('small', { texto: 'faltam' })]),
            el('ul', null, Object.keys(v.times).filter((n) => v.times[n] === t).map((n) => el('li', { class: n === api.eu ? 'eu' : null, texto: (v.mestres[t] === n ? '🕵 ' : '') + (v.bots.includes(n) ? '🤖 ' : '') + n }))),
          ]);
          faltaAte = v.falta != null ? Date.now() + v.falta : null;
          if (!tique && v.tempo) tique = setInterval(function () { if (!raizEl.isConnected) { clearInterval(tique); tique = null; return; } pintarRelogio(); }, 250);
          pintarRelogio();
          topo.replaceChildren(time('lima'), el('div', { class: 'vl-dp-meio' }, [relogio,
            el('span', { class: 'vl-dp-voce', texto: assistindo ? 'Assistindo' : v.time ? 'Você: ' + NOME[v.time] + (v.mestre ? ' · mestre' : ' · adivinha') : '' })]), time('rosa'));
          pista.className = 'vl-dp-pista' + (v.pista && !v.fim ? ' ' + v.vez : '');
          if (v.fim) pista.replaceChildren(el('b', { texto: NOME[v.fim.time] + ' venceu!' }), v.fim.motivo === 'bomba' ? 'O outro time abriu a bomba.' : v.fim.motivo === 'saiu' ? 'O outro time saiu.' : 'Abriu todas as suas palavras.');
          else if (v.fase === 'pista') pista.replaceChildren(el('b', { texto: '…' }), minhaVez && v.mestre ? 'Sua vez de dar a pista.' : 'Esperando a pista do mestre do ' + NOME[v.vez] + (v.bots.includes(v.mestres[v.vez]) ? ' (bot)' : '') + '.');
          else pista.replaceChildren(el('b', null, ['“' + v.pista.palavra + '”', el('span', { class: 'n', texto: String(v.pista.n) })]),
            NOME[v.vez] + (v.pista.n === 0 ? ': quantos palpites quiser' : ': ' + v.restam + ' palpite(s)'));
          grade.replaceChildren(...v.cartas.map(function (c, i) {
            const pode = souAdivinho && v.fase === 'palpite' && !c.aberta;
            const marcas = (v.marcas && v.marcas[i]) || [];
            return el('div', {
              role: 'button', tabindex: pode ? '0' : '-1', class: 'vl-dp-carta' + (c.tipo ? ' t-' + c.tipo : '') + (c.aberta ? ' aberta' : '') + (pode ? ' pode' : ''),
              'aria-label': c.p + (c.aberta ? ', aberta (' + c.tipo + ')' : c.tipo ? ' (' + c.tipo + ')' : ''), 'aria-disabled': String(!pode),
              title: pode ? 'Clique para abrir · 📌 marca para o time' : '',
              onclick() { if (pode) api.agir({ tipo: 'escolher', i }); },
              onkeydown(ev) { if (pode && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); ev.stopPropagation(); api.agir({ tipo: 'escolher', i }); } },
            }, [c.aberta && c.tipo === 'bomba' ? '💣 ' + c.p : c.p,
              c.aberta && c.por ? el('span', { class: 'por', texto: c.por }) : null,
              pode ? el('button', { type: 'button', class: 'pin', 'aria-label': 'Marcar ' + c.p + ' para o time', texto: '📌', onclick(ev) { ev.stopPropagation(); api.agir({ tipo: 'marcar', i }); } }) : null,
              marcas.length && !c.aberta ? el('span', { class: 'marcas' }, marcas.slice(0, 3).map((n) => el('i', { title: n, texto: marcaDe(n) }))) : null]);
          }));
          const itens = [];
          if (minhaVez && v.mestre && v.fase === 'pista') { itens.push(el('b', { texto: 'Sua pista:' }), palavra, num, darBotao, erro); conferir(); }
          if (souAdivinho && v.fase === 'palpite') itens.push(el('button', { type: 'button', class: 'vl-jg-botao', texto: 'Passar a vez', onclick() { api.agir({ tipo: 'passar' }); } }));
          if (v.mestre && !v.fim && !assistindo) itens.push(el('span', { class: 'vl-dp-nota', texto: 'Você vê as cores: lima e rosa são dos times, bege é neutra e a escura é a bomba. Pistas e chat não aceitam palavras da mesa (nem o plural).' }));
          else if (souAdivinho && v.fase === 'palpite') itens.push(el('span', { class: 'vl-dp-nota', texto: 'Clique numa palavra para abrir. O 📌 marca a palavra para o time combinar antes.' }));
          barra.replaceChildren(...itens);
          const linhas = (t) => (v.hist || []).filter((h) => h.time === t).map((h) => el('p', null, [el('b', { texto: h.palavra }), ' ' + h.n + ' → ',
            ...h.abertas.map((a, k) => el('span', { class: a.tipo === t ? 'ok' : a.tipo === 'neutra' ? 'neutra' : 'ruim', texto: (k ? ', ' : '') + a.p })), h.abertas.length ? '' : '…']));
          hist.replaceChildren(...P.TIMES.map((t) => el('section', { class: t }, [el('h5', { texto: 'Pistas do ' + NOME[t] }), ...linhas(t)])));
        },
      };
    },
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
