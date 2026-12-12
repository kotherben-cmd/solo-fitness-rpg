// Original vector illustrations for every item (no assets from existing franchises).
// One SVG string per item; the rarity colour drives glow, edges and runes.
// The same function is mirrored 1:1 in the web preview.
import type { Rarity, Slot } from './loot';
import { RARITY_COLOR } from './loot';
import { normKey } from './itemCatalog';


type Shape = (c: string) => string;
const S = 'stroke-linejoin="round" stroke-linecap="round"';
const M = 'fill="url(#mt)" stroke="CC" stroke-width="1.6" ' + S; // metal body
const D = 'fill="#0B1030" stroke="CC" stroke-width="1.4" ' + S; // dark part
const G = 'fill="CC" opacity="0.95"'; // glowing part
const k = (s: string, c: string) => s.replace(/CC/g, c);

const SHAPES: Record<string, Shape> = {
  // ---- Waffen ----
  Schattenklinge: (c) => k(`<path d="M50 6 L58 20 L56 66 L50 74 L44 66 L42 20 Z" ${M}/><path d="M50 10 L50 68" stroke="CC" stroke-width="1.2" opacity=".7"/><path d="M30 70 L70 70 L66 77 L34 77 Z" ${D}/><rect x="46" y="77" width="8" height="14" rx="2" ${D}/><circle cx="50" cy="94" r="4" ${G}/>`, c),
  Frostzahn: (c) => k(`<path d="M62 8 C40 14 30 40 38 68 C40 52 48 32 66 20 Z" ${M}/><path d="M38 68 L30 78 L40 84 L44 74 Z" ${D}/><path d="M42 80 L30 96" stroke="CC" stroke-width="5" ${S}/><path d="M56 22 L50 30 M52 34 L46 42" stroke="CC" stroke-width="1.4"/><circle cx="64" cy="14" r="3" ${G}/>`, c),
  Donnerfaust: (c) => k(`<rect x="46" y="38" width="8" height="54" rx="3" ${D}/><path d="M24 12 L76 12 L80 36 L20 36 Z" ${M}/><path d="M24 12 L16 22 L20 36 M76 12 L84 22 L80 36" ${D}/><path d="M54 14 L44 26 L52 26 L46 36 L60 22 L52 22 Z" ${G}/><circle cx="50" cy="94" r="4" ${G}/>`, c),
  Glutspeer: (c) => k(`<rect x="48" y="30" width="4" height="66" rx="2" ${D}/><path d="M50 2 C60 14 62 22 56 32 L44 32 C38 22 40 14 50 2 Z" ${G}/><path d="M50 10 C55 17 55 23 50 30 C45 23 45 17 50 10 Z" fill="#fff" opacity=".7"/><path d="M40 32 L60 32 L56 40 L44 40 Z" ${M}/><path d="M42 58 L58 58 M42 72 L58 72" stroke="CC" stroke-width="1.6"/>`, c),
  Nachtsichel: (c) => k(`<path d="M72 10 C28 8 14 50 34 74 C30 52 44 28 72 24 Z" ${M}/><path d="M66 14 C40 16 28 38 32 58" fill="none" stroke="CC" stroke-width="1.2" opacity=".8"/><path d="M34 74 L46 94" stroke="CC" stroke-width="6" ${S}/><path d="M34 74 L46 94" stroke="#0B1030" stroke-width="3" ${S}/><circle cx="72" cy="17" r="3" ${G}/>`, c),
  // ---- Rüstungen ----
  Aschenpanzer: (c) => k(`<path d="M26 14 L40 8 L60 8 L74 14 L84 34 L74 40 L72 90 L28 90 L26 40 L16 34 Z" ${M}/><path d="M36 22 L50 30 L64 22 M50 30 L50 88" fill="none" stroke="CC" stroke-width="1.4"/><path d="M38 52 L62 52 M38 66 L62 66" stroke="CC" stroke-width="1.2" opacity=".7"/><circle cx="50" cy="42" r="5" ${G}/>`, c),
  'Wolfsfell-Harnisch': (c) => k(`<path d="M24 20 L36 8 L44 18 L50 8 L56 18 L64 8 L76 20 L82 40 L74 44 L72 90 L28 90 L26 44 L18 40 Z" fill="#4A4F66" stroke="CC" stroke-width="1.6" ${S}/><path d="M32 40 L68 40 L66 86 L34 86 Z" ${M}/><path d="M50 40 L50 86 M40 52 L60 52 M40 66 L60 66" stroke="CC" stroke-width="1.2" opacity=".8"/><path d="M22 24 L28 34 M78 24 L72 34" stroke="#C6CCDA" stroke-width="2"/>`, c),
  Runenwams: (c) => k(`<path d="M30 10 L42 16 L58 16 L70 10 L84 30 L72 38 L70 90 L30 90 L28 38 L16 30 Z" fill="#101640" stroke="CC" stroke-width="1.6" ${S}/><path d="M50 28 L58 40 L50 52 L42 40 Z M50 52 L50 74 M42 62 L58 62" fill="none" stroke="CC" stroke-width="2.2" ${S}/><path d="M28 80 L72 80" stroke="CC" stroke-width="1.4" opacity=".6"/>`, c),
  Eisenhaut: (c) => k(`<path d="M22 10 L78 10 L86 30 L74 36 L74 90 L26 90 L26 36 L14 30 Z" ${M}/><path d="M26 36 L74 36 M26 56 L74 56 M26 74 L74 74" stroke="CC" stroke-width="1.4" opacity=".8"/><circle cx="34" cy="46" r="2.4" ${G}/><circle cx="66" cy="46" r="2.4" ${G}/><circle cx="34" cy="66" r="2.4" ${G}/><circle cx="66" cy="66" r="2.4" ${G}/><circle cx="50" cy="22" r="5" ${G}/>`, c),
  Mondgewand: (c) => k(`<path d="M34 8 L66 8 L72 20 L88 44 L74 48 L80 94 L20 94 L26 48 L12 44 L28 20 Z" fill="#161A52" stroke="CC" stroke-width="1.6" ${S}/><path d="M56 30 C42 30 38 46 48 54 C42 44 48 36 56 34 C54 32 56 30 56 30 Z" ${G}/><path d="M50 56 L50 92" stroke="CC" stroke-width="1.2" opacity=".6"/><path d="M30 86 L70 86" stroke="CC" stroke-width="1.4" opacity=".7"/>`, c),
  // ---- Helme ----
  Falkenhelm: (c) => k(`<path d="M28 80 L28 46 C28 26 38 16 50 16 C62 16 72 26 72 46 L72 80 L60 80 L60 62 L40 62 L40 80 Z" ${M}/><path d="M28 38 L6 26 L12 44 L4 46 L26 56 Z M72 38 L94 26 L88 44 L96 46 L74 56 Z" ${D}/><path d="M40 46 L60 46 L58 54 L42 54 Z" ${G}/><path d="M50 10 L50 30" stroke="CC" stroke-width="2"/>`, c),
  Schädelreif: (c) => k(`<path d="M26 56 C22 28 36 14 50 14 C64 14 78 28 74 56 C74 66 68 70 64 70 L64 82 L36 82 L36 70 C32 70 26 66 26 56 Z" fill="#DCE2F2" stroke="CC" stroke-width="1.6" ${S}/><ellipse cx="39" cy="50" rx="7" ry="9" fill="#0B1030"/><ellipse cx="61" cy="50" rx="7" ry="9" fill="#0B1030"/><circle cx="39" cy="50" r="2.5" ${G}/><circle cx="61" cy="50" r="2.5" ${G}/><path d="M50 60 L46 68 L54 68 Z M42 74 L42 82 M50 74 L50 82 M58 74 L58 82" fill="#0B1030" stroke="#0B1030" stroke-width="1.6"/>`, c),
  Dunkelkrone: (c) => k(`<path d="M12 74 L12 30 L30 50 L50 18 L70 50 L88 30 L88 74 Z" ${M}/><path d="M12 74 L88 74 L88 84 L12 84 Z" ${D}/><circle cx="50" cy="60" r="6" ${G}/><circle cx="12" cy="28" r="3.5" ${G}/><circle cx="50" cy="15" r="3.5" ${G}/><circle cx="88" cy="28" r="3.5" ${G}/><circle cx="28" cy="62" r="2.4" ${G}/><circle cx="72" cy="62" r="2.4" ${G}/>`, c),
  Sturmhaube: (c) => k(`<path d="M50 6 C74 14 84 40 80 90 L64 90 L64 62 L36 62 L36 90 L20 90 C16 40 26 14 50 6 Z" fill="#141A4A" stroke="CC" stroke-width="1.6" ${S}/><path d="M36 62 C36 40 64 40 64 62 Z" fill="#05071A" stroke="CC" stroke-width="1.2"/><path d="M42 54 L48 54 M52 54 L58 54" stroke="CC" stroke-width="3"/><path d="M50 8 L50 36" stroke="CC" stroke-width="1.4" opacity=".7"/>`, c),
  Wächtermaske: (c) => k(`<path d="M18 30 L50 18 L82 30 L78 66 L62 86 L38 86 L22 66 Z" ${M}/><path d="M28 44 L44 50 L40 58 L28 54 Z M72 44 L56 50 L60 58 L72 54 Z" fill="#05071A"/><path d="M30 48 L40 51 M70 48 L60 51" stroke="CC" stroke-width="2.4"/><path d="M50 30 L50 76 M42 72 L58 72" stroke="CC" stroke-width="1.4" opacity=".8"/>`, c),
  // ---- Stiefel ----
  Windläufer: (c) => k(`<path d="M34 12 L60 12 L62 52 L84 66 L88 84 L22 84 L24 60 L34 52 Z" ${M}/><path d="M22 84 L88 84 L88 92 L20 92 Z" ${D}/><path d="M60 24 L88 8 L80 28 L92 26 L62 46 Z" ${G} opacity=".9"/><path d="M34 30 L60 30" stroke="CC" stroke-width="1.4"/>`, c),
  Staubtreter: (c) => k(`<path d="M32 10 L62 10 L62 50 L82 64 L84 84 L22 84 L24 56 L32 50 Z" fill="#6B5B45" stroke="CC" stroke-width="1.6" ${S}/><path d="M22 84 L84 84 L84 92 L20 92 Z" ${D}/><path d="M32 24 L62 24 M32 36 L62 36" stroke="#C9B08A" stroke-width="2.2"/><circle cx="92" cy="90" r="2" ${G}/><circle cx="12" cy="88" r="2.6" ${G}/>`, c),
  Schattenschritt: (c) => k(`<path d="M34 8 L60 8 L62 48 L86 70 L82 86 L22 86 L26 58 L34 48 Z" fill="#12163F" stroke="CC" stroke-width="1.6" ${S}/><path d="M22 86 L82 86 L82 92 L22 92 Z" ${D}/><path d="M36 24 C48 18 56 28 52 40" fill="none" stroke="CC" stroke-width="2.4"/><path d="M6 62 L24 62 M2 72 L22 72 M8 82 L22 82" stroke="CC" stroke-width="2.2" opacity=".6"/>`, c),
  Felsstampfer: (c) => k(`<path d="M30 8 L66 8 L68 48 L88 60 L90 86 L18 86 L22 56 L30 48 Z" ${M}/><path d="M18 86 L90 86 L92 94 L16 94 Z" ${D}/><path d="M34 22 L62 22 M34 34 L62 34" stroke="CC" stroke-width="1.4" opacity=".8"/><path d="M72 60 L86 56 L84 70 Z M22 66 L10 62 L14 76 Z" ${D}/><circle cx="48" cy="60" r="4" ${G}/>`, c),
  Nebelsohlen: (c) => k(`<path d="M34 10 L60 10 L60 50 L80 62 L82 76 L24 76 L26 56 L34 48 Z" fill="#CBD3E8" stroke="CC" stroke-width="1.6" ${S}/><path d="M22 78 L84 78" stroke="CC" stroke-width="2"/><path d="M14 86 C28 80 36 92 50 86 C62 80 72 92 90 86 M20 94 C34 88 44 98 58 92 C70 88 78 96 88 94" fill="none" stroke="CC" stroke-width="2.6" ${S} opacity=".75"/>`, c),
  // ---- Ringe ----
  'Siegel der Glut': (c) => k(`<ellipse cx="50" cy="62" rx="26" ry="28" fill="none" stroke="url(#mt)" stroke-width="10"/><ellipse cx="50" cy="62" rx="26" ry="28" fill="none" stroke="CC" stroke-width="1.4"/><path d="M50 8 L64 26 L50 44 L36 26 Z" ${G}/><path d="M50 14 L58 26 L50 38 L42 26 Z" fill="#fff" opacity=".55"/>`, c),
  'Band der Ausdauer': (c) => k(`<ellipse cx="50" cy="56" rx="30" ry="32" fill="none" stroke="url(#mt)" stroke-width="12"/><ellipse cx="50" cy="56" rx="30" ry="32" fill="none" stroke="CC" stroke-width="1.4"/><path d="M26 50 L36 46 M26 62 L36 58 M64 46 L74 50 M64 58 L74 62" stroke="CC" stroke-width="2.4"/><circle cx="50" cy="22" r="6" ${G}/>`, c),
  'Ring des Wächters': (c) => k(`<ellipse cx="50" cy="64" rx="26" ry="26" fill="none" stroke="url(#mt)" stroke-width="10"/><ellipse cx="50" cy="64" rx="26" ry="26" fill="none" stroke="CC" stroke-width="1.4"/><path d="M26 22 L50 8 L74 22 L74 40 L50 52 L26 40 Z" ${D}/><circle cx="50" cy="30" r="9" fill="#05071A" stroke="CC" stroke-width="1.4"/><circle cx="50" cy="30" r="4" ${G}/>`, c),
  'Mondstein-Reif': (c) => k(`<ellipse cx="50" cy="64" rx="28" ry="26" fill="none" stroke="url(#mt)" stroke-width="8"/><ellipse cx="50" cy="64" rx="28" ry="26" fill="none" stroke="CC" stroke-width="1.2"/><circle cx="50" cy="26" r="15" fill="#E9EEFF" stroke="CC" stroke-width="1.6"/><path d="M54 14 C42 16 40 34 52 38 C46 30 48 20 54 14 Z" ${G}/>`, c),
  Runenband: (c) => k(`<ellipse cx="50" cy="52" rx="32" ry="34" fill="none" stroke="#10163F" stroke-width="16"/><ellipse cx="50" cy="52" rx="32" ry="34" fill="none" stroke="CC" stroke-width="1.4"/><ellipse cx="50" cy="52" rx="24" ry="26" fill="none" stroke="CC" stroke-width="1.2" opacity=".6"/><path d="M46 16 L50 24 L54 16 M44 88 L50 80 L56 88 M16 46 L24 52 L16 58 M84 46 L76 52 L84 58" stroke="CC" stroke-width="2.4" fill="none" ${S}/>`, c),
  // ---- Markt ----
  crate_e: (c) => k(`<path d="M12 34 L50 18 L88 34 L88 78 L50 94 L12 78 Z" ${M}/><path d="M12 34 L50 50 L88 34 M50 50 L50 94" fill="none" stroke="CC" stroke-width="1.4"/><rect x="42" y="56" width="16" height="12" rx="2" ${G}/>`, c),
  crate_d: (c) => k(`<path d="M12 34 L50 18 L88 34 L88 78 L50 94 L12 78 Z" ${M}/><path d="M12 34 L50 50 L88 34 M50 50 L50 94" fill="none" stroke="CC" stroke-width="1.4"/><rect x="42" y="56" width="16" height="12" rx="2" ${G}/><path d="M50 4 L54 12 L46 12 Z" ${G}/>`, c),
  crate_c: (c) => k(`<path d="M12 34 L50 18 L88 34 L88 78 L50 94 L12 78 Z" ${M}/><path d="M12 34 L50 50 L88 34 M50 50 L50 94 M12 56 L50 72 L88 56" fill="none" stroke="CC" stroke-width="1.6"/><rect x="42" y="56" width="16" height="12" rx="2" ${G}/><path d="M30 8 L34 16 L26 16 Z M70 8 L74 16 L66 16 Z M50 2 L55 12 L45 12 Z" ${G}/>`, c),
  point: (c) => k(`<circle cx="50" cy="52" r="32" fill="#0B1030" stroke="CC" stroke-width="2"/><path d="M50 26 L50 78 M24 52 L76 52" stroke="CC" stroke-width="9" ${S}/><circle cx="50" cy="52" r="40" fill="none" stroke="CC" stroke-width="1" opacity=".5"/>`, c),
};

const SHAPES_N: Record<string, Shape> = {};
for (const key of Object.keys(SHAPES)) SHAPES_N[normKey(key)] = SHAPES[key];

const TIER: Record<Rarity, number> = { common: 0, uncommon: 1, rare: 2, epic: 3, legendary: 4, mythic: 5 };

/** Extra decoration: the higher the tier the richer the frame (rings, sparkles, rays, prism rim). */
function aura(c: string, tier: number): string {
  let o = '';
  if (tier >= 2) o += `<circle cx="50" cy="50" r="44" fill="none" stroke="${c}" stroke-opacity=".35" stroke-width="1"/>`;
  if (tier >= 3) for (const [x, y] of [[14, 14], [86, 14], [14, 86], [86, 86]]) o += `<path d="M${x} ${y - 5} L${x + 1.6} ${y - 1.6} L${x + 5} ${y} L${x + 1.6} ${y + 1.6} L${x} ${y + 5} L${x - 1.6} ${y + 1.6} L${x - 5} ${y} L${x - 1.6} ${y - 1.6} Z" fill="${c}"/>`;
  if (tier >= 4) { for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; o += `<line x1="${50 + Math.cos(a) * 30}" y1="${50 + Math.sin(a) * 30}" x2="${50 + Math.cos(a) * 47}" y2="${50 + Math.sin(a) * 47}" stroke="${c}" stroke-opacity=".28" stroke-width="1.4"/>`; } o += `<circle cx="50" cy="50" r="40" fill="none" stroke="${c}" stroke-opacity=".5" stroke-width="1" stroke-dasharray="3 3"/>`; }
  if (tier >= 5) o += `<rect x="2.5" y="2.5" width="95" height="95" rx="9" fill="none" stroke="url(#pr)" stroke-width="2.4"/><circle cx="50" cy="6" r="2.2" fill="#fff"/><circle cx="94" cy="50" r="1.8" fill="#fff"/><circle cx="6" cy="50" r="1.8" fill="#fff"/>`;
  return o;
}

const FALLBACK: Record<Slot, string> = { weapon: 'Schattenklinge', armor: 'Eisenhaut', helmet: 'Dunkelkrone', boots: 'Staubtreter', ring: 'Mondstein-Reif' };

/** Complete SVG document for an item or market offer. */
export function itemSvg(name: string, slot: Slot | null, rarity: Rarity, withBg = true, withBody = true): string {
  const c = RARITY_COLOR[rarity];
  const nk = normKey(name);
  const key = SHAPES_N[nk] ? nk : slot ? normKey(FALLBACK[slot]) : 'crate_e';
  const tier = TIER[rarity];
  const id = c.replace('#', '');
  const bg = withBg
    ? `<rect x="1" y="1" width="98" height="98" rx="10" fill="#070A24" stroke="${c}" stroke-opacity=".55" stroke-width="1.5"/><circle cx="50" cy="50" r="46" fill="url(#bg${id})"/>${aura(c, tier)}`
    : '';
  const body = SHAPES_N[key](c).replace(/url\(#mt\)/g, `url(#mt${id})`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="pr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF4FD8"/><stop offset=".5" stop-color="#5CE1FF"/><stop offset="1" stop-color="#FFC857"/></linearGradient><radialGradient id="bg${id}" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${c}" stop-opacity=".42"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient><linearGradient id="mt${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#EAF2FF"/><stop offset=".45" stop-color="#7C8AAE"/><stop offset="1" stop-color="#2A3158"/></linearGradient></defs>${bg}${withBody ? `<g transform="translate(10 10) scale(.8)">${body}</g>` : ''}</svg>`;
}
