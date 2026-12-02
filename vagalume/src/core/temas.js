// Paletas compartilhadas pelo hotel, painel e páginas próprias. Só dados locais.
(function(raiz){
  'use strict';const VL=raiz.VL=raiz.VL||{};
  const CAMPOS={f0:'Fundo geral',f1:'Painéis e janelas',f2:'Cartões e cabeçalhos',f3:'Campos e botões',borda:'Bordas',acento:'Destaques', 'acento-txt':'Texto dos destaques',texto:'Texto principal',suave:'Texto secundário'};
  const BASE={f0:'#0e1219',f1:'#151a24',f2:'#1d2431',f3:'#263042',borda:'#36435c',acento:'#d6f24a','acento-txt':'#12161f',texto:'#e6eaf1',suave:'#a9b4c7'};
  const PALETAS={nenhum:{f0:'#151b20',f1:'#1c2730',f2:'#2a3741',f3:'#34454f',borda:'#506776',acento:'#9cd9ef'},vagalume:BASE,allblack:{f0:'#020202',f1:'#090909',f2:'#171717',f3:'#292929',borda:'#535353',acento:'#eeeeee'},azul:{f0:'#091522',f1:'#102138',f2:'#192f48',f3:'#284360',borda:'#425d79',acento:'#82caff'},verde:{f0:'#0b1711',f1:'#12271c',f2:'#1b3425',f3:'#284535',borda:'#41634e',acento:'#96e9ac'},roxo:{f0:'#160e20',f1:'#22172f',f2:'#30213f',f3:'#453054',borda:'#634875',acento:'#ddaaff'},rosa:{f0:'#1d0d16',f1:'#301724',f2:'#432033',f3:'#573249',borda:'#765167',acento:'#ffaacb'}};
  const NOMES={nenhum:'Original do hotel',vagalume:'Vagalume',allblack:'All black',azul:'Azul',verde:'Verde',roxo:'Roxo',rosa:'Rosa'};
  function limpar(v){const r={};if(!v||typeof v!=='object'||Array.isArray(v))return r;for(const tema of Object.keys(PALETAS)){const cores=v[tema];if(!cores||typeof cores!=='object')continue;const p={};for(const k of Object.keys(CAMPOS))if(/^#[0-9a-f]{6}$/i.test(cores[k]||''))p[k]=cores[k].toLowerCase();if(Object.keys(p).length)r[tema]=p;}return r;}
  function paleta(cfg={}){const t=PALETAS[cfg.tema]?cfg.tema:'vagalume';return {...BASE,...PALETAS[t],...(limpar(cfg.cores)[t]||{})};}
  function css(cfg){return Object.entries(paleta(cfg)).map(([k,v])=>'--vl-'+k+':'+v).join(';')+';';}
  function aplicar(alvo,cfg){if(!alvo?.style)return;for(const [k,v]of Object.entries(paleta(cfg)))alvo.style.setProperty('--vl-'+k,v);}
  VL.temas={CAMPOS,PALETAS,NOMES,limpar,paleta,css,aplicar};if(typeof module!=='undefined'&&module.exports)module.exports=VL.temas;
})(typeof globalThis!=='undefined'?globalThis:this);
