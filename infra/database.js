import { Pool } from 'pg';

function getSslConfig(connectionString) {
  if (!connectionString) {
    const host = process.env.POSTGRES_HOST || 'localhost';
    const isLocal = host === 'localhost' || host === '127.0.0.1';
    return isLocal ? false : { rejectUnauthorized: false };
  }

  try {
    const { hostname, searchParams } = new URL(connectionString);
    const sslMode = searchParams.get('sslmode');

    if (sslMode === 'disable') {
      return false;
    }

    if (hostname === 'localhost' || hostname === '127.0.0.1') {
      return sslMode === 'require' ? { rejectUnauthorized: false } : false;
    }

    return { rejectUnauthorized: false };
  } catch {
    return { rejectUnauthorized: false };
  }
}

function getPoolConfig() {
  const connectionString = process.env.DATABASE_URL;

  if (connectionString) {
    return {
      connectionString,
      ssl: getSslConfig(connectionString),
    };
  }

  return {
    host: process.env.POSTGRES_HOST,
    port: Number.parseInt(process.env.POSTGRES_PORT || '5432', 10),
    user: process.env.POSTGRES_USER,
    database: process.env.POSTGRES_DB,
    password: process.env.POSTGRES_PASSWORD,
    ssl: getSslConfig(),
  };
}

const pool = new Pool(getPoolConfig());

export async function query(queryObject) {
  return pool.query(queryObject);
}
