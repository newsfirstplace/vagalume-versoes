// Vagalume — ranking dos jogos (pedido do usuário em 2026-12-17). Cada pessoa da partida se registra no começo
// e conta o resultado no fim; o servidor do Vagalume só dá os pontos quando os relatos batem, sem bots e sem
// duas contas no mesmo endereço (servidor/src/ranking.js). Aqui ficam os pedidos (pela página de rede da
// extensão, conteudo -> fundo -> sala) e o aviso de quantos pontos a pessoa ganhou ou perdeu.
(function (raiz) {
  'use strict';
  const VL = raiz.VL;
  if (!VL) return;

  const JOGOS = Object.freeze({
    xadrez: 'Xadrez', damas: 'Damas', pingpong: 'Ping-pong', corrida: 'Corrida de Digitação', cartas: 'ZERA!', pistas: 'Duelo de Pistas',
    ludo: 'Ludo', sinuca: 'Sinuca', impostor: 'Impostor', cidade: 'Cidade dorme', adedonha: 'Adedonha', desenho: 'Desenha e adivinha',
  });
  const MOTIVOS = {
    'poucos': 'Contra bot não vale pontos no ranking.',
    'mesmo-ip': 'Não valeu pontos no ranking: duas contas na mesma conexão.',
    'rapida': 'A partida foi rápida demais para valer pontos no ranking.',
    'limite-diario': 'Vocês já jogaram muitas vezes hoje: esta não vale pontos no ranking.',
  };

  function pedir(tipo, dados) {
    if (!raiz.chrome || !chrome.runtime || !chrome.runtime.sendMessage) return Promise.reject(new Error('sem-extensao'));
    return chrome.runtime.sendMessage(Object.assign({ tipo: 'sala:ranking:' + tipo }, dados)).then(function (r) {
      if (!r || r.erro) throw new Error((r && r.erro) || 'sem-resposta');
      return r;
    });
  }
  function eu() {
    const p = VL.pessoas;
    const nome = p && p.eu ? p.eu() : null, id = p && p.meuId ? p.meuId() : null;
    if (!nome || id == null) return null;
    const v = p.visualDe ? p.visualDe(nome) : null;
    return { id: String(id), nome, visual: v && v.visual ? v.visual : '' };
  }
  const partidaValida = (p) => typeof p === 'string' && /^[a-z0-9-]{8,48}$/.test(p);

  // Registro no começo da partida (só partidas contra outra pessoa). Falhar aqui só tira a partida do ranking.
  const registradas = new Set();
  function entrar(jogo, partida) {
    const quem = eu();
    if (!JOGOS[jogo] || !partidaValida(partida) || !quem || registradas.has(jogo + partida)) return Promise.resolve(null);
    registradas.add(jogo + partida);
    if (registradas.size > 200) registradas.delete(registradas.values().next().value);
    return pedir('entrar', { jogo, partida, id: quem.id, nome: quem.nome, visual: quem.visual }).catch(function () { return null; });
  }

  // Resultado no fim: grupos de apelidos do melhor para o pior (no mesmo grupo, empate ou mesmo time).
  // Espera os outros contarem também (até uns 12 s) e avisa os pontos.
  const contadas = new Set();
  function fim(jogo, partida, ordem, times) {
    const quem = eu();
    if (!JOGOS[jogo] || !partidaValida(partida) || !quem || !registradas.has(jogo + partida) || contadas.has(jogo + partida)) return Promise.resolve(null);
    contadas.add(jogo + partida);
    const espera = (ms) => new Promise((r) => setTimeout(r, ms));
    return pedir('fim', { jogo, partida, id: quem.id, ordem, times: !!times }).then(async function (r) {
      for (let i = 0; r && r.aguardando && i < 5; i++) { await espera(2500); r = await pedir('partida', { jogo, partida, id: quem.id }); }
      if (r && !r.aguardando) avisar(jogo, r);
      return r;
    }).catch(function () { return null; });
  }
  function avisar(jogo, r) {
    if (!VL.camada) return;
    if (r.motivo) { VL.camada.aviso(MOTIVOS[r.motivo] || 'Esta partida não valeu pontos no ranking.'); return; }
    if (r.delta == null) return;
    const sinal = r.delta > 0 ? '+' : '';
    VL.camada.aviso('Ranking de ' + JOGOS[jogo] + ': ' + sinal + r.delta + ' pontos (agora ' + r.pontos + ').', { tipo: r.delta >= 0 ? 'ok' : undefined });
  }

  function lista(jogo) {
    const quem = eu();
    return pedir('lista', { jogo, id: quem ? quem.id : '' });
  }

  VL.ranking = { JOGOS, MOTIVOS, entrar, fim, lista };
})(typeof globalThis !== 'undefined' ? globalThis : this);
