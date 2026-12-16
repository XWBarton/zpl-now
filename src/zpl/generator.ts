import type { LabelProfile } from '../profiles/builtins';
import type { LabelElement, Rotation } from '../store/labelStore';
import { mmToDots } from '../utils/units';

const ROTATION_CODE: Record<Rotation, 'N' | 'R' | 'I' | 'B'> = {
  0: 'N',
  90: 'R',
  180: 'I',
  270: 'B',
};

/** ^ and ~ are ZPL control characters and cannot appear in ^FD data. */
const sanitizeData = (s: string) => s.replace(/[\^~]/g, '');

/**
 * Generate ZPL for the current canvas. Element positions are mm relative to
 * the printable-area origin; the profile's calibration offsets are added to
 * every ^FO so the output is aligned for the physical roll.
 */
export function generateZpl(profile: LabelProfile, elements: LabelElement[]): string {
  const d = profile.dpmm;
  const fo = (xMm: number, yMm: number) =>
    `^FO${profile.leftOffsetDots + mmToDots(xMm, d)},${profile.topOffsetDots + mmToDots(yMm, d)}`;

  const lines: string[] = [
    '^XA',
    '^CI28',
    `^PW${mmToDots(profile.rollWidthMm, d)}`,
    `^LL${mmToDots(profile.labelHeightMm, d)}`,
    '^LH0,0',
  ];

  for (const el of elements) {
    const rot = ROTATION_CODE[el.rotation];
    switch (el.type) {
      case 'text': {
        const cmd = `${fo(el.xMm, el.yMm)}^A0${rot},${el.fontSizeDots},${el.fontSizeDots}^FD${sanitizeData(el.text)}^FS`;
        lines.push(cmd);
        if (el.bold) {
          // ZPL's scalable font has no bold variant; double-strike 1 dot over.
          lines.push(
            `^FO${profile.leftOffsetDots + mmToDots(el.xMm, d) + 1},${profile.topOffsetDots + mmToDots(el.yMm, d)}^A0${rot},${el.fontSizeDots},${el.fontSizeDots}^FD${sanitizeData(el.text)}^FS`,
          );
        }
        break;
      }
      case 'barcode': {
        const hDots = mmToDots(el.heightMm, d);
        const data = sanitizeData(el.data);
        const hr = el.humanReadable ? 'Y' : 'N';
        switch (el.barcodeType) {
          case 'code128':
            lines.push(
              `^BY${el.moduleDots},2,${hDots}`,
              `${fo(el.xMm, el.yMm)}^BC${rot},${hDots},${hr},N,N^FD${data}^FS`,
            );
            break;
          case 'code39':
            lines.push(
              `^BY${el.moduleDots},2,${hDots}`,
              `${fo(el.xMm, el.yMm)}^B3${rot},N,${hDots},${hr},N^FD${data}^FS`,
            );
            break;
          case 'qr':
            lines.push(`${fo(el.xMm, el.yMm)}^BQ${rot},2,${el.moduleDots}^FDQA,${data}^FS`);
            break;
          case 'datamatrix':
            lines.push(`${fo(el.xMm, el.yMm)}^BX${rot},${el.moduleDots},200^FD${data}^FS`);
            break;
        }
        break;
      }
      case 'line': {
        const len = mmToDots(el.lengthMm, d);
        const th = el.thicknessDots;
        const [w, h] = el.orientation === 'horizontal' ? [len, th] : [th, len];
        lines.push(`${fo(el.xMm, el.yMm)}^GB${w},${h},${th}^FS`);
        break;
      }
      case 'box': {
        const w = mmToDots(el.widthMm, d);
        const h = mmToDots(el.heightMm, d);
        const border = el.fill ? Math.ceil(Math.min(w, h) / 2) : el.borderDots;
        lines.push(`${fo(el.xMm, el.yMm)}^GB${w},${h},${border}^FS`);
        break;
      }
    }
  }

  lines.push('^XZ');
  return lines.join('\n');
}
