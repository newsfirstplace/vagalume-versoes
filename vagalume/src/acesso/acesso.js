(async function(){
  'use strict';const e=id=>document.getElementById(id),status=e('status');
  async function pedir(acao,dados={}){const r=await chrome.runtime.sendMessage({tipo:'login:local',acao,...dados});if(!r?.ok)throw Error(r?.erro||'Não foi possível acessar o arquivo local');return r.estado;}
  function mostrar(s){e('usuario').value=s.usuario||'';e('ativado').checked=s.ativado;e('senha').placeholder=s.configurado?'Senha salva; deixe vazio para manter':'Digite sua senha';e('senha').required=!s.configurado;e('apagar').disabled=!s.configurado;status.textContent=s.configurado?(s.ativado?'Login automático ativado neste navegador.':'Dados guardados; login automático desligado.'):'Nenhuma conta guardada.';}
  e('acesso').addEventListener('submit',async ev=>{ev.preventDefault();const b=e('acesso').querySelector('button[type=submit]');b.disabled=true;try{const s=await pedir('salvar',{usuario:e('usuario').value,senha:e('senha').value,ativado:e('ativado').checked});e('senha').value='';mostrar(s);}catch(err){status.textContent=err.message;}finally{b.disabled=false;}});
  e('apagar').addEventListener('click',async()=>{try{mostrar(await pedir('apagar'));e('senha').value='';}catch(err){status.textContent=err.message;}});
  try{mostrar(await pedir('estado'));}catch(err){status.textContent=err.message;}
})();
