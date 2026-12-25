#!/usr/bin/env node
// Valida as skills e o marketplace: roda no CI e localmente com `node scripts/validate.mjs`.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const SKILLS_DIR = join(ROOT, 'skills');
const REQUIRED = ['name', 'description', 'license', 'compatibility'];
const errors = [];

const parseFrontmatter = (content) => {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return null;
  const data = {};
  for (const line of match[1].split(/\r?\n/)) {
    const top = line.match(/^([a-zA-Z0-9_-]+):\s*(.*)$/);
    if (top) data[top[1]] = top[2].trim().replace(/^["']|["']$/g, '');
  }
  return data;
};

const skills = existsSync(SKILLS_DIR) ? readdirSync(SKILLS_DIR, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name) : [];
if (skills.length === 0) errors.push('nenhuma skill encontrada em skills/');

for (const dir of skills) {
  const file = join(SKILLS_DIR, dir, 'SKILL.md');
  if (!existsSync(file)) {
    errors.push(`${dir}: SKILL.md ausente`);
    continue;
  }
  const meta = parseFrontmatter(readFileSync(file, 'utf-8'));
  if (!meta) {
    errors.push(`${dir}: SKILL.md sem frontmatter YAML`);
    continue;
  }
  for (const key of REQUIRED) if (!meta[key]) errors.push(`${dir}: campo "${key}" ausente no frontmatter`);
  if (meta.name && meta.name !== dir) errors.push(`${dir}: "name" (${meta.name}) difere do nome da pasta`);
  if (meta.name && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(meta.name)) errors.push(`${dir}: "name" deve ser kebab-case`);
  if (meta.description && meta.description.length > 1024) errors.push(`${dir}: "description" passa de 1024 caracteres`);
}

const marketplacePath = join(ROOT, '.claude-plugin', 'marketplace.json');
if (!existsSync(marketplacePath)) errors.push('.claude-plugin/marketplace.json ausente');
else {
  let marketplace = null;
  try {
    marketplace = JSON.parse(readFileSync(marketplacePath, 'utf-8'));
  } catch (err) {
    errors.push(`marketplace.json inválido: ${err.message}`);
  }
  const plugins = marketplace?.plugins ?? [];
  for (const plugin of plugins) {
    if (!existsSync(join(ROOT, plugin.source ?? '', 'SKILL.md'))) errors.push(`marketplace: plugin "${plugin.name}" aponta para "${plugin.source}" sem SKILL.md`);
  }
  for (const dir of skills) {
    if (!plugins.some((p) => p.name === dir)) errors.push(`marketplace: skill "${dir}" não está listada`);
  }
}

if (errors.length > 0) {
  for (const e of errors) console.error(`❌ ${e}`);
  process.exit(1);
}
console.log(`✅ ${skills.length} skill(s) válida(s): ${skills.join(', ')}`);
