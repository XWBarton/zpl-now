import type { ReactNode } from 'react';
import { Group, Rect } from 'react-konva';
import type Konva from 'konva';
import { useLabelStore, type LabelElement } from '../../../store/labelStore';
import { snapMm } from '../../../utils/units';

interface Props {
  element: LabelElement;
  scale: number; // px per mm
  selected: boolean;
  /** Bounding box of the visual, in px, for the selection outline. */
  boundsPx: { width: number; height: number };
  children: ReactNode;
}

/**
 * Shared drag/select wrapper. Positions are mm relative to the printable-area
 * origin; dragging snaps live to the 0.5 mm grid.
 */
export default function DraggableElement({
  element,
  scale,
  selected,
  boundsPx,
  children,
}: Props) {
  const { select, updateElement } = useLabelStore();
  const snapPx = 0.5 * scale;

  const snap = (v: number) => Math.round(v / snapPx) * snapPx;

  const handleDragMove = (e: Konva.KonvaEventObject<DragEvent>) => {
    e.target.position({ x: snap(e.target.x()), y: snap(e.target.y()) });
  };

  const handleDragEnd = (e: Konva.KonvaEventObject<DragEvent>) => {
    updateElement(element.id, {
      xMm: snapMm(e.target.x() / scale),
      yMm: snapMm(e.target.y() / scale),
    });
  };

  return (
    <Group
      x={element.xMm * scale}
      y={element.yMm * scale}
      rotation={element.rotation}
      draggable
      onMouseDown={() => select(element.id)}
      onTap={() => select(element.id)}
      onDragMove={handleDragMove}
      onDragEnd={handleDragEnd}
    >
      {children}
      {selected && (
        <Rect
          x={-2}
          y={-2}
          width={boundsPx.width + 4}
          height={boundsPx.height + 4}
          stroke="#007aff"
          strokeWidth={1.5}
          dash={[3, 2]}
          listening={false}
        />
      )}
    </Group>
  );
}
