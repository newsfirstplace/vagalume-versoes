// A apresentação vive dentro da janela nativa: posição, foco e ações seguem o cliente do hotel.
(function(raiz){
  'use strict';
  const VL=raiz.VL;if(!VL?.camada)return;
  const el=VL.camada.el;
  const figura=v=>typeof v==='string'&&v.length<=300&&/^[a-z]{2}-\d+(-\d+)*(\.[a-z]{2}-\d+(-\d+)*)*$/.test(v);
  function imagemValida(v){
    if(typeof v!=='string'||v.length>6000000)return '';
    if(/^data:image\/(png|webp|jpeg);base64,/.test(v))return v;
    try{const u=new URL(v);return u.protocol==='https:'&&/(^|\.)habblet\.city$/.test(u.hostname)?u.href:'';}catch{return '';}
  }
  function avatar(p,cabeca=false){
    const pronta=imagemValida(p.avatar);if(pronta&&!cabeca)return pronta;
    return figura(p.visual)?'https://imaging.habblet.city/avatarimage?figure='+encodeURIComponent(p.visual)+'&direction=2&head_direction=3&gesture=sml&size=l'+(cabeca?'&headonly=1':''):'';
  }
  const icone=nome=>el('i',{class:'native '+nome,'aria-hidden':'true'});
  const texto=v=>document.createTextNode(String(v));
  function montar(host,op){
    const sombra=host.attachShadow({mode:'closed'});sombra.append(el('style',{texto:VL.perfilEstilo}));
    for(const tipo of ['keydown','keyup','keypress','input','change'])host.addEventListener(tipo,ev=>ev.stopPropagation());
    let dado=null,prefs={},banner='',aba='groups',selecionado=null,tamanhoAberto=false;
    const fechar=()=>op.acao('fechar');
    function botao(rotulo,fn,classe='button'){return el('button',{type:'button',class:classe,texto:rotulo,onclick:fn});}
    const recortes=new Map();
    const cabecas=new Map();
    function foto(p,alt,cabeca=false,formato=''){
      const src=formato==='retrato'?(imagemValida(p.retrato)||avatar(p,cabeca)):avatar(p,cabeca);
      if(!src)return el('span',{texto:'Sem visual'});
      const chave=formato+src;
      const img=el('img',{src:recortes.get(chave)||src,alt,referrerpolicy:'no-referrer'});
      if(recortes.has(chave))img.dataset.recortado='1';
      if(formato&&!recortes.has(chave)&&/^data:image\//.test(src))img.onload=()=>{
        if(img.dataset.recortado||!VL.avatarMiniatura||img.naturalWidth>1024||img.naturalHeight>1024)return;
        try{
          const fonte=document.createElement('canvas');fonte.width=img.naturalWidth;fonte.height=img.naturalHeight;
          const c=fonte.getContext('2d',{willReadFrequently:true});c.drawImage(img,0,0);
          const caixa=VL.avatarMiniatura.recorte(c.getImageData(0,0,fonte.width,fonte.height).data,fonte.width,fonte.height);
          if(!caixa)return;
          const altura=formato==='retrato'?Math.min(caixa.altura,Math.max(caixa.largura,Math.round(caixa.altura*.55))):caixa.altura;
          const saida=document.createElement('canvas');saida.width=caixa.largura;saida.height=altura;
          saida.getContext('2d').drawImage(fonte,caixa.x,caixa.y,caixa.largura,altura,0,0,caixa.largura,altura);
          const url=saida.toDataURL('image/png');
          if(recortes.size>=128)recortes.delete(recortes.keys().next().value);
          recortes.set(chave,url);img.dataset.recortado='1';img.src=url;
        }catch{ /* A imagem do cliente continua visível quando não pode ser recortada. */ }
      };
      return img;
    }
    function fotoAmigo(a){
      const moldura=el('span',{class:'friend-avatar','aria-hidden':'true'});
      const reserva=el('span',{class:'friend-avatar-reserva',texto:(a.nome||'?').slice(0,1).toUpperCase()});
      moldura.append(reserva);
      if(imagemValida(a.avatar)){
        const img=foto(a,'',false,'retrato');
        img.addEventListener('load',()=>reserva.hidden=true);
        img.addEventListener('error',()=>{img.remove();reserva.hidden=false;});
        moldura.append(img);
      }else if(figura(a.visual)&&typeof chrome!=='undefined'&&chrome.runtime?.sendMessage){
        let pedido=cabecas.get(a.visual);
        if(!pedido){
          pedido=Promise.resolve().then(()=>chrome.runtime.sendMessage({tipo:'avatar:miniatura',figura:a.visual})).catch(()=>null);
          if(cabecas.size>=128)cabecas.delete(cabecas.keys().next().value);
          cabecas.set(a.visual,pedido);
        }
        pedido.then(r=>{
          const src=r?.ok&&imagemValida(r.url);
          if(!moldura.isConnected||!src)return;
          const img=el('img',{src,alt:'',class:'friend-avatar-normalizado'});
          img.addEventListener('load',()=>reserva.hidden=true);
          img.addEventListener('error',()=>{img.remove();reserva.hidden=false;});
          moldura.append(img);
        });
      }
      return moldura;
    }
    function emblema(url,classe=''){
      const src=imagemValida(url);
      return el('div',{class:classe},src?[el('img',{src,alt:'Emblema do grupo'})]:[icone('house')]);
    }
    function mudarAba(id,foco){
      if(dado.abasNativas)op.acao({'groups':'aba-grupos','friends':'aba-amigos','rooms':'aba-quartos'}[id]);
      aba=id;desenhar();
      if(foco)sombra.querySelector('[data-foco="tab-'+id+'"]')?.focus();
    }
    function estatistica(valor,rotulo,icon){
      return el('div',{class:'stat'},[el('div',{class:'icon-wrap'},[icone(icon)]),el('div',{},[
        el('strong',{class:valor==null?'missing':'',texto:valor==null?'Não informado':String(valor)}),el('span',{texto:rotulo}),
      ])]);
    }
    function renderGrupos(){
      if(!dado.grupos.length)return el('p',{class:'empty',texto:'Este perfil não tem grupos.'});
      if(!dado.grupos.some(g=>g.id===selecionado))selecionado=dado.grupos.some(g=>g.id===dado.grupo?.id)?dado.grupo.id:dado.grupos[0].id;
      const g=dado.grupos.find(g=>g.id===selecionado)||dado.grupos[0],det=dado.grupo?.id===g.id?dado.grupo:null;
      const rail=el('div',{class:'group-rail','aria-label':'Grupos'},dado.grupos.map(g=>el('button',{
        type:'button',class:'group-choice','aria-label':g.nome,'aria-pressed':String(g.id===selecionado),'data-foco':'grupo-'+g.id,title:g.nome,
        onclick(){selecionado=g.id;op.acao('selecionar-grupo',g.id);desenhar();},
      },[emblema(g.imagem)])));
      const meta=el('div',{class:'group-meta'});
      if(g.favorito)meta.append(el('span',{class:'favorite-label'},[icone('favorite'),' Favorito']));
      if(det?.criado)meta.append(el('span',{texto:'Criado em '+det.criado}));
      if(det?.membros!=null)meta.append(botao(det.membros+' membros',()=>op.acao('grupo-membros',g.id),'group-link'));
      if(det?.dono)meta.append(el('span',{texto:'Dono: '+det.dono}));
      const acoes=el('div',{class:'group-actions'});
      if(det?.quarto>0)acoes.append(el('button',{type:'button',class:'button',onclick(){op.acao('quarto-grupo',g.id);}},[icone('house'),' Ir para o quarto']));
      if(det?.podeFavoritar)acoes.append(el('button',{type:'button',class:'button',onclick(){op.acao('favorito',g.id);}},[icone('favorite'),g.favorito?' Tirar favorito':' Favoritar']));
      if(det?.acaoTexto)acoes.append(el('button',{type:'button',class:'button muted',disabled:det.acaoDesabilitada,texto:det.acaoTexto,onclick(){op.acao('participar',g.id);}}));
      const outras=(det?.acoes||[]).filter(a=>a.id!=='membros');
      const extras=outras.length?el('details',{class:'group-extras'},[
        el('summary',{texto:'Mais opções'}),el('div',{class:'group-actions'},outras.map(a=>botao(a.rotulo,()=>op.acao('grupo-'+a.id,g.id)))),
      ]):null;
      const detalhe=el('article',{class:'group-detail'},[
        el('div',{class:'group-heading'},[emblema(det?.imagem||g.imagem,'real-badge'),el('div',{},[el('h3',{texto:det?.nome||g.nome}),meta])]),
        el('p',{class:'description',texto:det?(det.descricao||'Este grupo não tem descrição.'):'Carregando informações do grupo…'}),acoes,...(extras?[extras]:[]),
      ]);
      return el('div',{class:'group-layout'},[rail,detalhe]);
    }
    function renderAmigos(){
      if(dado.amigosOcultos)return el('p',{class:'empty',texto:'Esta pessoa mantém a lista de amigos privada.'});
      const proprios=op.meu(dado)?op.amigos():null;
      const lista=dado.listaAmigos||proprios||dado.relacoes.filter(r=>r.id>0&&r.nome).map(r=>({id:r.id,nome:r.nome,visual:r.visual}));
      const conteudo=el('div');
      if(!dado.abasNativas&&!proprios)conteudo.append(el('p',{class:'friends-note',texto:'Amigos exibidos nos relacionamentos deste perfil.'}));
      if(dado.abasNativas&&!dado.listaAmigos&&!proprios)return el('p',{class:'empty',texto:'Carregando amigos do perfil…'});
      if(!lista.length){conteudo.append(el('p',{class:'empty',texto:'Nenhum amigo disponível para exibir.'}));return conteudo;}
      conteudo.append(el('div',{class:'friends-grid'},lista.map(a=>el('button',{type:'button',class:'friend-card','aria-label':'Ver perfil de '+a.nome,onclick(){op.perfil(a.id);}},[
        fotoAmigo(a),el('span',{class:'friend-info'},[el('strong',{texto:a.nome}),el('small',{texto:a.online===true?'Online':a.online===false?'Offline':''})]),
      ]))));
      return conteudo;
    }
    function renderQuartos(){
      if(dado.abasNativas){
        if(!dado.listaQuartos)return el('p',{class:'empty',texto:'Carregando quartos do perfil…'});
        if(!dado.listaQuartos.length)return el('p',{class:'empty',texto:'Nenhum quarto disponível neste perfil.'});
        return el('div',{class:'rooms'},dado.listaQuartos.map(q=>el('article',{class:'room-card'},[
          el('div',{class:'room-tile'},[icone('house')]),
          el('div',{class:'room-info'},[el('strong',{texto:q.nome}),el('small',{texto:q.descricao})]),
          botao('Visitar',()=>op.acao('abrir-quarto',q.id)),
        ])));
      }
      return el('div',{class:'rooms'},[el('article',{class:'room-card'},[
        el('div',{class:'room-tile'},[icone('house')]),
        el('div',{class:'room-info'},[el('strong',{texto:'Quartos de '+dado.nome}),el('small',{texto:'Veja os quartos no navegador do hotel.'})]),
        botao('Ver quartos',()=>op.acao('quartos')),
      ])]);
    }
    function desenhar(){
      if(!dado)return;
      const corpoAnterior=sombra.querySelector('.profile');const scroll=corpoAnterior?.scrollTop||0;
      const painelAnterior=sombra.querySelector('.panels'),rolagemPainel=painelAnterior?.scrollTop||0;
      const foco=sombra.activeElement?.getAttribute('data-foco');
      const perfil=el('main',{class:'profile','aria-label':'Perfil de '+dado.nome});
      const titulo=el('header',{class:'titlebar'},[el('h1',{texto:'Perfil Habblet'}),botao('×',fechar,'close')]);
      titulo.querySelector('button').setAttribute('aria-label','Fechar perfil');
      const controle=el('div',{class:'size-controls',hidden:!tamanhoAberto});
      const valor=el('output',{texto:String(op.largura?.()||820)+' px'});
      const faixa=el('input',{type:'range',min:'540',max:'1060',step:'20',value:String(op.largura?.()||820),'aria-label':'Largura do perfil',oninput(ev){const n=Number(ev.target.value);op.redimensionar?.(n);valor.textContent=n+' px';}});
      controle.append(el('label',{},['Tamanho do perfil ',valor,faixa]));
      const regular=el('button',{type:'button',class:'icon-button size-toggle',texto:'↔','aria-label':'Ajustar tamanho do perfil','aria-expanded':String(tamanhoAberto),onclick(){tamanhoAberto=!tamanhoAberto;controle.hidden=!tamanhoAberto;regular.setAttribute('aria-expanded',String(tamanhoAberto));if(tamanhoAberto)faixa.focus();}});
      titulo.append(regular,controle);
      titulo.addEventListener('pointerdown',ev=>{
        if(ev.button!==0||ev.target.closest('button,input,label,.size-controls'))return;
        op.arrastar(ev,titulo);
      });
      const bannerEl=el('section',{class:'banner'+(banner?' has-photo':''),'aria-label':'Banner do perfil'});
      if(imagemValida(banner))bannerEl.append(el('img',{class:'banner-photo',src:banner,alt:''}));
      if(op.meu(dado)){
        if(dado.bannerDoHotel){
          if(dado.editarBanner){
            if(!banner)bannerEl.append(botao('Adicione seu banner',()=>op.acao('editar-banner'),'banner-upload'));
            bannerEl.append(el('button',{type:'button',class:'icon-button banner-edit','aria-label':'Editar banner',onclick(){op.acao('editar-banner');}},[icone('pencil')]));
          }
        }else{
          const arquivo=el('input',{type:'file',accept:'image/png,image/jpeg,image/webp',hidden:true,onchange(){const f=arquivo.files?.[0];if(f)op.banner(f);arquivo.value='';}});
          if(!banner)bannerEl.append(botao('Adicione seu banner',()=>arquivo.click(),'banner-upload'));
          const editar=el('button',{type:'button',class:'icon-button banner-edit','aria-label':'Editar banner',onclick(){arquivo.click();}},[icone('pencil')]);
          bannerEl.append(editar,arquivo);
        }
      }
      const grupoFav=dado.grupos.find(g=>g.favorito);
      const presenca=el('div',{class:'presence'});
      if(prefs.status!==false)presenca.append(el('span',{class:dado.online?'online':'',texto:dado.online?'Online':'Offline'}));
      if(grupoFav&&prefs.favorito!==false)presenca.append(el('span',{class:'dot',texto:'·'}),el('span',{},['Grupo favorito: ',el('strong',{texto:grupoFav.nome})]));
      const ferramentas=el('div',{class:'tools'});
      if(op.meu(dado)){
        ferramentas.append(el('button',{type:'button',class:'icon-button','aria-label':'Editar missão',onclick(){op.missao();}},[icone('pencil')]),
          el('button',{type:'button',class:'icon-button','aria-label':'Configurações do perfil',onclick(){op.configurar();}},[icone('cog')]));
      }
      const identidade=el('section',{class:'identity'},[
        el('div',{class:'portrait-wrap'},[el('div',{class:'portrait'},[foto(dado,'Avatar de '+dado.nome,false,'retrato')]),
          ...(op.meu(dado)&&dado.editarAvatar?[el('button',{type:'button',class:'icon-button avatar-edit','aria-label':'Editar imagem do perfil',onclick(){op.acao('editar-avatar');}},[icone('pencil')])]:[])]),
        el('div',{class:'identity-text'},[el('h2',{texto:dado.nome}),presenca,el('p',{class:'mission',texto:dado.missao})]),ferramentas,
      ]);
      const relacoes=el('div',{class:'relationships'},dado.relacoes.map((r,i)=>el('div',{class:'relation'},[
        icone(['heart','smile','skull'][i]),r.total>0?el('button',{type:'button',onclick(){if(r.id)op.perfil(r.id);},texto:r.nome+(r.total>1?' e mais '+(r.total-1):'')}):el('span',{texto:'Sem amigos nessa categoria'}),
      ])));
      const overview=el('section',{class:'overview','aria-label':'Estatísticas e relacionamentos'},[
        estatistica(dado.prestigio,'Pontos de Prestígio','prestige'),estatistica(dado.conquistas,'Pontos de Conquista','achievement'),
        estatistica(dado.criado||null,'Criado em','created'),el('div',{class:'full-avatar'},[foto(dado,'Visual de '+dado.nome,false,'inteiro')]),relacoes,
      ]);
      const resumo=el('div',{class:'summary'},[identidade,overview]);
      if(dado.emblemas?.length)resumo.append(el('div',{class:'profile-badges','aria-label':'Emblemas'},dado.emblemas.map(e=>el('img',{src:imagemValida(e.imagem),alt:e.nome,title:e.nome}))));
      if(!op.meu(dado)&&!dado.meuAmigo){
        const adicionar=botao(dado.pedidoEnviado?'Pedido enviado':'Adicionar amigo',()=>op.acao('adicionar-amigo'),'button');
        adicionar.disabled=dado.pedidoEnviado;resumo.append(adicionar);
      }
      if(dado.mensagem||dado.removerAmigo)resumo.append(el('div',{class:'profile-actions'},[
        ...(dado.mensagem?[botao('Enviar mensagem',()=>op.acao('mensagem-amigo'))]:[]),
        ...(dado.removerAmigo?[botao('Remover amigo',()=>op.acao('remover-amigo'))]:[]),
      ]));
      const abas=el('nav',{class:'main-tabs',role:'tablist','aria-label':'Conteúdo do perfil'});
      const ids=['groups','friends','rooms'],titulos=['Grupos','Amigos'+(dado.amigos==null?'':' ('+dado.amigos+')'),'Quartos'];
      ids.forEach((id,i)=>abas.append(el('button',{type:'button',role:'tab','aria-selected':String(aba===id),'aria-controls':'vl-perfil-'+id,id:'vl-perfil-tab-'+id,'data-foco':'tab-'+id,tabindex:aba===id?'0':'-1',texto:titulos[i],
        onclick(){mudarAba(id);},onkeydown(ev){if(!['ArrowLeft','ArrowRight','Home','End'].includes(ev.key))return;ev.preventDefault();const k=ev.key==='Home'?0:ev.key==='End'?2:(i+(ev.key==='ArrowRight'?1:2))%3;mudarAba(ids[k],true);},
      })));
      const painel=el('section',{class:'panels tab-'+aba,role:'tabpanel',id:'vl-perfil-'+aba,'aria-labelledby':'vl-perfil-tab-'+aba},[
        aba==='groups'?renderGrupos():aba==='friends'?renderAmigos():renderQuartos(),
      ]);
      perfil.append(titulo,bannerEl,resumo,abas,painel);
      const estilo=sombra.firstElementChild;
      sombra.replaceChildren(estilo,perfil);perfil.scrollTop=scroll;
      if(painelAnterior?.id===painel.id)painel.scrollTop=rolagemPainel;
      if(foco)for(const e of sombra.querySelectorAll('[data-foco]'))if(e.getAttribute('data-foco')===foco)e.focus({preventScroll:true});
    }
    sombra.addEventListener('keydown',ev=>{if(ev.key==='Escape'){ev.preventDefault();ev.stopPropagation();fechar();}});
    return {atualizar(p,b,config){if(dado?.id!==p.id){aba='groups';selecionado=null;}dado=p;banner=b||'';prefs=config||{};desenhar();},focar(){sombra.querySelector('.close')?.focus();}};
  }
  VL.perfilTela={montar,imagemValida,figura};
})(globalThis);

