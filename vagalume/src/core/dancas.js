// Coreografias próprias: quadros inteiros para o motor de avatar do hotel.
(function (raiz) {
  'use strict';
  const nomes = Object.freeze({5:'Palmas',6:'Passinho do Jamal',7:'1D',8:'John Cena',9:'Olha a onda',11:'Ombrinho',12:'Lovezinho',13:'Funk',16:'Scuba',17:'Six Seven',18:'Ragatanga',20:'Anão Exclusivo',21:'Giro Exclusivo',22:'Esquisito'});
  const aliases = Object.freeze({19:5});
  const partes = ['head','torso','leftarm','rightarm','legs'];
  const onda = (t,periodo=16) => Math.sin(t*Math.PI*2/periodo);
  const lado = t => t%16<8?1:-1;
  function quadro(id,t) {
    let x=0,y=0,giro=0,bracoE={},bracoD={},cabeca={},tronco={},pernas={};
    const passo=lado(t),balanco=Math.round(onda(t)*2);
    switch(id) {
      case 5: // Duas palmas, com pausa e pequeno impulso do corpo.
        y=t%8<2?-1:0;
        bracoE={dx:t%8<4?3:0,dy:-2,action:'Wave',frame:t%8<4?1:0};
        bracoD={dx:t%8<4?-3:0,dy:-2,action:'Wave',frame:t%8<4?1:0};break;
      case 6:
        x=balanco;y=-Math.abs(balanco);pernas={action:'Move',frame:Math.floor(t/4)%4};
        bracoE={dy:-passo*2,action:'CarryItem'};bracoD={dy:passo*2,action:'CarryItem'};break;
      case 7:
        x=passo*2;y=t%8<4?-2:0;giro=passo>0?0:1;
        bracoE={action:'Wave',frame:Math.floor(t/4)%2};bracoD={dy:-1,action:'CarryItem'};break;
      case 8:
        cabeca={dd:t%16<8?1:0};
        bracoD={dx:t%16<8?-2:1,dy:-5,action:'Wave',frame:t%16<8?0:1};
        bracoE={dy:1,action:'CarryItem'};y=t%16>11?-1:0;break;
      case 9:
        y=Math.round(onda(t,32)*3);cabeca={dy:Math.round(onda(t-3,32)*2)};
        tronco={dy:Math.round(onda(t-6,32)*2)};
        bracoE={dy:Math.round(onda(t-9,32)*4),action:'Wave',frame:0};
        bracoD={dy:Math.round(onda(t-15,32)*4),action:'Wave',frame:1};break;
      case 11:
        tronco={dy:t%8<4?-2:0};bracoE={dy:-passo*2};bracoD={dy:passo*2};cabeca={dx:passo};break;
      case 12:
        x=balanco;cabeca={dd:passo>0?0:1};
        bracoE={dx:2,dy:-1,action:'CarryItem'};bracoD={dx:-2,dy:-1,action:'CarryItem'};
        pernas={action:'Move',frame:Math.floor(t/8)%2};break;
      case 13:
        y=t%8<4?2:0;x=passo;
        tronco={dy:1};bracoE={dy:t%8<4?0:-3,action:'Wave',frame:0};bracoD={action:'CarryItem'};
        pernas={action:'Move',frame:Math.floor(t/4)%4};break;
      case 16:
        x=Math.round(onda(t,32)*3);y=balanco;
        bracoE={dx:2,dy:-3,action:'Wave',frame:Math.floor(t/8)%2};
        bracoD={dx:-2,dy:2,action:'CarryItem'};pernas={action:'Move',frame:Math.floor(t/4)%4};break;
      case 17:
        bracoE={dy:passo>0?-5:0,action:'CarryItem'};bracoD={dy:passo>0?0:-5,action:'CarryItem'};
        cabeca={dd:passo>0?1:0};y=t%8<4?-1:0;break;
      case 18:
        x=passo*3;y=t%8<4?-1:0;
        bracoE={dx:t%16<8?2:0,dy:-2,action:'Wave',frame:Math.floor(t/4)%2};
        bracoD={dx:t%16<8?0:-2,dy:-2,action:'Wave',frame:Math.floor((t+4)/4)%2};
        pernas={action:'Move',frame:Math.floor(t/4)%4};break;
      case 20:
        cabeca={dy:6};tronco={dy:4};bracoE={dy:4,action:'CarryItem'};bracoD={dy:4,action:'CarryItem'};
        y=t%8<4?1:0;pernas={action:'Move',frame:Math.floor(t/8)%2};break;
      case 21:
        giro=Math.floor(t/4)%8;y=t%8<4?-1:0;
        bracoE={action:'Wave',frame:0};bracoD={action:'Wave',frame:1};break;
      case 22:
        x=passo*2;cabeca={dd:t%8<4?1:7,dy:t%8<4?-2:1};
        tronco={dx:-passo};bracoE={dy:-passo*3,action:'Wave',frame:Math.floor(t/4)%2};
        bracoD={dy:passo*3,action:'CarryItem'};pernas={action:'Move',frame:Math.floor((t+4)/4)%4};break;
    }
    const ajustes=[cabeca,tronco,bracoE,bracoD,pernas];
    return {bodyparts:partes.map((id,i)=>({id,dx:x,dy:y,dd:giro,frame:0,action:'Default',...ajustes[i]}))};
  }
  const canonico = id => {
    if(typeof id!=='string'&&typeof id!=='number')return null;const n=Number(id);if(!Number.isInteger(n))return null;
    return Object.hasOwn(aliases,n)?aliases[n]:Object.hasOwn(nomes,n)?n:null;
  };
  function animacao(id) {
    const n=canonico(id);if(n==null)return null;
    return {['Vagalume '+id]:{name:'dance.'+id,desc:nomes[n],frames:Array.from({length:32},(_,t)=>quadro(n,t))}};
  }
  const instaladas=new WeakMap();
  function registrar(estrutura) {
    if(!estrutura||typeof estrutura.registerAnimation!=='function'||typeof estrutura.getAnimation!=='function'||!estrutura.getActionDefinition?.('Default'))return [];
    let minhas=instaladas.get(estrutura);if(!minhas){minhas=new Map();instaladas.set(estrutura,minhas);}
    const prontas=[];
    for(const id of [...Object.keys(nomes),...Object.keys(aliases)].map(Number)) {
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
  const api={lista:()=>({...nomes}),canonico,animacao,registrar,retirar};
  (raiz.VL=raiz.VL||{}).dancasProprias=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(globalThis);
