import { useEffect, useRef, useState } from 'react';
import { Stage, Layer, Group, Rect } from 'react-konva';
import type Konva from 'konva';
import { useActiveProfile } from '../../store/profileStore';
import { useLabelStore, type ElementType } from '../../store/labelStore';
import { dotsToMm } from '../../utils/units';
import ZoneOverlay from './ZoneOverlay';
import Rulers, { RULER_PX } from './Rulers';
import ElementNode from './elements';

const PAD = 14; // px breathing room beyond the rulers

const ADD_BUTTONS: { type: ElementType; label: string }[] = [
  { type: 'text', label: 'T Text' },
  { type: 'barcode', label: '▮ Barcode' },
  { type: 'line', label: '— Line' },
  { type: 'box', label: '□ Box' },
];

export default function LabelCanvas() {
  const profile = useActiveProfile();
  const { elements, selectedId, select, addElement, removeElement } = useLabelStore();
  const containerRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ width, height });
    });
    ro.observe(node);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === 'Backspace' || e.key === 'Delete') && selectedId) {
        const target = e.target as HTMLElement;
        if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return;
        removeElement(selectedId);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedId, removeElement]);

  const availW = size.width - RULER_PX - PAD * 2;
  const availH = size.height - RULER_PX - PAD * 2;
  const scale =
    availW > 0 && availH > 0
      ? Math.min(availW / profile.labelWidthMm, availH / profile.labelHeightMm)
      : 0;

  // Center the label in the remaining space, keeping room for the rulers.
  const labelWpx = profile.labelWidthMm * scale;
  const labelHpx = profile.labelHeightMm * scale;
  const originX = RULER_PX + PAD + Math.max(0, (availW - labelWpx) / 2);
  const originY = RULER_PX + PAD + Math.max(0, (availH - labelHpx) / 2);

  const safeOriginX = originX + dotsToMm(profile.leftOffsetDots, profile.dpmm) * scale;
  const safeOriginY = originY + dotsToMm(profile.topOffsetDots, profile.dpmm) * scale;

  const handleStageMouseDown = (e: Konva.KonvaEventObject<MouseEvent>) => {
    // Deselect when clicking the background or zone overlay (not an element).
    if (e.target === e.target.getStage() || e.target.name() === 'background') {
      select(null);
    }
  };

  return (
    <div className="canvas-pane">
      <div className="canvas-toolbar">
        {ADD_BUTTONS.map((b) => (
          <button key={b.type} className="btn btn-small" onClick={() => addElement(b.type)}>
            {b.label}
          </button>
        ))}
      </div>
      <div ref={containerRef} className="canvas-container">
        {scale > 0 && (
          <Stage width={size.width} height={size.height} onMouseDown={handleStageMouseDown}>
            <Layer>
              <Rect
                name="background"
                width={size.width}
                height={size.height}
                fill="rgba(30,30,32,0.92)"
              />
              <Rulers profile={profile} scale={scale} originX={originX} originY={originY} />
              <Group x={originX} y={originY}>
                <ZoneOverlay profile={profile} scale={scale} />
              </Group>
              <Group x={safeOriginX} y={safeOriginY}>
                {elements.map((el) => (
                  <ElementNode
                    key={el.id}
                    element={el}
                    scale={scale}
                    dpmm={profile.dpmm}
                    selected={el.id === selectedId}
                  />
                ))}
              </Group>
            </Layer>
          </Stage>
        )}
      </div>
    </div>
  );
}
