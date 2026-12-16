import { useCallback, useMemo, useRef, useState } from 'react';
import Toolbar from './components/Toolbar';
import TemplateSidebar from './components/TemplateSidebar';
import LabelCanvas from './components/Canvas/LabelCanvas';
import PropertiesPanel from './components/PropertiesPanel';
import StatusBar from './components/StatusBar';
import ZplEditor from './components/Editor/ZplEditor';
import LabelPreview from './components/Preview/LabelPreview';
import { useActiveProfile } from './store/profileStore';
import { useLabelStore } from './store/labelStore';
import { generateZpl } from './zpl/generator';

/** Horizontal drag divider that resizes the right pane. */
function useDividerDrag(initial: number, min: number, max: number) {
  const [value, setValue] = useState(initial);
  const dragging = useRef(false);

  const onMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      dragging.current = true;
      const startX = e.clientX;
      const startValue = value;
      const onMove = (ev: MouseEvent) => {
        if (!dragging.current) return;
        const next = startValue + (startX - ev.clientX);
        setValue(Math.min(max, Math.max(min, next)));
      };
      const onUp = () => {
        dragging.current = false;
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
      };
      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
    },
    [value, min, max],
  );

  return { value, onMouseDown };
}

export default function App() {
  const rightPane = useDividerDrag(420, 300, 760);
  const profile = useActiveProfile();
  const elements = useLabelStore((s) => s.elements);
  const zpl = useMemo(() => generateZpl(profile, elements), [profile, elements]);

  return (
    <div className="app">
      <Toolbar zpl={zpl} />
      <div className="main-row">
        <TemplateSidebar />
        <div className="center-col">
          <LabelCanvas />
          <PropertiesPanel />
        </div>
        <div className="divider" onMouseDown={rightPane.onMouseDown} />
        <div className="right-col" style={{ width: rightPane.value }}>
          <ZplEditor zpl={zpl} />
          <LabelPreview zpl={zpl} />
        </div>
      </div>
      <StatusBar />
    </div>
  );
}
