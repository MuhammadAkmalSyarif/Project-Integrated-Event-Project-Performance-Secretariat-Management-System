import pg from 'pg';

const { Pool } = pg;

let pool;
function getPool() {
  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false },
      max: 3,
      idleTimeoutMillis: 10000,
      connectionTimeoutMillis: 10000,
    });
  }
  return pool;
}

const TABLE_DDL = `
  CREATE TABLE IF NOT EXISTS app_state (
    key TEXT PRIMARY KEY,
    value JSONB NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )
`;

function getItemKey(item) {
  if (item && typeof item === 'object' && item.id !== undefined && item.id !== null) {
    return `id:${String(item.id)}`;
  }
  if (typeof item === 'string' || typeof item === 'number') {
    return `val:${String(item)}`;
  }
  return null;
}

function mergeArrayWithServer(serverArr, clientArr, deletedIds = []) {
  const deletedSet = new Set((Array.isArray(deletedIds) ? deletedIds : []).map(String));
  const clientKeys = new Set();
  const result = [];

  for (const item of clientArr) {
    const k = getItemKey(item);
    if (k) clientKeys.add(k);
    result.push(item);
  }

  for (const serverItem of serverArr) {
    const k = getItemKey(serverItem);
    const rawId =
      serverItem && typeof serverItem === 'object' && serverItem.id !== undefined && serverItem.id !== null
        ? String(serverItem.id)
        : typeof serverItem === 'string' || typeof serverItem === 'number'
          ? String(serverItem)
          : null;

    if (k && !clientKeys.has(k) && (!rawId || !deletedSet.has(rawId)) && !deletedSet.has(k)) {
      result.push(serverItem);
    }
  }

  return result;
}

async function ensureTable(db) {
  await db.query(TABLE_DDL);
}

export default async function handler(req, res) {
  if (!process.env.DATABASE_URL) {
    return res.status(500).json({ error: 'DATABASE_URL is not configured' });
  }

  const db = getPool();

  try {
    if (req.method === 'GET') {
      const key = typeof req.query?.key === 'string' ? req.query.key : '';
      if (!key) {
        return res.status(400).json({ error: 'key is required' });
      }

      try {
        const { rows } = await db.query(
          'SELECT value, updated_at FROM app_state WHERE key = $1',
          [key]
        );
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
          await ensureTable(db);
          return res.status(200).json({ found: false });
        }
        throw queryErr;
      }
    }

    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      const { key, value, baseUpdatedAt, deletedIds } = body || {};
      if (!key || value === undefined) {
        return res.status(400).json({ error: 'key and value are required' });
      }

      const client = await db.connect();
      try {
        await client.query('BEGIN');

        let existingRows;
        try {
          const result = await client.query(
            'SELECT value, updated_at FROM app_state WHERE key = $1 FOR UPDATE',
            [key]
          );
          existingRows = result.rows;
        } catch (queryErr) {
          if (queryErr?.code === '42P01') {
            await client.query('ROLLBACK');
            await ensureTable(db);
            await client.query('BEGIN');
            const result = await client.query(
              'SELECT value, updated_at FROM app_state WHERE key = $1 FOR UPDATE',
              [key]
            );
            existingRows = result.rows;
          } else {
            throw queryErr;
          }
        }

        if (existingRows.length > 0) {
          const serverValue = existingRows[0].value;
          const serverUpdatedAt = existingRows[0].updated_at;
          const serverTime = new Date(serverUpdatedAt).getTime();
          const clientTime = baseUpdatedAt ? new Date(baseUpdatedAt).getTime() : NaN;

          if (!baseUpdatedAt || Number.isNaN(clientTime) || clientTime !== serverTime) {
            await client.query('ROLLBACK');
            return res.status(409).json({
              error: 'Conflict: data on server has been updated by another device',
              conflict: true,
              serverValue,
              updatedAt: serverUpdatedAt,
            });
          }

          const finalValue =
            Array.isArray(serverValue) && Array.isArray(value)
              ? mergeArrayWithServer(serverValue, value, deletedIds)
              : value;

          const { rows: updatedRows } = await client.query(
            'UPDATE app_state SET value = $2::jsonb, updated_at = NOW() WHERE key = $1 RETURNING updated_at',
            [key, JSON.stringify(finalValue)]
          );
          await client.query('COMMIT');
          return res.status(200).json({
            ok: true,
            value: finalValue,
            updatedAt: updatedRows[0].updated_at,
          });
        }

        const { rows: insertedRows } = await client.query(
          'INSERT INTO app_state (key, value, updated_at) VALUES ($1, $2::jsonb, NOW()) RETURNING updated_at',
          [key, JSON.stringify(value)]
        );
        await client.query('COMMIT');
        return res.status(200).json({
          ok: true,
          value,
          updatedAt: insertedRows[0].updated_at,
        });
      } catch (txErr) {
        await client.query('ROLLBACK').catch(() => {});
        throw txErr;
      } finally {
        client.release();
      }
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    return res.status(500).json({ error: err?.message || 'Internal server error' });
  }
}
