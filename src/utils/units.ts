export type Dpmm = 6 | 8 | 12;

/** Convert millimetres to printer dots for a given resolution. */
export const mmToDots = (mm: number, dpmm: Dpmm): number => Math.round(mm * dpmm);

/** Convert printer dots back to millimetres. */
export const dotsToMm = (dots: number, dpmm: Dpmm): number => dots / dpmm;

export const dpmmToDpi = (dpmm: Dpmm): number => ({ 6: 152, 8: 203, 12: 300 })[dpmm];

/** Approximate point size of a font that is `dots` tall at the given resolution. */
export const dotsToPt = (dots: number, dpmm: Dpmm): number =>
  (dots / dpmm) * 2.83465;

/** Snap a mm value to the canvas grid (0.5 mm). */
export const snapMm = (mm: number): number => Math.round(mm * 2) / 2;
