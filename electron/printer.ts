import net from 'node:net';

export interface PrinterTarget {
  host: string;
  port: number;
}

export interface PrinterResult {
  ok: boolean;
  error?: string;
}

const CONNECT_TIMEOUT_MS = 4000;

function connect({ host, port }: PrinterTarget): Promise<net.Socket> {
  return new Promise((resolve, reject) => {
    const socket = net.createConnection({ host, port });
    socket.setTimeout(CONNECT_TIMEOUT_MS);
    socket.once('connect', () => {
      socket.setTimeout(0);
      resolve(socket);
    });
    socket.once('timeout', () => {
      socket.destroy();
      reject(new Error(`Connection to ${host}:${port} timed out`));
    });
    socket.once('error', (err) => {
      socket.destroy();
      reject(err);
    });
  });
}

export async function testConnection(target: PrinterTarget): Promise<PrinterResult> {
  try {
    const socket = await connect(target);
    socket.end();
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}

export async function sendZpl(opts: PrinterTarget & { zpl: string }): Promise<PrinterResult> {
  try {
    const socket = await connect(opts);
    await new Promise<void>((resolve, reject) => {
      socket.once('error', reject);
      socket.end(opts.zpl, () => resolve());
    });
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}
