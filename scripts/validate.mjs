#!/usr/bin/env node
// Valida as skills e o marketplace: roda no CI e localmente com `node scripts/validate.mjs`.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const REQUIRED = ['name', 'description', 'license', 'compatibility'];
// Limites do formato agentskills.io.
const MAX = { name: 64, description: 1024, compatibility: 500 };

export const parseFrontmatter = (content) => {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return null;
  const data = {};
  for (const line of match[1].split(/\r?\n/)) {
    const top = line.match(/^([a-zA-Z0-9_-]+):\s*(.*)$/);
    if (top) data[top[1]] = top[2].trim().replace(/^["']|["']$/g, '');
  }
  return data;
};

const checkSkill = (root, dir, errors) => {
  const file = join(root, 'skills', dir, 'SKILL.md');
  if (!existsSync(file)) {
    errors.push(`${dir}: SKILL.md ausente`);
    return;
  }
  const meta = parseFrontmatter(readFileSync(file, 'utf-8'));
  if (!meta) {
    errors.push(`${dir}: SKILL.md sem frontmatter YAML`);
    return;
  }
  for (const key of REQUIRED) if (!meta[key]) errors.push(`${dir}: campo "${key}" ausente no frontmatter`);
  // `metadata` é um mapa (valor vazio na linha da chave): basta a chave existir.
  if (!('metadata' in meta)) errors.push(`${dir}: campo "metadata" ausente no frontmatter`);
  for (const [key, limit] of Object.entries(MAX)) {
    if (meta[key] && meta[key].length > limit) errors.push(`${dir}: "${key}" passa de ${limit} caracteres`);
  }
  if (meta.name && meta.name !== dir) errors.push(`${dir}: "name" (${meta.name}) difere do nome da pasta`);
  if (meta.name && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(meta.name)) errors.push(`${dir}: "name" deve ser kebab-case`);
};

const checkMarketplace = (root, skills, errors) => {
  const path = join(root, '.claude-plugin', 'marketplace.json');
  if (!existsSync(path)) {
    errors.push('.claude-plugin/marketplace.json ausente');
    return;
  }
  let marketplace;
  try {
    marketplace = JSON.parse(readFileSync(path, 'utf-8'));
  } catch (err) {
    errors.push(`marketplace.json inválido: ${err.message}`);
    return;
  }
  const plugins = Array.isArray(marketplace?.plugins) ? marketplace.plugins : [];
  for (const plugin of plugins) {
    if (!existsSync(join(root, plugin.source ?? '', 'SKILL.md'))) errors.push(`marketplace: plugin "${plugin.name}" aponta para "${plugin.source}" sem SKILL.md`);
  }
  for (const dir of skills) {
    if (!plugins.some((p) => p.name === dir)) errors.push(`marketplace: skill "${dir}" não está listada`);
  }
};

/** Valida todas as skills de `root/skills` e o marketplace do Claude Code. */
export const validateRepo = (root) => {
  const errors = [];
  const skillsDir = join(root, 'skills');
  const skills = existsSync(skillsDir) ? readdirSync(skillsDir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name) : [];
  if (skills.length === 0) errors.push('nenhuma skill encontrada em skills/');
  for (const dir of skills) checkSkill(root, dir, errors);
  checkMarketplace(root, skills, errors);
  return { skills, errors };
};

const isCli = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isCli) {
  const { skills, errors } = validateRepo(fileURLToPath(new URL('..', import.meta.url)));
  if (errors.length > 0) {
    for (const e of errors) process.stderr.write(`❌ ${e}\n`);
    process.exit(1);
  }
  process.stdout.write(`✅ ${skills.length} skill(s) válida(s): ${skills.join(', ')}\n`);
}
