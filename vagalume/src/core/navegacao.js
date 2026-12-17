// Vagalume — contas do navegador do visor (pedido do usuário em 2026-12-17): o que se digita na barra
// vira endereço ou busca. Sem rede e sem página; usado pela página do visor e pelos testes.
(function (raiz) {
  'use strict';
  const VL = (raiz.VL = raiz.VL || {});

  const BUSCAS = {
    google: { nome: 'Google', url: 'https://www.google.com/search?q=' },
    bing: { nome: 'Bing', url: 'https://www.bing.com/search?q=' },
    duckduckgo: { nome: 'DuckDuckGo', url: 'https://duckduckgo.com/?q=' },
  };

  // Sites prontos da página de nova guia. Sem ícone baixado: cada um é uma letra na cor da marca.
  const ATALHOS = [
    { nome: 'Google', url: 'https://www.google.com/', letra: 'G', cor: '#4285f4' },
    { nome: 'YouTube', url: 'https://www.youtube.com/', letra: '▶', cor: '#ff0033' },
    { nome: 'Instagram', url: 'https://www.instagram.com/', letra: 'I', cor: '#d6249f' },
    { nome: 'TikTok', url: 'https://www.tiktok.com/', letra: 'T', cor: '#111111' },
    { nome: 'Twitch', url: 'https://www.twitch.tv/', letra: 'T', cor: '#9146ff' },
    { nome: 'Wikipédia', url: 'https://pt.wikipedia.org/', letra: 'W', cor: '#5f6368' },
  ];

  // Texto da barra → endereço. Com espaço, sem ponto ou sem um final de domínio (".com", ".br"…) vira
  // busca; nunca abre javascript:, data: e afins. http vira https (o quadro não abre página sem https).
  function endereco(texto, busca) {
    const t = String(texto == null ? '' : texto).trim();
    if (!t) return null;
    const b = BUSCAS[busca] || BUSCAS.google;
    if (/^https?:\/\//i.test(t)) {
      try { const u = new URL(t); u.protocol = 'https:'; return u.href; } catch (erro) { return b.url + encodeURIComponent(t); }
    }
    if (!/\s/.test(t) && /^[^\s/?#.@]+(\.[^\s/?#.@]+)+(:\d{1,5})?([/?#].*)?$/.test(t) && /\.[a-z]{2,}(?=$|[:/?#])/i.test(t)) {
      try { return new URL('https://' + t).href; } catch (erro) { /* vira busca */ }
    }
    return b.url + encodeURIComponent(t);
  }

  // Nome curto do site para a guia enquanto a página não diz o título dela.
  function rotulo(url) {
    try { return new URL(url).hostname.replace(/^www\./, ''); } catch (erro) { return ''; }
  }

  // Ícone que a página mandou: só endereço da web ou imagem embutida, e curto.
  function iconeValido(u) {
    const s = typeof u === 'string' ? u : '';
    return s.length < 600 && (/^https?:\/\//i.test(s) || /^data:image\//i.test(s)) ? s : '';
  }

  VL.navegacao = { BUSCAS, ATALHOS, endereco, rotulo, iconeValido };
  if (typeof module !== 'undefined' && module.exports) module.exports = VL.navegacao;
})(typeof globalThis !== 'undefined' ? globalThis : this);
