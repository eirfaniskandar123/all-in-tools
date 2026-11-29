import { decode, isSvg } from "./decode";
import { resolveMime, runJob, type CanvasEnv, type Source } from "./pipeline";
import type { ImageJob, JobResult } from "./types";

export interface Processed {
  id: string;
  original: File;
  name: string;
  blob: Blob;
  width: number;
  height: number;
  mime: string;
  /** The result wasn't smaller, so the original file was kept (compress only). */
  kept?: boolean;
  fellBack?: boolean;
  overBudget?: boolean;
  error?: string;
}

const domEnv: CanvasEnv = {
  make(w, h) {
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    return c;
  },
  toBlob: (c, mime, quality) =>
    new Promise((resolve, reject) =>
      (c as HTMLCanvasElement).toBlob((b) => (b ? resolve(b) : reject(new Error(`Could not encode ${mime}`))), mime, quality),
    ),
};

let worker: Worker | null = null;
let nextId = 1;
const pending = new Map<number, { resolve: (r: JobResult) => void; reject: (e: Error) => void }>();

function getWorker(): Worker | null {
  if (typeof window === "undefined" || typeof OffscreenCanvas === "undefined" || typeof Worker === "undefined") return null;
  if (!worker) {
    try {
      worker = new Worker(new URL("../workers/image.worker.ts", import.meta.url), { type: "module" });
      worker.onmessage = (e: MessageEvent<{ id: number; ok: boolean; result?: JobResult; error?: string }>) => {
        const p = pending.get(e.data.id);
        if (!p) return;
        pending.delete(e.data.id);
        if (e.data.ok && e.data.result) p.resolve(e.data.result);
        else p.reject(new Error(e.data.error || "Processing failed"));
      };
      worker.onerror = () => {
        worker = null;
      };
    } catch {
      worker = null;
    }
  }
  return worker;
}

function inWorker(bitmap: ImageBitmap, srcMime: string, job: ImageJob): Promise<JobResult> | null {
  const w = getWorker();
  if (!w) return null;
  const id = nextId++;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    w.postMessage({ id, bitmap, srcMime, job }, [bitmap]);
  });
}

const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

export function outputName(name: string, mime: string, suffix = ""): string {
  const base = name.replace(/\.[^./\\]+$/, "") || "image";
  return `${base}${suffix}.${EXT[mime] ?? "png"}`;
}

export async function processFile(
  file: File,
  job: ImageJob,
  opts: { suffix?: string; keepIfLarger?: boolean } = {},
): Promise<Processed> {
  const id = `${file.name}-${file.size}-${file.lastModified}-${Math.random().toString(36).slice(2, 7)}`;
  try {
    const d = await decode(file);
    const srcMime = isSvg(file) ? "image/svg+xml" : file.type;
    let result: JobResult | null = null;
    if (!d.vector && d.source instanceof ImageBitmap) {
      const viaWorker = inWorker(d.source, srcMime, job);
      if (viaWorker) {
        try {
          result = await viaWorker;
        } catch {
          // The bitmap was transferred to the worker, so decode again and finish on the main thread.
          const again = await decode(file);
          result = await runJob(again.source as Source, srcMime, job, domEnv, again.vector);
        }
      }
    }
    if (!result) result = await runJob(d.source as Source, srcMime, job, domEnv, d.vector);

    const sameFormat = resolveMime(job, srcMime) === file.type;
    if (opts.keepIfLarger && sameFormat && result.blob.size >= file.size) {
      return { id, original: file, name: file.name, blob: file, width: result.width, height: result.height, mime: file.type, kept: true };
    }
    return {
      id,
      original: file,
      name: outputName(file.name, result.mime, opts.suffix),
      blob: result.blob,
      width: result.width,
      height: result.height,
      mime: result.mime,
      fellBack: result.fellBack,
      overBudget: result.overBudget,
    };
  } catch (err) {
    return {
      id,
      original: file,
      name: file.name,
      blob: file,
      width: 0,
      height: 0,
      mime: file.type,
      error: err instanceof Error ? err.message : "Couldn't process this file",
    };
  }
}

export async function zipFiles(items: { name: string; blob: Blob }[]): Promise<Blob> {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  const used = new Set<string>();
  for (const it of items) {
    let name = it.name;
    let i = 2;
    while (used.has(name)) name = it.name.replace(/(\.[^.]+)?$/, `-${i++}$1`);
    used.add(name);
    zip.file(name, it.blob);
  }
  return zip.generateAsync({ type: "blob", compression: "DEFLATE" });
}

export function downloadBlob(blob: Blob, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
