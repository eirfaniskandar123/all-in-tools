/** Recommended upload sizes per network, and the maths to fill or fit an image into them. */

export interface SocialPreset {
  id: string;
  network: string;
  name: string;
  w: number;
  h: number;
  /** Ticked by default. */
  common?: boolean;
}

export const SOCIAL_PRESETS: SocialPreset[] = [
  { id: "ig-square", network: "Instagram", name: "Square post", w: 1080, h: 1080, common: true },
  { id: "ig-portrait", network: "Instagram", name: "Portrait post", w: 1080, h: 1350, common: true },
  { id: "ig-story", network: "Instagram", name: "Story and Reel", w: 1080, h: 1920, common: true },
  { id: "ig-landscape", network: "Instagram", name: "Landscape post", w: 1080, h: 566 },
  { id: "fb-post", network: "Facebook", name: "Shared image", w: 1200, h: 630, common: true },
  { id: "fb-cover", network: "Facebook", name: "Page cover", w: 1640, h: 624 },
  { id: "x-post", network: "X", name: "Post image", w: 1600, h: 900, common: true },
  { id: "x-header", network: "X", name: "Header", w: 1500, h: 500 },
  { id: "yt-thumb", network: "YouTube", name: "Thumbnail", w: 1280, h: 720, common: true },
  { id: "yt-banner", network: "YouTube", name: "Channel banner", w: 2560, h: 1440 },
  { id: "li-post", network: "LinkedIn", name: "Post image", w: 1200, h: 627 },
  { id: "li-banner", network: "LinkedIn", name: "Profile banner", w: 1584, h: 396 },
  { id: "tt-cover", network: "TikTok", name: "Video cover", w: 1080, h: 1920 },
  { id: "pin", network: "Pinterest", name: "Pin", w: 1000, h: 1500 },
  { id: "avatar", network: "Any network", name: "Profile picture", w: 800, h: 800 },
];

/** Source rectangle that covers dstW × dstH, keeping the part at anchor (0–1 on each axis). */
export function coverRect(srcW: number, srcH: number, dstW: number, dstH: number, anchorX = 0.5, anchorY = 0.5) {
  const r = dstW / dstH;
  let sw = srcW;
  let sh = srcH;
  if (srcW / srcH > r) sw = srcH * r;
  else sh = srcW / r;
  return {
    sx: Math.round((srcW - sw) * Math.min(1, Math.max(0, anchorX))),
    sy: Math.round((srcH - sh) * Math.min(1, Math.max(0, anchorY))),
    sw: Math.round(sw),
    sh: Math.round(sh),
  };
}

/** Destination rectangle that fits the whole source inside dstW × dstH, centred, with an optional inner margin. */
export function containRect(srcW: number, srcH: number, dstW: number, dstH: number, margin = 0) {
  const aw = Math.max(1, dstW - margin * 2);
  const ah = Math.max(1, dstH - margin * 2);
  const k = Math.min(aw / srcW, ah / srcH);
  const dw = Math.round(srcW * k);
  const dh = Math.round(srcH * k);
  return { dx: Math.round((dstW - dw) / 2), dy: Math.round((dstH - dh) / 2), dw, dh };
}

export function presetFileName(p: SocialPreset, ext: string) {
  return `${p.network}-${p.name}`.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + `-${p.w}x${p.h}.${ext}`;
}
