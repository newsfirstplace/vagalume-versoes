// Vagalume — Corrida de digitação (pedido do usuário em 2026-11-26, no estilo dos jogos de digitar rápido).
// Puro (sem página): frases próprias em português, conta de acertos e de palavras por minuto, e o estado da
// corrida que a pessoa que abriu a mesa guarda (as outras mandam quanto já digitaram).
(function (raiz) {
  'use strict';
  const FRASES = [
    'O vagalume acendeu a cauda e o quarto inteiro ficou verde por um instante.',
    'Quem chega cedo ao quarto escolhe o melhor lugar perto da janela.',
    'Uma pilha de mobis bem feita parece mágica para quem olha de longe.',
    'Ela trocou o visual três vezes antes de sair para a festa do hotel.',
    'O piso quadriculado combinava com a luz azul que vinha do teto.',
    'Ninguém sabia quem tinha colocado aquela cadeira em cima da mesa.',
    'Depois da chuva, as luzes da cidade pareciam vagalumes no asfalto.',
    'O segredo de uma boa construção é paciência e um pouco de altura.',
    'Os amigos combinaram de se encontrar no quarto do grupo às oito.',
    'Quando a música começou, todo mundo correu para a pista de dança.',
    'A raposa pulou o muro baixo e sumiu no meio do jardim escuro.',
    'Um café quente e uma boa conversa resolvem quase qualquer problema.',
    'O mapa do tesouro estava escondido atrás do quadro da sala.',
    'Cada pixel daquele balão foi pintado com muito cuidado e carinho.',
    'Na praia, o vento levou o chapéu dela para longe das ondas.',
    'O relógio da praça marcava meia-noite quando a luz se apagou.',
    'Aprender a digitar rápido é como aprender a andar de bicicleta.',
    'O gato dormia em cima do teclado e escreveu uma palavra estranha.',
    'Ganhar é bom, mas jogar com os amigos é o que deixa a noite boa.',
    'A lua cheia iluminava o lago e os sapos cantavam sem parar.',
    'Ele guardou a última fatia de bolo para dividir com a irmã.',
    'No fim da trilha havia uma cachoeira e uma pedra perfeita para sentar.',
    'O foguete subiu devagar e depois sumiu entre as nuvens brancas.',
    'Quem planta flores no domingo colhe sorrisos durante a semana.',
    'O robô aprendeu a fazer pipoca, mas sempre queimava a primeira leva.',
    'As estrelas pareciam mais perto naquela noite fria de inverno.',
    'Uma boa partida de xadrez começa com calma e termina com atenção.',
    'O carteiro tocou a campainha duas vezes e deixou o pacote na porta.',
    'Pinte o quarto da cor que te deixa feliz quando você acorda.',
    'O trem atrasou cinco minutos e todo mundo reclamou ao mesmo tempo.',
  ];
  // ---------- frases geradas (2026-11-29: as fixas repetiam muito; juntar peças ao acaso ficava sem sentido) ----------
  // Cada modelo é uma cena pequena escrita inteira, com trechos {a|b|c} que podem trocar sem mudar o sentido.
  // Assim toda combinação faz sentido e há milhares de frases diferentes.
  const CENAS = [
    'O {padeiro|confeiteiro} acordou às {quatro|cinco} da manhã para assar {pães quentinhos|bolos de fubá}.',
    'A chuva {começou|apertou} de repente e todo mundo correu para {debaixo da marquise|dentro da padaria}.',
    'Meu {cachorro|gato} dorme o dia inteiro no sofá e só acorda na hora {da comida|do jantar}.',
    '{Domingo|Sábado} de manhã a feira estava cheia e o cheiro de {pastel|bolo de milho} tomava a rua.',
    'Ela esqueceu o guarda-chuva no ônibus justo no dia em que {caiu um temporal|choveu sem parar}.',
    'O time {virou o jogo|fez o gol da vitória} no último minuto e a torcida {gritou|pulou} sem parar.',
    'Minha avó guarda {as receitas|as fotos antigas} da família numa caixa de {lata|madeira} em cima do armário.',
    'Antes de dormir, o menino pediu {mais uma história|um copo de leite} e {um beijo de boa noite|a luz do corredor acesa}.',
    'O ônibus {atrasou|demorou} tanto que {a fila|a turma} inteira decidiu ir a pé para a escola.',
    'Na praia, as crianças fizeram um castelo de areia {enorme|com torres e muralhas} antes da maré subir.',
    'O {vizinho|porteiro} sempre {assobia|cantarola} a mesma música enquanto rega as plantas da entrada.',
    'Quando a luz {acabou|apagou}, a família {acendeu velas|pegou as lanternas} e jogou cartas na mesa da sala.',
    'O {professor|diretor} pediu silêncio e anunciou que a excursão para o {museu|zoológico} seria na sexta.',
    'A gata da vizinha {derrubou|empurrou} o vaso da janela e saiu correndo pelo telhado.',
    'Depois do almoço de domingo, {o tio|o avô} sempre {cochila|tira um cochilo} na rede da varanda.',
    'O {pescador|barqueiro} saiu cedo, mas voltou ao meio-dia com o barco {vazio|cheio de peixes}.',
    'Na festa junina, {a quadrilha|a dança} começou atrasada porque {o sanfoneiro|o violeiro} perdeu o ônibus.',
    'A {padaria|lanchonete} da esquina faz o melhor {pão de queijo|café com leite} do bairro.',
    'Ela treinou {todos os dias|o ano inteiro} e finalmente {ganhou a medalha|venceu a corrida} da escola.',
    'O {trem|metrô} estava tão cheio que ninguém conseguia {sentar|mexer os braços} até a estação final.',
    'A biblioteca fecha às {oito|seis}, então ele {correu|pedalou} para devolver o livro a tempo.',
    'Meu irmão {queimou|esqueceu} a pipoca no fogo e a casa inteira ficou com cheiro de fumaça.',
    'No aniversário, o bolo tinha {três andares|cobertura de morango} e velas que {soltavam faíscas|tocavam música}.',
    'O {carteiro|entregador} tocou a campainha {três vezes|duas vezes} e deixou o pacote com o porteiro.',
    'Durante a viagem, {a família|a turma} cantou {as mesmas músicas|todas as músicas} do rádio até chegar.',
    'O {cachorro|filhote} encontrou {um osso|uma bola} enterrado no quintal e não quis soltar de jeito nenhum.',
    'A professora {colou|pendurou} os desenhos dos alunos na parede {do corredor|da sala} para a reunião.',
    'Na fila do cinema, {um menino|uma menina} derrubou o balde de pipoca e todo mundo ajudou a catar.',
    'O {sorveteiro|pipoqueiro} da praça já sabe o sabor preferido de cada criança da rua.',
    'Ele {perdeu a chave|esqueceu a chave} de casa e teve que esperar a mãe chegar sentado na calçada.',
    'O vento {levou|arrastou} o chapéu {da senhora|do moço} até o meio da praça e um cachorro foi buscar.',
    'A {horta|plantação} do quintal deu tantos tomates que a vizinhança {inteira|toda} ganhou um pouco.',
    'Ela {pintou|decorou} o quarto de {azul claro|verde menta} e colou estrelas que brilham no escuro.',
    'O jogo de futebol na rua parou {três vezes|duas vezes} porque a bola caiu no quintal do vizinho.',
    'No inverno, a {vovó|tia} faz {sopa de legumes|chocolate quente} para todo mundo que chega em casa.',
    'O {mágico|palhaço} tirou um coelho do chapéu e as crianças da primeira fila {gritaram|bateram palmas}.',
    'A menina {juntou|economizou} as moedas do cofrinho {durante meses|o ano todo} para comprar uma bicicleta.',
    'Quando o ônibus fez a curva, a sacola caiu e {as laranjas|as maçãs} rolaram pelo corredor.',
    'O galo cantou antes do sol nascer e acordou {a casa inteira|todos os hóspedes} da fazenda.',
    'Na mudança, a caixa dos {pratos|copos} veio escrita {frágil|cuidado} em letras {bem grandes|vermelhas}.',
    'O {zelador|jardineiro} encontrou um ninho de passarinho no {telhado|muro} e pediu para ninguém mexer.',
    'Eles {acamparam|montaram a barraca} perto do rio e passaram a noite olhando as estrelas.',
    'O {dentista|médico} deu um adesivo de dinossauro para o menino que não chorou na consulta.',
    'A {loja|papelaria} da esquina vende {de tudo|um pouco de tudo}, de cadernos a guarda-chuvas.',
    'Na hora do recreio, a turma inteira {correu|foi} para a quadra ver quem pulava corda por mais tempo.',
    'O {carro|caminhão} de sorvete passou tocando música e as crianças saíram correndo de casa.',
    'Ela {abriu|leu} a carta da avó e encontrou uma foto de quando {era bebê|tinha três anos}.',
    'O {porteiro|vigia} do prédio conhece todos os moradores pelo nome e pelo jeito de andar.',
    'Depois da tempestade, apareceu um arco-íris {enorme|bem colorido} em cima da {montanha|cidade}.',
    'O {menino|garoto} construiu uma pipa com {jornal|papel de seda} e varetas de bambu e ela voou alto.',
    'A {cozinheira|chef} provou o molho, colocou mais uma pitada de sal e {sorriu|aprovou} satisfeita.',
    'Quem chega {cedo|primeiro} ao quarto escolhe o melhor lugar perto da janela.',
    'O vagalume acendeu a cauda e o {quarto|jardim} inteiro ficou verde por um instante.',
    'Na noite de {São João|ano novo}, a rua inteira se juntou para ver os fogos no céu.',
    'O {gato|cachorro} da família aprendeu a abrir a porta da cozinha com {a pata|o focinho}.',
    'A {turma|equipe} ensaiou a peça {o mês inteiro|durante semanas} e no dia da estreia ninguém esqueceu a fala.',
    'O {avô|tio} conta a mesma história da pescaria e o peixe fica {maior|mais pesado} a cada vez.',
    'Ela {guardou|escondeu} o último pedaço de bolo na geladeira, mas o irmão achou primeiro.',
    'A {estrada|trilha} até a cachoeira era cheia de pedras, mas a água {gelada|cristalina} valeu a pena.',
    'O {relógio|sino} da igreja bateu {meio-dia|seis horas} e as lojas da praça começaram a fechar.',
    'Na volta das férias, a {sala|casa} estava cheia de poeira e a planta da janela {tinha crescido|tinha florido}.',
    'O {coelho|hamster} fugiu da gaiola e foi encontrado dormindo dentro de um {sapato|chinelo}.',
    'O {cinema|teatro} estava lotado e os amigos tiveram que sentar {separados|na última fila}.',
    'A {padeira|vendedora} sempre dá um pão a mais para quem leva a sacola de casa.',
    'Ninguém sabia quem tinha colocado aquela cadeira em cima da mesa {da cozinha|do quintal}.',
    'Ele {treinou|ensaiou} o discurso na frente do espelho {a noite toda|várias vezes} antes da formatura.',
    'O {parque|museu} abriu de graça no domingo e a fila dava a volta no quarteirão.',
    'A {menina|criança} plantou um feijão no algodão e todo dia {media|olhava} o quanto ele tinha crescido.',
  ];
  function gerarFrase(aleatorio) {
    const r = aleatorio || Math.random;
    for (let k = 0; k < 20; k++) {
      const m = CENAS[Math.floor(r() * CENAS.length)];
      const f = m.replace(/\{([^}]+)\}/g, (_, op) => { const l = op.split('|'); return l[Math.floor(r() * l.length)]; });
      const pronta = f.charAt(0).toUpperCase() + f.slice(1);
      if (pronta.length >= 38 && pronta.length <= 95) return pronta;
    }
    return FRASES[Math.floor(r() * FRASES.length)];
  }
  const NIVEIS_BOT = { facil: 28, medio: 48, dificil: 75, muitodificil: 120 }; // palavras por minuto
  const PPM_MIN = 10, PPM_MAX = 250;
  // Nível do bot: um dos de NIVEIS_BOT ou 'p:N' (personalizado, N palavras por minuto, de 10 a 250).
  function ppmDoBot(nivel) {
    const m = /^p:(\d{1,3})$/.exec(String(nivel || ''));
    if (m) return Math.max(PPM_MIN, Math.min(PPM_MAX, Number(m[1])));
    return NIVEIS_BOT[nivel] || 45;
  }
  const DURACAO = 90000, LARGADA = 3500, PAUSA = 7000, FOLGA_BOTS = 8000;

  // Quantos caracteres do começo estão certos e onde está o primeiro erro (ou -1).
  function conferir(frase, digitado) {
    const d = String(digitado || '');
    let certos = 0;
    while (certos < d.length && certos < frase.length && d[certos] === frase[certos]) certos++;
    return { certos, erroEm: certos < d.length ? certos : -1, completo: certos === frase.length && d.length === frase.length };
  }
  // Palavras por minuto: 5 caracteres contam como uma palavra.
  function ppm(caracteres, ms) { return ms > 0 ? Math.round((caracteres / 5) / (ms / 60000)) : 0; }

  // Estado (guardado por quem abriu a mesa): várias rodadas, cada uma com uma frase nova; pontos por colocação.
  // opcoes = { rodadas: 1 a 10 }. jogadores da rodada: { nome: { pos, fimMs, bot } }.
  function nova(jogadores, opcoes, agora) {
    const t = agora == null ? Date.now() : agora;
    const rodadas = Math.max(1, Math.min(10, Number(opcoes && opcoes.rodadas) || 1));
    const e = { rodada: 0, rodadas, placar: {}, bots: {}, usadas: [], historico: [], jogadores: {}, frase: '', comeca: 0, pausaAte: null, limiteBots: null, ultima: null, fim: null };
    for (const p of jogadores) { e.placar[p.nome] = 0; if (p.bot) e.bots[p.nome] = p.bot; }
    proximaRodada(e, t);
    return e;
  }
  function proximaRodada(e, t) {
    // Quase sempre uma frase gerada na hora (sem repetir na partida); de vez em quando, uma das fixas.
    e.rodada++;
    let frase = null;
    for (let k = 0; k < 20 && !frase; k++) { const f = gerarFrase(); if (!e.usadas.includes(f)) frase = f; }
    if (!frase || Math.random() < 0.15) {
      const livres = FRASES.filter((f) => !e.usadas.includes(f));
      frase = (livres.length ? livres : FRASES)[Math.floor(Math.random() * (livres.length || FRASES.length))];
    }
    e.usadas.push(frase);
    e.frase = frase;
    e.jogadores = {};
    for (const nome of Object.keys(e.placar)) e.jogadores[nome] = { pos: 0, fimMs: null, bot: e.bots[nome] || null };
    e.comeca = t + LARGADA; e.pausaAte = null; e.limiteBots = null;
  }
  // Ação de quem digita: { pos } (caracteres certos). Devolve true se mudou algo.
  function aplicar(e, nome, acao, agora) {
    const p = e.jogadores[nome];
    if (!p || p.fimMs != null || e.fim || e.pausaAte != null || !acao) return false;
    const t = agora == null ? Date.now() : agora;
    if (t < e.comeca) return false;
    const pos = Math.max(0, Math.min(e.frase.length, Number(acao.pos) | 0));
    if (pos <= p.pos) return false;
    p.pos = pos;
    if (pos === e.frase.length) p.fimMs = t - e.comeca;
    if (Object.values(e.jogadores).every((x) => x.fimMs != null)) fecharRodada(e, t, false);
    return true;
  }
  // Os bots andam pelo relógio de quem abriu a mesa.
  function andarBots(e, agora) {
    let mudou = false;
    const t = agora == null ? Date.now() : agora;
    if (e.fim || e.pausaAte != null) return false;
    for (const [nome, p] of Object.entries(e.jogadores)) {
      if (!p.bot || p.fimMs != null || t < e.comeca) continue;
      const porSeg = ppmDoBot(p.bot) * 5 / 60;
      const pos = Math.min(e.frase.length, Math.floor((t - e.comeca) / 1000 * porSeg));
      if (pos > p.pos) mudou = aplicar(e, nome, { pos }, t) || mudou;
    }
    return mudou;
  }
  // Fim da rodada: pontos pela colocação (o 1º leva tantos pontos quantos jogadores; quem não terminou, 0).
  function fecharRodada(e, t, porTempo) {
    const ordem = classificacao(e), n = ordem.length, pontos = {}, ppms = {}, tempos = {};
    ordem.forEach(function (nome, i) {
      const p = e.jogadores[nome];
      pontos[nome] = p.fimMs != null ? n - i : 0;
      e.placar[nome] = (e.placar[nome] || 0) + pontos[nome];
      tempos[nome] = p.fimMs;
      ppms[nome] = ppm(p.fimMs != null ? e.frase.length : p.pos, p.fimMs != null ? p.fimMs : Math.max(1, t - e.comeca));
    });
    e.ultima = { rodada: e.rodada, ordem, pontos, ppm: ppms, tempos, porTempo: !!porTempo };
    e.historico.push(e.ultima);
    if (e.rodada >= e.rodadas) e.fim = { ordem: geral(e), tempo: !!porTempo, placar: Object.assign({}, e.placar) };
    else e.pausaAte = t + PAUSA;
  }
  // Ordem da rodada: quem terminou (pelo tempo) e depois quem andou mais.
  function classificacao(e) {
    return Object.entries(e.jogadores).sort(([, a], [, b]) => (a.fimMs == null) - (b.fimMs == null) || (a.fimMs != null ? a.fimMs - b.fimMs : b.pos - a.pos)).map(([nome]) => nome);
  }
  // Ordem geral: mais pontos; no empate, quem foi melhor na última rodada.
  function geral(e) {
    const ult = e.ultima ? e.ultima.ordem : [];
    return Object.keys(e.placar).sort((a, b) => e.placar[b] - e.placar[a] || ult.indexOf(a) - ult.indexOf(b));
  }
  // Tempo-limite: 90 s depois do começo, a rodada acaba com quem estiver na frente.
  function tempoEsgotado(e, agora) {
    const t = agora == null ? Date.now() : agora;
    if (e.fim || e.pausaAte != null || t < e.comeca + DURACAO) return false;
    fecharRodada(e, t, true);
    return true;
  }
  // Relógio do anfitrião: bots, tempo-limite, folga para os bots lentos e o intervalo entre as rodadas.
  function tick(e, agora) {
    const t = agora == null ? Date.now() : agora;
    if (e.fim) return false;
    if (e.pausaAte != null) { if (t < e.pausaAte) return false; proximaRodada(e, t); return true; }
    if (andarBots(e, t) || tempoEsgotado(e, t)) return true;
    const ps = Object.values(e.jogadores);
    if (!e.limiteBots && ps.some((p) => p.bot && p.fimMs == null) && ps.every((p) => p.bot || p.fimMs != null)) { e.limiteBots = t + FOLGA_BOTS; return true; }
    if (e.limiteBots && t >= e.limiteBots) { fecharRodada(e, t, false); return true; }
    return false;
  }
  // Alguém saiu da mesa no meio da corrida.
  function sair(e, nome) {
    delete e.jogadores[nome]; delete e.placar[nome]; delete e.bots[nome];
    if (e.fim || e.pausaAte != null) return;
    const ps = Object.values(e.jogadores);
    if (!ps.length) { e.fim = { ordem: [], placar: {} }; return; }
    if (ps.every((p) => p.fimMs != null)) fecharRodada(e, Date.now(), false);
  }

  const api = { FRASES, CENAS, gerarFrase, NIVEIS_BOT, PPM_MIN, PPM_MAX, ppmDoBot, DURACAO, conferir, ppm, nova, aplicar, andarBots, classificacao, geral, tempoEsgotado, tick, sair };
  raiz.VL = raiz.VL || {};
  raiz.VL.corrida = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
