import 'dotenv/config';
import { createClient } from '@libsql/client';
import { readFileSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const url = process.env.TURSO_DATABASE_URL;
const authToken = process.env.TURSO_AUTH_TOKEN;

if (!url || !authToken) {
  console.error('Missing TURSO_DATABASE_URL or TURSO_AUTH_TOKEN in .env');
  process.exit(1);
}

const client = createClient({ url, authToken });

const sql = readFileSync(path.join(__dirname, 'migrations/20260807114037_init/migration.sql'), 'utf-8');

const statements = sql
  .split(';')
  .map(s => s.trim())
  .filter(s => s.length > 0);

async function main() {
  console.log(`Pushing schema to Turso (${statements.length} statements)...`);

  for (const stmt of statements) {
    try {
      await client.execute(stmt);
      console.log('  ✓', stmt.substring(0, 60).replace(/\n/g, ' ') + '...');
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      if (msg.includes('already exists')) {
        console.log('  ⊘ Already exists, skipping');
      } else {
        console.error('  ✗ Error:', msg);
      }
    }
  }

  console.log('\nSchema pushed. Now run: npx tsx prisma/seed.ts');
  client.close();
}

main();
