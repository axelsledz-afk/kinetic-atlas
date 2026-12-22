/**
 * KINETIC ATLAS — Symmetrical High-Detail Front & Back Anatomical SVGs
 * ViewBox: 0 0 300 620 (Center axis x = 150, bilaterally mirrored for 100% precision)
 */

// Half outer silhouette path (left side x <= 150), cleanly mirrored to form a full sculpted human outline
const HALF_SILHOUETTE_D = `
  M 150 14
  C 134 14, 125 25, 125 44
  C 125 63, 132 76, 138 82
  C 138 92, 136 98, 128 103
  C 116 107, 98 110, 84 118
  C 74 124, 71 138, 72 154
  C 70 174, 64 198, 59 218
  C 53 240, 46 272, 42 296
  C 36 306, 33 324, 34 338
  C 35 344, 38 345, 40 341
  L 43 329
  C 43 338, 42 349, 44 353
  C 46 356, 49 354, 50 347
  L 53 326
  C 55 328, 57 334, 59 334
  C 62 334, 62 327, 58 317
  C 56 310, 55 303, 56 297
  C 63 274, 72 246, 79 224
  C 85 206, 92 184, 96 164
  C 98 158, 100 162, 101 174
  C 103 204, 107 236, 107 262
  C 107 278, 102 292, 97 312
  C 93 332, 93 364, 97 398
  C 101 428, 105 452, 107 472
  C 108 486, 105 504, 106 524
  C 107 544, 113 564, 114 580
  C 111 588, 105 597, 105 603
  C 105 609, 117 611, 128 608
  C 135 606, 138 597, 136 584
  C 135 568, 140 546, 141 524
  C 142 504, 138 488, 139 474
  C 141 452, 145 418, 147 378
  C 148 358, 149 344, 150 340
  L 150 14 Z
`;

// Subtle anatomical accent lines (collarbone, knee contour, neck line) for sleek realism
const FRONT_ACCENTS = [
  'M 136 105 Q 150 111 164 105',
  'M 116 472 Q 124 477 132 472',
  'M 168 472 Q 176 477 184 472'
];

const BACK_ACCENTS = [
  'M 150 96 L 150 288',
  'M 114 472 Q 124 468 134 472',
  'M 166 472 Q 176 468 186 472'
];

/**
 * Left-side anatomical muscle shapes (x <= 150). Each entry is automatically mirrored
 * to create symmetrical bilateral interactive regions.
 */
const FRONT_MUSCLE_PATHS = [
  {
    id: 'upper-traps',
    paths: [
      'M 136 93 C 126 102, 113 108, 102 112 C 110 118, 128 119, 143 115 C 143 106, 140 98, 136 93 Z'
    ]
  },
  {
    id: 'side-delts',
    paths: [
      'M 94 116 C 81 120, 74 132, 74 150 C 74 157, 79 162, 85 159 C 90 148, 93 134, 96 121 C 96 117, 95 116, 94 116 Z'
    ]
  },
  {
    id: 'front-delts',
    paths: [
      'M 99 118 C 96 132, 92 146, 88 158 C 93 160, 100 155, 104 146 C 107 137, 109 127, 107 120 C 104 117, 100 116, 99 118 Z'
    ]
  },
  {
    id: 'upper-chest',
    paths: [
      'M 111 121 C 122 119, 136 119, 147 122 L 147 144 C 134 144, 118 145, 107 148 C 107 138, 109 128, 111 121 Z'
    ]
  },
  {
    id: 'mid-lower-chest',
    paths: [
      'M 106 151 C 119 148, 134 147, 147 147 L 147 180 C 136 186, 116 186, 106 177 C 103 169, 104 159, 106 151 Z'
    ]
  },
  {
    id: 'biceps-long',
    paths: [
      'M 75 163 C 71 178, 66 196, 63 213 C 66 218, 72 218, 75 212 C 79 197, 83 180, 84 164 C 81 161, 77 160, 75 163 Z'
    ]
  },
  {
    id: 'biceps-short',
    paths: [
      'M 86 165 C 85 181, 81 198, 77 213 C 81 216, 86 214, 89 205 C 93 192, 96 178, 95 165 C 92 162, 88 162, 86 165 Z'
    ]
  },
  {
    id: 'forearms',
    paths: [
      'M 61 224 C 55 244, 49 268, 46 291 C 49 294, 54 294, 57 289 C 62 270, 69 248, 75 227 C 72 221, 64 220, 61 224 Z'
    ]
  },
  {
    id: 'upper-abs',
    paths: [
      'M 131 190 C 136 189, 143 189, 147 190 L 147 213 C 142 214, 135 214, 130 212 C 129 204, 129 196, 131 190 Z',
      'M 130 218 C 136 218, 143 218, 147 218 L 147 242 C 142 243, 136 243, 131 241 C 129 233, 129 225, 130 218 Z'
    ]
  },
  {
    id: 'lower-abs',
    paths: [
      'M 132 247 C 137 247, 143 247, 147 247 L 147 269 C 143 270, 137 270, 133 268 C 131 261, 131 253, 132 247 Z',
      'M 134 274 C 139 274, 144 274, 147 274 L 147 308 C 143 309, 139 305, 137 297 C 135 289, 134 281, 134 274 Z'
    ]
  },
  {
    id: 'obliques',
    paths: [
      'M 106 189 C 113 188, 122 190, 126 196 C 126 220, 126 248, 128 274 C 124 283, 117 288, 111 284 C 109 258, 106 222, 106 189 Z'
    ]
  },
  {
    id: 'hip-flexors',
    paths: [
      'M 107 292 C 115 292, 124 294, 131 304 C 132 316, 129 327, 123 334 C 114 331, 105 322, 101 312 C 102 303, 104 296, 107 292 Z'
    ]
  },
  {
    id: 'quads-outer',
    paths: [
      'M 99 324 C 106 329, 111 339, 112 356 C 113 386, 114 418, 116 446 C 113 451, 109 450, 107 441 C 101 410, 96 364, 99 324 Z'
    ]
  },
  {
    id: 'quads-center',
    paths: [
      'M 116 338 C 122 335, 128 336, 131 344 C 132 374, 130 406, 127 442 C 124 447, 120 447, 118 441 C 116 408, 115 372, 116 338 Z'
    ]
  },
  {
    id: 'adductors',
    paths: [
      'M 134 342 C 139 341, 144 344, 145 352 C 145 374, 143 396, 139 412 C 136 414, 133 410, 133 402 C 133 382, 134 360, 134 342 Z'
    ]
  },
  {
    id: 'quads-inner',
    paths: [
      'M 131 415 C 135 415, 139 418, 140 426 C 141 440, 139 455, 134 461 C 129 462, 126 456, 127 446 C 128 434, 129 422, 131 415 Z'
    ]
  },
  {
    id: 'tibialis',
    paths: [
      'M 112 492 C 116 490, 121 492, 123 499 C 124 522, 124 548, 122 570 C 119 573, 115 570, 114 562 C 110 540, 109 514, 112 492 Z'
    ]
  },
  {
    id: 'calves-gastroc',
    paths: [
      'M 127 498 C 131 495, 136 499, 137 510 C 138 527, 135 544, 131 554 C 128 553, 126 544, 126 530 C 126 516, 126 504, 127 498 Z'
    ]
  }
];

const BACK_MUSCLE_PATHS = [
  {
    id: 'upper-traps',
    paths: [
      'M 136 93 C 125 103, 111 109, 102 114 C 114 123, 132 126, 148 126 L 148 96 C 143 94, 139 93, 136 93 Z'
    ]
  },
  {
    id: 'side-delts',
    paths: [
      'M 91 117 C 79 122, 74 134, 74 150 C 75 157, 80 160, 85 157 C 89 146, 91 133, 93 121 C 93 118, 92 117, 91 117 Z'
    ]
  },
  {
    id: 'rear-delts',
    paths: [
      'M 96 121 C 94 134, 90 147, 87 158 C 94 161, 104 157, 111 148 C 115 140, 116 130, 113 123 C 107 120, 100 119, 96 121 Z'
    ]
  },
  {
    id: 'mid-traps',
    paths: [
      'M 118 128 C 128 129, 138 130, 148 130 L 148 180 C 138 180, 127 177, 121 171 C 118 158, 117 142, 118 128 Z'
    ]
  },
  {
    id: 'lower-traps',
    paths: [
      'M 124 184 C 132 184, 140 184, 148 184 L 148 238 C 143 238, 138 232, 134 222 C 129 208, 126 195, 124 184 Z'
    ]
  },
  {
    id: 'lats',
    paths: [
      'M 103 161 C 109 160, 115 164, 118 175 C 122 194, 127 216, 132 237 C 126 244, 117 248, 111 245 C 108 220, 104 190, 103 161 Z'
    ]
  },
  {
    id: 'triceps-lateral',
    paths: [
      'M 75 162 C 70 177, 66 196, 63 213 C 67 218, 72 217, 76 210 C 80 195, 83 179, 84 163 C 81 160, 77 160, 75 162 Z'
    ]
  },
  {
    id: 'triceps-long',
    paths: [
      'M 86 164 C 85 180, 81 198, 78 214 C 82 217, 88 214, 91 204 C 95 191, 97 177, 96 164 C 93 161, 88 161, 86 164 Z'
    ]
  },
  {
    id: 'forearm-extensors',
    paths: [
      'M 61 224 C 55 244, 49 268, 46 291 C 49 294, 54 294, 57 289 C 62 270, 69 248, 75 227 C 72 221, 64 220, 61 224 Z'
    ]
  },
  {
    id: 'lower-back',
    paths: [
      'M 127 244 C 134 242, 141 242, 147 243 L 147 286 C 139 287, 130 285, 123 280 C 120 269, 122 255, 127 244 Z'
    ]
  },
  {
    id: 'glute-med',
    paths: [
      'M 105 287 C 114 285, 126 287, 135 294 C 133 301, 123 307, 111 310 C 103 310, 100 304, 101 296 C 102 291, 103 288, 105 287 Z'
    ]
  },
  {
    id: 'glute-max',
    paths: [
      'M 102 314 C 115 310, 130 304, 141 297 C 145 301, 147 312, 147 328 C 147 346, 143 360, 133 363 C 118 366, 102 355, 99 338 C 98 328, 99 319, 102 314 Z'
    ]
  },
  {
    id: 'hamstrings-outer',
    paths: [
      'M 99 365 C 107 368, 115 369, 121 369 C 122 400, 121 432, 118 460 C 113 463, 108 458, 106 446 C 101 420, 97 390, 99 365 Z'
    ]
  },
  {
    id: 'hamstrings-inner',
    paths: [
      'M 124 369 C 132 368, 139 365, 143 360 C 144 388, 142 422, 137 458 C 133 463, 127 461, 124 454 C 123 426, 123 396, 124 369 Z'
    ]
  },
  {
    id: 'calves-gastroc',
    paths: [
      'M 111 488 C 118 485, 129 485, 136 490 C 140 504, 140 524, 135 539 C 131 541, 127 536, 124 532 C 121 536, 117 541, 113 539 C 108 525, 108 504, 111 488 Z'
    ]
  },
  {
    id: 'calves-soleus',
    paths: [
      'M 114 544 C 119 542, 129 542, 134 544 C 134 558, 132 570, 129 578 C 125 580, 123 580, 119 578 C 116 570, 114 558, 114 544 Z'
    ]
  }
];

function buildDefs(suffix) {
  return `
    <defs>
      <linearGradient id="body-fill-${suffix}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#f8fafd" />
        <stop offset="55%" stop-color="#edf2f9" />
        <stop offset="100%" stop-color="#e3eaf4" />
      </linearGradient>
    </defs>
  `;
}

function renderMuscleGroup(entries) {
  return entries
    .map(({ id, paths }) => {
      const leftMarkup = paths
        .map((d) => `<path d="${d}" />`)
        .join('');
      const rightMarkup = paths
        .map((d) => `<path d="${d}" transform="translate(300,0) scale(-1,1)" />`)
        .join('');
      return `
        <g class="muscle-region" data-muscle="${id}" role="button" tabindex="0" aria-label="${id}">
          ${leftMarkup}
          ${rightMarkup}
        </g>
      `;
    })
    .join('');
}

export function createBodySvg(side) {
  const isFront = side === 'front';
  const muscles = isFront ? FRONT_MUSCLE_PATHS : BACK_MUSCLE_PATHS;
  const accents = isFront ? FRONT_ACCENTS : BACK_ACCENTS;

  return `
    <svg class="body-svg" data-side="${side}" viewBox="24 6 252 610" xmlns="http://www.w3.org/2000/svg" aria-label="${isFront ? 'Front' : 'Back'} human muscle map">
      ${buildDefs(side)}

      <!-- Sculpted Pearl-White Human Silhouette (Left + Mirrored Right) -->
      <g class="body-outline-group">
        <path d="${HALF_SILHOUETTE_D}" fill="url(#body-fill-${side})" />
        <path d="${HALF_SILHOUETTE_D}" fill="url(#body-fill-${side})" transform="translate(300,0) scale(-1,1)" />
      </g>

      <!-- Subtle Anatomical Landmark Contours -->
      <g fill="none" stroke="#c7d2e2" stroke-width="1.35" stroke-linecap="round" opacity="0.72">
        ${accents.map((d) => `<path d="${d}" />`).join('')}
      </g>

      <!-- Interactive Bilateral Sub-Muscle Overlays -->
      <g class="muscles-layer">
        ${renderMuscleGroup(muscles)}
      </g>
    </svg>
  `;
}
