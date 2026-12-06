// Gírias, abreviações e risadas do chat (pedido do usuário em 2026-12-06: "a tradução precisa entender
// abreviações e gírias"). O tradutor do Chrome erra em "vc tá onde mano kkkk"; antes de traduzir, cada
// abreviação vira a palavra inteira ("você está onde"), letras esticadas encolhem ("simmmm" → "sim") e
// as risadas saem do texto e voltam no jeito de rir do outro idioma (kkkk → hahaha → jajaja).
// Puro: roda no navegador e no Node (testes).
(function (raiz) {
  'use strict';
  const VL = raiz.VL = raiz.VL || {};

  // Uma palavra por vez (o texto é cortado em palavras). Só gírias neutras: nada de palavrão.
  const PALAVRAS = {
    pt: {
      vc: 'você', vcs: 'vocês', voce: 'você', voces: 'vocês', ce: 'você', 'cê': 'você', oce: 'você',
      tb: 'também', tbm: 'também', tmb: 'também', tambem: 'também',
      q: 'que', oq: 'o que', pq: 'porque', pk: 'porque', p: 'para', pra: 'para', pro: 'para o', pros: 'para os', d: 'de',
      n: 'não', nao: 'não', naum: 'não', 'ñ': 'não', s: 'sim', ss: 'sim', sim: 'sim',
      mt: 'muito', mto: 'muito', mlt: 'muito', mta: 'muita', mts: 'muitos', mtas: 'muitas', dms: 'demais',
      msm: 'mesmo', mermo: 'mesmo', mds: 'meu Deus', pfv: 'por favor', pf: 'por favor', pfvr: 'por favor', pls: 'por favor',
      obg: 'obrigado', obgd: 'obrigado', obgda: 'obrigada', brigado: 'obrigado', brigada: 'obrigada', vlw: 'obrigado', valeu: 'obrigado',
      flw: 'tchau', falou: 'tchau', fui: 'tchau', tmj: 'estamos juntos', blz: 'tudo bem', fmz: 'tudo certo', firmeza: 'tudo certo',
      tlgd: 'sabe', tlg: 'sabe', sla: 'não sei', slk: 'nossa', nss: 'nossa', nssa: 'nossa', pdc: 'pode crer', sqn: 'só que não', pdp: 'pode ser',
      hj: 'hoje', amn: 'amanhã', amnh: 'amanhã', dps: 'depois', agr: 'agora', aki: 'aqui', aq: 'aqui', cmg: 'comigo', ctg: 'contigo',
      td: 'tudo', tds: 'todos', tdb: 'tudo bem', tdbm: 'tudo bem', bjs: 'beijos', bjos: 'beijos', bj: 'beijo', msg: 'mensagem',
      vdd: 'verdade', qnd: 'quando', qdo: 'quando', qd: 'quando', qm: 'quem', ngm: 'ninguém', nd: 'nada', nda: 'nada',
      qlq: 'qualquer', qqr: 'qualquer', sdds: 'saudades', sdd: 'saudade', kd: 'onde está', cd: 'onde está', cade: 'onde está', 'cadê': 'onde está',
      neh: 'não é', 'né': 'não é', ne: 'não é', eh: 'é', axo: 'acho', fzr: 'fazer', fds: 'fim de semana', add: 'adicionar',
      cel: 'celular', net: 'internet', gnt: 'gente', glr: 'galera', nois: 'nós', 'nóis': 'nós', tamo: 'estamos', to: 'estou', 'tô': 'estou',
      ta: 'está', 'tá': 'está', tava: 'estava', tavam: 'estavam', tao: 'tão', entao: 'então', ent: 'então', entt: 'então',
      eae: 'e aí', eai: 'e aí', iae: 'e aí', 'eaí': 'e aí', eaew: 'e aí', oie: 'oi', oii: 'oi', bora: 'vamos', partiu: 'vamos', vamo: 'vamos',
      daora: 'legal', dahora: 'legal', zuera: 'brincadeira', zoeira: 'brincadeira', zoera: 'brincadeira', rlx: 'relaxa', mlk: 'garoto',
      mina: 'garota', krl: 'caramba', crl: 'caramba', pqp: 'caramba', tendi: 'entendi', perai: 'espera', 'peraí': 'espera', pera: 'espera',
      suave: 'tranquilo', pse: 'pois é', tlvz: 'talvez', tbem: 'também', dnv: 'de novo', vlr: 'valor', clr: 'claro', lgl: 'legal',
    },
    en: {
      u: 'you', ur: 'your', r: 'are', ya: 'you', yall: 'you all', idk: "I don't know", idc: "I don't care", ik: 'I know',
      brb: 'be right back', btw: 'by the way', tbh: 'to be honest', ngl: 'not going to lie', imo: 'in my opinion', omg: 'oh my god',
      wyd: 'what are you doing', hbu: 'how about you', wbu: 'how about you', rn: 'right now', pls: 'please', plz: 'please',
      thx: 'thanks', thnx: 'thanks', ty: 'thank you', tysm: 'thank you so much', np: 'no problem', gonna: 'going to', wanna: 'want to',
      gotta: 'have to', gimme: 'give me', lemme: 'let me', dunno: "don't know", cuz: 'because', coz: 'because', bc: 'because', cos: 'because',
      nvm: 'never mind', fr: 'for real', irl: 'in real life', dm: 'private message', bf: 'boyfriend', gf: 'girlfriend', bff: 'best friend',
      jk: 'just kidding', ofc: 'of course', wtf: 'what the heck', ppl: 'people', msg: 'message', tmr: 'tomorrow', tmrw: 'tomorrow',
      gn: 'good night', gm: 'good morning', b4: 'before', l8r: 'later', cya: 'see you', sup: "what's up", wassup: "what's up", wsp: "what's up",
      ily: 'I love you', luv: 'love', bday: 'birthday', srsly: 'seriously', prolly: 'probably', tho: 'though', thru: 'through', ez: 'easy',
      afk: 'away', k: 'ok', im: "I'm", dont: "don't", cant: "can't", thats: "that's", whats: "what's", didnt: "didn't", doesnt: "doesn't",
      isnt: "isn't", youre: "you're", ive: "I've", gud: 'good', pic: 'picture', pics: 'pictures', bruh: 'bro',
    },
    es: {
      q: 'que', k: 'que', ke: 'que', xq: 'porque', xk: 'porque', pq: 'porque', porq: 'porque', tb: 'también', tmb: 'también', tmbn: 'también',
      tambien: 'también', tqm: 'te quiero mucho', tkm: 'te quiero mucho', ntp: 'no te preocupes', nd: 'nada', d: 'de', x: 'por',
      xfa: 'por favor', porfa: 'por favor', pls: 'por favor', grax: 'gracias', grcs: 'gracias', gcs: 'gracias', bn: 'bien', bno: 'bueno',
      msj: 'mensaje', salu2: 'saludos', bss: 'besos', tons: 'entonces', ntons: 'entonces', toy: 'estoy', tas: 'estás', ta: 'está',
      pa: 'para', 'mñn': 'mañana', finde: 'fin de semana', wey: 'amigo', 'güey': 'amigo', we: 'amigo', wei: 'amigo', neta: 'en serio',
      chido: 'genial', 'chévere': 'genial', chevere: 'genial', guay: 'genial', 'bacán': 'genial', bacan: 'genial', dnd: 'donde',
      cdo: 'cuando', cnd: 'cuando', vdd: 'verdad', ola: 'hola', aki: 'aquí', aca: 'acá', nose: 'no sé', nc: 'no sé', ps: 'pues',
      pos: 'pues', sip: 'sí', nop: 'no', tmbien: 'también', xd: 'jaja',
    },
  };
  // Palavras que existem em outros idiomas ("to", "pro", "we", "nose"): trocam normalmente, mas não
  // servem para adivinhar o idioma da frase.
  const NAO_ADIVINHA = {
    pt: new Set(['to', 'pro', 'pros', 'add', 'net', 'ne', 'd', 'p', 'mina']),
    en: new Set(['k', 'im', 'dm', 'r']),
    es: new Set(['we', 'nose', 'ola', 'ps', 'x', 'd', 'pa', 'pos', 'aca']),
  };
  // Letras com acento que só aparecem num dos idiomas ajudam a adivinhar.
  const LETRAS = { pt: /[ãõç]/i, es: /[ñ¿¡]/i };
  const RISADAS = [
    ['pt', /^(?:k{2,}|(?:k[sj]){2,}k?|(?:rs){2,}r?|kk+j+k*)$/i],
    ['es', /^(?:j[aeisoj]){2,}j?$/i],
    ['en', /^(?:a?(?:h[aeiu]){2,}h?|lol+|lmao+|lmfao+|rofl+)$/i],
  ];
  const RISADA_DE = { pt: 'kkkkk', es: 'jajaja' };
  const PALAVRA = /[\p{L}\p{N}']+/gu;
  const LINK = /(?:https?:\/\/|www\.)\S+/gi;

  function risadaDe(token) {
    for (const [idioma, re] of RISADAS) if (re.test(token)) return idioma;
    return null;
  }
  function risada(idioma) { return RISADA_DE[idioma] || 'hahaha'; }
  // "simmmm" → "sim", "carrrro" → "carro"; em inglês fica a letra dobrada ("goood" → "good").
  function encolher(token, idioma) {
    return token.replace(/(\p{L})\1{2,}/gu, (m, l) => (idioma === 'en' || /[rs]/i.test(l) ? l + l : l));
  }

  // Separa o que não se traduz: @apelido do começo, links e risadas.
  function separar(texto) {
    let resto = String(texto || '').trim();
    const m = /^(@\S+)\s+/.exec(resto);
    const antes = m ? m[1] + ' ' : '';
    if (m) resto = resto.slice(m[0].length);
    const links = resto.match(LINK) || [];
    resto = resto.replace(LINK, ' ');
    const palavras = resto.match(PALAVRA) || [];
    let risoIdioma = null, risoNoComeco = false, primeiraPalavra = true;
    resto = resto.replace(PALAVRA, function (p) {
      const r = risadaDe(p);
      if (r) { risoIdioma = risoIdioma || r; if (primeiraPalavra) risoNoComeco = true; return ' '; }
      primeiraPalavra = false;
      return p;
    });
    const corpo = resto.replace(/\s+/g, ' ').replace(/\s+([,.!?;:])/g, '$1').trim();
    const temLetra = /\p{L}/u.test(corpo);
    return { antes, corpo: temLetra ? corpo : '', resto: temLetra ? '' : corpo, links, riso: risoIdioma ? { idioma: risoIdioma, comeco: risoNoComeco && palavras.length > 1 } : null };
  }

  // Idioma provável pelas gírias, risadas e letras (null quando não dá para saber ou empata).
  function adivinhar(texto, riso) {
    const pontos = { pt: 0, en: 0, es: 0 };
    for (const p of String(texto || '').toLowerCase().match(PALAVRA) || []) {
      for (const idioma in PALAVRAS) {
        if (NAO_ADIVINHA[idioma].has(p)) continue;
        if (Object.prototype.hasOwnProperty.call(PALAVRAS[idioma], p) || Object.prototype.hasOwnProperty.call(PALAVRAS[idioma], encolher(p, idioma))) pontos[idioma]++;
      }
    }
    for (const idioma in LETRAS) if (LETRAS[idioma].test(texto)) pontos[idioma] += 2;
    if (riso && pontos[riso.idioma] !== undefined) pontos[riso.idioma]++;
    const ordem = Object.entries(pontos).sort((a, b) => b[1] - a[1]);
    return ordem[0][1] > 0 && ordem[0][1] > ordem[1][1] ? ordem[0][0] : null;
  }

  // Troca as abreviações e gírias do idioma pelas palavras inteiras.
  function normalizar(texto, idioma) {
    const lista = PALAVRAS[idioma] || {};
    return String(texto || '').replace(PALAVRA, function (p) {
      const curto = encolher(p, idioma);
      const chave = curto.toLowerCase();
      if (!Object.prototype.hasOwnProperty.call(lista, chave)) return curto;
      const troca = lista[chave];
      return /^\p{Lu}/u.test(p) && p.length > 1 ? troca.charAt(0).toUpperCase() + troca.slice(1) : troca;
    });
  }

  // Monta de volta: @apelido, risada no começo ou no fim (no jeito do idioma de destino) e os links.
  function montar(partes, traduzido, para) {
    const riso = partes.riso ? risada(para) : '';
    let s = String(traduzido || '').trim();
    if (riso) s = partes.riso.comeco ? riso + ' ' + s : (s ? s + ' ' : '') + riso;
    if (partes.links.length) s = (s ? s + ' ' : '') + partes.links.join(' ');
    return partes.antes + s.trim();
  }

  const api = { PALAVRAS, separar, adivinhar, normalizar, montar, risada, risadaDe, encolher };
  VL.girias = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
