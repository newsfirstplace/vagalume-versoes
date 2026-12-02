(function(raiz){
  'use strict';const VL=raiz.VL=raiz.VL||{};
  function criar(limite=1000){const ordem=[],porId=new Map(),porChave=new Map();const chave=f=>String(f.autor||'').trim().toLowerCase()+'\n'+String(f.texto||'').replace(/\s+/g,' ').trim();
    function registrar(f,estilo){if(!f?.id||f.historica)return null;let r=porId.get(f.id);if(!r){r={id:f.id,chave:chave(f),estilo:'jogo'};ordem.push(r);porId.set(f.id,r);if(!porChave.has(r.chave))porChave.set(r.chave,[]);porChave.get(r.chave).push(r);while(ordem.length>limite){const antigo=ordem.shift();porId.delete(antigo.id);const lista=porChave.get(antigo.chave);lista.shift();if(!lista.length)porChave.delete(antigo.chave);}}if(/^v(?:[1-9]|1[0-5])$/.test(estilo||''))r.estilo=estilo;return r;}
    function buscar(f,indice=0,total=1){const direto=porId.get(f.id);if(direto)return direto.estilo;const candidatos=porChave.get(chave(f))||[],i=candidatos.length-total+indice;return i>=0?candidatos[i]?.estilo||'jogo':'jogo';}
    return {registrar,buscar,limpar(){ordem.length=0;porId.clear();porChave.clear();}};
  }
  VL.historicoBaloes={criar};if(typeof module!=='undefined'&&module.exports)module.exports=VL.historicoBaloes;
})(typeof globalThis!=='undefined'?globalThis:this);
