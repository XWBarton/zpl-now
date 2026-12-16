import { useMemo } from 'react';
import { Rect, Circle, Group, Line } from 'react-konva';
import type { LabelProfile } from '../../profiles/builtins';
import { dotsToMm } from '../../utils/units';

interface Props {
  profile: LabelProfile;
  scale: number; // px per mm
}

/** Diagonal-hatch pattern tile used for the margin zone. */
function makeHatchTile(): HTMLCanvasElement {
  const tile = document.createElement('canvas');
  tile.width = 8;
  tile.height = 8;
  const ctx = tile.getContext('2d')!;
  ctx.fillStyle = 'rgba(140, 140, 145, 0.25)';
  ctx.fillRect(0, 0, 8, 8);
  ctx.strokeStyle = 'rgba(110, 110, 115, 0.5)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-2, 10);
  ctx.lineTo(10, -2);
  ctx.moveTo(-2, 2);
  ctx.lineTo(2, -2);
  ctx.moveTo(6, 10);
  ctx.lineTo(10, 6);
  ctx.stroke();
  return tile;
}

/**
 * Draws the physical label (hatched margin zone) and the printable safe zone
 * (white, clipped to a circle for circular profiles), plus a 1 mm grid.
 * Coordinates are relative to the label's top-left corner.
 */
export default function ZoneOverlay({ profile, scale }: Props) {
  const hatch = useMemo(makeHatchTile, []);

  const labelW = profile.labelWidthMm * scale;
  const labelH = profile.labelHeightMm * scale;
  const safeX = dotsToMm(profile.leftOffsetDots, profile.dpmm) * scale;
  const safeY = dotsToMm(profile.topOffsetDots, profile.dpmm) * scale;
  const safeW = profile.printableWidthMm * scale;
  const safeH = profile.printableHeightMm * scale;
  const isCircle = profile.shape === 'circle';

  const gridLines = useMemo(() => {
    const lines: { points: number[] }[] = [];
    for (let mm = 1; mm < profile.printableWidthMm; mm += 1) {
      lines.push({ points: [safeX + mm * scale, safeY, safeX + mm * scale, safeY + safeH] });
    }
    for (let mm = 1; mm < profile.printableHeightMm; mm += 1) {
      lines.push({ points: [safeX, safeY + mm * scale, safeX + safeW, safeY + mm * scale] });
    }
    return lines;
  }, [profile, scale, safeX, safeY, safeW, safeH]);

  const clipSafeZone = isCircle
    ? (ctx: { beginPath(): void; arc(x: number, y: number, r: number, a0: number, a1: number): void }) => {
        ctx.beginPath();
        ctx.arc(safeX + safeW / 2, safeY + safeH / 2, safeW / 2, 0, Math.PI * 2);
      }
    : undefined;

  return (
    <Group>
      {/* Margin zone: full physical label, hatched */}
      <Rect
        width={labelW}
        height={labelH}
        fillPatternImage={hatch as unknown as HTMLImageElement}
        cornerRadius={isCircle ? labelW / 2 : 2 * scale}
        shadowColor="black"
        shadowBlur={12}
        shadowOpacity={0.35}
        shadowOffsetY={2}
      />

      {/* Safe zone: white printable area (+ grid), circle-clipped if needed */}
      <Group clipFunc={clipSafeZone}>
        {isCircle ? (
          <Circle
            x={safeX + safeW / 2}
            y={safeY + safeH / 2}
            radius={safeW / 2}
            fill="#ffffff"
          />
        ) : (
          <Rect x={safeX} y={safeY} width={safeW} height={safeH} fill="#ffffff" />
        )}
        {gridLines.map((l, i) => (
          <Line key={i} points={l.points} stroke="rgba(0,90,200,0.07)" strokeWidth={1} />
        ))}
      </Group>

      {/* Safe-zone boundary */}
      {isCircle ? (
        <Circle
          x={safeX + safeW / 2}
          y={safeY + safeH / 2}
          radius={safeW / 2}
          stroke="rgba(0,122,255,0.45)"
          strokeWidth={1}
          dash={[4, 3]}
          listening={false}
        />
      ) : (
        <Rect
          x={safeX}
          y={safeY}
          width={safeW}
          height={safeH}
          stroke="rgba(0,122,255,0.45)"
          strokeWidth={1}
          dash={[4, 3]}
          listening={false}
        />
      )}

      {/* Physical label outline */}
      <Rect
        width={labelW}
        height={labelH}
        stroke="rgba(120,120,125,0.8)"
        strokeWidth={1}
        cornerRadius={isCircle ? labelW / 2 : 2 * scale}
        listening={false}
      />
    </Group>
  );
}
