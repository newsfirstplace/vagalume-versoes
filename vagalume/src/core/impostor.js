// Vagalume — Impostor (jogo de grupo da mesa, pedido do usuário em 2026-12-10).
// Todos recebem a mesma palavra secreta, menos um: o impostor, que só sabe o tema. Na vez, cada um dá uma dica de
// uma palavra; depois todos conversam e votam em quem acham que é o impostor. Pego, ele ainda pode chutar a palavra
// para escapar. Várias rodadas, um impostor sorteado em cada uma (quem ainda não foi tem a preferência).
// Regras puras (testadas em Node); a mesa (conteudo/mesa.js) guarda o estado em quem abriu a mesa.
(function (raiz) {
  'use strict';
  const TEMAS = {
    'Comida': ['pizza', 'hambúrguer', 'pastel', 'brigadeiro', 'lasanha', 'feijoada', 'coxinha', 'sorvete', 'pipoca', 'pão de queijo', 'sushi', 'panqueca', 'macarrão', 'churrasco', 'tapioca'],
    'Animal': ['cachorro', 'gato', 'elefante', 'girafa', 'tubarão', 'pinguim', 'macaco', 'coruja', 'tartaruga', 'cavalo', 'leão', 'jacaré', 'golfinho', 'papagaio', 'abelha'],
    'Lugar': ['praia', 'escola', 'hospital', 'shopping', 'aeroporto', 'cinema', 'biblioteca', 'academia', 'padaria', 'fazenda', 'parque', 'museu', 'estádio', 'supermercado', 'zoológico'],
    'Profissão': ['médico', 'bombeiro', 'professor', 'cozinheiro', 'piloto', 'policial', 'dentista', 'astronauta', 'palhaço', 'pedreiro', 'cabeleireiro', 'jornalista', 'mecânico', 'veterinário', 'garçom'],
    'Objeto da casa': ['geladeira', 'sofá', 'travesseiro', 'espelho', 'vassoura', 'televisão', 'cortina', 'chuveiro', 'ventilador', 'micro-ondas', 'tapete', 'relógio', 'abajur', 'escova de dente', 'controle remoto'],
    'Esporte': ['futebol', 'vôlei', 'basquete', 'natação', 'skate', 'tênis', 'boxe', 'surfe', 'judô', 'ciclismo', 'xadrez', 'handebol', 'atletismo', 'ginástica', 'golfe'],
    'Fruta': ['banana', 'morango', 'abacaxi', 'melancia', 'uva', 'laranja', 'manga', 'maçã', 'limão', 'coco', 'pera', 'kiwi', 'cereja', 'maracujá', 'goiaba'],
    'Transporte': ['avião', 'ônibus', 'bicicleta', 'navio', 'trem', 'moto', 'helicóptero', 'metrô', 'patinete', 'caminhão', 'táxi', 'foguete', 'submarino', 'carroça', 'balão'],
    'Instrumento': ['violão', 'bateria', 'piano', 'flauta', 'guitarra', 'violino', 'pandeiro', 'saxofone', 'trompete', 'sanfona', 'cavaquinho', 'harpa', 'tambor', 'gaita', 'teclado'],
    'Festa': ['aniversário', 'carnaval', 'festa junina', 'natal', 'ano novo', 'casamento', 'halloween', 'formatura', 'páscoa', 'chá de bebê', 'baile', 'show', 'piquenique', 'karaokê', 'festa do pijama'],
    'No hotel': ['moeda', 'diamante', 'mobi', 'emblema', 'quarto', 'guarda-roupa', 'navegador', 'console', 'grupo', 'mascote', 'wired', 'loja', 'raro', 'visual', 'troca'],
    'Natureza': ['vulcão', 'cachoeira', 'floresta', 'deserto', 'arco-íris', 'montanha', 'oceano', 'raio', 'neve', 'ilha', 'caverna', 'rio', 'lua', 'estrela', 'furacão'],
    'Roupa': ['chinelo', 'camiseta', 'calça jeans', 'vestido', 'casaco', 'óculos', 'chapéu', 'meia', 'cachecol', 'pijama', 'biquíni', 'gravata', 'luva', 'mochila', 'saia'],
    'Escola': ['lápis', 'borracha', 'caderno', 'estojo', 'quadro', 'régua', 'recreio', 'prova', 'merenda', 'uniforme', 'tesoura', 'cola', 'apontador', 'diretor', 'calculadora'],
  };
  // Associações de cada palavra (dicas dos bots da cidade e o que o impostor-bot usa para adivinhar).
  const ASSOC = {
    'pizza': 'queijo,forno,fatia,calabresa', 'hambúrguer': 'pão,lanche,carne,batata', 'pastel': 'feira,frito,massa,recheio', 'brigadeiro': 'chocolate,granulado,festa,doce',
    'lasanha': 'massa,molho,camadas,forno', 'feijoada': 'feijão,couve,sábado,arroz', 'coxinha': 'frango,salgado,catupiry,lanche', 'sorvete': 'gelado,casquinha,verão,picolé',
    'pipoca': 'milho,cinema,manteiga,estourar', 'pão de queijo': 'mineiro,café,polvilho,lanche', 'sushi': 'peixe,arroz,japonês,hashi', 'panqueca': 'frigideira,massa,recheio,mel',
    'macarrão': 'massa,molho,espaguete,garfo', 'churrasco': 'carne,espeto,domingo,carvão', 'tapioca': 'goma,nordeste,recheio,frigideira',
    'cachorro': 'latido,osso,coleira,rabo', 'gato': 'miau,bigode,novelo,felino', 'elefante': 'tromba,grande,cinza,marfim', 'girafa': 'pescoço,manchas,alta,savana',
    'tubarão': 'mar,dentes,barbatana,perigo', 'pinguim': 'gelo,frio,smoking,polo', 'macaco': 'banana,galho,pulo,floresta', 'coruja': 'noite,sábia,piar,olhos',
    'tartaruga': 'casco,lenta,ovo,praia', 'cavalo': 'sela,galope,crina,ferradura', 'leão': 'juba,rei,rugido,selva', 'jacaré': 'rio,pântano,dentes,couro',
    'golfinho': 'mar,esperto,salto,assobio', 'papagaio': 'falar,penas,verde,poleiro', 'abelha': 'mel,ferrão,colmeia,flor',
    'praia': 'areia,mar,sol,onda', 'escola': 'aula,professor,recreio,lição', 'hospital': 'médico,doente,enfermeira,ambulância', 'shopping': 'lojas,compras,vitrine,cinema',
    'aeroporto': 'avião,voo,mala,embarque', 'cinema': 'filme,pipoca,tela,ingresso', 'biblioteca': 'livros,silêncio,leitura,estante', 'academia': 'exercício,peso,suor,esteira',
    'padaria': 'pão,café,balcão,sonho', 'fazenda': 'vaca,trator,plantação,roça', 'parque': 'árvores,banco,passeio,balanço', 'museu': 'arte,quadro,história,exposição',
    'estádio': 'futebol,torcida,arquibancada,gol', 'supermercado': 'carrinho,compras,caixa,prateleira', 'zoológico': 'animais,jaula,visita,bichos',
    'médico': 'hospital,jaleco,receita,estetoscópio', 'bombeiro': 'fogo,mangueira,sirene,resgate', 'professor': 'aula,giz,escola,prova', 'cozinheiro': 'panela,cozinha,receita,avental',
    'piloto': 'avião,voo,cabine,céu', 'policial': 'viatura,lei,distintivo,ladrão', 'dentista': 'dente,broca,cárie,consultório', 'astronauta': 'espaço,foguete,capacete,gravidade',
    'palhaço': 'circo,nariz,riso,peruca', 'pedreiro': 'tijolo,obra,cimento,parede', 'cabeleireiro': 'corte,tesoura,salão,cabelo', 'jornalista': 'notícia,repórter,jornal,entrevista',
    'mecânico': 'carro,oficina,chave,motor', 'veterinário': 'animais,bicho,vacina,clínica', 'garçom': 'bandeja,restaurante,pedido,gorjeta',
    'geladeira': 'gelo,frio,comida,cozinha', 'sofá': 'sala,sentar,almofada,descanso', 'travesseiro': 'cama,dormir,fronha,macio', 'espelho': 'reflexo,vaidade,banheiro,imagem',
    'vassoura': 'varrer,limpeza,pó,cabo', 'televisão': 'canal,controle,novela,tela', 'cortina': 'janela,tecido,varão,luz', 'chuveiro': 'banho,água,quente,banheiro',
    'ventilador': 'vento,calor,hélice,ar', 'micro-ondas': 'esquentar,apito,prato,cozinha', 'tapete': 'chão,sala,macio,pés', 'relógio': 'horas,ponteiro,tempo,parede',
    'abajur': 'luz,mesa,cabeceira,cúpula', 'escova de dente': 'pasta,dentes,boca,manhã', 'controle remoto': 'canal,pilha,botão,sofá',
    'futebol': 'bola,gol,chuteira,time', 'vôlei': 'rede,saque,quadra,bloqueio', 'basquete': 'cesta,quadra,arremesso,alto', 'natação': 'piscina,nado,touca,água',
    'skate': 'rampa,manobra,rodinhas,shape', 'tênis': 'raquete,quadra,saque,bolinha', 'boxe': 'luva,ringue,soco,nocaute', 'surfe': 'onda,prancha,mar,praia',
    'judô': 'faixa,quimono,golpe,tatame', 'ciclismo': 'bicicleta,pedal,capacete,estrada', 'xadrez': 'rei,rainha,tabuleiro,peão', 'handebol': 'quadra,goleiro,arremesso,time',
    'atletismo': 'corrida,pista,salto,medalha', 'ginástica': 'salto,colchão,trave,flexível', 'golfe': 'buraco,taco,grama,tacada',
    'banana': 'amarela,cacho,macaco,casca', 'morango': 'vermelho,chantilly,doce,sementes', 'abacaxi': 'coroa,espinhos,amarelo,suco', 'melancia': 'verde,sementes,verão,vermelha',
    'uva': 'cacho,vinho,roxa,passas', 'laranja': 'suco,cítrica,gomos,vitamina', 'manga': 'amarela,caroço,fiapo,mangueira', 'maçã': 'vermelha,torta,mordida,verde',
    'limão': 'azedo,suco,verde,limonada', 'coco': 'água,praia,palmeira,ralado', 'pera': 'verde,suculenta,doce,fruteira', 'kiwi': 'peludo,verde,sementes,ácido',
    'cereja': 'bolo,vermelha,caroço,cobertura', 'maracujá': 'suco,azedo,calmante,sementes', 'goiaba': 'goiabada,rosa,doce,bichinho',
    'avião': 'asa,voo,piloto,céu', 'ônibus': 'ponto,passagem,motorista,linha', 'bicicleta': 'pedal,rodas,guidão,capacete', 'navio': 'mar,cruzeiro,porto,âncora',
    'trem': 'trilho,estação,vagão,apito', 'moto': 'capacete,motoqueiro,ronco,garupa', 'helicóptero': 'hélice,voo,resgate,pouso', 'metrô': 'subterrâneo,estação,linha,catraca',
    'patinete': 'elétrico,rodinhas,calçada,guidão', 'caminhão': 'carga,estrada,baú,caminhoneiro', 'táxi': 'amarelo,corrida,motorista,taxímetro', 'foguete': 'espaço,lançamento,lua,combustível',
    'submarino': 'fundo do mar,periscópio,amarelo,submerso', 'carroça': 'cavalo,madeira,rodas,antiga', 'balão': 'ar quente,cesto,voar,céu',
    'violão': 'cordas,acorde,música,madeira', 'bateria': 'baquetas,pratos,ritmo,bumbo', 'piano': 'teclas,pedal,cauda,partitura', 'flauta': 'sopro,doce,furos,melodia',
    'guitarra': 'elétrica,rock,amplificador,solo', 'violino': 'arco,orquestra,cordas,queixo', 'pandeiro': 'samba,platinelas,batuque,roda', 'saxofone': 'jazz,sopro,dourado,metal',
    'trompete': 'metal,fanfarra,pistões,sopro', 'sanfona': 'forró,fole,nordeste,festa', 'cavaquinho': 'samba,pagode,pequeno,cordas', 'harpa': 'anjo,cordas,grande,dedilhar',
    'tambor': 'batuque,pele,bater,ritmo', 'gaita': 'boca,sopro,blues,pequena', 'teclado': 'teclas,eletrônico,notas,música',
    'aniversário': 'bolo,parabéns,velas,presente', 'carnaval': 'fantasia,samba,bloco,confete', 'festa junina': 'quadrilha,fogueira,caipira,pinhão', 'natal': 'papai noel,árvore,presentes,ceia',
    'ano novo': 'fogos,meia-noite,champanhe,virada', 'casamento': 'noiva,aliança,igreja,buquê', 'halloween': 'abóbora,fantasia,doces,bruxa', 'formatura': 'diploma,beca,canudo,discurso',
    'páscoa': 'ovo,chocolate,coelho,domingo', 'chá de bebê': 'fraldas,presentes,grávida,berço', 'baile': 'dança,vestido,salão,par', 'show': 'palco,banda,ingresso,plateia',
    'piquenique': 'cesta,toalha,parque,sanduíche', 'karaokê': 'microfone,cantar,música,letra', 'festa do pijama': 'travesseiro,amigos,noite,colchão',
    'moeda': 'dinheiro,comprar,ouro,saldo', 'diamante': 'brilho,joia,caro,azul', 'mobi': 'móvel,decorar,cadeira,mesa', 'emblema': 'conquista,perfil,selo,colecionar',
    'quarto': 'porta,decorar,dono,visitar', 'guarda-roupa': 'roupas,trocar,vestir,cabide', 'navegador': 'quartos,buscar,lista,navegar', 'console': 'amigos,mensagem,conversa,chat',
    'grupo': 'membros,sede,favorito,participar', 'mascote': 'bichinho,cuidar,pet,alimentar', 'wired': 'programar,ativador,efeito,condição', 'loja': 'comprar,catálogo,ofertas,moedas',
    'raro': 'caro,limitado,colecionar,trono', 'visual': 'roupa,cabelo,estilo,look', 'troca': 'negociar,oferta,aceitar,inventário',
    'vulcão': 'lava,erupção,fogo,cratera', 'cachoeira': 'queda d’água,pedras,banho,rio', 'floresta': 'árvores,mata,bichos,verde', 'deserto': 'areia,camelo,calor,seco',
    'arco-íris': 'cores,chuva,céu,sete', 'montanha': 'alta,pico,neve,escalar', 'oceano': 'mar,azul,ondas,profundo', 'raio': 'trovão,tempestade,luz,céu',
    'neve': 'frio,branca,boneco,inverno', 'ilha': 'mar,praia,náufrago,coqueiro', 'caverna': 'escura,morcego,pedra,eco', 'rio': 'água,correnteza,peixe,margem',
    'lua': 'noite,cheia,céu,crescente', 'estrela': 'brilho,céu,noite,cadente', 'furacão': 'vento,destruição,tempestade,redemoinho',
    'chinelo': 'dedo,praia,borracha,pé', 'camiseta': 'manga,algodão,estampa,gola', 'calça jeans': 'azul,bolso,perna,tecido', 'vestido': 'festa,saia,longo,tecido',
    'casaco': 'frio,inverno,quente,zíper', 'óculos': 'lente,olhos,grau,sol', 'chapéu': 'cabeça,aba,sol,cowboy', 'meia': 'pé,par,algodão,sapato',
    'cachecol': 'pescoço,frio,lã,inverno', 'pijama': 'dormir,noite,cama,confortável', 'biquíni': 'praia,piscina,verão,sol', 'gravata': 'terno,nó,pescoço,trabalho',
    'luva': 'mão,dedos,frio,inverno', 'mochila': 'costas,escola,zíper,carregar', 'saia': 'curta,rodada,cintura,pregas',
    'lápis': 'escrever,grafite,apontar,madeira', 'borracha': 'apagar,erro,macia,branca', 'caderno': 'folhas,anotação,espiral,matéria', 'estojo': 'canetas,zíper,guardar,material',
    'quadro': 'giz,lousa,professor,escrever', 'régua': 'medir,centímetro,reta,linha', 'recreio': 'lanche,intervalo,brincar,pátio', 'prova': 'nota,estudar,questões,teste',
    'merenda': 'lanche,refeitório,comida,cantina', 'uniforme': 'camiseta,escola,igual,logo', 'tesoura': 'cortar,papel,lâmina,ponta', 'cola': 'colar,branca,bastão,grudar',
    'apontador': 'lápis,ponta,lâmina,afiar', 'diretor': 'sala,chefe,escola,bronca', 'calculadora': 'números,conta,somar,matemática',
  };
  // O que dá para dizer só sabendo o tema (impostor-bot que não adivinhou a palavra).
  const GERAL = {
    'Comida': 'gostoso,fome,prato,almoço,sabor,comer', 'Animal': 'bicho,natureza,fofo,selvagem,patas,filhote', 'Lugar': 'cidade,visitar,lugar,prédio,passeio,pessoas',
    'Profissão': 'trabalho,emprego,salário,uniforme,carreira,serviço', 'Objeto da casa': 'casa,cômodo,útil,móvel,limpeza,usar', 'Esporte': 'jogo,atleta,time,treino,competição,suor',
    'Fruta': 'doce,suco,feira,vitamina,fresca,árvore', 'Transporte': 'viagem,rodas,passageiro,motor,estrada,rápido', 'Instrumento': 'música,som,banda,tocar,nota,melodia',
    'Festa': 'comemorar,música,dança,amigos,convite,alegria', 'No hotel': 'hotel,pixel,avatar,online,jogo,amigos', 'Natureza': 'planeta,natural,paisagem,céu,terra,clima',
    'Roupa': 'vestir,moda,tecido,estilo,tamanho,costura', 'Escola': 'aula,estudar,aluno,sala,material,classe',
  };
  const VAGOS = ['legal', 'comum', 'grande', 'colorido', 'útil', 'famoso', 'bonito', 'diferente'];
  const lista = (x) => String(x || '').split(',').filter(Boolean);
  const REVELAR = 7000, DICA = 30000, VOTACAO = 75000, CHUTE = 25000, RESULTADO = 9000, FOLGA_VOTOS = 4000;
  const MAX_DICA = 24, MAX_EV = 16;

  const semAcento = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '');
  // Forma de comparar palavras: minúsculas, sem acento, só letras e números, um espaço entre as partes.
  const normal = (s) => semAcento(s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const radical = (p) => (p.length > 3 && /s$/.test(p) ? p.slice(0, -1) : p).replace(/(oe|ae|ai)$/, 'ao');
  // A palavra secreta aparece no texto (sozinha, no plural ou dentro de outra: "gatinho" não, "gatos" sim)?
  function contem(texto, palavra) {
    const alvo = normal(palavra);
    if (!alvo) return false;
    const t = ' ' + normal(texto) + ' ';
    if (t.includes(' ' + alvo + ' ')) return true;
    const partes = alvo.split(' ');
    if (partes.length > 1) return t.replace(/\s+/g, '').includes(alvo.replace(/\s+/g, ''));
    return normal(texto).split(' ').some((w) => w.length > 2 && radical(w) === radical(alvo));
  }
  function embaralhar(a, r) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor((r || Math.random)() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const sortear = (lista, r) => lista[Math.floor((r || Math.random)() * lista.length)];
  function evento(e, x) { x.n = ++e.n; e.ev.push(x); if (e.ev.length > MAX_EV) e.ev.shift(); }
  const limpar = (s, max) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);

  // jogadores: [{ nome }]; opcoes: { rodadas: 3 | 5 | 7, dicas: 1 | 2 (por pessoa), tema: 'sim' | 'nao' (o impostor sabe o tema) }.
  function nova(jogadores, opcoes, aleatorio, agora) {
    const t = agora == null ? Date.now() : agora, op = opcoes || {};
    const ordem = embaralhar(jogadores.map((p) => p.nome), aleatorio);
    const e = {
      bots: Object.fromEntries(jogadores.filter((p) => p.bot).map((p) => [p.nome, p.bot])), agenda: {},
      ordem, placar: Object.fromEntries(ordem.map((n) => [n, 0])), rodada: 0,
      rodadas: Math.max(1, Math.min(10, Number(op.rodadas) || 5)), dicasPorPessoa: Number(op.dicas) === 2 ? 2 : 1, temaParaImpostor: op.tema !== 'nao',
      fase: 'revelar', ate: 0, tema: '', palavra: '', impostor: null, jaForam: [], usadas: [],
      turnos: [], vez: 0, dicas: [], votos: {}, todosVotaramEm: null, resultado: null, n: 0, ev: [], fim: null,
    };
    novaRodada(e, aleatorio, t);
    return e;
  }
  function novaRodada(e, aleatorio, t) {
    e.rodada++;
    const temas = Object.keys(TEMAS);
    let tema = sortear(temas, aleatorio), palavra = null;
    for (let k = 0; k < 40 && !palavra; k++) {
      tema = sortear(temas, aleatorio);
      const livres = TEMAS[tema].filter((p) => !e.usadas.includes(p));
      if (livres.length) palavra = sortear(livres, aleatorio);
    }
    palavra = palavra || sortear(TEMAS[tema], aleatorio);
    e.usadas.push(palavra);
    // Impostor: quem ainda não foi tem a preferência; ninguém é duas vezes seguidas se der para evitar.
    let candidatos = e.ordem.filter((n) => !e.jaForam.includes(n));
    if (!candidatos.length) { e.jaForam = []; candidatos = e.ordem.filter((n) => n !== e.impostor); }
    if (!candidatos.length) candidatos = e.ordem.slice();
    e.impostor = sortear(candidatos, aleatorio);
    e.jaForam.push(e.impostor);
    e.tema = tema; e.palavra = palavra;
    // Ordem das dicas: começa em alguém sorteado e segue a roda (o impostor pode ser o primeiro).
    const ini = Math.floor((aleatorio || Math.random)() * e.ordem.length);
    const volta = e.ordem.slice(ini).concat(e.ordem.slice(0, ini));
    e.turnos = [];
    for (let v = 0; v < e.dicasPorPessoa; v++) e.turnos.push(...volta);
    e.vez = 0; e.dicas = []; e.votos = {}; e.todosVotaramEm = null; e.resultado = null; e.chute = null; e.escolhido = null;
    e.fase = 'revelar'; e.ate = t + REVELAR;
    evento(e, { t: 'rodada', rodada: e.rodada });
  }
  const quemDaVez = (e) => (e.fase === 'dicas' ? e.turnos[e.vez] || null : null);
  function proximaDica(e, t) {
    e.vez++;
    while (e.vez < e.turnos.length && !e.ordem.includes(e.turnos[e.vez])) e.vez++;
    if (e.vez >= e.turnos.length) { e.fase = 'votacao'; e.ate = t + VOTACAO; evento(e, { t: 'votacao' }); }
    else e.ate = t + DICA;
  }

  // Ações: { tipo: 'dica', texto } (na vez) | { tipo: 'voto', alvo } (nome ou 'pular') | { tipo: 'chute', palavra } (o impostor pego).
  function aplicar(e, nome, a, agora) {
    const t = agora == null ? Date.now() : agora;
    if (e.fim || !a || !e.ordem.includes(nome)) return false;
    if (a.tipo === 'dica') {
      if (e.fase !== 'dicas' || quemDaVez(e) !== nome) return false;
      const texto = limpar(a.texto, MAX_DICA);
      if (!texto || !/[\p{L}\p{N}]/u.test(texto) || (nome !== e.impostor && contem(texto, e.palavra))) return false;
      e.dicas.push({ nome, texto });
      evento(e, { t: 'dica', nome, texto });
      proximaDica(e, t);
      return true;
    }
    if (a.tipo === 'voto') {
      if (e.fase !== 'votacao') return false;
      const alvo = a.alvo === 'pular' ? 'pular' : String(a.alvo || '');
      if (alvo !== 'pular' && (!e.ordem.includes(alvo) || alvo === nome)) return false;
      if (e.votos[nome] === alvo) return false;
      const primeiro = !(nome in e.votos);
      e.votos[nome] = alvo;
      if (primeiro) evento(e, { t: 'voto', nome });
      // Todos votaram: ainda dá alguns segundos para mudar o voto.
      if (e.ordem.every((n) => n in e.votos) && !e.todosVotaramEm) { e.todosVotaramEm = t; e.ate = Math.min(e.ate, t + FOLGA_VOTOS); }
      return true;
    }
    if (a.tipo === 'chute') {
      if (e.fase !== 'chute' || nome !== e.impostor) return false;
      const chute = limpar(a.palavra, 40);
      if (!chute) return false;
      e.chute = chute;
      fecharRodada(e, normal(chute) === normal(e.palavra) || radical(normal(chute)) === radical(normal(e.palavra)) ? 'chutou' : 'pego', t);
      return true;
    }
    return false;
  }
  // Votos: o mais votado sai, se for o único com mais votos (e "pular" não vencer).
  function contarVotos(e) {
    const conta = {};
    for (const alvo of Object.values(e.votos)) conta[alvo] = (conta[alvo] || 0) + 1;
    const max = Math.max(0, ...Object.values(conta));
    const lideres = Object.keys(conta).filter((k) => conta[k] === max);
    const escolhido = max > 0 && lideres.length === 1 && lideres[0] !== 'pular' ? lideres[0] : null;
    return { conta, escolhido };
  }
  function apurar(e, t) {
    const { escolhido } = contarVotos(e);
    e.escolhido = escolhido;
    if (escolhido && escolhido === e.impostor) { e.fase = 'chute'; e.ate = t + CHUTE; evento(e, { t: 'pego', nome: escolhido }); return; }
    fecharRodada(e, escolhido ? 'errou' : 'empate', t);
  }
  // Pontos: o impostor que escapa leva 3; pego, mas acertando a palavra, 2; pego e errando, cada um dos outros leva 1
  // e quem votou nele leva mais 1.
  function fecharRodada(e, tipo, t) {
    const pontos = Object.fromEntries(e.ordem.map((n) => [n, 0]));
    if (tipo === 'errou' || tipo === 'empate' || tipo === 'saiu') { if (pontos[e.impostor] != null) pontos[e.impostor] = tipo === 'saiu' ? 0 : 3; }
    else if (tipo === 'chutou') pontos[e.impostor] = 2;
    else for (const n of e.ordem) if (n !== e.impostor) pontos[n] = 1 + (e.votos[n] === e.impostor ? 1 : 0);
    for (const n of Object.keys(pontos)) e.placar[n] = (e.placar[n] || 0) + pontos[n];
    e.resultado = { tipo, impostor: e.impostor, palavra: e.palavra, tema: e.tema, escolhido: e.escolhido || null, chute: e.chute || null, votos: Object.assign({}, e.votos), pontos };
    e.fase = 'resultado'; e.ate = t + RESULTADO;
    evento(e, { t: 'resultado', tipo });
  }
  function terminar(e) {
    const ordem = e.ordem.slice().concat(Object.keys(e.placar).filter((n) => !e.ordem.includes(n)))
      .sort((a, b) => (e.placar[b] || 0) - (e.placar[a] || 0));
    e.fim = { ordem, placar: Object.assign({}, e.placar) };
    evento(e, { t: 'fim' });
  }
  // ---------- bots ----------
  const assocDe = (w) => lista(ASSOC[w]);
  const combina = (c, w) => assocDe(w).some((a) => normal(a) === normal(c) || radical(normal(a)) === radical(normal(c)));
  const sorte = (l, r) => (l.length ? l[Math.floor(r() * l.length)] : null);
  // Palavras mais prováveis pelas dicas dos outros (o impostor-bot usa para dar dica e para chutar).
  function palpites(e, nome) {
    const cands = e.temaParaImpostor ? TEMAS[e.tema] : Object.values(TEMAS).flat();
    const dicas = e.dicas.filter((d) => d.texto && d.nome !== nome).map((d) => d.texto);
    return cands.map((w) => ({ w, n: dicas.filter((c) => combina(c, w)).length })).sort((a, b) => b.n - a.n);
  }
  // Dica: quem sabe a palavra diz uma associação dela (no fácil, às vezes só algo do tema); o impostor tenta
  // descobrir a palavra pelas dicas dos outros e, sem pista, diz algo do tema (ou algo vago).
  function dicaDoBot(e, nome, r) {
    const nivel = e.bots[nome], ja = new Set(e.dicas.filter((d) => d.texto).map((d) => normal(d.texto)));
    const livre = (l) => l.filter((x) => !ja.has(normal(x)));
    if (nome !== e.impostor) {
      const boas = livre(assocDe(e.palavra)).filter((x) => !contem(x, e.palavra));
      if (boas.length && !(nivel === 'facil' && r() < 0.3)) return sorte(boas, r);
      return sorte(livre(lista(GERAL[e.tema])), r) || sorte(boas, r) || sorte(VAGOS, r);
    }
    const p = palpites(e, nome);
    if ((nivel === 'dificil' || (nivel !== 'facil' && r() < 0.6)) && p[0] && p[0].n > 0) { const boas = livre(assocDe(p[0].w)); if (boas.length) return sorte(boas, r); }
    if (e.temaParaImpostor) { const g = livre(lista(GERAL[e.tema])); if (g.length) return sorte(g, r); }
    return sorte(livre(VAGOS), r) || sorte(VAGOS, r);
  }
  // Quanto uma dica combina com a palavra: associação dela 1; só do tema 0,35; de outra palavra do tema 0,25; vaga 0,15;
  // calada 0; uma palavra que o bot não conhece conta como boa (0,72), para não desconfiar à toa das dicas das pessoas.
  function encaixe(e, c) {
    if (!c) return 0;
    if (combina(c, e.palavra)) return 1;
    if (lista(GERAL[e.tema]).some((g) => normal(g) === normal(c))) return 0.35;
    if (TEMAS[e.tema].some((w) => w !== e.palavra && combina(c, w))) return 0.25;
    if (VAGOS.some((g) => normal(g) === normal(c))) return 0.15;
    return 0.72;
  }
  function votoDoBot(e, nome, r) {
    const nivel = e.bots[nome], outros = e.ordem.filter((n) => n !== nome);
    const conta = {};
    for (const a of Object.values(e.votos)) if (a !== 'pular') conta[a] = (conta[a] || 0) + 1;
    if (nome === e.impostor) { // vai com a maioria para não chamar atenção
      const alvos = outros.slice().sort((a, b) => (conta[b] || 0) - (conta[a] || 0));
      return (conta[alvos[0]] || 0) > 0 && r() < 0.8 ? alvos[0] : sorte(outros, r);
    }
    const ruido = nivel === 'facil' ? 0.9 : nivel === 'dificil' ? 0.12 : 0.4;
    const nota = (n) => {
      const ds = e.dicas.filter((d) => d.nome === n);
      const fit = ds.length ? ds.reduce((soma, d) => soma + encaixe(e, d.texto), 0) / ds.length : 0.5;
      return 1 - fit + r() * ruido + (conta[n] || 0) * 0.12;
    };
    return outros.map((n) => [n, nota(n)]).sort((a, b) => b[1] - a[1])[0][0];
  }
  // Chute: o mais provável pelas dicas, com mais chance de errar nos níveis mais fáceis.
  function chuteDoBot(e, nome, r) {
    const p = palpites(e, nome), nivel = e.bots[nome];
    const melhor = sorte(p.filter((x) => x.n === p[0].n), r).w;
    if (r() < (nivel === 'dificil' ? 0.85 : nivel === 'facil' ? 0.3 : 0.6)) return melhor;
    return (sorte(p.slice(0, 6).filter((x) => x.w !== melhor), r) || p[0]).w;
  }
  // Os bots agem pelo relógio de quem abriu a mesa: dica na vez (1,6 a 4,2 s), voto durante a conversa (mais
  // depressa quando as pessoas já votaram) e o chute quando o impostor-bot é pego.
  function botsAgem(e, t, r) {
    const ag = e.agenda || (e.agenda = {});
    if (e.fase === 'dicas') {
      const nome = quemDaVez(e), chave = e.rodada + ':' + e.vez;
      if (!nome || !e.bots[nome]) return false;
      if (ag.dica !== chave) { ag.dica = chave; ag.dicaEm = t + 1600 + r() * 2600; return false; }
      if (t < ag.dicaEm) return false;
      return aplicar(e, nome, { tipo: 'dica', texto: dicaDoBot(e, nome, r) }, t) || aplicar(e, nome, { tipo: 'dica', texto: 'comum' }, t);
    }
    if (e.fase === 'votacao') {
      if (ag.voto !== e.rodada) { ag.voto = e.rodada; ag.votoEm = {}; for (const n of e.ordem) if (e.bots[n]) ag.votoEm[n] = t + 4000 + r() * VOTACAO * 0.45; }
      const pessoasVotaram = e.ordem.filter((n) => !e.bots[n]).every((n) => n in e.votos);
      for (const n of Object.keys(ag.votoEm)) {
        if (n in e.votos || !e.ordem.includes(n)) continue;
        if (pessoasVotaram) ag.votoEm[n] = Math.min(ag.votoEm[n], t + 600 + r() * 1800);
        if (t >= ag.votoEm[n]) return aplicar(e, n, { tipo: 'voto', alvo: votoDoBot(e, n, r) }, t);
      }
      return false;
    }
    if (e.fase === 'chute' && e.bots[e.impostor]) {
      if (ag.chute !== e.rodada) { ag.chute = e.rodada; ag.chuteEm = t + 2500 + r() * 3000; return false; }
      if (t >= ag.chuteEm) return aplicar(e, e.impostor, { tipo: 'chute', palavra: chuteDoBot(e, e.impostor, r) }, t);
    }
    return false;
  }
  // Relógio de quem abriu a mesa.
  function tick(e, agora, aleatorio) {
    const t = agora == null ? Date.now() : agora;
    if (e.fim) return false;
    if (e.bots && Object.keys(e.bots).length && botsAgem(e, t, aleatorio || Math.random)) return true;
    if (t < e.ate) return false;
    if (e.fase === 'revelar') { e.fase = 'dicas'; e.ate = t + DICA; evento(e, { t: 'dicas' }); return true; }
    if (e.fase === 'dicas') {
      const nome = quemDaVez(e);
      e.dicas.push({ nome, texto: null });
      evento(e, { t: 'dica', nome, texto: null });
      proximaDica(e, t);
      return true;
    }
    if (e.fase === 'votacao') { apurar(e, t); return true; }
    if (e.fase === 'chute') { fecharRodada(e, 'pego', t); return true; }
    if (e.fase === 'resultado') {
      if (e.rodada >= e.rodadas || e.ordem.length < 3) terminar(e);
      else novaRodada(e, aleatorio, t);
      return true;
    }
    return false;
  }
  // Alguém saiu: some da roda; se era o impostor, a rodada acaba; com menos de 3, o jogo acaba.
  function sair(e, nome, agora) {
    const t = agora == null ? Date.now() : agora;
    if (!e.ordem.includes(nome) || e.fim) return;
    const daVez = quemDaVez(e) === nome;
    e.ordem = e.ordem.filter((n) => n !== nome);
    delete e.votos[nome];
    for (const k of Object.keys(e.votos)) if (e.votos[k] === nome) delete e.votos[k];
    evento(e, { t: 'saiu', nome });
    if (e.ordem.length < 3) { terminar(e); return; }
    if (nome === e.impostor && e.fase !== 'resultado') { fecharRodada(e, 'saiu', t); return; }
    if (daVez) { e.vez--; proximaDica(e, t); }
  }
  // O que cada um vê: a palavra só quem não é o impostor (e todos no fim da rodada); quem assiste (nome '') não vê.
  function visao(e, nome, agora) {
    const t = agora == null ? Date.now() : agora;
    const joga = e.ordem.includes(nome), souImpostor = joga && nome === e.impostor;
    const aberto = e.fase === 'resultado' || !!e.fim;
    const votosAbertos = e.fase === 'chute' || aberto;
    return {
      fase: e.fase, rodada: e.rodada, rodadas: e.rodadas, ordem: e.ordem, placar: e.placar, falta: Math.max(0, e.ate - t),
      vez: quemDaVez(e), dicas: e.dicas, turnos: e.turnos.length, feitas: e.vez,
      souImpostor, joga,
      tema: joga && (!souImpostor || e.temaParaImpostor) ? e.tema : aberto ? e.tema : null,
      palavra: (joga && !souImpostor) || aberto ? e.palavra : null,
      votaram: Object.keys(e.votos), meuVoto: joga ? e.votos[nome] || null : null,
      votos: votosAbertos ? e.votos : null, escolhido: votosAbertos ? e.escolhido || null : null,
      impostor: e.fase === 'chute' || aberto ? e.impostor : null,
      resultado: aberto ? e.resultado : null, ev: e.ev, n: e.n, fim: e.fim,
    };
  }
  // No chat ninguém fala a palavra (a mesa recusa); serve com o estado (quem abriu) e com a visão (cada um).
  function chatProibido(e, texto) {
    return e && e.palavra && !e.fim && e.fase !== 'resultado' && contem(texto, e.palavra) ? e.palavra : null;
  }

  const api = { TEMAS, ASSOC, GERAL, dicaDoBot, votoDoBot, chuteDoBot, REVELAR, DICA, VOTACAO, CHUTE, RESULTADO, normal, contem, nova, aplicar, tick, sair, visao, contarVotos, chatProibido };
  raiz.VL = raiz.VL || {};
  raiz.VL.impostor = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
