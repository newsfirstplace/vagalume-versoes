(function(raiz){
  'use strict';
  function rgbParaHsl(hex){if(!/^#[0-9a-f]{6}$/i.test(hex))return null;const [r,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255),max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min,l=(max+min)/2;let h=0,s=0;if(d){s=d/(1-Math.abs(2*l-1));h=max===r?((g-b)/d)%6:max===g?(b-r)/d+2:(r-g)/d+4;h=(h/6+1)%1;}return {h,s,l,r,g,b};}
  const VL=raiz.VL=raiz.VL||{};
  VL.instalarContaGotas=function(ctx){
    if(!document.body)return;let quadro=0,parado=false;
    const tirarCss=VL.camada&&VL.camada.estiloPagina?VL.camada.estiloPagina('conta-gotas','.vl-conta-icone{position:absolute;right:5px;top:50%;transform:translateY(-50%);width:22px;height:22px;display:grid;place-items:center;padding:0;border:1px solid transparent;border-radius:4px;background:transparent;color:inherit;opacity:.75;cursor:pointer;transition:opacity .12s,background .12s,border-color .12s}.vl-conta-icone:hover,.vl-conta-icone:focus-visible{opacity:1;outline:none;background:rgba(127,127,127,.18);border-color:var(--vl-acento,#d6f24a);color:var(--vl-acento,#d6f24a)}.vl-conta-icone:disabled{opacity:.3;cursor:default}'):null;
    if(tirarCss)ctx.aoParar(tirarCss);
    const definir=(campo,v)=>{const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value')?.set;if(set)set.call(campo,String(v));else campo.value=String(v);campo.dispatchEvent(new Event('input',{bubbles:true}));campo.dispatchEvent(new Event('change',{bubbles:true}));};
    const acharHex=janela=>[...janela.querySelectorAll('input')].find(i=>/^\s*hex\s*$/i.test(i.nextElementSibling?.textContent||i.previousElementSibling?.textContent||i.getAttribute('aria-label')||''));
    // Ícone de conta-gotas (2026-12-03, pedido do usuário: ícone no lugar do botão).
    function iconeConta(){const NS='http://www.w3.org/2000/svg',svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox','0 0 16 16');svg.setAttribute('width','14');svg.setAttribute('height','14');svg.setAttribute('aria-hidden','true');
      for(const d of ['M10.6 1.9a1.9 1.9 0 0 1 2.7 0l.8.8a1.9 1.9 0 0 1 0 2.7l-1.5 1.5.6.6-1.3 1.3-4.6-4.6 1.3-1.3.6.6z','M7 5.4l3.6 3.6-5.1 5.1c-.5.5-1.2.7-1.9.6l-1 .9-1-1 .9-1c-.1-.7.1-1.4.6-1.9z']){const p=document.createElementNS(NS,'path');p.setAttribute('d',d);p.setAttribute('fill','currentColor');svg.appendChild(p);}return svg;}
    function aplicar(janela,hex){const cor=rgbParaHsl(hex);if(!cor)throw Error('Cor inválida');
      // Toner do jogo: seletor de cor com o campo "hex" (o React lê o evento input e atualiza a cor na hora).
      const campoHex=acharHex(janela);
      if(campoHex){definir(campoHex,hex.slice(1).toUpperCase());return;}
      const color=janela.querySelector('input[type=color]');if(color){definir(color,hex);return;}
      const faixas=[...janela.querySelectorAll('input[type=range]')];if(faixas.length<3)throw Error('Não encontrei os três controles de cor deste toner.');
      for(let i=0;i<3;i++){const campo=faixas[i],nome=[campo.name,campo.id,campo.getAttribute('aria-label'),campo.parentElement?.textContent].join(' ').toLowerCase();let v=/red|vermelh/.test(nome)?cor.r:/green|verde/.test(nome)?cor.g:/blue|azul/.test(nome)?cor.b:/hue|matiz/.test(nome)?cor.h:/satur/.test(nome)?cor.s:/light|lumin|clarid/.test(nome)?cor.l:[cor.h,cor.s,cor.l][i];const min=Number(campo.min)||0,max=Number(campo.max)||255,step=campo.step==='any'?0:Number(campo.step)||1;v=min+v*(max-min);definir(campo,step?min+Math.round((v-min)/step)*step:v);}
    }
    function varrer(){quadro=0;if(parado)return;
      for(const candidato of document.querySelectorAll('.nitro-room-widget-toner,.nitro-room-background-color,.nitro-room-background,.nitro-room-color-picker,[class*="room-background"],.nitro-card')){
        const janela=candidato.closest('.nitro-card')||candidato;
        const doJogo=janela.classList.contains('nitro-room-widget-toner');
        if(janela.querySelector('.vl-conta-gotas')||(!doJogo&&!/toner de fundo|background toner|cor do fundo/i.test(janela.textContent)&&!String(janela.className).includes('room-background')))continue;
        if(!janela.querySelector(doJogo?'input':'input[type=range],input[type=color]'))continue;
        const hexJogo=doJogo&&acharHex(janela);
        const b=document.createElement('button');b.type='button';b.className=hexJogo?'vl-conta-gotas vl-conta-icone':'btn btn-primary btn-sm w-100 vl-conta-gotas';if(hexJogo){b.appendChild(iconeConta());b.setAttribute('aria-label','Conta-gotas');}else b.textContent='Conta-gotas';b.title='Escolher a cor de um pixel do quarto';b.style.cssText=doJogo||hexJogo?'':'margin:6px;display:inline-flex;align-items:center;gap:6px;font-size:11px;';b.disabled=typeof raiz.EyeDropper!=='function';if(b.disabled)b.title='Conta-gotas disponível no Chrome e no Edge';
        b.addEventListener('mousedown',e=>e.stopPropagation());b.addEventListener('click',async e=>{e.stopPropagation();b.disabled=true;try{const r=await new raiz.EyeDropper().open();if(janela.isConnected){aplicar(janela,r.sRGBHex);b.title='Cor selecionada: '+r.sRGBHex+'. Use Aplicar no toner para confirmar.';}}catch(err){if(err.name!=='AbortError')VL.camada.aviso(err.message||'Não consegui selecionar a cor.',{tipo:'erro'});}finally{if(b.isConnected)b.disabled=false;}});if(hexJogo){const caixa=hexJogo.parentElement;caixa.style.position='relative';caixa.appendChild(b);/* a caixa também tem o rótulo HEX embaixo: centraliza no campo, não na caixa */const alinhar=()=>{if(b.isConnected)b.style.top=(hexJogo.offsetTop+hexJogo.offsetHeight/2)+'px';};alinhar();requestAnimationFrame(alinhar);}
        else{const coluna=doJogo&&janela.querySelector('.btn')?.parentElement;if(coluna)coluna.prepend(b);else janela.append(b);}
      }
    }
    const observar=new MutationObserver(registros=>{if(quadro)return;for(const r of registros){if(r.target.closest?.('.nitro-card,.nitro-room-widget-toner,[class*="room-background"]')||[...r.addedNodes].some(n=>n.matches?.('.nitro-card,[class*="room-background"]')||n.querySelector?.('.nitro-card,[class*="room-background"]'))){quadro=requestAnimationFrame(varrer);break;}}});observar.observe(document.body,{childList:true,subtree:true});varrer();ctx.aoParar(()=>{parado=true;observar.disconnect();cancelAnimationFrame(quadro);document.querySelectorAll('.vl-conta-gotas').forEach(b=>b.remove());});
  };
  if(typeof module!=='undefined'&&module.exports)module.exports={rgbParaHsl};
})(typeof globalThis!=='undefined'?globalThis:this);
