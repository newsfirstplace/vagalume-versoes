// Vagalume — placas do Vagalume (pedido do usuário em 2026-12-17): placas coloridas novas no menu Sinais do
// avatar, que quem usa o Vagalume no quarto vê em cima da cabeça de quem levantou. A "TO MUTADO" sobe
// sozinha quando o antiflood do jogo segura as falas (sempre, sem ajuste). Só os dados ficam aqui.
(function (raiz) {
  'use strict';

  const PLACAS = Object.freeze([
    { id: 'mutado', texto: 'TO MUTADO', fundo: '#e5484d', borda: '#5c0d10', cor: '#ffffff' },
    { id: 'oi', texto: 'OI!', fundo: '#ffd23a', borda: '#6e4a00', cor: '#3a2600' },
    { id: 'tchau', texto: 'TCHAU!', fundo: '#7cc6ff', borda: '#0e4775', cor: '#06233b' },
    { id: 'kkk', texto: 'KKKKK', fundo: '#ff8fd0', borda: '#7a1250', cor: '#4a0630' },
    { id: 'amei', texto: 'AMEI <3', fundo: '#ff5c8a', borda: '#6e0a2a', cor: '#ffffff' },
    { id: 'sim', texto: 'SIM', fundo: '#43d17a', borda: '#0c5a2a', cor: '#ffffff' },
    { id: 'nao', texto: 'NÃO', fundo: '#ff6b5c', borda: '#6e170e', cor: '#ffffff' },
    { id: 'afk', texto: 'AFK', fundo: '#9aa5b8', borda: '#2c3442', cor: '#ffffff' },
    { id: 'volto', texto: 'VOLTO JÁ', fundo: '#b18cff', borda: '#3d1a85', cor: '#ffffff' },
    { id: 'gg', texto: 'GG', fundo: '#d6f24a', borda: '#3f4f05', cor: '#1d2603' },
    { id: 'x1', texto: 'VEM X1?', fundo: '#ff9d45', borda: '#7a3a00', cor: '#2e1500' },
    { id: 'festa', texto: 'FESTA!', fundo: '#ff4fd8', borda: '#640b55', cor: '#ffffff' },
    { id: 'socorro', texto: 'SOCORRO', fundo: '#ffeb3b', borda: '#b71c1c', cor: '#b71c1c' },
    { id: 'zzz', texto: 'ZZZ...', fundo: '#3d4f8f', borda: '#141d3f', cor: '#cfe0ff' },
    { id: 'top', texto: 'TOP!', fundo: '#2ee6c8', borda: '#065a4e', cor: '#033b33' },
    { id: 'vagalume', texto: 'VAGALUME', fundo: '#12161f', borda: '#d6f24a', cor: '#d6f24a' },
  ].map(Object.freeze));
  const SEGUNDOS_PADRAO = 6;
  const MAX_SEGUNDOS = 300;

  function placaDe(id) { return PLACAS.find((p) => p.id === id) || null; }
  // O que chega de outro Vagalume: só placas conhecidas e um tempo razoável.
  function lerPedido(dado) {
    if (!dado || dado.t !== 'placa') return null;
    const placa = placaDe(dado.p);
    if (!placa) return null;
    const s = Number(dado.s);
    return { placa, segundos: Number.isFinite(s) ? Math.min(MAX_SEGUNDOS, Math.max(1, Math.round(s))) : SEGUNDOS_PADRAO };
  }

  const api = { PLACAS, SEGUNDOS_PADRAO, MAX_SEGUNDOS, placaDe, lerPedido };
  raiz.VL = raiz.VL || {};
  raiz.VL.placasDados = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
