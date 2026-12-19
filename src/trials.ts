import type { Loadout, Spell } from './types';
import { INKS, renderGlyphTexture } from './spells';
import { potionNeedsFoe, type NextSpellBuff, type Potion } from './recipes';

export type EnemyType = 'wisp' | 'darter' | 'brute' | 'boss';

export interface SpawnDef {
  type: EnemyType;
  at: number;
  x: number;
}

export interface NightConfig {
  id: number;
  name: string;
  numeral: string;
  title: string;
  blurb: string;
  reward: number;
  hpMult: number;
  speedMult: number;
  accent: string;
  accent2: string;
  boss?: boolean;
  waves: SpawnDef[][];
}

const s = (type: EnemyType, at: number, x: number): SpawnDef => ({ type, at, x });

export const NIGHTS: NightConfig[] = [
  {
    id: 1,
    name: 'Night One',
    numeral: 'I',
    title: 'Cellar Shades',
    blurb: 'Loose shadows creep up from the garden.',
    reward: 12,
    hpMult: 1.15,
    speedMult: 1.05,
    accent: '#FF8A7A',
    accent2: '#6FE7C8',
    waves: [
      [
        s('wisp', 0.4, 0.28),
        s('wisp', 1.2, 0.68),
        s('wisp', 2.0, 0.45),
        s('wisp', 2.8, 0.76),
        s('wisp', 3.6, 0.24),
      ],
      [
        s('wisp', 0.3, 0.2),
        s('darter', 0.9, 0.75),
        s('wisp', 1.5, 0.5),
        s('darter', 2.1, 0.28),
        s('wisp', 2.8, 0.8),
        s('darter', 3.5, 0.55),
        s('wisp', 4.2, 0.35),
      ],
      [
        s('brute', 0.4, 0.5),
        s('wisp', 1.0, 0.2),
        s('wisp', 1.6, 0.8),
        s('darter', 2.3, 0.35),
        s('darter', 2.9, 0.7),
        s('brute', 3.6, 0.3),
        s('wisp', 4.1, 0.55),
        s('darter', 4.8, 0.8),
        s('wisp', 5.4, 0.4),
      ],
    ],
  },
  {
    id: 2,
    name: 'Night Two',
    numeral: 'II',
    title: 'The Glass Orchard',
    blurb: 'Bright things with sharp little teeth come down the rows.',
    reward: 22,
    hpMult: 1.7,
    speedMult: 1.2,
    accent: '#6FE7C8',
    accent2: '#B79CFF',
    waves: [
      [
        s('darter', 0.3, 0.2),
        s('darter', 0.85, 0.8),
        s('wisp', 1.4, 0.5),
        s('wisp', 2.1, 0.25),
        s('darter', 2.8, 0.65),
        s('wisp', 3.5, 0.75),
        s('brute', 4.2, 0.4),
      ],
      [
        s('wisp', 0.2, 0.15),
        s('darter', 0.7, 0.4),
        s('darter', 1.2, 0.75),
        s('wisp', 1.8, 0.6),
        s('brute', 2.5, 0.25),
        s('darter', 3.0, 0.85),
        s('wisp', 3.7, 0.45),
        s('darter', 4.3, 0.2),
        s('wisp', 5.0, 0.7),
      ],
      [
        s('brute', 0.3, 0.25),
        s('brute', 1.0, 0.75),
        s('darter', 1.6, 0.5),
        s('wisp', 2.2, 0.15),
        s('wisp', 2.8, 0.85),
        s('darter', 3.4, 0.35),
        s('darter', 4.0, 0.65),
        s('brute', 4.7, 0.5),
        s('wisp', 5.3, 0.25),
        s('wisp', 5.9, 0.75),
      ],
    ],
  },
  {
    id: 3,
    name: 'Night Three',
    numeral: 'III',
    title: 'The Hollow Crown',
    blurb: 'Something old and crowned is climbing out of the dark.',
    reward: 40,
    hpMult: 2.25,
    speedMult: 1.42,
    accent: '#FFC857',
    accent2: '#FF7A9C',
    boss: true,
    waves: [
      [
        s('wisp', 0.3, 0.2),
        s('wisp', 0.9, 0.6),
        s('darter', 1.4, 0.8),
        s('wisp', 2.0, 0.35),
        s('brute', 2.7, 0.6),
        s('darter', 3.3, 0.25),
      ],
      [
        s('darter', 0.2, 0.15),
        s('darter', 0.65, 0.5),
        s('darter', 1.1, 0.85),
        s('brute', 1.8, 0.3),
        s('wisp', 2.4, 0.65),
        s('wisp', 3.0, 0.2),
        s('brute', 3.7, 0.75),
        s('wisp', 4.3, 0.5),
      ],
      [
        s('brute', 0.3, 0.2),
        s('brute', 1.0, 0.8),
        s('darter', 1.6, 0.35),
        s('darter', 2.1, 0.65),
        s('wisp', 2.7, 0.15),
        s('wisp', 3.3, 0.85),
        s('darter', 3.9, 0.5),
        s('brute', 4.6, 0.5),
        s('wisp', 5.2, 0.25),
        s('wisp', 5.8, 0.75),
      ],
      [
        s('boss', 0.8, 0.5),
        s('darter', 2.4, 0.25),
        s('darter', 3.0, 0.75),
        s('wisp', 3.8, 0.2),
        s('wisp', 4.4, 0.8),
        s('brute', 5.2, 0.35),
        s('brute', 5.8, 0.65),
        s('wisp', 6.6, 0.5),
      ],
    ],
  },
];

export function nightEnemyCount(night: NightConfig): number {
  return night.waves.reduce((sum, wave) => sum + wave.length, 0);
}

export function nightEnemyNames(night: NightConfig): string[] {
  const names: Record<EnemyType, string> = {
    wisp: 'Shades',
    darter: 'Moth imps',
    brute: 'Bulwarks',
    boss: 'The Hollow Crown',
  };
  const set = new Set<EnemyType>();
  for (const wave of night.waves) for (const sp of wave) set.add(sp.type);
  return [...set].map((t) => names[t]);
}

interface EnemyDef {
  hp: number;
  speed: number;
  radius: number;
  hearthDmg: number;
  color: string;
  dark: string;
  bright: string;
  swayAmp: number;
  swaySpeed: number;
}

const ENEMY_DEFS: Record<EnemyType, EnemyDef> = {
  wisp: {
    hp: 10,
    speed: 46,
    radius: 16,
    hearthDmg: 3,
    color: '#D894FF',
    dark: '#6D3FBB',
    bright: '#F3DBFF',
    swayAmp: 7,
    swaySpeed: 1.4,
  },
  darter: {
    hp: 7,
    speed: 84,
    radius: 13,
    hearthDmg: 2,
    color: '#FFB454',
    dark: '#B85C2C',
    bright: '#FFE8B0',
    swayAmp: 14,
    swaySpeed: 2.6,
  },
  brute: {
    hp: 30,
    speed: 34,
    radius: 24,
    hearthDmg: 6,
    color: '#7B7BFF',
    dark: '#342C94',
    bright: '#C9CBFF',
    swayAmp: 4,
    swaySpeed: 0.9,
  },
  boss: {
    hp: 150,
    speed: 28,
    radius: 40,
    hearthDmg: 12,
    color: '#6B44B8',
    dark: '#28164F',
    bright: '#FFD166',
    swayAmp: 3,
    swaySpeed: 0.6,
  },
};

export interface BattleSpellHud {
  cooldown: number;
  cooldownMax: number;
  ready: boolean;
  free: boolean;
}

export interface BattleHud {
  phase: Phase;
  hearth: number;
  maxHearth: number;
  ward: number;
  ink: number;
  maxInk: number;
  wave: number;
  waves: number;
  enemies: number;
  haste: number;
  buffs: string[];
  spells: BattleSpellHud[];
}

export interface BattleResult {
  nightId: number;
  won: boolean;
  kills: number;
  total: number;
  time: number;
  hearth: number;
  maxHearth: number;
  reward: number;
}

export interface BattleCallbacks {
  onHud: (hud: BattleHud) => void;
  onEnd: (result: BattleResult) => void;
  onBanner: (title: string, sub?: string) => void;
  onToast: (text: string, color?: string) => void;
}

export type Phase = 'idle' | 'intermission' | 'spawning' | 'clearing' | 'won' | 'lost';
export type CastResult = 'ok' | 'inactive' | 'empty' | 'cooldown' | 'ink' | 'notarget';

const TAU = Math.PI * 2;
const MAX_HEARTH = 24;
const MAX_WARD = 8;
const MAX_INK = 8;
const INK_REGEN = 1.1;
const FONT_SERIF = '"Fraunces Variable", Georgia, serif';

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const easeOutBack = (t: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const rr = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

function starPath(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, inner = 0.36): void {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 - Math.PI / 2;
    const rr = i % 2 === 0 ? r : r * inner;
    const px = x + Math.cos(a) * rr;
    const py = y + Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function distToSegment(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number,
): number {
  const dx = bx - ax;
  const dy = by - ay;
  const len2 = dx * dx + dy * dy;
  let t = len2 > 0 ? ((px - ax) * dx + (py - ay) * dy) / len2 : 0;
  t = clamp(t, 0, 1);
  return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
}

/* ---------------------------------- engine types --------------------------------- */

interface Enemy {
  id: number;
  type: EnemyType;
  def: EnemyDef;
  lane: number;
  x: number;
  y: number;
  seed: number;
  hp: number;
  maxHp: number;
  radius: number;
  speed: number;
  dmg: number;
  age: number;
  slowTime: number;
  slowFactor: number;
  burnTime: number;
  burnDps: number;
  burnTick: number;
  flash: number;
  dead: boolean;
}

interface EngineSpell {
  slot: number;
  spell: Spell;
  texture: HTMLCanvasElement;
  cooldown: number;
  cooldownMax: number;
}

interface Projectile {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  spin: number;
  texture: HTMLCanvasElement;
  size: number;
  color: string;
  glow: string;
  damage: number;
  pierceLeft: number;
  hitIds: Set<number>;
  splashIds: Set<number>;
  splashMult: number;
  splashRadius: number;
  burnDps: number;
  burnTime: number;
  slowFactor: number;
  slowTime: number;
  push: number;
  homing: boolean;
  life: number;
  trail: number;
  seed: number;
  dead: boolean;
}

type ParticleKind = 'dot' | 'star' | 'ring' | 'spark';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  kind: ParticleKind;
  gravity: number;
  drag: number;
  rot: number;
  vr: number;
  grow: number;
}

interface Floater {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  size: number;
}

interface BuffState {
  casts: number;
  damageMult: number;
  free: boolean;
  extraForks: number;
  homing: boolean;
  splashMult: number;
  burnBonus: number;
}

const emptyBuff = (): BuffState => ({
  casts: 0,
  damageMult: 1,
  free: false,
  extraForks: 0,
  homing: false,
  splashMult: 0,
  burnBonus: 0,
});

interface Star {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
  big: boolean;
}
interface Firefly {
  x: number;
  y: number;
  phase: number;
  speed: number;
  radius: number;
}
interface Cloud {
  x: number;
  y: number;
  w: number;
  h: number;
  speed: number;
}
interface Tuft {
  x: number;
  height: number;
  bend: number;
  phase: number;
  color: string;
  blades: number;
}
interface Shroom {
  x: number;
  size: number;
  color: string;
  lean: number;
}

/* ------------------------------------- engine ------------------------------------- */

export class TrialEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private night: NightConfig;
  private callbacks: BattleCallbacks;
  private spells: (EngineSpell | null)[] = [];

  private W = 0;
  private H = 0;
  private dpr = 1;
  private raf = 0;
  private lastTime = 0;
  private running = false;
  private ended = false;
  private pendingEnd: boolean | null = null;
  private time = 0;
  private elapsed = 0;
  private hudTimer = 0;

  private phase: Phase = 'idle';
  private waveIndex = 0;
  private waveTime = 0;
  private spawnCursor = 0;
  private interTimer = 0;

  private hearth = MAX_HEARTH;
  private ward = 0;
  private ink = MAX_INK;
  private enemies: Enemy[] = [];
  private projectiles: Projectile[] = [];
  private particles: Particle[] = [];
  private floaters: Floater[] = [];
  private nextId = 0;
  private kills = 0;
  private totalEnemies = 0;

  private buffs: BuffState = emptyBuff();
  private hasteTime = 0;
  private hasteMult = 1;

  private shake = 0;
  private redFlash = 0;
  private castPulse = 0;
  private potionFlash: { color: string; life: number; maxLife: number } | null = null;

  private stars: Star[] = [];
  private fireflies: Firefly[] = [];
  private clouds: Cloud[] = [];
  private tufts: Tuft[] = [];
  private shrooms: Shroom[] = [];

  constructor(
    canvas: HTMLCanvasElement,
    night: NightConfig,
    loadout: Loadout,
    callbacks: BattleCallbacks,
  ) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D is not available.');
    this.ctx = ctx;
    this.night = night;
    this.callbacks = callbacks;
    this.totalEnemies = nightEnemyCount(night);
    for (let i = 0; i < 3; i++) {
      const spell = loadout[i];
      if (!spell) {
        this.spells.push(null);
        continue;
      }
      const ink = INKS[spell.ink];
      this.spells.push({
        slot: i,
        spell,
        texture: renderGlyphTexture(spell.strokes, ink.bright, ink.glow, 128),
        cooldown: 0,
        cooldownMax: spell.stats.cooldown,
      });
    }
    this.buildAmbient();
  }

  /* ------------------------------------ public ------------------------------------ */

  start(): void {
    this.stop();
    this.reset();
    this.running = true;
    this.syncSize();
    this.queueWave(0, 1.6);
    this.lastTime = performance.now();
    this.raf = requestAnimationFrame(this.frame);
    this.callbacks.onBanner(this.night.name, this.night.title);
    this.emitHud();
  }

  stop(): void {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.running = false;
  }

  pause(): void {
    if (!this.running) return;
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.running = false;
  }

  resume(): void {
    if (this.ended || this.running || !this.isActive()) return;
    this.running = true;
    this.lastTime = performance.now();
    this.raf = requestAnimationFrame(this.frame);
  }

  isActive(): boolean {
    return (
      (this.phase === 'intermission' || this.phase === 'spawning' || this.phase === 'clearing') &&
      this.pendingEnd === null &&
      !this.ended
    );
  }

  cast(slot: number): CastResult {
    if (!this.isActive()) return 'inactive';
    const es = this.spells[slot];
    if (!es) return 'empty';
    if (es.cooldown > 0.001) return 'cooldown';
    const buffs = this.buffs.casts > 0 ? { ...this.buffs } : null;
    const freeCast = !!buffs && buffs.free;
    if (!freeCast && this.ink < 0.999) return 'ink';
    const alive = this.enemies.filter((e) => !e.dead);
    if (!alive.length) return 'notarget';
    let target = alive[0];
    for (const e of alive) {
      if (e.y + e.radius > target.y + target.radius) target = e;
    }
    if (!freeCast) this.ink = Math.max(0, this.ink - 1);
    if (buffs) {
      this.buffs.casts -= 1;
      if (this.buffs.casts <= 0) this.buffs = emptyBuff();
    }
    es.cooldown = es.cooldownMax;

    const spell = es.spell;
    const ink = INKS[spell.ink];
    const st = spell.stats;
    const originX = this.W / 2;
    const originY = this.H - 66;
    const baseAngle = Math.atan2(target.y - originY, target.x - originX);
    const forks = Math.min(5, st.forks + (buffs?.extraForks ?? 0));
    const spread = 0.115;
    const damageMult = (ink.id === 'ember' ? 1.2 : 1) * (buffs?.damageMult ?? 1);
    const damage = Math.max(1, Math.round(st.power * damageMult));
    const speed = (330 + st.reach * 18) * (ink.id === 'gale' ? 1.25 : 1);
    const homing = st.homing || (buffs?.homing ?? false);
    const splashMult = Math.max(ink.id === 'hex' ? 0.5 : 0, buffs?.splashMult ?? 0);
    const burnBonus = buffs?.burnBonus ?? 0;
    const burnDps = (ink.id === 'ember' ? 2 : 0) + burnBonus;
    const slowFactor = ink.id === 'tide' ? 0.62 : 1;
    const slowTime = ink.id === 'tide' ? 1.6 : 0;
    const push = ink.id === 'gale' ? 14 : 0;
    const size = 62 + st.reach * 2.4;

    for (let k = 0; k < forks; k++) {
      const middle = (forks - 1) / 2;
      const offset = (k - middle) * spread;
      const a = baseAngle + offset;
      const sx = originX + (k - middle) * 9;
      const sy = originY + Math.abs(k - middle) * 4;
      this.projectiles.push({
        x: sx,
        y: sy,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed,
        angle: a + Math.PI / 2,
        spin: (Math.random() - 0.5) * 1.4,
        texture: es.texture,
        size,
        color: ink.bright,
        glow: ink.glow,
        damage,
        pierceLeft: st.pierce,
        hitIds: new Set<number>(),
        splashIds: new Set<number>(),
        splashMult,
        splashRadius: 58,
        burnDps,
        burnTime: burnDps > 0 ? 2.2 : 0,
        slowFactor,
        slowTime,
        push,
        homing,
        life: 2.3,
        trail: 0,
        seed: Math.random() * 10,
        dead: false,
      });
    }

    if (st.ward > 0) this.addWard(st.ward);

    const castColor = ink.bright;
    this.particles.push({
      x: originX,
      y: originY - 4,
      vx: 0,
      vy: 0,
      life: 0.38,
      maxLife: 0.38,
      size: 14,
      color: castColor,
      kind: 'ring',
      gravity: 0,
      drag: 0,
      rot: 0,
      vr: 0,
      grow: 96,
    });
    this.burst(originX, originY - 8, castColor, 7, 90, 3, 'star');
    this.castPulse = 1;
    this.shake = Math.max(this.shake, 1.1);
    this.emitHud();
    return 'ok';
  }

  usePotion(potion: Potion): { ok: boolean; message: string } {
    if (!this.isActive()) return { ok: false, message: 'The night is already over.' };
    if (potionNeedsFoe(potion) && !this.enemies.some((e) => !e.dead)) {
      return { ok: false, message: 'Wait for a shade to appear first.' };
    }
    const fx = potion.effect;
    const cx = this.W / 2;
    const hy = this.H - 48;

    if (fx.heal) {
      this.hearth = Math.min(MAX_HEARTH, this.hearth + fx.heal);
      this.addFloater(cx + 34 + (Math.random() - 0.5) * 14, this.H - 84 - Math.random() * 8, `+${fx.heal}`, '#9BF0B5', 1.1, 19);
    }
    if (fx.ward) {
      this.ward = Math.min(MAX_WARD, this.ward + fx.ward);
      this.addFloater(cx - 40, this.H - 84, `+${fx.ward} ward`, '#8FE9FF', 1.1, 14);
    }
    const alive = this.enemies.filter((e) => !e.dead);
    if (fx.slowAll) {
      for (const e of alive) {
        e.slowTime = Math.max(e.slowTime, fx.slowAll.duration);
        e.slowFactor = Math.min(e.slowFactor, fx.slowAll.factor);
      }
    }
    if (fx.burnAll) {
      for (const e of alive) {
        e.burnTime = Math.max(e.burnTime, fx.burnAll.duration);
        e.burnDps = Math.max(e.burnDps, fx.burnAll.dps);
      }
    }
    if (fx.damageAll) {
      for (const e of alive) {
        this.damageEnemy(e, fx.damageAll, { color: potion.color });
      }
      this.ringAt(cx, hy, potion.color, 200, 0.5);
    }
    if (fx.refillInk || fx.resetCooldowns) {
      if (fx.refillInk) this.ink = MAX_INK;
      if (fx.resetCooldowns) {
        for (const es of this.spells) if (es) es.cooldown = 0;
      }
    }
    if (fx.haste) {
      this.hasteTime = Math.max(this.hasteTime, fx.haste.duration);
      this.hasteMult = fx.haste.mult;
    }
    if (fx.next) this.addBuff(fx.next);

    this.potionFlash = { color: potion.color, life: 0.7, maxLife: 0.7 };
    this.ringAt(cx, hy, potion.color, 170, 0.65);
    this.ringAt(cx, hy, potion.color2, 120, 0.5);
    this.burst(cx, hy, potion.color, 14, 150, 4, 'star');
    this.burst(cx, hy, potion.color2, 12, 110, 3.4, 'dot');
    this.burst(cx, hy, '#FFF1C9', 8, 70, 3, 'dot');
    this.castPulse = 1;
    this.emitHud();
    return { ok: true, message: potion.effectText };
  }

  /* ------------------------------------ lifecycle --------------------------------- */

  private reset(): void {
    this.ended = false;
    this.pendingEnd = null;
    this.phase = 'idle';
    this.time = 0;
    this.elapsed = 0;
    this.hudTimer = 0;
    this.waveIndex = 0;
    this.waveTime = 0;
    this.spawnCursor = 0;
    this.interTimer = 0;
    this.hearth = MAX_HEARTH;
    this.ward = 0;
    this.ink = MAX_INK;
    this.enemies = [];
    this.projectiles = [];
    this.particles = [];
    this.floaters = [];
    this.nextId = 0;
    this.kills = 0;
    this.buffs = emptyBuff();
    this.hasteTime = 0;
    this.hasteMult = 1;
    this.shake = 0;
    this.redFlash = 0;
    this.castPulse = 0;
    this.potionFlash = null;
    for (const es of this.spells) if (es) es.cooldown = 0;
  }

  private queueWave(index: number, interTimer: number): void {
    this.waveIndex = index;
    this.phase = 'intermission';
    this.interTimer = interTimer;
    this.waveTime = 0;
    this.spawnCursor = 0;
  }

  private finish(won: boolean): void {
    if (this.ended) return;
    this.ended = true;
    this.running = false;
    this.phase = won ? 'won' : 'lost';
    this.pendingEnd = null;
    this.emitHud();
    this.callbacks.onEnd({
      nightId: this.night.id,
      won,
      kills: this.kills,
      total: this.totalEnemies,
      time: this.elapsed,
      hearth: Math.max(0, Math.round(this.hearth)),
      maxHearth: MAX_HEARTH,
      reward: won ? this.night.reward : 0,
    });
  }

  /* -------------------------------------- loop ------------------------------------ */

  private frame = (now: number): void => {
    if (!this.running) return;
    this.raf = 0;
    this.syncSize();
    const dt = clamp((now - this.lastTime) / 1000, 0, 0.05);
    this.lastTime = now;
    this.update(dt);
    this.draw();
    this.hudTimer -= dt;
    if (this.hudTimer <= 0) {
      this.hudTimer = 0.06;
      this.emitHud();
    }
    if (this.pendingEnd !== null) {
      const won = this.pendingEnd;
      this.finish(won);
      return;
    }
    if (this.running) this.raf = requestAnimationFrame(this.frame);
  };

  private update(dt: number): void {
    this.time += dt;
    this.elapsed += dt;
    this.shake = Math.max(0, this.shake - dt * 22);
    this.redFlash = Math.max(0, this.redFlash - dt * 1.6);
    this.castPulse = Math.max(0, this.castPulse - dt * 3.4);
    if (this.potionFlash) {
      this.potionFlash.life -= dt;
      if (this.potionFlash.life <= 0) this.potionFlash = null;
    }

    if (this.isActive()) {
      this.ink = Math.min(MAX_INK, this.ink + INK_REGEN * dt);
      const rate = this.hasteTime > 0 ? this.hasteMult : 1;
      for (const es of this.spells) {
        if (es) es.cooldown = Math.max(0, es.cooldown - dt * rate);
      }
      if (this.hasteTime > 0) {
        this.hasteTime = Math.max(0, this.hasteTime - dt);
        if (this.hasteTime <= 0) this.hasteMult = 1;
      }
    }

    this.updateWaves(dt);
    this.updateEnemies(dt);
    this.updateProjectiles(dt);
    this.cleanup();
    this.updateParticles(dt);
    this.updateFloaters(dt);
    this.checkWaveProgress();

    if (this.hearth <= 0 && this.pendingEnd === null) {
      this.hearth = 0;
      this.phase = 'lost';
      this.pendingEnd = false;
    }
  }

  private updateWaves(dt: number): void {
    if (this.phase === 'intermission') {
      this.interTimer -= dt;
      if (this.interTimer <= 0) {
        this.phase = 'spawning';
        this.waveTime = 0;
        this.spawnCursor = 0;
        const total = this.night.waves.length;
        const isLast = this.waveIndex === total - 1;
        const label =
          total === 1
            ? 'The shades stir'
            : isLast
              ? `Final wave · ${this.waveIndex + 1} of ${total}`
              : `Wave ${this.waveIndex + 1} of ${total}`;
        this.callbacks.onBanner(label, isLast && this.night.boss ? 'The Hollow Crown is near.' : undefined);
      }
      return;
    }
    if (this.phase !== 'spawning') return;
    this.waveTime += dt;
    const wave = this.night.waves[this.waveIndex];
    while (this.spawnCursor < wave.length && wave[this.spawnCursor].at <= this.waveTime) {
      this.spawnEnemy(wave[this.spawnCursor]);
      this.spawnCursor += 1;
    }
    if (this.spawnCursor >= wave.length) this.phase = 'clearing';
  }

  private checkWaveProgress(): void {
    if (this.phase !== 'clearing' || this.enemies.length > 0 || this.pendingEnd !== null) return;
    if (this.waveIndex + 1 < this.night.waves.length) {
      this.queueWave(this.waveIndex + 1, 1.25);
      this.ink = Math.min(MAX_INK, this.ink + 1);
    } else {
      this.pendingEnd = true;
      this.phase = 'won';
      this.victoryBurst();
    }
  }

  private spawnEnemy(sp: SpawnDef): void {
    const def = ENEMY_DEFS[sp.type];
    const hp = Math.round(def.hp * this.night.hpMult);
    const seed = Math.random() * 10;
    const lane = clamp(sp.x, 0.08, 0.92);
    const margin = Math.min(46, this.W * 0.12) + def.radius;
    const enemy: Enemy = {
      id: ++this.nextId,
      type: sp.type,
      def,
      lane,
      x: margin + lane * (this.W - margin * 2),
      y: -def.radius - 12,
      seed,
      hp,
      maxHp: hp,
      radius: def.radius,
      speed: def.speed,
      dmg: def.hearthDmg,
      age: 0,
      slowTime: 0,
      slowFactor: 1,
      burnTime: 0,
      burnDps: 0,
      burnTick: 0.5,
      flash: 0,
      dead: false,
    };
    this.enemies.push(enemy);
    this.burst(enemy.x, 4, def.bright, sp.type === 'boss' ? 16 : 5, 50, 2.6, 'dot');
    if (sp.type === 'boss') {
      this.callbacks.onBanner('The Hollow Crown', 'Bring it down before it reaches the hearth.');
      this.shake = Math.max(this.shake, 5);
    }
  }

  private updateEnemies(dt: number): void {
    const scale = this.H / 560;
    for (const e of this.enemies) {
      if (e.dead) continue;
      e.age = Math.min(1, e.age + dt * 3.4);
      e.flash = Math.max(0, e.flash - dt);

      if (e.slowTime > 0) {
        e.slowTime -= dt;
        if (e.slowTime <= 0) {
          e.slowTime = 0;
          e.slowFactor = 1;
        }
      }
      if (e.burnTime > 0) {
        e.burnTime -= dt;
        e.burnTick -= dt;
        if (e.burnTick <= 0) {
          e.burnTick += 0.5;
          this.damageEnemy(e, e.burnDps * 0.5, { color: '#FF9A5A', quiet: true });
          if (Math.random() < 0.5) {
            this.spark(e.x + (Math.random() - 0.5) * e.radius, e.y - e.radius * 0.4, '#FFB454');
          }
        }
        if (e.burnTime <= 0) e.burnDps = 0;
      }
      if (e.dead) continue;

      const slowMul = e.slowTime > 0 ? e.slowFactor : 1;
      e.y += e.speed * this.night.speedMult * scale * slowMul * dt;
      const margin = Math.min(46, this.W * 0.12) + e.radius;
      const laneX = margin + e.lane * (this.W - margin * 2);
      const sway = e.slowFactor <= 0.05 && e.slowTime > 0 ? 0 : e.def.swayAmp;
      e.x = laneX + Math.sin(this.time * e.def.swaySpeed + e.seed) * sway;

      if (e.y + e.radius >= this.H - 30) {
        e.dead = true;
        this.damageHearth(e.dmg);
        this.burst(e.x, this.H - 44, '#FF8A7A', 10, 130, 3.4, 'spark');
        this.ringAt(e.x, this.H - 44, '#FF8A7A', 70, 0.4);
      }
    }
  }

  private updateProjectiles(dt: number): void {
    for (const p of this.projectiles) {
      if (p.dead) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.dead = true;
        continue;
      }
      if (p.homing) {
        let best: Enemy | null = null;
        let bestDist = Infinity;
        for (const e of this.enemies) {
          if (e.dead || p.hitIds.has(e.id)) continue;
          const d = Math.hypot(e.x - p.x, e.y - p.y);
          if (d < bestDist) {
            bestDist = d;
            best = e;
          }
        }
        if (best) {
          const speed = Math.hypot(p.vx, p.vy);
          const cur = Math.atan2(p.vy, p.vx);
          const want = Math.atan2(best.y - p.y, best.x - p.x);
          let diff = want - cur;
          while (diff > Math.PI) diff -= TAU;
          while (diff < -Math.PI) diff += TAU;
          const turn = clamp(diff, -2.7 * dt, 2.7 * dt);
          p.vx = Math.cos(cur + turn) * speed;
          p.vy = Math.sin(cur + turn) * speed;
        }
      }

      const ox = p.x;
      const oy = p.y;
      const nx = ox + p.vx * dt;
      const ny = oy + p.vy * dt;
      const hitR = 7;
      let stopped = false;

      for (const e of this.enemies) {
        if (e.dead || p.hitIds.has(e.id)) continue;
        const d = distToSegment(e.x, e.y, ox, oy, nx, ny);
        if (d > e.radius + hitR) continue;

        p.hitIds.add(e.id);
        this.damageEnemy(e, p.damage, { color: p.color });
        if (p.burnDps > 0 && p.burnTime > 0 && !e.dead) {
          e.burnTime = Math.max(e.burnTime, p.burnTime);
          e.burnDps = Math.max(e.burnDps, p.burnDps);
        }
        if (p.slowTime > 0 && !e.dead) {
          e.slowFactor = e.slowTime > 0 ? Math.min(e.slowFactor, p.slowFactor) : p.slowFactor;
          e.slowTime = Math.max(e.slowTime, p.slowTime);
        }
        if (p.push > 0 && !e.dead) e.y = Math.max(-e.radius, e.y - p.push);

        const ix = e.x;
        const iy = e.y;
        this.burst(ix, iy, p.glow, 8, 150, 3.2, 'star');
        this.shake = Math.max(this.shake, 2);

        if (p.splashMult > 0) {
          this.ringAt(ix, iy, p.glow, p.splashRadius, 0.32);
          const splashDmg = Math.max(1, Math.round(p.damage * p.splashMult));
          for (const other of this.enemies) {
            if (other === e || other.dead || p.splashIds.has(other.id)) continue;
            if (Math.hypot(other.x - ix, other.y - iy) <= p.splashRadius + other.radius * 0.5) {
              p.splashIds.add(other.id);
              this.damageEnemy(other, splashDmg, { color: p.glow });
              if (p.burnDps > 0 && p.burnTime > 0 && !other.dead) {
                other.burnTime = Math.max(other.burnTime, p.burnTime);
                other.burnDps = Math.max(other.burnDps, p.burnDps);
              }
            }
          }
        }

        p.pierceLeft -= 1;
        if (p.pierceLeft < 0) {
          p.dead = true;
          stopped = true;
          break;
        }
      }

      if (stopped) continue;
      p.x = nx;
      p.y = ny;
      p.angle += p.spin * dt;

      if (p.x < -90 || p.x > this.W + 90 || p.y < -110 || p.y > this.H + 50) {
        p.dead = true;
        continue;
      }

      p.trail -= dt;
      if (p.trail <= 0) {
        p.trail = 0.035;
        if (this.particles.length < 380) {
          this.particles.push({
            x: p.x + (Math.random() - 0.5) * 10,
            y: p.y + (Math.random() - 0.5) * 10,
            vx: (Math.random() - 0.5) * 20,
            vy: (Math.random() - 0.5) * 20,
            life: 0.32,
            maxLife: 0.32,
            size: 2 + Math.random() * 2.4,
            color: p.glow,
            kind: Math.random() < 0.3 ? 'star' : 'dot',
            gravity: 0,
            drag: 0.94,
            rot: Math.random() * TAU,
            vr: 2,
            grow: 0,
          });
        }
      }
    }
  }

  private cleanup(): void {
    if (this.enemies.some((e) => e.dead)) this.enemies = this.enemies.filter((e) => !e.dead);
    if (this.projectiles.some((p) => p.dead)) this.projectiles = this.projectiles.filter((p) => !p.dead);
  }

  private updateParticles(dt: number): void {
    for (const p of this.particles) {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += p.gravity * dt;
      const damp = Math.pow(p.drag || 1, dt * 60);
      p.vx *= damp;
      p.vy *= damp;
      p.rot += p.vr * dt;
    }
    if (this.particles.some((p) => p.life <= 0)) {
      this.particles = this.particles.filter((p) => p.life > 0);
    }
    const maxParticles = 460;
    if (this.particles.length > maxParticles) {
      this.particles.splice(0, this.particles.length - maxParticles);
    }
  }

  private updateFloaters(dt: number): void {
    for (const f of this.floaters) {
      f.life -= dt;
      f.y -= 30 * dt * clamp(f.life / f.maxLife + 0.3, 0, 1);
    }
    if (this.floaters.some((f) => f.life <= 0)) {
      this.floaters = this.floaters.filter((f) => f.life > 0);
    }
  }

  /* --------------------------------- combat helpers ------------------------------- */

  private damageEnemy(e: Enemy, amount: number, opts: { color?: string; quiet?: boolean } = {}): void {
    if (e.dead) return;
    e.hp -= amount;
    e.flash = 0.14;
    if (!opts.quiet) {
      this.addFloater(e.x + (Math.random() - 0.5) * 14, e.y - e.radius * 0.7, `${Math.round(amount)}`, '#FFF3D6', 0.78, 17);
    }
    if (e.hp <= 0) {
      e.dead = true;
      this.kills += 1;
      const big = e.type === 'boss';
      this.burst(e.x, e.y, e.def.color, big ? 30 : 12, big ? 260 : 170, big ? 5 : 3.6, 'star');
      this.burst(e.x, e.y, e.def.bright, big ? 16 : 6, big ? 190 : 110, big ? 4 : 2.8, 'dot');
      this.ringAt(e.x, e.y, e.def.bright, big ? 140 : 56, big ? 0.6 : 0.32);
      this.shake = Math.max(this.shake, big ? 11 : 2.2);
    } else if (opts.color) {
      this.burst(e.x, e.y, opts.color, 3, 90, 2.4, 'dot');
    }
  }

  private damageHearth(amount: number): void {
    let remaining = amount;
    const cx = this.W / 2;
    if (this.ward > 0) {
      const absorbed = Math.min(this.ward, remaining);
      this.ward -= absorbed;
      remaining -= absorbed;
      this.addFloater(cx + 38, this.H - 86, `-${absorbed} ward`, '#8FE9FF', 0.9, 13);
    }
    if (remaining > 0) {
      this.hearth = Math.max(0, this.hearth - remaining);
      this.addFloater(cx + 26, this.H - 86, `-${remaining}`, '#FF8A7A', 1.0, 20);
      this.redFlash = Math.min(1, this.redFlash + 0.55);
      this.shake = Math.max(this.shake, 5 + remaining);
    }
  }

  private addWard(amount: number): void {
    const before = this.ward;
    this.ward = Math.min(MAX_WARD, this.ward + amount);
    const gained = Math.round(this.ward - before);
    if (gained > 0) {
      this.addFloater(
        this.W / 2 - 48 + (Math.random() - 0.5) * 34,
        this.H - 90 - Math.random() * 12,
        `+${gained} ward`,
        '#8FE9FF',
        1.0,
        14,
      );
    }
  }

  private addBuff(next: NextSpellBuff): void {
    const b = this.buffs;
    b.casts = Math.max(b.casts, next.casts);
    b.damageMult = Math.max(b.damageMult, next.damageMult ?? 1);
    b.free = b.free || !!next.free;
    b.extraForks = Math.max(b.extraForks, next.extraForks ?? 0);
    b.homing = b.homing || !!next.homing;
    b.splashMult = Math.max(b.splashMult, next.splashMult ?? 0);
    b.burnBonus = Math.max(b.burnBonus, next.burnBonus ?? 0);
  }

  private describeBuffs(): string[] {
    const out: string[] = [];
    const b = this.buffs;
    if (b.casts > 0) {
      const parts: string[] = [];
      if (b.free) parts.push('free');
      if (b.damageMult > 1.001) parts.push(`+${Math.round((b.damageMult - 1) * 100)}%`);
      if (b.extraForks > 0) parts.push(`fork +${b.extraForks}`);
      if (b.homing) parts.push('seeking');
      if (b.splashMult > 0) parts.push('burst');
      if (b.burnBonus > 0) parts.push('scorch');
      out.push(`Next ${b.casts}: ${parts.join(' · ')}`);
    }
    if (this.hasteTime > 0) out.push(`Haste · ${Math.ceil(this.hasteTime)}s`);
    return out;
  }

  private addFloater(x: number, y: number, text: string, color: string, life = 0.8, size = 16): void {
    if (this.floaters.length > 34) this.floaters.shift();
    this.floaters.push({ x, y, text, color, life, maxLife: life, size });
  }

  private ringAt(x: number, y: number, color: string, grow: number, life: number): void {
    this.particles.push({
      x,
      y,
      vx: 0,
      vy: 0,
      life,
      maxLife: life,
      size: 10,
      color,
      kind: 'ring',
      gravity: 0,
      drag: 0,
      rot: 0,
      vr: 0,
      grow,
    });
  }

  private spark(x: number, y: number, color: string): void {
    if (this.particles.length > 440) return;
    this.particles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 30,
      vy: -20 - Math.random() * 30,
      life: 0.45,
      maxLife: 0.45,
      size: 2.4 + Math.random() * 1.6,
      color,
      kind: 'dot',
      gravity: 60,
      drag: 0.96,
      rot: 0,
      vr: 0,
      grow: 0,
    });
  }

  private burst(
    x: number,
    y: number,
    color: string,
    count: number,
    speed: number,
    size: number,
    kind: ParticleKind,
  ): void {
    for (let i = 0; i < count; i++) {
      if (this.particles.length > 440) return;
      const a = Math.random() * TAU;
      const v = speed * (0.35 + Math.random() * 0.65);
      const life = 0.35 + Math.random() * 0.4;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        life,
        maxLife: life,
        size: size * (0.65 + Math.random() * 0.6),
        color,
        kind: Math.random() < 0.22 ? 'spark' : kind,
        gravity: 70,
        drag: 0.93,
        rot: Math.random() * TAU,
        vr: (Math.random() - 0.5) * 8,
        grow: 0,
      });
    }
  }

  private victoryBurst(): void {
    const cx = this.W / 2;
    const cy = this.H * 0.38;
    const colors = ['#FFC857', '#FF8A7A', '#6FE7C8', '#B79CFF', '#FFF3D6'];
    for (let i = 0; i < 5; i++) {
      this.ringAt(cx, cy, colors[i], 180 + i * 40, 0.9 + i * 0.12);
      this.burst(cx, cy, colors[i], 16, 260 + i * 25, 4.4, 'star');
    }
  }

  /* -------------------------------------- HUD ------------------------------------- */

  private emitHud(): void {
    const active = this.isActive();
    const freeActive = this.buffs.casts > 0 && this.buffs.free;
    const foes = this.enemies.reduce((n, e) => n + (e.dead ? 0 : 1), 0);
    const spells: BattleSpellHud[] = this.spells.map((es) => {
      if (!es) return { cooldown: 0, cooldownMax: 1, ready: false, free: false };
      return {
        cooldown: es.cooldown,
        cooldownMax: es.cooldownMax,
        ready: active && es.cooldown <= 0.001 && (freeActive || this.ink >= 0.999) && foes > 0,
        free: freeActive,
      };
    });
    this.callbacks.onHud({
      phase: this.phase,
      hearth: Math.max(0, Math.round(this.hearth)),
      maxHearth: MAX_HEARTH,
      ward: Math.round(this.ward),
      ink: this.ink,
      maxInk: MAX_INK,
      wave: Math.min(this.waveIndex + 1, this.night.waves.length),
      waves: this.night.waves.length,
      enemies: foes,
      haste: this.hasteTime,
      buffs: this.describeBuffs(),
      spells,
    });
  }

  /* ------------------------------------- ambient ---------------------------------- */

  private buildAmbient(): void {
    const rnd = mulberry32(0x5eedc0de);
    this.stars = [];
    for (let i = 0; i < 54; i++) {
      this.stars.push({
        x: rnd(),
        y: rnd() * 0.7,
        r: 0.7 + rnd() * 1.5,
        phase: rnd() * TAU,
        speed: 0.7 + rnd() * 1.7,
        big: i < 5,
      });
    }
    this.fireflies = [];
    for (let i = 0; i < 13; i++) {
      this.fireflies.push({
        x: 0.05 + rnd() * 0.9,
        y: 0.42 + rnd() * 0.44,
        phase: rnd() * TAU,
        speed: 0.35 + rnd() * 0.5,
        radius: 1.4 + rnd() * 1.7,
      });
    }
    this.clouds = [];
    for (let i = 0; i < 5; i++) {
      this.clouds.push({
        x: rnd(),
        y: 0.14 + rnd() * 0.34,
        w: 120 + rnd() * 160,
        h: 18 + rnd() * 22,
        speed: 0.25 + rnd() * 0.6,
      });
    }
    this.tufts = [];
    for (let i = 0; i < 22; i++) {
      const left = i % 2 === 0;
      const spread = rnd() * 0.19;
      this.tufts.push({
        x: left ? 0.015 + spread : 0.985 - spread,
        height: 20 + rnd() * 34,
        bend: (left ? 1 : -1) * (4 + rnd() * 8),
        phase: rnd() * TAU,
        color: i % 3 === 0 ? '#241650' : '#130C2C',
        blades: 2 + Math.floor(rnd() * 2),
      });
    }
    this.shrooms = [
      { x: 0.075, size: 1, color: '#6FE7C8', lean: 0.15 },
      { x: 0.14, size: 0.72, color: '#FF9C9C', lean: -0.12 },
      { x: 0.925, size: 0.95, color: '#FFD166', lean: -0.15 },
      { x: 0.86, size: 0.66, color: '#B79CFF', lean: 0.1 },
    ];
  }

  private syncSize(): void {
    const rect = this.canvas.getBoundingClientRect();
    const w = Math.max(200, rect.width);
    const h = Math.max(240, rect.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (Math.abs(w - this.W) < 0.5 && Math.abs(h - this.H) < 0.5 && dpr === this.dpr) return;
    const oldW = this.W;
    const oldH = this.H;
    if (oldW > 0 && oldH > 0) {
      const sx = w / oldW;
      const sy = h / oldH;
      for (const e of this.enemies) e.y *= sy;
      for (const p of this.projectiles) {
        p.x *= sx;
        p.y *= sy;
      }
      for (const p of this.particles) {
        p.x *= sx;
        p.y *= sy;
      }
      for (const f of this.floaters) {
        f.x *= sx;
        f.y *= sy;
      }
    }
    this.W = w;
    this.H = h;
    this.dpr = dpr;
    this.canvas.width = Math.max(1, Math.round(w * dpr));
    this.canvas.height = Math.max(1, Math.round(h * dpr));
  }

  /* --------------------------------------- draw ----------------------------------- */

  private draw(): void {
    const ctx = this.ctx;
    const dpr = this.dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    this.drawBackground(ctx);

    ctx.save();
    if (this.shake > 0.05) {
      const t = this.time * 57;
      ctx.translate(Math.sin(t) * this.shake * 0.6, Math.cos(t * 1.3) * this.shake * 0.6);
    }
    this.drawHearth(ctx);
    const sorted = [...this.enemies].sort((a, b) => a.y - b.y);
    for (const e of sorted) this.drawEnemy(ctx, e);
    this.drawProjectiles(ctx);
    this.drawParticles(ctx);
    this.drawFloaters(ctx);
    ctx.restore();

    this.drawForeground(ctx);
    this.drawVignette(ctx);
  }

  private drawBackground(ctx: CanvasRenderingContext2D): void {
    const { W, H, time: t } = this;
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#120C2E');
    sky.addColorStop(0.45, '#2C1C5A');
    sky.addColorStop(0.78, '#523372');
    sky.addColorStop(1, '#2A1A55');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    const mx = W * 0.73;
    const my = H * 0.19;
    const mr = clamp(W * 0.125, 38, 58);
    const glow = ctx.createRadialGradient(mx, my, mr * 0.4, mx, my, mr * 4.8);
    glow.addColorStop(0, 'rgba(255,216,150,.34)');
    glow.addColorStop(0.45, 'rgba(255,190,140,.11)');
    glow.addColorStop(1, 'rgba(255,190,140,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(mx - mr * 4.8, my - mr * 4.8, mr * 9.6, mr * 9.6);

    for (const st of this.stars) {
      const x = st.x * W;
      const y = st.y * H * 0.74;
      const twinkle = 0.5 + 0.5 * Math.sin(t * st.speed + st.phase);
      ctx.globalAlpha = 0.28 + twinkle * 0.62;
      ctx.fillStyle = st.big ? '#FFE1A0' : '#F6ECD8';
      if (st.big) {
        starPath(ctx, x, y, st.r + 2.6);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(x, y, st.r, 0, TAU);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;

    // Soft cloud bands. Sub-paths share one fill so overlaps stay seamless.
    ctx.save();
    ctx.fillStyle = '#D7C5F2';
    ctx.globalAlpha = 0.055;
    for (const c of this.clouds) {
      const span = W + c.w * 2;
      const cx = ((c.x * span + t * c.speed * 7) % span) - c.w;
      const cy = c.y * H;
      ctx.beginPath();
      ctx.ellipse(cx, cy, c.w * 0.5, c.h * 0.46, 0, 0, TAU);
      ctx.ellipse(cx + c.w * 0.2, cy + c.h * 0.12, c.w * 0.34, c.h * 0.42, 0, 0, TAU);
      ctx.ellipse(cx - c.w * 0.2, cy + c.h * 0.16, c.w * 0.3, c.h * 0.34, 0, 0, TAU);
      ctx.fill();
    }
    ctx.restore();

    // Moon: warm gradient disc with soft maria and a cool shaded limb.
    ctx.save();
    ctx.shadowColor = 'rgba(255,220,150,.65)';
    ctx.shadowBlur = 30;
    const moonFill = ctx.createRadialGradient(mx - mr * 0.35, my - mr * 0.4, mr * 0.1, mx, my, mr * 1.05);
    moonFill.addColorStop(0, '#FFF4D8');
    moonFill.addColorStop(0.6, '#FFE7B5');
    moonFill.addColorStop(1, '#F1CA87');
    ctx.fillStyle = moonFill;
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, TAU);
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, TAU);
    ctx.clip();
    ctx.fillStyle = 'rgba(198,148,98,.2)';
    ctx.beginPath();
    ctx.ellipse(mx - mr * 0.34, my - mr * 0.22, mr * 0.2, mr * 0.15, -0.4, 0, TAU);
    ctx.ellipse(mx + mr * 0.26, my + mr * 0.32, mr * 0.15, mr * 0.12, 0.3, 0, TAU);
    ctx.ellipse(mx + mr * 0.36, my - mr * 0.28, mr * 0.08, mr * 0.07, 0, 0, TAU);
    ctx.ellipse(mx - mr * 0.1, my + mr * 0.5, mr * 0.12, mr * 0.08, 0.15, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,248,228,.25)';
    ctx.beginPath();
    ctx.ellipse(mx - mr * 0.18, my - mr * 0.12, mr * 0.24, mr * 0.19, -0.4, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(112,78,148,.15)';
    ctx.beginPath();
    ctx.arc(mx + mr * 0.74, my - mr * 0.64, mr * 0.66, 0, TAU);
    ctx.fill();
    ctx.restore();

    // Distant hills.
    ctx.fillStyle = '#2A1B52';
    ctx.beginPath();
    ctx.moveTo(0, H * 0.8);
    ctx.bezierCurveTo(W * 0.18, H * 0.71, W * 0.34, H * 0.84, W * 0.56, H * 0.78);
    ctx.bezierCurveTo(W * 0.74, H * 0.73, W * 0.88, H * 0.82, W, H * 0.77);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    // Winding garden path.
    ctx.fillStyle = 'rgba(246,236,216,.05)';
    ctx.beginPath();
    ctx.moveTo(W * 0.43, H * 0.74);
    ctx.bezierCurveTo(W * 0.34, H * 0.82, W * 0.62, H * 0.86, W * 0.44, H);
    ctx.lineTo(W * 0.56, H);
    ctx.bezierCurveTo(W * 0.7, H * 0.86, W * 0.42, H * 0.83, W * 0.47, H * 0.74);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#1B1142';
    ctx.beginPath();
    ctx.moveTo(0, H * 0.9);
    ctx.bezierCurveTo(W * 0.2, H * 0.83, W * 0.42, H * 0.94, W * 0.62, H * 0.88);
    ctx.bezierCurveTo(W * 0.8, H * 0.83, W * 0.9, H * 0.91, W, H * 0.86);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    // Fireflies.
    for (const f of this.fireflies) {
      const fx = f.x * W + Math.sin(t * f.speed + f.phase) * 28;
      const fy = f.y * H + Math.cos(t * f.speed * 0.8 + f.phase) * 20;
      const pulse = 0.45 + 0.55 * Math.sin(t * 1.9 + f.phase * 3);
      ctx.globalAlpha = 0.25 + Math.max(0, pulse) * 0.6;
      ctx.fillStyle = '#FFD98A';
      ctx.shadowColor = '#FFC857';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(fx, fy, f.radius, 0, TAU);
      ctx.fill();
      ctx.shadowBlur = 0;
    }
    ctx.globalAlpha = 1;
  }

  private drawHearth(ctx: CanvasRenderingContext2D): void {
    const { W, H, time: t } = this;
    const hx = W / 2;
    const baseY = H - 22;
    const flameY = H - 46;
    const pulse = 1 + this.castPulse * 0.2 + Math.sin(t * 4.2) * 0.035;

    // Warm pool of light.
    const glowR = 132 * pulse;
    const glow = ctx.createRadialGradient(hx, flameY, 4, hx, flameY, glowR);
    glow.addColorStop(0, 'rgba(255,200,87,.36)');
    glow.addColorStop(0.45, 'rgba(255,150,90,.12)');
    glow.addColorStop(1, 'rgba(255,150,90,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(hx, flameY, glowR, 0, TAU);
    ctx.fill();

    // Stone dais.
    ctx.fillStyle = 'rgba(9,5,22,.55)';
    ctx.beginPath();
    ctx.ellipse(hx, baseY + 8, 44, 10, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#3A2A70';
    roundRectPath(ctx, hx - 38, baseY - 4, 76, 12, 6);
    ctx.fill();
    ctx.strokeStyle = '#0E0922';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,200,87,.35)';
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.arc(hx + i * 15, baseY + 1.5, 1.8, 0, TAU);
      ctx.fill();
    }

    // Hearth bowl.
    ctx.beginPath();
    ctx.moveTo(hx - 27, baseY - 22);
    ctx.quadraticCurveTo(hx - 25, baseY - 2, hx, baseY - 2);
    ctx.quadraticCurveTo(hx + 25, baseY - 2, hx + 27, baseY - 22);
    ctx.closePath();
    ctx.fillStyle = '#2E2160';
    ctx.fill();
    ctx.strokeStyle = '#0E0922';
    ctx.lineWidth = 2.6;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(hx, baseY - 22, 27, 6, 0, 0, TAU);
    ctx.fillStyle = '#FFC857';
    ctx.fill();
    ctx.stroke();

    // Flame.
    const flicker = Math.sin(t * 9.5) * 2.2 + Math.sin(t * 15.3) * 1.1;
    ctx.save();
    ctx.translate(hx, flameY + 6);
    ctx.scale(pulse, pulse);
    const outer = ctx.createLinearGradient(0, -26, 0, 18);
    outer.addColorStop(0, '#FFE08A');
    outer.addColorStop(0.55, '#FFB047');
    outer.addColorStop(1, '#FF6B57');
    ctx.fillStyle = outer;
    ctx.beginPath();
    ctx.moveTo(0, -28 + flicker * 0.6);
    ctx.bezierCurveTo(9, -14, 17, -6, 13, 7);
    ctx.bezierCurveTo(10, 17, 3, 20, 0, 20);
    ctx.bezierCurveTo(-4, 20, -12, 17, -14, 6);
    ctx.bezierCurveTo(-16, -4, -6, -12, 0, -28 + flicker * 0.6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FFF1BE';
    ctx.beginPath();
    ctx.moveTo(0, -14 + flicker * 0.4);
    ctx.bezierCurveTo(5, -4, 8, 2, 6, 8);
    ctx.bezierCurveTo(4, 14, -4, 14, -6, 8);
    ctx.bezierCurveTo(-8, 1, -3, -5, 0, -14 + flicker * 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Floating sparks.
    for (let i = 0; i < 4; i++) {
      const ph = t * 1.1 + i * 1.9;
      const sx = hx + Math.sin(ph * 1.7 + i) * (18 + i * 4);
      const sy = flameY - 26 - ((ph * 15 + i * 17) % 52);
      ctx.globalAlpha = 0.5 + 0.4 * Math.sin(ph * 2);
      ctx.fillStyle = '#FFD98A';
      ctx.beginPath();
      ctx.arc(sx, sy, 1.6 + (i % 2), 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Ward ring.
    if (this.ward > 0) {
      const r = 45 + Math.sin(t * 3.2) * 1.6;
      ctx.save();
      ctx.strokeStyle = 'rgba(143,233,255,.8)';
      ctx.shadowColor = '#8FE9FF';
      ctx.shadowBlur = 12;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(hx, flameY, r, -Math.PI * 0.86, -Math.PI * 0.14);
      ctx.stroke();
      ctx.globalAlpha = 0.5;
      ctx.setLineDash([3, 8]);
      ctx.beginPath();
      ctx.arc(hx, flameY, r, 0, TAU);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = '#D6F7FF';
      ctx.font = `700 12px "Bricolage Grotesque Variable", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(`${Math.round(this.ward)} ward`, hx, flameY - r - 9);
      ctx.textAlign = 'left';
    }
  }

  private drawProjectiles(ctx: CanvasRenderingContext2D): void {
    for (const p of this.projectiles) {
      if (p.dead) continue;
      const swayX = p.homing ? 0 : Math.sin(this.time * 7 + p.seed) * 4;
      const size = p.size;
      ctx.save();
      ctx.translate(p.x + swayX, p.y);
      ctx.rotate(p.angle);
      ctx.shadowColor = p.glow;
      ctx.shadowBlur = 18;
      ctx.drawImage(p.texture, -size / 2, -size / 2, size, size);
      ctx.restore();
    }
  }

  private drawParticles(ctx: CanvasRenderingContext2D): void {
    for (const p of this.particles) {
      const k = clamp(p.life / p.maxLife, 0, 1);
      ctx.globalAlpha = k;
      if (p.kind === 'ring') {
        const r = p.size + (1 - k) * p.grow;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 2 + k * 2.5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, TAU);
        ctx.stroke();
        continue;
      }
      ctx.fillStyle = p.color;
      if (p.kind === 'star') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        starPath(ctx, 0, 0, p.size * (0.6 + k * 0.5));
        ctx.fill();
        ctx.restore();
      } else if (p.kind === 'spark') {
        const len = Math.hypot(p.vx, p.vy) || 1;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = Math.max(1.2, p.size * 0.6);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - (p.vx / len) * p.size * 2.6, p.y - (p.vy / len) * p.size * 2.6);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.5 + k * 0.5), 0, TAU);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  private drawFloaters(ctx: CanvasRenderingContext2D): void {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const f of this.floaters) {
      const k = clamp(f.life / f.maxLife, 0, 1);
      const pop = 1 + (1 - k) * 0.18;
      ctx.globalAlpha = Math.min(1, k * 1.8);
      ctx.font = `800 ${Math.round(f.size * pop)}px ${FONT_SERIF}`;
      ctx.lineJoin = 'round';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(18,10,40,.82)';
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  }

  private drawForeground(ctx: CanvasRenderingContext2D): void {
    const { W, H, time: t } = this;

    // Glowing mushrooms at the edges.
    for (const m of this.shrooms) {
      const x = m.x * W;
      const y = H - 16;
      const s = m.size;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(m.lean);
      ctx.fillStyle = 'rgba(246,236,216,.55)';
      roundRectPath(ctx, -2.4 * s, -15 * s, 4.8 * s, 15 * s, 2.4 * s);
      ctx.fill();
      ctx.fillStyle = m.color;
      ctx.beginPath();
      ctx.ellipse(0, -15 * s, 11 * s, 7.5 * s, 0, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      ctx.beginPath();
      ctx.arc(-3.5 * s, -18 * s, 1.5 * s, 0, TAU);
      ctx.arc(3 * s, -19.5 * s, 1.1 * s, 0, TAU);
      ctx.fill();
      ctx.restore();
    }

    // Grass tufts along the lower corners.
    for (const tuft of this.tufts) {
      const baseX = tuft.x * W;
      const baseY = H + 2;
      const h = tuft.height * clamp(H / 560, 0.85, 1.15);
      ctx.strokeStyle = tuft.color;
      ctx.lineCap = 'round';
      for (let b = 0; b < tuft.blades; b++) {
        const offset = (b - (tuft.blades - 1) / 2) * 6;
        const sway = Math.sin(t * 1.25 + tuft.phase + b * 0.7) * 3;
        ctx.lineWidth = 2.6 - b * 0.35;
        ctx.beginPath();
        ctx.moveTo(baseX + offset, baseY);
        ctx.quadraticCurveTo(
          baseX + offset + tuft.bend * 0.25,
          baseY - h * 0.55,
          baseX + offset + tuft.bend + sway,
          baseY - h * (1 - b * 0.12),
        );
        ctx.stroke();
      }
    }
  }

  private drawVignette(ctx: CanvasRenderingContext2D): void {
    const { W, H } = this;
    const vg = ctx.createRadialGradient(W / 2, H * 0.5, Math.min(W, H) * 0.34, W / 2, H * 0.5, Math.max(W, H) * 0.74);
    vg.addColorStop(0, 'rgba(8,4,22,0)');
    vg.addColorStop(1, 'rgba(8,4,22,.55)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);

    const top = ctx.createLinearGradient(0, 0, 0, H * 0.13);
    top.addColorStop(0, 'rgba(10,6,26,.5)');
    top.addColorStop(1, 'rgba(10,6,26,0)');
    ctx.fillStyle = top;
    ctx.fillRect(0, 0, W, H * 0.13);

    if (this.potionFlash) {
      const k = clamp(this.potionFlash.life / this.potionFlash.maxLife, 0, 1);
      ctx.save();
      ctx.globalAlpha = k * 0.16;
      ctx.fillStyle = this.potionFlash.color;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    if (this.redFlash > 0) {
      const a = clamp(this.redFlash, 0, 1) * 0.55;
      const rg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.22, W / 2, H / 2, Math.max(W, H) * 0.68);
      rg.addColorStop(0, 'rgba(255,80,90,0)');
      rg.addColorStop(1, `rgba(255,80,90,${a})`);
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, W, H);
    }
  }

  private drawEnemy(ctx: CanvasRenderingContext2D, e: Enemy): void {
    const flash = e.flash > 0;
    const bob = Math.sin(this.time * (e.type === 'boss' ? 1.7 : 3) + e.seed) * (e.type === 'boss' ? 2.4 : 2.2);
    const pop = easeOutBack(clamp(e.age, 0, 1));
    const frozen = e.slowTime > 0 && e.slowFactor <= 0.05;

    ctx.save();
    ctx.translate(e.x, e.y + bob);
    ctx.scale(pop, pop);
    if (e.type === 'wisp') drawWisp(ctx, e, flash);
    else if (e.type === 'darter') drawDarter(ctx, e, flash, this.time);
    else if (e.type === 'brute') drawBrute(ctx, e, flash);
    else drawBoss(ctx, e, flash, this.time);
    ctx.restore();

    if (e.slowTime > 0) {
      ctx.save();
      ctx.translate(e.x, e.y + bob);
      ctx.globalAlpha = frozen ? 0.34 : 0.16;
      ctx.fillStyle = '#9FE9FF';
      ctx.beginPath();
      ctx.arc(0, 0, e.radius * 1.02, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = frozen ? 0.9 : 0.5;
      ctx.strokeStyle = '#BDF2FF';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, e.radius * 1.06, 0, TAU);
      ctx.stroke();
      if (frozen) {
        ctx.lineWidth = 2;
        for (let i = 0; i < 3; i++) {
          const a = (i * Math.PI) / 3;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * e.radius * 0.42, Math.sin(a) * e.radius * 0.42);
          ctx.lineTo(-Math.cos(a) * e.radius * 0.42, -Math.sin(a) * e.radius * 0.42);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    if (e.burnTime > 0 && !e.dead) {
      const fc = Math.sin(this.time * 13 + e.seed);
      for (let i = 0; i < 2; i++) {
        const fx = e.x + (i === 0 ? -1 : 1) * e.radius * 0.42;
        const fy = e.y + bob - e.radius * 0.95 - Math.abs(fc + i) * 4 + 4;
        ctx.fillStyle = '#FF9A4C';
        ctx.beginPath();
        ctx.moveTo(fx, fy - 8 - fc * 1.5);
        ctx.quadraticCurveTo(fx + 5, fy, fx, fy + 4);
        ctx.quadraticCurveTo(fx - 5, fy, fx, fy - 8 - fc * 1.5);
        ctx.fill();
        ctx.fillStyle = '#FFE08A';
        ctx.beginPath();
        ctx.arc(fx, fy + 0.5, 1.8, 0, TAU);
        ctx.fill();
      }
    }

    this.drawEnemyHp(ctx, e, bob);
  }

  private drawEnemyHp(ctx: CanvasRenderingContext2D, e: Enemy, bob: number): void {
    const boss = e.type === 'boss';
    if (!boss && e.hp >= e.maxHp) return;
    const w = boss ? Math.min(120, this.W * 0.34) : Math.max(28, e.radius * 2.1);
    const h = boss ? 8 : 4.5;
    const x = e.x - w / 2;
    const y = e.y + bob - (boss ? e.radius * 1.72 + 20 : e.radius * 1.34 + 11);
    const frac = clamp(e.hp / e.maxHp, 0, 1);
    ctx.fillStyle = 'rgba(12,7,28,.72)';
    roundRectPath(ctx, x - 1.5, y - 1.5, w + 3, h + 3, (h + 3) / 2);
    ctx.fill();
    ctx.fillStyle = boss ? '#FFC857' : frac > 0.4 ? '#9BF0B5' : '#FF8A7A';
    roundRectPath(ctx, x, y, Math.max(2, w * frac), h, h / 2);
    ctx.fill();
    if (boss) {
      ctx.font = `600 11px "Bricolage Grotesque Variable", sans-serif`;
      ctx.fillStyle = 'rgba(246,236,216,.85)';
      ctx.textAlign = 'center';
      ctx.fillText('The Hollow Crown', e.x, y - 8);
      ctx.textAlign = 'left';
    }
  }
}

/* ---------------------------------- enemy drawing --------------------------------- */

function drawEye(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  lookX = 0,
  lookY = 0,
): void {
  ctx.fillStyle = '#FFF4DC';
  ctx.strokeStyle = '#1A1233';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(x, y, r * 0.84, r, 0, 0, TAU);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#1A1233';
  ctx.beginPath();
  ctx.arc(x + lookX, y + lookY + 1, r * 0.42, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(x + lookX - r * 0.14, y + lookY - r * 0.1, r * 0.15, 0, TAU);
  ctx.fill();
}

function drawWisp(ctx: CanvasRenderingContext2D, e: Enemy, flash: boolean): void {
  const r = e.radius;
  const color = flash ? '#FFF6E6' : e.def.color;
  ctx.beginPath();
  ctx.moveTo(-r, 0);
  ctx.quadraticCurveTo(-r * 1.02, -r * 1.28, 0, -r * 1.16);
  ctx.quadraticCurveTo(r * 1.02, -r * 1.28, r, 0);
  ctx.quadraticCurveTo(r * 0.94, r * 0.88, r * 0.46, r * 0.68);
  ctx.quadraticCurveTo(r * 0.26, r * 1.12, 0, r * 0.72);
  ctx.quadraticCurveTo(-r * 0.3, r * 1.16, -r * 0.54, r * 0.7);
  ctx.quadraticCurveTo(-r * 0.94, r * 0.92, -r, 0);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = '#1B1238';
  ctx.lineWidth = 2.6;
  ctx.lineJoin = 'round';
  ctx.stroke();

  ctx.fillStyle = 'rgba(255,255,255,.2)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.38, -r * 0.5, r * 0.3, r * 0.17, -0.5, 0, TAU);
  ctx.fill();

  drawEye(ctx, -r * 0.34, -r * 0.15, r * 0.27, 0, r * 0.08);
  drawEye(ctx, r * 0.34, -r * 0.15, r * 0.27, 0, r * 0.08);

  ctx.strokeStyle = '#1B1238';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(0, r * 0.24, r * 0.13, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
}

function drawDarter(ctx: CanvasRenderingContext2D, e: Enemy, flash: boolean, t: number): void {
  const r = e.radius;
  const flap = Math.sin(t * 22 + e.seed * 3);
  ctx.lineJoin = 'round';
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * r * 0.32, -r * 0.1);
    ctx.rotate(side * (-0.45 + flap * 0.3));
    ctx.beginPath();
    ctx.ellipse(side * r * 0.74, 0, r * 0.88, r * 0.48, 0, 0, TAU);
    ctx.fillStyle = flash ? '#FFF6E6' : side < 0 ? '#FFD166' : '#FFC24D';
    ctx.fill();
    ctx.strokeStyle = '#1B1238';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,122,87,.7)';
    ctx.beginPath();
    ctx.arc(side * r * 0.76, 0, r * 0.19, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  // Antennae.
  ctx.strokeStyle = '#1B1238';
  ctx.lineWidth = 1.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-r * 0.16, -r * 0.52);
  ctx.quadraticCurveTo(-r * 0.46, -r * 1.16, -r * 0.7, -r * 1.05);
  ctx.moveTo(r * 0.16, -r * 0.52);
  ctx.quadraticCurveTo(r * 0.46, -r * 1.16, r * 0.7, -r * 1.05);
  ctx.stroke();
  ctx.fillStyle = '#FFE08A';
  ctx.beginPath();
  ctx.arc(-r * 0.7, -r * 1.05, r * 0.15, 0, TAU);
  ctx.arc(r * 0.7, -r * 1.05, r * 0.15, 0, TAU);
  ctx.fill();

  // Fluffy body.
  ctx.beginPath();
  ctx.ellipse(0, r * 0.06, r * 0.58, r * 0.82, 0, 0, TAU);
  ctx.fillStyle = flash ? '#FFF6E6' : '#3B225F';
  ctx.fill();
  ctx.strokeStyle = '#1B1238';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.fillStyle = flash ? '#FFF6E6' : '#FFB454';
  ctx.beginPath();
  ctx.ellipse(0, -r * 0.25, r * 0.5, r * 0.28, 0, 0, TAU);
  ctx.fill();

  drawEye(ctx, -r * 0.24, r * 0.05, r * 0.24, 0, r * 0.03);
  drawEye(ctx, r * 0.24, r * 0.05, r * 0.24, 0, r * 0.03);
}

function drawBrute(ctx: CanvasRenderingContext2D, e: Enemy, flash: boolean): void {
  const r = e.radius;
  const color = flash ? '#FFF6E6' : e.def.color;
  ctx.lineJoin = 'round';

  // Feet.
  ctx.fillStyle = '#2A2377';
  ctx.strokeStyle = '#1B1238';
  ctx.lineWidth = 2.5;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(side * r * 0.44, r * 0.86, r * 0.33, r * 0.19, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
  }

  // Fists.
  ctx.fillStyle = color;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(side * r * 0.98, r * 0.16, r * 0.24, 0, TAU);
    ctx.fill();
    ctx.stroke();
  }

  // Horns.
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * r * 0.34, -r * 0.74);
    ctx.quadraticCurveTo(side * r * 0.86, -r * 1.12, side * r * 0.96, -r * 1.34);
    ctx.quadraticCurveTo(side * r * 0.98, -r * 0.86, side * r * 0.74, -r * 0.46);
    ctx.closePath();
    ctx.fillStyle = '#FFE6BE';
    ctx.fill();
    ctx.strokeStyle = '#1B1238';
    ctx.lineWidth = 2.7;
    ctx.stroke();
  }

  // Body.
  ctx.beginPath();
  ctx.ellipse(0, 0, r, r * 0.92, 0, 0, TAU);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = '#1B1238';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = 'rgba(201,203,255,.32)';
  ctx.beginPath();
  ctx.ellipse(0, r * 0.28, r * 0.56, r * 0.4, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.16)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.34, -r * 0.46, r * 0.3, r * 0.16, -0.5, 0, TAU);
  ctx.fill();

  drawEye(ctx, -r * 0.36, -r * 0.12, r * 0.24, 0.02, r * 0.06);
  drawEye(ctx, r * 0.36, -r * 0.12, r * 0.24, -0.02, r * 0.06);

  // Cross brows.
  ctx.strokeStyle = '#1B1238';
  ctx.lineWidth = 2.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-r * 0.62, -r * 0.44);
  ctx.lineTo(-r * 0.2, -r * 0.29);
  ctx.moveTo(r * 0.62, -r * 0.44);
  ctx.lineTo(r * 0.2, -r * 0.29);
  ctx.stroke();

  // Fangs.
  ctx.fillStyle = '#FFF4DC';
  ctx.beginPath();
  ctx.moveTo(-r * 0.2, r * 0.33);
  ctx.lineTo(-r * 0.08, r * 0.52);
  ctx.lineTo(0, r * 0.34);
  ctx.lineTo(r * 0.08, r * 0.52);
  ctx.lineTo(r * 0.2, r * 0.33);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

function drawBoss(ctx: CanvasRenderingContext2D, e: Enemy, flash: boolean, t: number): void {
  const r = e.radius;
  const pulse = 0.5 + 0.5 * Math.sin(t * 2.4 + e.seed);
  const aura = ctx.createRadialGradient(0, 0, r * 0.6, 0, 0, r * 2.2);
  aura.addColorStop(0, `rgba(255,200,87,${0.15 + pulse * 0.09})`);
  aura.addColorStop(1, 'rgba(255,200,87,0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, 0, r * 2.2, 0, TAU);
  ctx.fill();

  ctx.lineJoin = 'round';

  // Cloak-like shadow body.
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.95);
  ctx.bezierCurveTo(r * 0.95, -r * 0.95, r * 1.12, -r * 0.2, r * 0.98, r * 0.35);
  ctx.lineTo(r * 0.78, r * 0.7);
  ctx.lineTo(r * 0.62, r * 0.5);
  ctx.lineTo(r * 0.42, r * 0.95);
  ctx.lineTo(r * 0.2, r * 0.65);
  ctx.lineTo(0, r * 1.02);
  ctx.lineTo(-r * 0.2, r * 0.65);
  ctx.lineTo(-r * 0.42, r * 0.95);
  ctx.lineTo(-r * 0.62, r * 0.5);
  ctx.lineTo(-r * 0.78, r * 0.7);
  ctx.lineTo(-r * 0.98, r * 0.35);
  ctx.bezierCurveTo(-r * 1.12, -r * 0.2, -r * 0.95, -r * 0.95, 0, -r * 0.95);
  ctx.closePath();
  ctx.fillStyle = flash ? '#FFF6E6' : '#3B2278';
  ctx.fill();
  ctx.strokeStyle = '#150C31';
  ctx.lineWidth = 3.6;
  ctx.stroke();

  ctx.fillStyle = 'rgba(120,82,200,.35)';
  ctx.beginPath();
  ctx.ellipse(0, -r * 0.25, r * 0.65, r * 0.45, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.12)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.45, -r * 0.52, r * 0.25, r * 0.13, -0.5, 0, TAU);
  ctx.fill();

  // Crown.
  ctx.beginPath();
  ctx.moveTo(-r * 0.62, -r * 0.78);
  ctx.lineTo(-r * 0.72, -r * 1.42);
  ctx.lineTo(-r * 0.3, -r * 1.08);
  ctx.lineTo(0, -r * 1.58);
  ctx.lineTo(r * 0.3, -r * 1.08);
  ctx.lineTo(r * 0.72, -r * 1.42);
  ctx.lineTo(r * 0.62, -r * 0.78);
  ctx.quadraticCurveTo(0, -r * 0.62, -r * 0.62, -r * 0.78);
  ctx.closePath();
  ctx.fillStyle = '#FFC857';
  ctx.fill();
  ctx.strokeStyle = '#1B1238';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#FF6B5E';
  ctx.beginPath();
  ctx.arc(-r * 0.35, -r * 0.86, r * 0.09, 0, TAU);
  ctx.arc(r * 0.35, -r * 0.86, r * 0.09, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#6FE7C8';
  ctx.beginPath();
  ctx.arc(0, -r * 0.92, r * 0.11, 0, TAU);
  ctx.fill();

  // Eyes.
  drawEye(ctx, -r * 0.36, -r * 0.16, r * 0.26, 0, r * 0.08);
  drawEye(ctx, r * 0.36, -r * 0.16, r * 0.26, 0, r * 0.08);

  // Third eye.
  ctx.save();
  ctx.translate(0, -r * 0.5);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = '#FFD166';
  ctx.strokeStyle = '#1B1238';
  ctx.lineWidth = 2.2;
  ctx.fillRect(-r * 0.1, -r * 0.1, r * 0.2, r * 0.2);
  ctx.strokeRect(-r * 0.1, -r * 0.1, r * 0.2, r * 0.2);
  ctx.restore();

  // Zigzag grin.
  ctx.strokeStyle = '#F6ECD8';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-r * 0.28, r * 0.28);
  ctx.lineTo(-r * 0.14, r * 0.38);
  ctx.lineTo(0, r * 0.28);
  ctx.lineTo(r * 0.14, r * 0.38);
  ctx.lineTo(r * 0.28, r * 0.28);
  ctx.stroke();
}
