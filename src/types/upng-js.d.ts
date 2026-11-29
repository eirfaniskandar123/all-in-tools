declare module "upng-js" {
  interface DecodedPng {
    width: number;
    height: number;
  }
  const UPNG: {
    /**
     * Encode RGBA frames as PNG.
     * @param ps colours in the palette: 0 = lossless, 1–256 = quantised palette.
     */
    encode(bufs: ArrayBuffer[], w: number, h: number, ps: number, dels?: number[], forbidPlte?: boolean): ArrayBuffer;
    /** Decode a PNG file (used by the browser tests to check downloads). */
    decode(buf: ArrayBuffer): DecodedPng;
    /** RGBA bytes for each frame of a decoded PNG. */
    toRGBA8(img: DecodedPng): ArrayBuffer[];
  };
  export default UPNG;
}
