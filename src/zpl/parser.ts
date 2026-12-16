import type { LabelProfile } from '../profiles/builtins';
import type {
  BarcodeType,
  LabelElement,
  Rotation,
} from '../store/labelStore';

const ROTATION_FROM_CODE: Record<string, Rotation> = { N: 0, R: 90, I: 180, B: 270 };

interface Cmd {
  name: string;
  args: string;
}

function tokenize(zpl: string): Cmd[] {
  const cmds: Cmd[] = [];
  const re = /\^([A-Z][A-Z0-9@]?)([^^~]*)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(zpl)) !== null) {
    cmds.push({ name: m[1], args: m[2].trim() });
  }
  return cmds;
}

/**
 * Best-effort ZPL → canvas elements, for two-way sync with the editor.
 * Understands the subset the generator emits (plus tolerant variations).
 * Returns null when the document isn't parseable enough to trust.
 */
export function parseZpl(zpl: string, profile: LabelProfile): LabelElement[] | null {
  if (!/\^XA/.test(zpl)) return null;

  const d = profile.dpmm;
  const toMm = (dots: number, offset: number) =>
    Math.round(((dots - offset) / d) * 1000) / 1000;

  const cmds = tokenize(zpl);
  const elements: LabelElement[] = [];

  let fo: { x: number; y: number } | null = null;
  let font: { rotation: Rotation; sizeDots: number } | null = null;
  let by = { module: 2, height: 80 };
  let barcode:
    | { barcodeType: BarcodeType; rotation: Rotation; heightDots: number; hr: boolean; module: number }
    | null = null;

  const num = (s: string | undefined, fallback: number) => {
    const v = Number(s);
    return Number.isFinite(v) ? v : fallback;
  };

  for (const cmd of cmds) {
    const args = cmd.args.split(',');
    switch (cmd.name) {
      case 'FO': {
        fo = { x: num(args[0], 0), y: num(args[1], 0) };
        break;
      }
      case 'A0':
      case 'A@': {
        // ^A0R,h,w — rotation may be glued to the command (^A0N,...)
        const rotChar = args[0]?.charAt(0) ?? 'N';
        font = {
          rotation: ROTATION_FROM_CODE[rotChar] ?? 0,
          sizeDots: num(args[1], 24),
        };
        break;
      }
      case 'BY': {
        by = { module: num(args[0], 2), height: num(args[2], 80) };
        break;
      }
      case 'BC':
      case 'B3': {
        const rotChar = args[0]?.charAt(0) ?? 'N';
        barcode = {
          barcodeType: cmd.name === 'BC' ? 'code128' : 'code39',
          rotation: ROTATION_FROM_CODE[rotChar] ?? 0,
          heightDots: num(cmd.name === 'BC' ? args[1] : args[2], by.height),
          hr: (cmd.name === 'BC' ? args[2] : args[3])?.toUpperCase() === 'Y',
          module: by.module,
        };
        break;
      }
      case 'BQ': {
        barcode = {
          barcodeType: 'qr',
          rotation: ROTATION_FROM_CODE[args[0]?.charAt(0) ?? 'N'] ?? 0,
          heightDots: 0,
          hr: false,
          module: num(args[2], 2),
        };
        break;
      }
      case 'BX': {
        barcode = {
          barcodeType: 'datamatrix',
          rotation: ROTATION_FROM_CODE[args[0]?.charAt(0) ?? 'N'] ?? 0,
          heightDots: 0,
          hr: false,
          module: num(args[1], 2),
        };
        break;
      }
      case 'FD': {
        if (!fo) break;
        const xMm = toMm(fo.x, profile.leftOffsetDots);
        const yMm = toMm(fo.y, profile.topOffsetDots);
        if (barcode) {
          let data = cmd.args;
          if (barcode.barcodeType === 'qr') data = data.replace(/^[HQMLA]+,/, '');
          elements.push({
            id: crypto.randomUUID(),
            type: 'barcode',
            xMm,
            yMm,
            rotation: barcode.rotation,
            barcodeType: barcode.barcodeType,
            data,
            heightMm: barcode.heightDots / d,
            moduleDots: barcode.module,
            humanReadable: barcode.hr,
          });
        } else {
          elements.push({
            id: crypto.randomUUID(),
            type: 'text',
            xMm,
            yMm,
            rotation: font?.rotation ?? 0,
            text: cmd.args,
            fontSizeDots: font?.sizeDots ?? 24,
            bold: false,
          });
        }
        break;
      }
      case 'GB': {
        if (!fo) break;
        const w = num(args[0], 1);
        const h = num(args[1], 1);
        const th = num(args[2], 1);
        const xMm = toMm(fo.x, profile.leftOffsetDots);
        const yMm = toMm(fo.y, profile.topOffsetDots);
        const base = { id: crypto.randomUUID(), xMm, yMm, rotation: 0 as Rotation };
        if (h <= th && w > h) {
          elements.push({ ...base, type: 'line', orientation: 'horizontal', lengthMm: w / d, thicknessDots: th });
        } else if (w <= th && h > w) {
          elements.push({ ...base, type: 'line', orientation: 'vertical', lengthMm: h / d, thicknessDots: th });
        } else {
          const filled = th >= Math.ceil(Math.min(w, h) / 2);
          elements.push({
            ...base,
            type: 'box',
            widthMm: w / d,
            heightMm: h / d,
            borderDots: filled ? 2 : th,
            fill: filled,
          });
        }
        break;
      }
      case 'FS': {
        fo = null;
        font = null;
        barcode = null;
        break;
      }
      default:
        // ^XA ^XZ ^PW ^LL ^LH ^CI etc. — framing commands, nothing to track.
        break;
    }
  }

  // Collapse the generator's bold double-strike (same text, 1 dot apart).
  const out: LabelElement[] = [];
  for (const el of elements) {
    const prev = out[out.length - 1];
    if (
      el.type === 'text' &&
      prev?.type === 'text' &&
      prev.text === el.text &&
      prev.fontSizeDots === el.fontSizeDots &&
      Math.abs(el.xMm - prev.xMm) <= 1.5 / d &&
      Math.abs(el.yMm - prev.yMm) <= 1.5 / d
    ) {
      prev.bold = true;
      continue;
    }
    out.push(el);
  }
  return out;
}
