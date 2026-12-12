// Vagalume — valores padrão e catálogo de módulos.
// Arquivo puro (sem DOM, sem chrome.*): serve ao conteúdo, ao fundo, às páginas e aos testes.
(function (raiz) {
  'use strict';

  const PADROES = {
    modulos: {
      personalizacao: true,
      painel: true,
      comandos: true,
      macros: true,
      historico: true,
      apelidos: true,
      mencoes: true,
      chat: true,
      baloes: true,
      digitando: true,
      janelas: true,
      perfil: true,
      interface: true,
      estilo: false,
      captura: true,
      anuncios: false,
      medicao: false,
      fps: false,
      fluido: true, // 2026-11-20: o jogo trava em 60 FPS; ligado de fábrica para ficar fluido
      silenciar: true,
      contador: false,
      conexao: true, // ligada de fábrica (2026-11-14): a Comunidade e o grupo Vagalume dependem dela
      agrupar: false,
      construcao: true,
      notificacoes: true,
      zoom: true,
      amigos: true,
      loja: true,
      visual: true,
      wired: true,
      comunidade: true,
      conquistas: true,
      musica: true,
      midia: true,
      jogos: true,
    },
    painel: { atalho: 'Alt+V', mostrarBotao: true },
    comandos: { prefixo: '/', sugestoes: true, novidades: true },
    macros: { intervaloMs: 800, lista: [] },
    historico: { limite: 500 },
    mencoes: { apelido: '', soComArroba: true, termos: [], som: true, volume: 60, destacar: true, corNoBalao: true, sugerirApelidos: true, console: true },
    digitando: { estilo: 'vagalume', animado: true, verDosOutros: true, paraTodos: false },
    chat: { arrastarBaloes: true, botaoCopiar: true, botaoResponder: true, botaoFixar: true, botaoTraduzir: false, traduzirAuto: false, idiomaTraducao: 'pt', idiomaEscrita: '', linksClicaveis: true, responderComDireito: false, estiloOutros: -1 },
    baloes: { estilo: 'jogo' },
    notificacoes: { ocultarCompras: false, ocultarConquistas: false },
    silenciar: { apelidos: [], termos: [], modo: 'esconder', minimoPontos: 0, ocultarPessoas: false, ocultarBots: false, ocultarPets: false, excetoMeus: true, excetoAmigos: true },
    agrupar: { janela: 5 },
    jogos: { som: true, velocidade: 'lenta', icones: true },
    wired: { copiarAoSalvar: true, enterSalva: true, naoAndarAoClicar: false, avancadasAbertas: false },
    loja: { repor: false, reporLimite: 2, reporQuantidade: 10, reporSoWired: false, reporSemTeleporte: true, quantidadePadrao: 1, pularConfirmacao: true, confirmarOutraMoeda: true, marcarCustom: true },
    comunidade: { entrarNoGrupo: true, selo: true, aparecer: true, pensamento: true, jogoSteam: true },
    musica: { mostrar: true, usuario: '', compartilhar: true, chave: '' },
    midia: { volume: 80, bloqueados: [] },
    visual: { manterEfeito: true, manterHanditem: false, sempreManterEfeito: false, sempreManterHanditem: false },
    amigos: { soAmigos: false, destacarLotado: true, lotado: 20, segundosLotado: 5, desconhecidos: 'fantasma', amigosNoNavegador: true, mencaoPorConsole: true, avisarMensagens: true, avisarOnline: false, silenciarConvites: false, missaoNaDica: true },
    zoom: { roda: true, modo: 'camera', afastarAlem: false, maximo: 4, passo: 15, aoEntrar: 'manter' }, // modo: camera ou jogo; aoEntrar: manter, perto, longe
    construcao: { ferramentaDoHotel: true, teclado: true, alturaScroll: true, passoAltura: 0.5, desfazer: true, tipoNoQuadro: true }, // segundos desde a última repetição // modo: 'esconder' ou 'esmaecer'
    janelas: { escFecha: true, minimizar: true, animar: true, lembrarTamanho: true, buscaInventario: true, ocultarQuartos: true, nomeInventario: true },
    interface: {
      atalhosNoQuadro: true, relacionamentosPrimeiro: false, ocultarCarteira: false, ocultarCursor: false, textoSelecionavel: false, toolbarTranslucido: false, menusTranslucidos: false,
      ocultarHotel: false, ocultarNavegador: false, ocultarMissoes: false, ocultarCatalogo: false, ocultarInventario: false,
      ocultarCamera: false, ocultarAmigos: false, ocultarBuscaAmigos: false,
      filtro: 'nenhum', // nenhum, cinza, sepia, inverter, contraste, vivo, suave, escuro
      cores: {}, tema: 'vagalume', // nenhum ou vagalume (janelas do jogo)
      colunaVidro: true, // carteira e balões da direita translúcidos em todos os temas escuros
      ocultarInfostands: false, minificarInfostand: false, removerPresentear: false, ocultarRodapeAmigos: false, pausarRadio: false, ocultarRadio: false, botaoLateral: true, chatArrastavel: true, missaoClicavel: true, abrirMissao: 'pagina',
      ocultarSetaEsquerda: false, ocultarSetaDireita: false, semAnimacaoBarra: false,
    },
    personalizacao: {},
    estilo: { css: '' },
    fps: { limite: 30 },
    contador: { canto: 'sup-esq', mostrarFps: true, mostrarPing: true, intervaloPing: 10 }, // canto: sup-esq, sup-dir, inf-esq, inf-dir
    conexao: { esconderMeuDigitando: false, ocultarDigitando: false, antiGiro: false, cliqueSemAviso: false, escurecerQuemSaiu: true, setinhas: false, aoEntrar: [], avisarQueda: true, voltarAoRelogar: false, nomeNoTitulo: false, referencias: true, antiAusente: false, simularDireitos: false, avisarCampainha: true, somCampainha: true, somVisitantes: true, avisarDireitos: true, avisarCurtidas: false, avisarMute: true, placaNoMute: -1, meioAnda: false, iconeVoltar: true, dancasExtras: true },
  };

  // grupo: onde o módulo aparece nas telas. recarregar: precisa recarregar o hotel para valer.
  const CATALOGO = [
    { id: 'perfil', nome: 'Perfil Habblet', grupo: 'aparencia', resumo: 'Novo visual do perfil, com dados, banner e ações do hotel.' },
    { id: 'mencoes', nome: 'Menções', grupo: 'chat', resumo: 'Avisa quando falam seu apelido ou um termo que você escolheu.' },
    { id: 'historico', nome: 'Histórico do chat', grupo: 'chat', resumo: 'Guarda as falas neste navegador, com busca e exportação entre sessões.' },
    { id: 'apelidos', nome: 'Apelidos locais', grupo: 'chat', resumo: 'Personalize seu nome e o dos seus amigos só na sua tela.' },
    { id: 'digitando', nome: 'Balão de digitando', grupo: 'chat', resumo: 'O balãozinho de "digitando" em cima do seu avatar com as cores do Vagalume; outros Vagalumes também veem.' },
    { id: 'chat', nome: 'Atalhos nos balões', grupo: 'chat', resumo: 'Botões ao lado de cada fala (copiar, responder, traduzir), links clicáveis e balões que você pode arrastar.' },
    // fixo: sempre ligado e fora das listas de ligar e desligar (pedido do usuário em 2026-12-06).
    { id: 'baloes', nome: 'Temas dos balões', grupo: 'chat', fixo: true, resumo: 'Temas de balão de fala do Vagalume no seletor de balões do Habblet; outros Vagalumes veem o seu.' },
    { id: 'silenciar', nome: 'Silenciar no chat', grupo: 'chat', resumo: 'Esconde ou apaga as falas de quem você escolher, só na sua tela.' },
    { id: 'notificacoes', nome: 'Histórico de avisos', grupo: 'chat', resumo: 'Guarda os avisos do jogo para rever depois e pode esconder os de compra e de conquista.' },
    { id: 'agrupar', nome: 'Juntar falas repetidas', grupo: 'chat', resumo: 'Quando alguém repete a mesma fala em poucos segundos (respeitos, recados de wired), mostra uma só com ×2, ×3…' },
    { id: 'comandos', nome: 'Comandos', grupo: 'automacao', resumo: 'Comandos locais digitados no chat, como /ajuda.' },
    { id: 'macros', nome: 'Macros', grupo: 'automacao', resumo: 'Sequências de falas disparadas por atalho ou comando.' },
    { id: 'painel', nome: 'Painel no jogo', grupo: 'aparencia', resumo: 'Este painel e o atalho de teclado que abre ele.' },
    { id: 'janelas', nome: 'Janelas do jogo', grupo: 'aparencia', resumo: 'Esc fecha a janela da frente, duplo clique minimiza e o inventário ganha filtros e nomes inteiros.' },
    { id: 'personalizacao', nome: 'Temas e página inicial', grupo: 'aparencia', resumo: 'Temas, cores por elemento, login automático opcional e novidades dos mobis.' },
    { id: 'interface', nome: 'Ajustes da tela', grupo: 'aparencia', resumo: 'Esconda botões da barra, a carteira ou a rádio, deixe partes translúcidas e mude a cor do quarto.' },
    { id: 'estilo', nome: 'Estilo personalizado', grupo: 'aparencia', resumo: 'Para quem sabe CSS: muda o visual do hotel com o seu próprio código.' },
    { id: 'zoom', nome: 'Zoom do quarto', grupo: 'aparencia', resumo: 'A roda do mouse aproxima e afasta o quarto, suave e rumo ao cursor.' },
    { id: 'captura', nome: 'Captura de tela', grupo: 'aparencia', resumo: 'Salva ou copia uma imagem da aba do hotel.' },
    { id: 'contador', nome: 'Contador de FPS e ping', grupo: 'desempenho', resumo: 'Mostra no canto da tela os quadros por segundo do hotel e o ping até o servidor. Cada um liga e desliga nos ajustes.' },
    { id: 'fluido', nome: 'Jogo fluido', grupo: 'desempenho', resumo: 'Tira a trava de 60 quadros por segundo do Habblet: o jogo desenha a cada quadro da tela (144 Hz, 180 Hz…). Para limitar, use o Limite de quadros.', recarregar: true },
    { id: 'fps', nome: 'Limite de quadros', grupo: 'desempenho', resumo: 'Reduz os quadros por segundo para poupar processador.', recarregar: true },
    { id: 'anuncios', nome: 'Bloquear anúncios', grupo: 'desempenho', resumo: 'Bloqueia dois domínios de anúncios quando abertos pelo Habblet.', recarregar: true },
    { id: 'conexao', nome: 'Conexão do jogo', grupo: 'avancado', resumo: 'Deixe ligada: muitas funções precisam dela. Também traz andar com as setas, voltar ao quarto ao recarregar e avisos de campainha, mute e queda.', recarregar: true },
    { id: 'construcao', nome: 'Construção', grupo: 'avancado', resumo: 'Mova, gire e mude a altura dos mobis com atalhos e com a aba Construção; copie e cole quartos.' },
    { id: 'musica', nome: 'Música (Last.fm)', grupo: 'chat', resumo: 'Mostra no quadro de quem usa o Vagalume a música que a pessoa está ouvindo agora (ou ouviu por último) pelo Last.fm, com capa, como um rich presence. Sem mexer na missão.' },
    { id: 'midia', nome: 'Imagens, áudios e voz', grupo: 'chat', resumo: 'Mande imagens, GIFs e áudios no chat e entre em chamadas de voz com quem usa o Vagalume.' },
    { id: 'conquistas', nome: 'Conquistas e nível', grupo: 'chat', resumo: 'Ganhe XP e conquistas usando o Vagalume, suba de nível e libere molduras e cores para o seu miniperfil e perfil.' },
    { id: 'comunidade', nome: 'Comunidade Vagalume', grupo: 'chat', resumo: 'Mostra um ponto verde ao lado de quem também usa o Vagalume (entra no grupo Vagalume uma vez).' },
    { id: 'amigos', nome: 'Amigos e console', grupo: 'avancado', resumo: 'Avisos de mensagens e de amigos online, só amigos no quarto e amigos no navegador de quartos.' },
    { id: 'loja', nome: 'Loja e inventário', grupo: 'avancado', resumo: 'Compra mais rápida, repor mobis que acabam, carrinho, Feira Livre e excluir mobis em massa (sempre com confirmação).' },
    { id: 'visual', nome: 'Visual e avatar', grupo: 'avancado', resumo: 'Tudo sobre o seu visual: gera visuais novos no seu estilo (com temas e combinando com alguém), veste o visual de quem está no quarto, copia códigos, lista os visuais salvos e escolhe efeitos e itens de mão pelo nome.' },
    { id: 'wired', nome: 'Wired', grupo: 'avancado', resumo: 'Copiar, colar, exportar e importar configurações de wired; Enter salva a janela de wired; opção de não andar ao clicar em mobis. Precisa da conexão do jogo.' },
    { id: 'jogos', nome: 'Jogos', grupo: 'chat', resumo: 'Xadrez, damas, ping-pong e jogos em grupo pelo ícone de controle na barra do hotel ou por /jogos, contra o bot ou com amigos.' },
    { id: 'medicao', nome: 'Bloquear medição', grupo: 'desempenho', resumo: 'Bloqueia o script de estatísticas de terceiros da página.', recarregar: true },
  ];

  // Grupos usados para organizar os módulos no painel, no popup e na página de opções.
  const GRUPOS = [
    { id: 'chat', nome: 'Chat' },
    { id: 'automacao', nome: 'Automação' },
    { id: 'aparencia', nome: 'Aparência' },
    { id: 'desempenho', nome: 'Desempenho' },
    { id: 'avancado', nome: 'Avançado' },
  ];

  // Novidades mostradas uma vez quando a versão instalada muda (o usuário pode desligar o aviso nas opções do módulo Comandos).
  const NOVIDADES = [
    'Jogando agora pelo Steam: com o Steam confirmado em Conexões, o seu miniperfil e o seu perfil mostram "Jogando Counter-Strike 2" (ou o jogo que estiver aberto no Steam), também para os outros Vagalumes do quarto.',
    'Status em balão de pensamento: passe o mouse num Vagalume que tenha status no miniperfil e ele aparece num balão de pensamento em cima do avatar, sem precisar clicar.',
    'Nível do Vagalume: ganhe XP usando a extensão (dias de uso, falas, quartos novos, partidas, visuais guardados) e suba de nível. O selo de nível aparece no seu miniperfil e no perfil, para os outros Vagalumes do quarto.',
    'Conquistas: 24 conquistas para desbloquear, com aviso na tela. Destaque até 3 no miniperfil e no perfil. Veja tudo na aba Conquistas do painel ou com /conquistas.',
    'Molduras e perfil personalizado: molduras para o miniperfil e o retrato do perfil (liberadas por nível e conquistas), cor do perfil e uma frase sobre você.',
    'Meu Guarda-Roupa com mais espaços: depois dos espaços do jogo vêm até 500 espaços do Vagalume, iguais aos do jogo, com pastas por tema. Aba "Histórico" com os últimos 60 visuais que você vestiu.',
    'Favoritar peças: passe o mouse numa peça do guarda-roupa e clique na estrela; as favoritas ficam no começo da lista, e o botão "Só favoritas" esconde as outras.',
    'Status no miniperfil: clique em "Definir um status…" no seu próprio miniperfil e escreva (Enter salva). Fala fixada agora mostra o balão do jogo.',
    'Gerar visual com o guarda-roupa igual ao do jogo: abas Rosto, Cabeça, Tronco e Pernas, os mesmos ícones e a mesma ordem das peças, sem as marcas de VIP.',
    'Impostor: quem abre a mesa escolhe o tema das palavras (Famosos, Famosos internacionais, Cantores, Times de futebol, Desenhos animados, Super-heróis, Filmes, Videogames, Países, Marcas e os de antes) ou deixa sortear; o impostor descoberto na votação perde na hora, sem chute. Adedonha: cada aluno sentado atrás da própria carteira.',
    'Desenha e adivinha: ferramenta de reta (arraste do começo ao fim). Adedonha: respostas em cima das linhas do caderno, depois da margem, e alunos sentados à carteira.',
    'Impostor com todas as dicas à vista; Cidade dorme sem os balões de cada voto e com a fogueira sem borda; lista de jogos menor, sem rolar; efeitos e itens de mão com fundo escuro na cor do seu tema.',
    'Jogos de grupo com mobis de verdade do Habblet: a mesa redonda, estantes e poltronas no Impostor; casinhas, postes, árvores e a fogueira acesa no Cidade dorme; carteiras escolares na Adedonha; estante de tintas, cavalete e mesa de artes no Desenha e adivinha.',
    'Impostor com retratos: a cabeça de cada um numa moldura em volta da mesa, sem ninguém amontoado; o dossiê, a vez e o relógio ficam na coluna da direita.',
    'Cidade dorme: a roda cresce com o número de pessoas e fica igual de espaçada; fases mais rápidas e sem a lista de moradores que precisava rolar.',
    'Adedonha: todos sentados de frente nas carteiras e as respostas escritas à mão na folha, sem caixinhas.',
    'Lista de jogos sem o destaque, em seções de três (Um contra um, Cartas e mesa, Palavras, Mistério e desenho); efeitos e itens de mão com fundo claro.',
    'Mesa cheia nos jogos de grupo: com 10 a 12 jogadores, todo mundo aparece inteiro, sem ficar atrás dos quadros, da placa ou da barra.',
    'Jogos de grupo com avatares de verdade, como no ZERA!: inteiros, grandes e nítidos (antes saíam espremidos), cada um num piso em volta da mesa ou da fogueira, e o balão de fala em cima da cabeça.',
    'Cada jogo de grupo com o seu jeito: Impostor com dossiê, quadro de suspeitos e a mesinha no meio da roda; Cidade dorme com o quadro de avisos da vila e o jornal da manhã; Adedonha com caderno, carimbo da letra e boletim na carteira; Desenha e adivinha com o cavalete dentro do ateliê e a paleta de pintor.',
    'Jogos de grupo: avatares na mesma escala do quarto (como no hotel), com sombra nos pés, e balões no jeito do chat do hotel, com a cabeça de quem fala, subindo.',
    'Cada jogo de grupo novo com o seu cenário: sala de mistério no Impostor, praça da vila (que acende à noite) no Cidade dorme, sala de aula com carteiras na Adedonha e ateliê de pintura no Desenha e adivinha.',
    'Bots nos jogos novos (fácil, médio e difícil): dão dicas e votam no Impostor, escrevem e gritam STOP na Adedonha, desenham e chutam no Desenha e adivinha, agem à noite e falam de dia no Cidade dorme. Dá para jogar sozinho contra eles.',
    'Jogos de grupo novos: Impostor, Desenha e adivinha, Adedonha e Cidade dorme, com avatares no quarto, balões de fala e sons de cada jogo.',
    'Duelo de Pistas: times e mestres sorteados a cada partida (não seguem mais a ordem de entrada).',
    'Tradução: clicar para traduzir uma fala em francês, italiano e outros idiomas não diz mais que ela já está em português.',
    'Tradução: maiúsculas só onde você pôs (tudo em caps lock sai em caps lock; tudo minúsculo sai minúsculo).',
    'Tela de carregamento no seu tema: a logo e o fundo seguem a cor do tema escolhido.',
    'Tradução: corrigido o erro "Other generic failures occurred" depois de muito tempo com a tradução parada.',
    'Construção: o ícone de construção abre a ferramenta original do hotel (dá para voltar à do Vagalume nos Ajustes), e a altura não manda mais :up no chat.',
    'Construção: campo para digitar a altura exata do mobi.',
    'Acompanhar: se a pessoa for para outro quarto, volta a acompanhar quando você entrar no mesmo quarto.',
  ];

  const api = { PADROES, CATALOGO, GRUPOS, NOVIDADES, ESQUEMA: 1, VERSAO: '0.1.76' };
  raiz.VL = raiz.VL || {};
  raiz.VL.padroes = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
