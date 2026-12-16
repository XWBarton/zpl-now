/**
 * Parametric lab container models for the 3D view. Each is a solid of
 * revolution: `body` is a lathe profile of [radiusMm, zMm] points from the
 * bottom (z up), `cap` likewise. Dimensions approximate published specs —
 * close enough to judge label placement, not engineering drawings.
 */
export interface TubeModel {
  id: string;
  name: string;
  /** Lathe profile of the tube body: [radius, z] in mm, bottom → top. */
  body: [number, number][];
  /** Lathe profile of the cap, drawn in a different material. */
  cap?: [number, number][];
  /** Radius of the (roughly cylindrical) section where a side label sits. */
  labelRadiusMm: number;
  /** z of the bottom edge of the side-label band. */
  labelBottomZMm: number;
  /** Flat cap-top for spot labels: z height and radius. */
  capTop?: { zMm: number; radiusMm: number };
  /** Overall height, used to frame the camera. */
  heightMm: number;
}

export const TUBE_MODELS: TubeModel[] = [
  {
    id: 'eppendorf-1.5',
    name: 'Eppendorf 1.5mL',
    body: [
      [0, 0],
      [1.8, 0.5],
      [3.0, 6],
      [4.6, 16],
      [5.4, 20],
      [5.4, 37],
      [6.2, 37.5],
      [6.2, 39],
      [5.4, 39],
    ],
    cap: [
      [0, 44],
      [5.0, 44],
      [5.6, 43.5],
      [5.6, 40.5],
      [4.9, 39.2],
      [0, 39],
    ],
    labelRadiusMm: 5.4,
    labelBottomZMm: 22,
    capTop: { zMm: 44.05, radiusMm: 5.0 },
    heightMm: 44,
  },
  {
    id: 'eppendorf-2.0',
    name: 'Eppendorf 2mL (round bottom)',
    body: [
      [0, 0],
      [3.2, 0.6],
      [4.8, 2.5],
      [5.4, 6],
      [5.4, 38],
      [6.2, 38.5],
      [6.2, 40],
      [5.4, 40],
    ],
    cap: [
      [0, 45],
      [5.0, 45],
      [5.6, 44.5],
      [5.6, 41.5],
      [4.9, 40.2],
      [0, 40],
    ],
    labelRadiusMm: 5.4,
    labelBottomZMm: 20,
    capTop: { zMm: 45.05, radiusMm: 5.0 },
    heightMm: 45,
  },
  {
    id: 'falcon-15',
    name: 'Falcon 15mL conical',
    body: [
      [0, 0],
      [1.5, 1],
      [8.5, 22],
      [8.5, 109],
    ],
    cap: [
      [8.5, 109],
      [11.0, 109],
      [11.0, 120],
      [10.2, 120],
      [0, 120],
    ],
    labelRadiusMm: 8.5,
    labelBottomZMm: 45,
    capTop: { zMm: 120.05, radiusMm: 10.2 },
    heightMm: 120,
  },
  {
    id: 'falcon-50',
    name: 'Falcon 50mL conical',
    body: [
      [0, 0],
      [2.5, 1],
      [14.5, 19],
      [14.5, 102],
    ],
    cap: [
      [14.5, 102],
      [17.5, 102],
      [17.5, 114],
      [16.5, 114],
      [0, 114],
    ],
    labelRadiusMm: 14.5,
    labelBottomZMm: 40,
    capTop: { zMm: 114.05, radiusMm: 16.5 },
    heightMm: 114,
  },
  {
    id: 'bottle-300',
    name: '300mL media bottle',
    body: [
      [0, 0],
      [33, 0.8],
      [34, 3],
      [34, 95],
      [30, 105],
      [18, 110],
      [16.5, 112],
      [16.5, 118],
    ],
    cap: [
      [16.5, 118],
      [19, 118],
      [19, 130],
      [18, 130],
      [0, 130],
    ],
    labelRadiusMm: 34,
    labelBottomZMm: 30,
    capTop: { zMm: 130.05, radiusMm: 18 },
    heightMm: 130,
  },
];

/** Sensible default tube for each built-in label profile. */
const DEFAULT_TUBE: Record<string, string> = {
  'eppendorf-1.5ml-side': 'eppendorf-1.5',
  'eppendorf-0.5ml-side': 'eppendorf-1.5',
  'eppendorf-cap-spot': 'eppendorf-1.5',
  'standard-2x1': 'falcon-50',
  'shipping-4x6': 'bottle-300',
};

export function defaultTubeFor(profileId: string): TubeModel {
  const id = DEFAULT_TUBE[profileId];
  return TUBE_MODELS.find((t) => t.id === id) ?? TUBE_MODELS[0];
}
