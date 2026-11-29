// Vagalume — Corrida de digitação (pedido do usuário em 2026-11-26, no estilo dos jogos de digitar rápido).
// Puro (sem página): frases próprias em português, conta de acertos e de palavras por minuto, e o estado da
// corrida que a pessoa que abriu a mesa guarda (as outras mandam quanto já digitaram).
(function (raiz) {
  'use strict';
  const FRASES = [
    'O vagalume acendeu a cauda e o quarto inteiro ficou verde por um instante.',
    'Quem chega cedo ao quarto escolhe o melhor lugar perto da janela.',
    'Uma pilha de mobis bem feita parece mágica para quem olha de longe.',
    'Ela trocou o visual três vezes antes de sair para a festa do hotel.',
    'O piso quadriculado combinava com a luz azul que vinha do teto.',
    'Ninguém sabia quem tinha colocado aquela cadeira em cima da mesa.',
    'Depois da chuva, as luzes da cidade pareciam vagalumes no asfalto.',
    'O segredo de uma boa construção é paciência e um pouco de altura.',
    'Os amigos combinaram de se encontrar no quarto do grupo às oito.',
    'Quando a música começou, todo mundo correu para a pista de dança.',
    'A raposa pulou o muro baixo e sumiu no meio do jardim escuro.',
    'Um café quente e uma boa conversa resolvem quase qualquer problema.',
    'O mapa do tesouro estava escondido atrás do quadro da sala.',
    'Cada pixel daquele balão foi pintado com muito cuidado e carinho.',
    'Na praia, o vento levou o chapéu dela para longe das ondas.',
    'O relógio da praça marcava meia-noite quando a luz se apagou.',
    'Aprender a digitar rápido é como aprender a andar de bicicleta.',
    'O gato dormia em cima do teclado e escreveu uma palavra estranha.',
    'Ganhar é bom, mas jogar com os amigos é o que deixa a noite boa.',
    'A lua cheia iluminava o lago e os sapos cantavam sem parar.',
    'Ele guardou a última fatia de bolo para dividir com a irmã.',
    'No fim da trilha havia uma cachoeira e uma pedra perfeita para sentar.',
    'O foguete subiu devagar e depois sumiu entre as nuvens brancas.',
    'Quem planta flores no domingo colhe sorrisos durante a semana.',
    'O robô aprendeu a fazer pipoca, mas sempre queimava a primeira leva.',
    'As estrelas pareciam mais perto naquela noite fria de inverno.',
    'Uma boa partida de xadrez começa com calma e termina com atenção.',
    'O carteiro tocou a campainha duas vezes e deixou o pacote na porta.',
    'Pinte o quarto da cor que te deixa feliz quando você acorda.',
    'O trem atrasou cinco minutos e todo mundo reclamou ao mesmo tempo.',
  ];
  // ---------- gerador de frases (2026-11-29: as frases fixas repetiam muito) ----------
  // Monta uma frase nova a cada rodada com peças que combinam: quem (pessoa ou bicho, com gênero), o que fez
  // (cada ação diz que tipo de coisa ela aceita), onde e quando, e uma reação que concorda com quem reage.
  const QUEM = [
    ['o menino', 'm', 'p'], ['a menina', 'f', 'p'], ['o vovô', 'm', 'p'], ['a vovó', 'f', 'p'], ['a professora', 'f', 'p'], ['o professor', 'm', 'p'],
    ['o pescador', 'm', 'p'], ['a cozinheira', 'f', 'p'], ['o carteiro', 'm', 'p'], ['a turista', 'f', 'p'], ['o meu vizinho', 'm', 'p'], ['a minha prima', 'f', 'p'],
    ['o palhaço', 'm', 'p'], ['a pirata', 'f', 'p'], ['o astronauta', 'm', 'p'], ['a cientista', 'f', 'p'], ['o jardineiro', 'm', 'p'], ['a bailarina', 'f', 'p'],
    ['o detetive', 'm', 'p'], ['a goleira', 'f', 'p'], ['o padeiro', 'm', 'p'], ['a médica', 'f', 'p'], ['o mágico', 'm', 'p'], ['a pintora', 'f', 'p'],
    ['o gato da vizinha', 'm', 'b'], ['a gata', 'f', 'b'], ['o cachorro', 'm', 'b'], ['a cadela', 'f', 'b'], ['o papagaio', 'm', 'b'], ['a coruja', 'f', 'b'],
    ['o coelho', 'm', 'b'], ['a tartaruga', 'f', 'b'], ['o pinguim', 'm', 'b'], ['a raposa', 'f', 'b'],
  ];
  // coisas: [nome, gênero, tipo] — tipo: c comida, o objeto pequeno, g coisa grande ou máquina
  const COISAS = [
    ['bolo de chocolate', 'm', 'c'], ['pastel', 'm', 'c'], ['pão de queijo', 'm', 'c'], ['sorvete', 'm', 'c'], ['torta de maçã', 'f', 'c'], ['pipoca', 'f', 'c'],
    ['melancia', 'f', 'c'], ['sopa de legumes', 'f', 'c'], ['banana', 'f', 'c'], ['biscoito', 'm', 'c'], ['coxinha', 'f', 'c'], ['brigadeiro', 'm', 'c'],
    ['chave', 'f', 'o'], ['mapa', 'm', 'o'], ['bilhete', 'm', 'o'], ['moeda', 'f', 'o'], ['guarda-chuva', 'm', 'o'], ['lanterna', 'f', 'o'], ['caderno', 'm', 'o'],
    ['óculos', 'm', 'o'], ['chapéu', 'm', 'o'], ['bola', 'f', 'o'], ['carta', 'f', 'o'], ['caneta', 'f', 'o'], ['anel', 'm', 'o'], ['foto', 'f', 'o'],
    ['bicicleta', 'f', 'g'], ['geladeira', 'f', 'g'], ['relógio', 'm', 'g'], ['rádio', 'm', 'g'], ['barco', 'm', 'g'], ['piano', 'm', 'g'], ['portão', 'm', 'g'],
    ['ventilador', 'm', 'g'], ['carrinho', 'm', 'g'], ['telhado', 'm', 'g'],
  ];
  // adjetivos por tipo de coisa (c comida, o objeto pequeno, g coisa grande), para não sair "geladeira quentinha"
  const ADJ = {
    c: [['enorme', 'enorme'], ['delicioso', 'deliciosa'], ['fresquinho', 'fresquinha'], ['gigante', 'gigante']],
    o: [['velho', 'velha'], ['novo', 'nova'], ['pequeno', 'pequena'], ['amarelo', 'amarela'], ['azul', 'azul'], ['misterioso', 'misteriosa'], ['perdido', 'perdida'], ['brilhante', 'brilhante'], ['esquecido', 'esquecida']],
    g: [['velho', 'velha'], ['novo', 'nova'], ['enorme', 'enorme'], ['antigo', 'antiga'], ['amarelo', 'amarela'], ['azul', 'azul'], ['vermelho', 'vermelha'], ['quebrado', 'quebrada']],
  };
  // ações: [verbo, tipos de coisa que aceita, quem pode (p pessoa, b bicho)]
  const ACOES = [
    ['comeu', 'c', 'pb'], ['dividiu', 'c', 'p'], ['provou', 'c', 'p'], ['guardou', 'co', 'p'], ['encontrou', 'cog', 'pb'], ['perdeu', 'o', 'p'], ['escondeu', 'co', 'pb'],
    ['levou', 'co', 'pb'], ['consertou', 'g', 'p'], ['pintou', 'g', 'p'], ['desenhou', 'cog', 'p'], ['limpou', 'g', 'p'], ['vendeu', 'cog', 'p'], ['ganhou', 'co', 'p'],
    ['procurou', 'o', 'pb'], ['achou', 'o', 'pb'], ['derrubou', 'cog', 'pb'], ['cheirou', 'c', 'b'],
  ];
  const SOZINHO = { p: ['dançou', 'cantou bem alto', 'dormiu', 'correu', 'pulou de alegria', 'riu sem parar', 'fez um piquenique', 'tirou uma foto', 'contou uma história', 'esperou o ônibus'],
    b: ['dormiu', 'correu', 'pulou', 'brincou', 'tirou um cochilo', 'apareceu', 'fez bagunça', 'se escondeu'] };
  const ONDE = ['na praia', 'no parque', 'na cozinha', 'perto da padaria', 'atrás da escola', 'na feira', 'no quintal', 'na biblioteca', 'no meio da praça',
    'perto do lago', 'no ônibus', 'na estação de trem', 'no jardim', 'em cima do telhado', 'na beira do rio', 'no topo do morro', 'na varanda', 'no corredor do hotel'];
  const QUANDO = ['ontem à noite', 'logo cedo', 'depois do almoço', 'no fim de semana', 'durante a chuva', 'antes do jantar', 'na hora do recreio', 'bem de madrugada',
    'no último domingo', 'ao pôr do sol', 'numa tarde fria', 'no dia do aniversário'];
  const PORQUE = ['estava muito feliz', 'queria fazer uma surpresa', 'não tinha mais nada para fazer', 'tinha prometido', 'estava com muita fome', 'achou que ia chover',
    'queria ganhar uma aposta', 'estava de férias'];
  // reações: [masculino, feminino] (concordam com quem reage)
  const REACAO = { p: [['ficou surpreso', 'ficou surpresa'], ['deu uma risada', 'deu uma risada'], ['bateu palmas', 'bateu palmas'], ['ficou curioso', 'ficou curiosa'],
    ['não acreditou', 'não acreditou'], ['chamou os amigos', 'chamou as amigas'], ['ficou contente', 'ficou contente']],
    b: [['saiu correndo', 'saiu correndo'], ['ficou assustado', 'ficou assustada'], ['começou a pular', 'começou a pular'], ['ficou olhando', 'ficou olhando'], ['se escondeu debaixo da mesa', 'se escondeu debaixo da mesa']] };

  function gerarFrase(aleatorio) {
    const r = aleatorio || Math.random;
    const um = (lista) => lista[Math.floor(r() * lista.length)];
    const sujeito = (tipo) => { const l = tipo ? QUEM.filter((q) => q[2] === tipo) : QUEM; return um(l); };
    const coisa = (tipos) => {
      const [n, g, t] = um(COISAS.filter((c) => tipos.includes(c[2])));
      const adj = r() < 0.55 ? ' ' + um(ADJ[t])[g === 'f' ? 1 : 0] : '';
      const plural = n === 'óculos';
      return (plural ? 'uns ' : g === 'f' ? 'uma ' : 'um ') + n + (plural && adj ? adj.replace(/o$/, 'os').replace(/e$/, 'es') : adj);
    };
    // quem fez o quê: uma ação com coisa (combinando com quem é) ou sozinha
    const feito = (q) => {
      const acoes = ACOES.filter((a) => a[2].includes(q[2]));
      if (r() < 0.72) { const a = um(acoes); return a[0] + ' ' + coisa(a[1]); }
      return um(SOZINHO[q[2]]);
    };
    const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
    const modelos = [
      () => { const q = sujeito(); return cap(q[0] + ' ' + feito(q) + ' ' + um(ONDE) + ' ' + um(QUANDO)); },
      () => { const q = sujeito(); return cap(um(QUANDO) + ', ' + q[0] + ' ' + feito(q) + ' ' + um(ONDE)); },
      () => { const q = sujeito('p'); return cap(q[0] + ' ' + feito(q) + ' ' + um(ONDE) + ' porque ' + um(PORQUE)); },
      () => { const a = sujeito(), b = sujeito(); if (a === b) return null; const re = um(REACAO[b[2]]);
        return cap('quando ' + a[0] + ' ' + feito(a) + ' ' + um(ONDE) + ', ' + b[0] + ' ' + re[b[1] === 'f' ? 1 : 0]); },
      () => { const q = sujeito(); return cap(um(ONDE) + ', ' + q[0] + ' ' + feito(q) + ' ' + um(QUANDO)); },
    ];
    for (let k = 0; k < 40; k++) {
      const f = um(modelos)();
      if (f && f.length >= 38 && f.length <= 92) return f + '.';
    }
    return FRASES[Math.floor(r() * FRASES.length)];
  }

  const NIVEIS_BOT = { facil: 28, medio: 48, dificil: 75, muitodificil: 120 }; // palavras por minuto
  const PPM_MIN = 10, PPM_MAX = 250;
  // Nível do bot: um dos de NIVEIS_BOT ou 'p:N' (personalizado, N palavras por minuto, de 10 a 250).
  function ppmDoBot(nivel) {
    const m = /^p:(\d{1,3})$/.exec(String(nivel || ''));
    if (m) return Math.max(PPM_MIN, Math.min(PPM_MAX, Number(m[1])));
    return NIVEIS_BOT[nivel] || 45;
  }
  const DURACAO = 90000, LARGADA = 3500, PAUSA = 7000, FOLGA_BOTS = 8000;

  // Quantos caracteres do começo estão certos e onde está o primeiro erro (ou -1).
  function conferir(frase, digitado) {
    const d = String(digitado || '');
    let certos = 0;
    while (certos < d.length && certos < frase.length && d[certos] === frase[certos]) certos++;
    return { certos, erroEm: certos < d.length ? certos : -1, completo: certos === frase.length && d.length === frase.length };
  }
  // Palavras por minuto: 5 caracteres contam como uma palavra.
  function ppm(caracteres, ms) { return ms > 0 ? Math.round((caracteres / 5) / (ms / 60000)) : 0; }

  // Estado (guardado por quem abriu a mesa): várias rodadas, cada uma com uma frase nova; pontos por colocação.
  // opcoes = { rodadas: 1 a 10 }. jogadores da rodada: { nome: { pos, fimMs, bot } }.
  function nova(jogadores, opcoes, agora) {
    const t = agora == null ? Date.now() : agora;
    const rodadas = Math.max(1, Math.min(10, Number(opcoes && opcoes.rodadas) || 1));
    const e = { rodada: 0, rodadas, placar: {}, bots: {}, usadas: [], historico: [], jogadores: {}, frase: '', comeca: 0, pausaAte: null, limiteBots: null, ultima: null, fim: null };
    for (const p of jogadores) { e.placar[p.nome] = 0; if (p.bot) e.bots[p.nome] = p.bot; }
    proximaRodada(e, t);
    return e;
  }
  function proximaRodada(e, t) {
    // Quase sempre uma frase gerada na hora (sem repetir na partida); de vez em quando, uma das fixas.
    e.rodada++;
    let frase = null;
    for (let k = 0; k < 20 && !frase; k++) { const f = gerarFrase(); if (!e.usadas.includes(f)) frase = f; }
    if (!frase || Math.random() < 0.15) {
      const livres = FRASES.filter((f) => !e.usadas.includes(f));
      frase = (livres.length ? livres : FRASES)[Math.floor(Math.random() * (livres.length || FRASES.length))];
    }
    e.usadas.push(frase);
    e.frase = frase;
    e.jogadores = {};
    for (const nome of Object.keys(e.placar)) e.jogadores[nome] = { pos: 0, fimMs: null, bot: e.bots[nome] || null };
    e.comeca = t + LARGADA; e.pausaAte = null; e.limiteBots = null;
  }
  // Ação de quem digita: { pos } (caracteres certos). Devolve true se mudou algo.
  function aplicar(e, nome, acao, agora) {
    const p = e.jogadores[nome];
    if (!p || p.fimMs != null || e.fim || e.pausaAte != null || !acao) return false;
    const t = agora == null ? Date.now() : agora;
    if (t < e.comeca) return false;
    const pos = Math.max(0, Math.min(e.frase.length, Number(acao.pos) | 0));
    if (pos <= p.pos) return false;
    p.pos = pos;
    if (pos === e.frase.length) p.fimMs = t - e.comeca;
    if (Object.values(e.jogadores).every((x) => x.fimMs != null)) fecharRodada(e, t, false);
    return true;
  }
  // Os bots andam pelo relógio de quem abriu a mesa.
  function andarBots(e, agora) {
    let mudou = false;
    const t = agora == null ? Date.now() : agora;
    if (e.fim || e.pausaAte != null) return false;
    for (const [nome, p] of Object.entries(e.jogadores)) {
      if (!p.bot || p.fimMs != null || t < e.comeca) continue;
      const porSeg = ppmDoBot(p.bot) * 5 / 60;
      const pos = Math.min(e.frase.length, Math.floor((t - e.comeca) / 1000 * porSeg));
      if (pos > p.pos) mudou = aplicar(e, nome, { pos }, t) || mudou;
    }
    return mudou;
  }
  // Fim da rodada: pontos pela colocação (o 1º leva tantos pontos quantos jogadores; quem não terminou, 0).
  function fecharRodada(e, t, porTempo) {
    const ordem = classificacao(e), n = ordem.length, pontos = {}, ppms = {}, tempos = {};
    ordem.forEach(function (nome, i) {
      const p = e.jogadores[nome];
      pontos[nome] = p.fimMs != null ? n - i : 0;
      e.placar[nome] = (e.placar[nome] || 0) + pontos[nome];
      tempos[nome] = p.fimMs;
      ppms[nome] = ppm(p.fimMs != null ? e.frase.length : p.pos, p.fimMs != null ? p.fimMs : Math.max(1, t - e.comeca));
    });
    e.ultima = { rodada: e.rodada, ordem, pontos, ppm: ppms, tempos, porTempo: !!porTempo };
    e.historico.push(e.ultima);
    if (e.rodada >= e.rodadas) e.fim = { ordem: geral(e), tempo: !!porTempo, placar: Object.assign({}, e.placar) };
    else e.pausaAte = t + PAUSA;
  }
  // Ordem da rodada: quem terminou (pelo tempo) e depois quem andou mais.
  function classificacao(e) {
    return Object.entries(e.jogadores).sort(([, a], [, b]) => (a.fimMs == null) - (b.fimMs == null) || (a.fimMs != null ? a.fimMs - b.fimMs : b.pos - a.pos)).map(([nome]) => nome);
  }
  // Ordem geral: mais pontos; no empate, quem foi melhor na última rodada.
  function geral(e) {
    const ult = e.ultima ? e.ultima.ordem : [];
    return Object.keys(e.placar).sort((a, b) => e.placar[b] - e.placar[a] || ult.indexOf(a) - ult.indexOf(b));
  }
  // Tempo-limite: 90 s depois do começo, a rodada acaba com quem estiver na frente.
  function tempoEsgotado(e, agora) {
    const t = agora == null ? Date.now() : agora;
    if (e.fim || e.pausaAte != null || t < e.comeca + DURACAO) return false;
    fecharRodada(e, t, true);
    return true;
  }
  // Relógio do anfitrião: bots, tempo-limite, folga para os bots lentos e o intervalo entre as rodadas.
  function tick(e, agora) {
    const t = agora == null ? Date.now() : agora;
    if (e.fim) return false;
    if (e.pausaAte != null) { if (t < e.pausaAte) return false; proximaRodada(e, t); return true; }
    if (andarBots(e, t) || tempoEsgotado(e, t)) return true;
    const ps = Object.values(e.jogadores);
    if (!e.limiteBots && ps.some((p) => p.bot && p.fimMs == null) && ps.every((p) => p.bot || p.fimMs != null)) { e.limiteBots = t + FOLGA_BOTS; return true; }
    if (e.limiteBots && t >= e.limiteBots) { fecharRodada(e, t, false); return true; }
    return false;
  }
  // Alguém saiu da mesa no meio da corrida.
  function sair(e, nome) {
    delete e.jogadores[nome]; delete e.placar[nome]; delete e.bots[nome];
    if (e.fim || e.pausaAte != null) return;
    const ps = Object.values(e.jogadores);
    if (!ps.length) { e.fim = { ordem: [], placar: {} }; return; }
    if (ps.every((p) => p.fimMs != null)) fecharRodada(e, Date.now(), false);
  }

  const api = { FRASES, gerarFrase, NIVEIS_BOT, PPM_MIN, PPM_MAX, ppmDoBot, DURACAO, conferir, ppm, nova, aplicar, andarBots, classificacao, geral, tempoEsgotado, tick, sair };
  raiz.VL = raiz.VL || {};
  raiz.VL.corrida = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
