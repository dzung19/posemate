import type { OutlinePresetId } from '@/types/pose';

/**
 * All SVG paths use a normalized 300x400 (3:4) viewBox so outlines align
 * cleanly across all aspect ratios and scale predictably with pinch/zoom.
 */
export interface OutlineDefinition {
  viewBox: string;
  paths: string[];
  /** Optional dashed guide lines (eye-line, horizon, prop cue) */
  guides?: string[];
  /** Optional small circular focus points (e.g. eye-line / head center) */
  anchors?: { cx: number; cy: number; r: number }[];
}

export const POSE_OUTLINES: Record<OutlinePresetId, OutlineDefinition> = {
  // Matches female_cafe.jpg: seated at table, holding iced coffee, looking right
  female_cafe: {
    viewBox: '0 0 300 400',
    paths: [
      // Head & hair contour
      'M126 118 C126 84 178 82 184 118 C188 148 170 166 156 168 C138 170 124 150 126 118 Z',
      'M124 102 C110 125 106 165 112 198',
      'M184 108 C198 130 202 162 198 196',
      // Neck & shoulders
      'M142 168 L138 192',
      'M168 168 L174 190',
      'M138 192 C98 202 72 222 64 268 L52 330',
      'M174 190 C214 202 238 228 248 276 L262 340',
      // Left arm bent resting on table holding cup
      'M74 262 L62 308 L108 326',
      'M188 265 L208 332 L148 334',
      // Iced coffee cup outline
      'M102 292 L148 292 L142 356 L108 356 Z',
      'M104 292 L95 256',
      // Table edge line
      'M20 358 L280 318',
    ],
    anchors: [
      { cx: 146, cy: 124, r: 3 },
      { cx: 168, cy: 122, r: 3 },
    ],
    guides: ['M40 122 L260 122'],
  },

  // Matches female_aodai.jpg: waist-up slight side turn, holding white daisies bouquet
  female_aodai: {
    viewBox: '0 0 300 400',
    paths: [
      // Head
      'M126 106 C126 74 176 74 180 108 C182 138 168 156 154 158 C138 158 124 136 126 106 Z',
      // Long hair contour
      'M124 98 C108 126 106 168 118 208',
      'M178 96 C196 122 204 166 196 206',
      // Collar & torso (ao dai fitted silhouette)
      'M138 158 L138 176 L168 176 L168 158',
      'M138 176 C112 186 98 206 96 244 L92 316 C92 350 96 378 98 392',
      'M168 176 C194 186 206 208 204 246 L202 316 L208 392',
      // Right arm gently bent holding bouquet
      'M106 206 C92 252 94 288 126 306 L186 304',
      // Left arm hugging stems
      'M194 210 C216 254 212 288 188 302',
      // Bouquet cluster hint
      'M184 246 C202 228 232 232 242 256 C248 274 236 294 216 298 C196 300 176 284 184 246 Z',
      'M208 298 L194 352',
    ],
    anchors: [{ cx: 152, cy: 114, r: 3 }],
    guides: ['M152 60 L152 385'],
  },

  // Matches female_dynamic.jpg: full-body stepping forward, hand shielding sun
  female_dynamic: {
    viewBox: '0 0 300 400',
    paths: [
      // Head
      'M134 92 C134 72 166 72 168 92 C168 112 158 122 150 122 C140 122 132 110 134 92 Z',
      // Raised arm shielding eyes
      'M168 134 L204 148 L194 102 L162 92',
      // Lower arm swinging naturally
      'M126 136 L104 196 L94 244',
      // Dress torso & flowing skirt
      'M126 132 C122 164 126 184 130 198 L174 198 C180 182 182 158 176 132 Z',
      'M130 198 C110 242 96 288 86 322 L198 320 C192 286 182 242 174 198',
      // Stepping legs & feet
      'M126 322 L114 368 L98 380',
      'M166 322 L176 364 L198 378',
    ],
    anchors: [{ cx: 150, cy: 96, r: 3 }],
    guides: ['M40 382 L260 382'],
  },

  // Matches female_beach.jpg: full-body side view by ocean holding straw hat
  female_beach: {
    viewBox: '0 0 300 400',
    paths: [
      // Straw hat brim & crown
      'M118 104 Q152 88 184 96',
      'M126 98 C128 76 168 72 172 94',
      // Head profile looking right
      'M136 106 C136 124 152 132 164 126 C172 120 172 106 166 100',
      // Hand raised to hat brim
      'M166 154 L206 162 L188 100',
      // Opposite arm relaxed down
      'M128 152 L118 206 L124 252',
      // Flowing maxi skirt silhouette
      'M130 144 C126 168 128 190 132 204 L166 204 C170 186 172 164 166 144',
      'M132 204 C108 258 96 312 88 348 L184 346 C182 308 176 254 166 204',
      // Bare feet hint
      'M132 348 L130 378 L146 382',
      'M154 348 L156 376 L176 380',
    ],
    anchors: [{ cx: 158, cy: 112, r: 3 }],
    guides: ['M0 165 L300 165'],
  },

  // Matches female_portrait.jpg: close-up resting chin on hand by window
  female_portrait: {
    viewBox: '0 0 300 400',
    paths: [
      // Large head close-up
      'M104 148 C102 82 198 78 208 148 C216 206 186 244 154 248 C118 250 100 206 104 148 Z',
      // Hair sweep
      'M98 154 C88 118 114 70 168 72 C214 74 228 120 218 174',
      // Hand gently resting chin
      'M44 358 L78 264 L118 232 L148 242',
      'M96 276 L128 244',
      // Shoulders
      'M126 248 C96 266 56 296 36 392',
      'M186 244 C224 268 256 302 276 392',
    ],
    anchors: [
      { cx: 136, cy: 156, r: 3 },
      { cx: 174, cy: 154, r: 3 },
    ],
    guides: ['M30 156 L270 156'],
  },

  // Matches male_street.jpg: leaning against concrete wall, hand in pocket
  male_street: {
    viewBox: '0 0 300 400',
    paths: [
      // Head
      'M134 102 C134 72 178 72 180 104 C182 132 168 148 156 148 C142 148 132 128 134 102 Z',
      // Broad jacket shoulders
      'M138 148 L88 174 L68 278 L66 318',
      'M176 148 L216 178 L214 282 L192 316',
      // Torso / jacket edges
      'M94 214 L92 326 L196 326 L198 212',
      // Left hand tucked into pocket
      'M198 252 L176 312',
      // Legs / trousers
      'M96 326 L92 396',
      'M146 326 L144 396',
      'M194 326 L198 396',
      // Subtle vertical wall line
      'M224 40 L224 396',
    ],
    anchors: [{ cx: 158, cy: 108, r: 3 }],
    guides: ['M224 30 L224 396'],
  },

  // Matches male_cafe.jpg: seated at wooden bar holding mug with both hands
  male_cafe: {
    viewBox: '0 0 300 400',
    paths: [
      // Head tilted slightly
      'M120 112 C122 76 178 78 182 116 C184 148 164 166 148 166 C130 166 116 144 120 112 Z',
      // Broad sweater shoulders
      'M132 166 C94 176 66 202 58 248 L48 318',
      'M168 164 C214 176 246 206 256 264 L268 338',
      // Arms bent forward holding coffee cup
      'M74 268 L108 318 L156 324',
      'M228 282 L182 332 L134 334',
      // Ceramic mug
      'M46 292 L84 292 L82 342 L48 342 Z',
      // Diagonal wooden bar counter
      'M12 318 L168 396',
    ],
    anchors: [{ cx: 150, cy: 118, r: 3 }],
    guides: ['M30 120 L270 120'],
  },

  // Matches male_travel.jpg: back 3/4 view overlooking mountains on railing
  male_travel: {
    viewBox: '0 0 300 400',
    paths: [
      // Head turned right
      'M136 146 C136 122 174 122 178 148 C180 168 168 178 156 178 C142 178 134 166 136 146 Z',
      // Backpack curve on back
      'M114 196 C86 204 74 236 80 284 L108 292',
      // Jacket shoulders & arm reaching railing
      'M122 184 L182 186 L218 272 L228 282',
      'M108 292 L106 344 L186 342 L188 264',
      // Legs standing
      'M112 344 L110 398',
      'M152 344 L152 398',
      'M184 342 L186 398',
      // Diagonal railing line
      'M0 248 L296 318',
    ],
    anchors: [{ cx: 156, cy: 150, r: 3 }],
    guides: ['M0 130 L300 130'],
  },

  // Matches couple_sunset.jpg: forehead touching, smiling close together
  couple_sunset: {
    viewBox: '0 0 300 400',
    paths: [
      // Left person (female) head leaning in right
      'M84 152 C88 122 132 122 140 154 C144 178 126 198 110 198 C92 198 80 176 84 152 Z',
      // Left person hair + shoulder
      'M84 140 C66 164 56 210 52 252',
      'M76 208 C42 222 22 260 16 322 L12 394',
      // Right person (male) head leaning in left
      'M142 134 C144 98 196 98 202 138 C206 168 186 186 168 186 C150 186 138 162 142 134 Z',
      // Right person shoulders
      'M192 190 C236 202 266 238 278 308 L286 394',
      // Embrace arms cue
      'M118 292 L186 236',
      'M202 326 C156 312 114 318 82 342',
    ],
    anchors: [
      { cx: 141, cy: 148, r: 4 },
    ],
    guides: ['M141 70 L141 380'],
  },

  // Matches couple_walk.jpg: walking away hand-in-hand, woman looking back
  couple_walk: {
    viewBox: '0 0 300 400',
    paths: [
      // Female head looking back
      'M104 166 C104 148 128 148 130 166 C130 182 122 190 116 190 C108 190 102 180 104 166 Z',
      // Female dress silhouette
      'M98 194 L134 196 L150 296 L78 294 Z',
      'M98 296 L92 344',
      'M128 296 L132 344',
      // Male head
      'M176 150 C176 132 204 132 206 152 C206 168 196 176 190 176 C182 176 176 166 176 150 Z',
      // Male shirt & pants
      'M162 184 L222 186 L228 276 L160 276 Z',
      'M168 276 L170 342',
      'M208 276 L216 340',
      // Holding hands center cue
      'M134 222 L156 266 L172 252',
    ],
    anchors: [{ cx: 156, cy: 262, r: 4 }],
    guides: ['M0 346 L300 346'],
  },

  // Matches group_friends.jpg: 4 friends standing shoulder-to-shoulder laughing
  group_friends: {
    viewBox: '0 0 300 400',
    paths: [
      // Person 1 (far left)
      'M44 168 C44 148 72 148 74 168 C74 186 64 194 58 194 C50 194 44 182 44 168 Z',
      'M30 202 L88 202 L92 318 L24 318 Z',
      'M34 318 L34 396',
      'M78 318 L78 396',
      // Person 2 (mid left)
      'M96 184 C96 166 122 166 124 184 C124 200 114 208 110 208 C102 208 96 198 96 184 Z',
      'M92 216 L138 216 L142 326 L88 326 Z',
      'M100 326 L100 396',
      'M132 326 L132 396',
      // Person 3 (mid right)
      'M164 180 C164 162 190 162 192 180 C192 196 182 204 178 204 C170 204 164 194 164 180 Z',
      'M154 212 L206 212 L208 320 L152 320 Z',
      'M162 320 L162 396',
      'M196 320 L196 396',
      // Person 4 (far right)
      'M218 164 C218 144 248 144 250 164 C250 182 240 190 234 190 C226 190 218 180 218 164 Z',
      'M210 200 L272 200 L274 318 L208 318 Z',
      'M218 318 L218 396',
      'M260 318 L260 396',
    ],
    anchors: [
      { cx: 59, cy: 170, r: 2.5 },
      { cx: 110, cy: 186, r: 2.5 },
      { cx: 178, cy: 182, r: 2.5 },
      { cx: 234, cy: 166, r: 2.5 },
    ],
    guides: ['M18 176 L282 176'],
  },

  // Matches family_park.jpg: parents flanking smiling toddler on picnic blanket
  family_park: {
    viewBox: '0 0 300 400',
    paths: [
      // Mom (left)
      'M74 152 C74 128 112 128 114 154 C116 176 102 188 94 188 C82 188 74 172 74 152 Z',
      'M56 198 C24 218 12 256 10 318 L112 318 L124 236',
      // Dad (right)
      'M178 134 C180 108 220 110 222 138 C224 162 208 176 198 176 C186 176 176 158 178 134 Z',
      'M172 192 C218 188 264 212 284 268 L288 332 L174 328',
      // Toddler center
      'M128 214 C128 192 166 192 168 216 C170 236 156 246 148 246 C136 246 128 234 128 214 Z',
      'M122 256 C106 284 106 314 122 336 L176 336 C188 312 186 280 172 256',
      // Picnic blanket front arc
      'M16 344 Q150 326 288 352',
    ],
    anchors: [{ cx: 148, cy: 218, r: 3.5 }],
    guides: ['M148 100 L148 370'],
  },

  // Extra reusable artistic presets for additional catalog variations
  female_hair_tuck: {
    viewBox: '0 0 300 400',
    paths: [
      'M122 110 C122 76 178 76 180 112 C182 142 166 160 150 160 C134 160 120 138 122 110 Z',
      'M122 172 C88 184 68 218 64 282 L60 368',
      'M178 172 C214 184 234 220 238 286 L242 368',
      'M192 224 L220 168 L184 114',
    ],
    anchors: [{ cx: 150, cy: 116, r: 3 }],
    guides: ['M40 116 L260 116'],
  },
  female_over_shoulder: {
    viewBox: '0 0 300 400',
    paths: [
      'M118 118 C118 88 168 88 172 118 C174 146 158 162 146 162 C130 162 116 142 118 118 Z',
      'M108 176 C142 162 188 178 206 218 L218 356',
      'M108 176 C84 204 76 248 78 356',
      'M162 212 L198 286',
    ],
    anchors: [{ cx: 142, cy: 122, r: 3 }],
    guides: ['M142 60 L142 370'],
  },
  female_sit_steps: {
    viewBox: '0 0 300 400',
    paths: [
      'M136 96 C136 74 168 74 170 98 C170 118 160 126 152 126 C142 126 134 114 136 96 Z',
      'M124 136 L180 136 L186 226 L118 226 Z',
      'M124 226 L88 272 L122 368',
      'M178 226 L216 266 L182 356',
      'M20 288 L280 288',
      'M20 342 L280 342',
    ],
    anchors: [{ cx: 152, cy: 100, r: 3 }],
    guides: ['M20 288 L280 288'],
  },
  female_flower_hold: {
    viewBox: '0 0 300 400',
    paths: [
      'M126 112 C126 82 174 82 178 114 C180 140 166 156 152 156 C136 156 124 136 126 112 Z',
      'M118 170 C90 186 74 224 72 308 L70 388',
      'M184 170 C212 186 228 224 230 308 L232 388',
      'M112 252 Q152 214 192 252 Q152 292 112 252 Z',
    ],
    anchors: [{ cx: 152, cy: 116, r: 3 }],
    guides: ['M152 60 L152 380'],
  },
  male_cross_arms: {
    viewBox: '0 0 300 400',
    paths: [
      'M126 106 C126 74 174 74 176 108 C178 136 164 152 152 152 C138 152 124 132 126 106 Z',
      'M126 160 L78 188 L72 268 L96 294 L204 294 L228 268 L222 188 L174 160',
      'M84 252 L212 266',
      'M88 278 L216 250',
      'M98 294 L94 392',
      'M202 294 L206 392',
    ],
    anchors: [{ cx: 152, cy: 110, r: 3 }],
    guides: ['M152 60 L152 385'],
  },
  male_look_away: {
    viewBox: '0 0 300 400',
    paths: [
      'M128 112 C128 80 176 80 178 114 C180 142 164 158 152 158 C138 158 126 138 128 112 Z',
      'M132 166 L86 196 L78 360',
      'M172 166 L218 198 L226 360',
      'M114 282 L152 316',
    ],
    anchors: [{ cx: 162, cy: 116, r: 3 }],
    guides: ['M30 116 L270 116'],
  },
  couple_back_hug: {
    viewBox: '0 0 300 400',
    paths: [
      'M112 146 C112 120 152 120 154 148 C154 170 142 182 132 182 C120 182 110 168 112 146 Z',
      'M154 126 C154 98 198 98 200 128 C200 152 188 166 176 166 C164 166 154 150 154 126 Z',
      'M90 198 C66 226 60 282 62 382',
      'M208 186 C236 218 242 282 240 382',
      'M216 254 Q146 286 84 268',
    ],
    anchors: [{ cx: 154, cy: 138, r: 3.5 }],
    guides: ['M154 70 L154 380'],
  },
  group_v_line: {
    viewBox: '0 0 300 400',
    paths: [
      'M128 164 C128 142 166 142 168 166 C168 184 158 194 148 194 C136 194 128 182 128 164 Z',
      'M62 188 C62 168 96 168 98 188 C98 204 88 212 80 212 C70 212 62 202 62 188 Z',
      'M202 188 C202 168 236 168 238 188 C238 204 228 212 220 212 C210 212 202 202 202 188 Z',
      'M118 206 L178 206 L186 380 L110 380 Z',
      'M44 224 L106 224 L108 380 L38 380 Z',
      'M194 224 L256 224 L262 380 L192 380 Z',
    ],
    anchors: [
      { cx: 148, cy: 168, r: 3 },
      { cx: 80, cy: 190, r: 2.5 },
      { cx: 220, cy: 190, r: 2.5 },
    ],
    guides: ['M30 190 L148 152 L270 190'],
  },
};
