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
  // Seated leaning on elbow by cafe window, warm relaxed portrait
  female_coffee_table: {
    viewBox: '0 0 300 400',
    paths: [
      'M132 114 C132 84 180 82 184 116 C186 144 170 160 156 160 C140 160 130 142 132 114 Z',
      'M128 106 C112 132 110 172 118 206',
      'M184 106 C198 134 202 168 196 204',
      'M138 164 C104 176 80 198 76 238 L96 318',
      'M176 164 C210 178 232 204 236 250 L214 322',
      // Elbow propped near chin
      'M96 318 L120 264 L136 164',
      // Coffee cup on table
      'M166 292 L208 292 L202 338 L172 338 Z',
      'M22 336 L278 326',
    ],
    anchors: [{ cx: 156, cy: 120, r: 3 }],
    guides: ['M30 120 L270 120'],
  },
  // Ao dai standing softly holding a folded paper fan at chest height
  female_aodai_fan: {
    viewBox: '0 0 300 400',
    paths: [
      'M128 104 C128 72 174 72 176 104 C178 132 164 148 152 148 C138 148 126 132 128 104 Z',
      'M140 150 L140 168 L164 168 L164 150',
      'M140 168 C112 180 100 206 98 250 L94 388',
      'M164 168 C192 180 204 206 204 250 L208 388',
      // Arms holding fan
      'M106 202 L122 252 L152 246',
      'M198 202 L182 250 L160 246',
      // Open paper fan silhouette
      'M122 248 Q152 192 194 232 L158 262 Z',
    ],
    anchors: [{ cx: 152, cy: 108, r: 3 }],
    guides: ['M152 54 L152 385'],
  },
  // Dynamic joyful mid-air jump with arms lifted wide
  female_jump_joy: {
    viewBox: '0 0 300 400',
    paths: [
      'M134 78 C134 56 168 56 170 78 C170 98 158 108 150 108 C140 108 132 96 134 78 Z',
      // Raised arms V-shape
      'M130 120 L86 78 L66 56',
      'M172 120 L216 78 L236 56',
      // Torso & flared skirt
      'M130 118 L174 118 L184 198 L118 198 Z',
      'M118 198 C98 228 92 250 90 264 L214 264 C208 242 200 220 184 198',
      // Bent joyful jump legs
      'M124 264 L96 312 L134 328',
      'M176 264 L208 308 L182 342',
    ],
    anchors: [{ cx: 150, cy: 82, r: 3 }],
    guides: ['M30 374 L270 374'],
  },
  // Subtle half-body mirror selfie pose holding phone at chest level
  female_mirror_selfie: {
    viewBox: '0 0 300 400',
    paths: [
      'M122 108 C122 76 172 76 176 110 C178 138 162 154 148 154 C134 154 120 136 122 108 Z',
      'M118 164 C88 180 74 218 72 302 L72 386',
      'M176 164 C208 182 224 218 224 302 L222 386',
      // Arm holding phone up
      'M198 244 L178 176',
      // Phone rectangle
      'M158 148 L194 148 L194 214 L158 214 Z',
      // Casual opposite hand on hip
      'M98 232 L116 296',
    ],
    anchors: [{ cx: 148, cy: 112, r: 3 }],
    guides: ['M148 56 L148 380'],
  },
  // Male candid street stride with hands in pockets
  male_pocket_walk: {
    viewBox: '0 0 300 400',
    paths: [
      'M128 84 C128 58 168 58 170 86 C172 110 158 124 148 124 C136 124 126 108 128 84 Z',
      // Shoulders & jacket
      'M124 134 L82 156 L78 232 L106 254 L194 254 L222 232 L218 156 L172 134',
      // Hands tucked into pockets
      'M86 218 L112 246',
      'M214 218 L188 246',
      // Mid-stride legs
      'M114 254 L94 374 L118 382',
      'M184 254 L212 366 L190 382',
    ],
    anchors: [{ cx: 148, cy: 88, r: 3 }],
    guides: ['M30 382 L270 382'],
  },
  // Male seated side-view lifting coffee cup near window
  male_window_sip: {
    viewBox: '0 0 300 400',
    paths: [
      'M116 112 C116 80 166 80 168 114 C170 142 154 158 140 158 C126 158 114 140 116 112 Z',
      'M114 168 C84 186 72 222 72 340',
      'M168 168 C202 186 216 220 218 338',
      // Hand lifting cup near chin
      'M188 246 L176 168',
      'M158 148 L194 148 L190 190 L162 190 Z',
      // Window frame cue
      'M246 36 L246 340',
      'M22 336 L278 336',
    ],
    anchors: [{ cx: 146, cy: 116, r: 3 }],
    guides: ['M246 36 L246 340'],
  },
  // Male travel shot: wearing backpack looking over shoulder at landscape
  male_backpack_view: {
    viewBox: '0 0 300 400',
    paths: [
      'M132 96 C132 68 172 68 174 98 C176 122 162 136 150 136 C138 136 130 120 132 96 Z',
      // Shoulders
      'M126 146 L84 168 L78 278',
      'M176 146 L216 168 L222 278',
      // Backpack silhouette
      'M106 166 C106 152 196 152 196 166 L202 272 C202 288 100 288 100 272 Z',
      // Legs standing overlooking scenery
      'M112 288 L104 384',
      'M186 288 L196 384',
    ],
    anchors: [{ cx: 162, cy: 100, r: 3 }],
    guides: ['M0 192 L300 192'],
  },
  // Couple close-up cheek-to-cheek smile (square 1:1 friendly)
  couple_cheek_smile: {
    viewBox: '0 0 300 400',
    paths: [
      // Left head
      'M74 168 C74 128 138 128 142 170 C144 206 124 228 106 228 C88 228 72 204 74 168 Z',
      // Right head leaning slightly closer
      'M150 156 C150 116 218 116 222 158 C224 194 204 218 184 218 C166 218 148 192 150 156 Z',
      // Shoulders meeting
      'M58 262 C80 238 124 238 148 258',
      'M148 258 C176 232 222 232 246 258',
      'M58 262 L48 364',
      'M246 258 L256 364',
    ],
    anchors: [
      { cx: 108, cy: 172, r: 3 },
      { cx: 184, cy: 160, r: 3 },
    ],
    guides: ['M30 166 L270 166'],
  },
  // Couple holding arms up together forming a heart frame
  couple_frame_heart: {
    viewBox: '0 0 300 400',
    paths: [
      // Left person head & outer arm
      'M62 154 C62 128 102 128 104 156 C106 178 92 190 82 190 C70 190 60 176 62 154 Z',
      'M58 202 L48 378',
      'M108 202 L114 378',
      // Right person head & outer arm
      'M194 150 C194 124 236 124 238 152 C240 174 226 186 216 186 C204 186 192 172 194 150 Z',
      'M186 198 L184 378',
      'M242 198 L252 378',
      // Center heart gesture between them
      'M150 132 C134 108 108 122 114 148 C120 172 150 196 150 196 C150 196 180 172 186 148 C192 122 166 108 150 132 Z',
    ],
    anchors: [{ cx: 150, cy: 154, r: 3.5 }],
    guides: ['M150 64 L150 380'],
  },
  // Family lifting happy child slightly upward in park
  family_lift_kid: {
    viewBox: '0 0 300 400',
    paths: [
      // Child elevated center
      'M128 104 C128 80 168 80 170 106 C170 124 160 134 148 134 C138 134 128 122 128 104 Z',
      'M126 142 L172 142 L178 212 L122 212 Z',
      // Parent left head & body
      'M46 156 C46 130 88 130 90 158 C92 180 78 192 68 192 C56 192 46 178 46 156 Z',
      'M34 206 L104 206 L108 380 L30 380 Z',
      // Parent right head & body
      'M208 156 C208 130 250 130 252 158 C254 180 240 192 230 192 C218 192 208 178 208 156 Z',
      'M194 206 L264 206 L268 380 L190 380 Z',
      // Supporting arms lifting child
      'M98 228 L128 186',
      'M200 228 L172 186',
    ],
    anchors: [{ cx: 148, cy: 108, r: 3.5 }],
    guides: ['M30 156 L270 156'],
  },
  // Tết: Female standing gracefully beside a blossoming apricot/peach branch
  tet_female_mai: {
    viewBox: '0 0 300 400',
    paths: [
      'M154 104 C154 74 198 74 200 106 C202 132 188 148 176 148 C162 148 152 130 154 104 Z',
      'M162 152 L162 170 L188 170 L188 152',
      'M162 170 C136 184 126 212 124 258 L120 388',
      'M188 170 C214 184 226 212 226 258 L230 388',
      // Hand gently reaching toward blossom branch
      'M138 212 L106 176 L88 152',
      // Blossom branch diagonal cue
      'M20 74 Q82 118 118 192',
      'M64 114 L92 92',
      'M44 134 L72 152',
      // Small flower circles via simple diamonds
      'M86 144 L94 152 L86 160 L78 152 Z',
      'M56 102 L64 110 L56 118 L48 110 Z',
    ],
    anchors: [{ cx: 174, cy: 108, r: 3 }],
    guides: ['M174 58 L174 385'],
  },
  // Tết: Female smiling portrait holding lucky red envelope (lì xì) near cheek
  tet_female_red_envelope: {
    viewBox: '0 0 300 400',
    paths: [
      'M122 108 C122 76 174 76 178 110 C180 138 164 154 150 154 C134 154 120 136 122 108 Z',
      'M118 168 C88 184 74 222 72 308 L70 386',
      'M180 168 C210 184 226 222 226 308 L228 386',
      // Hand raising red envelope near chest/cheek
      'M198 258 L184 198',
      // Red envelope rectangle (lì xì)
      'M158 176 L204 176 L204 242 L158 242 Z',
      'M158 194 Q181 208 204 194',
      // Opposite gentle hand
      'M106 238 L126 276 L158 264',
    ],
    anchors: [{ cx: 150, cy: 114, r: 3 }],
    guides: ['M30 114 L270 114'],
  },
  // Tết: Female ao dai with conical hat (nón lá) resting over shoulder
  tet_female_conical_hat: {
    viewBox: '0 0 300 400',
    paths: [
      // Conical hat brim behind head
      'M74 114 L152 46 L230 114 Z',
      // Head
      'M130 114 C130 88 172 88 174 116 C176 140 162 154 150 154 C136 154 128 138 130 114 Z',
      // Ao dai silhouette
      'M138 156 L138 174 L164 174 L164 156',
      'M138 174 C112 186 102 214 100 264 L96 388',
      'M164 174 C190 186 202 214 202 264 L206 388',
      // Hand lifted holding brim
      'M104 218 L86 164 L92 118',
      'M194 224 L184 294',
    ],
    anchors: [{ cx: 150, cy: 118, r: 3 }],
    guides: ['M152 40 L152 385'],
  },
  // Tết: Female holding a glowing round red lantern at dusk
  tet_female_lantern: {
    viewBox: '0 0 300 400',
    paths: [
      'M118 106 C118 76 162 76 164 108 C166 134 152 148 140 148 C126 148 116 132 118 106 Z',
      'M116 160 C92 178 82 212 80 264 L78 386',
      'M164 160 C188 178 198 210 200 262 L202 386',
      // Arm holding lantern string up
      'M190 212 L226 166 L226 196',
      // Round lantern & tassel
      'M196 226 C196 196 256 196 256 226 C256 256 196 256 196 226 Z',
      'M212 198 L240 198',
      'M214 252 L238 252',
      'M226 254 L226 296',
    ],
    anchors: [
      { cx: 140, cy: 112, r: 3 },
      { cx: 226, cy: 226, r: 2.5 },
    ],
    guides: ['M226 150 L226 300'],
  },
  // Tết: Male traditional ao dai standing poised with relaxed clasped hands
  tet_male_aodai: {
    viewBox: '0 0 300 400',
    paths: [
      'M128 96 C128 66 174 66 176 98 C178 124 164 138 152 138 C138 138 126 122 128 96 Z',
      // Standing collar & tailored shoulders
      'M138 140 L138 158 L166 158 L166 140',
      'M138 158 L86 180 L80 262 L92 388',
      'M166 158 L216 180 L222 262 L210 388',
      // Arms meeting cleanly at waist
      'M92 238 L138 266 L166 266 L210 238',
      // Center seam of male ao dai
      'M152 158 L152 252',
    ],
    anchors: [{ cx: 152, cy: 100, r: 3 }],
    guides: ['M152 52 L152 388'],
  },
  // Tết: Male seated enjoying morning tea with teapot cue
  tet_male_tea: {
    viewBox: '0 0 300 400',
    paths: [
      'M122 110 C122 80 170 80 172 112 C174 138 160 154 146 154 C132 154 120 136 122 110 Z',
      'M118 164 C88 180 76 218 76 326',
      'M172 164 C202 180 216 216 216 326',
      // Teacup raised at chest
      'M166 244 L198 244 L194 274 L170 274 Z',
      // Teapot on table
      'M96 292 C96 276 140 276 140 292 L138 320 L98 320 Z',
      'M22 324 L278 324',
    ],
    anchors: [{ cx: 146, cy: 114, r: 3 }],
    guides: ['M22 324 L278 324'],
  },
  // Tết: Couple clasping hands in traditional New Year greeting (Chúc Tết)
  tet_couple_greeting: {
    viewBox: '0 0 300 400',
    paths: [
      // Left person
      'M74 126 C74 96 118 96 120 128 C122 152 108 164 96 164 C84 164 72 148 74 126 Z',
      'M62 178 C46 196 42 238 42 382',
      'M128 178 C144 198 148 238 148 382',
      'M66 236 L98 256 L124 236',
      // Right person
      'M180 120 C180 90 226 90 228 122 C230 146 216 160 204 160 C190 160 178 144 180 120 Z',
      'M166 174 C150 194 148 236 148 382',
      'M238 174 C256 196 258 240 258 382',
      'M174 234 L204 254 L232 234',
    ],
    anchors: [
      { cx: 96, cy: 130, r: 3 },
      { cx: 204, cy: 124, r: 3 },
    ],
    guides: ['M150 64 L150 382'],
  },
  // Tết: Couple strolling hand-in-hand along a flower street
  tet_couple_stroll: {
    viewBox: '0 0 300 400',
    paths: [
      // Left person walking
      'M84 102 C84 78 120 78 122 104 C122 126 112 136 102 136 C92 136 82 122 84 102 Z',
      'M82 146 L124 146 L132 276 L74 276 Z',
      'M86 276 L76 376',
      'M118 276 L126 372',
      // Right person walking slightly ahead
      'M176 92 C176 68 214 68 216 94 C216 116 206 128 196 128 C184 128 174 114 176 92 Z',
      'M174 138 L218 138 L226 272 L168 272 Z',
      'M180 272 L170 374',
      'M214 272 L226 378',
      // Joined hands at center
      'M124 202 L150 222 L174 198',
    ],
    anchors: [{ cx: 150, cy: 222, r: 3 }],
    guides: ['M30 378 L270 378'],
  },
  // Tết: Warm family reunion portrait gathered in a balanced triangle
  tet_family_portrait: {
    viewBox: '0 0 300 400',
    paths: [
      // Parent left
      'M56 134 C56 108 94 108 96 136 C98 156 86 168 76 168 C64 168 54 154 56 134 Z',
      'M40 180 L108 180 L114 380 L34 380 Z',
      // Parent right
      'M204 132 C204 106 242 106 244 134 C246 154 234 166 224 166 C212 166 202 152 204 132 Z',
      'M192 178 L260 178 L266 380 L186 380 Z',
      // Child center foreground
      'M130 184 C130 162 166 162 168 186 C168 204 158 214 148 214 C138 214 128 202 130 184 Z',
      'M118 224 L178 224 L184 380 L114 380 Z',
    ],
    anchors: [
      { cx: 76, cy: 138, r: 2.5 },
      { cx: 224, cy: 136, r: 2.5 },
      { cx: 148, cy: 188, r: 3 },
    ],
    guides: ['M30 188 L270 188'],
  },
  // Tết: Group of 3 friends holding up lucky red envelopes toward camera
  tet_group_lixi: {
    viewBox: '0 0 300 400',
    paths: [
      // Three heads
      'M52 140 C52 118 86 118 88 142 C88 160 78 168 70 168 C60 168 50 156 52 140 Z',
      'M132 126 C132 102 168 102 170 128 C170 146 160 156 150 156 C140 156 130 144 132 126 Z',
      'M212 142 C212 120 246 120 248 144 C248 162 238 170 230 170 C220 170 210 158 212 142 Z',
      // Three torsos
      'M34 184 L106 184 L108 380 L30 380 Z',
      'M114 170 L186 170 L188 380 L112 380 Z',
      'M194 184 L266 184 L268 380 L192 380 Z',
      // Three lifted lì xì envelopes
      'M54 214 L84 214 L84 258 L54 258 Z',
      'M134 198 L166 198 L166 246 L134 246 Z',
      'M216 216 L246 216 L246 260 L216 260 Z',
    ],
    anchors: [{ cx: 150, cy: 222, r: 3 }],
    guides: ['M30 226 L270 226'],
  },
};
