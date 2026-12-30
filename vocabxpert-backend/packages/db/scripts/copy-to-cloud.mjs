/**
 * Copia todos os dados do banco local para um banco novo na nuvem.
 *
 * - O banco local é aberto só para leitura: nada é alterado nem apagado nele.
 * - O banco de destino precisa estar vazio, para não misturar nem repetir dados.
 * - A cópia é uma transação só: se algo falhar, o destino continua vazio.
 *
 * Uso: `pnpm db:copy-to-cloud`, em vocabxpert-backend. O endereço do banco novo
 * é pedido na hora, não aparece na tela e não é salvo.
 */
import { spawnSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { createInterface } from "node:readline";
import { Writable } from "node:stream";
import { fileURLToPath } from "node:url";
import { config as loadEnv } from "dotenv";
import pg from "pg";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const BATCH_SIZE = 500;

/** Um problema que a pessoa pode resolver: mostra só a mensagem. */
class UserError extends Error {}

const quote = (name) => `"${name.replaceAll('"', '""')}"`;

function askHidden(question) {
  if (!process.stdin.isTTY) {
    throw new UserError("Rode este comando direto no terminal.");
  }

  return new Promise((done) => {
    process.stdout.write(question);
    const silent = new Writable({ write: (_chunk, _encoding, next) => next() });
    const input = createInterface({ input: process.stdin, output: silent, terminal: true });

    input.on("SIGINT", () => {
      process.stdout.write("\nCancelado.\n");
      process.exit(1);
    });
    input.question("", (answer) => {
      input.close();
      process.stdout.write("\n");
      done(answer);
    });
  });
}

function parseTarget(answer) {
  // Aceita também o comando inteiro que o Neon oferece: psql 'postgresql://...'
  const address = /postgres(?:ql)?:\/\/[^\s'"]+/.exec(answer)?.[0];

  if (!address) {
    throw new UserError("Isso não parece um endereço de banco. Ele começa com postgresql://");
  }

  const url = new URL(address);
  // Migrações e cópia usam a conexão direta do Neon, sem o "-pooler".
  if (url.hostname.endsWith(".neon.tech")) {
    url.hostname = url.hostname.replace("-pooler.", ".");
  }
  // O driver já confere o certificado; assim ele não imprime um aviso sobre "require".
  if (url.searchParams.get("sslmode") === "require") {
    url.searchParams.set("sslmode", "verify-full");
  }

  return url;
}

function migrate(connectionString) {
  const result = spawnSync(
    process.execPath,
    [
      resolve(root, "node_modules/prisma/build/index.js"),
      "migrate",
      "deploy",
      "--config",
      "prisma.config.ts",
    ],
    {
      cwd: root,
      env: { ...process.env, DATABASE_URL: connectionString },
      encoding: "utf8",
    }
  );

  if (result.status !== 0) {
    console.error(result.stdout, result.stderr);
    throw new UserError("Não foi possível criar as tabelas no banco novo.");
  }
}

async function readTables(client) {
  const { rows } = await client.query(`
    SELECT table_name, array_agg(column_name::text ORDER BY column_name) AS columns
    FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name <> '_prisma_migrations'
    GROUP BY table_name
    ORDER BY table_name`);

  return new Map(rows.map((row) => [row.table_name, row.columns]));
}

async function readForeignKeys(client) {
  const { rows } = await client.query(`
    SELECT c.conname AS name,
           c.conrelid::regclass::text AS "table",
           pg_get_constraintdef(c.oid) AS definition
    FROM pg_constraint c
    WHERE c.contype = 'f' AND c.connamespace = 'public'::regnamespace`);

  return rows;
}

async function count(client, table) {
  const { rows } = await client.query(`SELECT count(*)::int AS total FROM ${quote(table)}`);
  return rows[0].total;
}

function checkSameStructure(source, target) {
  for (const [table, columns] of target) {
    if (source.get(table)?.join() !== columns.join()) {
      throw new UserError(
        `A tabela ${table} do banco local está em outra versão. Rode "git pull" e "pnpm db:deploy" e tente de novo.`
      );
    }
  }
}

async function copyTable(source, target, table, columns) {
  const names = columns.map(quote).join(", ");

  await source.query(
    `DECLARE copy_rows NO SCROLL CURSOR FOR SELECT to_jsonb(t)::text AS row FROM ${quote(table)} t`
  );

  for (;;) {
    const { rows } = await source.query(`FETCH ${BATCH_SIZE} FROM copy_rows`);
    if (rows.length === 0) break;

    await target.query(
      `INSERT INTO ${quote(table)} (${names})
       SELECT ${names} FROM jsonb_populate_recordset(NULL::${quote(table)}, $1::jsonb)`,
      [`[${rows.map(({ row }) => row).join(",")}]`]
    );
  }

  await source.query("CLOSE copy_rows");
}

async function main() {
  loadEnv({ path: resolve(root, ".env"), quiet: true });

  const localAddress = process.env.DATABASE_URL;
  if (!localAddress) throw new UserError("Falta DATABASE_URL em vocabxpert-backend/.env.");

  const targetUrl = parseTarget(
    await askHidden("Cole o endereço do banco novo (ele não aparece na tela) e aperte Enter: ")
  );
  const localUrl = new URL(localAddress);

  if (localUrl.host === targetUrl.host && localUrl.pathname === targetUrl.pathname) {
    throw new UserError("Esse é o banco local. Cole o endereço do banco novo.");
  }

  const source = new pg.Client({
    connectionString: localAddress,
    options: "-c default_transaction_read_only=on",
  });
  const target = new pg.Client({ connectionString: targetUrl.href });

  try {
    await source.connect().catch((error) => {
      throw new UserError(`O banco local não respondeu: ${error.message || error.code}`);
    });
    await target.connect().catch((error) => {
      throw new UserError(`O banco novo não respondeu: ${error.message || error.code}`);
    });

    console.log("Criando as tabelas no banco novo...");
    migrate(targetUrl.href);

    await source.query("BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY");
    await target.query("BEGIN");

    const tables = await readTables(target);
    checkSameStructure(await readTables(source), tables);

    await target.query(
      `LOCK TABLE ${[...tables.keys()].map(quote).join(", ")} IN ACCESS EXCLUSIVE MODE`
    );

    for (const table of tables.keys()) {
      if ((await count(target, table)) > 0) {
        throw new UserError(
          `O banco novo já tem dados (tabela ${table}). Use um banco vazio, para não misturar.`
        );
      }
    }

    // User e UserLearningLanguage apontam um para o outro, então nenhuma ordem de
    // cópia serve. As ligações voltam no fim, e o banco confere todas as linhas.
    const foreignKeys = await readForeignKeys(target);

    for (const key of foreignKeys) {
      await target.query(`ALTER TABLE ${key.table} DROP CONSTRAINT ${quote(key.name)}`);
    }

    console.log("Copiando...");
    for (const [table, columns] of tables) {
      await copyTable(source, target, table, columns);

      const [before, after] = [await count(source, table), await count(target, table)];
      if (before !== after) {
        throw new Error(`${table}: ${before} linhas no banco local e ${after} no novo.`);
      }
      console.log(`  ${table}: ${after}`);
    }

    for (const key of foreignKeys) {
      await target.query(
        `ALTER TABLE ${key.table} ADD CONSTRAINT ${quote(key.name)} ${key.definition}`
      );
    }

    await target.query("COMMIT");
    await source.query("COMMIT");

    console.log("\nPronto! Tudo foi copiado, e o banco local continua igual.");
  } finally {
    // Sem COMMIT, fechar a conexão desfaz a cópia inteira.
    await Promise.allSettled([source.end(), target.end()]);
  }
}

main().catch((error) => {
  console.error(`\n${error instanceof UserError ? error.message : error.stack}`);
  console.error("Nenhuma linha foi copiada. O banco local continua igual.");
  process.exitCode = 1;
});
