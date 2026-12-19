import type { Essence, PotionId } from './types';

export type { PotionId };

export interface Ingredient {
  id: string;
  name: string;
  essences: Partial<Record<Essence, number>>;
  color: string;
  color2: string;
  note: string;
  tags: string;
}

export const INGREDIENTS: Ingredient[] = [
  {
    id: 'emberroot',
    name: 'Emberroot',
    essences: { ember: 2 },
    color: '#FF7A57',
    color2: '#FFC857',
    note: 'Peppery and warm.',
    tags: 'Ember 2',
  },
  {
    id: 'moonpetal',
    name: 'Moonpetal',
    essences: { tide: 1, hex: 1 },
    color: '#C7B2FF',
    color2: '#7FE6D4',
    note: 'Cool, with a strange little hum.',
    tags: 'Tide 1 · Hex 1',
  },
  {
    id: 'dewdrop',
    name: 'Dewdrop',
    essences: { tide: 2 },
    color: '#6FE7C8',
    color2: '#A8C8FF',
    note: 'Clean rain in a bottle.',
    tags: 'Tide 2',
  },
  {
    id: 'zephyr',
    name: 'Zephyr Leaf',
    essences: { gale: 2 },
    color: '#FFD166',
    color2: '#FFE9A8',
    note: 'Fizzes like a sneeze.',
    tags: 'Gale 2',
  },
  {
    id: 'staranise',
    name: 'Star Anise',
    essences: { ember: 1, gale: 1 },
    color: '#FF9A5A',
    color2: '#FFD166',
    note: 'Crackles on the tongue.',
    tags: 'Ember 1 · Gale 1',
  },
  {
    id: 'gloamcap',
    name: 'Gloamcap',
    essences: { hex: 2 },
    color: '#A586FF',
    color2: '#FF8BDC',
    note: 'Tastes like a shadow. A nice one.',
    tags: 'Hex 2',
  },
];

export interface NextSpellBuff {
  casts: number;
  damageMult?: number;
  free?: boolean;
  extraForks?: number;
  homing?: boolean;
  splashMult?: number;
  burnBonus?: number;
  label: string;
}

export interface PotionEffect {
  heal?: number;
  ward?: number;
  damageAll?: number;
  burnAll?: { dps: number; duration: number };
  slowAll?: { factor: number; duration: number };
  haste?: { mult: number; duration: number };
  refillInk?: boolean;
  resetCooldowns?: boolean;
  next?: NextSpellBuff;
}

export interface Potion {
  id: PotionId;
  name: string;
  color: string;
  color2: string;
  rainbow?: boolean;
  effectText: string;
  flavor: string;
  effect: PotionEffect;
}

export const POTIONS: Record<PotionId, Potion> = {
  hearthfire: {
    id: 'hearthfire',
    name: 'Hearthfire Draught',
    color: '#FF7A57',
    color2: '#FFC857',
    effectText: 'Heal 5. Your next 2 spells deal +60% damage.',
    flavor: 'Tastes like a fireplace that likes you.',
    effect: { heal: 5, next: { casts: 2, damageMult: 1.6, label: 'Next 2 spells: +60% damage' } },
  },
  moonwater: {
    id: 'moonwater',
    name: 'Moonwater Tonic',
    color: '#5FD9CC',
    color2: '#9EB6FF',
    effectText: 'Heal 6. Slow every foe by 40% for 4 seconds.',
    flavor: 'Cold, bright, and humming a little tune.',
    effect: { heal: 6, slowAll: { factor: 0.6, duration: 4 } },
  },
  whirlwind: {
    id: 'whirlwind',
    name: 'Whirlwind Fizz',
    color: '#FFD166',
    color2: '#FF9A5A',
    effectText: 'Refill ink and reset cooldowns. Spells recover 40% faster for 6 seconds.',
    flavor: 'It goes straight to your fingertips.',
    effect: { refillInk: true, resetCooldowns: true, haste: { mult: 1.4, duration: 6 } },
  },
  gloam: {
    id: 'gloam',
    name: 'Gloam Drops',
    color: '#B58CFF',
    color2: '#FF7AD9',
    effectText: 'Deal 14 damage to every foe on the field.',
    flavor: 'Every shadow in the garden turns to look at you.',
    effect: { damageAll: 14 },
  },
  steam: {
    id: 'steam',
    name: 'Steamwhistle',
    color: '#FF9C9C',
    color2: '#73E3D2',
    effectText: 'Heal 4. Deal 6 damage and scorch every foe for 3 seconds.',
    flavor: 'Smells like a kettle with a secret.',
    effect: { heal: 4, damageAll: 6, burnAll: { dps: 2, duration: 3 } },
  },
  cinder: {
    id: 'cinder',
    name: 'Cinder Gale',
    color: '#FF8A4C',
    color2: '#FFE169',
    effectText: 'Your next 3 spells cost no ink and deal +35% damage.',
    flavor: 'Sneezes once, then sets your sleeve faintly aglow.',
    effect: { next: { casts: 3, damageMult: 1.35, free: true, label: 'Next 3 spells: free, +35% damage' } },
  },
  brimstone: {
    id: 'brimstone',
    name: 'Brimstone Cordial',
    color: '#FF6B5E',
    color2: '#B58CFF',
    effectText: 'Your next 2 spells fork +2 ways and scorch on impact.',
    flavor: 'Peppery, purple, and frankly a bit rude.',
    effect: { next: { casts: 2, extraForks: 2, burnBonus: 2, label: 'Next 2 spells: fork +2, scorch' } },
  },
  frostbreeze: {
    id: 'frostbreeze',
    name: 'Frostbreeze Sip',
    color: '#8FE9FF',
    color2: '#CFE6FF',
    effectText: 'Heal 3. Freeze every foe in place for 2.5 seconds.',
    flavor: 'A sip of midwinter morning.',
    effect: { heal: 3, slowAll: { factor: 0, duration: 2.5 } },
  },
  mirror: {
    id: 'mirror',
    name: 'Mirror Mere',
    color: '#7FDFEC',
    color2: '#C6A8FF',
    effectText: 'Gain 8 ward. Your next 2 spells fork +2 ways.',
    flavor: 'The bubbles show a you that already won.',
    effect: { ward: 8, next: { casts: 2, extraForks: 2, label: 'Next 2 spells: fork +2' } },
  },
  wisp: {
    id: 'wisp',
    name: "Will-o'-Wisp",
    color: '#FFD86B',
    color2: '#B79CFF',
    effectText: 'Your next 3 spells cost no ink, seek foes, and burst on impact.',
    flavor: 'Fizzy light. Do not shake the bottle.',
    effect: { next: { casts: 3, free: true, homing: true, splashMult: 0.6, label: "Next 3 spells: free, seeking, burst" } },
  },
  prismatic: {
    id: 'prismatic',
    name: 'Prismatic Philtre',
    color: '#FF8A7A',
    color2: '#8FE6D2',
    rainbow: true,
    effectText: 'Heal 5. Refill ink and reset cooldowns. Your next 2 spells deal +40% damage.',
    flavor: 'Nobody agrees on what it tastes like. Everyone finishes the glass.',
    effect: {
      heal: 5,
      refillInk: true,
      resetCooldowns: true,
      next: { casts: 2, damageMult: 1.4, label: 'Next 2 spells: +40% damage' },
    },
  },
};

export const POTION_ORDER: PotionId[] = [
  'hearthfire',
  'moonwater',
  'whirlwind',
  'gloam',
  'steam',
  'cinder',
  'brimstone',
  'frostbreeze',
  'mirror',
  'wisp',
  'prismatic',
];

const BASE_POTION: Record<Essence, PotionId> = {
  ember: 'hearthfire',
  tide: 'moonwater',
  gale: 'whirlwind',
  hex: 'gloam',
};

const PAIR_POTION: Record<string, PotionId> = {
  'ember+gale': 'cinder',
  'ember+hex': 'brimstone',
  'ember+tide': 'steam',
  'gale+hex': 'wisp',
  'gale+tide': 'frostbreeze',
  'hex+tide': 'mirror',
};

export interface MixResult {
  scores: Record<Essence, number>;
  potionId: PotionId | null;
  reason: 'few' | 'single' | 'pair' | 'three-way' | 'four-way';
}

export function resolveMix(ingredientIds: string[]): MixResult {
  const scores: Record<Essence, number> = { ember: 0, tide: 0, gale: 0, hex: 0 };
  const unique = [...new Set(ingredientIds)];
  for (const id of unique) {
    const ing = INGREDIENTS.find((i) => i.id === id);
    if (!ing) continue;
    for (const key of Object.keys(ing.essences) as Essence[]) {
      scores[key] += ing.essences[key] ?? 0;
    }
  }
  if (unique.length < 2) return { scores, potionId: null, reason: 'few' };
  const max = Math.max(scores.ember, scores.tide, scores.gale, scores.hex);
  if (max <= 0) return { scores, potionId: null, reason: 'few' };
  const top = (Object.keys(scores) as Essence[]).filter((k) => scores[k] === max);
  if (top.length >= 3) {
    return { scores, potionId: 'prismatic', reason: top.length >= 4 ? 'four-way' : 'three-way' };
  }
  if (top.length === 2) {
    const key = [...top].sort().join('+');
    return { scores, potionId: PAIR_POTION[key] ?? BASE_POTION[top[0]], reason: 'pair' };
  }
  return { scores, potionId: BASE_POTION[top[0]], reason: 'single' };
}

export function potionNeedsFoe(potion: Potion): boolean {
  const e = potion.effect;
  const helpful =
    (e.heal ?? 0) > 0 ||
    (e.ward ?? 0) > 0 ||
    !!e.haste ||
    !!e.refillInk ||
    !!e.resetCooldowns ||
    !!e.next;
  const hostile = (e.damageAll ?? 0) > 0 || !!e.burnAll || !!e.slowAll;
  return hostile && !helpful;
}

export function mixColor(ingredientIds: string[]): { color: string; color2: string } {
  const mix = resolveMix(ingredientIds);
  if (mix.potionId) {
    const p = POTIONS[mix.potionId];
    return { color: p.color, color2: p.color2 };
  }
  const picked = INGREDIENTS.filter((i) => ingredientIds.includes(i.id));
  if (!picked.length) return { color: '#3D2C78', color2: '#2A1C5B' };
  return { color: picked[0].color, color2: picked[picked.length - 1].color };
}
