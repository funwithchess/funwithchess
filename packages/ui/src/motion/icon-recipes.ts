import { BOTH, IN, OUT } from "./easing.ts";
import type { Recipe } from "./engine.ts";

/** Shared by the done and the open step, so they feel like one object. */
const BADGE: Recipe[string] = {
  pivot: [0.5, 0.5],
  keys: [
    [0, {}, OUT],
    [100, { s: 0.82, r: -20 }, OUT],
    [330, { s: 1.12, r: 8 }, BOTH],
    [520, {}],
  ],
};

export const iconRecipes = {
  inicio: {
    tower: {
      pivot: [0.5, 1],
      keys: [
        [0, {}, OUT],
        [110, { sx: 1.08, sy: 0.9 }, OUT],
        [260, { sx: 0.97, sy: 1.05 }, BOTH],
        [420, {}],
      ],
    },
    pawn: {
      at: 130,
      pivot: [0.5, 1],
      keys: [
        [0, {}, OUT],
        [100, { sx: 1.12, sy: 0.82 }, OUT],
        [270, { y: -3.5, sx: 0.94, sy: 1.08 }, IN],
        [420, { sx: 1.12, sy: 0.84 }, OUT],
        [580, {}],
      ],
    },
    flag: {
      at: 60,
      pivot: [0, 1],
      keys: [
        [0, {}, OUT],
        [160, { r: -12 }, BOTH],
        [340, { r: 9 }, BOTH],
        [520, { r: -5 }, BOTH],
        [720, {}],
      ],
    },
  },
  jogar: {
    left: {
      pivot: [0, 1],
      keys: [
        [0, {}, OUT],
        [200, { r: -16 }, IN],
        [330, { r: 5 }, OUT],
        [460, { r: -2 }, BOTH],
        [600, {}],
      ],
    },
    right: {
      pivot: [1, 1],
      keys: [
        [0, {}, OUT],
        [200, { r: 16 }, IN],
        [330, { r: -5 }, OUT],
        [460, { r: 2 }, BOTH],
        [600, {}],
      ],
    },
    spark: {
      pivot: [0.5, 1],
      keys: [
        [0, {}, OUT],
        [120, { s: 0.2, o: 0 }],
        [320, { s: 0.2, o: 0 }, OUT],
        [440, { s: 1.35 }, BOTH],
        [640, {}],
      ],
    },
  },
  historico: {
    arrow: {
      pivot: { x: 24, y: 24 },
      keys: [
        [0, {}, BOTH],
        [160, { r: 14 }, BOTH],
        [760, { r: -372 }, OUT],
        [920, { r: -360 }],
      ],
    },
    hand: {
      at: 60,
      pivot: { x: 24, y: 24 },
      keys: [
        [0, {}, BOTH],
        [780, { r: -368 }, OUT],
        [940, { r: -360 }],
      ],
    },
  },
  mestres: {
    pawn: {
      pivot: [0.5, 1],
      keys: [
        [0, {}, OUT],
        [130, { sx: 1.1, sy: 0.88 }, OUT],
        [260, { sx: 0.96, sy: 1.05 }, BOTH],
        [420, {}],
        [560, {}, OUT],
        [640, { sx: 1.08, sy: 0.92 }, BOTH],
        [780, {}],
      ],
    },
    cap: {
      at: 90,
      keys: [
        [0, {}, OUT],
        [40, { y: 1.5 }, OUT],
        [270, { y: -7, r: -14 }, IN],
        [500, { y: 1, r: 3 }, OUT],
        [620, {}],
      ],
      pivot: [0.5, 0.5],
    },
    tassel: {
      at: 110,
      pivot: [0.5, 0],
      keys: [
        [0, {}, OUT],
        [260, { y: -7, r: 28 }, IN],
        [490, { y: 1, r: -22 }, OUT],
        [680, { r: 12 }, BOTH],
        [860, {}],
      ],
    },
  },
  feedback: {
    bubble: {
      pivot: [0.3, 1],
      keys: [
        [0, {}, OUT],
        [120, { sx: 1.07, sy: 0.9 }, OUT],
        [270, { sx: 0.97, sy: 1.05 }, BOTH],
        [420, {}],
      ],
    },
    dot1: {
      at: 180,
      pivot: [0.5, 0.5],
      keys: [
        [0, {}, OUT],
        [150, { y: -4.5, sy: 1.1 }, IN],
        [280, { y: 0.6, sy: 0.8, sx: 1.15 }, OUT],
        [400, {}],
      ],
    },
    dot2: {
      at: 270,
      pivot: [0.5, 0.5],
      keys: [
        [0, {}, OUT],
        [150, { y: -4.5, sy: 1.1 }, IN],
        [280, { y: 0.6, sy: 0.8, sx: 1.15 }, OUT],
        [400, {}],
      ],
    },
    dot3: {
      at: 360,
      pivot: [0.5, 0.5],
      keys: [
        [0, {}, OUT],
        [150, { y: -4.5, sy: 1.1 }, IN],
        [280, { y: 0.6, sy: 0.8, sx: 1.15 }, OUT],
        [400, {}],
      ],
    },
  },
  perfil: {
    disc: {
      pivot: [0.5, 0.5],
      keys: [
        [0, {}, OUT],
        [130, { s: 0.93 }, OUT],
        [300, { s: 1.04 }, BOTH],
        [440, {}],
      ],
    },
    pawn: {
      pivot: [0.5, 1],
      keys: [
        [0, {}, OUT],
        [130, { sx: 1.1, sy: 0.84 }, OUT],
        [290, { y: -2.5, sx: 0.95, sy: 1.08 }, IN],
        [420, { sx: 1.06, sy: 0.93 }, OUT],
        [560, {}],
      ],
    },
  },
  ajustes: {
    gear: {
      pivot: { x: 24, y: 24 },
      keys: [
        [0, {}, OUT],
        [130, { r: -12 }, BOTH],
        [520, { r: 100 }, OUT],
        [700, { r: 90 }],
      ],
    },
    hub: {
      pivot: { x: 24, y: 24 },
      keys: [
        [0, {}, OUT],
        [160, { s: 0.85 }, BOTH],
        [400, { s: 1.1 }, BOTH],
        [600, {}],
      ],
    },
  },
  ideia: {
    bulb: {
      pivot: [0.5, 1],
      keys: [
        [0, {}, OUT],
        [120, { r: -9 }, BOTH],
        [270, { r: 8 }, BOTH],
        [410, { r: -4 }, BOTH],
        [560, {}],
      ],
    },
    base: {
      pivot: [0.5, 1],
      keys: [
        [0, {}, OUT],
        [120, { r: -5 }, BOTH],
        [270, { r: 4 }, BOTH],
        [560, {}],
      ],
    },
    rays: {
      pivot: [0.5, 1],
      keys: [
        [0, {}, IN],
        [120, { s: 0.7, o: 0 }],
        [260, { s: 0.7, o: 0 }, OUT],
        [430, { s: 1.12 }, BOTH],
        [640, {}],
      ],
    },
  },
  problema: {
    pole: {
      pivot: [0.5, 1],
      keys: [
        [0, {}, OUT],
        [130, { r: -6 }, BOTH],
        [330, { r: 4 }, BOTH],
        [560, {}],
      ],
    },
    cloth: {
      pivot: [0, 0.5],
      keys: [
        [0, {}, OUT],
        [130, { r: -6, k: 9 }, BOTH],
        [310, { r: 4, k: -10, sx: 0.93 }, BOTH],
        [480, { k: 6 }, BOTH],
        [700, {}],
      ],
    },
  },
  gostei: {
    heart: {
      pivot: [0.5, 0.5],
      keys: [
        [0, {}, OUT],
        [120, { s: 1.16 }, BOTH],
        [240, { s: 0.94 }, OUT],
        [360, { s: 1.1 }, BOTH],
        [540, {}],
      ],
    },
    shine: {
      pivot: [0.5, 0.5],
      keys: [
        [0, {}, OUT],
        [120, { s: 1.16, x: -1, y: -1 }, BOTH],
        [240, { s: 0.94 }, OUT],
        [360, { s: 1.1, x: -0.6, y: -0.6 }, BOTH],
        [540, {}],
      ],
    },
  },
  guardar: {
    card: {
      pivot: [0.5, 0.5],
      keys: [
        [0, {}, OUT],
        [220, { y: -9, r: -7 }, IN],
        [400, { y: 3 }, OUT],
        [560, {}],
      ],
    },
    back: {
      pivot: [0.5, 1],
      keys: [
        [0, {}],
        [390, {}, OUT],
        [470, { sx: 1.06, sy: 0.9 }, OUT],
        [600, { sx: 0.98, sy: 1.03 }, BOTH],
        [720, {}],
      ],
    },
    front: {
      pivot: [0.5, 1],
      keys: [
        [0, {}],
        [390, {}, OUT],
        [470, { sx: 1.06, sy: 0.9 }, OUT],
        [600, { sx: 0.98, sy: 1.03 }, BOTH],
        [720, {}],
      ],
    },
  },
  acerto: {
    badge: BADGE,
    check: {
      pivot: [0.5, 0.5],
      keys: [
        [0, {}],
        [90, { d: 1, o: 0 }],
        [110, { d: 0, o: 0 }],
        [200, { d: 0 }, OUT],
        [420, { d: 1, s: 1.08 }, BOTH],
        [560, {}],
      ],
    },
  },
  pendente: { badge: BADGE },
  lembrar: {
    arrows: {
      pivot: { x: 24, y: 24 },
      keys: [
        [0, {}, BOTH],
        [140, { r: -16 }, BOTH],
        [720, { r: 370 }, OUT],
        [880, { r: 360 }],
      ],
    },
    pawn: {
      at: 120,
      pivot: [0.5, 1],
      keys: [
        [0, {}, OUT],
        [120, { sx: 1.14, sy: 0.82 }, OUT],
        [300, { y: -4, sx: 0.92, sy: 1.1 }, IN],
        [460, { sx: 1.12, sy: 0.84 }, OUT],
        [620, {}],
      ],
    },
  },
  carta: {
    flap: {
      pivot: [0.5, 0],
      keys: [
        [0, {}, IN],
        [170, { sy: 0.05 }, OUT],
        [330, { sy: -0.8 }, BOTH],
        [620, { sy: -0.8 }, IN],
        [760, { sy: 0.05 }, OUT],
        [900, {}],
      ],
    },
    seal: {
      pivot: [0.5, 0.5],
      keys: [
        [0, {}, IN],
        [90, { s: 0.3, o: 0 }],
        [880, { s: 1.9, o: 0 }, IN],
        [1020, { s: 0.86 }, OUT],
        [1140, {}],
      ],
    },
    letter: {
      at: 260,
      pivot: [0.5, 1],
      keys: [
        [0, {}, OUT],
        [200, { y: -11 }, BOTH],
        [380, {}],
      ],
    },
    front: {
      at: 960,
      pivot: [0.5, 1],
      keys: [
        [0, {}, OUT],
        [60, { sx: 1.05, sy: 0.94 }, OUT],
        [220, {}],
      ],
    },
  },
  trofeu: {
    base: {
      pivot: [0.5, 1],
      keys: [
        [0, {}, OUT],
        [130, { sx: 1.1, sy: 0.85 }, OUT],
        [300, {}],
      ],
    },
    cup: {
      pivot: [0.5, 1],
      keys: [
        [0, {}, OUT],
        [130, { y: 0.8, sx: 1.08, sy: 0.9 }, OUT],
        [320, { y: -5, sx: 0.96, sy: 1.05 }, IN],
        [500, { y: 0.5, sx: 1.06, sy: 0.94 }, OUT],
        [660, {}],
      ],
    },
    star: {
      at: 60,
      pivot: [0.5, 0.5],
      keys: [
        [0, {}, OUT],
        [260, { y: -5, sx: -1.1, sy: 1.1 }, IN],
        [440, { y: 0.5, sx: 1 }, OUT],
        [600, {}],
      ],
    },
  },
  analise: {
    glass: {
      pivot: [0.5, 0.5],
      keys: [
        [0, {}, BOTH],
        [180, { x: -3, y: -2 }, BOTH],
        [380, { x: 2, y: -3 }, BOTH],
        [580, { x: 2, y: 2 }, BOTH],
        [780, {}],
      ],
    },
    pawn: {
      at: 160,
      pivot: [0.5, 1],
      keys: [
        [0, {}, OUT],
        [200, { s: 1.22 }, BOTH],
        [620, {}],
      ],
    },
  },
  automatico: {
    disc: {
      pivot: { x: 24, y: 24 },
      keys: [
        [0, {}, BOTH],
        [140, { r: -14 }, BOTH],
        [640, { r: 370 }, OUT],
        [800, { r: 360 }],
      ],
    },
  },
  claro: {
    rays: {
      pivot: { x: 24, y: 24 },
      keys: [
        [0, {}, OUT],
        [140, { s: 0.8 }, OUT],
        [420, { s: 1.08, r: 45 }, BOTH],
        [620, { r: 45 }],
      ],
    },
    core: {
      pivot: [0.5, 0.5],
      keys: [
        [0, {}, OUT],
        [140, { s: 1.12 }, OUT],
        [420, { s: 0.95 }, BOTH],
        [620, {}],
      ],
    },
  },
  escuro: {
    moon: {
      pivot: { x: 24, y: 24 },
      keys: [
        [0, {}, BOTH],
        [200, { r: -14 }, BOTH],
        [440, { r: 7 }, BOTH],
        [640, {}],
      ],
    },
    star: {
      at: 180,
      pivot: [0.5, 0.5],
      keys: [
        [0, {}, OUT],
        [160, { s: 0.3 }, OUT],
        [340, { s: 1.3 }, BOTH],
        [520, {}],
      ],
    },
  },
} satisfies Record<string, Recipe>;
