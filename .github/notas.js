// Notas da Release (usado pelo workflow versao.yml): as novidades do Vagalume e como instalar.
// Uso: node .github/notas.js <versão>
'use strict';
const versao = process.argv[2] || require('../vagalume/manifest.json').version;
let novidades = [];
try { novidades = require('../vagalume/src/core/padroes.js').NOVIDADES || []; } catch (e) { /* sem a lista: só o resto */ }
const repo = process.env.GITHUB_REPOSITORY || 'newsfirstplace/vagalume-versoes';
const dia = new Date().toISOString().slice(0, 10).split('-').reverse().join('/');
const linhas = [];
if (novidades.length) linhas.push('## Novidades', '', ...novidades.slice(0, 12).map((n) => '- ' + n), '');
linhas.push(
  '## Como instalar ou atualizar',
  '',
  'Baixe o arquivo **`vagalume-' + versao + '-github.zip`** logo abaixo, em *Assets*, e siga o passo a passo do [README](https://github.com/' + repo + '#readme).',
  'As suas configurações continuam: esta versão tem o mesmo ID em qualquer pasta.',
  '',
  '_Atualizado em ' + dia + '. Até sair a próxima versão, o zip desta é trocado a cada mudança._',
);
process.stdout.write(linhas.join('\n') + '\n');
