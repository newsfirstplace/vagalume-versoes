// Vagalume — Desenha e adivinha (jogo de grupo da mesa, pedido do usuário em 2026-12-10).
// Na vez, a pessoa escolhe uma de três palavras e desenha; os outros chutam. Quem acerta primeiro ganha mais pontos e
// quem desenha ganha a cada acerto. Letras da palavra aparecem aos poucos. Uma volta (ou mais) por pessoa.
// O desenho é uma lista de traços em texto curto (ver OPS abaixo), igual em todas as telas: quem desenha manda os
// traços direto a cada um (mesa.fluxo) e quem abriu a mesa guarda a lista inteira no estado, para quem perdeu algo.
// Regras puras (testadas em Node).
(function (raiz) {
  'use strict';
  const PALAVRAS = ['casa', 'sol', 'lua', 'estrela', 'árvore', 'flor', 'gato', 'cachorro', 'peixe', 'pássaro', 'carro', 'avião', 'barco', 'trem',
    'bicicleta', 'bola', 'chapéu', 'óculos', 'relógio', 'celular', 'computador', 'televisão', 'cadeira', 'mesa', 'cama', 'porta', 'janela', 'chave',
    'guarda-chuva', 'nuvem', 'chuva', 'arco-íris', 'montanha', 'vulcão', 'praia', 'coqueiro', 'cobra', 'aranha', 'borboleta', 'abelha', 'formiga',
    'tartaruga', 'coelho', 'cavalo', 'vaca', 'porco', 'galinha', 'pato', 'elefante', 'girafa', 'leão', 'macaco', 'tubarão', 'polvo', 'baleia', 'pinguim',
    'coruja', 'sapo', 'dinossauro', 'dragão', 'fantasma', 'robô', 'foguete', 'alienígena', 'coroa', 'espada', 'escudo', 'castelo', 'ponte', 'farol',
    'barraca', 'fogueira', 'vela', 'lâmpada', 'livro', 'lápis', 'tesoura', 'martelo', 'escada', 'balde', 'pizza', 'hambúrguer', 'sorvete', 'bolo',
    'banana', 'maçã', 'uva', 'melancia', 'cenoura', 'ovo', 'queijo', 'pão', 'cachorro-quente', 'pipoca', 'picolé', 'xícara', 'garrafa', 'copo',
    'garfo', 'colher', 'panela', 'geladeira', 'sofá', 'banheira', 'chuveiro', 'escova de dente', 'espelho', 'pente', 'tênis', 'meia', 'camiseta',
    'calça', 'vestido', 'gravata', 'luva', 'cachecol', 'mochila', 'mala', 'presente', 'balão', 'pipa', 'skate', 'patins', 'violão', 'piano',
    'tambor', 'microfone', 'fone de ouvido', 'câmera', 'mapa', 'bússola', 'âncora', 'tesouro', 'pirata', 'sereia', 'bruxa', 'palhaço', 'rei',
    'princesa', 'fada', 'unicórnio', 'anjo', 'boneco de neve', 'árvore de natal', 'abóbora', 'coração', 'sorriso', 'olho', 'nariz', 'boca',
    'orelha', 'mão', 'pé', 'dente', 'bigode', 'ônibus', 'ambulância', 'caminhão', 'helicóptero', 'moto', 'semáforo', 'chaminé', 'torre',
    'pirâmide', 'iglu', 'cacto', 'cogumelo', 'folha', 'girassol', 'rosa', 'pena', 'ninho', 'teia', 'lagarta', 'caracol', 'minhoca',
    'estrela-do-mar', 'caranguejo', 'jacaré', 'zebra', 'panda', 'urso', 'raposa', 'lobo', 'esquilo', 'morcego', 'vagalume', 'trator',
    'moinho', 'ventilador', 'relâmpago', 'tornado', 'boneco de neve', 'fogo', 'sino', 'dado', 'quebra-cabeça', 'ioiô', 'pião', 'envelope',
    'moeda', 'diamante', 'anel', 'colar', 'vassoura', 'regador', 'cerca', 'cadeado', 'cofre', 'lanterna', 'binóculo', 'telescópio', 'ímã',
    'pilha', 'tomada', 'controle remoto', 'videogame', 'troféu', 'medalha', 'bandeira', 'apito', 'raquete', 'cesta', 'cachoeira', 'ilha',
    'navio', 'submarino', 'paraquedas', 'tenda', 'tigre', 'flamingo', 'canguru', 'polvo', 'mosquito', 'lagosta', 'pera', 'abacaxi', 'morango'];
  const LISTA = [...new Set(PALAVRAS)];
  // Tela do desenho: 192 × 128 pixels (pixel art), 16 cores, 4 grossuras.
  const W = 192, H = 128;
  const CORES = ['#ffffff', '#000000', '#7c7c7c', '#c3c3c3', '#e3342f', '#f6993f', '#ffd23a', '#38c172', '#1f7a3d', '#4dc0f5', '#2a5bd7', '#7b4fd0',
    '#f66d9b', '#8a5a2b', '#f2c6a0', '#5a1f1f'];
  const TAMANHOS = [1, 2, 4, 7];
  // Traços em texto curto (cada coordenada é um caractere: 0xC0 + valor):
  //   'L' cor tam pontos  → traço novo;   'l' cor tam pontos → continuação do anterior (liga no último ponto);
  //   'F' cor x y → balde de tinta;       'U' → desfaz o último traço (ou balde);   'C' → limpa tudo.
  const OP = /^(?:[Ll][a-p][1-4](?:[À-ſ][À-Ŀ])+|F[a-p][À-ſ][À-Ŀ]|U|C)$/;
  const MAX_TINTA = 11000; // caracteres de traço guardados desde a última limpeza (o estado inteiro cabe numa mensagem)
  const ESCOLHA = 12000, REVELA = 6500, MAX_EV = 18;
  const coord = (v) => String.fromCharCode(0xc0 + v);
  const valor = (c) => c.charCodeAt(0) - 0xc0;

  const semAcento = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '');
  const normal = (s) => semAcento(s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const colado = (s) => normal(s).replace(/ /g, '');
  const radical = (p) => (p.length > 3 && /s$/.test(p) ? p.slice(0, -1) : p);
  function distancia(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 3;
    let ant = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i];
      for (let j = 1; j <= b.length; j++) cur[j] = Math.min(ant[j] + 1, cur[j - 1] + 1, ant[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      ant = cur;
    }
    return ant[b.length];
  }
  // Palpite: 'certo' (igual, sem contar acento, hífen, espaço ou o plural), 'quase' (uma letra de diferença) ou 'errado'.
  function conferir(palpite, palavra) {
    const a = colado(palpite), b = colado(palavra);
    if (!a || !b) return 'errado';
    if (a === b || radical(a) === radical(b)) return 'certo';
    return b.length >= 4 && distancia(a, b) <= (b.length >= 9 ? 2 : 1) ? 'quase' : 'errado';
  }
  function embaralhar(a, r) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor((r || Math.random)() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function evento(e, x) { x.n = ++e.n; e.ev.push(x); if (e.ev.length > MAX_EV) e.ev.shift(); }
  const limpar = (s, max) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
  const tamanhoOps = (ops) => ops.reduce((a, o) => a + o.length, 0);

  // jogadores: [{ nome }]; opcoes: { voltas: 1 a 3 (vezes que cada um desenha), tempo: segundos de desenho }.
  function nova(jogadores, opcoes, aleatorio, agora) {
    const t = agora == null ? Date.now() : agora, op = opcoes || {};
    const ordem = embaralhar(jogadores.map((p) => p.nome), aleatorio);
    const voltas = Math.max(1, Math.min(3, Number(op.voltas) || 1));
    const fila = [];
    for (let v = 0; v < voltas; v++) fila.push(...ordem);
    const e = {
      ordem, fila, placar: Object.fromEntries(ordem.map((n) => [n, 0])), tempo: Math.max(30, Math.min(180, Number(op.tempo) || 80)) * 1000,
      turno: 0, desenhista: null, fase: 'escolha', ate: 0, opcoes: [], palavra: '', inicio: 0, acertaram: [], dicas: [],
      base: 0, ops: [], usadas: [], ultimo: {}, quase: {}, pontosTurno: null, n: 0, ev: [], fim: null,
    };
    novoTurno(e, aleatorio, t);
    return e;
  }
  function novoTurno(e, aleatorio, t) {
    while (e.turno < e.fila.length && !e.ordem.includes(e.fila[e.turno])) e.turno++;
    if (e.turno >= e.fila.length || e.ordem.length < 2) { terminar(e); return; }
    e.desenhista = e.fila[e.turno];
    e.turno++;
    let livres = LISTA.filter((p) => !e.usadas.includes(p));
    if (livres.length < 3) livres = LISTA.slice();
    e.opcoes = embaralhar(livres, aleatorio).slice(0, 3);
    e.palavra = ''; e.acertaram = []; e.dicas = []; e.base = 0; e.ops = []; e.quase = {}; e.pontosTurno = null;
    e.fase = 'escolha'; e.ate = t + ESCOLHA;
    evento(e, { t: 'turno', nome: e.desenhista });
  }
  function comecarDesenho(e, i, t) {
    e.palavra = e.opcoes[Math.max(0, Math.min(2, i | 0))] || e.opcoes[0];
    e.usadas.push(e.palavra);
    e.fase = 'desenho'; e.inicio = t; e.ate = t + e.tempo;
    evento(e, { t: 'desenho', nome: e.desenhista });
  }
  function fecharTurno(e, t, motivo) {
    const pontos = Object.fromEntries(e.ordem.map((n) => [n, 0]));
    for (const a of e.acertaram) if (pontos[a.nome] != null) pontos[a.nome] += a.pontos;
    if (pontos[e.desenhista] != null) pontos[e.desenhista] += e.acertaram.length ? 10 + (e.acertaram.length - 1) * 5 : 0;
    for (const n of Object.keys(pontos)) e.placar[n] = (e.placar[n] || 0) + pontos[n];
    e.pontosTurno = { palavra: e.palavra, desenhista: e.desenhista, pontos, motivo };
    e.fase = 'revela'; e.ate = t + REVELA;
    evento(e, { t: 'revela', motivo });
  }
  function terminar(e) {
    const ordem = Object.keys(e.placar).sort((a, b) => e.placar[b] - e.placar[a]);
    e.fim = { ordem, placar: Object.assign({}, e.placar) };
    e.fase = 'fim';
    evento(e, { t: 'fim' });
  }
  const quemAdivinha = (e) => e.ordem.filter((n) => n !== e.desenhista);

  // Ações: { tipo: 'escolher', i } (quem desenha) | { tipo: 'palpite', texto } (os outros).
  function aplicar(e, nome, a, agora) {
    const t = agora == null ? Date.now() : agora;
    if (e.fim || !a || !e.ordem.includes(nome)) return false;
    if (a.tipo === 'escolher') {
      if (e.fase !== 'escolha' || nome !== e.desenhista) return false;
      comecarDesenho(e, Number(a.i), t);
      return true;
    }
    if (a.tipo === 'palpite') {
      if (e.fase !== 'desenho' || nome === e.desenhista || e.acertaram.some((x) => x.nome === nome)) return false;
      if (t - (e.ultimo[nome] || 0) < 450) return false; // um palpite a cada meio segundo
      const texto = limpar(a.texto, 30);
      if (!texto) return false;
      e.ultimo[nome] = t;
      const r = conferir(texto, e.palavra);
      if (r === 'certo') {
        const pontos = 10 + Math.round(40 * Math.max(0, e.ate - t) / e.tempo);
        e.acertaram.push({ nome, pontos });
        evento(e, { t: 'acertou', nome, pontos, ordem: e.acertaram.length });
        if (quemAdivinha(e).every((n) => e.acertaram.some((x) => x.nome === n))) fecharTurno(e, t, 'todos');
      } else if (r === 'quase') {
        e.quase[nome] = { texto, n: e.n + 1 };
        evento(e, { t: 'quase', nome });
      } else evento(e, { t: 'palpite', nome, texto });
      return true;
    }
    return false;
  }
  // Traços que chegam de quem desenha: { i: índice do primeiro (contando desde o começo do turno), o: [traços] }.
  // Só aceita a continuação exata do que já tem (o que já tinha é pulado); devolve true se guardou algo.
  function tracos(e, nome, d) {
    if (e.fim || e.fase !== 'desenho' || nome !== e.desenhista || !d || !Array.isArray(d.o) || d.o.length > 400) return false;
    let i = Number(d.i), fimAgora = e.base + e.ops.length, k0 = fimAgora - i, mudou = false;
    if (!(i >= 0)) return false;
    // Buraco: só dá para seguir se o lote começa limpando a tela (aí o que faltou não importa).
    if (i > fimAgora) { if (d.o[0] !== 'C') return false; e.base = i + 1; e.ops = []; k0 = 1; mudou = true; }
    for (let k = k0; k < d.o.length; k++) {
      const op = d.o[k];
      if (typeof op !== 'string' || !OP.test(op)) return mudou;
      if (op === 'C') { e.base += e.ops.length + 1; e.ops = []; mudou = true; continue; }
      if (tamanhoOps(e.ops) + op.length > MAX_TINTA) return mudou;
      e.ops.push(op); mudou = true;
    }
    return mudou;
  }
  // Letras que aparecem para quem adivinha: uma na metade do tempo, outra aos três quartos (palavras curtas, só uma).
  function revelarLetra(e, aleatorio) {
    const ocultas = [...e.palavra].map((c, i) => (/[\p{L}\p{N}]/u.test(c) && !e.dicas.includes(i) ? i : -1)).filter((i) => i >= 0);
    if (ocultas.length <= 1) return false;
    e.dicas.push(ocultas[Math.floor((aleatorio || Math.random)() * ocultas.length)]);
    evento(e, { t: 'dica' });
    return true;
  }
  function tick(e, agora, aleatorio) {
    const t = agora == null ? Date.now() : agora;
    if (e.fim) return false;
    if (e.fase === 'escolha' && t >= e.ate) { comecarDesenho(e, 0, t); return true; }
    if (e.fase === 'desenho') {
      if (t >= e.ate) { fecharTurno(e, t, 'tempo'); return true; }
      const passou = (t - e.inicio) / e.tempo, letras = colado(e.palavra).length;
      const quer = (passou >= 0.5 ? 1 : 0) + (passou >= 0.75 && letras >= 5 ? 1 : 0);
      if (e.dicas.length < quer && revelarLetra(e, aleatorio)) return true;
      return false;
    }
    if (e.fase === 'revela' && t >= e.ate) { novoTurno(e, aleatorio, t); return true; }
    return false;
  }
  function sair(e, nome, agora) {
    const t = agora == null ? Date.now() : agora;
    if (!e.ordem.includes(nome) || e.fim) return;
    e.ordem = e.ordem.filter((n) => n !== nome);
    evento(e, { t: 'saiu', nome });
    if (e.ordem.length < 2) { terminar(e); return; }
    if (nome === e.desenhista && (e.fase === 'escolha' || e.fase === 'desenho')) fecharTurno(e, t, 'saiu');
    else if (e.fase === 'desenho' && quemAdivinha(e).every((n) => e.acertaram.some((x) => x.nome === n))) fecharTurno(e, t, 'todos');
  }
  // A palavra com as letras escondidas: "_ _ _ _" (espaço e hífen aparecem; as letras reveladas também).
  function mascara(e) {
    return [...e.palavra].map((c, i) => (/[\p{L}\p{N}]/u.test(c) && !e.dicas.includes(i) ? '_' : c)).join('');
  }
  function visao(e, nome, agora) {
    const t = agora == null ? Date.now() : agora;
    const desenha = nome === e.desenhista, acertou = e.acertaram.some((x) => x.nome === nome);
    const ve = desenha || acertou || e.fase === 'revela' || !!e.fim;
    const v = {
      fase: e.fase, turno: e.turno, turnos: e.fila.length, desenhista: e.desenhista, ordem: e.ordem, placar: e.placar,
      falta: Math.max(0, e.ate - t), tempo: e.tempo, opcoes: desenha && e.fase === 'escolha' ? e.opcoes : null,
      palavra: ve && e.palavra ? e.palavra : null, mascara: e.palavra ? mascara(e) : null, acertaram: e.acertaram,
      base: e.base, ops: e.fase === 'desenho' || e.fase === 'revela' ? e.ops : [], quase: e.quase[nome] || null,
      pontosTurno: e.pontosTurno, ev: e.ev, n: e.n, fim: e.fim,
    };
    return v;
  }
  // No chat ninguém escreve a palavra (quem já acertou e quem desenha; os outros chutam no campo do jogo).
  function chatProibido(e, texto) {
    if (!e || !e.palavra || e.fase !== 'desenho') return null;
    const igual = conferir(texto, e.palavra) !== 'errado' || colado(texto).includes(colado(e.palavra));
    return igual || normal(texto).split(' ').some((w) => conferir(w, e.palavra) === 'certo') ? e.palavra : null;
  }

  const api = { PALAVRAS: LISTA, W, H, CORES, TAMANHOS, OP, MAX_TINTA, ESCOLHA, REVELA, coord, valor, normal, conferir, nova, aplicar, tracos, tick, sair, visao, mascara, chatProibido };
  raiz.VL = raiz.VL || {};
  raiz.VL.desenho = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
