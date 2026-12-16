import type { LabelTemplate } from './store/templateStore';

declare global {
  interface Window {
    /** IPC bridge exposed by electron/preload.ts. Absent in a plain browser. */
    zpl?: {
      printZpl(host: string, port: number, zpl: string): Promise<{ ok: boolean; error?: string }>;
      testPrinter(host: string, port: number): Promise<{ ok: boolean; error?: string }>;
      saveZplFile(zpl: string): Promise<{ saved: boolean; filePath?: string }>;
      templates: {
        list(): Promise<LabelTemplate[]>;
        save(t: LabelTemplate): Promise<void>;
        remove(id: string): Promise<void>;
      };
    };
  }
}

export {};
