import { create } from 'zustand';

export type Rotation = 0 | 90 | 180 | 270;
export type BarcodeType = 'code128' | 'code39' | 'qr' | 'datamatrix';

interface ElementBase {
  id: string;
  /** Position in mm, relative to the printable-area origin. */
  xMm: number;
  yMm: number;
  rotation: Rotation;
}

export interface TextElement extends ElementBase {
  type: 'text';
  text: string;
  fontSizeDots: number;
  bold: boolean;
}

export interface BarcodeElement extends ElementBase {
  type: 'barcode';
  barcodeType: BarcodeType;
  data: string;
  heightMm: number;
  /** Module width in dots for 1D codes / magnification for 2D codes. */
  moduleDots: number;
  humanReadable: boolean;
}

export interface LineElement extends ElementBase {
  type: 'line';
  orientation: 'horizontal' | 'vertical';
  lengthMm: number;
  thicknessDots: number;
}

export interface BoxElement extends ElementBase {
  type: 'box';
  widthMm: number;
  heightMm: number;
  borderDots: number;
  fill: boolean;
}

export type LabelElement = TextElement | BarcodeElement | LineElement | BoxElement;
export type ElementType = LabelElement['type'];

interface LabelState {
  elements: LabelElement[];
  selectedId: string | null;
  addElement: (type: ElementType) => void;
  setElements: (elements: LabelElement[]) => void;
  updateElement: (id: string, patch: Partial<LabelElement>) => void;
  removeElement: (id: string) => void;
  select: (id: string | null) => void;
  clear: () => void;
}

function defaultElement(type: ElementType): LabelElement {
  const base = { id: crypto.randomUUID(), xMm: 1, yMm: 1, rotation: 0 as Rotation };
  switch (type) {
    case 'text':
      return { ...base, type, text: 'Sample', fontSizeDots: 24, bold: false };
    case 'barcode':
      return {
        ...base,
        type,
        barcodeType: 'code128',
        data: '12345678',
        heightMm: 6,
        moduleDots: 2,
        humanReadable: false,
      };
    case 'line':
      return { ...base, type, orientation: 'horizontal', lengthMm: 10, thicknessDots: 2 };
    case 'box':
      return { ...base, type, widthMm: 10, heightMm: 6, borderDots: 2, fill: false };
  }
}

export const useLabelStore = create<LabelState>((set) => ({
  elements: [],
  selectedId: null,

  addElement: (type) => {
    const el = defaultElement(type);
    set((s) => ({ elements: [...s.elements, el], selectedId: el.id }));
  },

  setElements: (elements) =>
    set((s) => ({
      elements,
      selectedId: elements.some((el) => el.id === s.selectedId) ? s.selectedId : null,
    })),

  updateElement: (id, patch) =>
    set((s) => ({
      elements: s.elements.map((el) =>
        el.id === id ? ({ ...el, ...patch } as LabelElement) : el,
      ),
    })),

  removeElement: (id) =>
    set((s) => ({
      elements: s.elements.filter((el) => el.id !== id),
      selectedId: s.selectedId === id ? null : s.selectedId,
    })),

  select: (id) => set({ selectedId: id }),

  clear: () => set({ elements: [], selectedId: null }),
}));
