export interface SQ9Level {
  angle: number;
  label: string;
  price: number;
  type: 'RESISTANCE' | 'SUPPORT' | 'PIVOT';
  isCardinal: boolean;
}

export interface GannFanRay {
  ratio: string;
  multiplier: number;
  color: string;
  isMain: boolean;
  points: { time: number; value: number }[];
}

export function calculateSquareOf9(
  pivotPrice: number,
  cycles: number = 2,
  stepDegrees: number = 45,
  unitScale: number = 1
): SQ9Level[] {
  if (pivotPrice <= 0) return [];

  const safeUnitScale = Number.isFinite(unitScale) && unitScale > 0 ? unitScale : 1;

  let multiplier = 1;
  let normalized = pivotPrice;
  while (normalized < 100) {
    normalized *= 10;
    multiplier *= 10;
  }
  while (normalized > 10000) {
    normalized /= 10;
    multiplier /= 10;
  }

  const root = Math.sqrt(normalized);
  const levels: SQ9Level[] = [
    {
      angle: 0,
      label: 'SQ9 Pivot (0°)',
      price: Number(pivotPrice.toFixed(2)),
      type: 'PIVOT',
      isCardinal: true,
    },
  ];

  const maxDegrees = cycles * 360;

  for (let deg = stepDegrees; deg <= maxDegrees; deg += stepDegrees) {
    const rootDelta = (deg / 180) * safeUnitScale;
    const isCardinal = deg % 90 === 0;

    const resRoot = root + rootDelta;
    const resPrice = (resRoot * resRoot) / multiplier;
    levels.push({
      angle: deg,
      label: `SQ9 +${deg}°`,
      price: Number(resPrice.toFixed(2)),
      type: 'RESISTANCE',
      isCardinal,
    });

    const supRoot = root - rootDelta;
    if (supRoot > 0) {
      const supPrice = (supRoot * supRoot) / multiplier;
      levels.push({
        angle: -deg,
        label: `SQ9 -${deg}°`,
        price: Number(supPrice.toFixed(2)),
        type: 'SUPPORT',
        isCardinal,
      });
    }
  }

  return levels.sort((a, b) => b.price - a.price);
}

export function calculateGannFan(params: {
  pivotTime: number;
  pivotPrice: number;
  direction: 'UP' | 'DOWN';
  pricePerBar: number;
  timestamps: number[];
}): GannFanRay[] {
  const { pivotTime, pivotPrice, direction, pricePerBar, timestamps } = params;
  const dirSign = direction === 'UP' ? 1 : -1;

  const GANN_ANGLES = [
    { ratio: '8x1', multiplier: 8, color: '#64748B', isMain: false },
    { ratio: '4x1', multiplier: 4, color: '#38BDF8', isMain: false },
    { ratio: '3x1', multiplier: 3, color: '#818CF8', isMain: false },
    { ratio: '2x1', multiplier: 2, color: '#4ADE80', isMain: false },
    { ratio: '1x1', multiplier: 1, color: '#FACC15', isMain: true },
    { ratio: '1x2', multiplier: 0.5, color: '#FB923C', isMain: false },
    { ratio: '1x3', multiplier: 0.3333, color: '#F472B6', isMain: false },
    { ratio: '1x4', multiplier: 0.25, color: '#EF4444', isMain: false },
    { ratio: '1x8', multiplier: 0.125, color: '#94A3B8', isMain: false },
  ];

  const validTimestamps = timestamps.filter((t) => t >= pivotTime);

  return GANN_ANGLES.map((angle) => {
    const points = validTimestamps.map((ts, barIndex) => {
      const price =
        pivotPrice + dirSign * angle.multiplier * pricePerBar * barIndex;
      return {
        time: ts,
        value: Number(Math.max(0, price).toFixed(2)),
      };
    });

    return {
      ...angle,
      points,
    };
  });
}

export function calculateAutoFanScale(
  candles: { high: number; low: number; close: number }[]
): number {
  if (!candles.length) return 1;
  const slice = candles.slice(-14);
  const sumRange = slice.reduce((acc, c) => acc + (c.high - c.low), 0);
  const atr = sumRange / slice.length;
  return Number((atr * 0.5).toFixed(4));
}

export const GANN_FAN_ANGLES = [
  { ratio: '8x1', multiplier: 8, color: '#64748B', isMain: false },
  { ratio: '4x1', multiplier: 4, color: '#38BDF8', isMain: false },
  { ratio: '3x1', multiplier: 3, color: '#818CF8', isMain: false },
  { ratio: '2x1', multiplier: 2, color: '#4ADE80', isMain: false },
  { ratio: '1x1', multiplier: 1, color: '#FACC15', isMain: true },
  { ratio: '1x2', multiplier: 0.5, color: '#FB923C', isMain: false },
  { ratio: '1x3', multiplier: 0.3333, color: '#F472B6', isMain: false },
  { ratio: '1x4', multiplier: 0.25, color: '#EF4444', isMain: false },
  { ratio: '1x8', multiplier: 0.125, color: '#94A3B8', isMain: false },
] as const;

export const SQ9_STEPS = [45, 90, 180] as const;

export const SQ9_ANGLES = [45, 90, 135, 180, 225, 270, 315, 360] as const;

export type FanAngleKey = '4x1' | '3x1' | '2x1' | '1x1' | '1x2' | '1x3' | '1x4';

export const FAN_ANGLE_KEYS: FanAngleKey[] = ['4x1', '3x1', '2x1', '1x2', '1x3', '1x4'];

export const GANN_PALETTE = [
  '#FACC15', '#38BDF8', '#4ADE80', '#F472B6', '#FB923C',
  '#A78BFA', '#EF4444', '#22D3EE', '#E879F9', '#94A3B8',
];

export interface SolarDegreeMark { degree: number; label: string; ts: number }

export function solarDegreeMarks(
  anchorTs: number,
  frameSeconds: number,
  degrees: number[] = [...SQ9_ANGLES]
): SolarDegreeMark[] {
  return degrees.map((degree) => ({
    degree,
    label: `${degree}°`,
    ts: anchorTs + degree * frameSeconds,
  }));
}
