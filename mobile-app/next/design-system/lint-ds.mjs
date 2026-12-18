#!/usr/bin/env node
/**
 * Hemory Next Design System v1.2 · 防漂移自动校验守门员（lint-ds.mjs）
 *
 * 检查项：
 *   1. next/ui.css 禁止出现未走 Token 的硬编码 #hex 色值（mask-image 的 #000 除外）
 *   2. next/ui.css 禁止出现封闭字重（400/500/600）之外的杂字重（如 300/550/570/650/700）
 *   3. next/ui.css 禁止出现 font-style: italic
 *   4. next/ui.css 禁止出现未走 --ds-radius-* 的裸像素 border-radius（允许 0、50%、2px 停止方块、11px 同心子项）
 *   5. tokens.json 格式合法且与 tokens.css 核心色值一致
 *
 * 运行方式：
 *   node docs/design/mobile-app/next/design-system/lint-ds.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const uiCssPath = path.resolve(here, '../ui.css');
const tokensCssPath = path.resolve(here, './tokens.css');
const tokensJsonPath = path.resolve(here, './tokens.json');

const uiCss = fs.readFileSync(uiCssPath, 'utf8');
const tokensCss = fs.readFileSync(tokensCssPath, 'utf8');
const tokensJson = JSON.parse(fs.readFileSync(tokensJsonPath, 'utf8'));

const issues = [];
const lines = uiCss.split('\n');

const ALLOWED_BARE_RADII = new Set(['0', '0px', '50%', '2px', '11px']);

lines.forEach((rawLine, idx) => {
  const lineNo = idx + 1;
  const line = rawLine.replace(/\/\*.*?\*\//g, '');
  if (!line.trim()) return;

  // 1. 禁止斜体
  if (/font-style\s*:\s*italic/i.test(line)) {
    issues.push(`ui.css:${lineNo} 违反零斜体铁律: ${rawLine.trim()}`);
  }

  // 2. 禁止杂字重 (非 400 / 500 / 600)
  const fwMatch = line.match(/font-weight\s*:\s*(\d+)/) || line.match(/font\s*:\s*(\d{3})\s+/);
  if (fwMatch) {
    const w = Number(fwMatch[1]);
    if (![400, 500, 600].includes(w)) {
      issues.push(`ui.css:${lineNo} 使用了封闭字重之外的杂档 (${w})，只允许 400/500/600: ${rawLine.trim()}`);
    }
  }

  // 3. 禁止硬编码 hex 色值（排除选择器 ID 和 mask-image 的 #000）
  const declPart = line.includes('{') ? line.slice(line.indexOf('{')) : line;
  if (!/mask-image/i.test(declPart)) {
    const hexMatches = declPart.match(/#[0-9a-fA-F]{3,8}\b/g);
    if (hexMatches) {
      issues.push(`ui.css:${lineNo} 存在未走 Token 的硬编码色值 (${hexMatches.join(', ')}): ${rawLine.trim()}`);
    }
  }

  // 4. 禁止裸 px border-radius（必须走 var(--ds-radius-*) 或白名单值）
  const radMatches = [...line.matchAll(/border-radius\s*:\s*([^;!}]+)/g)];
  for (const m of radMatches) {
    const val = m[1].trim();
    if (val.includes('var(') || val.includes('calc(')) continue;
    const parts = val.split(/\s+/);
    const bad = parts.filter(p => !ALLOWED_BARE_RADII.has(p));
    if (bad.length > 0) {
      issues.push(`ui.css:${lineNo} 存在未走 --ds-radius-* 的裸圆角 (${val}): ${rawLine.trim()}`);
    }
  }
});

// 5. 校验 tokens.json 与 tokens.css 核心色值一致
const checkPairs = [
  ['--ds-bg', tokensJson.color.light.bg.$value],
  ['--ds-surface', tokensJson.color.light.surface.$value],
  ['--ds-ink-reading', tokensJson.color.light.inkReading?.$value],
  ['--ds-accent', tokensJson.color.light.accent.$value],
  ['--ds-radius-lg', tokensJson.radius.lg.$value],
  ['--ds-radius-md', tokensJson.radius.md.$value],
  ['--ds-radius-sm', tokensJson.radius.sm.$value]
];
if (!tokensJson.color.dark.inkReading?.$value) {
  issues.push('tokens.json 缺少深色 color.dark.inkReading，请运行 node build-tokens-json.mjs');
}
for (const [cssVar, expected] of checkPairs) {
  const re = new RegExp(`${cssVar}\\s*:\\s*${expected.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
  if (!re.test(tokensCss)) {
    issues.push(`tokens.css 与 tokens.json 不一致: ${cssVar} 期望 ${expected}`);
  }
}

// 6. v1.1：设计层硬规则（redesign-layer.css）
//    - 禁止 transition: all
//    - 禁止斜体
//    - 底栏按钮 / 列表图标禁止用 rgba 半透明色或 opacity 压暗（线性图标交点会二次叠加）
const layerPath = path.resolve(here, './showcase/redesign-layer.css');
if (fs.existsSync(layerPath)) {
  const layer = fs.readFileSync(layerPath, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  if (/transition\s*:\s*all\b/.test(layer)) issues.push('redesign-layer.css 出现 transition: all');
  if (/font-style\s*:\s*italic/.test(layer)) issues.push('redesign-layer.css 出现斜体');
  for (const m of layer.matchAll(/([^{}]+)\{([^}]*)\}/g)) {
    const sel = m[1].trim();
    const body = m[2];
    const isIconish = /#nxNav button(?![^,]*(::|svg|span))|\.ac-icon|\.row-chev/.test(sel) && !/:active|indicator/.test(sel);
    if (isIconish) {
      if (/(^|;)\s*color\s*:\s*rgba\(/.test(body)) issues.push(`图标/底栏使用半透明 color（会产生交点亮斑）: ${sel.slice(0, 90)}`);
      const op = body.match(/(^|;)\s*opacity\s*:\s*([\d.]+)/);
      if (op && Number(op[2]) > 0 && Number(op[2]) < 1) issues.push(`图标使用 opacity ${op[2]} 压暗（应改不透明实色 token）: ${sel.slice(0, 90)}`);
    }
    const isGreenForbidden = /\.m-rec-utt-name|\.m-artifact-library-link|\.m-chat-pending-spin|\.m-pd-me-mark/.test(sel);
    if (isGreenForbidden && /--ds-(?:accent|brand|listen-dot|listen-glow)\b/.test(body)) {
      issues.push(`违反绿色职责锁（非聆听语义组件禁止引用绿色 token）: ${sel.slice(0, 90)}`);
    }
  }
}

if (issues.length > 0) {
  console.error(`❌ Hemory DS Lint 失败，发现 ${issues.length} 处规范漂移：\n`);
  issues.forEach(i => console.error('  - ' + i));
  process.exit(1);
}

console.log('✅ Hemory Next Design System v1.2 Lint 通过（0 违规：零裸色值 · 零杂字重 · 零斜体 · 圆角闭环 · 绿色职责锁 · tokens.json 同步）');
