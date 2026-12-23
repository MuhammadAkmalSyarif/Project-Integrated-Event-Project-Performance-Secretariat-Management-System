import { neon } from '@neondatabase/serverless';

export default async function handler(req, res) {
  if (!process.env.DATABASE_URL) {
    return res.status(500).json({ error: 'DATABASE_URL is not configured' });
  }

  const sql = neon(process.env.DATABASE_URL);

  try {
    if (req.method === 'GET') {
      const key = typeof req.query?.key === 'string' ? req.query.key : '';
      if (!key) {
        return res.status(400).json({ error: 'key is required' });
      }

      try {
        const rows = await sql`SELECT value, updated_at FROM app_state WHERE key = ${key}`;
        if (rows.length === 0) {
          return res.status(200).json({ found: false });
        }

        return res.status(200).json({
          found: true,
          value: rows[0].value,
          updatedAt: rows[0].updated_at,
        });
      } catch (queryErr) {
        if (queryErr?.code === '42P01') {
          await sql`
            CREATE TABLE IF NOT EXISTS app_state (
              key TEXT PRIMARY KEY,
              value JSONB NOT NULL,
              updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
            )
          `;
          return res.status(200).json({ found: false });
        }
        throw queryErr;
      }
    }

    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      const { key, value } = body || {};
      if (!key || value === undefined) {
        return res.status(400).json({ error: 'key and value are required' });
      }

      const jsonValue = JSON.stringify(value);
      try {
        await sql`
          INSERT INTO app_state (key, value, updated_at)
          VALUES (${key}, ${jsonValue}::jsonb, NOW())
          ON CONFLICT (key)
          DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()
        `;
      } catch (queryErr) {
        if (queryErr?.code === '42P01') {
          await sql`
            CREATE TABLE IF NOT EXISTS app_state (
              key TEXT PRIMARY KEY,
              value JSONB NOT NULL,
              updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
            )
          `;
          await sql`
            INSERT INTO app_state (key, value, updated_at)
            VALUES (${key}, ${jsonValue}::jsonb, NOW())
            ON CONFLICT (key)
            DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()
          `;
        } else {
          throw queryErr;
        }
      }

      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    return res.status(500).json({ error: err?.message || 'Internal server error' });
  }
}
