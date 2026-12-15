#!/usr/bin/env node
// ============================================================================
//  infra/migrate.mjs · Migraciones de base de datos de Pan Comido
// ----------------------------------------------------------------------------
//  Aplica, en orden, los archivos .sql de database/migrations/ que todavía no
//  se aplicaron, y lleva el registro en la tabla schema_migrations.
//
//  ⚙️  OPT-IN: si database/migrations/ no tiene archivos .sql, termina sin
//     conectarse a la base. Mientras desarrollo no agregue migraciones, la
//     base queda exactamente como está.
//
//  Reglas que hace cumplir:
//    · Cada migración corre en su propia transacción (si falla, no queda nada
//      a medias y el deploy se corta).
//    · Una migración ya aplicada NO se puede modificar: si su contenido cambió,
//      falla y pide crear una migración nueva.
//    · Un candado (advisory lock) evita que dos deploys migren a la vez.
//
//  Uso (desde api/ en local y en CI, desde /app en la imagen Docker):
//    node ../infra/migrate.mjs            aplica las pendientes
//    node ../infra/migrate.mjs --estado   solo muestra qué falta (no cambia nada)
//
//  Conexión: variables PGHOST, PGPORT, PGUSER, PGPASSWORD, PGDATABASE (las
//  mismas que usa la API). En local se leen del .env de la raíz si existe.
// ============================================================================

import { createRequire } from 'node:module';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const DIR = process.env.MIGRATIONS_DIR || path.resolve(AQUI, '../database/migrations');
const SOLO_ESTADO = process.argv.includes('--estado');
const CANDADO = 'pan-comido-migraciones';

const log = (m) => console.log(`[migraciones] ${m}`);
const error = (m) => console.error(`[migraciones] ❌ ${m}`);

// 1 · ¿Hay migraciones? Si no, no se toca la base.
const archivos = existsSync(DIR)
  ? readdirSync(DIR).filter((f) => /^\d.*\.sql$/i.test(f)).sort()
  : [];
if (archivos.length === 0) {
  log(`No hay migraciones en ${DIR}: no se toca la base.`);
  process.exit(0);
}

// 2 · Conexión (en local, con el .env de la raíz si existe)
const envLocal = path.resolve(AQUI, '../.env');
if (existsSync(envLocal)) process.loadEnvFile(envLocal);
const require = createRequire(path.join(process.cwd(), 'package.json'));
let pg;
try {
  pg = require('pg');
} catch {
  error('No se encontró el paquete "pg". Ejecutar desde api/ (local/CI) o /app (imagen).');
  process.exit(1);
}

const leer = (f) => readFileSync(path.join(DIR, f), 'utf8').replace(/\r\n/g, '\n');
const checksum = (sql) => createHash('sha256').update(sql).digest('hex');

const client = new pg.Client();
try {
  await client.connect();
  await client.query('SELECT pg_advisory_lock(hashtext($1))', [CANDADO]);
  const existe = (await client.query("SELECT to_regclass('schema_migrations') IS NOT NULL AS ok")).rows[0].ok;
  if (!existe && !SOLO_ESTADO) {
    await client.query(`
      CREATE TABLE schema_migrations (
        version    TEXT PRIMARY KEY,
        checksum   TEXT NOT NULL,
        applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )`);
  }

  const { rows } = existe
    ? await client.query('SELECT version, checksum FROM schema_migrations')
    : { rows: [] };
  const aplicadas = new Map(rows.map((r) => [r.version, r.checksum]));

  // 3 · Las ya aplicadas no se pueden haber modificado
  for (const f of archivos) {
    if (aplicadas.has(f) && aplicadas.get(f) !== checksum(leer(f))) {
      throw new Error(
        `"${f}" ya se aplicó y después se modificó. ` +
        'Una migración aplicada no se edita: creá una migración nueva con el cambio.',
      );
    }
  }
  for (const v of aplicadas.keys()) {
    if (!archivos.includes(v)) log(`⚠️  "${v}" figura como aplicada pero ya no está en ${DIR}.`);
  }

  const pendientes = archivos.filter((f) => !aplicadas.has(f));
  if (pendientes.length === 0) {
    log(`La base está al día (${aplicadas.size} migraciones aplicadas).`);
  } else if (SOLO_ESTADO) {
    log(`Pendientes (${pendientes.length}):`);
    for (const f of pendientes) log(`  · ${f}`);
  } else {
    // 4 · Aplicar las pendientes, cada una en su transacción
    for (const f of pendientes) {
      const sql = leer(f);
      const sinTransaccion = /^--\s*sin-transaccion/m.test(sql.split('\n')[0]);
      log(`→ ${f}${sinTransaccion ? ' (sin transacción)' : ''}`);
      try {
        if (!sinTransaccion) await client.query('BEGIN');
        await client.query(sql);
        await client.query('INSERT INTO schema_migrations (version, checksum) VALUES ($1, $2)', [f, checksum(sql)]);
        if (!sinTransaccion) await client.query('COMMIT');
      } catch (e) {
        if (!sinTransaccion) await client.query('ROLLBACK').catch(() => {});
        throw new Error(`Falló "${f}": ${e.message}. No se aplicó nada de esta migración.`);
      }
    }
    log(`✅ ${pendientes.length} migración(es) aplicada(s).`);
  }
} catch (e) {
  error(e.message);
  process.exitCode = 1;
} finally {
  await client.end().catch(() => {});
}
