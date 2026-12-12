// Arquivo local da extensão, acessado pelo fundo. Um registro por fala.
(function (raiz) {
  'use strict';
  let abertura;
  const nome = 'vagalume-historico';
  const falas = 'falas';

  function abrir() {
    if (!abertura) abertura = new Promise((resolver, rejeitar) => {
      const pedido = indexedDB.open(nome, 2);
      pedido.onupgradeneeded = () => {const db=pedido.result,arquivo=db.objectStoreNames.contains(falas)?pedido.transaction.objectStore(falas):db.createObjectStore(falas,{autoIncrement:true});if(!arquivo.indexNames.contains('falaId'))arquivo.createIndex('falaId','falaId',{unique:false});};
      pedido.onerror = () => rejeitar(pedido.error);
      pedido.onsuccess = () => {
        const banco = pedido.result;
        banco.onversionchange = () => { banco.close(); abertura = null; };
        resolver(banco);
      };
    }).catch((e) => { abertura = null; throw e; });
    return abertura;
  }

  async function transacao(modo, executar) {
    const banco = await abrir();
    return new Promise((resolver, rejeitar) => {
      const tx = banco.transaction(falas, modo);
      let resposta;
      tx.oncomplete = () => resolver(resposta);
      tx.onabort = () => rejeitar(tx.error || new Error('histórico indisponível'));
      executar(tx.objectStore(falas), (valor) => { resposta = valor; });
    });
  }

  const estilosPendentes=new Map();
  function adicionar(fala) {
    if (!fala || typeof fala.texto !== 'string' || !fala.texto || fala.texto.length > 16384) throw new Error('fala inválida');
    const item = {
      texto: fala.texto,
      falaId:typeof fala.id==='string'&&/^[a-z0-9-]{1,80}$/i.test(fala.id)?fala.id:'',
      estilo:estilosPendentes.get(fala.id)||(/^v(?:[1-9]|1[0-5])$/.test(fala.estilo||'')?fala.estilo:'jogo'),
      autor: typeof fala.autor === 'string' ? fala.autor.slice(0, 100) : '',
      quarto: typeof fala.quarto === 'string' ? fala.quarto.replace(/[\u0000-\u001f]/g, '').slice(0, 100) : '',
      quando: Number.isFinite(fala.quando) && Math.abs(fala.quando) <= 8.64e15 ? fala.quando : Date.now(),
    };
    return transacao('readwrite', (arquivo) => { arquivo.add(item); });
  }

  function atualizarEstilo(id,estilo){if(typeof id!=='string'||!/^[a-z0-9-]{1,80}$/i.test(id)||!/^v(?:[1-9]|1[0-5])$/.test(estilo||''))throw Error('Estilo inválido');estilosPendentes.set(id,estilo);while(estilosPendentes.size>500)estilosPendentes.delete(estilosPendentes.keys().next().value);return transacao('readwrite',arquivo=>{const r=arquivo.index('falaId').getKey(id);r.onsuccess=()=>{if(r.result==null)return;const chave=r.result,item=arquivo.get(chave);item.onsuccess=()=>{if(item.result)arquivo.put({...item.result,estilo},chave);};};});}
  // Filtros: busca (fala ou nome), autor (parte do nome), quarto (parte do nome) e intervalo de/ate (ms).
  function pagina({ busca, autor, quarto, de, ate, antes, limite }) {
    const normalizar = (s) => raiz.VL.texto.semAcento(typeof s === 'string' ? s.trim().slice(0, 400) : '');
    const termo = normalizar(busca);
    const pessoa = normalizar(autor);
    const sala = normalizar(quarto);
    const desde = Number.isFinite(de) ? de : null, ateQuando = Number.isFinite(ate) ? ate : null;
    const filtrando = !!(termo || pessoa || sala || desde !== null || ateQuando !== null);
    const quantidade = Number.isSafeInteger(limite) ? Math.min(Math.max(limite, 1), 2000) : 200;
    const faixa = Number.isSafeInteger(antes) && antes > 0 ? IDBKeyRange.upperBound(antes, true) : null;
    return transacao('readonly', (arquivo, responder) => {
      const r = { itens: [], proxima: null, total: 0 };
      responder(r);
      const contar = arquivo.count();
      contar.onsuccess = () => { r.total = contar.result; };
      const pedido = arquivo.openCursor(faixa, 'prev');
      let ultima;
      pedido.onsuccess = () => {
        const cursor = pedido.result;
        if (!cursor) return;
        const item = cursor.value;
        if (!filtrando || combina(item)) {
          if (r.itens.length === quantidade) { r.proxima = ultima; return; }
          r.itens.push(item);
          ultima = cursor.primaryKey;
        }
        cursor.continue();
      };
      function combina(item) {
        const nome = normalizar(item.autor);
        if (desde !== null && item.quando < desde) return false;
        if (ateQuando !== null && item.quando >= ateQuando) return false;
        if (sala && !normalizar(item.quarto).includes(sala)) return false;
        return (!pessoa || nome.includes(pessoa)) && (!termo || nome.includes(termo) || raiz.VL.texto.semAcento(item.texto).includes(termo));
      }
    });
  }

  // Quartos que aparecem nas falas mais recentes (até 40, para sugerir no filtro).
  function quartos() {
    return transacao('readonly', (arquivo, responder) => {
      const vistos = new Set();
      responder(vistos);
      let lidas = 0;
      const pedido = arquivo.openCursor(null, 'prev');
      pedido.onsuccess = () => {
        const cursor = pedido.result;
        if (!cursor || vistos.size >= 40 || ++lidas > 5000) return;
        if (cursor.value.quarto) vistos.add(cursor.value.quarto);
        cursor.continue();
      };
    }).then((v) => Array.from(v));
  }

  (raiz.VL = raiz.VL || {}).historicoLocal = {
    adicionar, atualizarEstilo, pagina, quartos, limpar: () => transacao('readwrite', (arquivo) => { arquivo.clear(); }),
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
