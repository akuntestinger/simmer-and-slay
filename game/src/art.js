// art.js — every visual in the game is hand-drawn inline SVG here:
// eight enemies, the midnight chef, the simmer pot, and card icons.
// No image files, no emoji, no external assets of any kind.

function eyes(cx, cy, gap, r, color) {
  return `<circle cx="${cx - gap}" cy="${cy}" r="${r}" fill="${color}"/>
          <circle cx="${cx + gap}" cy="${cy}" r="${r}" fill="${color}"/>`;
}

function angryBrows(cx, cy, gap, color) {
  return `<path d="M ${cx - gap - 16} ${cy - 14} L ${cx - gap + 12} ${cy - 4}" stroke="${color}" stroke-width="6" stroke-linecap="round"/>
          <path d="M ${cx + gap + 16} ${cy - 14} L ${cx + gap - 12} ${cy - 4}" stroke="${color}" stroke-width="6" stroke-linecap="round"/>`;
}

const ENEMY_ART = {
  rat: (p) => `
    <path d="M70 210 Q10 200 18 150" fill="none" stroke="#c99a8a" stroke-width="9" stroke-linecap="round"/>
    <ellipse cx="145" cy="185" rx="98" ry="58" fill="${p.body}"/>
    <ellipse cx="150" cy="205" rx="62" ry="36" fill="#cfc4b4"/>
    <circle cx="228" cy="128" r="50" fill="${p.body}"/>
    <circle cx="196" cy="86" r="20" fill="${p.body}"/><circle cx="196" cy="86" r="11" fill="#e5b8ac"/>
    <circle cx="246" cy="80" r="18" fill="${p.body}"/><circle cx="246" cy="80" r="10" fill="#e5b8ac"/>
    <path d="M262 140 L292 152 L260 162 Z" fill="${p.dark}"/>
    <circle cx="290" cy="151" r="6" fill="#e58aa0"/>
    ${eyes(232, 122, 17, 7, '#c1270f')}
    ${angryBrows(232, 122, 17, p.dark)}
    <rect x="252" y="158" width="9" height="18" rx="3" fill="#fff8ec"/>
    <rect x="264" y="158" width="9" height="15" rx="3" fill="#fff8ec"/>
    <path d="M255 148 L300 140 M255 156 L302 158" stroke="#e8ded0" stroke-width="2.5"/>
    <ellipse cx="105" cy="240" rx="26" ry="10" fill="${p.dark}"/>
    <ellipse cx="205" cy="242" rx="26" ry="10" fill="${p.dark}"/>
    <path d="M92 150 q14 -12 26 0 M120 138 q14 -12 26 0" stroke="${p.dark}" stroke-width="5" fill="none" stroke-linecap="round"/>`,

  cauldron: (p) => `
    <path d="M52 128 Q30 96 62 78" fill="none" stroke="${p.dark}" stroke-width="11" stroke-linecap="round"/>
    <path d="M248 128 Q270 96 238 78" fill="none" stroke="${p.dark}" stroke-width="11" stroke-linecap="round"/>
    <path d="M58 108 L78 224 Q82 248 110 248 L190 248 Q218 248 222 224 L242 108 Z" fill="${p.body}"/>
    <ellipse cx="150" cy="108" rx="94" ry="24" fill="${p.dark}"/>
    <ellipse cx="150" cy="104" rx="84" ry="19" fill="#e07b2a"/>
    <circle cx="112" cy="100" r="9" fill="#f4a950"/><circle cx="160" cy="108" r="7" fill="#f4a950"/>
    <circle cx="192" cy="98" r="6" fill="#f4a950"/><circle cx="136" cy="94" r="5" fill="#ffd9a0"/>
    <g transform="rotate(-18 215 66)">
      <ellipse cx="215" cy="70" rx="52" ry="14" fill="#55504c"/>
      <circle cx="215" cy="56" r="10" fill="#55504c"/>
    </g>
    ${eyes(150, 162, 34, 11, '#ffb03a')}
    ${angryBrows(150, 162, 34, '#141210')}
    <path d="M104 208 L122 192 L140 208 L158 192 L176 208 L194 192 L204 206" fill="none" stroke="#ffb03a" stroke-width="7" stroke-linejoin="round"/>
    <path d="M96 248 l-8 14 M204 248 l8 14" stroke="${p.dark}" stroke-width="12" stroke-linecap="round"/>
    <circle cx="86" cy="150" r="5" fill="#6b655f"/><circle cx="218" cy="176" r="5" fill="#6b655f"/>`,

  gremlin: (p) => `
    <path d="M228 214 q44 6 40 -34" fill="none" stroke="${p.dark}" stroke-width="9" stroke-linecap="round"/>
    <path d="M96 96 L40 52 L74 128 Z" fill="${p.body}"/>
    <path d="M204 96 L260 52 L226 128 Z" fill="${p.body}"/>
    <ellipse cx="150" cy="168" rx="82" ry="84" fill="${p.body}"/>
    <ellipse cx="150" cy="198" rx="48" ry="48" fill="#cfe3ae"/>
    ${eyes(150, 128, 30, 12, '#2c1e08')}
    <circle cx="124" cy="124" r="4" fill="#fff"/><circle cx="184" cy="124" r="4" fill="#fff"/>
    ${angryBrows(150, 128, 30, p.dark)}
    <path d="M104 172 Q150 206 196 172 Q150 188 104 172Z" fill="#3a2a12"/>
    <path d="M118 180 l7 14 l7 -12 M168 180 l7 14 l7 -12" fill="#fff8ec"/>
    <path d="M74 176 q-34 14 -26 44 M226 176 q34 14 26 44" fill="none" stroke="${p.body}" stroke-width="17" stroke-linecap="round"/>
    <path d="M44 222 l-8 14 M56 226 l-2 15 M256 222 l8 14 M244 226 l2 15" stroke="#e8ded0" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="112" cy="252" rx="24" ry="9" fill="${p.dark}"/>
    <ellipse cx="188" cy="252" rx="24" ry="9" fill="${p.dark}"/>`,

  mushroom: (p) => `
    <path d="M104 128 L96 238 Q96 254 116 254 L184 254 Q204 254 204 238 L196 128 Z" fill="${p.body}"/>
    <ellipse cx="150" cy="196" rx="38" ry="44" fill="#d8cbb2"/>
    <path d="M28 132 Q36 40 150 34 Q264 40 272 132 Q210 156 150 152 Q90 156 28 132Z" fill="#8a5aa8"/>
    <circle cx="96" cy="86" r="17" fill="#e6d7f2"/><circle cx="176" cy="66" r="13" fill="#e6d7f2"/>
    <circle cx="222" cy="104" r="11" fill="#e6d7f2"/><circle cx="140" cy="110" r="9" fill="#e6d7f2"/>
    ${eyes(150, 176, 26, 9, '#2c2138')}
    <path d="M126 214 Q150 200 174 214" fill="none" stroke="#2c2138" stroke-width="6" stroke-linecap="round"/>
    <path d="M100 190 q-36 10 -34 40 M200 190 q36 10 34 40" fill="none" stroke="${p.body}" stroke-width="16" stroke-linecap="round"/>
    <circle cx="70" cy="150" r="6" fill="#b79fd1"/><circle cx="236" cy="142" r="5" fill="#b79fd1"/>
    <circle cx="52" cy="182" r="4" fill="#b79fd1"/><circle cx="252" cy="178" r="4" fill="#b79fd1"/>`,

  juggler: (p) => `
    <path d="M66 66 Q150 6 234 66" fill="none" stroke="#b8a888" stroke-width="3" stroke-dasharray="7 8"/>
    ${[70, 150, 230].map((x, i) => `
      <g transform="translate(${x} ${i === 1 ? 30 : 52}) rotate(${i === 1 ? 0 : i === 0 ? -24 : 24})">
        <path d="M0 -26 L9 12 L0 20 L-9 12 Z" fill="#cfd6da"/>
        <rect x="-4" y="20" width="8" height="17" rx="3" fill="#4d2c20"/>
      </g>`).join('')}
    <path d="M104 150 L86 254 L214 254 L196 150 Q150 132 104 150Z" fill="${p.body}"/>
    <path d="M104 150 Q150 132 196 150 L188 196 Q150 182 112 196Z" fill="#a86a4d"/>
    <circle cx="150" cy="112" r="40" fill="#e0ac84"/>
    <path d="M108 100 Q150 58 192 100 L192 88 Q150 70 108 88Z" fill="#333"/>
    ${eyes(150, 112, 16, 6, '#241208')}
    ${angryBrows(150, 112, 16, '#241208')}
    <path d="M130 140 Q150 130 170 140" fill="none" stroke="#241208" stroke-width="5" stroke-linecap="round"/>
    <path d="M108 168 Q58 140 52 96 M192 168 Q242 140 248 96" fill="none" stroke="#e0ac84" stroke-width="17" stroke-linecap="round"/>
    <circle cx="52" cy="92" r="12" fill="#e0ac84"/><circle cx="248" cy="92" r="12" fill="#e0ac84"/>`,

  wraith: (p) => `
    <path d="M150 30 Q228 34 232 128 L228 236 L196 208 L168 240 L140 210 L112 240 L84 208 L68 234 L66 128 Q70 34 150 30Z" fill="${p.body}" opacity="0.92"/>
    <path d="M150 30 Q228 34 232 128 L230 180 Q190 150 150 152 Q108 150 68 182 L66 128 Q70 34 150 30Z" fill="#eef3f0" opacity="0.65"/>
    <ellipse cx="118" cy="112" rx="15" ry="21" fill="#1d2b33"/>
    <ellipse cx="182" cy="112" rx="15" ry="21" fill="#1d2b33"/>
    <circle cx="118" cy="118" r="5" fill="#7fd4e8"/><circle cx="182" cy="118" r="5" fill="#7fd4e8"/>
    <ellipse cx="150" cy="162" rx="17" ry="24" fill="#1d2b33"/>
    <path d="M76 168 q-34 8 -38 38 M224 168 q34 8 38 38" fill="none" stroke="${p.body}" stroke-width="16" stroke-linecap="round"/>
    <path d="M112 52 q8 -16 0 -28 M150 46 q8 -16 0 -28 M188 52 q8 -16 0 -28" fill="none" stroke="#b9cdc4" stroke-width="6" stroke-linecap="round"/>`,

  brutus: (p) => `
    <path d="M84 148 L72 256 L228 256 L216 148 Q150 124 84 148Z" fill="${p.body}"/>
    <path d="M104 160 L196 160 L206 256 L94 256Z" fill="#fffaf0"/>
    <path d="M104 160 L196 160" stroke="#d8cbb2" stroke-width="6"/>
    <path d="M128 128 L150 152 L172 128 L172 112 L128 112Z" fill="${p.accent}"/>
    <circle cx="150" cy="88" r="42" fill="#e8b48c"/>
    <path d="M106 66 Q100 22 132 26 Q138 8 158 14 Q186 10 188 34 Q204 48 194 66Z" fill="#fffaf0"/>
    <rect x="106" y="60" width="88" height="16" rx="7" fill="#fffaf0"/>
    ${eyes(150, 90, 17, 6.5, '#241208')}
    ${angryBrows(150, 90, 17, '#241208')}
    <path d="M112 118 Q150 104 188 118 Q172 134 150 128 Q128 134 112 118Z" fill="#4d3826"/>
    <path d="M88 172 Q44 196 40 236" fill="none" stroke="#e8b48c" stroke-width="24" stroke-linecap="round"/>
    <path d="M212 172 Q252 150 258 112" fill="none" stroke="#e8b48c" stroke-width="24" stroke-linecap="round"/>
    <g transform="translate(262 92) rotate(24)">
      <path d="M-6 -52 L40 -52 L40 6 L-6 6Z" fill="#cfd6da"/>
      <circle cx="28" cy="-40" r="5" fill="#8fa3ad"/>
      <rect x="-4" y="6" width="11" height="34" rx="5" fill="#4d2c20"/>
    </g>
    <circle cx="256" cy="110" r="14" fill="#e8b48c"/>`,

  king: (p) => `
    <path d="M96 132 L64 258 L236 258 L204 132 Q150 108 96 132Z" fill="${p.body}"/>
    <path d="M96 132 L64 258 L96 258 L116 148Z" fill="${p.dark}"/>
    <path d="M204 132 L236 258 L204 258 L184 148Z" fill="${p.dark}"/>
    <ellipse cx="150" cy="206" rx="34" ry="40" fill="#17101f"/>
    <ellipse cx="150" cy="206" rx="34" ry="40" fill="none" stroke="${p.accent}" stroke-width="4" stroke-dasharray="8 7"/>
    <path d="M118 128 L150 168 L182 128 L182 108 L118 108Z" fill="${p.accent}"/>
    <circle cx="150" cy="82" r="44" fill="#d9c8a8"/>
    <path d="M104 58 L100 14 L128 40 L150 8 L172 40 L200 14 L196 58Z" fill="${p.accent}"/>
    <circle cx="150" cy="46" r="7" fill="#d9381e"/><circle cx="118" cy="50" r="5" fill="#3f9e4d"/>
    <circle cx="182" cy="50" r="5" fill="#2e7fa8"/>
    <ellipse cx="130" cy="82" rx="11" ry="16" fill="#17101f"/>
    <ellipse cx="170" cy="82" rx="11" ry="16" fill="#17101f"/>
    <ellipse cx="150" cy="116" rx="15" ry="11" fill="#17101f"/>
    <path d="M96 160 Q48 190 44 238 M204 160 Q252 190 256 238" fill="none" stroke="${p.body}" stroke-width="22" stroke-linecap="round"/>
    <path d="M38 240 l-6 16 M50 244 l0 16 M62 240 l6 15 M238 240 l-6 15 M250 244 l0 16 M262 240 l6 16" stroke="#d9c8a8" stroke-width="6" stroke-linecap="round"/>`,
};

export function drawEnemyArt(enemy) {
  const draw = ENEMY_ART[enemy.art] || ENEMY_ART.rat;
  return `<svg class="enemy-art" viewBox="0 0 300 270" role="img" aria-label="${enemy.name}">${draw(enemy.palette)}</svg>`;
}

export function drawChefArt() {
  return `<svg class="chef-art" viewBox="0 0 200 250" role="img" aria-label="The Midnight Chef">
    <path d="M58 140 L48 248 L152 248 L142 140 Q100 122 58 140Z" fill="#fffaf0"/>
    <path d="M58 140 L48 248 L74 248 L80 148Z" fill="#efe3cc"/>
    <path d="M76 128 L100 154 L124 128 L124 110 L76 110Z" fill="#d9381e"/>
    <circle cx="100" cy="86" r="38" fill="#e8b48c"/>
    <path d="M60 64 Q52 20 84 24 Q90 4 112 10 Q140 6 140 32 Q156 46 146 64Z" fill="#fffaf0"/>
    <rect x="60" y="58" width="80" height="15" rx="7" fill="#fffaf0"/>
    <circle cx="86" cy="88" r="5" fill="#241208"/><circle cx="114" cy="88" r="5" fill="#241208"/>
    <path d="M86 106 Q100 116 114 106" fill="none" stroke="#241208" stroke-width="4.5" stroke-linecap="round"/>
    <circle cx="72" cy="100" r="7" fill="#f0a58e" opacity="0.8"/><circle cx="128" cy="100" r="7" fill="#f0a58e" opacity="0.8"/>
    <path d="M64 166 Q30 190 28 224" fill="none" stroke="#e8b48c" stroke-width="19" stroke-linecap="round"/>
    <path d="M136 166 Q172 148 182 116" fill="none" stroke="#e8b48c" stroke-width="19" stroke-linecap="round"/>
    <path d="M182 116 L196 66" stroke="#8a6a4d" stroke-width="8" stroke-linecap="round"/>
    <ellipse cx="198" cy="58" rx="15" ry="11" fill="#b8c2c8" transform="rotate(24 198 58)"/>
    <rect x="84" y="176" width="32" height="26" rx="4" fill="none" stroke="#d8cbb2" stroke-width="4"/>
  </svg>`;
}

// The simmer pot: broth, bubbles, rim, handles, stove flames.
export function drawPotArt() {
  return `<svg class="pot-art" viewBox="0 0 340 240" role="img" aria-label="The simmer pot">
    <path d="M52 96 Q22 78 34 52" fill="none" stroke="#3c3a38" stroke-width="12" stroke-linecap="round"/>
    <path d="M288 96 Q318 78 306 52" fill="none" stroke="#3c3a38" stroke-width="12" stroke-linecap="round"/>
    <path d="M44 74 L64 196 Q68 220 96 220 L244 220 Q272 220 276 196 L296 74Z" fill="#45413e"/>
    <path d="M44 74 L64 196 Q68 220 96 220 L120 220 L104 74Z" fill="#57524d"/>
    <ellipse cx="170" cy="74" rx="128" ry="30" fill="#2b2825"/>
    <ellipse cx="170" cy="70" rx="118" ry="26" fill="#c8501e"/>
    <ellipse cx="170" cy="68" rx="104" ry="21" fill="#e07b2a"/>
    <circle cx="104" cy="66" r="8" fill="#f4a950"/><circle cx="196" cy="74" r="6" fill="#f4a950"/>
    <circle cx="240" cy="62" r="5" fill="#ffd9a0"/><circle cx="140" cy="58" r="5" fill="#ffd9a0"/>
    <path d="M84 220 q10 -18 20 0 q10 -22 20 0 q10 -18 20 0 q10 -22 20 0 q10 -18 20 0 q10 -22 20 0 q10 -18 20 0" fill="#e07b2a"/>
    <path d="M104 226 q8 -13 16 0 q8 -15 16 0 q8 -13 16 0 q8 -15 16 0 q8 -13 16 0" fill="#f2c94c"/>
  </svg>`;
}

// ------------------------------------------------------------ card icons
const ICONS = {
  chili: '<path d="M14 44 Q8 18 34 10 Q30 30 44 40 Q28 54 14 44Z" fill="#d9381e"/><path d="M32 12 Q36 2 46 4 Q40 12 36 16Z" fill="#3f9e4d"/>',
  leaf: '<path d="M12 48 Q10 16 48 10 Q50 44 20 50 Q14 50 12 48Z" fill="#3f9e4d"/><path d="M16 46 Q30 28 44 16" stroke="#2c6e37" stroke-width="4" fill="none"/>',
  butter: '<path d="M10 38 L38 26 L52 34 L24 48Z" fill="#f2c94c"/><path d="M10 38 L24 48 L24 54 L10 44Z" fill="#d99a16"/><path d="M24 48 L52 34 L52 42 L24 54Z" fill="#e8b93c"/>',
  citrus: '<path d="M8 18 A24 24 0 0 0 52 18Z" fill="#f2e14c"/><path d="M13 20 A19 19 0 0 0 47 20Z" fill="#faf3b0"/><path d="M30 20 L30 38 M18 21 L24 35 M42 21 L36 35" stroke="#e3c51c" stroke-width="3"/>',
  mushroom: '<path d="M8 30 Q12 8 30 8 Q48 8 52 30 Q30 38 8 30Z" fill="#7b4ba8"/><circle cx="22" cy="20" r="4" fill="#e6d7f2"/><circle cx="38" cy="16" r="3" fill="#e6d7f2"/><path d="M23 34 L21 50 L39 50 L37 34Z" fill="#efe3cc"/>',
  knife: '<path d="M12 48 Q34 44 50 12 Q52 34 30 48Z" fill="#cfd6da"/><rect x="6" y="44" width="16" height="8" rx="4" transform="rotate(-32 14 48)" fill="#4d2c20"/>',
  lid: '<path d="M8 42 A22 16 0 0 1 52 42Z" fill="#8fa3ad"/><rect x="5" y="42" width="50" height="6" rx="3" fill="#5d6d75"/><circle cx="30" cy="22" r="6" fill="#5d6d75"/>',
  spoon: '<ellipse cx="22" cy="18" rx="12" ry="15" fill="#b8c2c8" transform="rotate(-24 22 18)"/><path d="M30 30 L50 52" stroke="#8a6a4d" stroke-width="7" stroke-linecap="round"/>',
  sparkles: '<path d="M30 6 L35 24 L53 30 L35 36 L30 54 L25 36 L7 30 L25 24Z" fill="#e8b93c"/><circle cx="48" cy="10" r="4" fill="#d9381e"/><circle cx="12" cy="50" r="4" fill="#3f9e4d"/>',
  pin: '<rect x="14" y="22" width="32" height="16" rx="8" fill="#d8b98a"/><path d="M14 30 L4 30 M46 30 L56 30" stroke="#8a6a4d" stroke-width="7" stroke-linecap="round"/>',
  bowl: '<path d="M8 26 L52 26 Q50 50 30 50 Q10 50 8 26Z" fill="#2e7fa8"/><ellipse cx="30" cy="26" rx="22" ry="6" fill="#e07b2a"/><path d="M20 16 q4 -6 0 -11 M34 16 q4 -6 0 -11" stroke="#b9cdc4" stroke-width="4" fill="none" stroke-linecap="round"/>',
  shield: '<path d="M30 6 L50 13 L50 30 Q50 48 30 55 Q10 48 10 30 L10 13Z" fill="#8fa3ad"/><path d="M30 12 L44 17 L44 30 Q44 43 30 48 Q16 43 16 30 L16 17Z" fill="#c3ced4"/>',
  heart: '<path d="M30 52 Q6 34 10 18 Q14 6 26 12 Q30 14 30 18 Q30 14 34 12 Q46 6 50 18 Q54 34 30 52Z" fill="#d9381e"/>',
  garlic: '<path d="M30 6 Q46 24 44 38 Q42 52 30 52 Q18 52 16 38 Q14 24 30 6Z" fill="#f4ecd8"/><path d="M24 20 Q20 36 24 48 M36 20 Q40 36 36 48" stroke="#d8cbb2" stroke-width="3.5" fill="none"/>',
  honey: '<path d="M20 14 L40 14 L44 48 Q44 54 38 54 L22 54 Q16 54 16 48Z" fill="#e8a81c"/><rect x="18" y="6" width="24" height="9" rx="3" fill="#8a6a4d"/><path d="M22 30 q8 6 16 0" stroke="#c98a12" stroke-width="4" fill="none"/>',
  tomato: '<circle cx="30" cy="34" r="20" fill="#d9381e"/><path d="M30 16 Q22 6 14 10 Q22 16 26 18 Q28 8 34 6 Q34 14 36 18 Q42 10 48 12 Q40 18 34 18Z" fill="#3f9e4d"/>',
  seaweed: '<path d="M18 54 Q12 34 20 20 Q26 10 20 4 M32 54 Q26 34 34 20 Q40 10 34 4 M46 54 Q40 34 48 20" stroke="#2c6e5a" stroke-width="7" fill="none" stroke-linecap="round"/>',
  saffron: '<path d="M30 54 Q26 32 14 18 M30 54 Q30 30 30 12 M30 54 Q34 32 46 18" stroke="#c0392b" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="14" cy="16" r="5" fill="#e8b93c"/><circle cx="30" cy="10" r="5" fill="#e8b93c"/><circle cx="46" cy="16" r="5" fill="#e8b93c"/>',
  onion: '<circle cx="30" cy="34" r="19" fill="#c98ab8"/><path d="M18 24 Q30 44 42 24 M30 15 L30 53" stroke="#a86a9c" stroke-width="3.5" fill="none"/><path d="M30 15 Q28 6 34 3" stroke="#3f9e4d" stroke-width="4" fill="none"/>',
};

const CARD_ICON_BY_ID = {
  'chili-pepper': 'chili', 'ginger-root': 'garlic', 'cracked-pepper': 'sparkles', 'dragon-chili': 'chili',
  'basil-leaves': 'leaf', 'tomato': 'tomato', 'mint-sprig': 'leaf', 'garden-herbs': 'leaf',
  'butter-pat': 'butter', 'cream-swirl': 'bowl', 'honey-drizzle': 'honey', 'saffron-threads': 'saffron',
  'lime-wedge': 'citrus', 'vinegar-splash': 'citrus', 'pickled-onion': 'onion',
  'mushroom-cap': 'mushroom', 'garlic-clove': 'garlic', 'seaweed-sheet': 'seaweed', 'truffle-shaving': 'mushroom',
  'chefs-knife': 'knife', 'cast-iron-lid': 'lid', 'taste-test': 'spoon', 'seasoning-pinch': 'sparkles',
  'rolling-pin': 'pin', 'second-helping': 'bowl', 'stockpot-shield': 'shield',
  'simmer-down': 'bowl', 'grandmas-blessing': 'heart',
};

export function cardIconSvg(cardId) {
  const icon = ICONS[CARD_ICON_BY_ID[cardId] || 'bowl'];
  return `<svg class="card-icon" viewBox="0 0 60 60" aria-hidden="true">${icon}</svg>`;
}
