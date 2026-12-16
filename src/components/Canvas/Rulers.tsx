import { Group, Line, Text, Rect } from 'react-konva';
import type { LabelProfile } from '../../profiles/builtins';

export const RULER_PX = 26;

interface Props {
  profile: LabelProfile;
  scale: number; // px per mm
  originX: number; // label top-left in stage px
  originY: number;
}

const TICK_COLOR = 'rgba(140,140,145,0.9)';
const LABEL_COLOR = 'rgba(140,140,145,1)';

/** mm rulers along the top and left edges of the label. */
export default function Rulers({ profile, scale, originX, originY }: Props) {
  const wMm = Math.ceil(profile.labelWidthMm);
  const hMm = Math.ceil(profile.labelHeightMm);

  const topTicks = [];
  for (let mm = 0; mm <= wMm; mm++) {
    const x = originX + mm * scale;
    const major = mm % 5 === 0;
    topTicks.push(
      <Line
        key={`t${mm}`}
        points={[x, originY - (major ? 10 : 5), x, originY - 1]}
        stroke={TICK_COLOR}
        strokeWidth={1}
      />,
    );
    if (major) {
      topTicks.push(
        <Text
          key={`tl${mm}`}
          x={x + 2}
          y={originY - RULER_PX + 4}
          text={String(mm)}
          fontSize={9}
          fontFamily="-apple-system, system-ui"
          fill={LABEL_COLOR}
        />,
      );
    }
  }

  const leftTicks = [];
  for (let mm = 0; mm <= hMm; mm++) {
    const y = originY + mm * scale;
    const major = mm % 5 === 0;
    leftTicks.push(
      <Line
        key={`l${mm}`}
        points={[originX - (major ? 10 : 5), y, originX - 1, y]}
        stroke={TICK_COLOR}
        strokeWidth={1}
      />,
    );
    if (major) {
      leftTicks.push(
        <Text
          key={`ll${mm}`}
          x={originX - RULER_PX + 2}
          y={y + 2}
          text={String(mm)}
          fontSize={9}
          fontFamily="-apple-system, system-ui"
          fill={LABEL_COLOR}
        />,
      );
    }
  }

  return (
    <Group listening={false}>
      <Rect
        x={originX - 1}
        y={originY - RULER_PX}
        width={wMm * scale + 2}
        height={RULER_PX - 1}
      />
      {topTicks}
      {leftTicks}
    </Group>
  );
}
