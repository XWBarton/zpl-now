import { useState } from 'react';
import { useSettingsStore } from '../store/settingsStore';

export default function PrinterSettings({ onClose }: { onClose: () => void }) {
  const { printerHost, printerPort, setPrinter, setStatus } = useSettingsStore();
  const [host, setHost] = useState(printerHost);
  const [port, setPort] = useState(printerPort);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<string | null>(null);

  const apply = () => setPrinter(host.trim(), port);

  const test = async () => {
    apply();
    if (!window.zpl) {
      setTestResult('Printing requires the desktop app');
      return;
    }
    setTesting(true);
    setTestResult(null);
    const result = await window.zpl.testPrinter(host.trim(), port);
    setTesting(false);
    if (result.ok) {
      setStatus('connected');
      setTestResult('Connected ✓');
    } else {
      setStatus('error', result.error);
      setTestResult(result.error ?? 'Connection failed');
    }
  };

  return (
    <div className="printer-popover">
      <div className="props-section-title">Printer</div>
      <label className="field">
        <span className="field-label">IP address</span>
        <input
          type="text"
          placeholder="192.168.1.100"
          value={host}
          onChange={(e) => setHost(e.target.value)}
        />
      </label>
      <label className="field">
        <span className="field-label">Port</span>
        <input
          type="number"
          value={port}
          onChange={(e) => setPort(Number(e.target.value) || 9100)}
        />
      </label>
      <div className="printer-popover-actions">
        <button className="btn btn-small" onClick={test} disabled={testing || !host.trim()}>
          {testing ? 'Testing…' : 'Test connection'}
        </button>
        <button
          className="btn btn-small"
          onClick={() => {
            apply();
            onClose();
          }}
        >
          Done
        </button>
      </div>
      {testResult && <div className="props-notes">{testResult}</div>}
    </div>
  );
}
