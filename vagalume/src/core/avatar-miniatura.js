// Vagalume — enquadra a cabeça inteira, usando os pixels visíveis em vez de um recorte fixo.
// O fundo baixa a imagem e usa este helper com OffscreenCanvas, sem depender do CSS do hotel.
(function (raiz) {
  'use strict';
  const VL = (raiz.VL = raiz.VL || {});
  const LARGURA = 22;
  const ALTURA = 24;
  const MARGEM = 1;
  const MAX_BYTES = 2 * 1024 * 1024;
  const MAX_LADO = 1024;
  // Mesma gramática aceita pelo protocolo do hotel (VL.codigos.visualValido).
  const FIGURA = /^[a-z]{2}-\d+(-\d+)*(\.[a-z]{2}-\d+(-\d+)*)*$/;

  function figuraValida(figura) {
    return typeof figura === 'string' && figura.length <= 300 && FIGURA.test(figura);
  }

  function dimensoesValidas(largura, altura) {
    return Number.isInteger(largura) && Number.isInteger(altura)
      && largura > 0 && altura > 0 && largura <= MAX_LADO && altura <= MAX_LADO;
  }

  function recorte(dados, largura, altura) {
    if (!dimensoesValidas(largura, altura) || !dados || dados.length !== largura * altura * 4) return null;
    let esquerda = largura;
    let topo = altura;
    let direita = -1;
    let baixo = -1;
    for (let y = 0; y < altura; y++) {
      for (let x = 0; x < largura; x++) {
        if (!(dados[(y * largura + x) * 4 + 3] > 0)) continue;
        esquerda = Math.min(esquerda, x);
        direita = Math.max(direita, x);
        topo = Math.min(topo, y);
        baixo = Math.max(baixo, y);
      }
    }
    return direita < 0 ? null : { x: esquerda, y: topo, largura: direita - esquerda + 1, altura: baixo - topo + 1 };
  }

  function enquadrar(caixa) {
    if (!caixa || !dimensoesValidas(caixa.largura, caixa.altura)) return null;
    // Uma cabeça pequena não precisa ser ampliada. Cabelo e acessórios entram na mesma proporção.
    const escala = Math.min(1, (LARGURA - MARGEM * 2) / caixa.largura, (ALTURA - MARGEM * 2) / caixa.altura);
    const largura = caixa.largura * escala;
    const altura = caixa.altura * escala;
    return { x: (LARGURA - largura) / 2, y: (ALTURA - altura) / 2, largura, altura };
  }

  function planoNitido(largura, altura, maxLargura, maxAltura, proporcao = 1) {
    if (!dimensoesValidas(largura, altura) || !Number.isFinite(maxLargura) || !Number.isFinite(maxAltura)
      || maxLargura < 1 || maxAltura < 1 || maxLargura > 1024 || maxAltura > 1024) return null;
    const dpr = Math.max(.5, Math.min(4, Number(proporcao) || 1));
    const limiteX = Math.max(1, Math.floor(maxLargura * dpr)), limiteY = Math.max(1, Math.floor(maxAltura * dpr));
    const ajuste = Math.min(maxLargura / largura, maxAltura / altura);
    // Não estica o sprite para preencher a caixa. Usa 1x, 2x, 3x…; se necessário,
    // reduz por um divisor inteiro, preservando a grade do desenho original.
    const escala = ajuste >= 1 ? Math.floor(ajuste) : 1 / Math.ceil(1 / ajuste);
    const pixelsX = Math.max(1, Math.min(limiteX, Math.round(largura * escala * dpr)));
    const pixelsY = Math.max(1, Math.min(limiteY, Math.round(altura * escala * dpr)));
    return { pixelsX, pixelsY, largura: pixelsX / dpr, altura: pixelsY / dpr, dpr, escala };
  }

  // A fábrica de canvas é recebida para manter o helper utilizável no Node e no navegador.
  function desenharNitido(origem, caixa, maxLargura, maxAltura, proporcao, criarCanvas) {
    if (!caixa || !Number.isFinite(caixa.x) || !Number.isFinite(caixa.y) || caixa.x < 0 || caixa.y < 0) return null;
    const plano = planoNitido(caixa.largura, caixa.altura, maxLargura, maxAltura, proporcao);
    if (!plano || typeof criarCanvas !== 'function') return null;
    const canvas = criarCanvas(); canvas.width = plano.pixelsX; canvas.height = plano.pixelsY;
    const ctx = canvas.getContext('2d'); if (!ctx) return null;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(origem, caixa.x, caixa.y, caixa.largura, caixa.altura, 0, 0, plano.pixelsX, plano.pixelsY);
    return { ...plano, canvas };
  }

  // O centro dos pés mantém o corpo estável mesmo com chapéus ou acessórios largos.
  function medirFigura(dados, largura, altura) {
    const caixa = recorte(dados, largura, altura);
    if (!caixa) return null;
    let soma = 0, quantidade = 0;
    const fim = caixa.y + caixa.altura;
    for (let y = Math.max(caixa.y, fim - 6); y < fim; y++) {
      for (let x = caixa.x; x < caixa.x + caixa.largura; x++) {
        if (dados[(y * largura + x) * 4 + 3] > 0) { soma += x + .5; quantidade++; }
      }
    }
    return { x: Math.round(soma / quantidade), y: fim, caixa };
  }

  function desenharFigura(origem, ancora, tipo, largura, altura, proporcao, criarCanvas) {
    if (!ancora || !Number.isFinite(ancora.x) || !Number.isFinite(ancora.y)
      || !['amigo', 'retrato'].includes(tipo) || !Number.isFinite(largura) || !Number.isFinite(altura)
      || largura < 1 || altura < 1 || largura > 1024 || altura > 1024 || typeof criarCanvas !== 'function') return null;
    const dpr = Math.max(.5, Math.min(4, Number(proporcao) || 1));
    // O retrato mostra só a parte superior. Compensa também sprites menores de origem,
    // sem depender da largura de acessórios nem deixar o corpo inteiro caber no círculo.
    const caixa=ancora.caixa;
    const trecho=Math.max(16,(caixa?.altura||82)*.8);
    const escala=tipo==='retrato'?Math.max(1,Math.min(8,Math.ceil((altura-24)/trecho))):1;
    const canvas = criarCanvas();
    canvas.width = Math.max(1, Math.floor(largura * dpr));
    canvas.height = Math.max(1, Math.floor(altura * dpr));
    const ctx = canvas.getContext('2d'); if (!ctx) return null;
    ctx.imageSmoothingEnabled = false;
    const x = Math.round(canvas.width / 2 - ancora.x * escala * dpr);
    const y=tipo==='retrato'
      ?Math.round((6-(caixa?.y??Math.max(0,ancora.y-82))*escala)*dpr)
      :Math.round((altura-2-ancora.y)*dpr);
    ctx.drawImage(origem, x, y, Math.round(origem.width * escala * dpr), Math.round(origem.height * escala * dpr));
    return { canvas, largura: canvas.width / dpr, altura: canvas.height / dpr, escala, dpr };
  }

  async function criar(blob) {
    if (!blob || !Number.isFinite(blob.size) || blob.size <= 0 || blob.size > MAX_BYTES) {
      throw new Error('Imagem de avatar fora do limite permitido.');
    }
    let bitmap = null;
    try {
      bitmap = await raiz.createImageBitmap(blob);
      if (!dimensoesValidas(bitmap.width, bitmap.height)) throw new Error('Dimensões de avatar fora do limite permitido.');
      const fonte = new raiz.OffscreenCanvas(bitmap.width, bitmap.height);
      const leitura = fonte.getContext('2d', { willReadFrequently: true });
      if (!leitura) throw new Error('Não foi possível ler o avatar.');
      leitura.drawImage(bitmap, 0, 0);
      const caixa = recorte(leitura.getImageData(0, 0, bitmap.width, bitmap.height).data, bitmap.width, bitmap.height);
      if (!caixa) throw new Error('A imagem do avatar está vazia.');
      const destino = enquadrar(caixa);
      const miniatura = new raiz.OffscreenCanvas(LARGURA, ALTURA);
      const desenho = miniatura.getContext('2d');
      if (!desenho) throw new Error('Não foi possível desenhar o avatar.');
      desenho.imageSmoothingEnabled = false;
      desenho.drawImage(bitmap, caixa.x, caixa.y, caixa.largura, caixa.altura,
        destino.x, destino.y, destino.largura, destino.altura);
      const png = await miniatura.convertToBlob({ type: 'image/png' });
      const bytes = new Uint8Array(await png.arrayBuffer());
      let binario = '';
      for (let i = 0; i < bytes.length; i += 8192) binario += String.fromCharCode(...bytes.subarray(i, i + 8192));
      return 'data:image/png;base64,' + raiz.btoa(binario);
    } finally {
      if (bitmap) bitmap.close();
    }
  }

  // Só tira a transparência em volta, sem reduzir: cada pixel do desenho continua sendo um pixel.
  // Quem mostra escolhe o tamanho na tela pela densidade (devicePixelRatio), então nada é esticado.
  async function recortar(blob) {
    if (!blob || !Number.isFinite(blob.size) || blob.size <= 0 || blob.size > MAX_BYTES) throw new Error('Imagem de avatar fora do limite permitido.');
    let bitmap = null;
    try {
      bitmap = await raiz.createImageBitmap(blob);
      if (!dimensoesValidas(bitmap.width, bitmap.height)) throw new Error('Dimensões de avatar fora do limite permitido.');
      const fonte = new raiz.OffscreenCanvas(bitmap.width, bitmap.height);
      const leitura = fonte.getContext('2d', { willReadFrequently: true });
      if (!leitura) throw new Error('Não foi possível ler o avatar.');
      leitura.drawImage(bitmap, 0, 0);
      const caixa = recorte(leitura.getImageData(0, 0, bitmap.width, bitmap.height).data, bitmap.width, bitmap.height);
      if (!caixa) throw new Error('A imagem do avatar está vazia.');
      const saida = new raiz.OffscreenCanvas(caixa.largura, caixa.altura);
      const desenho = saida.getContext('2d');
      if (!desenho) throw new Error('Não foi possível desenhar o avatar.');
      desenho.drawImage(fonte, caixa.x, caixa.y, caixa.largura, caixa.altura, 0, 0, caixa.largura, caixa.altura);
      const bytes = new Uint8Array(await (await saida.convertToBlob({ type: 'image/png' })).arrayBuffer());
      let binario = '';
      for (let i = 0; i < bytes.length; i += 8192) binario += String.fromCharCode(...bytes.subarray(i, i + 8192));
      return { url: 'data:image/png;base64,' + raiz.btoa(binario), largura: caixa.largura, altura: caixa.altura };
    } finally {
      if (bitmap) bitmap.close();
    }
  }

  // Entre o desenho pequeno (size=s) e o normal, o que fica mais perto da altura pedida na tela.
  function melhorTamanho(alturaNormal, dpr, alvo) {
    const d = Math.max(1, Math.min(4, Number(dpr) || 1));
    return Math.abs(alturaNormal / 2 / d - alvo) < Math.abs(alturaNormal / d - alvo) ? 's' : 'n';
  }

  VL.avatarMiniatura = { figuraValida, recorte, enquadrar, planoNitido, desenharNitido, medirFigura, desenharFigura, criar, recortar, melhorTamanho, LARGURA, ALTURA };
  if (typeof module !== 'undefined' && module.exports) module.exports = VL.avatarMiniatura;
})(typeof globalThis !== 'undefined' ? globalThis : this);
