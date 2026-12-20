// Vagalume — "Criar com IA" do guarda-roupa: monta um visual a partir de um pedido em palavras ("pirata do espaço,
// roxo e prata"), só com peças do jogo. A IA do servidor devolve a intenção (temas, tipo de cada peça, cores); sem
// servidor, entender() lê o pedido por palavras. Aqui fica só o que não depende da tela nem da rede.
// Intenção: { titulo, temas: [tema], cores: [cor], pecas: { parte: { tipo, cor } } } — nomes de core/pecas-ia.js.
(function (raiz) {
  'use strict';
  const PARTES = ['hr', 'ha', 'he', 'ea', 'fa', 'ch', 'cc', 'ca', 'wa', 'lg', 'sh'];
  const CORES = {
    preto: '1b1b1f', branco: 'f4f4f4', cinza: '8c8c8c', prata: 'c9ced6', vermelho: 'd32f2f', vinho: '7b1e2e', rosa: 'f48fb1',
    laranja: 'f57c00', amarelo: 'fdd835', dourado: 'd4a017', bege: 'd7c4a3', marrom: '7a4a2a', verde: '43a047',
    'verde-escuro': '1e5631', 'verde-limao': 'b6e43a', azul: '1e63d6', 'azul-claro': '7ec8f2', 'azul-escuro': '1a2a6c',
    turquesa: '1abc9c', roxo: '7b3fb0', lilas: 'c39bd3', castanho: '5a3a22', loiro: 'e8c66a', ruivo: 'b5481d', grisalho: 'a8a8a8',
  };
  // Palavras do pedido → cores (sem acento, minúsculas). "claro"/"escuro" logo depois mudam o tom quando há.
  const PALAVRAS_COR = {
    preto: 'preto', preta: 'preto', negro: 'preto', black: 'preto', branco: 'branco', branca: 'branco', white: 'branco',
    cinza: 'cinza', prata: 'prata', prateado: 'prata', prateada: 'prata', vermelho: 'vermelho', vermelha: 'vermelho',
    red: 'vermelho', vinho: 'vinho', bordo: 'vinho', rosa: 'rosa', pink: 'rosa', laranja: 'laranja', amarelo: 'amarelo',
    amarela: 'amarelo', dourado: 'dourado', dourada: 'dourado', ouro: 'dourado', bege: 'bege', marrom: 'marrom',
    verde: 'verde', azul: 'azul', blue: 'azul', turquesa: 'turquesa', ciano: 'turquesa', roxo: 'roxo', roxa: 'roxo',
    violeta: 'roxo', purpura: 'roxo', lilas: 'lilas', castanho: 'castanho', loiro: 'loiro', loira: 'loiro', ruivo: 'ruivo',
    ruiva: 'ruivo', grisalho: 'grisalho', neon: 'verde-limao', limao: 'verde-limao',
  };
  const TONS = { verde: { escuro: 'verde-escuro', claro: 'verde-limao' }, azul: { escuro: 'azul-escuro', claro: 'azul-claro' }, roxo: { claro: 'lilas' }, vermelho: { escuro: 'vinho' } };
  // Palavras → temas (o nome do tema também vale).
  const PALAVRAS_TEMA = {
    pirata: 'corsario capitao-gancho', espaco: 'espacial astronauta galaxia alien planeta foguete cosmico', robo: 'robot ciborgue futurista cyber androide tecnologico',
    medieval: 'cavaleiro guerreiro armadura gladiador', viking: 'vikings', realeza: 'rei rainha principe princesa real nobre imperador imperatriz',
    militar: 'soldado exercito camuflado guerra', policia: 'policial guarda xerife', esporte: 'esportivo atleta futebol academia basquete jogador',
    praia: 'verao havaiano surf surfista piscina tropical', mar: 'sereia marinheiro marujo oceano mergulhador', inverno: 'frio neve gelo',
    natal: 'natalino noel rena', halloween: 'abobora assustador', terror: 'zumbi caveira sangue monstro vampiro esqueleto horror macabro',
    demonio: 'diabo diabinho capeta inferno', anjo: 'angelical celestial', fantasia: 'fada elfo unicornio dragao fantastico fantasiado',
    magia: 'mago maga bruxo bruxa feiticeiro feiticeira magico', animal: 'bicho gato cachorro urso coelho raposa tigre leao panda pinguim',
    fofo: 'fofa fofinho fofinha kawaii cute meigo meiga delicado', elegante: 'chique social formal gala terno smoking luxo',
    festa: 'balada aniversario', carnaval: 'carnavalesco', punk: 'rock roqueiro metal rebelde', gotico: 'gotica dark emo sombrio',
    urbano: 'street streetwear rapper skate skatista trap', hippie: 'boho reggae rasta', country: 'cowboy caipira fazenda faroeste sertanejo vaqueiro junina',
    oriental: 'japones japonesa chines chinesa samurai asiatico anime', egito: 'egipcio egipcia farao mumia', grego: 'grega romano romana toga',
    safari: 'explorador exploradora aventureiro selva', aviador: 'piloto', chef: 'cozinheiro cozinheira padeiro', medico: 'medica enfermeiro enfermeira doutor cientista',
    heroi: 'heroina super-heroi superheroi vilao', palhaco: 'circo', escola: 'estudante escolar colegial', noiva: 'casamento',
    detetive: 'investigador espiao', ninja: 'ninjas', steampunk: 'vitoriano', operario: 'obra pedreiro', engracado: 'meme zoeira divertido',
    natureza: 'floresta planta folhas', colorido: 'arco-iris multicolorido rainbow', musica: 'musico banda guitarrista cantor',
  };
  // Palavras → [parte, tipo]. Frases com mais de uma palavra são procuradas no texto todo.
  const PALAVRAS_PECA = [
    ['rabo de cavalo', 'hr', 'rabo'], ['cabelo longo', 'hr', 'longo'], ['cabelo comprido', 'hr', 'longo'], ['cabelo curto', 'hr', 'curto'],
    ['tapa olho', 'ea', 'tapa-olho'], ['tapa-olho', 'ea', 'tapa-olho'], ['oculos escuros', 'ea', 'oculos'], ['manga longa', 'ch', 'manga-longa'],
    ['careca', 'hr', 'careca'], ['cacheado', 'hr', 'cacheado'], ['cacheada', 'hr', 'cacheado'], ['afro', 'hr', 'afro'], ['trancas', 'hr', 'trancas'],
    ['coque', 'hr', 'coque'], ['moicano', 'hr', 'moicano'], ['dreads', 'hr', 'dreads'], ['franja', 'hr', 'franja'], ['topete', 'hr', 'topete'],
    ['chapeu', 'ha', 'chapeu'], ['bone', 'ha', 'bone'], ['gorro', 'ha', 'gorro'], ['touca', 'ha', 'gorro'], ['cartola', 'ha', 'cartola'],
    ['boina', 'ha', 'boina'], ['capacete', 'ha', 'capacete'], ['coroa', 'ha', 'coroa'], ['capuz', 'ha', 'capuz'], ['turbante', 'ha', 'turbante'],
    ['bandana', 'ha', 'bandana'], ['tiara', 'he', 'tiara'], ['laco', 'he', 'laco'], ['fone', 'he', 'fone'], ['brinco', 'he', 'brinco'],
    ['orelhas', 'he', 'orelhas'], ['chifres', 'he', 'chifres'], ['aureola', 'he', 'aureola'], ['oculos', 'ea', 'oculos'], ['monoculo', 'ea', 'monoculo'],
    ['barba', 'fa', 'barba'], ['bigode', 'fa', 'bigode'], ['mascara', 'fa', 'mascara'], ['vestido', 'ch', 'vestido'], ['camiseta', 'ch', 'camiseta'],
    ['camisa', 'ch', 'camisa'], ['regata', 'ch', 'regata'], ['moletom', 'ch', 'moletom'], ['blusa', 'ch', 'camiseta'], ['top', 'ch', 'top'],
    ['kimono', 'ch', 'kimono'], ['quimono', 'ch', 'kimono'], ['tunica', 'ch', 'tunica'], ['jaqueta', 'cc', 'jaqueta'], ['casaco', 'cc', 'casaco'],
    ['sobretudo', 'cc', 'sobretudo'], ['capa', 'cc', 'capa'], ['blazer', 'cc', 'blazer'], ['jaleco', 'cc', 'jaleco'], ['colete', 'cc', 'colete'],
    ['cachecol', 'ca', 'cachecol'], ['colar', 'ca', 'colar'], ['mochila', 'ca', 'mochila'], ['asas', 'ca', 'asas'], ['gravata', 'ca', 'gravata'],
    ['espada', 'ca', 'espada'], ['guitarra', 'ca', 'guitarra'], ['cinto', 'wa', 'cinto'], ['rabo', 'wa', 'rabo'], ['cauda', 'wa', 'rabo'],
    ['calca', 'lg', 'calca'], ['saia', 'lg', 'saia'], ['shorts', 'lg', 'shorts'], ['short', 'lg', 'shorts'], ['bermuda', 'lg', 'shorts'],
    ['tenis', 'sh', 'tenis'], ['sapato', 'sh', 'sapato'], ['bota', 'sh', 'bota'], ['botas', 'sh', 'bota'], ['salto', 'sh', 'salto'],
    ['sandalia', 'sh', 'sandalia'], ['chinelo', 'sh', 'sandalia'], ['pantufa', 'sh', 'pantufa'], ['patins', 'sh', 'patins'],
  ];
  const FEMININAS = ['vestido', 'saia', 'salto', 'top'];
  const sem = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  let indiceTemas = null;
  function temaDaPalavra(p) {
    if (!indiceTemas) {
      indiceTemas = {};
      for (const [tema, lista] of Object.entries(PALAVRAS_TEMA)) { indiceTemas[tema] = tema; for (const w of lista.split(' ')) indiceTemas[w] = tema; }
    }
    return indiceTemas[p] || null;
  }

  // Leitura do pedido sem a IA: temas, cores (na ordem em que aparecem) e as peças citadas.
  function entender(texto) {
    const t = sem(texto).replace(/[^a-z0-9\s-]/g, ' ');
    const palavras = t.split(/\s+/).filter(Boolean);
    const temas = [], cores = [], pecas = {};
    palavras.forEach(function (p, i) {
      const tema = temaDaPalavra(p);
      if (tema && !temas.includes(tema)) temas.push(tema);
      let cor = PALAVRAS_COR[p];
      if (cor) {
        const tom = TONS[cor] && TONS[cor][palavras[i + 1]];
        if (tom) cor = tom;
        if (!cores.includes(cor)) cores.push(cor);
      }
    });
    for (const [frase, parte, tipo] of PALAVRAS_PECA) {
      if (pecas[parte]) continue;
      const i = (' ' + t + ' ').indexOf(' ' + frase + ' ');
      if (i < 0) continue;
      // A cor dita logo depois da peça vai para ela ("capa roxa").
      const depois = (' ' + t + ' ').slice(i + frase.length + 2).split(/\s+/).filter(Boolean);
      const cor = PALAVRAS_COR[depois[0]];
      pecas[parte] = { tipo, cor: cor || '' };
    }
    if (pecas.hr && /\bcabelo\s+(\w+)/.test(t)) { const c = PALAVRAS_COR[/\bcabelo\s+(\w+)/.exec(t)[1]]; if (c) pecas.hr.cor = c; }
    else { const m = /\bcabelo\s+(\w+)/.exec(t); if (m && PALAVRAS_COR[m[1]]) pecas.hr = { tipo: '', cor: PALAVRAS_COR[m[1]] }; }
    return { titulo: '', temas: temas.slice(0, 4), cores: cores.slice(0, 4), pecas };
  }

  // Confere a resposta do servidor (fronteira de confiança): só nomes conhecidos, tamanhos limitados.
  function validar(obj, vocab) {
    const v = vocab || (raiz.VL && raiz.VL.pecasIA) || { TEMAS: [], TIPOS: {} };
    const o = obj && typeof obj === 'object' ? obj : {};
    const lista = (x, ok, max) => (Array.isArray(x) ? x : []).map(String).filter((s, i, a) => ok(s) && a.indexOf(s) === i).slice(0, max);
    const saida = {
      titulo: String(o.titulo || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 40),
      temas: lista(o.temas, (s) => v.TEMAS.includes(s), 4),
      cores: lista(o.cores, (s) => !!CORES[s], 4),
      pecas: {},
    };
    const pecas = o.pecas && typeof o.pecas === 'object' ? o.pecas : {};
    for (const parte of PARTES) {
      const p = pecas[parte];
      if (!p || typeof p !== 'object') continue;
      const tipo = String(p.tipo || '');
      const cor = String(p.cor || '');
      const tipoOk = tipo === 'nenhum' || ((v.TIPOS[parte] || []).includes(tipo));
      const corOk = !!CORES[cor];
      if (tipoOk || corOk) saida.pecas[parte] = { tipo: tipoOk ? tipo : '', cor: corOk ? cor : '' };
    }
    return saida;
  }

  function rgb(hex) { const n = parseInt(hex, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function distancia(a, b) { const x = rgb(a), y = rgb(b); return Math.hypot((x[0] - y[0]) * 0.8, x[1] - y[1], (x[2] - y[2]) * 0.6); }
  function corDaPaleta(paleta, nome) {
    const hex = CORES[nome];
    if (!hex || !paleta || !paleta.length) return null;
    let melhor = paleta[0], d = Infinity;
    for (const c of paleta) { const x = distancia(c.hex, hex); if (x < d) { d = x; melhor = c; } }
    return melhor.id;
  }
  function partesDoVisual(visual) {
    const m = {};
    for (const p of String(visual || '').split('.')) { const a = p.split('-'); if (a.length >= 2 && /^[a-z]{2}$/.test(a[0])) m[a[0]] = a.slice(1).map(Number); }
    return m;
  }

  // Monta o visual. ctx: { catalogo (VL.dadosJogo.figuras()), genero, atual (visual de agora: pele e cabelo vêm dele),
  // sorteio (Math.random por padrão; outro sorteio = outra variação), rotulos(parte, id) }.
  function montar(intencao, ctx) {
    const cat = ctx.catalogo;
    const g = ctx.genero === 'F' ? 'F' : 'M';
    const rnd = ctx.sorteio || Math.random;
    const rotulos = ctx.rotulos || ((parte, id) => raiz.VL.pecasIA.rotulos(parte, id));
    const temas = intencao.temas || [];
    const cores = intencao.cores || [];
    const atual = partesDoVisual(ctx.atual);
    const saida = [];
    const escolhas = {};
    // Pele e cabelo de agora só valem se o jogo deixa aquela peça no corpo escolhido.
    const serve = (parte, id) => !!(cat.tipos[parte] && cat.tipos[parte].sets.some((s) => s.id === id && (s.g === g || s.g === 'U')));
    const hd = atual.hd && serve('hd', atual.hd[0]) ? atual.hd : [g === 'F' ? 600 : 180, (atual.hd && atual.hd[1]) || 1];
    saida.push('hd-' + hd.join('-'));
    // Cor de cada parte quando o pedido não diz: as cores do pedido pela ordem de importância.
    const PAPEL = { ch: 0, cc: 1, lg: 1, ha: 1, sh: 2, ca: 2, wa: 2, he: 0, ea: 3, fa: 3 };
    PARTES.forEach(function (parte) {
      const tipoCat = cat.tipos[parte];
      if (!tipoCat) return;
      const pedido = (intencao.pecas || {})[parte] || null;
      const obrigatoria = tipoCat.obrigatorio ? !!tipoCat.obrigatorio[g] : parte === 'ch' || parte === 'lg';
      const paleta = cat.paletas[tipoCat.paleta] || [];
      if (pedido && pedido.tipo === 'nenhum' && !obrigatoria) return;
      // Cabelo sem pedido de tipo: fica o de agora (só muda a cor, se pedida).
      if (parte === 'hr' && atual.hr && serve('hr', atual.hr[0]) && !(pedido && pedido.tipo && pedido.tipo !== 'nenhum')) {
        const c = pedido && pedido.cor ? corDaPaleta(paleta, pedido.cor) : atual.hr[1];
        saida.push(['hr', atual.hr[0]].concat(c != null ? [c] : []).concat(atual.hr.slice(2)).join('-'));
        return;
      }
      const sets = tipoCat.sets.filter((s) => s.g === g || s.g === 'U');
      if (!sets.length) return;
      const querTipo = pedido && pedido.tipo && pedido.tipo !== 'nenhum' ? pedido.tipo : '';
      const corPedida = (pedido && pedido.cor) || cores[(PAPEL[parte] || 0) % Math.max(1, cores.length)] || '';
      let melhor = null, nota = -Infinity, temaMax = 0;
      for (const s of sets) {
        const r = rotulos(parte, s.id);
        if (!r.length) continue;
        let n = 0, t = 0;
        if (querTipo) n += r.includes(querTipo) ? 8 : 0;
        for (const tema of temas) if (r.includes(tema)) t += 3;
        n += t;
        if (corPedida) n += s.cores ? 1 : -1;
        // Peças que o jogo deixa para os dois, mas que num avatar masculino só entram se pedidas.
        if (g === 'M' && !querTipo && r.some((x) => FEMININAS.includes(x))) n -= 6;
        n += rnd() * 2.5;
        if (n > nota) { nota = n; melhor = s; temaMax = t; }
      }
      if (!melhor) return;
      const temTipo = querTipo && rotulos(parte, melhor.id).includes(querTipo);
      // Partes que podem ficar de fora só entram quando o pedido pede ou quando a peça combina com o tema
      // (aí, com um sorteio, para as variações não ficarem iguais).
      if (!obrigatoria && parte !== 'sh' && !temTipo && !(temaMax > 0 && (pedido || rnd() < 0.65))) return;
      // Peça obrigatória sem nada pedido: uma comum (camiseta, calça, tênis) em vez de uma temática qualquer.
      if (!temTipo && temaMax === 0 && (obrigatoria || parte === 'sh')) {
        const comum = { ch: 'camiseta', lg: 'calca', sh: 'tenis' }[parte];
        const lista = comum ? sets.filter((s) => rotulos(parte, s.id).includes(comum)) : [];
        if (lista.length) melhor = lista[Math.floor(rnd() * lista.length)];
      }
      escolhas[parte] = melhor.id;
      const pecaCores = [];
      // Sem cor no pedido: um tom neutro sorteado (cada variação sai de um jeito).
      const NEUTRAS = ['preto', 'branco', 'cinza', 'azul-escuro', 'vinho', 'marrom', 'bege'];
      if (melhor.cores >= 1) pecaCores.push(corDaPaleta(paleta, corPedida || NEUTRAS[Math.floor(rnd() * NEUTRAS.length)]));
      if (melhor.cores >= 2) {
        const outra = cores.find((c) => c !== corPedida) || (corPedida === 'preto' ? 'branco' : 'preto');
        pecaCores.push(corDaPaleta(paleta, outra));
      }
      saida.push([parte, melhor.id].concat(pecaCores.filter((c) => c != null)).join('-'));
    });
    return { visual: saida.join('.'), genero: g, escolhas };
  }

  const api = { PARTES, CORES, entender, validar, montar, corDaPaleta, partesDoVisual };
  raiz.VL = raiz.VL || {};
  raiz.VL.visualIA = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
