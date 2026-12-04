// Novidades de mobis: compara o catálogo público com a última leitura e guarda, por 14 dias,
// o dia em que cada mobi novo ou atualizado apareceu. O Habblet não publica data de lançamento.
(function (raiz) {
  'use strict';
  const VL = raiz.VL = raiz.VL || {};
  const DIAS = 14, DIA = 86400000, MAX = 3000;

  // base: lista de { chave, classe, nome, tipo, id, versao }; anterior: o que foi guardado na última leitura.
  function registrar(anterior, base, agora) {
    const itens = {};
    for (const f of base) itens[f.chave] = f.versao || 0;
    if (!anterior || !anterior.itens) return { quando: agora, itens, historico: [] };
    const historico = new Map();
    for (const h of anterior.historico || []) if (agora - h.quando < DIAS * DIA) historico.set(h.chave, h);
    for (const f of base) {
      const antes = anterior.itens[f.chave];
      const estado = antes === undefined ? 'novo' : (antes && f.versao && antes !== f.versao ? 'atualizado' : '');
      if (!estado) continue;
      historico.delete(f.chave);
      historico.set(f.chave, { chave: f.chave, classe: f.classe, nome: f.nome, tipo: f.tipo, id: f.id || 0, estado, quando: agora });
    }
    return { quando: agora, itens, historico: [...historico.values()].slice(-MAX) };
  }

  // Grupos por dia, do mais novo para o mais antigo: [{ dia (meia-noite local), itens }].
  function porDia(historico) {
    const grupos = new Map();
    for (const h of [...historico].sort((a, b) => b.quando - a.quando || (b.id || 0) - (a.id || 0))) {
      const d = new Date(h.quando); d.setHours(0, 0, 0, 0);
      const k = d.getTime();
      if (!grupos.has(k)) grupos.set(k, []);
      grupos.get(k).push(h);
    }
    return [...grupos].map(([dia, itens]) => ({ dia, itens }));
  }

  function rotuloDia(dia, agora) {
    const hoje = new Date(agora); hoje.setHours(0, 0, 0, 0);
    const data = new Date(dia).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' });
    const dif = Math.round((hoje.getTime() - dia) / DIA);
    if (dif === 0) return 'Hoje, ' + data;
    if (dif === 1) return 'Ontem, ' + data;
    const semana = new Date(dia).toLocaleDateString('pt-BR', { weekday: 'long' }).replace('-feira', '');
    return semana.charAt(0).toUpperCase() + semana.slice(1) + ', ' + data;
  }

  VL.novidadesMobis = { registrar, porDia, rotuloDia, DIAS };
  if (typeof module !== 'undefined' && module.exports) module.exports = VL.novidadesMobis;
})(typeof globalThis !== 'undefined' ? globalThis : this);
