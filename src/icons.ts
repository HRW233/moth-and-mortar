import type { InkId, TrickId } from './types';
import { POTIONS, type Potion } from './recipes';

const INK = '#1A1233';
const CREAM = '#F6ECD8';

export const mothMark = (): string => `
<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
  <circle cx="24" cy="24" r="23" fill="#FFC857"/>
  <g fill="${INK}">
    <path d="M23 22.5C19.5 16 12 12.5 8 16c-2.5 4.5 3.5 10 15 8.2z"/>
    <path d="M25 22.5C28.5 16 36 12.5 40 16c2.5 4.5-3.5 10-15 8.2z"/>
    <path d="M23 25.5c-2.7 4.4-7.5 6.4-9.7 4-1.2-2.9 3-5.8 9.7-5.4z"/>
    <path d="M25 25.5c2.7 4.4 7.5 6.4 9.7 4 1.2-2.9-3-5.8-9.7-5.4z"/>
    <ellipse cx="24" cy="24.7" rx="1.7" ry="5.6"/>
    <path d="M23.4 19.6c-.8-2-2.2-3-3.6-3.2M24.6 19.6c.8-2 2.2-3 3.6-3.2" fill="none" stroke="${INK}" stroke-width="1.2" stroke-linecap="round"/>
  </g>
  <circle cx="18.4" cy="20.2" r="1.4" fill="#FFC857"/>
  <circle cx="29.6" cy="20.2" r="1.4" fill="#FFC857"/>
</svg>`;

const strokeSvg = (body: string, extra = ''): string =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" ${extra}>${body}</svg>`;

export const tabSpellbook = (): string =>
  strokeSvg(
    `<path d="M3 6.2c3-1.1 6-.9 9 .8 3-1.7 6-1.9 9-.8v12c-3-1.1-6-.9-9 .8-3-1.7-6-1.9-9-.8z"/><path d="M12 7v12"/><path d="M12 1.6l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z" fill="currentColor" stroke="none"/>`,
  );

export const tabCauldron = (): string =>
  strokeSvg(
    `<path d="M4 10.2h16"/><path d="M5.8 10.2v2.6a6.2 6.2 0 0 0 12.4 0v-2.6"/><path d="M5.2 15.4l-1.6 2.3M18.8 15.4l1.6 2.3"/><path d="M8.6 7c-.9-1.1.9-1.9 0-3.3M12.8 7c-.9-1.1.9-1.9 0-3.3"/>`,
  );

export const tabTrials = (): string =>
  strokeSvg(
    `<path d="M19.8 14.6A8.4 8.4 0 1 1 9.4 4.2a6.7 6.7 0 0 0 10.4 10.4z"/><path d="M17 3.2l.6 1.5 1.5.6-1.5.6-.6 1.5-.6-1.5-1.5-.6 1.5-.6z" fill="currentColor" stroke="none"/>`,
  );

export const iconUndo = (): string =>
  strokeSvg(`<path d="M8.8 5.2L4 10l4.8 4.8"/><path d="M4.5 10H14a5.5 5.5 0 0 1 5.5 5.5v2.8"/>`);

export const iconClear = (): string =>
  strokeSvg(`<path d="M4.5 7h15M9.5 7V4.4h5V7M6.8 7l.9 12.6h8.6L17.2 7"/><path d="M10.2 10.6v5.8M13.8 10.6v5.8"/>`);

export const iconLock = (): string =>
  strokeSvg(`<rect x="5.2" y="10.5" width="13.6" height="9.5" rx="2.6"/><path d="M8.2 10.5V8a3.8 3.8 0 0 1 7.6 0v2.5"/><circle cx="12" cy="15.2" r="1.2" fill="currentColor" stroke="none"/>`);

export const iconCheck = (): string => strokeSvg(`<path d="M5 12.6l4.4 4.4L19 6.8"/>`);

export const iconBack = (): string => strokeSvg(`<path d="M14.5 5.5L8 12l6.5 6.5"/>`);

export const iconFlame = (): string =>
  `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M12.4 2.2c.7 3.8 5.8 5.6 5.8 10.9a6.2 6.2 0 0 1-12.4 0c0-2.3 1-4 2.4-5.5.3 1.6 1 2.6 2.1 3.2-.2-3.2.5-6.1 2.1-8.6zm-.4 10.2c-1.7 1.5-2.6 2.8-2.6 4.3a2.7 2.7 0 0 0 5.4 0c0-1.6-1.3-2.9-2.8-4.3z"/></svg>`;

export const iconSpark = (): string =>
  `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M12 2.5c.8 5.8 3.7 8.7 9.5 9.5-5.8.8-8.7 3.7-9.5 9.5-.8-5.8-3.7-8.7-9.5-9.5 5.8-.8 8.7-3.7 9.5-9.5z"/></svg>`;

export const iconDrop = (): string =>
  `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M12 2.6c3.3 4.6 6.4 8.2 6.4 12a6.4 6.4 0 0 1-12.8 0c0-3.8 3.1-7.4 6.4-12z"/></svg>`;

export const iconCrown = (): string =>
  `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M3 8.2l4.4 3.6L12 4.4l4.6 7.4L21 8.2l-1.6 10.2H4.6L3 8.2zm3.2 12.2h11.6v1.8H6.2v-1.8z"/></svg>`;

/* --------------------------------- spell tricks --------------------------------- */

export const trickIcon = (trick: TrickId): string => {
  if (trick === 'fork') {
    return strokeSvg(
      `<path d="M12 21V12"/><path d="M12 12L5.2 5.2M12 12l6.8-6.8"/><path d="M5.2 8.6V5.2h3.4M18.8 8.6V5.2h-3.4"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/>`,
    );
  }
  if (trick === 'ward') {
    return strokeSvg(
      `<path d="M12 3.2l7 2.8v5.6c0 4.2-2.9 7.4-7 9.2-4.1-1.8-7-5-7-9.2V6z"/><path d="M8.8 12l2.3 2.3 4.2-4.5"/>`,
    );
  }
  if (trick === 'pierce') {
    return strokeSvg(
      `<path d="M3 12h17"/><path d="M16 8l4 4-4 4"/><path d="M6.5 7.4v9.2M11 8.6v6.8"/>`,
    );
  }
  return strokeSvg(
    `<circle cx="12" cy="12" r="6.6"/><circle cx="12" cy="12" r="2" fill="currentColor" stroke="none"/><path d="M12 2.6v2.6M12 18.8v2.6M2.6 12h2.6M18.8 12h2.6"/>`,
  );
};

/* ---------------------------------- ingredients --------------------------------- */

const ingStroke = `stroke="${INK}" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round"`;

const ingredientSvg: Record<string, string> = {
  emberroot: `
<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
  <path d="M23.5 10.5c1.6-4 6-5.6 9.2-3.6-.9 4.3-4.4 6.5-8.6 6.1" fill="#B6E36B" ${ingStroke}/>
  <path d="M24.4 10.4c7 2.8 11.2 9.4 10.2 17.2-1 7.8-8.6 13.6-14.8 11.8-5.3-1.6-9.2-7-8.3-12.9.8-4.8 4.7-7.2 7.7-10.6 1.8-2 2.8-4.1 5.2-5.5z" fill="#FF7A57" ${ingStroke}/>
  <path d="M24.4 17.2c3.1 3 4 7.3 1.2 11.8-1.4 2.3-4 3.6-6.2 2.8 2.7-2.2 3.8-5.1 2.4-8.4 1-2.2 1.4-4.3 2.6-6.2z" fill="#FFD166"/>
  <path d="M17.4 21.8c-3 1-5 3.2-6.1 6.2M30.9 25c2 2.2 2.8 4.8 2 7.8M21.4 35c-1.9 1.8-2.8 3.8-2.8 5.8" fill="none" ${ingStroke}/>
</svg>`,
  moonpetal: `
<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
  <path d="M22 31c-4 4-4 9-2 12" fill="none" stroke="#6FE7C8" stroke-width="3" stroke-linecap="round"/>
  <path d="M21 37c-5-1-8-4-9-8 5-.2 8 2 10 6" fill="#6FE7C8" ${ingStroke}/>
  <g fill="#D5C2FF" ${ingStroke}>
    <path d="M24 24C19 18 20 10 24 6.5 28 10 29 18 24 24z"/>
    <path d="M24 24C19 18 20 10 24 6.5 28 10 29 18 24 24z" transform="rotate(72 24 24)"/>
    <path d="M24 24C19 18 20 10 24 6.5 28 10 29 18 24 24z" transform="rotate(144 24 24)"/>
    <path d="M24 24C19 18 20 10 24 6.5 28 10 29 18 24 24z" transform="rotate(216 24 24)"/>
    <path d="M24 24C19 18 20 10 24 6.5 28 10 29 18 24 24z" transform="rotate(288 24 24)"/>
  </g>
  <circle cx="24" cy="24" r="5.6" fill="#FFD166" ${ingStroke}/>
  <circle cx="22.5" cy="22.5" r="1.5" fill="#FFF6DA"/>
</svg>`,
  dewdrop: `
<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
  <circle cx="37" cy="36" r="4.5" fill="#8FE9D8" ${ingStroke}/>
  <path d="M23 6.5c6.6 8.8 11.4 14.6 11.4 21.4a11.4 11.4 0 0 1-22.8 0C11.6 21.1 16.4 15.3 23 6.5z" fill="#6FE7C8" ${ingStroke}/>
  <path d="M16.2 28.8c.1 3.4 1.8 5.8 4.8 7" fill="none" stroke="#F6ECD8" stroke-width="2.6" stroke-linecap="round"/>
  <circle cx="26.5" cy="23.5" r="2" fill="#F6ECD8" opacity=".75"/>
</svg>`,
  zephyr: `
<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
  <path d="M10.5 37C8.5 22 20 9.5 38 9.8c1.5 17-9 28.5-26 26.5 4.2-5.4 9.6-9.5 16-12.3" fill="#FFD166" ${ingStroke}/>
  <path d="M15.6 31.8c4-3.6 8.3-6.3 13-8.4" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" opacity=".55"/>
  <path d="M7 15.5c2.2-1.2 4.4-1.2 6.5.2M5.6 22.5c2.2-1.2 4.2-1.2 6.1 0" fill="none" stroke="#F6ECD8" stroke-width="2" stroke-linecap="round" opacity=".65"/>
</svg>`,
  staranise: `
<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
  <g fill="#FF9A5A" ${ingStroke}>
    <path d="M24 24C20 18.5 20.6 10.6 24 5.5c3.4 5.1 4 13 0 18.5z"/>
    <path d="M24 24C20 18.5 20.6 10.6 24 5.5c3.4 5.1 4 13 0 18.5z" transform="rotate(45 24 24)"/>
    <path d="M24 24C20 18.5 20.6 10.6 24 5.5c3.4 5.1 4 13 0 18.5z" transform="rotate(90 24 24)"/>
    <path d="M24 24C20 18.5 20.6 10.6 24 5.5c3.4 5.1 4 13 0 18.5z" transform="rotate(135 24 24)"/>
    <path d="M24 24C20 18.5 20.6 10.6 24 5.5c3.4 5.1 4 13 0 18.5z" transform="rotate(180 24 24)"/>
    <path d="M24 24C20 18.5 20.6 10.6 24 5.5c3.4 5.1 4 13 0 18.5z" transform="rotate(225 24 24)"/>
    <path d="M24 24C20 18.5 20.6 10.6 24 5.5c3.4 5.1 4 13 0 18.5z" transform="rotate(270 24 24)"/>
    <path d="M24 24C20 18.5 20.6 10.6 24 5.5c3.4 5.1 4 13 0 18.5z" transform="rotate(315 24 24)"/>
  </g>
  <circle cx="24" cy="24" r="6.2" fill="#FFE1A8" ${ingStroke}/>
  <circle cx="24" cy="24" r="2" fill="#D96A38"/>
</svg>`,
  gloamcap: `
<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
  <path d="M19.5 25.5h9l1.8 11.2c.5 4.6-13.1 4.6-12.6 0z" fill="#F4E6CC" ${ingStroke}/>
  <path d="M6.8 25.4C8 15.3 15.4 8.2 24 8.2s16 7.1 17.2 17.2c-6.2 3.4-28.2 3.4-34.4 0z" fill="#A586FF" ${ingStroke}/>
  <circle cx="15.6" cy="18.8" r="2.8" fill="#F4E6CC"/>
  <circle cx="25.6" cy="14.2" r="2.2" fill="#F4E6CC"/>
  <circle cx="33.4" cy="20.2" r="2.5" fill="#F4E6CC"/>
  <circle cx="23.6" cy="22" r="1.5" fill="#F4E6CC" opacity=".8"/>
  <path d="M6.8 25.4c6.2 3.4 28.2 3.4 34.4 0" fill="none" ${ingStroke}/>
</svg>`,
};

export const ingredientIcon = (id: string): string => ingredientSvg[id] ?? '';

/* ------------------------------------ bottles ------------------------------------ */

let uid = 0;

export function bottleSvg(potion: Potion, cls = ''): string {
  const id = `bottle-clip-${++uid}`;
  const body =
    'M18 5.5h12v5.2c0 1.5.4 2.8 1.6 4l4.2 4.1C40.4 23.1 43 28 43 33.2 43 44.6 34.6 51.5 24 51.5S5 44.6 5 33.2c0-5.2 2.6-10.1 7.2-14.4l4.2-4.1c1.2-1.2 1.6-2.5 1.6-4V5.5z';
  let liquid = `
    <rect x="4" y="24" width="40" height="34" fill="${potion.color}"/>
    <path d="M4 24c8-3 13 2 20 0s12-3 20 0v5H4z" fill="${potion.color2}" opacity=".85"/>
    <path d="M4 31c7 3 12-2 19 0s13 3 21 0v7H4z" fill="${potion.color2}" opacity=".35"/>`;
  if (potion.rainbow) {
    liquid = `
      <rect x="4" y="21" width="40" height="8" fill="#FFD166"/>
      <rect x="4" y="29" width="40" height="8" fill="#FF7A57"/>
      <rect x="4" y="37" width="40" height="8" fill="#B79CFF"/>
      <rect x="4" y="45" width="40" height="9" fill="#6FE7C8"/>`;
  }
  return `
<svg class="${cls}" viewBox="0 0 48 56" aria-hidden="true" focusable="false">
  <defs><clipPath id="${id}"><path d="${body}"/></clipPath></defs>
  <path d="${body}" fill="#2B1E57"/>
  <g clip-path="url(#${id})">
    ${liquid}
    <circle cx="16" cy="36" r="2.4" fill="#fff" opacity=".32"/>
    <circle cx="28" cy="30" r="1.6" fill="#fff" opacity=".28"/>
    <circle cx="31" cy="42" r="2.8" fill="#fff" opacity=".2"/>
    <circle cx="20" cy="45" r="1.3" fill="#fff" opacity=".28"/>
    <path d="M11.5 30c-1.5 2.4-2.3 4.8-2.4 7.5" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2.4" stroke-linecap="round"/>
  </g>
  <path d="${body}" fill="none" stroke="${CREAM}" stroke-opacity=".6" stroke-width="2.2" stroke-linejoin="round"/>
  <rect x="17.4" y="1.4" width="13.2" height="6.6" rx="2.6" fill="#D9A45B" stroke="${INK}" stroke-width="1.8"/>
  <path d="M18 15.5c1.8-1.2 10.2-1.2 12 0" fill="none" stroke="#F6ECD8" stroke-opacity=".35" stroke-width="2" stroke-linecap="round"/>
</svg>`;
}

export function potionById(id: string): Potion {
  return POTIONS[id as keyof typeof POTIONS] ?? POTIONS.moonwater;
}

export function inkSwatch(ink: InkId): string {
  const colors: Record<InkId, [string, string]> = {
    ember: ['#FF8A5C', '#D94A32'],
    tide: ['#6FE7D0', '#0A8C86'],
    gale: ['#FFD166', '#A66A05'],
    hex: ['#C0A2FF', '#673DBE'],
  };
  const [a, b] = colors[ink];
  return `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.8c3.4 4.7 6.2 8.1 6.2 11.7a6.2 6.2 0 0 1-12.4 0C5.8 10.9 8.6 7.5 12 2.8z" fill="${a}" stroke="${INK}" stroke-width="1.5"/><ellipse cx="10" cy="11.5" rx="1.5" ry="2.4" fill="#fff" opacity=".5" transform="rotate(24 10 11.5)"/><path d="M8 16.5c.1 1.8 1 3 2.6 3.6" stroke="${b}" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>`;
}

/* --------------------------------- cauldron art --------------------------------- */

export function cauldronArt(): string {
  return `
<svg class="cauldron-svg" viewBox="0 0 320 264" aria-hidden="true" focusable="false">
  <defs>
    <radialGradient id="cauldronHalo" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="var(--brew, #FFC857)" stop-opacity=".34"/>
      <stop offset="100%" stop-color="var(--brew, #FFC857)" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="cauldronPot" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#473485"/>
      <stop offset="55%" stop-color="#2A1C59"/>
      <stop offset="100%" stop-color="#150E33"/>
    </linearGradient>
    <linearGradient id="cauldronRim" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#4D3992"/>
      <stop offset="50%" stop-color="#2D1F62"/>
      <stop offset="100%" stop-color="#1C1342"/>
    </linearGradient>
    <clipPath id="cauldronLiquidClip">
      <ellipse cx="160" cy="130" rx="92" ry="16.5"/>
    </clipPath>
  </defs>

  <circle cx="160" cy="132" r="122" fill="url(#cauldronHalo)"/>
  <circle cx="160" cy="132" r="106" fill="none" stroke="#F6ECD8" stroke-opacity=".13" stroke-width="1.5" stroke-dasharray="2 10" stroke-linecap="round"/>
  <g class="cauldron-twinkle" fill="#FFC857">
    <path d="M52 62l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" opacity=".85"/>
    <path d="M262 78l2.2 5.2 5.2 2.2-5.2 2.2-2.2 5.2-2.2-5.2-5.2-2.2 5.2-2.2z" opacity=".65"/>
    <circle cx="270" cy="152" r="2.6" opacity=".6"/>
    <circle cx="44" cy="160" r="2" opacity=".55"/>
  </g>

  <g class="steam" fill="none" stroke="#F6ECD8" stroke-width="6" stroke-linecap="round" opacity=".22">
    <path class="steam-a" d="M126 108c-12-14 10-20-2-36"/>
    <path class="steam-b" d="M160 100c-14-16 12-24-2-42"/>
    <path class="steam-c" d="M194 108c-12-14 10-20-2-36"/>
  </g>

  <ellipse cx="160" cy="228" rx="88" ry="12" fill="#090515" opacity=".55"/>

  <circle cx="54" cy="146" r="19" fill="none" stroke="#6B57B8" stroke-width="7"/>
  <circle cx="266" cy="146" r="19" fill="none" stroke="#6B57B8" stroke-width="7"/>

  <path d="M62 132c3 54 38 86 98 86s95-32 98-86z" fill="url(#cauldronPot)" stroke="#0E0922" stroke-width="4.5" stroke-linejoin="round"/>
  <path d="M92 168c8 24 26 36 52 40" fill="none" stroke="#F6ECD8" stroke-opacity=".16" stroke-width="8" stroke-linecap="round"/>
  <path d="M110 219l-8 14M210 219l8 14" stroke="#0E0922" stroke-width="10" stroke-linecap="round"/>
  <path d="M110 219l-8 14M210 219l8 14" stroke="#4D3992" stroke-width="5" stroke-linecap="round"/>

  <ellipse cx="160" cy="131" rx="110" ry="27" fill="url(#cauldronRim)" stroke="#0E0922" stroke-width="4.5"/>
  <ellipse cx="160" cy="130" rx="92" ry="16.5" class="brew-surface" fill="var(--brew, #3D2C78)"/>
  <g clip-path="url(#cauldronLiquidClip)">
    <ellipse cx="160" cy="130" rx="92" ry="16.5" fill="var(--brew, #3D2C78)"/>
    <path class="brew-wave" d="M60 132c24-12 42 10 68 0s46 10 72 0 42 10 64-2v18H60z" fill="var(--brew2, #2A1C5B)" opacity=".72"/>
    <ellipse cx="136" cy="124" rx="40" ry="4" fill="#fff" opacity=".18"/>
  </g>
  <ellipse cx="160" cy="130" rx="92" ry="16.5" fill="none" stroke="#F6ECD8" stroke-opacity=".2" stroke-width="2"/>

  <g class="bubbles" clip-path="url(#cauldronLiquidClip)">
    <circle class="bubble b1" cx="130" cy="134" r="5.5" fill="#fff" fill-opacity=".38"/>
    <circle class="bubble b2" cx="168" cy="136" r="3.6" fill="#fff" fill-opacity=".45"/>
    <circle class="bubble b3" cx="196" cy="132" r="4.6" fill="#fff" fill-opacity=".34"/>
    <circle class="bubble b4" cx="148" cy="138" r="2.4" fill="#fff" fill-opacity=".5"/>
    <circle class="bubble b5" cx="212" cy="135" r="2.6" fill="#fff" fill-opacity=".4"/>
  </g>
</svg>`;
}
