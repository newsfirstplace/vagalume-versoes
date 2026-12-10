// Vagalume — Impostor (jogo de grupo da mesa, pedido do usuário em 2026-12-10).
// Todos recebem a mesma palavra secreta, menos um: o impostor, que só sabe o tema. Na vez, cada um dá uma dica de
// uma palavra; depois todos conversam e votam em quem acham que é o impostor. Pego, ele ainda pode chutar a palavra
// para escapar. Várias rodadas, um impostor sorteado em cada uma (quem ainda não foi tem a preferência).
// Regras puras (testadas em Node); a mesa (conteudo/mesa.js) guarda o estado em quem abriu a mesa.
(function (raiz) {
  'use strict';
  const TEMAS = {
    'Comida': ['pizza', 'hambúrguer', 'pastel', 'brigadeiro', 'lasanha', 'feijoada', 'coxinha', 'sorvete', 'pipoca', 'pão de queijo', 'sushi', 'panqueca', 'macarrão', 'churrasco', 'tapioca'],
    'Animal': ['cachorro', 'gato', 'elefante', 'girafa', 'tubarão', 'pinguim', 'macaco', 'coruja', 'tartaruga', 'cavalo', 'leão', 'jacaré', 'golfinho', 'papagaio', 'abelha'],
    'Lugar': ['praia', 'escola', 'hospital', 'shopping', 'aeroporto', 'cinema', 'biblioteca', 'academia', 'padaria', 'fazenda', 'parque', 'museu', 'estádio', 'supermercado', 'zoológico'],
    'Profissão': ['médico', 'bombeiro', 'professor', 'cozinheiro', 'piloto', 'policial', 'dentista', 'astronauta', 'palhaço', 'pedreiro', 'cabeleireiro', 'jornalista', 'mecânico', 'veterinário', 'garçom'],
    'Objeto da casa': ['geladeira', 'sofá', 'travesseiro', 'espelho', 'vassoura', 'televisão', 'cortina', 'chuveiro', 'ventilador', 'micro-ondas', 'tapete', 'relógio', 'abajur', 'escova de dente', 'controle remoto'],
    'Esporte': ['futebol', 'vôlei', 'basquete', 'natação', 'skate', 'tênis', 'boxe', 'surfe', 'judô', 'ciclismo', 'xadrez', 'handebol', 'atletismo', 'ginástica', 'golfe'],
    'Fruta': ['banana', 'morango', 'abacaxi', 'melancia', 'uva', 'laranja', 'manga', 'maçã', 'limão', 'coco', 'pera', 'kiwi', 'cereja', 'maracujá', 'goiaba'],
    'Transporte': ['avião', 'ônibus', 'bicicleta', 'navio', 'trem', 'moto', 'helicóptero', 'metrô', 'patinete', 'caminhão', 'táxi', 'foguete', 'submarino', 'carroça', 'balão'],
    'Instrumento': ['violão', 'bateria', 'piano', 'flauta', 'guitarra', 'violino', 'pandeiro', 'saxofone', 'trompete', 'sanfona', 'cavaquinho', 'harpa', 'tambor', 'gaita', 'teclado'],
    'Festa': ['aniversário', 'carnaval', 'festa junina', 'natal', 'ano novo', 'casamento', 'halloween', 'formatura', 'páscoa', 'chá de bebê', 'baile', 'show', 'piquenique', 'karaokê', 'festa do pijama'],
    'No hotel': ['moeda', 'diamante', 'mobi', 'emblema', 'quarto', 'guarda-roupa', 'navegador', 'console', 'grupo', 'mascote', 'wired', 'loja', 'raro', 'visual', 'troca'],
    'Natureza': ['vulcão', 'cachoeira', 'floresta', 'deserto', 'arco-íris', 'montanha', 'oceano', 'raio', 'neve', 'ilha', 'caverna', 'rio', 'lua', 'estrela', 'furacão'],
    'Roupa': ['chinelo', 'camiseta', 'calça jeans', 'vestido', 'casaco', 'óculos', 'chapéu', 'meia', 'cachecol', 'pijama', 'biquíni', 'gravata', 'luva', 'mochila', 'saia'],
    'Escola': ['lápis', 'borracha', 'caderno', 'estojo', 'quadro', 'régua', 'recreio', 'prova', 'merenda', 'uniforme', 'tesoura', 'cola', 'apontador', 'diretor', 'calculadora'],
  };
  const REVELAR = 7000, DICA = 30000, VOTACAO = 75000, CHUTE = 25000, RESULTADO = 9000, FOLGA_VOTOS = 4000;
  const MAX_DICA = 24, MAX_EV = 16;

  const semAcento = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '');
  // Forma de comparar palavras: minúsculas, sem acento, só letras e números, um espaço entre as partes.
  const normal = (s) => semAcento(s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const radical = (p) => (p.length > 3 && /s$/.test(p) ? p.slice(0, -1) : p).replace(/(oe|ae|ai)$/, 'ao');
  // A palavra secreta aparece no texto (sozinha, no plural ou dentro de outra: "gatinho" não, "gatos" sim)?
  function contem(texto, palavra) {
    const alvo = normal(palavra);
    if (!alvo) return false;
    const t = ' ' + normal(texto) + ' ';
    if (t.includes(' ' + alvo + ' ')) return true;
    const partes = alvo.split(' ');
    if (partes.length > 1) return t.replace(/\s+/g, '').includes(alvo.replace(/\s+/g, ''));
    return normal(texto).split(' ').some((w) => w.length > 2 && radical(w) === radical(alvo));
  }
  function embaralhar(a, r) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor((r || Math.random)() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const sortear = (lista, r) => lista[Math.floor((r || Math.random)() * lista.length)];
  function evento(e, x) { x.n = ++e.n; e.ev.push(x); if (e.ev.length > MAX_EV) e.ev.shift(); }
  const limpar = (s, max) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);

  // jogadores: [{ nome }]; opcoes: { rodadas: 3 | 5 | 7, dicas: 1 | 2 (por pessoa), tema: 'sim' | 'nao' (o impostor sabe o tema) }.
  function nova(jogadores, opcoes, aleatorio, agora) {
    const t = agora == null ? Date.now() : agora, op = opcoes || {};
    const ordem = embaralhar(jogadores.map((p) => p.nome), aleatorio);
    const e = {
      ordem, placar: Object.fromEntries(ordem.map((n) => [n, 0])), rodada: 0,
      rodadas: Math.max(1, Math.min(10, Number(op.rodadas) || 5)), dicasPorPessoa: Number(op.dicas) === 2 ? 2 : 1, temaParaImpostor: op.tema !== 'nao',
      fase: 'revelar', ate: 0, tema: '', palavra: '', impostor: null, jaForam: [], usadas: [],
      turnos: [], vez: 0, dicas: [], votos: {}, todosVotaramEm: null, resultado: null, n: 0, ev: [], fim: null,
    };
    novaRodada(e, aleatorio, t);
    return e;
  }
  function novaRodada(e, aleatorio, t) {
    e.rodada++;
    const temas = Object.keys(TEMAS);
    let tema = sortear(temas, aleatorio), palavra = null;
    for (let k = 0; k < 40 && !palavra; k++) {
      tema = sortear(temas, aleatorio);
      const livres = TEMAS[tema].filter((p) => !e.usadas.includes(p));
      if (livres.length) palavra = sortear(livres, aleatorio);
    }
    palavra = palavra || sortear(TEMAS[tema], aleatorio);
    e.usadas.push(palavra);
    // Impostor: quem ainda não foi tem a preferência; ninguém é duas vezes seguidas se der para evitar.
    let candidatos = e.ordem.filter((n) => !e.jaForam.includes(n));
    if (!candidatos.length) { e.jaForam = []; candidatos = e.ordem.filter((n) => n !== e.impostor); }
    if (!candidatos.length) candidatos = e.ordem.slice();
    e.impostor = sortear(candidatos, aleatorio);
    e.jaForam.push(e.impostor);
    e.tema = tema; e.palavra = palavra;
    // Ordem das dicas: começa em alguém sorteado e segue a roda (o impostor pode ser o primeiro).
    const ini = Math.floor((aleatorio || Math.random)() * e.ordem.length);
    const volta = e.ordem.slice(ini).concat(e.ordem.slice(0, ini));
    e.turnos = [];
    for (let v = 0; v < e.dicasPorPessoa; v++) e.turnos.push(...volta);
    e.vez = 0; e.dicas = []; e.votos = {}; e.todosVotaramEm = null; e.resultado = null; e.chute = null; e.escolhido = null;
    e.fase = 'revelar'; e.ate = t + REVELAR;
    evento(e, { t: 'rodada', rodada: e.rodada });
  }
  const quemDaVez = (e) => (e.fase === 'dicas' ? e.turnos[e.vez] || null : null);
  function proximaDica(e, t) {
    e.vez++;
    while (e.vez < e.turnos.length && !e.ordem.includes(e.turnos[e.vez])) e.vez++;
    if (e.vez >= e.turnos.length) { e.fase = 'votacao'; e.ate = t + VOTACAO; evento(e, { t: 'votacao' }); }
    else e.ate = t + DICA;
  }

  // Ações: { tipo: 'dica', texto } (na vez) | { tipo: 'voto', alvo } (nome ou 'pular') | { tipo: 'chute', palavra } (o impostor pego).
  function aplicar(e, nome, a, agora) {
    const t = agora == null ? Date.now() : agora;
    if (e.fim || !a || !e.ordem.includes(nome)) return false;
    if (a.tipo === 'dica') {
      if (e.fase !== 'dicas' || quemDaVez(e) !== nome) return false;
      const texto = limpar(a.texto, MAX_DICA);
      if (!texto || !/[\p{L}\p{N}]/u.test(texto) || (nome !== e.impostor && contem(texto, e.palavra))) return false;
      e.dicas.push({ nome, texto });
      evento(e, { t: 'dica', nome, texto });
      proximaDica(e, t);
      return true;
    }
    if (a.tipo === 'voto') {
      if (e.fase !== 'votacao') return false;
      const alvo = a.alvo === 'pular' ? 'pular' : String(a.alvo || '');
      if (alvo !== 'pular' && (!e.ordem.includes(alvo) || alvo === nome)) return false;
      if (e.votos[nome] === alvo) return false;
      const primeiro = !(nome in e.votos);
      e.votos[nome] = alvo;
      if (primeiro) evento(e, { t: 'voto', nome });
      // Todos votaram: ainda dá alguns segundos para mudar o voto.
      if (e.ordem.every((n) => n in e.votos) && !e.todosVotaramEm) { e.todosVotaramEm = t; e.ate = Math.min(e.ate, t + FOLGA_VOTOS); }
      return true;
    }
    if (a.tipo === 'chute') {
      if (e.fase !== 'chute' || nome !== e.impostor) return false;
      const chute = limpar(a.palavra, 40);
      if (!chute) return false;
      e.chute = chute;
      fecharRodada(e, normal(chute) === normal(e.palavra) || radical(normal(chute)) === radical(normal(e.palavra)) ? 'chutou' : 'pego', t);
      return true;
    }
    return false;
  }
  // Votos: o mais votado sai, se for o único com mais votos (e "pular" não vencer).
  function contarVotos(e) {
    const conta = {};
    for (const alvo of Object.values(e.votos)) conta[alvo] = (conta[alvo] || 0) + 1;
    const max = Math.max(0, ...Object.values(conta));
    const lideres = Object.keys(conta).filter((k) => conta[k] === max);
    const escolhido = max > 0 && lideres.length === 1 && lideres[0] !== 'pular' ? lideres[0] : null;
    return { conta, escolhido };
  }
  function apurar(e, t) {
    const { escolhido } = contarVotos(e);
    e.escolhido = escolhido;
    if (escolhido && escolhido === e.impostor) { e.fase = 'chute'; e.ate = t + CHUTE; evento(e, { t: 'pego', nome: escolhido }); return; }
    fecharRodada(e, escolhido ? 'errou' : 'empate', t);
  }
  // Pontos: o impostor que escapa leva 3; pego, mas acertando a palavra, 2; pego e errando, cada um dos outros leva 1
  // e quem votou nele leva mais 1.
  function fecharRodada(e, tipo, t) {
    const pontos = Object.fromEntries(e.ordem.map((n) => [n, 0]));
    if (tipo === 'errou' || tipo === 'empate' || tipo === 'saiu') { if (pontos[e.impostor] != null) pontos[e.impostor] = tipo === 'saiu' ? 0 : 3; }
    else if (tipo === 'chutou') pontos[e.impostor] = 2;
    else for (const n of e.ordem) if (n !== e.impostor) pontos[n] = 1 + (e.votos[n] === e.impostor ? 1 : 0);
    for (const n of Object.keys(pontos)) e.placar[n] = (e.placar[n] || 0) + pontos[n];
    e.resultado = { tipo, impostor: e.impostor, palavra: e.palavra, tema: e.tema, escolhido: e.escolhido || null, chute: e.chute || null, votos: Object.assign({}, e.votos), pontos };
    e.fase = 'resultado'; e.ate = t + RESULTADO;
    evento(e, { t: 'resultado', tipo });
  }
  function terminar(e) {
    const ordem = e.ordem.slice().concat(Object.keys(e.placar).filter((n) => !e.ordem.includes(n)))
      .sort((a, b) => (e.placar[b] || 0) - (e.placar[a] || 0));
    e.fim = { ordem, placar: Object.assign({}, e.placar) };
    evento(e, { t: 'fim' });
  }
  // Relógio de quem abriu a mesa.
  function tick(e, agora, aleatorio) {
    const t = agora == null ? Date.now() : agora;
    if (e.fim || t < e.ate) return false;
    if (e.fase === 'revelar') { e.fase = 'dicas'; e.ate = t + DICA; evento(e, { t: 'dicas' }); return true; }
    if (e.fase === 'dicas') {
      const nome = quemDaVez(e);
      e.dicas.push({ nome, texto: null });
      evento(e, { t: 'dica', nome, texto: null });
      proximaDica(e, t);
      return true;
    }
    if (e.fase === 'votacao') { apurar(e, t); return true; }
    if (e.fase === 'chute') { fecharRodada(e, 'pego', t); return true; }
    if (e.fase === 'resultado') {
      if (e.rodada >= e.rodadas || e.ordem.length < 3) terminar(e);
      else novaRodada(e, aleatorio, t);
      return true;
    }
    return false;
  }
  // Alguém saiu: some da roda; se era o impostor, a rodada acaba; com menos de 3, o jogo acaba.
  function sair(e, nome, agora) {
    const t = agora == null ? Date.now() : agora;
    if (!e.ordem.includes(nome) || e.fim) return;
    const daVez = quemDaVez(e) === nome;
    e.ordem = e.ordem.filter((n) => n !== nome);
    delete e.votos[nome];
    for (const k of Object.keys(e.votos)) if (e.votos[k] === nome) delete e.votos[k];
    evento(e, { t: 'saiu', nome });
    if (e.ordem.length < 3) { terminar(e); return; }
    if (nome === e.impostor && e.fase !== 'resultado') { fecharRodada(e, 'saiu', t); return; }
    if (daVez) { e.vez--; proximaDica(e, t); }
  }
  // O que cada um vê: a palavra só quem não é o impostor (e todos no fim da rodada); quem assiste (nome '') não vê.
  function visao(e, nome, agora) {
    const t = agora == null ? Date.now() : agora;
    const joga = e.ordem.includes(nome), souImpostor = joga && nome === e.impostor;
    const aberto = e.fase === 'resultado' || !!e.fim;
    const votosAbertos = e.fase === 'chute' || aberto;
    return {
      fase: e.fase, rodada: e.rodada, rodadas: e.rodadas, ordem: e.ordem, placar: e.placar, falta: Math.max(0, e.ate - t),
      vez: quemDaVez(e), dicas: e.dicas, turnos: e.turnos.length, feitas: e.vez,
      souImpostor, joga,
      tema: joga && (!souImpostor || e.temaParaImpostor) ? e.tema : aberto ? e.tema : null,
      palavra: (joga && !souImpostor) || aberto ? e.palavra : null,
      votaram: Object.keys(e.votos), meuVoto: joga ? e.votos[nome] || null : null,
      votos: votosAbertos ? e.votos : null, escolhido: votosAbertos ? e.escolhido || null : null,
      impostor: e.fase === 'chute' || aberto ? e.impostor : null,
      resultado: aberto ? e.resultado : null, ev: e.ev, n: e.n, fim: e.fim,
    };
  }
  // No chat ninguém fala a palavra (a mesa recusa); serve com o estado (quem abriu) e com a visão (cada um).
  function chatProibido(e, texto) {
    return e && e.palavra && !e.fim && e.fase !== 'resultado' && contem(texto, e.palavra) ? e.palavra : null;
  }

  const api = { TEMAS, REVELAR, DICA, VOTACAO, CHUTE, RESULTADO, normal, contem, nova, aplicar, tick, sair, visao, contarVotos, chatProibido };
  raiz.VL = raiz.VL || {};
  raiz.VL.impostor = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
