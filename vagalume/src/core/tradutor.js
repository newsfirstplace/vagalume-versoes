// Tradução com o tradutor embutido do Chrome (Translator e LanguageDetector, Chrome 138 ou mais novo
// no computador). Roda no próprio navegador: o texto não sai para nenhum servidor. Os modelos de
// idioma são baixados pelo Chrome na primeira vez (precisa de um clique: o botão de traduzir serve).
(function (raiz) {
  'use strict';
  const VL = raiz.VL = raiz.VL || {};
  const IDIOMAS = { pt: 'Português', en: 'Inglês', es: 'Espanhol', fr: 'Francês', it: 'Italiano', de: 'Alemão', nl: 'Holandês', tr: 'Turco', ru: 'Russo', ar: 'Árabe', ja: 'Japonês', ko: 'Coreano', zh: 'Chinês' };

  function criar(api) {
    const g = api || raiz;
    const tradutores = new Map();
    let detector = null;
    function disponivel() { return typeof (g.Translator) === 'function' || typeof (g.Translator && g.Translator.create) === 'function'; }
    async function detectar(texto) {
      const D = g.LanguageDetector;
      if (!D || !D.create) return null;
      if (!detector) detector = D.create();
      const r = (await (await detector).detect(texto))[0];
      return r && r.confidence >= 0.4 && r.detectedLanguage !== 'und' ? String(r.detectedLanguage).split('-')[0] : null;
    }
    // Devolve { texto, de } ou null quando já está no idioma pedido.
    async function traduzir(texto, para, de) {
      const T = g.Translator;
      if (!T || !T.create) throw new Error('Seu Chrome não tem o tradutor embutido (precisa do Chrome 138 ou mais novo, no computador).');
      const limpo = String(texto || '').trim();
      if (!limpo || !IDIOMAS[para]) return null;
      const origem = de || await detectar(limpo);
      if (!origem) throw new Error('Não consegui descobrir o idioma dessa frase.');
      if (origem === para) return null;
      const chave = origem + '>' + para;
      if (!tradutores.has(chave)) {
        const situacao = T.availability ? await T.availability({ sourceLanguage: origem, targetLanguage: para }) : 'available';
        if (situacao === 'unavailable') throw new Error('O Chrome não traduz de ' + (IDIOMAS[origem] || origem) + ' para ' + IDIOMAS[para] + '.');
        const pronto = T.create({ sourceLanguage: origem, targetLanguage: para });
        tradutores.set(chave, pronto);
        pronto.catch(() => tradutores.delete(chave));
      }
      return { texto: await (await tradutores.get(chave)).translate(limpo), de: origem };
    }
    return { traduzir, detectar, disponivel };
  }

  VL.tradutor = Object.assign({ IDIOMAS, criar }, criar());
  if (typeof module !== 'undefined' && module.exports) module.exports = VL.tradutor;
})(typeof globalThis !== 'undefined' ? globalThis : this);
