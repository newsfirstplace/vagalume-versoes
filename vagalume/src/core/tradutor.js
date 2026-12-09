// Tradução com o tradutor embutido do Chrome (Translator e LanguageDetector, Chrome 138 ou mais novo
// no computador). Roda no próprio navegador: o texto não sai para nenhum servidor. Os modelos de
// idioma são baixados pelo Chrome na primeira vez (precisa de um clique: o botão de traduzir serve).
// Antes de traduzir, gírias, abreviações e risadas passam por core/girias.js.
(function (raiz) {
  'use strict';
  const VL = raiz.VL = raiz.VL || {};
  const IDIOMAS = { pt: 'Português', en: 'Inglês', es: 'Espanhol', fr: 'Francês', it: 'Italiano', de: 'Alemão', nl: 'Holandês', tr: 'Turco', ru: 'Russo', ar: 'Árabe', ja: 'Japonês', ko: 'Coreano', zh: 'Chinês' };
  const MAX_CACHE = 300;

  function criar(api, girias) {
    const g = api || raiz;
    const G = girias || VL.girias || null;
    const tradutores = new Map();
    const cache = new Map();
    let detector = null;
    function disponivel() { return !!(g.Translator && typeof g.Translator.create === 'function'); }
    async function detectarDetalhe(texto) {
      const D = g.LanguageDetector;
      if (!D || !D.create) return null;
      const usar = async () => {
        if (!detector) { detector = D.create(); detector.catch(() => { detector = null; }); }
        return (await (await detector).detect(texto))[0];
      };
      // Detector parado muito tempo pode ter sido liberado pelo Chrome: cria outro e tenta de novo uma vez.
      const r = await usar().catch((e) => { if (e && e.name === 'NotAllowedError') throw e; descartar(detector); detector = null; return usar(); });
      return r && r.detectedLanguage !== 'und' ? { idioma: String(r.detectedLanguage).split('-')[0], confianca: r.confidence || 0 } : null;
    }
    async function detectar(texto) {
      const r = await detectarDetalhe(texto);
      return r && r.confianca >= 0.4 ? r.idioma : null;
    }
    function descartar(p) { if (p) p.then((x) => x && typeof x.destroy === 'function' && x.destroy()).catch(() => {}); }
    // Usa o tradutor guardado do par. Depois de muito tempo parado (tradução desligada e ligada de novo, por
    // exemplo), o Chrome libera o modelo e a instância guardada passa a falhar sempre com "Other generic
    // failures occurred" (relato de 2026-12-09): nesse caso cria outra e tenta de novo uma vez.
    async function traduzirCom(de, para, texto) {
      try { return await (await preparar(de, para)).translate(texto); } catch (e) {
        if (e && e.name === 'NotAllowedError') throw e; // precisa de um clique: quem chama espera por ele
        const chave = de + '>' + para;
        descartar(tradutores.get(chave));
        tradutores.delete(chave);
        return (await preparar(de, para)).translate(texto);
      }
    }
    // Cria (ou reaproveita) o tradutor de um par; na primeira vez o Chrome baixa o idioma.
    function preparar(de, para) {
      const T = g.Translator;
      if (!T || !T.create) return Promise.reject(new Error('Seu Chrome não tem o tradutor embutido (precisa do Chrome 138 ou mais novo, no computador).'));
      const chave = de + '>' + para;
      if (!tradutores.has(chave)) {
        const pronto = (async () => {
          const situacao = T.availability ? await T.availability({ sourceLanguage: de, targetLanguage: para }) : 'available';
          if (situacao === 'unavailable') throw new Error('O Chrome não traduz de ' + (IDIOMAS[de] || de) + ' para ' + (IDIOMAS[para] || para) + '.');
          return T.create({ sourceLanguage: de, targetLanguage: para });
        })();
        tradutores.set(chave, pronto);
        pronto.catch(() => tradutores.delete(chave));
      }
      return tradutores.get(chave);
    }
    // Idioma da frase. As gírias e as palavras comuns dão um palpite, com o português na frente (pedido do
    // usuário em 2026-12-06: no hotel quase todo mundo fala português do Brasil). O detector do Chrome só
    // vence o palpite quando está muito seguro e o palpite tem uma pista só; em frase curta ele se perde.
    // Sem pista nenhuma e com o detector em dúvida, a frase é tratada como português.
    async function origemDe(partes) {
      const pontos = G ? G.pontuar(partes.corpo, partes.riso) : null;
      const palpite = G ? G.adivinhar(partes.corpo, partes.riso) : null;
      const base = G ? G.normalizar(partes.corpo, palpite) : partes.corpo;
      const det = await detectarDetalhe(base).catch(() => null);
      if (palpite) {
        const seguro = palpite === 'pt' ? 0.97 : 0.9;
        return det && det.idioma !== palpite && det.confianca >= seguro && pontos[palpite] <= 1 ? det.idioma : palpite;
      }
      return det && det.confianca >= 0.5 ? det.idioma : 'pt';
    }
    // Devolve { texto, de, entendido } ou null quando já está no idioma pedido (ou não há o que traduzir).
    // entendido: a frase como o tradutor recebeu, sem gírias e abreviações.
    function traduzir(texto, para, de) {
      if (!disponivel()) return Promise.reject(new Error('Seu Chrome não tem o tradutor embutido (precisa do Chrome 138 ou mais novo, no computador).'));
      const bruto = String(texto || '').trim();
      if (!bruto || !IDIOMAS[para]) return Promise.resolve(null);
      const chave = para + '|' + (de || '') + '|' + bruto;
      if (cache.has(chave)) return cache.get(chave);
      const feito = (async () => {
        const partes = G ? G.separar(bruto) : { antes: '', corpo: bruto, links: [], riso: null };
        if (!partes.corpo) return null;
        const origem = de || await origemDe(partes);
        if (origem === para) return null;
        const entendido = G ? G.normalizar(partes.corpo, origem) : partes.corpo;
        const traduzido = await traduzirCom(origem, para, entendido);
        // O tradutor devolveu a mesma frase (nome, palavra que não muda): não há o que mostrar.
        const igual = (a) => String(a || '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
        if (!igual(traduzido) || igual(traduzido) === igual(entendido)) return null;
        return { texto: G ? G.montar(partes, traduzido, para) : traduzido, de: origem, entendido };
      })();
      cache.set(chave, feito);
      feito.catch(() => cache.delete(chave));
      if (cache.size > MAX_CACHE) cache.delete(cache.keys().next().value);
      return feito;
    }
    return { traduzir, detectar, disponivel, preparar };
  }

  VL.tradutor = Object.assign({ IDIOMAS, criar }, criar());
  if (typeof module !== 'undefined' && module.exports) module.exports = VL.tradutor;
})(typeof globalThis !== 'undefined' ? globalThis : this);
