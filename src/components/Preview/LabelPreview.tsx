import { useEffect, useMemo, useRef, useState } from 'react';
import { useActiveProfile } from '../../store/profileStore';
import { usePreviewStore } from '../../store/previewStore';
import { dpmmToDpi } from '../../utils/units';
import { defaultTubeFor, TUBE_MODELS } from '../../tubes/models';
import Tube3D from './Tube3D';
import type { RenderResponse } from './renderWorker';

interface Props {
  zpl: string;
}

export default function LabelPreview({ zpl }: Props) {
  const profile = useActiveProfile();
  const { pngDataUrl, rendering, error, setRendering, setResult } = usePreviewStore();
  const workerRef = useRef<Worker | null>(null);
  const requestId = useRef(0);
  const [tab, setTab] = useState<'flat' | '3d'>('flat');
  const [tubeId, setTubeId] = useState<string | null>(null);

  const tube = useMemo(
    () => TUBE_MODELS.find((t) => t.id === tubeId) ?? defaultTubeFor(profile.id),
    [tubeId, profile.id],
  );

  useEffect(() => {
    const worker = new Worker(new URL('./renderWorker.ts', import.meta.url), {
      type: 'module',
    });
    worker.onmessage = (e: MessageEvent<RenderResponse>) => {
      if (e.data.id !== requestId.current) return; // stale render
      if (e.data.png) setResult(`data:image/png;base64,${e.data.png}`);
      else setResult(usePreviewStore.getState().pngDataUrl, e.data.error ?? 'render failed');
    };
    workerRef.current = worker;
    return () => worker.terminate();
  }, [setResult]);

  // Debounced render: 400ms after the last edit.
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!workerRef.current) return;
      setRendering(true);
      workerRef.current.postMessage({
        id: ++requestId.current,
        zpl,
        widthMm: profile.rollWidthMm,
        heightMm: profile.labelHeightMm,
        dpmm: profile.dpmm,
      });
    }, 400);
    return () => clearTimeout(timer);
  }, [zpl, profile.rollWidthMm, profile.labelHeightMm, profile.dpmm, setRendering]);

  const exportPng = () => {
    if (!pngDataUrl) return;
    const a = document.createElement('a');
    a.href = pngDataUrl;
    a.download = 'label.png';
    a.click();
  };

  return (
    <div className="preview-pane">
      <div className="pane-header">
        <span>Preview</span>
        <span className="preview-dpmm">
          rendered at {profile.dpmm}dpmm ({dpmmToDpi(profile.dpmm)}dpi)
          {rendering ? ' …' : ''}
        </span>
        <div className="toolbar-spacer" />
        <div className="tab-group">
          <button
            className={`btn btn-small ${tab === 'flat' ? 'tab-active' : ''}`}
            onClick={() => setTab('flat')}
          >
            Flat
          </button>
          <button
            className={`btn btn-small ${tab === '3d' ? 'tab-active' : ''}`}
            onClick={() => setTab('3d')}
          >
            3D
          </button>
        </div>
        <button className="btn btn-small" onClick={exportPng} disabled={!pngDataUrl}>
          Export PNG
        </button>
      </div>

      {error && <div className="preview-error">{error}</div>}

      {tab === 'flat' ? (
        <div className="preview-flat">
          {pngDataUrl ? (
            <>
              <div className="preview-block">
                <div className="preview-caption">Actual size</div>
                <img
                  src={pngDataUrl}
                  alt="label preview"
                  style={{ width: `${profile.rollWidthMm}mm` }}
                />
              </div>
              <div className="preview-block">
                <div className="preview-caption">2×</div>
                <img
                  src={pngDataUrl}
                  alt="label preview 2x"
                  style={{ width: `${profile.rollWidthMm * 2}mm` }}
                />
              </div>
            </>
          ) : (
            <div className="preview-empty">{rendering ? 'Rendering…' : 'No render yet'}</div>
          )}
        </div>
      ) : (
        <div className="preview-3d">
          <select
            className="tube-select"
            value={tube.id}
            onChange={(e) => setTubeId(e.target.value)}
          >
            {TUBE_MODELS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
          <Tube3D model={tube} profile={profile} pngDataUrl={pngDataUrl} />
        </div>
      )}
    </div>
  );
}
