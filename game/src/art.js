// Original inline-SVG art: the lantern-keeper, every enemy, card icons and
// the cathedral rose window. No image files, no network — pure shapes.

export function roseWindowSvg(size) {
  let petals = '';
  for (let i = 0; i < 12; i++) {
    const a = (i * 30 * Math.PI) / 180;
    const x = 100 + 62 * Math.cos(a), y = 100 + 62 * Math.sin(a);
    petals += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="24" fill="none" stroke="#ffb042" stroke-width="3" opacity=".8"/>`;
  }
  return `<svg class="rose-window" width="${size}" height="${size}" viewBox="0 0 200 200" aria-hidden="true">
    <circle cx="100" cy="100" r="96" fill="rgba(20,60,80,.35)" stroke="#ffb042" stroke-width="4"/>
    ${petals}<circle cx="100" cy="100" r="30" fill="rgba(255,176,66,.35)" stroke="#ffe9bb" stroke-width="3"/></svg>`;
}

export function playerSvg(height) {
  return `<svg width="${height * 0.78}" height="${height}" viewBox="0 0 180 230" role="img" aria-label="The lantern-keeper">
    <ellipse cx="90" cy="220" rx="62" ry="9" fill="rgba(0,0,0,.55)"/>
    <path d="M90 34 C58 44 46 78 50 118 L42 214 L138 214 L130 118 C134 78 122 44 90 34Z" fill="#14425c" stroke="#8ff5e4" stroke-width="3"/>
    <path d="M90 34 C66 44 58 74 60 112 L56 214 L90 214Z" fill="#1d5a7a"/>
    <circle cx="90" cy="66" r="27" fill="#0a2436" stroke="#ffb042" stroke-width="3"/>
    <circle cx="81" cy="64" r="4.5" fill="#ffd98a"/><circle cx="99" cy="64" r="4.5" fill="#ffd98a"/>
    <path d="M62 44 Q90 22 118 44 L112 30 Q90 14 68 30Z" fill="#ffb042"/>
    <path d="M128 104 L158 128" stroke="#8ff5e4" stroke-width="7" stroke-linecap="round"/>
    <g>
      <circle cx="164" cy="152" r="34" fill="rgba(255,176,66,.30)"/>
      <rect x="148" y="128" width="32" height="46" rx="7" fill="#2a1802" stroke="#ffb042" stroke-width="3.5"/>
      <path d="M164 138 C174 150 174 162 164 170 C154 162 154 150 164 138Z" fill="#ffcf5e"/>
      <path d="M164 146 C169 153 169 160 164 164 C159 160 159 153 164 146Z" fill="#fff3c4"/>
      <path d="M152 128 Q164 114 176 128" fill="none" stroke="#ffb042" stroke-width="3.5"/>
    </g>
    <path d="M52 128 L30 160" stroke="#8ff5e4" stroke-width="7" stroke-linecap="round"/>
    <rect x="66" y="150" width="48" height="10" rx="5" fill="#ffb042"/>
  </svg>`;
}

const ENEMY_ART = {
  husk: `<path d="M100 30 C60 30 44 70 48 112 L38 206 L162 206 L152 112 C156 70 140 30 100 30Z" fill="#1c4a44" stroke="#9dffc8" stroke-width="3.5"/>
    <circle cx="100" cy="76" r="30" fill="#071a16" stroke="#9dffc8" stroke-width="3"/>
    <circle cx="88" cy="74" r="5" fill="#b6ff57"/><circle cx="112" cy="74" r="5" fill="#b6ff57"/>
    <path d="M84 96 Q100 86 116 96" stroke="#b6ff57" stroke-width="4" fill="none"/>
    <path d="M48 120 L14 168 M52 150 L20 196 M152 120 L186 168 M148 150 L180 196" stroke="#9dffc8" stroke-width="8" stroke-linecap="round"/>
    <path d="M66 150 q10 14 0 28 M100 156 q10 14 0 28 M134 150 q10 14 0 28" stroke="#3f9e7d" stroke-width="6" fill="none"/>`,
  eel: `<path d="M30 170 C70 110 60 60 118 44 C160 33 186 66 172 96 C160 122 124 118 116 96" fill="none" stroke="#2e9e8f" stroke-width="30" stroke-linecap="round"/>
    <path d="M30 170 C70 110 60 60 118 44" fill="none" stroke="#8ff5e4" stroke-width="8" stroke-linecap="round" opacity=".7"/>
    <circle cx="168" cy="82" r="26" fill="#14544c" stroke="#8ff5e4" stroke-width="3.5"/>
    <circle cx="176" cy="74" r="5" fill="#ffe9bb"/>
    <path d="M182 92 l12 6 -13 5 M170 100 l8 10 -13 1" fill="#fff6dd"/>
    <path d="M96 52 L82 22 L118 38 M60 96 L34 76 L66 66" fill="#ffb042" opacity=".9"/>`,
  acolyte: `<path d="M100 52 C66 60 54 96 58 134 L50 208 L150 208 L142 134 C146 96 134 60 100 52Z" fill="#6b4a8a" stroke="#d3b8ff" stroke-width="3.5"/>
    <ellipse cx="100" cy="44" rx="17" ry="26" fill="#fdf3d8" stroke="#ffb042" stroke-width="3"/>
    <path d="M100 8 C110 20 110 30 100 36 C90 30 90 20 100 8Z" fill="#ffcf5e"/>
    <circle cx="93" cy="46" r="3.6" fill="#2c1c07"/><circle cx="107" cy="46" r="3.6" fill="#2c1c07"/>
    <path d="M84 66 q-4 26 4 40 M116 66 q4 26 -4 40" stroke="#fdf3d8" stroke-width="7" fill="none" stroke-linecap="round"/>
    <circle cx="100" cy="128" r="15" fill="rgba(255,207,94,.85)"/>
    <path d="M58 140 L26 176 M142 140 L174 176" stroke="#d3b8ff" stroke-width="8" stroke-linecap="round"/>`,
  moth: `<ellipse cx="52" cy="96" rx="52" ry="76" fill="#3a5a8a" stroke="#9fd8ff" stroke-width="3.5" transform="rotate(24 52 96)"/>
    <ellipse cx="148" cy="96" rx="52" ry="76" fill="#3a5a8a" stroke="#9fd8ff" stroke-width="3.5" transform="rotate(-24 148 96)"/>
    <circle cx="52" cy="84" r="17" fill="#ffe9bb"/><circle cx="148" cy="84" r="17" fill="#ffe9bb"/>
    <circle cx="52" cy="84" r="8" fill="#123a4e"/><circle cx="148" cy="84" r="8" fill="#123a4e"/>
    <ellipse cx="100" cy="122" rx="24" ry="66" fill="#d8ecff" stroke="#9fd8ff" stroke-width="3"/>
    <circle cx="100" cy="52" r="19" fill="#123a4e" stroke="#9fd8ff" stroke-width="3"/>
    <circle cx="93" cy="50" r="4" fill="#ffdf6b"/><circle cx="107" cy="50" r="4" fill="#ffdf6b"/>
    <path d="M88 36 Q70 12 52 16 M112 36 Q130 12 148 16" stroke="#9fd8ff" stroke-width="4.5" fill="none" stroke-linecap="round"/>`,
  brute: `<path d="M100 44 C52 44 34 88 40 132 L34 208 L166 208 L160 132 C166 88 148 44 100 44Z" fill="#5c4a2e" stroke="#e2c07c" stroke-width="4"/>
    <circle cx="100" cy="82" r="32" fill="#33260f" stroke="#e2c07c" stroke-width="3.5"/>
    <circle cx="87" cy="78" r="5.5" fill="#ff9d2e"/><circle cx="113" cy="78" r="5.5" fill="#ff9d2e"/>
    <path d="M80 102 L92 94 L100 104 L110 94 L122 102" stroke="#fff6dd" stroke-width="5" fill="none"/>
    <path d="M40 110 L8 162 M160 110 L192 162" stroke="#e2c07c" stroke-width="17" stroke-linecap="round"/>
    <circle cx="10" cy="170" r="17" fill="#5c4a2e" stroke="#e2c07c" stroke-width="3.5"/>
    <circle cx="190" cy="170" r="17" fill="#5c4a2e" stroke="#e2c07c" stroke-width="3.5"/>
    <path d="M62 150 h76 M66 176 h68" stroke="#33260f" stroke-width="7" stroke-linecap="round"/>`,
  warden: `<path d="M100 36 C58 44 46 84 50 126 L44 208 L156 208 L150 126 C154 84 142 44 100 36Z" fill="#333d4d" stroke="#c8d6e8" stroke-width="4"/>
    <rect x="70" y="42" width="60" height="56" rx="12" fill="#141c28" stroke="#c8d6e8" stroke-width="3.5"/>
    <path d="M78 62 h44 M78 78 h44" stroke="#ff7a5c" stroke-width="6" stroke-linecap="round"/>
    <path d="M50 118 Q100 146 150 118 M50 146 Q100 174 150 146" stroke="#ffb042" stroke-width="6" fill="none"/>
    <path d="M150 110 L196 70 M196 70 l-6 26 M196 70 l-26 4" stroke="#c8d6e8" stroke-width="7" stroke-linecap="round" fill="none"/>
    <circle cx="100" cy="132" r="11" fill="#ffb042"/>`,
  revenant: `<path d="M100 18 L126 58 L140 118 L128 208 L72 208 L60 118 L74 58Z" fill="#7d5a14" stroke="#ffcf5e" stroke-width="4"/>
    <path d="M74 58 Q100 44 126 58 L132 96 Q100 82 68 96Z" fill="#a87a1e"/>
    <circle cx="100" cy="128" r="17" fill="#2a1802" stroke="#ffcf5e" stroke-width="3.5"/>
    <circle cx="100" cy="128" r="7" fill="#ffdf6b"/>
    <path d="M60 118 L22 158 M140 118 L178 158" stroke="#ffcf5e" stroke-width="9" stroke-linecap="round"/>
    <path d="M84 208 q4 -34 16 -44 q12 10 16 44" fill="#0a2436"/>
    <circle cx="88" cy="76" r="5" fill="#ffdf6b"/><circle cx="112" cy="76" r="5" fill="#ffdf6b"/>`,
  cantor: `<path d="M100 26 C54 34 40 78 46 124 L36 212 L164 212 L154 124 C160 78 146 34 100 26Z" fill="#2a1450" stroke="#c3a6f2" stroke-width="4.5"/>
    <path d="M100 26 C72 34 62 66 66 104 L62 212 L100 212Z" fill="#3d1f73"/>
    <circle cx="100" cy="64" r="29" fill="#0d0620" stroke="#ffcf5e" stroke-width="4"/>
    <circle cx="88" cy="60" r="5.5" fill="#ffcf5e"/><circle cx="112" cy="60" r="5.5" fill="#ffcf5e"/>
    <ellipse cx="100" cy="80" rx="9" ry="13" fill="#ff7a5c"/>
    <path d="M64 30 Q100 2 136 30 L128 14 Q100 -4 72 14Z" fill="#ffcf5e"/>
    <g><path d="M158 92 L186 118" stroke="#c3a6f2" stroke-width="8" stroke-linecap="round"/>
    <path d="M186 118 L204 158 L168 158Z" fill="#a87a1e" stroke="#ffcf5e" stroke-width="3.5"/>
    <circle cx="186" cy="166" r="8" fill="#ffdf6b"/></g>
    <path d="M46 116 L14 152" stroke="#c3a6f2" stroke-width="8" stroke-linecap="round"/>
    <path d="M70 150 q30 16 60 0 M74 178 q26 14 52 0" stroke="#8ff5e4" stroke-width="5" fill="none" opacity=".8"/>`,
};

export function enemySvg(art, height) {
  const body = ENEMY_ART[art] || ENEMY_ART.husk;
  return `<svg width="${height * 0.92}" height="${height}" viewBox="0 0 200 220" role="img" aria-label="enemy">
    <ellipse cx="100" cy="212" rx="70" ry="9" fill="rgba(0,0,0,.55)"/>${body}</svg>`;
}

const CARD_ICONS = {
  flame: '<path d="M32 4 C44 20 52 28 52 40 a20 20 0 1 1 -40 0 C12 28 22 18 32 4Z" fill="#ff9d2e"/><path d="M32 26 C38 34 42 38 42 44 a10 10 0 1 1 -20 0 C22 38 27 33 32 26Z" fill="#fff3c4"/>',
  shield: '<path d="M32 4 L54 12 V32 C54 48 44 56 32 62 C20 56 10 48 10 32 V12Z" fill="#8ff5e4" stroke="#0e5c50" stroke-width="3"/><path d="M32 12 V54" stroke="#0e5c50" stroke-width="3"/>',
  spark: '<path d="M36 2 L14 38 H30 L24 62 L52 24 H36Z" fill="#ffdf6b" stroke="#b97a1e" stroke-width="2.5"/>',
  wave: '<path d="M4 26 Q18 12 32 26 T60 26 M4 42 Q18 28 32 42 T60 42" stroke="#8ff5e4" stroke-width="7" fill="none" stroke-linecap="round"/>',
  kelp: '<path d="M20 60 C14 42 26 34 20 16 M34 60 C28 40 42 32 36 8 M48 60 C42 44 54 36 48 20" stroke="#5ee08a" stroke-width="7" fill="none" stroke-linecap="round"/>',
  net: '<path d="M10 8 H54 M10 24 H54 M10 40 H54 M10 56 H54 M14 4 V60 M32 4 V60 M50 4 V60" stroke="#a8e6de" stroke-width="3.5"/><circle cx="32" cy="32" r="7" fill="#ffb042"/>',
  hook: '<path d="M44 4 V38 a14 14 0 1 1 -14 -14" stroke="#e2c07c" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M44 4 l10 12 H44Z" fill="#ff7a5c"/>',
  seal: '<circle cx="32" cy="32" r="24" fill="#c23a2a" stroke="#ffb0a0" stroke-width="3"/><path d="M22 32 l7 7 13 -15" stroke="#fff6dd" stroke-width="6" fill="none" stroke-linecap="round"/>',
  lantern: '<rect x="18" y="14" width="28" height="40" rx="6" fill="#2a1802" stroke="#ffb042" stroke-width="4"/><path d="M32 22 C39 31 39 40 32 46 C25 40 25 31 32 22Z" fill="#ffcf5e"/><path d="M22 14 Q32 2 42 14" stroke="#ffb042" stroke-width="4" fill="none"/>',
  ink: '<path d="M32 4 C44 22 50 30 50 40 a18 18 0 1 1 -36 0 C14 30 20 22 32 4Z" fill="#9dff57"/><circle cx="26" cy="42" r="4" fill="#14500f"/>',
  bell: '<path d="M32 8 a20 20 0 0 1 20 20 c0 14 5 18 8 22 H4 c3 -4 8 -8 8 -22 a20 20 0 0 1 20 -20Z" fill="#ffcf5e" stroke="#a87a1e" stroke-width="3"/><circle cx="32" cy="58" r="6" fill="#a87a1e"/>',
  candle: '<rect x="24" y="26" width="16" height="32" rx="3" fill="#fdf3d8"/><path d="M32 4 C39 13 39 20 32 24 C25 20 25 13 32 4Z" fill="#ffcf5e"/>',
  eel: '<path d="M8 48 C24 24 40 44 56 18" stroke="#2e9e8f" stroke-width="11" fill="none" stroke-linecap="round"/><circle cx="56" cy="16" r="7" fill="#8ff5e4"/>',
  anchor: '<circle cx="32" cy="10" r="6" fill="none" stroke="#c8d6e8" stroke-width="4"/><path d="M32 16 V54 M14 34 C14 50 22 56 32 56 C42 56 50 50 50 34 M14 34 l-4 -10 M14 34 l11 -3 M50 34 l4 -10 M50 34 l-11 -3 M20 26 H44" stroke="#c8d6e8" stroke-width="5" fill="none" stroke-linecap="round"/>',
};

export function cardIconSvg(icon) {
  return `<svg viewBox="0 0 64 64" aria-hidden="true">${CARD_ICONS[icon] || CARD_ICONS.flame}</svg>`;
}

export const NODE_ICONS = {
  combat: '⚔️', elite: '💀', rest: '🔥', shop: '🪙', event: '❓', boss: '🔔', start: '🏮',
};
export const NODE_LABELS = {
  combat: 'Fight', elite: 'Elite', rest: 'Rest', shop: 'Shop', event: 'Event', boss: 'BOSS', start: 'Start',
};
