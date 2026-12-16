/// <reference lib="webworker" />
// Web Worker wrapping zpl-renderer-js (WASM, ~8MB bundle) so rendering
// never blocks the UI thread.
import { ready } from 'zpl-renderer-js';

export interface RenderRequest {
  id: number;
  zpl: string;
  widthMm: number;
  heightMm: number;
  dpmm: number;
}

export interface RenderResponse {
  id: number;
  png?: string; // base64, no data: prefix
  error?: string;
}

self.onmessage = async (e: MessageEvent<RenderRequest>) => {
  const { id, zpl, widthMm, heightMm, dpmm } = e.data;
  try {
    const { api } = await ready;
    const png = await api.zplToBase64Async(zpl, widthMm, heightMm, dpmm);
    (self as unknown as Worker).postMessage({ id, png } satisfies RenderResponse);
  } catch (err) {
    (self as unknown as Worker).postMessage({
      id,
      error: err instanceof Error ? err.message : String(err),
    } satisfies RenderResponse);
  }
};
