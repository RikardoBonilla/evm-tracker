import { createServer as createHttpServer } from 'node:http';
import { createServer, Server, Socket } from 'node:net';

const LOCALHOST = '127.0.0.1';
const ANY_FREE_PORT = 0;
const HTTP_OK = 200;

export interface RunningService {
  url: string;
  close: () => Promise<void>;
}

export interface ReceivedRequest {
  method?: string;
  path?: string;
  body: unknown;
}

export interface FakeEvmService extends RunningService {
  /** What projects-service sent, in order. */
  requests: ReceivedRequest[];
}

function listen(server: Server): Promise<string> {
  return new Promise((resolve) => {
    server.listen(ANY_FREE_PORT, LOCALHOST, () => {
      const address = server.address();
      const port = typeof address === 'object' && address !== null ? address.port : ANY_FREE_PORT;
      resolve(`http://${LOCALHOST}:${port}`);
    });
  });
}

function closeServer(server: Server): Promise<void> {
  return new Promise((resolve) => server.close(() => resolve()));
}

/**
 * Stands in for evm-service: records each request and answers with what `respond` builds from its body.
 * The services share no code, so the tests talk to evm-service only through its HTTP contract.
 */
export async function startFakeEvmService(
  respond: (body: unknown) => unknown,
): Promise<FakeEvmService> {
  const requests: ReceivedRequest[] = [];
  const server = createHttpServer((req, res) => {
    let body = '';
    req.on('data', (chunk: Buffer) => (body += chunk.toString()));
    req.on('end', () => {
      const parsed: unknown = JSON.parse(body);
      requests.push({ method: req.method, path: req.url, body: parsed });
      res.writeHead(HTTP_OK, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(respond(parsed)));
    });
  });
  const url = await listen(server);
  return { url, requests, close: () => closeServer(server) };
}

/** A URL where nothing is listening: takes a free port and releases it at once. */
export async function unreachableUrl(): Promise<string> {
  const server = createServer();
  const url = await listen(server);
  await closeServer(server);
  return url;
}

/** Accepts connections and never answers, like an evm-service that hangs. */
export async function startSilentService(): Promise<RunningService> {
  const sockets = new Set<Socket>();
  const server = createServer((socket) => sockets.add(socket));
  const url = await listen(server);
  return {
    url,
    close: async () => {
      sockets.forEach((socket) => socket.destroy());
      await closeServer(server);
    },
  };
}
