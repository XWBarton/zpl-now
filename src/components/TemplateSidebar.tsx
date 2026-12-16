import { useEffect } from 'react';
import { useTemplateStore, type LabelTemplate } from '../store/templateStore';
import { useProfileStore } from '../store/profileStore';
import { useLabelStore } from '../store/labelStore';

export default function TemplateSidebar() {
  const { templates, refresh, remove } = useTemplateStore();
  const { profiles, setActiveProfile } = useProfileStore();
  const setElements = useLabelStore((s) => s.setElements);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const apply = (t: LabelTemplate) => {
    if (profiles.some((p) => p.id === t.profileId)) {
      setActiveProfile(t.profileId);
    }
    setElements(t.elements);
  };

  return (
    <div className="sidebar">
      <div className="sidebar-title">Templates</div>
      {templates.length === 0 ? (
        <div className="sidebar-empty">
          No templates yet.
          <br />
          Use “Save template” in the toolbar to keep the current design.
        </div>
      ) : (
        <div className="template-grid">
          {templates.map((t) => (
            <div key={t.id} className="template-card" onClick={() => apply(t)} title={t.name}>
              {t.thumbnail ? (
                <img src={t.thumbnail} alt={t.name} />
              ) : (
                <div className="template-thumb-placeholder">ZPL</div>
              )}
              <div className="template-card-row">
                <span className="template-name">{t.name}</span>
                <button
                  className="template-delete"
                  title="Delete template"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (window.confirm(`Delete template “${t.name}”?`)) remove(t.id);
                  }}
                >
                  ×
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
