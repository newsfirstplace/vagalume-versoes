// Vagalume — favoritos, pastas e ocultos do inventário (pedido do usuário em 2026-12-17: "favoritar nos
// emblemas igual ao guarda-roupa, no inventário também, com pastas e uma função de ocultar em ambos").
// Só as regras (puras, testadas em testes/inventario-mais.test.js); a tela fica em modulos/janelas.js.
// Cada item tem uma chave: "m:" + o arquivo do ícone do mobi (tipo e cor) ou "e:" + o código do emblema.
(function (raiz) {
  'use strict';
  const MAX_ITENS = 3000;
  const MAX_PASTAS = 30;
  const MAX_NOME = 24;
  const ABAS = ['Mobis', 'Emblemas'];

  function chaveValida(k) { return typeof k === 'string' && /^[me]:\S{1,160}$/.test(k); }
  function lista(x) { return [...new Set((Array.isArray(x) ? x : []).filter(chaveValida))].slice(-MAX_ITENS); }
  function nomeValido(nome) { return String(nome == null ? '' : nome).replace(/\s+/g, ' ').trim().slice(0, MAX_NOME); }

  // O que vem do armazenamento: só o que tem o formato certo (dado antigo ou estragado não quebra a tela).
  function normalizar(v) {
    const d = v && typeof v === 'object' ? v : {};
    const vistos = new Set();
    const pastas = [];
    for (const p of Array.isArray(d.pastas) ? d.pastas : []) {
      if (!p || typeof p.id !== 'string' || !/^[a-z0-9]{1,16}$/.test(p.id) || vistos.has(p.id) || !ABAS.includes(p.aba)) continue;
      vistos.add(p.id);
      pastas.push({ id: p.id, nome: nomeValido(p.nome) || 'Pasta', aba: p.aba, itens: lista(p.itens) });
      if (pastas.length >= MAX_PASTAS) break;
    }
    return { fav: lista(d.fav), ocultos: lista(d.ocultos), pastas };
  }

  // Liga ou desliga a chave em "fav" ou "ocultos".
  function alternar(d, campo, k) {
    if (!chaveValida(k) || (campo !== 'fav' && campo !== 'ocultos')) return d;
    const s = new Set(d[campo]);
    if (s.has(k)) s.delete(k); else s.add(k);
    return Object.assign({}, d, { [campo]: [...s].slice(-MAX_ITENS) });
  }
  function criarPasta(d, nome, aba, id) {
    const n = nomeValido(nome);
    if (!n || !ABAS.includes(aba) || d.pastas.length >= MAX_PASTAS) return null;
    return Object.assign({}, d, { pastas: d.pastas.concat({ id, nome: n, aba, itens: [] }) });
  }
  function renomearPasta(d, id, nome) {
    const n = nomeValido(nome);
    if (!n) return d;
    return Object.assign({}, d, { pastas: d.pastas.map((p) => (p.id === id ? Object.assign({}, p, { nome: n }) : p)) });
  }
  // Apagar a pasta não mexe nos itens (eles continuam no inventário, só saem da pasta).
  function apagarPasta(d, id) { return Object.assign({}, d, { pastas: d.pastas.filter((p) => p.id !== id) }); }
  // Um item fica numa pasta só: mover tira das outras; pastaId vazio só tira.
  function moverParaPasta(d, k, pastaId) {
    if (!chaveValida(k)) return d;
    return Object.assign({}, d, { pastas: d.pastas.map((p) => Object.assign({}, p, { itens: p.itens.filter((x) => x !== k).concat(p.id === pastaId ? [k] : []).slice(-MAX_ITENS) })) });
  }
  function pastaDe(d, k) { const p = d.pastas.find((x) => x.itens.includes(k)); return p ? p.id : null; }

  const api = { MAX_PASTAS, MAX_NOME, ABAS, chaveValida, normalizar, alternar, criarPasta, renomearPasta, apagarPasta, moverParaPasta, pastaDe };
  raiz.VL = raiz.VL || {};
  raiz.VL.inventarioMais = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
