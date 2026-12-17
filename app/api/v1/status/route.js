import { NextResponse } from 'next/server';
import { query } from '../../../../infra/database';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const updatedAt = new Date().toISOString();
    const databaseName = process.env.POSTGRES_DB;

    const [versionResult, maxConnectionsResult, openedConnectionsResult] =
      await Promise.all([
        query('SHOW server_version;'),
        query('SHOW max_connections;'),
        query({
          text: 'SELECT count(*)::int AS opened_connections FROM pg_stat_activity WHERE datname = $1;',
          values: [databaseName],
        }),
      ]);

    const databaseVersion = versionResult.rows[0].server_version.split(' ')[0];
    const maxConnections = Number.parseInt(
      maxConnectionsResult.rows[0].max_connections,
      10,
    );
    const openedConnections =
      openedConnectionsResult.rows[0].opened_connections;

    return NextResponse.json(
      {
        updated_at: updatedAt,
        dependencies: {
          database: {
            version: databaseVersion,
            max_connections: maxConnections,
            opened_connections: openedConnections,
          },
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error('Error fetching database status:', error);
    return NextResponse.json(
      { error: 'Erro ao consultar o status do banco de dados.' },
      { status: 500 },
    );
  }
}
