// Ponte própria de animações. Não substitui o motor nem abre conexões.
(function(raiz){
  'use strict';
  function criarPonte(doc,buscar,catalogo,relogio=globalThis) {
    let ligado=false,timer=0,estrutura=null,ultimo='';
    function estado(ids,motivo='') {
      const detail=JSON.stringify({ids,motivo});if(detail===ultimo)return;ultimo=detail;
      doc.dispatchEvent(new CustomEvent('vl:dancas:estado',{detail}));
    }
    function conferir() {
      if(!ligado)return;
      try {
        const atual=buscar();
        if(atual!==estrutura){catalogo.retirar(estrutura);estrutura=atual;}
        const ids=estrutura?catalogo.registrar(estrutura):[];
        estado(ids,ids.length?'':'carregando');
      }catch{estado([],'incompativel');}
      timer=relogio.setTimeout(conferir,estrutura?3000:500);
    }
    function controle(ev) {
      let m;try{m=JSON.parse(String(ev.detail||''));}catch{return;}
      if(typeof m?.ligado!=='boolean')return;
      relogio.clearTimeout(timer);ligado=m.ligado;ultimo='';
      if(ligado)conferir();else{catalogo.retirar(estrutura);estrutura=null;estado([],'desligado');}
    }
    doc.addEventListener('vl:dancas:controle',controle);
    return {parar(){ligado=false;relogio.clearTimeout(timer);catalogo.retirar(estrutura);doc.removeEventListener('vl:dancas:controle',controle);}};
  }
  if(typeof module!=='undefined'&&module.exports){module.exports={criarPonte};return;}
  if(!raiz.document||!raiz.VL?.dancasProprias||raiz.__vlDancas)return;
  raiz.__vlDancas=true;
  let requerer=null,gerenciador=null;
  function estruturaDe(no){
    try {const a=no?.avatar;return a&&typeof a.createAvatarImage==='function'?a.structure:null;}catch{return null;}
  }
  function buscar() {
    let estrutura=estruturaDe(gerenciador)||estruturaDe(raiz.Nitro);
    if(estrutura)return estrutura;
    if(!requerer){
      const fila=raiz['webpackJsonpnitro-react'];if(!fila||fila.push===Array.prototype.push)return null;
      const chave='vl-dancas-'+Math.random().toString(36).slice(2);
      fila.push([[chave],{[chave]:(m,e,r)=>{requerer=r;}},[[chave]]]);
    }
    for(const modulo of Object.values(requerer?.c||{})){
      const e=modulo?.exports;if(!e||(typeof e!=='object'&&typeof e!=='function'))continue;
      for(const chave of [null,...Object.keys(e)]){
        try{
          const valor=chave===null?e:e[chave];
          for(const candidato of [valor,valor?.instance,valor?.INSTANCE]){
            estrutura=estruturaDe(candidato);
            if(estrutura){gerenciador=candidato;return estrutura;}
          }
        }catch{ /* Exportação opcional ainda não inicializada. */ }
      }
    }
    return null;
  }
  criarPonte(raiz.document,buscar,raiz.VL.dancasProprias);
})(globalThis);
