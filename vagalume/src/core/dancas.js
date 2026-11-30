// Usa os quadros declarativos originais, sem gerar movimentos aproximados.
(function(raiz){
  'use strict';
  const dados=raiz.VL?.dancasMovimentos||(typeof module!=='undefined'&&module.exports?require('./dancas-movimentos.js'):{});
  const nomes=Object.freeze(Object.fromEntries(Object.entries(dados).filter(([id])=>id!=='19').map(([id,d])=>[id,d.nome])));
  const pendentes=Object.freeze({12:'Lovezinho',13:'Funk'});
  const aliases=Object.freeze({19:5});
  const canonico=id=>{
    if(typeof id!=='string'&&typeof id!=='number')return null;const n=Number(id);if(!Number.isInteger(n))return null;
    return Object.hasOwn(aliases,n)?aliases[n]:Object.hasOwn(nomes,n)?n:null;
  };
  function animacao(id){
    if(typeof id!=='number'&&typeof id!=='string')return null;const n=Number(id);
    if(!Number.isInteger(n)||!Object.hasOwn(dados,n))return null;
    const d=dados[n],quadros=d.quadros.map(q=>({...q,bodyparts:q.bodyparts.map(p=>({...p}))}));
    // Estes dois deslocamentos na origem separavam o tronco e as pernas do avatar.
    // Mantém as rotações, gestos e tempos do Esquisito, com as partes na posição de base.
    if(n===22)for(const q of quadros)for(const p of q.bodyparts)if(p.id==='torso'||p.id==='legs'){p.dx=0;p.dy=0;}
    return {['Vagalume '+n]:{name:'dance.'+n,desc:d.nome,frames:quadros}};
  }
  const instaladas=new WeakMap();
  function registrar(estrutura) {
    if(!estrutura||typeof estrutura.registerAnimation!=='function'||typeof estrutura.getAnimation!=='function'||!estrutura.getActionDefinition?.('Default'))return [];
    let minhas=instaladas.get(estrutura);if(!minhas){minhas=new Map();instaladas.set(estrutura,minhas);}
    const prontas=[];
    for(const id of Object.keys(dados).map(Number)) {
      const chave='dance.'+id;
      try {
        if(!estrutura.getAnimation(chave)){
          estrutura.registerAnimation(animacao(id));
          const nova=estrutura.getAnimation(chave);if(nova)minhas.set(chave,nova);
        }
        if(estrutura.getAnimation(chave))prontas.push(id);
      }catch { /* Uma animação incompatível não impede carregar as demais. */ }
    }
    return prontas;
  }
  function retirar(estrutura) {
    const mapa=estrutura?._animationManager?.animations,minhas=instaladas.get(estrutura);
    if(mapa&&typeof mapa.get==='function'&&typeof mapa.delete==='function'&&minhas){
      for(const [chave,valor]of minhas)if(mapa.get(chave)===valor)mapa.delete(chave);
    }
    if(estrutura)instaladas.delete(estrutura);
  }
  const api={lista:()=>({...nomes}),pendentes:()=>({...pendentes}),canonico,animacao,registrar,retirar};
  (raiz.VL=raiz.VL||{}).dancasProprias=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(globalThis);
