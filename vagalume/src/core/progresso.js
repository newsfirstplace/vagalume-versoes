// Vagalume — nível, conquistas, molduras e o perfil personalizado (pedido do usuário em 2026-12-12).
// Regras puras, sem DOM: o módulo conteudo/modulos/conquistas.js conta o que acontece no hotel
// (dias de uso, falas, quartos novos, partidas, visuais guardados) e guarda o estado por conta.
// O que vai para os outros Vagalumes do quarto (nível, moldura, cor, frase e conquistas em destaque)
// passa por publico() e lerPublico(), que só aceitam valores conhecidos.
(function (raiz) {
  'use strict';
  const VL = (raiz.VL = raiz.VL || {});

  // XP para passar do nível n para o n + 1.
  const passo = (n) => 50 + 25 * n;
  function nivelDe(xp) {
    let n = 1, base = 0;
    const total = Math.max(0, Math.floor(Number(xp) || 0));
    while (n < 999 && total >= base + passo(n)) { base += passo(n); n++; }
    const prox = base + passo(n);
    return { nivel: n, xp: total, base, prox, falta: prox - total, pct: Math.min(1, (total - base) / passo(n)) };
  }

  // Faixa de cor do selo do nível.
  function faixa(nivel) {
    return nivel >= 50 ? 'aurora' : nivel >= 35 ? 'diamante' : nivel >= 20 ? 'ouro' : nivel >= 10 ? 'prata' : nivel >= 5 ? 'bronze' : 'inicio';
  }

  const c = (s, k) => (s.cont && s.cont[k]) || 0;
  // cond(s) -> [atual, alvo]
  const CONQUISTAS = [
    { id: 'boas-vindas', icone: '🌟', nome: 'Acendeu a luz', desc: 'Usar o Vagalume pela primeira vez.', xp: 20, cond: (s) => [c(s, 'dias'), 1] },
    { id: 'semana', icone: '📅', nome: 'Uma semana de luz', desc: 'Usar o Vagalume em 7 dias diferentes.', xp: 50, cond: (s) => [c(s, 'dias'), 7] },
    { id: 'mes', icone: '🗓️', nome: 'Vagalume fiel', desc: 'Usar o Vagalume em 30 dias diferentes.', xp: 150, cond: (s) => [c(s, 'dias'), 30] },
    { id: 'cem-dias', icone: '🏮', nome: 'Lanterna eterna', desc: 'Usar o Vagalume em 100 dias diferentes.', xp: 500, cond: (s) => [c(s, 'dias'), 100] },
    { id: 'falas-100', icone: '💬', nome: 'Bom de papo', desc: 'Mandar 100 falas no chat.', xp: 30, cond: (s) => [c(s, 'falas'), 100] },
    { id: 'falas-1000', icone: '🗣️', nome: 'Tagarela', desc: 'Mandar 1.000 falas no chat.', xp: 100, cond: (s) => [c(s, 'falas'), 1000] },
    { id: 'falas-10000', icone: '📣', nome: 'Voz do hotel', desc: 'Mandar 10.000 falas no chat.', xp: 400, cond: (s) => [c(s, 'falas'), 10000] },
    { id: 'quartos-10', icone: '🚪', nome: 'Curioso', desc: 'Visitar 10 quartos diferentes.', xp: 30, cond: (s) => [c(s, 'quartos'), 10] },
    { id: 'quartos-50', icone: '🧭', nome: 'Explorador', desc: 'Visitar 50 quartos diferentes.', xp: 100, cond: (s) => [c(s, 'quartos'), 50] },
    { id: 'quartos-250', icone: '🗺️', nome: 'Andarilho', desc: 'Visitar 250 quartos diferentes.', xp: 300, cond: (s) => [c(s, 'quartos'), 250] },
    { id: 'primeira-vitoria', icone: '🏆', nome: 'Primeira vitória', desc: 'Vencer uma partida nos jogos do Vagalume.', xp: 30, cond: (s) => [c(s, 'vitorias'), 1] },
    { id: 'vitorias-25', icone: '🥇', nome: 'Campeão', desc: 'Vencer 25 partidas contra outras pessoas.', xp: 200, cond: (s) => [c(s, 'vitoriasPessoas'), 25] },
    { id: 'vitorias-100', icone: '👑', nome: 'Imbatível', desc: 'Vencer 100 partidas contra outras pessoas.', xp: 600, cond: (s) => [c(s, 'vitoriasPessoas'), 100] },
    { id: 'partidas-50', icone: '🎮', nome: 'Jogador', desc: 'Jogar 50 partidas.', xp: 100, cond: (s) => [c(s, 'partidas'), 50] },
    { id: 'xadrez-10', icone: '♞', nome: 'Mestre do xadrez', desc: 'Vencer 10 partidas de xadrez.', xp: 100, cond: (s) => [c(s, 'v:xadrez'), 10] },
    { id: 'damas-10', icone: '⛀', nome: 'Rei das damas', desc: 'Vencer 10 partidas de damas.', xp: 100, cond: (s) => [c(s, 'v:damas'), 10] },
    { id: 'pingpong-10', icone: '🏓', nome: 'Raquete de ouro', desc: 'Vencer 10 partidas de ping-pong.', xp: 100, cond: (s) => [c(s, 'v:pingpong'), 10] },
    { id: 'grupo-10', icone: '🎲', nome: 'Alma da festa', desc: 'Vencer 10 partidas dos jogos em grupo.', xp: 100, cond: (s) => [c(s, 'v:grupo'), 10] },
    { id: 'visuais-10', icone: '👕', nome: 'Estiloso', desc: 'Guardar 10 visuais no Meu Guarda-Roupa.', xp: 40, cond: (s) => [c(s, 'visuais'), 10] },
    { id: 'visuais-100', icone: '👗', nome: 'Fashionista', desc: 'Guardar 100 visuais no Meu Guarda-Roupa.', xp: 200, cond: (s) => [c(s, 'visuais'), 100] },
    { id: 'coruja', icone: '🦉', nome: 'Coruja', desc: 'Conversar entre meia-noite e 5h em 5 dias diferentes.', xp: 80, cond: (s) => [c(s, 'madrugadas'), 5] },
    { id: 'status', icone: '✏️', nome: 'Tenho algo a dizer', desc: 'Definir um status no seu miniperfil.', xp: 15, cond: (s) => [c(s, 'status'), 1] },
    { id: 'nivel-10', icone: '✨', nome: 'Brilho forte', desc: 'Chegar ao nível 10.', xp: 0, cond: (s) => [nivelDe(s.xp).nivel, 10] },
    { id: 'nivel-25', icone: '💫', nome: 'Supernova', desc: 'Chegar ao nível 25.', xp: 0, cond: (s) => [nivelDe(s.xp).nivel, 25] },
  ];
  const PORID = new Map(CONQUISTAS.map((q) => [q.id, q]));

  // req: { nivel } ou { conquista }
  const MOLDURAS = [
    { id: 'nenhuma', nome: 'Sem moldura', req: {} },
    { id: 'vagalume', nome: 'Vagalume', req: { nivel: 2 } },
    { id: 'bronze', nome: 'Bronze', req: { nivel: 5 } },
    { id: 'prata', nome: 'Prata', req: { nivel: 10 } },
    { id: 'tagarela', nome: 'Balão', req: { conquista: 'falas-1000' } },
    { id: 'estilo', nome: 'Passarela', req: { conquista: 'visuais-10' } },
    { id: 'noite', nome: 'Noite estrelada', req: { conquista: 'coruja' } },
    { id: 'ouro', nome: 'Ouro', req: { nivel: 20 } },
    { id: 'campeao', nome: 'Campeão', req: { conquista: 'vitorias-25' } },
    { id: 'diamante', nome: 'Diamante', req: { nivel: 35 } },
    { id: 'fogo', nome: 'Chama', req: { conquista: 'vitorias-100' } },
    { id: 'aurora', nome: 'Aurora', req: { nivel: 50 } },
  ];
  const CORES = [
    { id: 'limao', nome: 'Limão', cor: '#d6f24a', req: {} },
    { id: 'azul', nome: 'Azul', cor: '#4aa8ff', req: {} },
    { id: 'rosa', nome: 'Rosa', cor: '#ff6fb5', req: {} },
    { id: 'roxo', nome: 'Roxo', cor: '#a77bff', req: {} },
    { id: 'laranja', nome: 'Laranja', cor: '#ff9a3c', req: {} },
    { id: 'vermelho', nome: 'Vermelho', cor: '#ff5a5a', req: {} },
    { id: 'turquesa', nome: 'Turquesa', cor: '#3fe0c8', req: {} },
    { id: 'dourado', nome: 'Dourado', cor: '#ffcf4a', req: { nivel: 15 } },
    { id: 'aurora', nome: 'Aurora', cor: '#9be15d', req: { nivel: 30 } },
  ];
  const MOLDURA_ID = new Set(MOLDURAS.map((m) => m.id));
  const COR_ID = new Set(CORES.map((x) => x.id));
  const MAX_BIO = 100;
  // Limites diários de XP do que é fácil repetir.
  const TETO = { fala: 80, visual: 30, partidaBot: 60 };

  function dia(agora) {
    const d = new Date(agora);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function limparBio(t) {
    return [...String(t == null ? '' : t).replace(/\s+/g, ' ').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2060-\u2064\ufeff]/g, '').trim()].slice(0, MAX_BIO).join('');
  }
  function novo() { return { xp: 0, cont: {}, conquistas: {}, quartos: [], dia: '', hoje: {}, prefs: { moldura: 'nenhuma', cor: 'limao', bio: '', destaques: [] } }; }
  function normalizar(s) {
    const n = novo();
    if (!s || typeof s !== 'object') return n;
    n.xp = Math.max(0, Math.min(1e9, Math.floor(Number(s.xp) || 0)));
    if (s.cont && typeof s.cont === 'object') for (const [k, v] of Object.entries(s.cont)) if (/^[\w:]{1,30}$/.test(k) && Number.isFinite(v) && v > 0) n.cont[k] = Math.floor(v);
    if (s.conquistas && typeof s.conquistas === 'object') for (const [k, v] of Object.entries(s.conquistas)) if (PORID.has(k)) n.conquistas[k] = Number(v) || 1;
    if (Array.isArray(s.quartos)) n.quartos = s.quartos.filter((q) => /^\d{1,12}$/.test(String(q))).map(String).slice(-3000);
    if (typeof s.dia === 'string' && /^\d{4}-\d\d-\d\d$/.test(s.dia)) n.dia = s.dia;
    if (s.hoje && typeof s.hoje === 'object') for (const [k, v] of Object.entries(s.hoje)) if (/^\w{1,20}$/.test(k) && Number.isFinite(v)) n.hoje[k] = v;
    const p = s.prefs || {};
    n.prefs.moldura = MOLDURA_ID.has(p.moldura) ? p.moldura : 'nenhuma';
    n.prefs.cor = COR_ID.has(p.cor) ? p.cor : 'limao';
    n.prefs.bio = limparBio(p.bio);
    n.prefs.destaques = (Array.isArray(p.destaques) ? p.destaques : []).filter((id, i, a) => PORID.has(id) && a.indexOf(id) === i).slice(0, 3);
    return n;
  }

  const temConquista = (s, id) => !!(s.conquistas && s.conquistas[id]);
  function liberado(s, req) {
    if (req.nivel && nivelDe(s.xp).nivel < req.nivel) return false;
    if (req.conquista && !temConquista(s, req.conquista)) return false;
    return true;
  }
  function textoReq(req) {
    if (req.nivel) return 'Nível ' + req.nivel;
    if (req.conquista) return 'Conquista "' + (PORID.get(req.conquista) || {}).nome + '"';
    return '';
  }

  // Aplica um evento. Devolve { s, xp (ganho), novas: [ids], antes, depois (níveis) }.
  // eventos: 'dia', 'fala' { madrugada }, 'quarto' { id }, 'partida' { jogo, venceu, bot }, 'visual', 'status'
  function registrar(estado, evento, dado, agora) {
    const s = normalizar(estado);
    const d = dado || {};
    const hoje = dia(agora);
    if (s.dia !== hoje) { s.dia = hoje; s.hoje = {}; s.cont.dias = c(s, 'dias') + 1; s.xp += 25; }
    const antes = nivelDe(estado && estado.xp).nivel;
    const xp0 = s.xp;
    const soma = (k, n = 1) => { s.cont[k] = c(s, k) + n; };
    const comTeto = (k, ganho) => { const usado = s.hoje[k] || 0; const dar = Math.max(0, Math.min(ganho, TETO[k] - usado)); s.hoje[k] = usado + dar; s.xp += dar; };
    if (evento === 'fala') {
      soma('falas');
      comTeto('fala', 1);
      if (d.madrugada && !s.hoje.madrugada) { s.hoje.madrugada = 1; soma('madrugadas'); }
    } else if (evento === 'quarto') {
      const id = String(d.id || '');
      if (/^\d{1,12}$/.test(id) && !s.quartos.includes(id)) { s.quartos.push(id); if (s.quartos.length > 3000) s.quartos.shift(); soma('quartos'); s.xp += 5; }
    } else if (evento === 'partida') {
      soma('partidas');
      const jogo = ['xadrez', 'damas', 'pingpong'].includes(d.jogo) ? d.jogo : 'grupo';
      if (d.bot) comTeto('partidaBot', d.venceu ? 15 : 5);
      else s.xp += d.venceu ? 40 : 10;
      if (d.venceu) { soma('vitorias'); soma('v:' + jogo); if (!d.bot) soma('vitoriasPessoas'); }
    } else if (evento === 'visual') {
      soma('visuais');
      comTeto('visual', 3);
    } else if (evento === 'status') {
      if (!c(s, 'status')) soma('status');
    }
    // Conquistas novas (as de nível podem destravar depois do XP das outras).
    const novas = [];
    for (let volta = 0; volta < 3; volta++) {
      let mudou = false;
      for (const q of CONQUISTAS) {
        if (temConquista(s, q.id)) continue;
        const [atual, alvo] = q.cond(s);
        if (atual >= alvo) { s.conquistas[q.id] = agora || 1; s.xp += q.xp; novas.push(q.id); mudou = true; }
      }
      if (!mudou) break;
    }
    return { s, xp: s.xp - xp0, novas, antes, depois: nivelDe(s.xp).nivel };
  }

  // Molduras e cores liberadas agora (as que viram novas ao passar de um estado para outro: liberadasNovas).
  const molduras = (s) => MOLDURAS.filter((m) => liberado(s, m.req)).map((m) => m.id);
  const cores = (s) => CORES.filter((x) => liberado(s, x.req)).map((x) => x.id);
  function liberadasNovas(antes, depois) {
    const a = new Set(molduras(normalizar(antes)).concat(cores(normalizar(antes))));
    return MOLDURAS.filter((m) => liberado(depois, m.req) && !a.has(m.id)).map((m) => ({ tipo: 'moldura', id: m.id, nome: m.nome }))
      .concat(CORES.filter((x) => liberado(depois, x.req) && !a.has(x.id)).map((x) => ({ tipo: 'cor', id: x.id, nome: x.nome })));
  }
  // Conquistas em destaque: as escolhidas que ainda valem, senão as 3 mais recentes.
  function destaques(s) {
    const escolhidas = s.prefs.destaques.filter((id) => temConquista(s, id));
    if (escolhidas.length) return escolhidas;
    return Object.entries(s.conquistas).sort((a, b) => b[1] - a[1]).slice(0, 3).map((x) => x[0]);
  }

  // O que vai para os outros Vagalumes (formato curto, cabe junto das conexões numa ação de 600 caracteres).
  function publico(estado) {
    const s = normalizar(estado);
    const saida = { nv: nivelDe(s.xp).nivel, qt: Object.keys(s.conquistas).length };
    if (s.prefs.moldura !== 'nenhuma' && liberado(s, MOLDURAS.find((m) => m.id === s.prefs.moldura).req)) saida.md = s.prefs.moldura;
    const cor = CORES.find((x) => x.id === s.prefs.cor);
    if (cor && cor.id !== 'limao' && liberado(s, cor.req)) saida.cr = cor.id;
    const dq = destaques(s);
    if (dq.length) saida.cq = dq;
    if (s.prefs.bio) saida.bi = s.prefs.bio;
    return saida;
  }
  function lerPublico(p) {
    if (!p || typeof p !== 'object') return null;
    const nivel = typeof p.nv === 'number' ? p.nv : NaN;
    if (!Number.isInteger(nivel) || nivel < 1 || nivel > 999) return null;
    const total = Number.isInteger(p.qt) && p.qt >= 0 && p.qt <= CONQUISTAS.length ? p.qt : 0;
    return {
      nivel,
      total,
      moldura: MOLDURA_ID.has(p.md) ? p.md : 'nenhuma',
      cor: COR_ID.has(p.cr) ? p.cr : 'limao',
      destaques: (Array.isArray(p.cq) ? p.cq : []).filter((id, i, a) => PORID.has(id) && a.indexOf(id) === i).slice(0, 3),
      bio: limparBio(p.bi),
    };
  }

  const api = { CONQUISTAS, MOLDURAS, CORES, MAX_BIO, PORID, nivelDe, faixa, novo, normalizar, registrar, liberado, textoReq, molduras, cores, liberadasNovas, destaques, publico, lerPublico, limparBio, dia, temConquista };
  VL.progresso = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
