import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { BUILTIN_PROFILES, type LabelProfile } from '../profiles/builtins';

interface ProfileState {
  profiles: LabelProfile[];
  activeProfileId: string;
  setActiveProfile: (id: string) => void;
  updateProfile: (id: string, patch: Partial<LabelProfile>) => void;
  duplicateProfile: (id: string) => void;
  deleteProfile: (id: string) => void;
}

export const useProfileStore = create<ProfileState>()(
  persist(
    (set, get) => ({
      profiles: BUILTIN_PROFILES,
      activeProfileId: BUILTIN_PROFILES[0].id,

      setActiveProfile: (id) => set({ activeProfileId: id }),

      updateProfile: (id, patch) =>
        set((s) => ({
          profiles: s.profiles.map((p) => (p.id === id ? { ...p, ...patch } : p)),
        })),

      duplicateProfile: (id) => {
        const source = get().profiles.find((p) => p.id === id);
        if (!source) return;
        const copy: LabelProfile = {
          ...source,
          id: crypto.randomUUID(),
          name: `${source.name} copy`,
          isBuiltin: false,
        };
        set((s) => ({
          profiles: [...s.profiles, copy],
          activeProfileId: copy.id,
        }));
      },

      deleteProfile: (id) => {
        const target = get().profiles.find((p) => p.id === id);
        if (!target || target.isBuiltin) return;
        set((s) => {
          const profiles = s.profiles.filter((p) => p.id !== id);
          return {
            profiles,
            activeProfileId:
              s.activeProfileId === id ? profiles[0].id : s.activeProfileId,
          };
        });
      },
    }),
    {
      name: 'zpl-profiles',
      // Re-merge builtins on load so new built-in profiles appear after upgrades,
      // while user edits to builtins (offset calibration) win.
      merge: (persisted, current) => {
        const saved = (persisted as Partial<ProfileState> | undefined)?.profiles ?? [];
        const savedIds = new Set(saved.map((p) => p.id));
        const profiles = [
          ...BUILTIN_PROFILES.filter((b) => !savedIds.has(b.id)),
          ...saved,
        ];
        return {
          ...current,
          ...(persisted as object),
          profiles,
        };
      },
    },
  ),
);

export const useActiveProfile = (): LabelProfile => {
  const { profiles, activeProfileId } = useProfileStore();
  return profiles.find((p) => p.id === activeProfileId) ?? profiles[0];
};
