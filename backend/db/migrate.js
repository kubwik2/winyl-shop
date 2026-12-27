import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pool } from '../src/config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const migrationsDir = path.join(__dirname, 'migrations');

async function runMigrations() {
  const client = await pool.connect();

  try {
    const files = (await fs.readdir(migrationsDir))
      .filter((file) => file.endsWith('.sql'))
      .sort();

    for (const file of files) {
      const sql = await fs.readFile(path.join(migrationsDir, file), 'utf-8');
      console.log(`Uruchamiam migrację: ${file}`);

      await client.query('BEGIN');
      await client.query(sql);
      await client.query('COMMIT');

      console.log(`Zakończono migrację: ${file}`);
    }

    console.log('Wszystkie migracje zostały wykonane pomyślnie.');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Błąd podczas wykonywania migracji:', err);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

runMigrations();
