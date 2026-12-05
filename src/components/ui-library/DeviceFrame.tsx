"use client";

import { useEffect, useRef, useState } from "react";

/** Real frame widths, so the real sm:/md:/lg: media rules apply inside. */
export const DEVICE_WIDTHS = { phone: 375, tablet: 768, desktop: 1200 } as const;
export type Device = keyof typeof DEVICE_WIDTHS;

/**
 * A frame at its real width, scaled down to fit when the column is narrower. The page inside
 * still sees the full width, so screen-size classes switch exactly as they would on a device.
 * With no width it fills the column (desktop), so switching widths keeps the same frame inside.
 */
export function DeviceFrame({ width, children, className }: { width?: number; children: React.ReactNode; className?: string }) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [avail, setAvail] = useState(0);
  const [height, setHeight] = useState(150);
  useEffect(() => {
    const ro = new ResizeObserver(() => {
      if (outer.current) setAvail(outer.current.clientWidth);
      if (inner.current) setHeight(inner.current.offsetHeight);
    });
    if (outer.current) ro.observe(outer.current);
    if (inner.current) ro.observe(inner.current);
    return () => ro.disconnect();
  }, []);
  const scale = width && avail && width > avail ? avail / width : 1;
  return (
    <div ref={outer} className="overflow-hidden" style={{ height: height * scale }}>
      <div
        ref={inner}
        className={className ?? "overflow-hidden rounded-lg ring-1 ring-border"}
        style={{ width: width ?? "100%", transform: scale < 1 ? `scale(${scale})` : undefined, transformOrigin: "top left", margin: scale < 1 ? 0 : "0 auto" }}
      >
        {children}
      </div>
    </div>
  );
}
