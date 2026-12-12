// Rascunho do chat que não se perde ao trocar de quarto (sempre ligado, sem ajuste; pedido de 2026-12-12).
// Ao mudar de quarto o jogo monta o campo de chat de novo, vazio: o que estava escrito volta para ele.
(function (raiz) {
  'use strict';
  const VL = raiz.VL;
  if (!VL || !VL.jogo || typeof document === 'undefined') return;
  const jogo = VL.jogo;
  let rascunho = '';
  let campoVisto = null;
  // Na captura da janela: roda antes dos outros (o chat do Vagalume também segura o Enter).
  window.addEventListener('input', function (ev) {
    if (jogo.ehEntradaChat(ev.target)) { rascunho = ev.target.value; campoVisto = ev.target; }
  }, true);
  window.addEventListener('keydown', function (ev) {
    // Enviou (Enter, Shift+Enter grita) ou desistiu (Esc): não há rascunho para guardar.
    if ((ev.key === 'Enter' || ev.key === 'Escape') && jogo.ehEntradaChat(ev.target)) rascunho = '';
  }, true);
  // Campo novo (troca de quarto) ou esvaziado pelo jogo sem a pessoa apagar: devolve o rascunho.
  setInterval(function () {
    if (!rascunho) return;
    const campo = jogo.entradaChat();
    if (!campo) return;
    if (campo !== campoVisto || campo.value === '') {
      campoVisto = campo;
      if (campo.value === '') jogo.definirValor(campo, rascunho);
    }
  }, 500);
})(typeof globalThis !== 'undefined' ? globalThis : this);
