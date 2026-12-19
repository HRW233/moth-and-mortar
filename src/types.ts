export type InkId = 'ember' | 'tide' | 'gale' | 'hex';
export type Essence = InkId;
export type TrickId = 'fork' | 'ward' | 'pierce' | 'seek';

export interface Point {
  x: number;
  y: number;
}

export interface Stroke {
  points: Point[];
}

export interface SpellStats {
  power: number;
  cooldown: number;
  forks: number;
  ward: number;
  pierce: number;
  homing: boolean;
  reach: number;
  length: number;
  turns: number;
  loops: number;
}

export interface Spell {
  ink: InkId;
  trick: TrickId;
  strokes: Stroke[];
  name: string;
  archetype: string;
  stats: SpellStats;
  boundAt: number;
}

export type Loadout = [Spell | null, Spell | null, Spell | null];

export type PotionId =
  | 'hearthfire'
  | 'moonwater'
  | 'whirlwind'
  | 'gloam'
  | 'steam'
  | 'cinder'
  | 'brimstone'
  | 'frostbreeze'
  | 'mirror'
  | 'wisp'
  | 'prismatic';

export interface PotionBottle {
  id: PotionId;
  doses: number;
}

export type Screen = 'spellbook' | 'cauldron' | 'trials' | 'battle';

export interface SavedState {
  version: number;
  loadout: Loadout;
  belt: PotionBottle[];
  discovered: PotionId[];
  unlockedNight: number;
  clearedNights: number[];
  coins: number;
  brews: number;
}
