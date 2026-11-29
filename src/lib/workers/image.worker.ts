/// <reference lib="webworker" />
import { runJob, type CanvasEnv } from "../image/pipeline";
import type { ImageJob } from "../image/types";

const env: CanvasEnv = {
  make: (w, h) => new OffscreenCanvas(Math.max(1, Math.round(w)), Math.max(1, Math.round(h))),
  toBlob: (c, mime, quality) => (c as OffscreenCanvas).convertToBlob({ type: mime, quality }),
};

interface Request {
  id: number;
  bitmap: ImageBitmap;
  srcMime: string;
  job: ImageJob;
}

self.onmessage = async (e: MessageEvent<Request>) => {
  const { id, bitmap, srcMime, job } = e.data;
  try {
    const result = await runJob(bitmap, srcMime, job, env);
    bitmap.close();
    (self as unknown as DedicatedWorkerGlobalScope).postMessage({ id, ok: true, result });
  } catch (err) {
    (self as unknown as DedicatedWorkerGlobalScope).postMessage({ id, ok: false, error: err instanceof Error ? err.message : String(err) });
  }
};
