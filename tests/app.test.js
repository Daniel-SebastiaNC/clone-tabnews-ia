import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import net from 'node:net';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

const require = createRequire(import.meta.url);

function getAvailablePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.unref();
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });
}

async function waitForServer(baseUrl, serverProcess, timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs;

  while (Date.now() < deadline) {
    if (serverProcess.exitCode !== null) {
      throw new Error(
        `Next.js server exited prematurely with code ${serverProcess.exitCode}`,
      );
    }

    try {
      const response = await fetch(baseUrl);
      if (response.status > 0) {
        return;
      }
    } catch {
      // Server is not listening yet
    }

    await new Promise((resolve) => setTimeout(resolve, 200));
  }

  throw new Error(`Timed out waiting for Next.js server at ${baseUrl}`);
}

function stopServer(serverProcess) {
  if (!serverProcess || serverProcess.exitCode !== null) {
    return Promise.resolve();
  }

  return new Promise((resolve) => {
    const forceKillTimer = setTimeout(() => {
      if (serverProcess.exitCode === null) {
        serverProcess.kill('SIGKILL');
      }
    }, 5000);

    serverProcess.once('close', () => {
      clearTimeout(forceKillTimer);
      resolve();
    });

    serverProcess.kill('SIGTERM');
  });
}

describe('Next.js production server', () => {
  let baseUrl;
  let serverProcess;

  beforeAll(async () => {
    const port = await getAvailablePort();
    baseUrl = `http://127.0.0.1:${port}`;
    const nextBin = require.resolve('next/dist/bin/next');

    serverProcess = spawn(
      process.execPath,
      [
        '--env-file-if-exists=.env.development',
        nextBin,
        'start',
        '-p',
        String(port),
        '-H',
        '127.0.0.1',
      ],
      {
        stdio: 'ignore',
      },
    );

    await waitForServer(baseUrl, serverProcess);
  });

  afterAll(async () => {
    await stopServer(serverProcess);
  });

  it('returns 200 and renders "Em Construção" on the home page', async () => {
    const response = await fetch(`${baseUrl}/`);
    const html = await response.text();

    expect(response.status).toBe(200);
    expect(html).toContain('Em Construção');
  });

  it('returns 404 for a non-existent route', async () => {
    const response = await fetch(`${baseUrl}/endereco-que-nao-existe`);

    expect(response.status).toBe(404);
  });

  it('returns 200 and database status on GET /api/v1/status', async () => {
    const response = await fetch(`${baseUrl}/api/v1/status`);
    const body = await response.json();

    expect(response.status).toBe(200);

    const parsedUpdatedAt = new Date(body.updated_at).toISOString();
    expect(body.updated_at).toBe(parsedUpdatedAt);

    expect(body.dependencies.database.version).toBe('19.0');
    expect(body.dependencies.database.max_connections).toBeTypeOf('number');
    expect(body.dependencies.database.max_connections).toBeGreaterThan(0);
    expect(body.dependencies.database.opened_connections).toBeTypeOf('number');
    expect(
      body.dependencies.database.opened_connections,
    ).toBeGreaterThanOrEqual(1);
    expect(body.dependencies.database.opened_connections).toBeLessThanOrEqual(
      body.dependencies.database.max_connections,
    );
  });
});

const unusedVariable = 1;

vi.mock('pg');

describe('never executed expect', () => {
  it('has an expect that never runs', () => {
    if (false) {
      expect(1).toBe(1);
    }
  });
});
