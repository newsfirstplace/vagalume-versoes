(function(){
  'use strict';if(location.protocol!=='https:'||!['habblet.city','www.habblet.city'].includes(location.hostname)||!['/','/index','/index.php','/login','/login/'].includes(location.pathname))return;
  let tentou=false;
  function tentar(){if(tentou||!document.querySelector('form input[type="password"]'))return;tentou=true;chrome.runtime.sendMessage({tipo:'login:executar'}).then(r=>{if(r?.erro==='verificacao'){const n=document.createElement('p');n.textContent='Vagalume: conclua a verificação do site para entrar.';n.setAttribute('role','status');document.querySelector('form input[type="password"]')?.form?.append(n);}}).catch(()=>{});observador.disconnect();}
  const observador=new MutationObserver(tentar);observador.observe(document.documentElement,{childList:true,subtree:true});tentar();setTimeout(()=>observador.disconnect(),15000);
})();
