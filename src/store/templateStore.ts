import { create } from 'zustand';
import type { LabelElement } from './labelStore';

export interface LabelTemplate {
  id: string;
  name: string;
  profileId: string;
  elements: LabelElement[];
  zpl: string;
  thumbnail: string | null; // data URL
  updatedAt: number;
}

/**
 * Templates persist via electron-store in the main process (IPC).
 * In a plain browser (vite dev without Electron) we fall back to localStorage
 * so development still works.
 */
const localFallback = {
  async list(): Promise<LabelTemplate[]> {
    try {
      return JSON.parse(localStorage.getItem('zpl-templates') ?? '[]');
    } catch {
      return [];
    }
  },
  async save(t: LabelTemplate) {
    const all = (await this.list()).filter((x) => x.id !== t.id);
    all.push(t);
    localStorage.setItem('zpl-templates', JSON.stringify(all));
  },
  async remove(id: string) {
    localStorage.setItem(
      'zpl-templates',
      JSON.stringify((await this.list()).filter((x) => x.id !== id)),
    );
  },
};

const backend = () => window.zpl?.templates ?? localFallback;

interface TemplateState {
  templates: LabelTemplate[];
  refresh: () => Promise<void>;
  save: (t: LabelTemplate) => Promise<void>;
  remove: (id: string) => Promise<void>;
}

export const useTemplateStore = create<TemplateState>((set) => ({
  templates: [],
  refresh: async () => {
    const templates = await backend().list();
    set({ templates: templates.sort((a, b) => b.updatedAt - a.updatedAt) });
  },
  save: async (t) => {
    await backend().save(t);
    await useTemplateStore.getState().refresh();
  },
  remove: async (id) => {
    await backend().remove(id);
    await useTemplateStore.getState().refresh();
  },
}));
