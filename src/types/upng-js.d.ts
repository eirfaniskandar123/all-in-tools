declare module "upng-js" {
  const UPNG: {
    /**
     * Encode RGBA frames as PNG.
     * @param ps colours in the palette: 0 = lossless, 1–256 = quantised palette.
     */
    encode(bufs: ArrayBuffer[], w: number, h: number, ps: number, dels?: number[], forbidPlte?: boolean): ArrayBuffer;
  };
  export default UPNG;
}
