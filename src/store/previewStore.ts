import { create } from 'zustand';

interface PreviewState {
  /** Latest rendered label as a data URL — consumed by the preview pane,
   *  the 3D tube view, PNG export, and template thumbnails. */
  pngDataUrl: string | null;
  rendering: boolean;
  error: string | null;
  setRendering: (rendering: boolean) => void;
  setResult: (pngDataUrl: string | null, error?: string | null) => void;
}

export const usePreviewStore = create<PreviewState>((set) => ({
  pngDataUrl: null,
  rendering: false,
  error: null,
  setRendering: (rendering) => set({ rendering }),
  setResult: (pngDataUrl, error = null) => set({ pngDataUrl, error, rendering: false }),
}));
