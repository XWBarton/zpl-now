import { mmToDots, type Dpmm } from '../utils/units';

export interface LabelProfile {
  id: string;
  name: string;
  rollWidthMm: number;
  labelWidthMm: number;
  labelHeightMm: number;
  gapMm: number;
  topOffsetDots: number;
  leftOffsetDots: number;
  printableWidthMm: number;
  printableHeightMm: number;
  dpmm: Dpmm;
  shape: 'rectangle' | 'circle';
  notes?: string;
  isBuiltin?: boolean;
}

/**
 * Default offsets centre the printable area inside the physical label.
 * Users calibrate these per-printer with ±1 dot nudges after a test print.
 */
function centeredOffsets(p: {
  labelWidthMm: number;
  labelHeightMm: number;
  printableWidthMm: number;
  printableHeightMm: number;
  dpmm: Dpmm;
}) {
  return {
    leftOffsetDots: mmToDots((p.labelWidthMm - p.printableWidthMm) / 2, p.dpmm),
    topOffsetDots: mmToDots((p.labelHeightMm - p.printableHeightMm) / 2, p.dpmm),
  };
}

function builtin(
  id: string,
  name: string,
  dims: {
    rollWidthMm: number;
    labelWidthMm: number;
    labelHeightMm: number;
    gapMm: number;
    printableWidthMm: number;
    printableHeightMm: number;
    dpmm: Dpmm;
    shape: 'rectangle' | 'circle';
    notes?: string;
  },
): LabelProfile {
  return { id, name, ...dims, ...centeredOffsets(dims), isBuiltin: true };
}

export const BUILTIN_PROFILES: LabelProfile[] = [
  builtin('eppendorf-1.5ml-side', 'Eppendorf 1.5mL side', {
    rollWidthMm: 33,
    labelWidthMm: 33,
    labelHeightMm: 13,
    gapMm: 3,
    printableWidthMm: 30,
    printableHeightMm: 11,
    dpmm: 8,
    shape: 'rectangle',
    notes: 'Wraps around tube; ~28mm visible on the front face.',
  }),
  builtin('eppendorf-0.5ml-side', 'Eppendorf 0.5mL side', {
    rollWidthMm: 24,
    labelWidthMm: 24,
    labelHeightMm: 13,
    gapMm: 3,
    printableWidthMm: 22,
    printableHeightMm: 11,
    dpmm: 8,
    shape: 'rectangle',
  }),
  builtin('eppendorf-cap-spot', 'Eppendorf cap spot', {
    rollWidthMm: 11,
    labelWidthMm: 11,
    labelHeightMm: 11,
    gapMm: 3,
    printableWidthMm: 9.5,
    printableHeightMm: 9.5,
    dpmm: 8,
    shape: 'circle',
    notes: 'Circular cap label; keep content inside the circle.',
  }),
  builtin('shipping-4x6', 'Standard 4"×6" shipping', {
    rollWidthMm: 101.6,
    labelWidthMm: 101.6,
    labelHeightMm: 152.4,
    gapMm: 3,
    printableWidthMm: 99,
    printableHeightMm: 150,
    dpmm: 8,
    shape: 'rectangle',
  }),
  builtin('standard-2x1', 'Standard 2"×1"', {
    rollWidthMm: 50.8,
    labelWidthMm: 50.8,
    labelHeightMm: 25.4,
    gapMm: 3,
    printableWidthMm: 49,
    printableHeightMm: 24,
    dpmm: 8,
    shape: 'rectangle',
  }),
];
