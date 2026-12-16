import { useActiveProfile } from '../store/profileStore';
import { useSettingsStore } from '../store/settingsStore';
import { dpmmToDpi } from '../utils/units';

const STATUS_LABEL = {
  unknown: { cls: 'status-dot-off', text: '' },
  connected: { cls: 'status-dot-ok', text: '' },
  error: { cls: 'status-dot-err', text: '' },
} as const;

export default function StatusBar() {
  const profile = useActiveProfile();
  const { printerHost, printerPort, printerStatus, printerError } = useSettingsStore();
  const status = STATUS_LABEL[printerStatus];

  return (
    <div className="status-bar">
      <span>Label: {profile.name}</span>
      <span className="status-sep">|</span>
      <span>{dpmmToDpi(profile.dpmm)} DPI</span>
      <span className="status-sep">|</span>
      <span>
        {profile.labelWidthMm}×{profile.labelHeightMm}mm
        {profile.shape === 'circle' ? ' ●' : ''}
      </span>
      <div className="toolbar-spacer" />
      <span title={printerError ?? undefined}>
        Printer: {printerHost ? `${printerHost}:${printerPort}` : 'not configured'}{' '}
        <span className={`status-dot ${status.cls}`}>●</span>
      </span>
    </div>
  );
}
