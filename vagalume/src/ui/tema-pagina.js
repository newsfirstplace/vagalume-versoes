(function(){
  'use strict';const aplicar=cfg=>{if(!document.documentElement?.style)return;VL.temas.aplicar(document.documentElement,cfg||{});const p=VL.temas.paleta(cfg||{});for(const [k,v]of Object.entries({fundo:p.f0,painel:p.f1,borda:p.borda,contorno:p.f3,texto:p.texto,suave:p.suave,luz:p.acento,'sobre-luz':p['acento-txt']}))document.documentElement.style.setProperty('--'+k,v);};
  chrome.storage.sync.get('vl.interface').then(r=>aplicar(r['vl.interface'])).catch(()=>aplicar({}));chrome.storage.onChanged.addListener((m,a)=>{if(a==='sync'&&m['vl.interface'])aplicar(m['vl.interface'].newValue);});
})();
