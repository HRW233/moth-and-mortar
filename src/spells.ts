import type { InkId, Loadout, Point, Spell, SpellStats, Stroke, TrickId } from './types';

export interface InkInfo {
  id: InkId;
  label: string;
  paint: string;
  bright: string;
  glow: string;
  blurb: string;
  trait: string;
}

export const INKS: Record<InkId, InkInfo> = {
  ember: {
    id: 'ember',
    label: 'Ember',
    paint: '#D94A32',
    bright: '#FF8A5C',
    glow: '#FF6B4A',
    blurb: 'Burns for +20% damage.',
    trait: 'Sears foes',
  },
  tide: {
    id: 'tide',
    label: 'Tide',
    paint: '#0A8C86',
    bright: '#6FE7D0',
    glow: '#4DD9C4',
    blurb: 'Slows whatever it touches.',
    trait: 'Slows on hit',
  },
  gale: {
    id: 'gale',
    label: 'Gale',
    paint: '#A66A05',
    bright: '#FFD166',
    glow: '#FFC857',
    blurb: 'Flies fast and knocks foes back.',
    trait: 'Fast and pushing',
  },
  hex: {
    id: 'hex',
    label: 'Hex',
    paint: '#673DBE',
    bright: '#C0A2FF',
    glow: '#B18CFF',
    blurb: 'Bursts on impact.',
    trait: 'Bursts on impact',
  },
};

export const INK_ORDER: InkId[] = ['ember', 'tide', 'gale', 'hex'];
export const SLOT_COUNT = 3;

export interface TrickInfo {
  id: TrickId;
  label: string;
  blurb: string;
  trait: string;
}

/** What the player chooses the spell to do. Ink adds an element; the trick sets the behavior. */
export const TRICKS: Record<TrickId, TrickInfo> = {
  fork: { id: 'fork', label: 'Fork', blurb: 'Fires 3 shots.', trait: 'Forks ×3' },
  ward: { id: 'ward', label: 'Ward', blurb: 'Adds 6 ward when cast.', trait: 'Ward +6' },
  pierce: { id: 'pierce', label: 'Pierce', blurb: 'Hits 3 foes in a line.', trait: 'Pierces 2' },
  seek: { id: 'seek', label: 'Seek', blurb: 'Fires 2 shots that chase foes.', trait: 'Seeks foes' },
};

export const TRICK_ORDER: TrickId[] = ['fork', 'ward', 'pierce', 'seek'];

export function normalizeTrick(value: unknown): TrickId {
  return TRICK_ORDER.includes(value as TrickId) ? (value as TrickId) : 'pierce';
}

/** Older saves stored shape-made forks, wards, pierce, and seeking. Map them to the closest trick. */
export function inferTrickFromStats(stats: Partial<SpellStats> | undefined): TrickId {
  const forks = Number(stats?.forks) || 1;
  const ward = Number(stats?.ward) || 0;
  const pierce = Number(stats?.pierce) || 0;
  const homing = !!stats?.homing;
  if (forks >= 3) return 'fork';
  if (ward >= 4) return 'ward';
  if (pierce > 0) return 'pierce';
  if (homing || forks === 2) return 'seek';
  return 'pierce';
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

function sanitize(points: Point[]): Point[] {
  const out: Point[] = [];
  for (const p of points) {
    if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) continue;
    const q = { x: clamp(p.x, 0, 1), y: clamp(p.y, 0, 1) };
    if (!out.length || dist(out[out.length - 1], q) >= 0.004) out.push(q);
  }
  return out;
}

function pathLength(points: Point[]): number {
  let len = 0;
  for (let i = 1; i < points.length; i++) len += dist(points[i - 1], points[i]);
  return len;
}

function resample(points: Point[], step: number): Point[] {
  if (points.length < 2) return points.slice();
  const out: Point[] = [points[0]];
  let carry = 0;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    const seg = dist(a, b);
    if (seg < 1e-8) continue;
    let d = step - carry;
    while (d <= seg) {
      const t = d / seg;
      out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
      d += step;
    }
    carry = seg - (d - step);
  }
  const last = points[points.length - 1];
  if (dist(out[out.length - 1], last) > step * 0.25) out.push(last);
  return out;
}

function cross(a: Point, b: Point, c: Point): number {
  return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
}

function onSegment(a: Point, b: Point, p: Point, eps: number): boolean {
  return (
    Math.min(a.x, b.x) - eps <= p.x &&
    p.x <= Math.max(a.x, b.x) + eps &&
    Math.min(a.y, b.y) - eps <= p.y &&
    p.y <= Math.max(a.y, b.y) + eps
  );
}

function segmentsMeet(a: Point, b: Point, c: Point, d: Point): boolean {
  const eps = 1e-6;
  const o1 = cross(a, b, c);
  const o2 = cross(a, b, d);
  const o3 = cross(c, d, a);
  const o4 = cross(c, d, b);
  if (o1 * o2 < 0 && o3 * o4 < 0) return true;
  if (Math.abs(o1) < eps && onSegment(a, b, c, eps)) return true;
  if (Math.abs(o2) < eps && onSegment(a, b, d, eps)) return true;
  if (Math.abs(o3) < eps && onSegment(c, d, a, eps)) return true;
  if (Math.abs(o4) < eps && onSegment(c, d, b, eps)) return true;
  return false;
}

interface StrokeFeatures {
  length: number;
  turns: number;
  signedTurn: number;
  closed: boolean;
  diag: number;
}

function strokeFeatures(points: Point[]): StrokeFeatures {
  const length = pathLength(points);
  const res = resample(points, 0.028);
  let turns = 0;
  let signed = 0;
  let lastSharp = -10;
  for (let i = 1; i < res.length - 1; i++) {
    const a = res[i - 1];
    const b = res[i];
    const c = res[i + 1];
    const v1x = b.x - a.x;
    const v1y = b.y - a.y;
    const v2x = c.x - b.x;
    const v2y = c.y - b.y;
    const ang = Math.atan2(v1x * v2y - v1y * v2x, v1x * v2x + v1y * v2y);
    signed += ang;
    if (Math.abs(ang) > 0.98 && i - lastSharp >= 2) {
      turns += 1;
      lastSharp = i;
    }
  }
  let minX = 1;
  let maxX = 0;
  let minY = 1;
  let maxY = 0;
  for (const p of points) {
    minX = Math.min(minX, p.x);
    maxX = Math.max(maxX, p.x);
    minY = Math.min(minY, p.y);
    maxY = Math.max(maxY, p.y);
  }
  const diag = Math.hypot(maxX - minX, maxY - minY);
  const endGap = dist(points[0], points[points.length - 1]);
  const closed = length > 0.42 && endGap < Math.max(0.07, 0.2 * diag);
  return { length, turns, signedTurn: signed, closed, diag };
}

/** Count crossings between whole strokes and within a single stroke. */
function countCrossings(strokes: Stroke[]): number {
  const lines: { pts: Point[]; closed: boolean }[] = [];
  for (const s of strokes) {
    const pts = resample(s.points, 0.042);
    if (pts.length < 2 || pathLength(pts) <= 0.1) continue;
    const closed = s.points.length > 3 && dist(s.points[0], s.points[s.points.length - 1]) < 0.06;
    lines.push({ pts, closed });
  }
  let count = 0;
  for (let a = 0; a < lines.length; a++) {
    const pa = lines[a].pts;
    for (let b = a; b < lines.length; b++) {
      const pb = lines[b].pts;
      const sa = pa.length - 1;
      const sb = pb.length - 1;
      for (let i = 0; i < sa; i++) {
        const jStart = a === b ? i + 2 : 0;
        for (let j = jStart; j < sb; j++) {
          // Neighbouring segments share an endpoint. For a closed loop, the
          // last and first segments also touch at the seam.
          if (a === b && i === 0 && j === sb - 1 && lines[a].closed) continue;
          if (segmentsMeet(pa[i], pa[i + 1], pb[j], pb[j + 1])) {
            count += 1;
            if (count >= 6) return count;
          }
        }
      }
    }
  }
  return count;
}

export function analyzeStrokes(rawStrokes: Stroke[], ink: InkId, trick: TrickId = 'pierce'): Spell | null {
  const strokes: Stroke[] = rawStrokes
    .map((s) => ({ points: sanitize(s.points) }))
    .filter((s) => s.points.length >= 2);
  if (!strokes.length) return null;

  let totalLength = 0;
  let sharpTurns = 0;
  let signedTurn = 0;
  let closedCount = 0;
  let maxDiag = 0;
  let minX = 1;
  let maxX = 0;
  let minY = 1;
  let maxY = 0;
  for (const s of strokes) {
    const f = strokeFeatures(s.points);
    totalLength += f.length;
    sharpTurns += f.turns;
    signedTurn += f.signedTurn;
    if (f.closed) closedCount += 1;
    maxDiag = Math.max(maxDiag, f.diag);
    for (const p of s.points) {
      minX = Math.min(minX, p.x);
      maxX = Math.max(maxX, p.x);
      minY = Math.min(minY, p.y);
      maxY = Math.max(maxY, p.y);
    }
  }
  const overallDiag = Math.hypot(maxX - minX, maxY - minY);
  if (totalLength < 0.26 || overallDiag < 0.14) return null;

  const crossings = countCrossings(strokes);
  const coils = Math.round(Math.abs(signedTurn) / (Math.PI * 2));
  const loops = clamp(Math.max(coils, closedCount + crossings), 0, 2);

  const measure = Math.min(totalLength, 3.4);
  const power = clamp(
    Math.round(4.5 + measure * 2.0 + sharpTurns * 0.8 + loops * 0.5),
    4,
    18,
  );
  const cooldown = Math.round(clamp(0.8 + power * 0.06, 1.05, 2.0) * 20) / 20;
  const reach = clamp(Math.round(3.5 + measure * 1.9), 4, 10);
  // The player's chosen trick decides how the spell fights. The drawing sets its
  // power, tempo, reach, and name; the ink adds its element.
  const chosen = normalizeTrick(trick);
  const forks = chosen === 'fork' ? 3 : chosen === 'seek' ? 2 : 1;
  const ward = chosen === 'ward' ? 6 : 0;
  const pierce = chosen === 'pierce' ? 2 : 0;
  const homing = chosen === 'seek';

  const stats: SpellStats = {
    power,
    cooldown,
    forks,
    ward,
    pierce,
    homing,
    reach,
    length: Math.round(totalLength * 100) / 100,
    turns: sharpTurns,
    loops,
  };

  let archetype = 'Wisp';
  if (loops >= 2) archetype = 'Knot';
  else if (loops === 1) archetype = sharpTurns >= 3 ? 'Seal' : 'Halo';
  else if (sharpTurns >= 5) archetype = 'Fang';
  else if (sharpTurns >= 3) archetype = 'Hook';

  return {
    ink,
    trick: chosen,
    strokes,
    name: `${INKS[ink].label} ${archetype}`,
    archetype,
    stats,
    boundAt: Date.now(),
  };
}

export function spellTraits(spell: Spell): string[] {
  return [INKS[spell.ink].trait, TRICKS[normalizeTrick(spell.trick)].trait];
}

export interface GlyphPaintOptions {
  color: string;
  glow?: string;
  lineWidth?: number;
  padding?: number;
  ghost?: boolean;
  glowBlur?: number;
  alpha?: number;
}

/** Draw normalized strokes so they are centered in a square inside (w, h). */
export function drawStrokes(
  ctx: CanvasRenderingContext2D,
  strokes: Stroke[],
  w: number,
  h: number,
  opts: GlyphPaintOptions,
): void {
  const base = Math.min(w, h);
  const pad = opts.padding ?? 0.14;
  const offsetX = (w - base) / 2 + pad * base;
  const offsetY = (h - base) / 2 + pad * base;
  const inner = base * (1 - pad * 2);
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = opts.color;
  ctx.globalAlpha = opts.alpha ?? 1;
  ctx.lineWidth = opts.lineWidth ?? base * 0.036;
  if (opts.glow) {
    ctx.shadowColor = opts.glow;
    ctx.shadowBlur = base * (opts.glowBlur ?? 0.08);
  }
  if (opts.ghost) ctx.setLineDash([base * 0.012, base * 0.03]);
  for (const stroke of strokes) {
    const pts = stroke.points;
    if (!pts.length) continue;
    ctx.beginPath();
    const x0 = offsetX + pts[0].x * inner;
    const y0 = offsetY + pts[0].y * inner;
    ctx.moveTo(x0, y0);
    if (pts.length === 1) {
      ctx.lineTo(x0 + 0.01, y0 + 0.01);
    } else {
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(offsetX + pts[i].x * inner, offsetY + pts[i].y * inner);
      }
    }
    ctx.stroke();
  }
  ctx.restore();
}

/** Repaint a DOM canvas at device resolution to fit its CSS box. */
export function paintGlyph(
  canvas: HTMLCanvasElement,
  strokes: Stroke[],
  opts: GlyphPaintOptions,
  fallbackSize = 72,
): void {
  const rect = canvas.getBoundingClientRect();
  const cssW = rect.width || Number(canvas.dataset.size) || fallbackSize;
  const cssH = rect.height || cssW;
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  const pw = Math.max(1, Math.round(cssW * dpr));
  const ph = Math.max(1, Math.round(cssH * dpr));
  if (canvas.width !== pw || canvas.height !== ph) {
    canvas.width = pw;
    canvas.height = ph;
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, cssW, cssH);
  drawStrokes(ctx, strokes, cssW, cssH, opts);
}

/** Build a standalone glowing glyph image for use inside the battle engine. */
export function renderGlyphTexture(
  strokes: Stroke[],
  color: string,
  glow: string,
  size = 128,
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const opts: GlyphPaintOptions = {
      color,
      glow,
      lineWidth: size * 0.075,
      padding: 0.16,
      glowBlur: 0.15,
    };
    drawStrokes(ctx, strokes, size, size, opts);
    drawStrokes(ctx, strokes, size, size, { ...opts, glow: undefined, lineWidth: size * 0.055 });
  }
  return canvas;
}

export function makeZigzag(): Stroke {
  return {
    points: [
      { x: 0.64, y: 0.12 },
      { x: 0.26, y: 0.32 },
      { x: 0.58, y: 0.36 },
      { x: 0.24, y: 0.55 },
      { x: 0.56, y: 0.59 },
      { x: 0.26, y: 0.77 },
      { x: 0.66, y: 0.82 },
      { x: 0.44, y: 0.9 },
    ],
  };
}

export function makeHalo(): Stroke {
  const points: Point[] = [];
  const n = 44;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const a = -Math.PI / 2 + t * Math.PI * 2;
    const wobble = 1 + 0.05 * Math.sin(a * 3 + 0.4);
    points.push({ x: 0.5 + Math.cos(a) * 0.29 * wobble, y: 0.51 + Math.sin(a) * 0.27 * wobble });
  }
  return { points };
}

export function makeKnot(): Stroke {
  const points: Point[] = [];
  const n = 92;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const a = t * Math.PI * 2;
    points.push({ x: 0.5 + Math.sin(a) * 0.3, y: 0.5 + Math.sin(a * 2) * 0.22 });
  }
  return { points };
}

export const GHOST_STROKES: Stroke[][] = [[makeZigzag()], [makeHalo()], [makeKnot()]];

export function createStarterLoadout(): Loadout {
  const ember = analyzeStrokes([makeZigzag()], 'ember', 'pierce');
  const tide = analyzeStrokes([makeHalo()], 'tide', 'ward');
  const hex = analyzeStrokes([makeKnot()], 'hex', 'fork');
  return [ember, tide, hex];
}
