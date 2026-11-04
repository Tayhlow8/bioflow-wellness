#!/usr/bin/env node
// Gera src/theme/tokens.ts a partir de design/figma-tokens.json.
// Uso: node scripts/generate-tokens.mjs
// Só tokens SEMÂNTICOS de cor são exportados; primitivos ficam de fora de propósito,
// para que componentes não consigam (nem sem querer) usar cor crua do DS.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const src = JSON.parse(readFileSync(resolve(root, 'design/figma-tokens.json'), 'utf8'));

const FONT_FAMILY = {
  'Barlow Condensed|Bold': 'BarlowCondensed_700Bold',
  'Barlow Condensed|ExtraBold': 'BarlowCondensed_800ExtraBold',
  'Barlow Condensed|Black': 'BarlowCondensed_900Black',
  'DM Sans|Regular': 'DMSans_400Regular',
  'DM Sans|SemiBold': 'DMSans_600SemiBold',
};

const camel = (s) => s.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());
const key = (k) => (/^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k));
const num = (n) => String(Math.round(n * 100) / 100);

// ── Cores semânticas (resolve alias → primitivo) ──
const colors = {};
for (const [name, alias] of Object.entries(src.colorTokens)) {
  const hex = src.colorPrimitives[alias];
  if (!hex) throw new Error(`Alias sem primitivo: ${name} → ${alias}`);
  const [group, token] = name.split('/').map(camel);
  (colors[group] ??= {})[token] = hex;
}

// ── Tipografia ──
const typography = {};
for (const s of src.textStyles) {
  const fontFamily = FONT_FAMILY[`${s.family}|${s.style}`];
  if (!fontFamily) throw new Error(`Fonte sem mapeamento: ${s.family} ${s.style} (${s.name})`);
  const [group, size] = s.name.split('/').map((p) => p.toLowerCase());
  const style = { fontFamily, fontSize: s.size };
  if (s.lineHeightPercent != null) style.lineHeight = Math.round((s.size * s.lineHeightPercent) / 100);
  if (s.letterSpacingPercent) style.letterSpacing = Math.round(((s.size * s.letterSpacingPercent) / 100) * 100) / 100;
  (typography[group] ??= {})[size] = style;
}

// ── Efeitos (effect styles do Figma) ──
// Só sombras/brilhos com nome no DS. Componentes usam via dropShadowStyle() (src/theme/effects.ts).
const effects = {};
for (const e of src.effects ?? []) {
  if (e.type !== 'DROP_SHADOW') throw new Error(`Efeito não suportado: ${e.type} (${e.name})`);
  const [group, token] = e.name.split('/').map((p) => camel(p.toLowerCase()));
  (effects[group] ??= {})[token] = { color: e.color, opacity: e.opacity, x: e.x, y: e.y, blur: e.blur, spread: e.spread };
}

const obj = (o, indent = 2) => {
  const pad = ' '.repeat(indent);
  const lines = Object.entries(o).map(([k, v]) => {
    if (v && typeof v === 'object') return `${pad}${key(k)}: ${obj(v, indent + 2).trimStart()},`;
    return `${pad}${key(k)}: ${typeof v === 'string' ? JSON.stringify(v) : num(v)},`;
  });
  return `{\n${lines.join('\n')}\n${' '.repeat(indent - 2)}}`;
};

const out = `/* eslint-disable */
// ───────────────────────────────────────────────────────────────
// ARQUIVO GERADO — não edite à mão.
// Fonte: design/figma-tokens.json (Figma ${src.source.figmaFileKey}, exportado em ${src.source.exportedAt})
// Regerar: node scripts/generate-tokens.mjs
// ───────────────────────────────────────────────────────────────

export const colors = ${obj(colors)} as const;

export const spacing = ${obj(src.spacing)} as const;

export const radius = ${obj(src.radius)} as const;

export const grid = ${obj(src.grid)} as const;

export const typography = ${obj(typography)} as const;

export const effects = ${obj(effects)} as const;

export const tokens = { colors, spacing, radius, grid, typography, effects } as const;

export type Tokens = typeof tokens;
export type EffectToken = {
  readonly color: string;
  readonly opacity: number;
  readonly x: number;
  readonly y: number;
  readonly blur: number;
  readonly spread: number;
};
export type TextStyleToken = {
  readonly fontFamily: string;
  readonly fontSize: number;
  readonly lineHeight?: number;
  readonly letterSpacing?: number;
};
`;

const target = resolve(root, 'src/theme/tokens.ts');
mkdirSync(dirname(target), { recursive: true });
writeFileSync(target, out);
console.log(`tokens.ts gerado: ${Object.keys(colors).length} grupos de cor, ${Object.keys(src.textStyles).length} text styles, ${(src.effects ?? []).length} efeitos`);
