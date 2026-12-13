// Paletas compartilhadas pelo hotel, painel e páginas próprias. Só dados locais.
(function(raiz){
  'use strict';const VL=raiz.VL=raiz.VL||{};
  const CAMPOS={f0:'Fundo geral',f1:'Painéis e janelas',f2:'Cartões e cabeçalhos',f3:'Campos e botões',borda:'Bordas',acento:'Destaques', 'acento-txt':'Texto dos destaques',texto:'Texto principal',suave:'Texto secundário'};
  const BASE={f0:'#0e1219',f1:'#151a24',f2:'#1d2431',f3:'#263042',borda:'#36435c',acento:'#d6f24a','acento-txt':'#12161f',texto:'#e6eaf1',suave:'#a9b4c7'};
  const PALETAS={personalizado:BASE,nenhum:{f0:'#151b20',f1:'#1c2730',f2:'#2a3741',f3:'#34454f',borda:'#506776',acento:'#9cd9ef'},vagalume:BASE,allblack:{f0:'#000000',f1:'#070707',f2:'#101010',f3:'#1a1a1a',borda:'#2c2c2c',acento:'#8f8f8f','acento-txt':'#050505',texto:'#cfcfcf',suave:'#7d7d7d'},azul:{f0:'#091522',f1:'#102138',f2:'#192f48',f3:'#284360',borda:'#425d79',acento:'#82caff'},verde:{f0:'#0b1711',f1:'#12271c',f2:'#1b3425',f3:'#284535',borda:'#41634e',acento:'#96e9ac'},roxo:{f0:'#160e20',f1:'#22172f',f2:'#30213f',f3:'#453054',borda:'#634875',acento:'#ddaaff'},rosa:{f0:'#1d0d16',f1:'#301724',f2:'#432033',f3:'#573249',borda:'#765167',acento:'#ffaacb'},oceano:{f0:'#06171a',f1:'#0b2226',f2:'#123035',f3:'#1b4148',borda:'#2c5d66',acento:'#4fd1c5','acento-txt':'#04201d',texto:'#e3f4f2',suave:'#9cbcb8'},sol:{f0:'#170e08',f1:'#22150c',f2:'#301e12',f3:'#412a19',borda:'#654128',acento:'#ffb454','acento-txt':'#2a1503',texto:'#f3ebe1',suave:'#c2ae98'},vinho:{f0:'#160709',f1:'#220c10',f2:'#311318',f3:'#431b22',borda:'#652a34',acento:'#ff7a8c','acento-txt':'#2a0409',texto:'#f4e6e8',suave:'#c29ca2'},grafite:{f0:'#16181b',f1:'#1e2125',f2:'#272b30',f3:'#32373e',borda:'#4a515b',acento:'#7aa2f7','acento-txt':'#0d1424',texto:'#e4e7ec',suave:'#a2aab6'},dourado:{f0:'#0c0b08',f1:'#15130e',f2:'#1f1c14',f3:'#2b261b',borda:'#4a412c',acento:'#e6b94a','acento-txt':'#1c1503',texto:'#efe9dc',suave:'#b8ad94'},meianoite:{"f0":"#0b1020","f1":"#111933","f2":"#182244","f3":"#212e57","borda":"#33447a","acento":"#f5c451","acento-txt":"#1f1503","texto":"#e8ecf8","suave":"#a4afcf"},cyber:{"f0":"#0a0a18","f1":"#111126","f2":"#191936","f3":"#232348","borda":"#3a3a6e","acento":"#22d3ee","acento-txt":"#03191e","texto":"#e6e9ff","suave":"#a3a7d6"},synthwave:{"f0":"#140b22","f1":"#1d1132","f2":"#281845","f3":"#35205a","borda":"#54357f","acento":"#ff6ec7","acento-txt":"#2a0420","texto":"#f3e8ff","suave":"#bda8d6"},carvao:{"f0":"#121212","f1":"#1a1a1a","f2":"#232323","f3":"#2e2e2e","borda":"#454545","acento":"#ff5a4f","acento-txt":"#2a0503","texto":"#ececec","suave":"#a8a8a8"},ardosia:{"f0":"#10161b","f1":"#162027","f2":"#1e2b34","f3":"#283844","borda":"#3e5462","acento":"#5eead4","acento-txt":"#032421","texto":"#e3ecf0","suave":"#9fb3be"},cafe:{"f0":"#16100c","f1":"#201712","f2":"#2b2019","f3":"#382a21","borda":"#574334","acento":"#f2c29b","acento-txt":"#2a1708","texto":"#f3ebe4","suave":"#c0ab98"},floresta:{"f0":"#0d1510","f1":"#131f17","f2":"#1a2a1f","f3":"#23372a","borda":"#3a5442","acento":"#e8935a","acento-txt":"#2a1104","texto":"#e8efe9","suave":"#a5b8aa"},uva:{"f0":"#150f1f","f1":"#1e162c","f2":"#291e3b","f3":"#35284c","borda":"#4f3d6e","acento":"#b8f36b","acento-txt":"#172606","texto":"#efe9f8","suave":"#b3a6c9"}};
  const NOMES={nenhum:'Original do hotel',vagalume:'Vagalume',allblack:'All black',grafite:'Grafite',azul:'Azul',oceano:'Oceano',verde:'Verde',roxo:'Roxo',rosa:'Rosa',vinho:'Vinho',sol:'Pôr do sol',dourado:'Dourado',meianoite:'Meia-noite',cyber:'Cyber',synthwave:'Synthwave',carvao:'Carvão e brasa',ardosia:'Ardósia e menta',cafe:'Café com leite',floresta:'Floresta e cobre',uva:'Uva e lima',personalizado:'Personalizar seu tema'};
  function limpar(v){const r={};if(!v||typeof v!=='object'||Array.isArray(v))return r;for(const tema of Object.keys(PALETAS)){const cores=v[tema];if(!cores||typeof cores!=='object')continue;const p={};for(const k of Object.keys(CAMPOS))if(/^#[0-9a-f]{6}$/i.test(cores[k]||''))p[k]=cores[k].toLowerCase();if(Object.keys(p).length)r[tema]=p;}return r;}
  // Só o "Personalizar seu tema" tem cores próprias; os temas prontos ficam sempre como vieram.
  function paleta(cfg={}){const t=PALETAS[cfg.tema]?cfg.tema:'vagalume';return {...BASE,...PALETAS[t],...(t==='personalizado'?limpar(cfg.cores).personalizado||{}:{})};}
  function css(cfg){return Object.entries(paleta(cfg)).map(([k,v])=>'--vl-'+k+':'+v).join(';')+';';}
  function aplicar(alvo,cfg){if(!alvo?.style)return;for(const [k,v]of Object.entries(paleta(cfg)))alvo.style.setProperty('--vl-'+k,v);}
  // Ícones em pixel art feitos em limão (barra do hotel): troca os tons de limão pelos do destaque do tema.
  // O Vagalume e o Original do hotel ficam com o limão da marca.
  const hsl=h=>{const n=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),M=Math.max(...n),m=Math.min(...n),l=(M+m)/2,d=M-m;let H=0,S=0;if(d){S=d/(1-Math.abs(2*l-1));H=M===n[0]?((n[1]-n[2])/d)%6:M===n[1]?(n[2]-n[0])/d+2:(n[0]-n[1])/d+4;H=(H*60+360)%360;}return [H,S,l];};
  const hex=(H,S,L)=>{const c=(1-Math.abs(2*L-1))*S,x=c*(1-Math.abs((H/60)%2-1)),m=L-c/2,[r,g,b]=H<60?[c,x,0]:H<120?[x,c,0]:H<180?[0,c,x]:H<240?[0,x,c]:H<300?[x,0,c]:[c,0,x];return '#'+[r,g,b].map(v=>Math.round((v+m)*255).toString(16).padStart(2,'0')).join('');};
  function trocador(cfg={}){
    if(!PALETAS[cfg.tema]||cfg.tema==='vagalume'||cfg.tema==='nenhum')return null;
    const [aH,aS,aL]=hsl(paleta(cfg).acento),lim=x=>Math.min(1,Math.max(0,x));
    return c=>{const [H,S,L]=hsl(c);if(H<50||H>100||S<.25)return c;return hex(aH,lim(S*aS/.87),lim(L+(aL-.62)));};
  }
  function recolorir(svg,cfg={}){const t=trocador(cfg);return t?String(svg).replace(/#[0-9a-f]{6}/gi,t):svg;}
  // Mesma troca, nos pixels RGBA de um canvas (logo da tela de carregamento). Devolve false sem nada a trocar.
  function recolorirPixels(px,cfg={}){
    const t=trocador(cfg);if(!t)return false;const memo=new Map();
    for(let i=0;i<px.length;i+=4){if(!px[i+3])continue;const k=(px[i]<<16)|(px[i+1]<<8)|px[i+2];let n=memo.get(k);
      if(n===undefined){n=parseInt(t('#'+k.toString(16).padStart(6,'0')).slice(1),16);memo.set(k,n);}
      px[i]=n>>16;px[i+1]=(n>>8)&255;px[i+2]=n&255;}
    return true;
  }
  VL.temas={CAMPOS,PALETAS,NOMES,limpar,paleta,css,aplicar,recolorir,recolorirPixels};if(typeof module!=='undefined'&&module.exports)module.exports=VL.temas;
})(typeof globalThis!=='undefined'?globalThis:this);
