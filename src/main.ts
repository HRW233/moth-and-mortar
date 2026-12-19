import './styles.css';
import type {
  InkId,
  Loadout,
  PotionBottle,
  PotionId,
  SavedState,
  Screen,
  Spell,
  Stroke,
  TrickId,
} from './types';
import {
  GHOST_STROKES,
  INKS,
  INK_ORDER,
  TRICKS,
  TRICK_ORDER,
  analyzeStrokes,
  createStarterLoadout,
  inferTrickFromStats,
  normalizeTrick,
  paintGlyph,
  spellTraits,
} from './spells';
import {
  INGREDIENTS,
  POTIONS,
  POTION_ORDER,
  mixColor,
  resolveMix,
  type Ingredient,
} from './recipes';
import {
  NIGHTS,
  TrialEngine,
  nightEnemyNames,
  type BattleHud,
  type BattleResult,
  type NightConfig,
} from './trials';
import {
  bottleSvg,
  cauldronArt,
  iconBack,
  iconCheck,
  iconClear,
  iconCrown,
  iconDrop,
  iconFlame,
  iconLock,
  iconSpark,
  iconUndo,
  ingredientIcon,
  inkSwatch,
  mothMark,
  tabCauldron,
  tabSpellbook,
  tabTrials,
  trickIcon,
} from './icons';

/* ------------------------------------ constants ----------------------------------- */

const SAVE_KEY = 'moth-mortar-save-v1';
const SAVE_VERSION = 1;
const BELT_LIMIT = 4;
const MAX_DOSES = 6;
const MAX_INK = 8;
const ESSENCE_COLORS: Record<InkId, string> = {
  ember: '#FF8A5C',
  tide: '#6FE7D0',
  gale: '#FFD166',
  hex: '#B79CFF',
};
const DEFAULT_SLOT_INK: InkId[] = ['ember', 'tide', 'hex'];
const DEFAULT_SLOT_TRICK: TrickId[] = ['pierce', 'ward', 'fork'];
const POTION_TOASTS: Record<PotionId, string> = {
  hearthfire: 'heal 5 · next 2 spells +60% damage',
  moonwater: 'heal 6 · foes slowed 40% for 4s',
  whirlwind: 'ink refilled · cooldowns reset · haste 6s',
  gloam: '14 damage to every foe',
  steam: 'heal 4 · 6 damage and scorch all foes',
  cinder: 'next 3 spells free and +35% damage',
  brimstone: 'next 2 spells fork +2 and scorch',
  frostbreeze: 'heal 3 · foes frozen for 2.5s',
  mirror: '8 ward · next 2 spells fork +2',
  wisp: 'next 3 spells free, seeking, and bursting',
  prismatic: 'heal 5 · ink and cooldowns refilled · +40% damage',
};

type TabId = 'spellbook' | 'cauldron' | 'trials';
type OverlayKind = 'none' | 'brew' | 'leave' | 'result';

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

function formatCooldown(cd: number): string {
  return `${cd.toFixed(2).replace(/0+$/, '').replace(/\.$/, '')}s`;
}

function formatTime(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function potionShortName(name: string): string {
  return name.replace(/ (Draught|Tonic|Fizz|Drops|Cordial|Sip|Mere|Philtre)$/, '');
}

function essenceDots(ing: Ingredient): string {
  return (Object.keys(ing.essences) as InkId[])
    .map((k) => `<i class="ess-dot" style="background:${ESSENCE_COLORS[k]}"></i>`)
    .join('');
}

/* ------------------------------------- storage ------------------------------------ */

function freshState(): SavedState {
  return {
    version: SAVE_VERSION,
    loadout: createStarterLoadout(),
    belt: [{ id: 'moonwater', doses: 2 }],
    discovered: ['moonwater'],
    unlockedNight: 1,
    clearedNights: [],
    coins: 0,
    brews: 0,
  };
}

function sanitizeSpell(raw: unknown): Spell | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Partial<Spell>;
  const ink: InkId = INK_ORDER.includes(obj.ink as InkId) ? (obj.ink as InkId) : 'ember';
  const rawStrokes = Array.isArray(obj.strokes) ? obj.strokes : [];
  const strokes: Stroke[] = [];
  for (const s of rawStrokes) {
    const pts = Array.isArray((s as Stroke | undefined)?.points) ? (s as Stroke).points : [];
    const clean = pts
      .filter((p) => p && Number.isFinite(p.x) && Number.isFinite(p.y))
      .map((p) => ({ x: clamp(Number(p.x), 0, 1), y: clamp(Number(p.y), 0, 1) }));
    if (clean.length >= 2) strokes.push({ points: clean });
  }
  const trick = TRICK_ORDER.includes(obj.trick as TrickId)
    ? (obj.trick as TrickId)
    : inferTrickFromStats(obj.stats);
  return analyzeStrokes(strokes, ink, trick);
}

function loadSavedState(): SavedState {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return freshState();
    const parsed = JSON.parse(raw) as Partial<SavedState>;
    if (!parsed || parsed.version !== SAVE_VERSION) return freshState();
    const rawLoadout = Array.isArray(parsed.loadout) ? parsed.loadout : [];
    const loadout: Loadout = [
      sanitizeSpell(rawLoadout[0]),
      sanitizeSpell(rawLoadout[1]),
      sanitizeSpell(rawLoadout[2]),
    ];
    const belt: PotionBottle[] = [];
    if (Array.isArray(parsed.belt)) {
      for (const b of parsed.belt) {
        if (belt.length >= BELT_LIMIT) break;
        const id = b?.id as PotionId;
        if (!POTIONS[id] || belt.some((x) => x.id === id)) continue;
        const doses = clamp(Math.floor(Number(b?.doses) || 0), 0, MAX_DOSES);
        if (doses > 0) belt.push({ id, doses });
      }
    }
    const discovered: PotionId[] = POTION_ORDER.filter(
      (id) => Array.isArray(parsed.discovered) && parsed.discovered.includes(id),
    );
    for (const b of belt) if (!discovered.includes(b.id)) discovered.push(b.id);
    const clearedNights = Array.isArray(parsed.clearedNights)
      ? [...new Set(parsed.clearedNights.map(Number).filter((n) => n >= 1 && n <= 3))]
      : [];
    const unlockedNight = clamp(Math.floor(Number(parsed.unlockedNight) || 1), 1, 3);
    return {
      version: SAVE_VERSION,
      loadout,
      belt,
      discovered,
      unlockedNight,
      clearedNights,
      coins: Math.max(0, Math.floor(Number(parsed.coins) || 0)),
      brews: Math.max(0, Math.floor(Number(parsed.brews) || 0)),
    };
  } catch {
    return freshState();
  }
}

function saveState(): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch {
    // Storage can be unavailable in private windows. Keep playing in memory.
  }
}

let state: SavedState = loadSavedState();

/* ------------------------------------ live state ---------------------------------- */

let screen: Screen = 'spellbook';
let selectedSlot = 0;
let editorStrokes: Stroke[] = [];
let editorInk: InkId = 'ember';
let editorTrick: TrickId = 'pierce';
let editorHistory: Stroke[][] = [];
let padMessage = '';
let padMessageKind: 'info' | 'warn' = 'info';
let activePadPointer: number | null = null;
let padStroke: Stroke | null = null;
let padCanvas: HTMLCanvasElement | null = null;
let selectedIngredients: string[] = [];
let inspectedBottleId: PotionId | null = null;
let selectedNight = 1;
let overlayKind: OverlayKind = 'none';
let previousFocus: HTMLElement | null = null;
let bannerTimer = 0;
let toastTimer = 0;
let resizeTimer = 0;
let battle: BattleController | null = null;

/* -------------------------------------- shell ------------------------------------- */

const rootEl = document.querySelector<HTMLDivElement>('#app');
if (!rootEl) throw new Error('App root is missing.');
const app: HTMLDivElement = rootEl;
app.classList.add('app');
app.innerHTML = `
  <header class="topbar" id="topbar"></header>
  <main class="screen" id="screen"></main>
  <nav class="dock" id="dock" aria-label="Game sections"></nav>
  <div class="overlay-root" id="overlay-root"></div>
  <div class="toast-root" id="toast-root" aria-live="polite"></div>
`;
const topbarEl = document.getElementById('topbar') as HTMLElement;
const dockEl = document.getElementById('dock') as HTMLElement;
const screenEl = document.getElementById('screen') as HTMLElement;
const overlayRoot = document.getElementById('overlay-root') as HTMLElement;
const toastRoot = document.getElementById('toast-root') as HTMLElement;

function refreshChrome(): void {
  topbarEl.innerHTML = `
    <button type="button" class="brand" data-tab="spellbook" aria-label="Moth and Mortar, open spellbook">
      <span class="brand-mark">${mothMark()}</span>
      <span class="brand-word">Moth <i>&amp;</i> Mortar</span>
    </button>
    <div class="coin-pill" aria-label="${state.coins} coins" title="Coins earned in trials">
      <span class="coin-star">${iconSpark()}</span>
      <span>${state.coins}</span>
    </div>`;
  const tabs: { id: TabId; label: string; icon: string }[] = [
    { id: 'spellbook', label: 'Spellbook', icon: tabSpellbook() },
    { id: 'cauldron', label: 'Cauldron', icon: tabCauldron() },
    { id: 'trials', label: 'Trials', icon: tabTrials() },
  ];
  dockEl.innerHTML = tabs
    .map((t) => {
      const active = screen === t.id;
      return `<button type="button" class="dock-btn ${active ? 'is-active' : ''}" data-tab="${t.id}" ${active ? 'aria-current="page"' : ''}>${t.icon}<span>${t.label}</span></button>`;
    })
    .join('');
}

function setBackgroundInert(inert: boolean): void {
  for (const el of [topbarEl, screenEl, dockEl]) {
    if (inert) el.setAttribute('inert', '');
    else el.removeAttribute('inert');
  }
}

function openOverlay(html: string, kind: OverlayKind, focusSelector?: string): void {
  if (!overlayRoot.classList.contains('is-open')) {
    previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  }
  overlayRoot.innerHTML = html;
  overlayRoot.classList.add('is-open');
  overlayKind = kind;
  setBackgroundInert(true);
  const target = focusSelector ? overlayRoot.querySelector<HTMLElement>(focusSelector) : null;
  if (target) target.focus({ preventScroll: true });
}

function closeOverlay(): void {
  overlayRoot.innerHTML = '';
  overlayRoot.classList.remove('is-open');
  overlayKind = 'none';
  setBackgroundInert(false);
  const prev = previousFocus;
  previousFocus = null;
  if (prev && prev.isConnected) prev.focus({ preventScroll: true });
}

function toast(text: string, color = '#FFC857'): void {
  const pill = document.createElement('div');
  pill.className = 'app-toast';
  pill.style.setProperty('--tone', color);
  pill.textContent = text;
  toastRoot.appendChild(pill);
  window.setTimeout(() => {
    pill.classList.add('is-out');
    window.setTimeout(() => pill.remove(), 260);
  }, 2300);
}

/* ------------------------------------ spellbook ----------------------------------- */

function copyStroke(s: Stroke): Stroke {
  return { points: s.points.map((p) => ({ x: p.x, y: p.y })) };
}

function snapshotStrokes(strokes: Stroke[]): Stroke[] {
  return strokes.map(copyStroke);
}

function loadEditorFromSlot(slot: number): void {
  const sp = state.loadout[slot];
  editorStrokes = sp ? snapshotStrokes(sp.strokes) : [];
  editorInk = sp ? sp.ink : DEFAULT_SLOT_INK[slot] ?? 'ember';
  editorTrick = sp ? normalizeTrick(sp.trick) : DEFAULT_SLOT_TRICK[slot] ?? 'pierce';
  editorHistory = [];
  activePadPointer = null;
  padStroke = null;
}

function commitEditor(): void {
  const spell = analyzeStrokes(editorStrokes, editorInk, editorTrick);
  if (spell) spell.boundAt = Date.now();
  state.loadout[selectedSlot] = spell;
  saveState();
}

function paintRuneCanvases(): void {
  const canvases = document.querySelectorAll<HTMLCanvasElement>('canvas[data-rune]');
  for (const c of canvases) {
    const key = c.dataset.rune ?? '';
    const idx = Number(key.split('-').pop());
    const sp = idx >= 0 && idx < 3 ? state.loadout[idx] : null;
    if (sp) {
      const ink = INKS[sp.ink];
      const base = Math.min(c.getBoundingClientRect().width || 52, 64);
      paintGlyph(
        c,
        sp.strokes,
        {
          color: ink.bright,
          glow: ink.glow,
          padding: 0.12,
          glowBlur: 0.13,
          lineWidth: Math.max(2.6, base * 0.052),
        },
        base,
      );
    } else if (key.startsWith('slot-') && GHOST_STROKES[idx]) {
      paintGlyph(
        c,
        GHOST_STROKES[idx],
        { color: '#B7A8D8', ghost: true, padding: 0.18, lineWidth: 2, alpha: 0.65 },
        56,
      );
    }
  }
}

function paintPad(): void {
  const c = padCanvas;
  if (!c) return;
  const strokes = padStroke ? [...editorStrokes, padStroke] : editorStrokes;
  const ink = INKS[editorInk];
  const width = c.clientWidth || 300;
  paintGlyph(
    c,
    strokes,
    {
      color: ink.paint,
      glow: ink.bright,
      padding: 0.075,
      lineWidth: Math.max(6, width * 0.031),
      glowBlur: 0.02,
    },
    300,
  );
  const empty = document.getElementById('pad-empty');
  if (empty) empty.classList.toggle('is-hidden', strokes.length > 0);
}

function updatePadMessage(): void {
  const el = document.getElementById('pad-msg');
  if (!el) return;
  const hasMessage = padMessage.length > 0;
  el.textContent = hasMessage ? padMessage : 'Pick a trick below to set what your spell does.';
  el.classList.toggle('is-warn', hasMessage && padMessageKind === 'warn');
}

function spellbookHtml(): string {
  const slot = state.loadout[selectedSlot];
  const stats = slot?.stats;
  const hasStrokes = editorStrokes.length > 0;

  const tokens = [0, 1, 2]
    .map((i) => {
      const sp = state.loadout[i];
      const selected = i === selectedSlot;
      const meta = sp ? `${sp.stats.power} power · ${TRICKS[normalizeTrick(sp.trick)].label}` : 'Tap to draw';
      return `<button type="button" class="slot-token ${selected ? 'is-selected' : ''} ${sp ? '' : 'is-empty'}" data-action="select-slot" data-slot="${i}" role="tab" aria-selected="${selected}" aria-label="Slot ${i + 1}: ${sp ? sp.name : 'blank slot'}. ${meta}">
        <span class="slot-rune"><canvas class="rune-canvas" data-rune="slot-${i}" data-size="56"></canvas>${sp ? '' : '<span class="slot-plus">+</span>'}</span>
        <span class="slot-name">${sp ? sp.name : 'Blank slot'}</span>
        <span class="slot-meta">${meta}</span>
      </button>`;
    })
    .join('');

  const inks = INK_ORDER.map((id) => {
    const info = INKS[id];
    const active = id === editorInk;
    return `<button type="button" class="ink-option ${active ? 'is-active' : ''}" data-action="set-ink" data-ink="${id}" aria-pressed="${active}" title="${info.blurb}">
      <span class="ink-dot">${inkSwatch(id)}</span><span>${info.label}</span>
    </button>`;
  }).join('');

  const tricks = TRICK_ORDER.map((id) => {
    const info = TRICKS[id];
    const active = id === editorTrick;
    return `<button type="button" class="trick-option ${active ? 'is-active' : ''}" data-action="set-trick" data-trick="${id}" aria-pressed="${active}">
      <span class="trick-icon">${trickIcon(id)}</span>
      <span class="trick-text"><span class="trick-name">${info.label}</span><span class="trick-blurb">${info.blurb}</span></span>
    </button>`;
  }).join('');

  const statCell = (label: string, value: string, dim = false): string =>
    `<div class="stat-cell ${dim ? 'is-dim' : ''}"><span class="stat-label">${label}</span><span class="stat-value">${value}</span></div>`;

  const statGrid = stats
    ? [
        statCell('Power', `${stats.power}`),
        statCell('Reach', `${stats.reach}`),
        statCell('Cooldown', formatCooldown(stats.cooldown)),
        statCell('Ward', stats.ward > 0 ? `+${stats.ward}` : '–', stats.ward === 0),
      ].join('')
    : [
        statCell('Power', '–', true),
        statCell('Reach', '–', true),
        statCell('Cooldown', '–', true),
        statCell('Ward', '–', true),
      ].join('');

  const traits = slot
    ? spellTraits(slot)
        .map((t) => `<span class="trait-chip">${t}</span>`)
        .join('')
    : `<span class="trait-empty">${hasStrokes ? 'Keep drawing to bind this sigil.' : 'Draw a sigil and its traits will appear here.'}</span>`;

  return `
    <div class="screen-head">
      <h1 class="screen-title">Draw your own spells.</h1>
      <p class="screen-sub">Draw a sigil, pick an ink, and choose what the spell does.</p>
    </div>

    <div class="loadout-row" role="tablist" aria-label="Spell loadout">${tokens}</div>

    <section class="paper-sheet" aria-label="Spell drawing pad">
      <div class="sheet-head">
        <div>
          <p class="sheet-kicker">Slot ${selectedSlot + 1}</p>
          <h2 class="sheet-title">${slot ? slot.name : hasStrokes ? 'Unbound sigil' : 'Blank page'}</h2>
        </div>
        <div class="sheet-actions">
          <button type="button" class="chip-btn" data-action="undo" ${editorHistory.length ? '' : 'disabled'}>${iconUndo()}<span>Undo</span></button>
          <button type="button" class="chip-btn" data-action="clear" ${hasStrokes ? '' : 'disabled'}>${iconClear()}<span>Clear</span></button>
        </div>
      </div>

      <div class="pad-wrap ${hasStrokes ? '' : 'is-empty'}">
        <canvas id="ink-pad" class="ink-pad" aria-label="Drawing pad for slot ${selectedSlot + 1}. Draw a sigil with one finger."></canvas>
        ${
          hasStrokes
            ? ''
            : `<div class="pad-empty" id="pad-empty" aria-hidden="true">
                <span class="pad-empty-spark">${iconSpark()}</span>
                <strong>Draw a sigil here</strong>
                <span>Use one finger. Any shape works.</span>
              </div>`
        }
      </div>
      <p class="pad-msg" id="pad-msg" role="status"></p>

      <div class="ink-row" role="group" aria-label="Ink type">
        <span class="ink-label">Ink</span>
        ${inks}
      </div>
      <p class="ink-blurb">${INKS[editorInk].blurb}</p>

      <div class="trick-head">
        <span class="trick-title" id="trick-title">What does it do?</span>
        <span class="trick-note">Choose one</span>
      </div>
      <div class="trick-grid" role="group" aria-labelledby="trick-title">${tricks}</div>

      <div class="stat-grid">${statGrid}</div>
      <div class="trait-row">${traits}</div>
    </section>

    <p class="spellbook-note">Ink sets the element. The trick you pick sets what the spell does. Sharp bends add power; longer strokes add reach.</p>
  `;
}

function initSpellbook(): void {
  padCanvas = document.getElementById('ink-pad') as HTMLCanvasElement | null;
  paintRuneCanvases();
  paintPad();
  updatePadMessage();
  if (!padCanvas) return;
  const c = padCanvas;

  const toPoint = (e: PointerEvent) => {
    const rect = c.getBoundingClientRect();
    return {
      x: clamp((e.clientX - rect.left) / Math.max(1, rect.width), 0, 1),
      y: clamp((e.clientY - rect.top) / Math.max(1, rect.height), 0, 1),
    };
  };

  c.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (activePadPointer !== null) return;
    e.preventDefault();
    activePadPointer = e.pointerId;
    try {
      c.setPointerCapture(e.pointerId);
    } catch {
      // Pointer capture is optional.
    }
    padStroke = { points: [toPoint(e)] };
    padMessage = '';
    padMessageKind = 'info';
    updatePadMessage();
    paintPad();
  });

  c.addEventListener('pointermove', (e) => {
    if (activePadPointer !== e.pointerId || !padStroke) return;
    e.preventDefault();
    const p = toPoint(e);
    const last = padStroke.points[padStroke.points.length - 1];
    if (Math.hypot(p.x - last.x, p.y - last.y) >= 0.004) {
      padStroke.points.push(p);
      paintPad();
    }
  });

  const finishStroke = (e: PointerEvent) => {
    if (activePadPointer !== e.pointerId) return;
    activePadPointer = null;
    try {
      if (c.hasPointerCapture(e.pointerId)) c.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore lost capture.
    }
    const stroke = padStroke;
    padStroke = null;
    if (!stroke || stroke.points.length < 2) {
      paintPad();
      return;
    }
    const candidate = [...snapshotStrokes(editorStrokes), { points: stroke.points.map((p) => ({ ...p })) }];
    const spell = analyzeStrokes(candidate, editorInk, editorTrick);
    if (!spell) {
      padMessage = 'Too small to bind. Try a bigger sweep of ink.';
      padMessageKind = 'warn';
      updatePadMessage();
      paintPad();
      return;
    }
    editorHistory.push(snapshotStrokes(editorStrokes));
    if (editorHistory.length > 20) editorHistory.shift();
    editorStrokes = candidate;
    padMessage = '';
    padMessageKind = 'info';
    commitEditor();
    renderSpellbook(false);
  };

  c.addEventListener('pointerup', finishStroke);
  c.addEventListener('pointercancel', finishStroke);
  c.addEventListener('lostpointercapture', (e) => {
    if (activePadPointer === e.pointerId) finishStroke(e);
  });
}

function renderSpellbook(resetScroll = true): void {
  const y = resetScroll ? 0 : screenEl.scrollTop;
  screenEl.innerHTML = spellbookHtml();
  screenEl.scrollTop = y;
  initSpellbook();
}

function selectSlot(slot: number): void {
  if (slot < 0 || slot > 2 || slot === selectedSlot) return;
  selectedSlot = slot;
  loadEditorFromSlot(slot);
  padMessage = '';
  padMessageKind = 'info';
  renderSpellbook(false);
}

function undoEditor(): void {
  if (!editorHistory.length) return;
  editorStrokes = editorHistory.pop() ?? [];
  padMessage = '';
  padMessageKind = 'info';
  commitEditor();
  renderSpellbook(false);
}

function clearEditor(): void {
  if (!editorStrokes.length) return;
  editorHistory.push(snapshotStrokes(editorStrokes));
  if (editorHistory.length > 20) editorHistory.shift();
  editorStrokes = [];
  padMessage = 'Page cleared. Undo brings your old sigil back.';
  padMessageKind = 'info';
  commitEditor();
  renderSpellbook(false);
}

function setEditorInk(ink: InkId): void {
  if (ink === editorInk || !INK_ORDER.includes(ink)) return;
  editorInk = ink;
  padMessage = '';
  padMessageKind = 'info';
  if (editorStrokes.length) commitEditor();
  renderSpellbook(false);
}

function setEditorTrick(trick: TrickId): void {
  if (trick === editorTrick || !TRICK_ORDER.includes(trick)) return;
  editorTrick = trick;
  padMessage = '';
  padMessageKind = 'info';
  if (editorStrokes.length) commitEditor();
  renderSpellbook(false);
}

/* ------------------------------------ cauldron ------------------------------------ */

function toggleIngredient(id: string): void {
  if (!INGREDIENTS.some((i) => i.id === id)) return;
  const idx = selectedIngredients.indexOf(id);
  if (idx >= 0) {
    selectedIngredients.splice(idx, 1);
  } else if (selectedIngredients.length >= 3) {
    toast('Three ingredients is the limit for one brew.', '#FFC857');
    return;
  } else {
    selectedIngredients.push(id);
  }
  renderCauldronScreen(false);
}

function inspectBottle(id: PotionId): void {
  if (!POTIONS[id]) return;
  inspectedBottleId = inspectedBottleId === id ? null : id;
  renderCauldronScreen(false);
}

function cauldronHtml(): string {
  const mix = resolveMix(selectedIngredients);
  const potion = mix.potionId ? POTIONS[mix.potionId] : null;
  const colors = mixColor(selectedIngredients);
  const picked = INGREDIENTS.filter((i) => selectedIngredients.includes(i.id));
  const existing = potion ? state.belt.find((b) => b.id === potion.id) : undefined;
  const beltFullBlock = !!potion && !existing && state.belt.length >= BELT_LIMIT;
  const bottleFull = !!existing && existing.doses >= MAX_DOSES;
  const canBrew = !!potion && !beltFullBlock && !bottleFull;

  const statusText =
    selectedIngredients.length === 0
      ? 'The cauldron is quiet'
      : selectedIngredients.length === 1
        ? 'One more ingredient'
        : potion
          ? potion.name
          : 'Something is brewing';

  const readout = potion
    ? `<p class="brew-potion-name">${potion.name}</p><p class="brew-potion-effect">${potion.effectText}</p>`
    : `<p class="brew-hint">${
        selectedIngredients.length === 0
          ? 'Add two ingredients and see what wakes up.'
          : 'Add one more ingredient to finish the mix.'
      }</p>`;

  const pickedChips = picked.length
    ? picked
        .map(
          (ing) =>
            `<button type="button" class="picked-chip" data-action="toggle-ingredient" data-id="${ing.id}" aria-label="Remove ${ing.name} from the cauldron">${ingredientIcon(ing.id)}<span>${ing.name}</span><span class="picked-x" aria-hidden="true">×</span></button>`,
        )
        .join('')
    : `<span class="picked-empty">Nothing in the pot yet</span>`;

  const tiles = INGREDIENTS.map((ing) => {
    const idx = selectedIngredients.indexOf(ing.id);
    const selected = idx >= 0;
    const disabled = !selected && selectedIngredients.length >= 3;
    return `<button type="button" class="ingredient-tile ${selected ? 'is-selected' : ''}" data-action="toggle-ingredient" data-id="${ing.id}" aria-pressed="${selected}" ${disabled ? 'disabled' : ''}>
      <span class="ingredient-art">${ingredientIcon(ing.id)}</span>
      <span class="ingredient-info">
        <span class="ingredient-name">${ing.name}</span>
        <span class="ingredient-tags">${essenceDots(ing)}<span>${ing.tags}</span></span>
      </span>
      ${selected ? `<span class="pick-badge" aria-hidden="true">${idx + 1}</span>` : ''}
    </button>`;
  }).join('');

  const brewLabel = potion
    ? bottleFull
      ? 'That bottle is full'
      : beltFullBlock
        ? 'Potion belt is full'
        : `Brew ${potion.name}`
    : selectedIngredients.length === 0
      ? 'Pick two ingredients'
      : 'Pick one more ingredient';
  const blockNote = !potion
    ? ''
    : bottleFull
      ? `<p class="brew-block-note">${potionShortName(potion.name)} already holds ${MAX_DOSES} doses. Use one in a trial before brewing more.</p>`
      : beltFullBlock
        ? `<p class="brew-block-note">Your belt holds four bottles. Use a potion in a trial to free a slot, or brew one you already carry.</p>`
        : '';

  const beltSlots = Array.from({ length: BELT_LIMIT }, (_, i) => {
    const b = state.belt[i];
    if (!b) {
      return `<div class="belt-slot belt-empty-slot" aria-hidden="true"><span>+</span></div>`;
    }
    const p = POTIONS[b.id];
    const selected = inspectedBottleId === b.id;
    return `<button type="button" class="belt-slot belt-bottle ${selected ? 'is-inspected' : ''}" data-action="inspect-bottle" data-id="${b.id}" aria-label="${p.name}, ${b.doses} doses. ${p.effectText}" style="--tone:${p.color}">
      <span class="belt-bottle-art">${bottleSvg(p)}</span>
      <span class="dose-badge">${b.doses}</span>
      <span class="belt-bottle-name">${potionShortName(p.name)}</span>
    </button>`;
  }).join('');

  const inspected = inspectedBottleId ? state.belt.find((b) => b.id === inspectedBottleId) : null;
  const detail = inspected
    ? `<p class="belt-detail"><strong>${POTIONS[inspected.id].name}</strong>${POTIONS[inspected.id].effectText}</p>`
    : `<p class="belt-detail belt-detail-muted">Tap a bottle to read its effect. Each brew adds 2 doses, up to ${MAX_DOSES}.</p>`;

  return `
    <div class="screen-head">
      <h1 class="screen-title">Mix something strange.</h1>
      <p class="screen-sub">Pick two or three ingredients. Every mix makes a potion for your belt.</p>
    </div>

    <section class="brew-stage" style="--brew:${colors.color};--brew2:${colors.color2}" aria-label="Cauldron">
      <div class="brew-stage-head">
        <span class="brew-status">${statusText}</span>
        <span class="brew-count">${selectedIngredients.length}/3 in the pot</span>
      </div>
      ${cauldronArt()}
      <div class="brew-readout" aria-live="polite">${readout}</div>
      <div class="brew-picked">${pickedChips}</div>
    </section>

    <section aria-label="Ingredients">
      <div class="section-head">
        <h2>Ingredients</h2>
        <span class="section-note">Tap to add or remove</span>
      </div>
      <div class="ingredient-grid">${tiles}</div>
    </section>

    <button type="button" class="btn btn-primary btn-big btn-brew" data-action="brew" ${canBrew ? '' : 'disabled'}>
      ${tabCauldron()}<span>${brewLabel}</span>
    </button>
        ${blockNote}

    <section class="belt-section" aria-label="Potion belt">
      <div class="section-head">
        <h2>Potion belt</h2>
        <span class="section-note">${state.belt.length}/${BELT_LIMIT} bottles · ${state.discovered.length}/${POTION_ORDER.length} found</span>
      </div>
      <div class="belt-row">${beltSlots}</div>
      ${detail}
    </section>
  `;
}

function renderCauldronScreen(resetScroll = true): void {
  const y = resetScroll ? 0 : screenEl.scrollTop;
  screenEl.innerHTML = cauldronHtml();
  screenEl.scrollTop = y;
}

function brew(): void {
  const mix = resolveMix(selectedIngredients);
  if (!mix.potionId || selectedIngredients.length < 2) return;
  const potion = POTIONS[mix.potionId];
  const existing = state.belt.find((b) => b.id === potion.id);
  if (!existing && state.belt.length >= BELT_LIMIT) {
    toast('Potion belt is full. Use one in a trial first.', '#FF8A7A');
    return;
  }
  if (existing && existing.doses >= MAX_DOSES) {
    toast(`${potionShortName(potion.name)} is already full (${MAX_DOSES} doses).`, '#FFC857');
    return;
  }
  const isNew = !state.discovered.includes(potion.id);
  if (existing) existing.doses = Math.min(MAX_DOSES, existing.doses + 2);
  else state.belt.push({ id: potion.id, doses: 2 });
  if (isNew) state.discovered.push(potion.id);
  state.brews += 1;
  saveState();
  selectedIngredients = [];
  inspectedBottleId = null;
  renderCauldronScreen(false);
  const card = `<div class="result-card brew-result" role="dialog" aria-modal="true" aria-label="${potion.name}" style="--tone:${potion.color};--tone2:${potion.color2}">
    <div class="result-burst"><span class="result-bottle">${bottleSvg(potion)}</span></div>
    <p class="result-kicker">${isNew ? 'New potion found' : 'Bottled and stoppered'}</p>
    <h2 class="result-title">${potion.name}</h2>
    <p class="result-effect">${potion.effectText}</p>
    <p class="result-flavor">“${potion.flavor}”</p>
    <div class="result-actions">
      <button type="button" class="btn btn-primary" data-action="close-result">Stopper it</button>
    </div>
  </div>`;
  openOverlay(card, 'brew', '[data-action="close-result"]');
}

/* ------------------------------------- trials ------------------------------------- */

function trialsHtml(): string {
  selectedNight = clamp(selectedNight, 1, state.unlockedNight);
  const night = NIGHTS.find((n) => n.id === selectedNight) ?? NIGHTS[0];
  const hasSpell = state.loadout.some(Boolean);

  const cards = NIGHTS.map((n) => {
    const locked = n.id > state.unlockedNight;
    const cleared = state.clearedNights.includes(n.id);
    const selected = n.id === selectedNight && !locked;
    const prev = NIGHTS.find((x) => x.id === n.id - 1);
    const blurb = locked ? `Clear ${prev ? prev.name : 'the last night'} to open this path.` : n.blurb;
    const meta = locked
      ? `<span class="meta-tag is-locked">${iconLock()}Locked</span>`
      : `<span class="meta-tag">${iconSpark()}${n.reward} coins</span><span class="meta-tag">${n.waves.length} waves</span>`;
    return `<button type="button" class="night-card night-${n.id} ${selected ? 'is-selected' : ''} ${locked ? 'is-locked' : ''}" data-action="select-night" data-night="${n.id}" role="radio" aria-checked="${selected}" aria-disabled="${locked}">
      <span class="night-art" aria-hidden="true">
        <span class="night-numeral">${n.numeral}</span>
        <span class="night-moon"></span>
        <span class="night-hill h1"></span>
        <span class="night-hill h2"></span>
        ${n.boss ? `<span class="night-crown">${iconCrown()}</span>` : ''}
      </span>
      <span class="night-body">
        <span class="night-name">${n.name}</span>
        <span class="night-title">${n.title}</span>
        <span class="night-blurb">${blurb}</span>
        <span class="night-meta">
          ${cleared ? `<span class="meta-tag is-done">${iconCheck()}Cleared</span>` : ''}
          ${meta}
        </span>
      </span>
    </button>`;
  }).join('');

  const kitSpells = state.loadout
    .map((sp, i) =>
      sp
        ? `<button type="button" class="kit-spell" data-action="edit-slot" data-slot="${i}" aria-label="Edit ${sp.name} (${TRICKS[normalizeTrick(sp.trick)].label}) in the spellbook">
            <span class="kit-rune"><canvas class="rune-canvas" data-rune="kit-${i}" data-size="42"></canvas></span>
            <span class="kit-name">${sp.name}</span>
            <span class="kit-meta">${sp.stats.power} pow · ${TRICKS[normalizeTrick(sp.trick)].label}</span>
          </button>`
        : `<button type="button" class="kit-spell is-empty" data-action="edit-slot" data-slot="${i}" aria-label="Draw a spell in blank slot ${i + 1}">
            <span class="kit-rune">+</span>
            <span class="kit-name">Blank slot</span>
            <span class="kit-meta">Draw a spell</span>
          </button>`,
    )
    .join('');

  const kitBelt = state.belt.length
    ? state.belt
        .map((b) => {
          const p = POTIONS[b.id];
          return `<span class="kit-potion"><span class="kit-potion-art">${bottleSvg(p)}</span><span>${potionShortName(p.name)} ×${b.doses}</span></span>`;
        })
        .join('')
    : `<span class="kit-belt-empty">Potion belt is empty. Brew something in the Cauldron.</span>`;

  const firstEmpty = state.loadout.findIndex((s) => !s);
  const cta = hasSpell
    ? `<button type="button" class="btn btn-primary btn-big" data-action="start-night">${iconSpark()}<span>Begin ${night.name}</span></button>
       <p class="cta-note">${night.title} · ${night.waves.length} waves · ${nightEnemyNames(night).join(', ')}</p>`
    : `<button type="button" class="btn btn-primary btn-big" data-action="edit-slot" data-slot="${firstEmpty >= 0 ? firstEmpty : 0}">${tabSpellbook()}<span>Draw your first spell</span></button>
       <p class="cta-note">A trial needs at least one bound spell.</p>`;

  return `
    <div class="screen-head">
      <h1 class="screen-title">Hold the hearth till dawn.</h1>
      <p class="screen-sub">Shades climb the garden path. Cast your hand-drawn spells and drink your brews to keep the flame alive.</p>
    </div>

    <div class="night-list" role="radiogroup" aria-label="Choose a night">${cards}</div>

    <section class="kit-card" aria-label="Tonight's kit">
      <div class="section-head">
        <h2>Tonight's kit</h2>
        <span class="section-note">Tap a spell to redraw it</span>
      </div>
      <div class="kit-spells">${kitSpells}</div>
      <div class="kit-belt">${kitBelt}</div>
    </section>

    <ul class="trial-tips">
      <li><span class="tip-mark">${iconSpark()}</span><span>Tap a spell card to cast it. It aims for the shade nearest the hearth.</span></li>
      <li><span class="tip-mark">${iconDrop()}</span><span>Each cast uses one drop of ink. Ink refills on its own, so make each cast count.</span></li>
      <li><span class="tip-mark">${iconFlame()}</span><span>Shades that reach the hearth dim it. If the flame goes out, the night is lost.</span></li>
      <li><span class="tip-mark">${tabCauldron()}</span><span>Tap a potion in your belt to drink it. One dose per sip.</span></li>
    </ul>

    ${cta}
  `;
}

function renderTrialsScreen(resetScroll = true): void {
  const y = resetScroll ? 0 : screenEl.scrollTop;
  screenEl.innerHTML = trialsHtml();
  screenEl.scrollTop = y;
  paintRuneCanvases();
}

function selectNight(id: number): void {
  const n = NIGHTS.find((x) => x.id === id);
  if (!n) return;
  if (id > state.unlockedNight) {
    const prev = NIGHTS.find((x) => x.id === id - 1);
    toast(`Clear ${prev ? prev.name : 'the last night'} first to open this path.`, '#FF8A5C');
    return;
  }
  if (selectedNight === id) return;
  selectedNight = id;
  renderTrialsScreen(false);
}

/* ------------------------------------- battle ------------------------------------- */

interface BattleRefs {
  hearthHud: HTMLElement | null;
  hearthNum: HTMLElement | null;
  hearthFill: HTMLElement | null;
  ward: HTMLElement | null;
  wave: HTMLElement | null;
  enemies: HTMLElement | null;
  buffs: HTMLElement | null;
  banner: HTMLElement | null;
  bannerTitle: HTMLElement | null;
  bannerSub: HTMLElement | null;
  toast: HTMLElement | null;
  inkMeter: HTMLElement | null;
  inkLabel: HTMLElement | null;
  pips: HTMLElement[];
  belt: HTMLElement | null;
  spellBtns: (HTMLButtonElement | null)[];
  spellSubs: (HTMLElement | null)[];
}

interface BattleController {
  engine: TrialEngine;
  night: NightConfig;
  refs: BattleRefs;
  lastBuffs: string;
  result: BattleResult | null;
}

function battleBeltHtml(): string {
  if (!state.belt.length) return `<span class="battle-belt-empty">No potions packed</span>`;
  return state.belt
    .map((b) => {
      const p = POTIONS[b.id];
      return `<button type="button" class="belt-btn" data-action="use-potion" data-id="${b.id}" style="--tone:${p.color}" aria-label="Drink ${p.name}, ${b.doses} doses. ${p.effectText}">
        ${bottleSvg(p, 'belt-btn-art')}<span class="belt-btn-count">${b.doses}</span>
      </button>`;
    })
    .join('');
}

function battleShellHtml(night: NightConfig): string {
  const pips = Array.from({ length: MAX_INK }, () => `<span class="ink-pip">${iconDrop()}</span>`).join('');
  const castButtons = [0, 1, 2]
    .map((i) => {
      const sp = state.loadout[i];
      if (!sp) {
        return `<button type="button" class="cast-btn is-empty" disabled>
          <span class="cast-art">+</span>
          <span class="cast-text"><span class="cast-name">Blank slot</span><span class="cast-sub">Draw a spell</span></span>
        </button>`;
      }
      const ink = INKS[sp.ink];
      return `<button type="button" class="cast-btn" data-action="cast" data-slot="${i}" disabled style="--tone:${ink.bright};--glow:${ink.glow}" aria-label="Cast ${sp.name}">
        <span class="cast-art"><canvas class="rune-canvas" data-rune="cast-${i}" data-size="46"></canvas><span class="cast-cd"></span></span>
        <span class="cast-text"><span class="cast-name">${sp.name}</span><span class="cast-sub" data-cast-sub="${i}">1 ink</span></span>
      </button>`;
    })
    .join('');

  return `<section class="battle" aria-label="${night.name}, ${night.title}">
    <header class="battle-hud">
      <button type="button" class="icon-btn" data-action="leave-battle" aria-label="Leave this night">${iconBack()}</button>
      <div class="hearth-hud" id="hearth-hud">
        <div class="hearth-label">
          <span class="hearth-flame">${iconFlame()}</span>
          <span>Hearth</span><strong id="hud-hearth-num">24</strong><span class="hearth-max">/${24}</span>
          <span class="ward-chip" id="hud-ward" hidden></span>
        </div>
        <div class="hearth-bar"><i id="hud-hearth-fill"></i></div>
      </div>
      <div class="wave-hud">
        <span class="wave-label" id="hud-wave">Wave 1/${night.waves.length}</span>
        <span class="wave-left" id="hud-enemies">Get ready</span>
      </div>
    </header>
    <div class="arena">
      <canvas id="arena-canvas" role="img" aria-label="Moonlit garden arena. Keep the shades from reaching the hearth."></canvas>
      <div class="battle-buff-row" id="battle-buffs"></div>
      <div class="arena-banner" id="arena-banner" aria-live="polite"><strong id="banner-title"></strong><span id="banner-sub"></span></div>
      <div class="battle-toast" id="battle-toast" role="status" aria-live="polite"></div>
    </div>
    <footer class="battle-deck">
      <div class="deck-top">
        <div class="ink-meter" id="ink-meter" role="img" aria-label="Ink">
          <span class="ink-meter-label" id="ink-label">Ink</span>
          <div class="ink-pips" id="ink-pips">${pips}</div>
        </div>
        <div class="battle-belt" id="battle-belt">${battleBeltHtml()}</div>
      </div>
      <div class="spell-bar" id="spell-bar">${castButtons}</div>
    </footer>
  </section>`;
}

function collectBattleRefs(): BattleRefs {
  const byId = <T extends HTMLElement>(id: string) => document.getElementById(id) as T | null;
  return {
    hearthHud: byId('hearth-hud'),
    hearthNum: byId('hud-hearth-num'),
    hearthFill: byId('hud-hearth-fill'),
    ward: byId('hud-ward'),
    wave: byId('hud-wave'),
    enemies: byId('hud-enemies'),
    buffs: byId('battle-buffs'),
    banner: byId('arena-banner'),
    bannerTitle: byId('banner-title'),
    bannerSub: byId('banner-sub'),
    toast: byId('battle-toast'),
    inkMeter: byId('ink-meter'),
    inkLabel: byId('ink-label'),
    pips: Array.from(document.querySelectorAll<HTMLElement>('.ink-pip')),
    belt: byId('battle-belt'),
    spellBtns: [0, 1, 2].map((i) =>
      document.querySelector<HTMLButtonElement>(`[data-action="cast"][data-slot="${i}"]`),
    ),
    spellSubs: [0, 1, 2].map((i) => document.querySelector<HTMLElement>(`[data-cast-sub="${i}"]`)),
  };
}

function startBattle(nightId: number): void {
  const night = NIGHTS.find((n) => n.id === nightId);
  if (!night) return;
  if (nightId > state.unlockedNight) {
    toast('That path is still locked.', '#FF8A5C');
    return;
  }
  if (!state.loadout.some(Boolean)) {
    toast('Draw at least one spell first.', '#FF8A5C');
    return;
  }
  closeOverlay();
  window.clearTimeout(bannerTimer);
  window.clearTimeout(toastTimer);
  if (battle) {
    battle.engine.stop();
    battle = null;
  }
  selectedNight = nightId;
  screen = 'battle';
  app.classList.add('in-battle');
  setBackgroundInert(false);
  screenEl.innerHTML = battleShellHtml(night);
  screenEl.scrollTop = 0;
  paintRuneCanvases();
  const canvas = document.getElementById('arena-canvas') as HTMLCanvasElement | null;
  if (!canvas) {
    exitBattleToTrials();
    return;
  }
  const refs = collectBattleRefs();
  let controller!: BattleController;
  const engine = new TrialEngine(canvas, night, state.loadout, {
    onHud: (hud) => {
      if (battle === controller) applyBattleHud(controller, hud);
    },
    onEnd: (result) => {
      if (battle === controller) handleBattleEnd(controller, result);
    },
    onBanner: (title, sub) => {
      if (battle === controller) showBanner(title, sub);
    },
    onToast: (text, color) => {
      if (battle === controller) battleToast(text, color);
    },
  });
  controller = { engine, night, refs, lastBuffs: '', result: null };
  battle = controller;
  engine.start();
}

function applyBattleHud(controller: BattleController, hud: BattleHud): void {
  const r = controller.refs;
  if (r.hearthNum) r.hearthNum.textContent = `${hud.hearth}`;
  if (r.hearthFill) {
    r.hearthFill.style.width = `${clamp((hud.hearth / hud.maxHearth) * 100, 0, 100)}%`;
  }
  r.hearthHud?.classList.toggle('is-low', hud.hearth <= 8);
  if (r.ward) {
    r.ward.hidden = hud.ward <= 0;
    r.ward.textContent = `${hud.ward} ward`;
  }
  if (r.wave) r.wave.textContent = `Wave ${hud.wave}/${hud.waves}`;
  if (r.enemies) {
    let left = `${hud.enemies} left`;
    if (hud.enemies === 0) {
      if (hud.phase === 'intermission') left = hud.wave === 1 ? 'Get ready' : 'Next wave soon';
      else if (hud.phase === 'won') left = 'Dawn breaks';
      else if (hud.phase === 'lost') left = 'Flame out';
      else left = 'Clear';
    }
    r.enemies.textContent = left;
  }

  const freeCasts = hud.spells.some((s) => s.free);
  r.inkMeter?.classList.toggle('is-free', freeCasts);
  if (r.inkMeter) r.inkMeter.setAttribute('aria-label', `Ink ${Math.floor(hud.ink)} of ${hud.maxInk}${freeCasts ? ', free casts active' : ''}`);
  if (r.inkLabel) r.inkLabel.textContent = freeCasts ? 'Ink · free' : 'Ink';
  r.pips.forEach((pip, i) => {
    const v = hud.ink - i;
    pip.classList.toggle('is-full', v >= 0.999);
    pip.classList.toggle('is-partial', v > 0.12 && v < 0.999);
  });

  const buffKey = hud.buffs.join('|');
  if (buffKey !== controller.lastBuffs) {
    controller.lastBuffs = buffKey;
    if (r.buffs) {
      r.buffs.innerHTML = hud.buffs
        .map((b, i) => `<span class="buff-pill ${i % 2 === 1 ? 'is-cool' : ''}">${b}</span>`)
        .join('');
    }
  }

  hud.spells.forEach((s, i) => {
    const btn = r.spellBtns[i];
    const sub = r.spellSubs[i];
    if (!btn) return;
    btn.disabled = !s.ready;
    btn.classList.toggle('is-ready', s.ready);
    btn.classList.toggle('is-free', s.free);
    const frac = s.cooldown > 0 ? clamp(s.cooldown / Math.max(0.01, s.cooldownMax), 0, 1) : 0;
    btn.style.setProperty('--cd', frac.toFixed(3));
    if (sub) {
      let txt = '1 ink';
      if (s.cooldown > 0.01) txt = `${s.cooldown.toFixed(1)}s`;
      else if (s.free) txt = 'Free';
      else if (hud.ink < 0.999) txt = 'Need ink';
      sub.textContent = txt;
    }
  });
}

function showBanner(title: string, sub?: string): void {
  const r = battle?.refs;
  if (!r || !r.banner) return;
  if (r.bannerTitle) r.bannerTitle.textContent = title;
  if (r.bannerSub) r.bannerSub.textContent = sub ?? '';
  r.banner.classList.add('is-show');
  window.clearTimeout(bannerTimer);
  bannerTimer = window.setTimeout(() => {
    r.banner?.classList.remove('is-show');
  }, 2200);
}

function battleToast(text: string, color?: string): void {
  const r = battle?.refs;
  if (!r || !r.toast) return;
  r.toast.textContent = text;
  r.toast.style.setProperty('--tone', color ?? 'rgba(246,236,216,.22)');
  r.toast.classList.add('is-show');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    r.toast?.classList.remove('is-show');
  }, 2700);
}

function handleCast(slot: number): void {
  if (!battle || battle.result) return;
  const res = battle.engine.cast(slot);
  if (res === 'notarget') battleToast('No shades to hex yet.', '#FFC857');
  else if (res === 'ink') battleToast('Out of ink. Give it a breath.', '#8FE9FF');
}

function handleUsePotion(id: PotionId): void {
  if (!battle || battle.result) return;
  const bottle = state.belt.find((b) => b.id === id);
  if (!bottle || bottle.doses <= 0 || !POTIONS[id]) return;
  const potion = POTIONS[id];
  const res = battle.engine.usePotion(potion);
  if (!res.ok) {
    battleToast(res.message, '#FF8A7A');
    return;
  }
  bottle.doses -= 1;
  if (bottle.doses <= 0) state.belt = state.belt.filter((b) => b.id !== id);
  saveState();
  if (battle.refs.belt) battle.refs.belt.innerHTML = battleBeltHtml();
  battleToast(`${potionShortName(potion.name)} · ${POTION_TOASTS[id] ?? res.message}`, potion.color);
}

function requestLeave(): void {
  if (!battle || battle.result) return;
  battle.engine.pause();
  openOverlay(
    `<div class="confirm-card" role="dialog" aria-modal="true" aria-label="Leave this night?">
      <div class="confirm-emblem">${iconFlame()}</div>
      <h2>Leave the garden?</h2>
      <p>Progress in this night will be lost. Any potions you already drank stay used.</p>
      <div class="confirm-actions">
        <button type="button" class="btn btn-ghost" data-action="cancel-leave">Stay</button>
        <button type="button" class="btn btn-danger" data-action="confirm-leave">Leave</button>
      </div>
    </div>`,
    'leave',
    '[data-action="cancel-leave"]',
  );
}

function cancelLeave(): void {
  if (overlayKind !== 'leave') return;
  closeOverlay();
  battle?.engine.resume();
}

function confirmLeave(): void {
  closeOverlay();
  exitBattleToTrials();
}

function exitBattleToTrials(): void {
  window.clearTimeout(bannerTimer);
  window.clearTimeout(toastTimer);
  if (battle) {
    battle.engine.stop();
    battle = null;
  }
  app.classList.remove('in-battle');
  screen = 'trials';
  selectedNight = clamp(selectedNight, 1, state.unlockedNight);
  render();
  screenEl.scrollTop = 0;
  refreshChrome();
}

function snuffedFlameSvg(): string {
  return `<svg viewBox="0 0 120 120" aria-hidden="true">
    <circle cx="60" cy="60" r="52" fill="rgba(255,138,122,.1)"/>
    <circle cx="60" cy="60" r="44" fill="none" stroke="rgba(246,236,216,.24)" stroke-width="2" stroke-dasharray="3 8" stroke-linecap="round"/>
    <path d="M60 92c-16 0-27-10-27-25 0-7 2-12 6-17 1 6 3 9 8 12-1-12 3-22 10-29 1 9 6 14 10 21 4 6 6 11 6 17 0 12-5 21-13 21z" fill="#6B5A93"/>
    <path d="M60 84c-5 0-9-4-9-9s4-9 8-15c1 5 3 7 5 10 2 3 3 5 3 8 0 4-3 6-7 6z" fill="#FF8A7A"/>
    <path d="M72 28c6-4 5-9 1-13 8 2 12 9 8 15-2 4-6 6-10 6" fill="none" stroke="rgba(246,236,216,.4)" stroke-width="4" stroke-linecap="round"/>
  </svg>`;
}

function handleBattleEnd(controller: BattleController, result: BattleResult): void {
  if (controller.result) return;
  controller.result = result;
  controller.engine.stop();
  if (result.won) {
    state.coins += result.reward;
    if (!state.clearedNights.includes(result.nightId)) state.clearedNights.push(result.nightId);
    state.unlockedNight = Math.max(state.unlockedNight, Math.min(3, result.nightId + 1));
    saveState();
    refreshChrome();
  }
  showBattleResult(controller, result);
}

function showBattleResult(controller: BattleController, result: BattleResult): void {
  const night = controller.night;
  const won = result.won;
  const next = NIGHTS.find((n) => n.id === result.nightId + 1);
  const hasNext = won && !!next && next.id <= state.unlockedNight;
  let actions = '';
  if (won) {
    actions = hasNext
      ? `<button type="button" class="btn btn-primary" data-action="next-night" data-night="${next.id}">${iconSpark()}<span>Try ${next.name}</span></button>
         <button type="button" class="btn btn-ghost" data-action="back-to-trials">Back to trials</button>`
      : `<button type="button" class="btn btn-primary" data-action="back-to-trials">Back to trials</button>
         <button type="button" class="btn btn-ghost" data-action="retry-night" data-night="${night.id}">Replay ${night.name}</button>`;
  } else {
    actions = `<button type="button" class="btn btn-primary" data-action="retry-night" data-night="${night.id}">Try again</button>
       <button type="button" class="btn btn-ghost" data-action="back-to-trials">Back to trials</button>`;
  }
  const kicker = won ? `${night.name} cleared` : `${night.name} · ${night.title}`;
  const title = won
    ? result.nightId === 3
      ? 'The crown is ash.'
      : 'Dawn breaks.'
    : 'The hearth gutted.';
  const sub = won
    ? result.nightId === 3
      ? 'Every night in the garden is quiet now. The hearth still burns.'
      : 'The garden is quiet, and the hearth still burns.'
    : 'Shades got through to the flame. Brew something new and try again.';
  const reward = won
    ? `<div class="result-reward">${iconSpark()}<span>+${result.reward} coins</span></div>`
    : '';
  const html = `<div class="result-card battle-result ${won ? 'is-win' : 'is-loss'}" role="dialog" aria-modal="true" aria-label="${title}" style="--tone:${won ? '#FFC857' : '#FF8A7A'}">
    <div class="result-emblem">${won ? mothMark() : snuffedFlameSvg()}</div>
    <p class="result-kicker">${kicker}</p>
    <h2 class="result-title">${title}</h2>
    <p class="result-effect">${sub}</p>
    ${reward}
    <div class="result-stats">
      <div class="result-stat"><b>${result.hearth}/${result.maxHearth}</b><span>Hearth left</span></div>
      <div class="result-stat"><b>${result.kills}/${result.total}</b><span>Shades banished</span></div>
      <div class="result-stat"><b>${formatTime(result.time)}</b><span>Night length</span></div>
    </div>
    <div class="result-actions">${actions}</div>
  </div>`;
  openOverlay(html, 'result', '.result-actions .btn-primary');
}

function retryNight(id: number): void {
  closeOverlay();
  startBattle(Number.isFinite(id) && id > 0 ? id : selectedNight);
}

function nextNight(id: number): void {
  closeOverlay();
  startBattle(id);
}

/* ------------------------------------ navigation ---------------------------------- */

function render(): void {
  refreshChrome();
  app.classList.toggle('in-battle', screen === 'battle');
  if (screen === 'spellbook') renderSpellbook(true);
  else if (screen === 'cauldron') renderCauldronScreen(true);
  else if (screen === 'trials') renderTrialsScreen(true);
}

function switchTab(tab: TabId, opts?: { slot?: number }): void {
  if (screen === 'battle') return;
  closeOverlay();
  if (tab === 'spellbook') {
    const slotChanged = opts?.slot !== undefined && opts.slot !== selectedSlot;
    if (opts?.slot !== undefined) selectedSlot = clamp(opts.slot, 0, 2);
    if (screen !== 'spellbook' || slotChanged) {
      loadEditorFromSlot(selectedSlot);
      padMessage = '';
      padMessageKind = 'info';
    }
    screen = 'spellbook';
  } else if (tab === 'cauldron') {
    screen = 'cauldron';
  } else {
    screen = 'trials';
    selectedNight = clamp(selectedNight, 1, state.unlockedNight);
  }
  render();
  screenEl.scrollTop = 0;
}

function handleAction(action: string, el: HTMLElement): void {
  switch (action) {
    case 'select-slot': {
      selectSlot(Number(el.dataset.slot));
      break;
    }
    case 'undo': {
      undoEditor();
      break;
    }
    case 'clear': {
      clearEditor();
      break;
    }
    case 'set-ink': {
      setEditorInk((el.dataset.ink ?? 'ember') as InkId);
      break;
    }
    case 'set-trick': {
      setEditorTrick(normalizeTrick(el.dataset.trick));
      break;
    }
    case 'toggle-ingredient': {
      toggleIngredient(el.dataset.id ?? '');
      break;
    }
    case 'brew': {
      brew();
      break;
    }
    case 'close-result': {
      if (overlayKind === 'brew') closeOverlay();
      break;
    }
    case 'inspect-bottle': {
      inspectBottle((el.dataset.id ?? '') as PotionId);
      break;
    }
    case 'select-night': {
      selectNight(Number(el.dataset.night));
      break;
    }
    case 'edit-slot': {
      switchTab('spellbook', { slot: Number(el.dataset.slot) });
      break;
    }
    case 'start-night': {
      startBattle(selectedNight);
      break;
    }
    case 'leave-battle': {
      requestLeave();
      break;
    }
    case 'cancel-leave': {
      cancelLeave();
      break;
    }
    case 'confirm-leave': {
      confirmLeave();
      break;
    }
    case 'cast': {
      handleCast(Number(el.dataset.slot));
      break;
    }
    case 'use-potion': {
      handleUsePotion((el.dataset.id ?? '') as PotionId);
      break;
    }
    case 'retry-night': {
      retryNight(Number(el.dataset.night));
      break;
    }
    case 'next-night': {
      nextNight(Number(el.dataset.night));
      break;
    }
    case 'back-to-trials': {
      closeOverlay();
      exitBattleToTrials();
      break;
    }
    default:
      break;
  }
}

app.addEventListener('click', (ev) => {
  const target = ev.target as Element | null;
  if (!target) return;
  if (target === overlayRoot) {
    if (overlayKind === 'brew') closeOverlay();
    return;
  }
  const el = target.closest<HTMLElement>('[data-action], [data-tab]');
  if (!el) return;
  if ((el as HTMLButtonElement).disabled) return;
  if (el.dataset.tab) {
    switchTab(el.dataset.tab as TabId);
    return;
  }
  const action = el.dataset.action;
  if (action) handleAction(action, el);
});

document.addEventListener('keydown', (ev) => {
  if (ev.key !== 'Escape') return;
  if (overlayKind === 'brew') closeOverlay();
  else if (overlayKind === 'leave') cancelLeave();
});

function onResize(): void {
  window.clearTimeout(resizeTimer);
  resizeTimer = window.setTimeout(() => {
    if (screen === 'spellbook') {
      paintRuneCanvases();
      paintPad();
    } else if (screen === 'trials') {
      paintRuneCanvases();
    }
  }, 120);
}
window.addEventListener('resize', onResize);

/* -------------------------------------- boot -------------------------------------- */

function boot(): void {
  selectedSlot = 0;
  loadEditorFromSlot(0);
  selectedNight = 1;
  render();
  screenEl.scrollTop = 0;
}

boot();
