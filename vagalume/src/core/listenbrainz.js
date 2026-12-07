// Vagalume — música pelo ListenBrainz (troca pedida pelo usuário em 2026-12-06: a API do Last.fm passou
// a exigir Pro do dono da chave). O ListenBrainz é grátis, não precisa de chave e responde a qualquer
// origem (CORS aberto), então o fundo lê sem permissão de site.
// Como um Vagalume sabe o ListenBrainz de outra pessoa: pergunta por um sussurro técnico que nenhuma das
// duas vê ("[vl:lb?]"); o Vagalume da outra pessoa responde ("[vl:lb=usuário]", ou "[vl:lb=]").
// Dono confirmado: a pessoa cola o token do ListenBrainz uma vez; o fundo pergunta ao ListenBrainz de
// quem é o token e esquece o token. Este arquivo só tem contas e leituras, sem rede.
(function (raiz) {
  'use strict';
  const API = 'https://api.listenbrainz.org/1/';

  // Nomes do ListenBrainz (os do MusicBrainz): letras, números, espaço, ponto, _ e -.
  function usuarioValido(u) { const s = String(u || ''); return s === s.trim() && /^[\p{L}\p{N}._ -]{1,40}$/u.test(s); }
  function tokenValido(t) { return /^[A-Za-z0-9-]{20,64}$/.test(String(t || '').trim()); }

  const PEDIDO = '[vl:lb?]';
  function resposta(usuario) { return '[vl:lb=' + (usuarioValido(usuario) ? usuario : '') + ']'; }
  function lerRecado(texto) {
    const s = String(texto || '').trim();
    if (s === PEDIDO) return { tipo: 'pedido' };
    const m = /^\[vl:lb=(.*)\]$/u.exec(s);
    return m && (m[1] === '' || usuarioValido(m[1])) ? { tipo: 'resposta', usuario: m[1] } : null;
  }

  const enderecoAgora = (u) => API + 'user/' + encodeURIComponent(u) + '/playing-now';
  const enderecoUltima = (u) => API + 'user/' + encodeURIComponent(u) + '/listens?count=1';
  const ENDERECO_TOKEN = API + 'validate-token';
  const perfil = (u) => 'https://listenbrainz.org/user/' + encodeURIComponent(u) + '/';

  // Resposta de playing-now ou listens -> { nome, artista, album, agora, quando, capa } ou null.
  // capa: endereço do Cover Art Archive, quando o ListenBrainz sabe qual é o disco.
  function lerFaixa(json, agora) {
    const l = json && json.payload && Array.isArray(json.payload.listens) ? json.payload.listens[0] : null;
    const t = l && l.track_metadata;
    if (!t || !t.track_name) return null;
    const mbid = (t.mbid_mapping && t.mbid_mapping.caa_release_mbid) || (t.additional_info && t.additional_info.release_mbid) || '';
    return {
      nome: String(t.track_name).slice(0, 200),
      artista: String(t.artist_name || '').slice(0, 200),
      album: String(t.release_name || '').slice(0, 200),
      agora: !!agora,
      quando: !agora && Number(l.listened_at) ? Number(l.listened_at) * 1000 : null,
      capa: /^[0-9a-f-]{36}$/.test(mbid) ? 'https://coverartarchive.org/release/' + mbid + '/front-250' : '',
    };
  }

  function tempoAtras(quando, agora) {
    if (!quando) return '';
    const s = Math.max(0, Math.round(((agora || Date.now()) - quando) / 1000));
    if (s < 60) return 'agora há pouco';
    const m = Math.round(s / 60);
    if (m < 60) return 'há ' + m + ' min';
    const h = Math.round(m / 60);
    if (h < 24) return 'há ' + h + ' h';
    const d = Math.round(h / 24);
    return 'há ' + d + (d === 1 ? ' dia' : ' dias');
  }

  function erroHttp(status) { return status === 404 ? 'nao-existe' : status === 429 ? 'limite' : status === 401 ? 'token' : 'resposta'; }
  function mensagemErro(erro) {
    return ({ fundo: 'O Vagalume foi atualizado e precisa ser recarregado: escreva /recarregarextensao no chat e tente de novo.', 'nao-existe': 'Usuário do ListenBrainz não encontrado.', token: 'O ListenBrainz não reconheceu esse token. Copie de novo em Configurações › Token do usuário.', limite: 'O ListenBrainz pediu uma pausa. Tente de novo em instantes.', rede: 'Não foi possível conectar ao ListenBrainz.', resposta: 'O ListenBrainz devolveu uma resposta inválida.' })[erro] || 'O ListenBrainz não respondeu agora. Tente de novo em instantes.';
  }

  const api = { API, PEDIDO, usuarioValido, tokenValido, resposta, lerRecado, enderecoAgora, enderecoUltima, ENDERECO_TOKEN, perfil, lerFaixa, tempoAtras, erroHttp, mensagemErro };
  raiz.VL = raiz.VL || {};
  raiz.VL.listenbrainz = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
