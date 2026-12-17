#!/usr/bin/env node
/**
 * Hemory Next Design System v1.1 · tokens.css → tokens.json 生成器
 * tokens.css 是唯一真源；本脚本把浅色 :root 与深色 [data-theme="night"] 两个块解析成
 * W3C DTCG 格式，供 Flutter ThemeExtension / Figma Variables 读取。
 *
 *   node docs/design/mobile-app/next/design-system/build-tokens-json.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const css = fs.readFileSync(path.join(here, 'tokens.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

function block(selectorRe) {
  const m = css.match(selectorRe);
  if (!m) throw new Error('block not found: ' + selectorRe);
  const out = {};
  for (const [, k, v] of m[1].matchAll(/--ds-([a-z0-9-]+)\s*:\s*([^;]+);/g)) out[k] = v.trim();
  return out;
}
const light = block(/:root\s*\{([\s\S]*?)\n\}/);
const dark = block(/:root\[data-theme="night"\],\s*\[data-ds-theme="dark"\]\s*\{([\s\S]*?)\n\}/);

const camel = s => s.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());
const typeOf = (k, v) => {
  if (/^(#|rgba?\()/.test(v)) return 'color';
  if (/gradient|shadow|blur/.test(v) || /shadow|rim|filter|well$/.test(k)) return 'string';
  if (/^-?\d+(\.\d+)?px$/.test(v)) return 'dimension';
  if (/^\d+ms$/.test(v)) return 'duration';
  if (/^cubic-bezier/.test(v)) return 'cubicBezier';
  if (/^-?\d+(\.\d+)?em$/.test(v)) return 'dimension';
  if (/^\d+(\.\d+)?%?$/.test(v)) return 'number';
  return 'string';
};

const themed = new Set(Object.keys(dark));
const json = {
  $schema: 'https://tr.designtokens.org/format/',
  meta: {
    name: 'Hemory Next Design System',
    version: '1.1.0',
    metaphor: '暗室里的一盏绿灯',
    source: 'tokens.css (single source of truth)',
    viewport: { minWidthPx: 375, standardWidthPx: 402 },
    touchTargetMinPx: 44,
    typeScalePx: [44, 28, 20, 17, 15, 13, 11],
    fontWeights: [400, 500, 600],
    generatedAt: new Date().toISOString().slice(0, 10)
  },
  color: { light: {}, dark: {} },
  base: {}
};
for (const [k, v] of Object.entries(light)) {
  const entry = { $type: typeOf(k, v), $value: v };
  if (themed.has(k)) json.color.light[camel(k)] = entry;
  else json.base[camel(k)] = entry;
}
for (const [k, v] of Object.entries(dark)) json.color.dark[camel(k)] = { $type: typeOf(k, v), $value: v };

// 向后兼容 lint-ds.mjs 的旧路径
json.radius = {
  lg: { $type: 'dimension', $value: light['radius-lg'] },
  md: { $type: 'dimension', $value: light['radius-md'] },
  sm: { $type: 'dimension', $value: light['radius-sm'] },
  pill: { $type: 'dimension', $value: light['radius-pill'] },
  sheet: { $type: 'dimension', $value: light['radius-sheet'] }
};

fs.writeFileSync(path.join(here, 'tokens.json'), JSON.stringify(json, null, 2) + '\n');
console.log(`tokens.json 已生成：浅色 ${Object.keys(json.color.light).length} · 深色 ${Object.keys(json.color.dark).length} · 基础 ${Object.keys(json.base).length}`);
