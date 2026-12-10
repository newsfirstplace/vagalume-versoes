// Vagalume — Adedonha (jogo de grupo da mesa, pedido do usuário em 2026-12-10).
// Uma letra é sorteada e todos escrevem uma palavra com ela em cada categoria (nome, animal, fruta...). Quem completa
// tudo pode gritar STOP! e todo mundo para. Na correção, a mesa confere a letra sozinha e cada um pode marcar como
// "não vale" a resposta de outra pessoa (a maioria anula). Resposta só sua vale 10, repetida vale 5, vazia ou anulada 0.
// Regras puras (testadas em Node); a mesa (conteudo/mesa.js) guarda o estado em quem abriu a mesa.
(function (raiz) {
  'use strict';
  const BASE = ['Nome', 'Animal', 'Cidade, estado ou país', 'Fruta'];
  const EXTRAS = ['Cor', 'Objeto', 'Profissão', 'Comida', 'Marca', 'Filme, série ou desenho', 'Parte do corpo', 'Esporte', 'Instrumento musical',
    'Personagem', 'Meio de transporte', 'Roupa ou acessório', 'Bebida', 'Planta ou flor', 'Coisa da escola', 'Coisa do hotel'];
  const LETRAS = 'ABCDEFGHIJLMNOPRSTUV';
  const SORTEIO = 3200, PAROU = 2500, CORRECAO = 45000, PONTOS = 9000, FOLGA_PRONTOS = 1500;
  const MAX_RESPOSTA = 32, MAX_EV = 16;

  const semAcento = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '');
  const normal = (s) => semAcento(s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const limpar = (s) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, MAX_RESPOSTA);
  function embaralhar(a, r) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor((r || Math.random)() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function evento(e, x) { x.n = ++e.n; e.ev.push(x); if (e.ev.length > MAX_EV) e.ev.shift(); }
  // A resposta começa com a letra (sem contar acento: "Ácaro" vale no A)?
  const comLetra = (texto, letra) => { const n = normal(texto); return !!n && n[0] === String(letra || '').toLowerCase(); };

  // jogadores: [{ nome }]; opcoes: { rodadas: 3 | 5 | 7, categorias: 5 | 6 | 8, tempo: segundos }.
  function nova(jogadores, opcoes, aleatorio, agora) {
    const t = agora == null ? Date.now() : agora, op = opcoes || {};
    const qtd = Math.max(4, Math.min(8, Number(op.categorias) || 6));
    const categorias = BASE.concat(embaralhar(EXTRAS, aleatorio)).slice(0, qtd);
    const ordem = jogadores.map((p) => p.nome);
    const e = {
      ordem, categorias, placar: Object.fromEntries(ordem.map((n) => [n, 0])), rodada: 0,
      rodadas: Math.max(1, Math.min(10, Number(op.rodadas) || 5)), tempo: Math.max(30, Math.min(300, Number(op.tempo) || 90)) * 1000,
      letras: embaralhar(LETRAS.split(''), aleatorio), letra: '', fase: 'sorteio', ate: 0,
      respostas: {}, parou: null, contestacoes: {}, prontos: [], pontosRodada: null, n: 0, ev: [], fim: null,
    };
    novaRodada(e, t);
    return e;
  }
  function novaRodada(e, t) {
    e.rodada++;
    e.letra = e.letras[(e.rodada - 1) % e.letras.length];
    e.respostas = Object.fromEntries(e.ordem.map((n) => [n, e.categorias.map(() => '')]));
    e.parou = null; e.contestacoes = {}; e.prontos = []; e.pontosRodada = null; e.todosProntosEm = null;
    e.fase = 'sorteio'; e.ate = t + SORTEIO;
    evento(e, { t: 'sorteio', rodada: e.rodada });
  }
  const completo = (e, nome) => (e.respostas[nome] || []).every((r) => comLetra(r, e.letra));

  // Ações: { tipo: 'respostas', r: [textos] } | { tipo: 'stop' } | { tipo: 'contestar', alvo, cat } (liga e desliga) | { tipo: 'pronto' }.
  function aplicar(e, nome, a, agora) {
    const t = agora == null ? Date.now() : agora;
    if (e.fim || !a || !e.ordem.includes(nome)) return false;
    if (a.tipo === 'respostas') {
      // Durante a escrita e logo depois do STOP (o que estava a caminho ainda chega).
      if (e.fase !== 'escrever' && e.fase !== 'parou') return false;
      if (!Array.isArray(a.r)) return false;
      const novas = e.categorias.map((_, i) => limpar(a.r[i]));
      if (JSON.stringify(novas) === JSON.stringify(e.respostas[nome])) return false;
      e.respostas[nome] = novas;
      return true;
    }
    if (a.tipo === 'stop') {
      if (e.fase !== 'escrever') return false;
      if (Array.isArray(a.r)) e.respostas[nome] = e.categorias.map((_, i) => limpar(a.r[i]));
      if (!completo(e, nome)) return false;
      e.parou = nome; e.fase = 'parou'; e.ate = t + PAROU;
      evento(e, { t: 'stop', nome });
      return true;
    }
    if (a.tipo === 'contestar') {
      const i = Number(a.cat), alvo = String(a.alvo || '');
      if (e.fase !== 'correcao' || alvo === nome || !e.ordem.includes(alvo) || !(i >= 0 && i < e.categorias.length)) return false;
      if (!comLetra(e.respostas[alvo][i], e.letra)) return false; // vazia ou fora da letra já não vale
      const k = alvo + '|' + i, lista = e.contestacoes[k] || (e.contestacoes[k] = []);
      const j = lista.indexOf(nome);
      if (j >= 0) lista.splice(j, 1); else lista.push(nome);
      if (!lista.length) delete e.contestacoes[k];
      evento(e, { t: 'contestar', nome, alvo, cat: i, liga: j < 0 });
      return true;
    }
    if (a.tipo === 'pronto') {
      if (e.fase !== 'correcao' || e.prontos.includes(nome)) return false;
      e.prontos.push(nome);
      evento(e, { t: 'pronto', nome });
      if (e.ordem.every((n) => e.prontos.includes(n))) { e.todosProntosEm = t; e.ate = Math.min(e.ate, t + FOLGA_PRONTOS); }
      return true;
    }
    return false;
  }
  // A resposta foi anulada: mais da metade de quem pode votar (os outros) marcou "não vale".
  function anulada(e, nome, i) {
    const lista = e.contestacoes[nome + '|' + i] || [];
    const podem = e.ordem.filter((n) => n !== nome).length;
    return podem > 0 && lista.filter((n) => e.ordem.includes(n)).length * 2 > podem;
  }
  // Pontos de cada um em cada categoria: 10 se só ele escreveu aquilo, 5 se outro escreveu igual, 0 se não vale.
  function pontuar(e) {
    const tabela = {};
    for (const n of e.ordem) tabela[n] = e.categorias.map(() => 0);
    e.categorias.forEach((_, i) => {
      const validas = e.ordem.filter((n) => comLetra(e.respostas[n][i], e.letra) && !anulada(e, n, i));
      const conta = {};
      for (const n of validas) { const k = normal(e.respostas[n][i]); conta[k] = (conta[k] || 0) + 1; }
      for (const n of validas) tabela[n][i] = conta[normal(e.respostas[n][i])] > 1 ? 5 : 10;
    });
    return tabela;
  }
  function fecharRodada(e, t) {
    const tabela = pontuar(e);
    const total = {};
    for (const n of e.ordem) { total[n] = tabela[n].reduce((a, b) => a + b, 0); e.placar[n] = (e.placar[n] || 0) + total[n]; }
    e.pontosRodada = { tabela, total };
    e.fase = 'pontos'; e.ate = t + PONTOS;
    evento(e, { t: 'pontos' });
  }
  function terminar(e) {
    const ordem = Object.keys(e.placar).sort((a, b) => e.placar[b] - e.placar[a]);
    e.fim = { ordem, placar: Object.assign({}, e.placar) };
    evento(e, { t: 'fim' });
  }
  function tick(e, agora) {
    const t = agora == null ? Date.now() : agora;
    if (e.fim || t < e.ate) return false;
    if (e.fase === 'sorteio') { e.fase = 'escrever'; e.ate = t + e.tempo; evento(e, { t: 'escrever', letra: e.letra }); return true; }
    if (e.fase === 'escrever') { e.fase = 'parou'; e.ate = t + PAROU; evento(e, { t: 'tempo' }); return true; }
    if (e.fase === 'parou') { e.fase = 'correcao'; e.ate = t + CORRECAO; evento(e, { t: 'correcao' }); return true; }
    if (e.fase === 'correcao') { fecharRodada(e, t); return true; }
    if (e.fase === 'pontos') { if (e.rodada >= e.rodadas) terminar(e); else novaRodada(e, t); return true; }
    return false;
  }
  function sair(e, nome) {
    if (!e.ordem.includes(nome) || e.fim) return;
    e.ordem = e.ordem.filter((n) => n !== nome);
    delete e.respostas[nome];
    e.prontos = e.prontos.filter((n) => n !== nome);
    evento(e, { t: 'saiu', nome });
    if (e.ordem.length < 2) terminar(e);
    else if (e.fase === 'correcao' && e.ordem.every((n) => e.prontos.includes(n))) e.ate = Math.min(e.ate, Date.now() + FOLGA_PRONTOS);
  }
  // Na escrita cada um vê só as próprias respostas (dos outros, quantas já preencheu); da correção em diante, todas.
  function visao(e, nome, agora) {
    const t = agora == null ? Date.now() : agora;
    const abertas = e.fase === 'correcao' || e.fase === 'pontos' || !!e.fim;
    const progresso = {};
    for (const n of e.ordem) progresso[n] = (e.respostas[n] || []).filter((r) => comLetra(r, e.letra)).length;
    return {
      fase: e.fase, rodada: e.rodada, rodadas: e.rodadas, letra: e.letra, categorias: e.categorias, ordem: e.ordem, placar: e.placar,
      falta: Math.max(0, e.ate - t), tempo: e.tempo, parou: e.parou, progresso,
      minhas: e.respostas[nome] || null, respostas: abertas ? e.respostas : null,
      contestacoes: abertas ? e.contestacoes : null, prontos: e.prontos,
      anuladas: abertas ? e.ordem.flatMap((n) => e.categorias.map((_, i) => (anulada(e, n, i) ? n + '|' + i : null)).filter(Boolean)) : null,
      pontosRodada: e.pontosRodada, ev: e.ev, n: e.n, fim: e.fim,
    };
  }

  const api = { BASE, EXTRAS, LETRAS, SORTEIO, PAROU, CORRECAO, PONTOS, normal, comLetra, nova, aplicar, tick, sair, visao, pontuar, anulada };
  raiz.VL = raiz.VL || {};
  raiz.VL.adedonha = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
