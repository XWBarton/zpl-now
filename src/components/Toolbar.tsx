import { useState } from 'react';
import { useProfileStore, useActiveProfile } from '../store/profileStore';
import { useLabelStore } from '../store/labelStore';
import { useSettingsStore } from '../store/settingsStore';
import { usePreviewStore } from '../store/previewStore';
import { useTemplateStore } from '../store/templateStore';
import PrinterSettings from './PrinterSettings';

export default function Toolbar({ zpl }: { zpl: string }) {
  const { profiles, activeProfileId, setActiveProfile, duplicateProfile } = useProfileStore();
  const profile = useActiveProfile();
  const elements = useLabelStore((s) => s.elements);
  const { printerHost, printerPort, setStatus } = useSettingsStore();
  const pngDataUrl = usePreviewStore((s) => s.pngDataUrl);
  const saveTemplate = useTemplateStore((s) => s.save);
  const [showSettings, setShowSettings] = useState(false);
  const [printing, setPrinting] = useState(false);
  const [showSaveTemplate, setShowSaveTemplate] = useState(false);
  const [templateName, setTemplateName] = useState('');

  const print = async () => {
    if (!window.zpl || !printerHost) return;
    setPrinting(true);
    const result = await window.zpl.printZpl(printerHost, printerPort, zpl);
    setPrinting(false);
    setStatus(result.ok ? 'connected' : 'error', result.error);
  };

  const saveZplFile = async () => {
    if (window.zpl) {
      await window.zpl.saveZplFile(zpl);
    } else {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([zpl], { type: 'text/plain' }));
      a.download = 'label.zpl';
      a.click();
      URL.revokeObjectURL(a.href);
    }
  };

  // window.prompt is not supported in Electron renderers; use a popover form.
  const saveAsTemplate = async () => {
    const name = templateName.trim() || profile.name;
    await saveTemplate({
      id: crypto.randomUUID(),
      name,
      profileId: profile.id,
      elements,
      zpl,
      thumbnail: pngDataUrl,
      updatedAt: Date.now(),
    });
    setShowSaveTemplate(false);
    setTemplateName('');
  };

  return (
    <div className="toolbar">
      <div className="toolbar-traffic-light-spacer" />
      <select
        className="profile-select"
        value={activeProfileId}
        onChange={(e) => setActiveProfile(e.target.value)}
        title="Label profile"
      >
        {profiles.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </select>
      <button
        className="btn btn-small"
        onClick={() => duplicateProfile(activeProfileId)}
        title="Duplicate the active profile so you can calibrate it"
      >
        Duplicate
      </button>
      <div className="toolbar-spacer" />
      <div className="toolbar-popover-anchor">
        <button
          className="btn"
          onClick={() => setShowSaveTemplate((v) => !v)}
          disabled={elements.length === 0}
        >
          Save template
        </button>
        {showSaveTemplate && (
          <div className="printer-popover">
            <div className="props-section-title">Save template</div>
            <label className="field">
              <span className="field-label">Name</span>
              <input
                type="text"
                placeholder={profile.name}
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && saveAsTemplate()}
                autoFocus
              />
            </label>
            <div className="printer-popover-actions">
              <button className="btn btn-small" onClick={() => setShowSaveTemplate(false)}>
                Cancel
              </button>
              <button className="btn btn-small btn-primary" onClick={saveAsTemplate}>
                Save
              </button>
            </div>
          </div>
        )}
      </div>
      <button className="btn" onClick={saveZplFile}>
        Save .zpl
      </button>
      <div className="toolbar-popover-anchor">
        <button className="btn" onClick={() => setShowSettings((v) => !v)}>
          Printer…
        </button>
        {showSettings && <PrinterSettings onClose={() => setShowSettings(false)} />}
      </div>
      <button
        className="btn btn-primary"
        onClick={print}
        disabled={printing || !printerHost || !window.zpl}
        title={
          !window.zpl
            ? 'Printing requires the desktop app'
            : !printerHost
              ? 'Set a printer IP first (Printer…)'
              : `Send to ${printerHost}:${printerPort}`
        }
      >
        {printing ? 'Printing…' : 'Print'}
      </button>
    </div>
  );
}
