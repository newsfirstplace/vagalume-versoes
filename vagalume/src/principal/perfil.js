// Lê apenas os dados já exibidos no perfil nativo e encaminha ações aos controles do jogo.
(function () {
  'use strict';
  if (window.__vlPerfil) return;
  Object.defineProperty(window, '__vlPerfil', {value:true});
  let ligado=false, sequencia=0, relogio=0, observador=null;
  const janelas=new Map();
  const texto=(v,n=160)=>String(v??'').replace(/<[^>]*>/g,'').slice(0,n);
  const inteiro=v=>Number.isSafeInteger(v)&&v>=0?v:null;
  function imagem(no) {
    if (!no) return '';
    for (const e of [no,...no.querySelectorAll('.avatar-image,.badge-image,img')]) {
      const valor=e.tagName==='IMG'?e.currentSrc:getComputedStyle(e).backgroundImage;
      const m=/^url\(["']?(.*?)["']?\)$/.exec(valor||'');
      const url=m?m[1]:valor;
      if (/^data:image\/(?:png|webp);base64,/.test(url||'')&&url.length<6000000) return url;
      try {const u=new URL(url);if(u.protocol==='https:'&&/(^|\.)habblet\.city$/.test(u.hostname))return u.href;}catch{}
    }
    return '';
  }
  function fiber(no) {
    const k=Object.keys(no).find(k=>k.startsWith('__reactFiber'));
    const f=k?no[k]:null;
    let topo=f;while(topo?.return)topo=topo.return;
    return topo?.stateNode?.current&&topo.stateNode.current!==topo?(f?.alternate||f):f;
  }
  function propriedades(no) {
    const k=Object.keys(no).find(k=>k.startsWith('__reactProps'));
    return k?no[k]:fiber(no)?.memoizedProps;
  }
  function controle(no, trecho) {
    return no && [no,...no.querySelectorAll('*')].find(e=>{
      const fn=propriedades(e)?.onClick;
      return typeof fn==='function'&&String(fn).includes(trecho);
    });
  }
  const LINKS_GRUPO={membros:'"members"',pendentes:'"members_pending"',gerenciar:'"manage"',mobis:'"furniture"',grupos:'"popular_groups"',excluir:'group.deleteconfirm.desc'};
  function dom(f) {
    const fila=[f];let n=0;
    while(fila.length&&n++<100){const a=fila.shift();if(a.stateNode instanceof Element)return a.stateNode;for(let c=a.child;c;c=c.sibling)fila.push(c);}
    return null;
  }
  function ler(raiz) {
    const inicio=fiber(raiz);if(!inicio)return null;
    const pilha=[inicio];let n=0, perfil=null, relacoes=null, detalhes=null, fechar=null, grupoDom=null;
    while(pilha.length&&n++<3000) {
      const f=pilha.shift(),p=f.memoizedProps;
      if(p) {
        if(p.userProfile?.id>0&&typeof p.userProfile.username==='string')perfil=p.userProfile;
        if(p.relationships)relacoes=p.relationships;
        if(p.groupInformation){detalhes=p.groupInformation;grupoDom=dom(f);}
        if(typeof p.onCloseClick==='function'&&!fechar)fechar=p.onCloseClick;
      }
      for(let c=f.child;c;c=c.sibling)pilha.push(c);
    }
    if(!perfil)return null;
    const cartoes=[...raiz.querySelectorAll('.user-groups-container .layout-grid-item')];
    const grupos=(perfil.groups||[]).slice(0,300).map((g,i)=>({
      id:inteiro(g.groupId),nome:texto(g.groupName,80),favorito:g.favourite===true,
      imagem:imagem(cartoes[i]),donoId:inteiro(g.ownerId),
    })).filter(g=>g.id>0);
    const rel=[];
    for(const tipo of [1,2,3]) {
      const mapa=relacoes?.relationshipStatusMap;
      const r=mapa?.hasKey?.(tipo)?mapa.getValue(tipo):null;
      rel.push({tipo,total:inteiro(r?.friendCount)||0,id:inteiro(r?.randomFriendId),nome:texto(r?.randomFriendName,64),visual:texto(r?.randomFriendFigure,300)});
    }
    const grupo=detalhes?{
      id:inteiro(detalhes.id),nome:texto(detalhes.title,80),descricao:texto(detalhes.description,4000),
      criado:texto(detalhes.createdAt,80),membros:inteiro(detalhes.membersCount),dono:texto(detalhes.ownerName,64),
      quarto:inteiro(detalhes.roomId),quartoNome:texto(detalhes.roomName,100),
      imagem:imagem(grupoDom?.querySelector('.group-badge')),
      acaoTexto:texto(grupoDom?.querySelector('button')?.textContent,80),
      acaoDesabilitada:grupoDom?.querySelector('button')?.disabled!==false,
      acoes:Object.entries(LINKS_GRUPO).map(([id,trecho])=>({id,rotulo:texto(controle(grupoDom,trecho)?.textContent,100)})).filter(a=>a.rotulo),
    }:null;
    const dado={
      id:inteiro(perfil.id),nome:texto(perfil.username,64),visual:texto(perfil.figure,300),missao:texto(perfil.motto),
      criado:texto(perfil.registration,80),conquistas:inteiro(perfil.achievementPoints),amigos:inteiro(perfil.friendsCount),
      online:perfil.isOnline===true,meuAmigo:perfil.isMyFriend===true,
      pedidoEnviado:perfil.requestSent===true||(!perfil.isMyFriend&&!controle(raiz.querySelector('.user-container'),'username')),
      prestigio:inteiro(perfil.respectsReceived??perfil.respectPoints),avatar:imagem(raiz.querySelector('.avatar-container')),
      grupos,grupo,relacoes:rel,
      emblemas:[...raiz.querySelectorAll('.user-container .badge-image')].slice(0,5).map(e=>({imagem:imagem(e),nome:texto(e.title||'Emblema',100)})).filter(e=>e.imagem),
    };
    return {dado,perfil,fechar,cartoes,grupoDom};
  }
  function emitir(d) {document.dispatchEvent(new CustomEvent('vl:perfil:pagina',{detail:JSON.stringify(d)}));}
  function lerSeguro(raiz){try{return ler(raiz);}catch{return null;}}
  function varrer(forcar=false) {
    if(!ligado)return;
    for(const [chave,j]of janelas)if(!j.raiz.isConnected){janelas.delete(chave);emitir({tipo:'fechar',chave});}
    for(const raiz of document.querySelectorAll('.user-profile')) {
      let chave=raiz.dataset.vlPerfilChave;
      if(!chave||!janelas.has(chave)){chave='perfil-'+(++sequencia);raiz.dataset.vlPerfilChave=chave;janelas.set(chave,{raiz,ultimo:''});}
      const j=janelas.get(chave),lido=lerSeguro(raiz);
      if(!lido){if(j.ultimo){j.ultimo='';emitir({tipo:'fechar',chave});}continue;}
      Object.assign(j,lido);
      const json=JSON.stringify(lido.dado);
      if(forcar||json!==j.ultimo){j.ultimo=json;emitir({tipo:'dados',chave,dado:lido.dado});}
    }
  }
  function agendar(registros){
    if(Array.isArray(registros)&&!registros.some(r=>{
      const alvo=r.target?.nodeType===1?r.target:r.target?.parentElement;
      if(alvo?.closest('.user-profile'))return true;
      return [...(r.addedNodes||[]),...(r.removedNodes||[])].some(no=>no instanceof Element&&(no.matches('.user-profile')||no.querySelector('.user-profile')));
    }))return;
    if(!relogio&&ligado)relogio=setTimeout(()=>{relogio=0;varrer();},100);
  }
  function clicar(no){if(!no||no.disabled)return false;no.click();return true;}
  function executar(j,m) {
    if(!j?.raiz.isConnected)return false;
    const atual=lerSeguro(j.raiz);
    if(!atual||atual.dado.id!==m.id)return false;
    Object.assign(j,atual);
    if(m.acao==='fechar'&&j.fechar){j.fechar();return true;}
    if(m.acao==='quartos')return clicar(j.raiz.querySelector('.rooms-button-container [class*="cursor"],.rooms-button-container > *'));
    if(m.acao==='adicionar-amigo'){
      return clicar(controle(j.raiz.querySelector('.user-container'),'username'));
    }
    const i=j.dado.grupos.findIndex(g=>g.id===m.grupo);
    if(i<0)return false;
    if(m.acao==='selecionar-grupo')return clicar(j.cartoes[i]);
    if(m.acao==='favorito')return clicar(j.cartoes[i]?.querySelector('.icon-group-favorite,.icon-group-not-favorite'));
    if(j.dado.grupo?.id!==m.grupo)return false;
    if(m.acao==='participar')return clicar(j.grupoDom?.querySelector('button'));
    if(m.acao.startsWith('grupo-')&&LINKS_GRUPO[m.acao.slice(6)])return clicar(controle(j.grupoDom,LINKS_GRUPO[m.acao.slice(6)]));
    if(m.acao==='quarto-grupo'){
      const no=[j.grupoDom,...(j.grupoDom?.querySelectorAll('*')||[])].find(e=>e&&typeof propriedades(e)?.onClick==='function'&&/["']homeroom["']/.test(String(propriedades(e).onClick)));
      return clicar(no);
    }
    return false;
  }
  document.addEventListener('vl:perfil:extensao',ev=>{
    let m;try{m=JSON.parse(String(ev.detail||''));}catch{return;}
    if(!m)return;
    if(m.tipo==='ligar'){
      ligado=m.ligado===true;
      if(observador)observador.disconnect();
      clearTimeout(relogio);relogio=0;
      if(ligado){observador=new MutationObserver(agendar);observador.observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['class','style','src']});varrer();}
      else{janelas.clear();}
    }else if(ligado&&m.tipo==='acao'){
      let ok=false;
      try{ok=executar(janelas.get(m.chave),m);}catch{}
      emitir({tipo:'resultado',pedido:String(m.pedido||''),ok});
      agendar();
    }else if(ligado&&m.tipo==='atualizar'){
      varrer(true);
    }
  });
})();

