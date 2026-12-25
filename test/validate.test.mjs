import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { parseFrontmatter, validateRepo } from '../scripts/validate.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));

const skillMd = ({ name = 'demo', description = 'Use when demoing.', license = 'MIT', compatibility = 'Node.js >=18', metadata = true } = {}) =>
  ['---', `name: ${name}`, `description: "${description}"`, `license: ${license}`, `compatibility: "${compatibility}"`, ...(metadata ? ['metadata:', '  author: x'] : []), '---', '', '# Demo', ''].join('\n');

const fixture = (files) => {
  const root = mkdtempSync(join(tmpdir(), 'skill-validate-'));
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(join(root, path, '..'), { recursive: true });
    writeFileSync(join(root, path), content);
  }
  return root;
};

const marketplace = (plugins) => JSON.stringify({ name: 'x', plugins });

const withFixture = (files, fn) => {
  const root = fixture(files);
  try {
    fn(validateRepo(root));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
};

test('o próprio repositório é válido', () => {
  const { skills, errors } = validateRepo(ROOT);
  assert.deepEqual(errors, []);
  assert.deepEqual(skills, ['prototype-reskin']);
});

test('frontmatter é lido; arquivo sem frontmatter retorna null', () => {
  assert.equal(parseFrontmatter(skillMd()).name, 'demo');
  assert.equal(parseFrontmatter('# sem frontmatter'), null);
});

test('skill e marketplace consistentes passam', () => {
  withFixture({ 'skills/demo/SKILL.md': skillMd(), '.claude-plugin/marketplace.json': marketplace([{ name: 'demo', source: './skills/demo' }]) }, ({ errors }) => {
    assert.deepEqual(errors, []);
  });
});

test('name diferente da pasta, fora de kebab-case e campo ausente são acusados', () => {
  withFixture({ 'skills/demo/SKILL.md': skillMd({ name: 'Outro_Nome', license: '' }), '.claude-plugin/marketplace.json': marketplace([{ name: 'demo', source: './skills/demo' }]) }, ({ errors }) => {
    assert.ok(errors.some((e) => /difere do nome da pasta/.test(e)));
    assert.ok(errors.some((e) => /kebab-case/.test(e)));
    assert.ok(errors.some((e) => /"license" ausente/.test(e)));
  });
});

test('descrição longa demais e SKILL.md sem frontmatter são acusados', () => {
  withFixture({ 'skills/demo/SKILL.md': skillMd({ description: 'x'.repeat(1025) }), 'skills/vazia/SKILL.md': '# nada', '.claude-plugin/marketplace.json': marketplace([{ name: 'demo', source: './skills/demo' }, { name: 'vazia', source: './skills/vazia' }]) }, ({ errors }) => {
    assert.ok(errors.some((e) => /passa de 1024/.test(e)));
    assert.ok(errors.some((e) => /vazia: SKILL.md sem frontmatter/.test(e)));
  });
});

test('marketplace ausente, inválido, com source quebrado ou sem a skill é acusado', () => {
  withFixture({ 'skills/demo/SKILL.md': skillMd() }, ({ errors }) => assert.ok(errors.some((e) => /marketplace.json ausente/.test(e))));
  withFixture({ 'skills/demo/SKILL.md': skillMd(), '.claude-plugin/marketplace.json': '{ quebrado' }, ({ errors }) => assert.ok(errors.some((e) => /marketplace.json inválido/.test(e))));
  withFixture({ 'skills/demo/SKILL.md': skillMd(), '.claude-plugin/marketplace.json': marketplace([{ name: 'fantasma', source: './skills/fantasma' }]) }, ({ errors }) => {
    assert.ok(errors.some((e) => /"fantasma" aponta para/.test(e)));
    assert.ok(errors.some((e) => /skill "demo" não está listada/.test(e)));
  });
});

test('repositório sem skills é acusado', () => {
  withFixture({ '.claude-plugin/marketplace.json': marketplace([]) }, ({ errors }) => assert.ok(errors.some((e) => /nenhuma skill/.test(e))));
});

test('metadata ausente e name/compatibility longos demais são acusados', () => {
  withFixture({ 'skills/demo/SKILL.md': skillMd({ metadata: false, compatibility: 'c'.repeat(501) }), '.claude-plugin/marketplace.json': marketplace([{ name: 'demo', source: './skills/demo' }]) }, ({ errors }) => {
    assert.ok(errors.some((e) => /"metadata" ausente/.test(e)));
    assert.ok(errors.some((e) => /"compatibility" passa de 500/.test(e)));
  });
  const long = 'a'.repeat(65);
  withFixture({ [`skills/${long}/SKILL.md`]: skillMd({ name: long }), '.claude-plugin/marketplace.json': marketplace([{ name: long, source: `./skills/${long}` }]) }, ({ errors }) => {
    assert.ok(errors.some((e) => /"name" passa de 64/.test(e)));
  });
});
