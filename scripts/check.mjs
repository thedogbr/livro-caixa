// Valida a sintaxe do JavaScript embutido em index.html.
// Uso: node scripts/check.mjs   (ou: node scripts/check.mjs caminho/do/arquivo.html)
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const arquivo = process.argv[2] ? resolve(process.argv[2]) : join(raiz, 'index.html');
const html = readFileSync(arquivo, 'utf8');

// Pega os blocos <script> sem atributo src (o app inteiro fica num bloco só).
const blocos = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (!blocos.length) { console.error('Nenhum bloco <script> inline encontrado.'); process.exit(1); }

const tmp = mkdtempSync(join(tmpdir(), 'lc-check-'));
let falhou = false;
blocos.forEach((codigo, i) => {
  const f = join(tmp, `bloco-${i}.js`);
  writeFileSync(f, codigo);
  const r = spawnSync(process.execPath, ['--check', f], { encoding: 'utf8' });
  if (r.status !== 0) { falhou = true; console.error(`Erro de sintaxe no bloco ${i}:\n${r.stderr}`); }
});
rmSync(tmp, { recursive: true, force: true });

if (falhou) process.exit(1);
console.log(`OK: ${blocos.length} bloco(s) de script, ${(html.length / 1024).toFixed(0)} KB, sintaxe valida.`);
