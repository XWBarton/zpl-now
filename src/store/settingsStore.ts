import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type PrinterStatus = 'unknown' | 'connected' | 'error';

interface SettingsState {
  printerHost: string;
  printerPort: number;
  printerStatus: PrinterStatus;
  printerError: string | null;
  setPrinter: (host: string, port: number) => void;
  setStatus: (status: PrinterStatus, error?: string | null) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      printerHost: '',
      printerPort: 9100,
      printerStatus: 'unknown',
      printerError: null,
      setPrinter: (printerHost, printerPort) =>
        set({ printerHost, printerPort, printerStatus: 'unknown', printerError: null }),
      setStatus: (printerStatus, printerError = null) => set({ printerStatus, printerError }),
    }),
    {
      name: 'zpl-settings',
      partialize: (s) => ({ printerHost: s.printerHost, printerPort: s.printerPort }),
    },
  ),
);
