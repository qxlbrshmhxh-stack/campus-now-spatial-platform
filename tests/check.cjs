'use strict';

const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { readFileSync, readdirSync, existsSync } = require('node:fs');
const { join, resolve } = require('node:path');

const root = resolve(__dirname, '..');
for (const directory of ['demo-backend', 'web-demo', 'miniprogram', 'tests']) {
  const base = join(root, directory);
  for (const file of readdirSync(base, { recursive: true, withFileTypes: true })) {
    if (!file.isFile() || !/\.(?:c?js|json)$/.test(file.name)) continue;
    const filename = join(file.parentPath, file.name);
    if (file.name.endsWith('.json')) JSON.parse(readFileSync(filename, 'utf8'));
    else {
      const result = spawnSync(process.execPath, ['--check', filename], { stdio: 'inherit' });
      assert.equal(result.status, 0, 'JavaScript syntax: ' + filename);
    }
  }
}

const project = require('../project.config.json');
assert.equal(project.appid, 'touristappid');
const mini = join(root, project.miniprogramRoot);
const manifest = require(join(mini, 'app.json'));
for (const route of manifest.pages) {
  for (const extension of ['.js', '.wxml']) assert(existsSync(join(mini, route + extension)));
  const wxml = readFileSync(join(mini, route + '.wxml'), 'utf8');
  const openTags = [];
  for (const [, slash, tag, attributes] of wxml.matchAll(/<(\/?)([a-z][\w-]*)\b((?:[^>"']|"[^"]*"|'[^']*')*)>/g)) {
    if (slash) assert.equal(openTags.pop(), tag);
    else if (!attributes.trimEnd().endsWith('/')) openTags.push(tag);
  }
  assert.deepEqual(openTags, [], 'WXML tag nesting: ' + route);
}
JSON.parse(readFileSync(join(root, 'demo-data/campus.json'), 'utf8'));
console.log('JavaScript, JSON, and Mini Program route and template structure checked.');
