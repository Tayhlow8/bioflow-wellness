#!/usr/bin/env node
// Gera src/components/Icon/icons.generated.ts a partir de design/icons/*.svg.
// Uso: node scripts/generate-icons.mjs
// Os SVGs são exportados do Figma (Icon Set / componentes de ícone). Aqui só trocamos as cores
// fixas por currentColor, para o componente <Icon> pintar o ícone com a cor do token.
// Ícones com mais de uma cor ficam de fora (avisados no terminal) até decidirmos como tingi-los.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = resolve(root, 'design/icons');
const target = resolve(root, 'src/components/Icon/icons.generated.ts');

const COLOR_ATTR = /(fill|stroke)="(#[0-9a-fA-F]{3,8})"/g;
const icons = {};
const skipped = [];

for (const file of readdirSync(srcDir).filter((f) => f.endsWith('.svg')).sort()) {
  const name = file.replace(/\.svg$/, '');
  const svg = readFileSync(resolve(srcDir, file), 'utf8');
  const colors = new Set([...svg.matchAll(COLOR_ATTR)].map((m) => m[2].toLowerCase()));
  if (colors.size > 1) {
    skipped.push(`${name} (${[...colors].join(', ')})`);
    continue;
  }
  icons[name] = svg
    .replace(/<!--[\s\S]*?-->\n?/g, '')
    .replace(COLOR_ATTR, '$1="currentColor"')
    .trim();
}

const entries = Object.entries(icons)
  .map(([name, xml]) => `  ${JSON.stringify(name)}: ${JSON.stringify(xml)},`)
  .join('\n');

writeFileSync(
  target,
  `/* eslint-disable */
// ───────────────────────────────────────────────────────────────
// ARQUIVO GERADO — não edite à mão.
// Fonte: design/icons/*.svg (Figma 26vKmcwMdrLsqfRZDWOsfi)
// Regerar: node scripts/generate-icons.mjs
// ───────────────────────────────────────────────────────────────

export const icons = {
${entries}
} as const;

export type IconName = keyof typeof icons;
`,
);

console.log(`icons.generated.ts: ${Object.keys(icons).length} ícones`);
if (skipped.length) console.log(`Fora (mais de uma cor): ${skipped.join('; ')}`);
