// Executada somente no formulário oficial, com credenciais entregues pelo fundo.
(function(raiz){
  'use strict';const VL=raiz.VL=raiz.VL||{};
  function preencherLogin(credenciais){
    const u=new URL(location.href);if(u.protocol!=='https:'||!['habblet.city','www.habblet.city'].includes(u.hostname)||u.port||!['/','/index','/index.php','/login','/login/'].includes(u.pathname))return {ok:false,erro:'pagina'};
    const senha=document.querySelector('input[type="password"]'),form=senha?.form;
    if(!form)return {ok:false,erro:'formulario'};
    const action=new URL(form.getAttribute('action')||location.href,location.href);
    if(action.origin!==location.origin||action.protocol!=='https:'||String(form.method).toLowerCase()!=='post')return {ok:false,erro:'formulario'};
    const apelido=form.querySelector('input[name="username"],input[name="login"],input[name="user"],input[name="email"],input[type="text"]');
    if(!apelido||!credenciais?.usuario||typeof credenciais.senha!=='string')return {ok:false,erro:'formulario'};
    const captchas=[...document.querySelectorAll('[name="g-recaptcha-response"],[name="h-captcha-response"],[name="cf-turnstile-response"]')];
    if(captchas.length&&!captchas.some(c=>String(c.value||'').trim()))return {ok:false,erro:'verificacao'};
    const definir=(campo,v)=>{const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value')?.set;if(setter)setter.call(campo,v);else campo.value=v;campo.dispatchEvent(new Event('input',{bubbles:true}));campo.dispatchEvent(new Event('change',{bubbles:true}));};
    definir(apelido,credenciais.usuario);definir(senha,credenciais.senha);
    form.requestSubmit();return {ok:true};
  }
  VL.loginFormulario={preencherLogin};if(typeof module!=='undefined'&&module.exports)module.exports=VL.loginFormulario;
})(typeof globalThis!=='undefined'?globalThis:this);
