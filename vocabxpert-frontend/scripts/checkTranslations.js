/**
 * Confere se todo texto do app existe em todos os idiomas: `npm run i18n:check`.
 * O `npm start` roda a mesma conferência e só avisa.
 *
 * O português é a referência. O que faltar em outro idioma aparece em inglês no app.
 */
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

const ROOT = path.join(__dirname, '..');
const LOCALES_DIR = path.join(ROOT, 'src/i18n/locales');
const REFERENCE = 'pt';
const BRAND = 'VocabXpert';
const MAX_SHOWN = 10;

// O Hermes não tem Intl.PluralRules, então o i18next só usa _one e _other (e _zero).
const PLURALS = ['zero', 'one', 'other'];
const isRequired = (key) => !key.endsWith('_many');

function flatten(node, prefix = '', result = {}) {
  for (const [key, value] of Object.entries(node)) {
    if (typeof value === 'object') flatten(value, `${prefix}${key}.`, result);
    else result[prefix + key] = value;
  }
  return result;
}

function readLocales() {
  return Object.fromEntries(
    fs.readdirSync(LOCALES_DIR).map((file) => [
      path.basename(file, '.json'),
      flatten(JSON.parse(fs.readFileSync(path.join(LOCALES_DIR, file), 'utf8'))),
    ])
  );
}

const placeholders = (text) => (text.match(/{{\w+}}/g) ?? []).sort().join();

function checkLocales(locales) {
  const reference = locales[REFERENCE];
  const problems = [];

  for (const [language, texts] of Object.entries(locales)) {
    for (const key of Object.keys(reference).filter(isRequired)) {
      if (!texts[key]?.trim()) {
        problems.push(`${language}: falta "${key}"`);
      } else if (placeholders(texts[key]) !== placeholders(reference[key])) {
        problems.push(`${language}: "${key}" não tem os mesmos {{campos}} do português`);
      }
    }
  }

  // Sobras nos outros idiomas não aparecem para ninguém; as do inglês indicam texto novo sem português.
  for (const key of Object.keys(locales.en).filter(isRequired)) {
    if (!(key in reference)) problems.push(`${REFERENCE}: falta "${key}", que existe em en`);
  }
  return problems;
}

function listSources(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) return listSources(file);
    return /\.tsx?$/.test(entry.name) ? [file] : [];
  });
}

/** Procura chaves que não existem e textos escritos direto na tela. */
function checkSources(reference) {
  const namespaces = new Set(Object.keys(reference).map((key) => key.split('.')[0]));
  const keys = Object.keys(reference);
  const exists = (key) =>
    key in reference ||
    PLURALS.some((plural) => `${key}_${plural}` in reference) ||
    keys.some((known) => known.startsWith(`${key}.`));
  const problems = [];

  for (const file of ['src', 'app'].flatMap((name) => listSources(path.join(ROOT, name)))) {
    const source = ts.createSourceFile(
      file,
      fs.readFileSync(file, 'utf8'),
      ts.ScriptTarget.Latest,
      true,
      file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS
    );

    const report = (node, message) => {
      const { line } = source.getLineAndCharacterOfPosition(node.getStart());
      problems.push(`${path.relative(ROOT, file)}:${line + 1}: ${message}`);
    };

    const visit = (node) => {
      if (ts.isStringLiteral(node) && !ts.isImportDeclaration(node.parent)) {
        const isKey = /^\w+(\.\w+)+$/.test(node.text) && namespaces.has(node.text.split('.')[0]);
        if (isKey && !exists(node.text)) report(node, `a chave "${node.text}" não existe`);
      } else if (ts.isJsxText(node)) {
        const text = node.text.trim();
        if (/\p{L}{2}/u.test(text) && text !== BRAND) report(node, `texto sem tradução: "${text}"`);
      }
      ts.forEachChild(node, visit);
    };
    visit(source);
  }
  return problems;
}

function findProblems() {
  const locales = readLocales();
  return [...checkLocales(locales), ...checkSources(locales[REFERENCE])];
}

/** Aviso curto para o `npm start`. */
function warnAboutTranslations() {
  const problems = findProblems();
  if (problems.length === 0) return;

  console.warn(`\nTraduções incompletas (${problems.length}):`);
  problems.slice(0, MAX_SHOWN).forEach((problem) => console.warn(`  ${problem}`));
  if (problems.length > MAX_SHOWN) console.warn('  Lista completa: npm run i18n:check');
  console.warn('');
}

module.exports = { warnAboutTranslations };

if (require.main === module) {
  const problems = findProblems();
  problems.forEach((problem) => console.error(problem));
  console.log(
    problems.length === 0
      ? 'Todos os textos estão traduzidos em todos os idiomas.'
      : `\n${problems.length} problema(s) de tradução.`
  );
  process.exitCode = problems.length === 0 ? 0 : 1;
}
