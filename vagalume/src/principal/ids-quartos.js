// Vagalume — mundo MAIN da página do hotel: escreve o id de cada quarto da lista do navegador num
// atributo (data-vl-quarto), para o resto da extensão saber qual quarto é cada linha.
// O id vem das propriedades que o próprio cliente dá ao componente da linha (roomData.roomId),
// conferido ao vivo em 2026-11-14. Só lê; não muda nada no jogo.
(function () {
  'use strict';
  if (window.__vlIdsQuartos) return;
  Object.defineProperty(window, '__vlIdsQuartos', { value: true });

  function dadosDe(el) {
    const k = Object.keys(el).find((n) => n.startsWith('__reactFiber'));
    let f = k ? el[k] : null;
    for (let i = 0; f && i < 10; i += 1, f = f.return) {
      const p = f.memoizedProps;
      if (p && p.roomData && typeof p.roomData === 'object' && Number.isInteger(p.roomData.roomId)) return p.roomData;
    }
    return null;
  }
  function trocar(el, nome, valor) {
    const atual = el.getAttribute(nome);
    if (valor == null) { if (atual != null) el.removeAttribute(nome); return; }
    if (atual !== valor) el.setAttribute(nome, valor);
  }

  // Também o dono (data-vl-dono), para o Vagalume esconder os quartos de quem você bloqueou (2026-12-17).
  function marcar() {
    document.querySelectorAll('.nitro-navigator .navigator-item').forEach(function (el) {
      const d = dadosDe(el);
      trocar(el, 'data-vl-quarto', d ? String(d.roomId) : null);
      trocar(el, 'data-vl-dono', d && typeof d.ownerName === 'string' ? d.ownerName.slice(0, 40) : null);
    });
  }

  let pendente = false;
  function agendar() {
    if (pendente) return;
    pendente = true;
    setTimeout(function () { pendente = false; marcar(); }, 120);
  }
  function comecar() {
    new MutationObserver(agendar).observe(document.body, { childList: true, subtree: true, characterData: true });
    marcar();
  }
  if (document.body) comecar();
  else document.addEventListener('DOMContentLoaded', comecar, { once: true });
})();
