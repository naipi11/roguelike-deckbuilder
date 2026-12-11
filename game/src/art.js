// All artwork is inline SVG drawn in code — no image files, no network.
const P = {
  sword: '<path d="M14 3 L38 27 L33 32 L9 8 Z"/><path d="M8 30 L14 36 L11 39 L5 33 Z"/><rect x="3" y="36" width="7" height="4" rx="2" transform="rotate(45 6 38)"/>',
  shield: '<path d="M24 4 L40 9 V22 C40 33 33 40 24 44 C15 40 8 33 8 22 V9 Z"/><path d="M24 10 L34 13 V22 C34 29 30 34 24 37 C18 34 14 29 14 22 V13 Z" fill="rgba(255,255,255,.35)"/>',
  flame: '<path d="M24 3 C28 12 38 16 38 28 a14 14 0 1 1 -28 0 C10 18 18 14 19 7 C22 11 24 12 24 15 C26 11 24 7 24 3 Z"/><path d="M24 22 c3 4 7 6 7 11 a7 7 0 1 1 -14 0 c0-5 4-7 7-11z" fill="rgba(255,255,255,.45)"/>',
  spark: '<path d="M26 2 L12 28 H22 L18 46 L38 18 H27 Z"/>',
  beam: '<circle cx="24" cy="24" r="8"/><path d="M24 2 v10 M24 36 v10 M2 24 h10 M36 24 h10 M8 8 l7 7 M33 33 l7 7 M40 8 l-7 7 M15 33 l-7 7" stroke-width="5" stroke-linecap="round" fill="none" stroke="currentColor"/>',
  flask: '<path d="M19 4 h10 v6 l7 12 a10 10 0 0 1 -9 15 h-6 a10 10 0 0 1 -9 -15 l7 -12 Z"/><path d="M14 27 h20 l3 5 a8 8 0 0 1 -7 11 h-12 a8 8 0 0 1 -7 -11 Z" fill="rgba(255,255,255,.4)"/>',
  drop: '<path d="M24 3 C24 3 9 22 9 31 a15 15 0 0 0 30 0 C39 22 24 3 24 3 Z"/><ellipse cx="18" cy="31" rx="4" ry="6" fill="rgba(255,255,255,.45)"/>',
  wave: '<path d="M3 32 C10 14 18 10 24 22 C28 12 36 8 45 14 C38 18 36 24 38 30 C30 24 22 26 16 36 C12 30 7 30 3 32 Z"/><path d="M3 42 q7 -6 14 0 t14 0 t14 0 v4 H3 Z" fill="rgba(255,255,255,.35)"/>',
  swordShield: '<path d="M30 3 L44 17 L40 21 L26 7 Z"/><path d="M16 8 L28 12 V24 C28 34 22 40 16 43 C10 40 4 34 4 24 V12 Z"/>',
  wind: '<path d="M4 16 h26 a7 7 0 1 0 -7 -7 M2 26 h34 a7 7 0 1 1 -7 7 M6 36 h18" stroke-width="5" stroke-linecap="round" fill="none" stroke="currentColor"/>',
  cards: '<rect x="8" y="12" width="24" height="32" rx="3" transform="rotate(-10 20 28)"/><rect x="18" y="6" width="24" height="32" rx="3" transform="rotate(8 30 22)" fill="rgba(255,255,255,.45)"/>',
  eye: '<path d="M2 24 C10 10 18 6 24 6 C30 6 38 10 46 24 C38 38 30 42 24 42 C18 42 10 38 2 24 Z"/><circle cx="24" cy="24" r="8" fill="rgba(0,0,0,.45)"/><circle cx="24" cy="24" r="3.5" fill="#fff"/>',
  bell: '<path d="M24 5 a4 4 0 0 1 4 4 c7 3 10 9 10 18 l3 9 H7 l3 -9 c0 -9 3 -15 10 -18 a4 4 0 0 1 4 -4 Z"/><circle cx="24" cy="42" r="4"/>',
  aegis: '<path d="M24 2 L42 8 V23 C42 35 34 42 24 46 C14 42 6 35 6 23 V8 Z"/><path d="M24 9 l4 9 10 1 -7 7 2 10 -9 -5 -9 5 2 -10 -7 -7 10 -1 Z" fill="rgba(255,255,255,.5)"/>',
  shatter: '<path d="M24 2 L30 16 L45 12 L34 23 L44 34 L29 31 L24 46 L19 31 L4 34 L14 23 L3 12 L18 16 Z"/>',
  fang: '<path d="M12 4 C14 20 18 34 24 44 C30 34 34 20 36 4 C30 8 18 8 12 4 Z"/><path d="M18 10 C19 20 21 28 24 34" stroke="rgba(255,255,255,.5)" stroke-width="3" fill="none"/>',
  ricochet: '<circle cx="10" cy="38" r="6"/><circle cx="24" cy="12" r="6" fill="rgba(255,255,255,.5)"/><circle cx="40" cy="34" r="6"/><path d="M14 33 L20 17 M29 16 L36 29" stroke-width="4" stroke="currentColor" stroke-dasharray="3 4"/>',
  heart: '<path d="M24 43 C8 31 4 22 4 15 a10 10 0 0 1 20 -3 a10 10 0 0 1 20 3 c0 7 -4 16 -20 28 Z"/>',
  spikes: '<path d="M6 44 L14 16 L20 36 L26 8 L32 36 L38 16 L44 44 Z"/>',
  tower: '<path d="M12 46 V14 h5 V7 h6 v7 h2 V7 h6 v7 h5 v32 Z"/><rect x="21" y="30" width="7" height="11" rx="3" fill="rgba(0,0,0,.4)"/>',
  note: '<path d="M18 36 V8 l20 -4 v26" stroke-width="5" fill="none" stroke="currentColor"/><ellipse cx="13" cy="37" rx="7" ry="5"/><ellipse cx="33" cy="31" rx="7" ry="5"/>',
  stone: '<path d="M8 38 L12 16 L26 7 L40 15 L42 36 L30 44 L15 43 Z"/><path d="M14 22 L26 27 L34 18 M26 27 L28 40" stroke="rgba(0,0,0,.35)" stroke-width="3" fill="none"/>',
  inferno: '<path d="M24 2 C27 11 40 15 40 29 a16 16 0 1 1 -32 0 C8 17 17 13 18 6 c3 4 5 5 5 8 c3-4 1-8 1-12z"/><circle cx="24" cy="32" r="7" fill="rgba(255,255,255,.5)"/>',
  axe: '<path d="M28 4 C38 8 43 16 42 26 C36 22 30 21 25 23 L25 8 Z"/><rect x="21" y="12" width="6" height="34" rx="3" transform="rotate(12 24 29)"/>',
  slam: '<rect x="8" y="8" width="32" height="18" rx="4"/><rect x="20" y="26" width="8" height="12"/><path d="M6 44 l8 -5 6 5 6 -6 6 6 6 -5 6 5 v3 H6 Z" fill="rgba(255,255,255,.4)"/>',
  heartFlame: '<path d="M24 44 C9 33 5 24 5 17 a9.5 9.5 0 0 1 19 -3 a9.5 9.5 0 0 1 19 3 c0 7 -4 16 -19 27 Z"/><path d="M24 14 c2 5 7 7 7 13 a7 7 0 1 1 -14 0 c0-6 5-8 7-13z" fill="rgba(255,240,200,.85)"/>',
  phoenix: '<path d="M24 46 C20 36 6 34 3 20 C11 24 15 24 18 20 C15 12 18 5 24 2 C30 5 33 12 30 20 C33 24 37 24 45 20 C42 34 28 36 24 46 Z"/><circle cx="24" cy="16" r="4" fill="rgba(255,255,255,.55)"/>',
  bolt: '<path d="M27 2 L9 29 H21 L16 46 L39 17 H26 Z"/>',
  coinSword: '<circle cx="17" cy="31" r="13"/><path d="M28 20 L43 5 L46 8 L32 24 Z"/><text x="17" y="37" font-size="16" font-weight="bold" text-anchor="middle" fill="rgba(0,0,0,.5)">G</text>',
  coin: '<circle cx="24" cy="24" r="19"/><circle cx="24" cy="24" r="14" fill="rgba(255,255,255,.3)"/><text x="24" y="32" font-size="20" font-weight="bold" text-anchor="middle" fill="rgba(0,0,0,.55)">G</text>',
  crown: '<path d="M5 38 L8 15 L18 26 L24 9 L30 26 L40 15 L43 38 Z"/><rect x="5" y="39" width="38" height="5" rx="2"/>',
  hourglass: '<path d="M13 4 h22 M13 44 h22 M16 4 c0 12 16 12 16 20 c0 8 -16 8 -16 20 M32 4 c0 12 -16 12 -16 20 c0 8 16 8 16 20" stroke-width="4.5" fill="none" stroke="currentColor" stroke-linecap="round"/><path d="M19 36 h10 l-5 -7 Z"/>',
  shrine: '<path d="M8 44 V24 L24 10 L40 24 V44 Z"/><path d="M24 22 c2 4 5 5 5 9 a5 5 0 1 1 -10 0 c0-4 3-5 5-9z" fill="rgba(255,240,200,.9)"/>',
  boat: '<path d="M4 34 h40 l-6 9 H12 Z"/><rect x="22" y="8" width="4" height="26"/><path d="M26 10 l13 12 H26 Z" fill="rgba(255,255,255,.45)"/>',
  book: '<path d="M8 6 h30 a4 4 0 0 1 4 4 v32 H12 a4 4 0 0 1 -4 -4 Z"/><path d="M8 38 a4 4 0 0 1 4 -4 h30 v8 H12 a4 4 0 0 1 -4 -4z" fill="rgba(255,255,255,.35)"/>',
  anvil: '<path d="M4 18 h34 l8 -5 c1 8 -4 13 -13 14 h-6 v7 h7 v8 H14 v-8 h6 v-7 H10 c-4 0 -6 -4 -6 -9 Z"/>',
  lantern: '<rect x="16" y="10" width="16" height="26" rx="4"/><path d="M24 18 c2 4 5 5 5 9 a5 5 0 1 1 -10 0 c0-4 3-5 5-9z" fill="#ffe9a8"/><path d="M19 10 a5 6 0 0 1 10 0 M14 40 h20" stroke-width="4" fill="none" stroke="currentColor"/>',
};
export function icon(name, size) {
  const body = P[name] || P.spark;
  return `<svg class="ic" width="${size || 24}" height="${size || 24}" viewBox="0 0 48 48" fill="currentColor" aria-hidden="true">${body}</svg>`;
}

// Creature figures, drawn per kind with a hue-tinted palette.
export function creature(kind, hue, size) {
  const c1 = `hsl(${hue} 55% 46%)`, c2 = `hsl(${hue} 65% 30%)`, c3 = `hsl(${(hue + 40) % 360} 80% 62%)`;
  const eye = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffe9a8"/><circle cx="${x}" cy="${y}" r="${r * 0.45}" fill="#1a1206"/>`;
  let inner = '';
  if (kind === 'rat') inner = `
    <path d="M14 118 C4 96 8 70 30 60" stroke="${c2}" stroke-width="7" fill="none" stroke-linecap="round"/>
    <ellipse cx="84" cy="92" rx="52" ry="36" fill="${c1}"/>
    <path d="M118 66 L158 88 L120 106 C106 94 106 78 118 66Z" fill="${c1}"/>
    <circle cx="112" cy="58" r="15" fill="${c2}"/><circle cx="112" cy="58" r="8" fill="#e8a0a8"/>
    ${eye(130, 80, 6)}<circle cx="157" cy="89" r="5" fill="#e86a7a"/>
    <path d="M140 98 l4 10 5 -9 M128 101 l3 8 4 -7" fill="#fff"/>
    <path d="M52 122 v12 M104 122 v12" stroke="${c2}" stroke-width="9" stroke-linecap="round"/>
    <path d="M40 76 q14 -12 30 -8 M38 92 q16 -8 30 -4" stroke="${c2}" stroke-width="5" fill="none"/>`;
  else if (kind === 'bat') inner = `
    <path d="M78 62 C48 30 20 26 4 40 C16 48 16 60 8 70 C24 70 30 80 28 92 C44 84 62 84 76 92 Z" fill="${c2}"/>
    <path d="M102 62 C132 30 160 26 176 40 C164 48 164 60 172 70 C156 70 150 80 152 92 C136 84 118 84 104 92 Z" fill="${c2}"/>
    <ellipse cx="90" cy="88" rx="27" ry="36" fill="${c1}"/>
    <path d="M70 58 L62 30 L84 46 M110 58 L118 30 L96 46" fill="${c1}"/>
    <circle cx="90" cy="66" r="21" fill="${c1}"/>${eye(82, 63, 5.5)}${eye(98, 63, 5.5)}
    <path d="M80 78 l4 10 5 -8 4 8 5 -10" fill="#fff"/>
    <circle cx="90" cy="96" r="13" fill="none" stroke="${c3}" stroke-width="6" stroke-dasharray="6 5"/>`;
  else if (kind === 'cultist' || kind === 'abbot') inner = `
    <path d="M90 18 C58 34 48 74 44 140 L136 140 C132 74 122 34 90 18Z" fill="${c2}"/>
    <path d="M90 30 C68 44 60 76 58 140 L122 140 C120 76 112 44 90 30Z" fill="${c1}"/>
    <ellipse cx="90" cy="58" rx="20" ry="24" fill="#141021"/>${eye(82, 56, 5)}${eye(98, 56, 5)}
    <path d="M90 84 l-7 26 h14 Z" fill="${c3}"/>
    <path d="M52 96 C36 104 30 118 34 132 M128 96 C144 104 150 118 146 132" stroke="${c2}" stroke-width="13" fill="none" stroke-linecap="round"/>
    ${kind === 'abbot' ? `<path d="M62 22 L72 2 L86 16 L94 0 L102 16 L116 4 L120 24 Z" fill="${c3}"/><circle cx="90" cy="118" r="10" fill="none" stroke="${c3}" stroke-width="5"/>` : `<path d="M64 26 q26 -16 52 0 l-4 10 q-22 -12 -44 0Z" fill="${c3}"/>`}`;
  else if (kind === 'hound') inner = `
    <ellipse cx="84" cy="94" rx="54" ry="34" fill="${c1}"/>
    <path d="M122 62 L156 74 L150 104 L118 102 C108 88 110 72 122 62Z" fill="${c1}"/>
    <path d="M124 62 L112 34 L138 50 M146 68 L150 40 L160 64" fill="${c2}"/>
    ${eye(138, 78, 6)}<path d="M146 98 l3 11 5 -9 M134 100 l2 9 4 -8" fill="#fff"/>
    <path d="M36 84 C18 76 12 58 20 44" stroke="${c2}" stroke-width="9" fill="none" stroke-linecap="round"/>
    <path d="M50 122 v16 M112 122 v16" stroke="${c2}" stroke-width="10" stroke-linecap="round"/>
    <path d="M58 74 q20 -14 44 -8" stroke="${c3}" stroke-width="6" fill="none"/>`;
  else if (kind === 'wraith') inner = `
    <path d="M90 14 C58 14 44 44 46 78 L40 138 L62 122 L78 140 L92 124 L108 140 L120 122 L140 138 L134 78 C136 44 122 14 90 14Z" fill="${c1}" opacity="0.92"/>
    <ellipse cx="90" cy="52" rx="23" ry="28" fill="#17122e"/>${eye(81, 48, 6)}${eye(99, 48, 6)}
    <ellipse cx="90" cy="70" rx="7" ry="11" fill="#0b0820"/>
    <path d="M90 88 a13 13 0 0 1 13 13 l3 8 H74 l3 -8 a13 13 0 0 1 13 -13Z" fill="${c3}"/><circle cx="90" cy="114" r="5" fill="${c3}"/>
    <path d="M48 88 C30 96 24 110 28 124 M132 88 C150 96 156 110 152 124" stroke="${c2}" stroke-width="12" fill="none" stroke-linecap="round"/>`;
  else if (kind === 'knight') inner = `
    <path d="M58 140 V78 C58 58 72 48 90 48 C108 48 122 58 122 78 V140 Z" fill="${c1}"/>
    <path d="M64 52 C64 28 76 16 90 16 C104 16 116 28 116 52 L116 62 H64 Z" fill="${c2}"/>
    <rect x="72" y="40" width="36" height="7" rx="3" fill="#ffe9a8"/>
    <path d="M90 16 C84 4 92 -2 104 0 C98 6 98 12 102 18 Z" fill="#c33"/>
    <circle cx="90" cy="92" r="21" fill="none" stroke="${c3}" stroke-width="8" stroke-dasharray="8 6"/>
    <circle cx="90" cy="92" r="7" fill="${c3}"/>
    <path d="M56 84 L28 116 M124 84 L150 52" stroke="${c2}" stroke-width="14" stroke-linecap="round"/>
    <path d="M150 52 L168 18 L176 24 L160 60 Z" fill="#dfe6ee"/>
    <path d="M14 96 L44 86 L48 124 C38 136 24 140 14 136 Z" fill="${c2}"/>`;
  else if (kind === 'serpent') inner = `
    <path d="M30 132 C30 104 74 108 84 88 C94 68 62 60 74 40" stroke="${c1}" stroke-width="26" fill="none" stroke-linecap="round"/>
    <path d="M30 132 C30 104 74 108 84 88" stroke="${c3}" stroke-width="8" fill="none" stroke-linecap="round" opacity="0.6"/>
    <ellipse cx="88" cy="34" rx="30" ry="22" fill="${c1}" transform="rotate(-18 88 34)"/>
    ${eye(96, 28, 6.5)}
    <path d="M112 40 l22 4 M126 42 l10 -8 M126 44 l11 6" stroke="#e86a7a" stroke-width="5" stroke-linecap="round"/>
    <path d="M104 48 l3 12 6 -10" fill="#fff"/>
    <path d="M62 22 L48 2 L72 12 M76 16 L70 -4 L88 8" fill="${c2}"/>`;
  else if (kind === 'golem') inner = `
    <path d="M46 140 L52 70 L72 44 H108 L128 70 L134 140 Z" fill="${c1}"/>
    <path d="M64 44 L70 18 H110 L116 44 Z" fill="${c2}"/>
    ${eye(80, 32, 6)}${eye(100, 32, 6)}
    <rect x="76" y="66" width="28" height="34" rx="6" fill="${c3}"/>
    <text x="90" y="90" font-size="24" font-weight="bold" text-anchor="middle" fill="rgba(0,0,0,.55)">G</text>
    <path d="M52 76 L22 116 a14 14 0 1 0 20 16 L62 96 M128 76 L158 116 a14 14 0 1 1 -20 16 L118 96" fill="${c2}"/>
    <path d="M58 118 h64" stroke="${c2}" stroke-width="8"/>
    <circle cx="66" cy="56" r="7" fill="${c3}"/><circle cx="114" cy="56" r="7" fill="${c3}"/>`;
  else inner = `
    <path d="M90 6 C52 22 40 72 36 142 L144 142 C140 72 128 22 90 6Z" fill="${c2}"/>
    <path d="M90 20 C64 34 54 78 52 142 L128 142 C126 78 116 34 90 20Z" fill="${c1}"/>
    <circle cx="90" cy="58" r="30" fill="#f4ead2"/>
    <circle cx="90" cy="58" r="30" fill="none" stroke="${c3}" stroke-width="6"/>
    <path d="M90 58 L90 38 M90 58 L104 66" stroke="#2a1c08" stroke-width="6" stroke-linecap="round"/>
    <circle cx="90" cy="58" r="5" fill="#2a1c08"/>
    ${[0,60,120,180,240,300].map((a) => { const r = a * Math.PI / 180; return `<circle cx="${90 + 24 * Math.sin(r)}" cy="${58 - 24 * Math.cos(r)}" r="3" fill="#2a1c08"/>`; }).join('')}
    <path d="M58 26 L44 2 L70 14 M122 26 L136 2 L110 14" fill="${c3}"/>
    <path d="M44 100 C26 108 20 124 26 138 M136 100 C154 108 160 124 154 138" stroke="${c2}" stroke-width="15" fill="none" stroke-linecap="round"/>
    <path d="M90 104 l-9 30 h18 Z" fill="${c3}"/>`;
  return `<svg class="creature" width="${size}" height="${size * 0.82}" viewBox="0 0 180 148" aria-hidden="true">${inner}</svg>`;
}

export function keeper(size) {
  return `<svg class="creature" width="${size}" height="${size * 1.05}" viewBox="0 0 150 158" aria-hidden="true">
    <ellipse cx="75" cy="76" rx="58" ry="66" fill="rgba(255,190,80,.16)"/>
    <path d="M75 26 C50 40 42 84 40 146 L110 146 C108 84 100 40 75 26Z" fill="#274b63"/>
    <path d="M75 34 C58 46 52 86 51 146 L99 146 C98 86 92 46 75 34Z" fill="#35647f"/>
    <circle cx="75" cy="52" r="19" fill="#f0c8a0"/>
    <path d="M52 48 C54 28 66 20 75 20 C84 20 96 28 98 48 L88 40 C80 34 70 34 62 40 Z" fill="#1d3a4d"/>
    <circle cx="68" cy="52" r="3" fill="#241708"/><circle cx="82" cy="52" r="3" fill="#241708"/>
    <path d="M68 63 q7 5 14 0" stroke="#a06a42" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M75 72 l-8 34 h16 Z" fill="#e8a13c"/>
    <path d="M46 92 C30 100 24 112 28 126" stroke="#274b63" stroke-width="13" fill="none" stroke-linecap="round"/>
    <path d="M104 90 C120 94 128 104 130 116" stroke="#274b63" stroke-width="13" fill="none" stroke-linecap="round"/>
    <g transform="translate(112 108)">
      <rect x="-13" y="0" width="26" height="34" rx="5" fill="#3a2c14" stroke="#e8a13c" stroke-width="3"/>
      <path d="M0 7 c3 6 7 8 7 14 a7 7 0 1 1 -14 0 c0-6 4-8 7-14z" fill="#ffd76a"/>
      <path d="M-7 0 a7 8 0 0 1 14 0" stroke="#e8a13c" stroke-width="3.5" fill="none"/>
    </g>
    <path d="M40 146 h70" stroke="#e8a13c" stroke-width="5" stroke-linecap="round"/>
  </svg>`;
}

// Flooded clocktower backdrop: towers, clock face, water, rain of embers.
export function backdrop() {
  const stars = Array.from({ length: 70 }, (_, i) => {
    const x = (i * 173) % 1280, y = (i * 97) % 380, r = 1 + (i % 3) * 0.7;
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="#cfe4ff" opacity="${0.25 + (i % 5) * 0.12}"/>`;
  }).join('');
  const windows = (x, y, cols, rows, dx, dy) => Array.from({ length: cols * rows }, (_, i) => {
    const on = (i * 7 + x) % 3 !== 0;
    return `<rect x="${x + (i % cols) * dx}" y="${y + Math.floor(i / cols) * dy}" width="13" height="19" rx="6" fill="${on ? '#ffca6a' : '#22364a'}" opacity="${on ? 0.9 : 0.7}"/>`;
  }).join('');
  return `<svg class="backdrop" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#0a1428"/><stop offset="0.55" stop-color="#14304a"/><stop offset="1" stop-color="#1d4a56"/>
      </linearGradient>
      <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#175263"/><stop offset="1" stop-color="#081c2c"/>
      </linearGradient>
      <radialGradient id="moonGlow"><stop offset="0" stop-color="#fff3cf" stop-opacity="0.9"/><stop offset="1" stop-color="#fff3cf" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="1280" height="720" fill="url(#sky)"/>
    ${stars}
    <circle cx="1085" cy="105" r="120" fill="url(#moonGlow)"/>
    <circle cx="1085" cy="105" r="46" fill="#f7ead0"/>
    <circle cx="1068" cy="92" r="9" fill="#e2d2ae"/><circle cx="1102" cy="120" r="6" fill="#e2d2ae"/>
    <path d="M0 470 L90 380 L180 440 L260 350 L340 450 L430 390 L520 460 L1280 460 L1280 720 L0 720Z" fill="#0d2136" opacity="0.75"/>
    <g fill="#10283f">
      <rect x="60" y="250" width="92" height="330"/><path d="M52 252 L106 176 L160 252Z"/>
      <rect x="205" y="320" width="70" height="260"/><path d="M198 322 L240 262 L282 322Z"/>
      <rect x="1010" y="290" width="78" height="290"/><path d="M1002 292 L1049 218 L1096 292Z"/>
      <rect x="1140" y="350" width="64" height="230"/><path d="M1134 352 L1172 298 L1210 352Z"/>
    </g>
    ${windows(82, 285, 2, 6, 34, 46)}${windows(222, 348, 2, 4, 30, 48)}${windows(1030, 322, 2, 5, 32, 46)}${windows(1156, 378, 2, 4, 28, 46)}
    <g>
      <rect x="565" y="150" width="150" height="430" fill="#16324c"/>
      <path d="M548 152 L640 34 L732 152Z" fill="#0f2740"/>
      <rect x="634" y="8" width="12" height="42" fill="#0f2740"/><circle cx="640" cy="8" r="8" fill="#ffca6a"/>
      <circle cx="640" cy="228" r="56" fill="#f4ead2"/><circle cx="640" cy="228" r="56" fill="none" stroke="#e8a13c" stroke-width="8"/>
      <path d="M640 228 L640 190 M640 228 L668 244" stroke="#2a1c08" stroke-width="8" stroke-linecap="round"/>
      <circle cx="640" cy="228" r="7" fill="#2a1c08"/>
      ${windows(592, 318, 3, 4, 38, 56)}
    </g>
    <rect y="560" width="1280" height="160" fill="url(#sea)"/>
    ${Array.from({ length: 26 }, (_, i) => `<path d="M${(i * 211) % 1240} ${585 + (i * 37) % 115} q26 -8 52 0" stroke="#7fd4c9" stroke-width="3" fill="none" opacity="${0.18 + (i % 4) * 0.1}" stroke-linecap="round"/>`).join('')}
    <ellipse cx="640" cy="600" rx="120" ry="14" fill="#ffca6a" opacity="0.16"/>
    <ellipse cx="1085" cy="612" rx="90" ry="11" fill="#f7ead0" opacity="0.14"/>
  </svg>`;
}
