import { Group, Rect, Text } from 'react-konva';
import type {
  BarcodeElement,
  BoxElement,
  LabelElement,
  LineElement,
  TextElement,
} from '../../../store/labelStore';
import type { Dpmm } from '../../../utils/units';
import DraggableElement from './DraggableElement';

interface ElementProps<T extends LabelElement> {
  element: T;
  scale: number; // px per mm
  dpmm: Dpmm;
  selected: boolean;
}

function TextNode({ element, scale, dpmm, selected }: ElementProps<TextElement>) {
  const fontPx = (element.fontSizeDots / dpmm) * scale;
  const approxW = fontPx * 0.55 * Math.max(element.text.length, 1);
  return (
    <DraggableElement
      element={element}
      scale={scale}
      selected={selected}
      boundsPx={{ width: approxW, height: fontPx }}
    >
      <Text
        text={element.text}
        fontSize={fontPx}
        fontFamily="Helvetica, Arial, sans-serif"
        fontStyle={element.bold ? 'bold' : 'normal'}
        fill="#111111"
      />
    </DraggableElement>
  );
}

/** Schematic barcode preview; the live ZPL render is the source of truth. */
function BarcodeNode({ element, scale, dpmm, selected }: ElementProps<BarcodeElement>) {
  const is2d = element.barcodeType === 'qr' || element.barcodeType === 'datamatrix';
  const modulePx = (element.moduleDots / dpmm) * scale;
  const heightPx = element.heightMm * scale;

  if (is2d) {
    const cells = 15;
    const cellPx = Math.max(modulePx, 1.5);
    const sizePx = cells * cellPx;
    const squares = [];
    for (let r = 0; r < cells; r++) {
      for (let c = 0; c < cells; c++) {
        // Deterministic pseudo-random fill so the preview is stable.
        const on = ((r * 31 + c * 17 + element.data.length * 7) % 5) < 2 ||
          r < 2 || c < 2 || (r > cells - 3 && c < 3);
        if (on) {
          squares.push(
            <Rect key={`${r}-${c}`} x={c * cellPx} y={r * cellPx} width={cellPx} height={cellPx} fill="#111" />,
          );
        }
      }
    }
    return (
      <DraggableElement
        element={element}
        scale={scale}
        selected={selected}
        boundsPx={{ width: sizePx, height: sizePx }}
      >
        <Group>{squares}</Group>
      </DraggableElement>
    );
  }

  const bars = [];
  let x = 0;
  for (let i = 0; i < element.data.length * 4 + 8; i++) {
    const w = modulePx * (((i * 13 + element.data.length * 5) % 3) + 1);
    if (i % 2 === 0) {
      bars.push(<Rect key={i} x={x} y={0} width={w} height={heightPx} fill="#111" />);
    }
    x += w;
  }
  return (
    <DraggableElement
      element={element}
      scale={scale}
      selected={selected}
      boundsPx={{ width: x, height: heightPx + (element.humanReadable ? 10 : 0) }}
    >
      <Group>
        {bars}
        {element.humanReadable && (
          <Text
            y={heightPx + 1}
            width={x}
            align="center"
            text={element.data}
            fontSize={Math.max(8, 1.8 * scale * 0.55)}
            fontFamily="Helvetica, Arial, sans-serif"
            fill="#111"
          />
        )}
      </Group>
    </DraggableElement>
  );
}

function LineNode({ element, scale, dpmm, selected }: ElementProps<LineElement>) {
  const thickPx = Math.max((element.thicknessDots / dpmm) * scale, 1);
  const lenPx = element.lengthMm * scale;
  const horizontal = element.orientation === 'horizontal';
  const w = horizontal ? lenPx : thickPx;
  const h = horizontal ? thickPx : lenPx;
  return (
    <DraggableElement
      element={element}
      scale={scale}
      selected={selected}
      boundsPx={{ width: w, height: h }}
    >
      <Rect width={w} height={h} fill="#111" />
    </DraggableElement>
  );
}

function BoxNode({ element, scale, dpmm, selected }: ElementProps<BoxElement>) {
  const borderPx = Math.max((element.borderDots / dpmm) * scale, 1);
  const w = element.widthMm * scale;
  const h = element.heightMm * scale;
  return (
    <DraggableElement
      element={element}
      scale={scale}
      selected={selected}
      boundsPx={{ width: w, height: h }}
    >
      <Rect
        width={w}
        height={h}
        stroke="#111"
        strokeWidth={borderPx}
        fill={element.fill ? '#111' : undefined}
      />
    </DraggableElement>
  );
}

export default function ElementNode(props: {
  element: LabelElement;
  scale: number;
  dpmm: Dpmm;
  selected: boolean;
}) {
  switch (props.element.type) {
    case 'text':
      return <TextNode {...props} element={props.element} />;
    case 'barcode':
      return <BarcodeNode {...props} element={props.element} />;
    case 'line':
      return <LineNode {...props} element={props.element} />;
    case 'box':
      return <BoxNode {...props} element={props.element} />;
  }
}
