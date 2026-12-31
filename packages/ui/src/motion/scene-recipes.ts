import { BOTH, IN, OUT } from "./easing.ts";
import type { Recipe } from "./engine.ts";

export const sceneRecipes = {
  "carregar-jogar": {
    torre: {
      at: 0,
      pivot: [0.5, 1],
      keys: [
        [0, {}, OUT],
        [110, { sx: 1.12, sy: 0.84 }, OUT],
        [300, { y: -14, sx: 0.95, sy: 1.06 }, IN],
        [470, { sx: 1.14, sy: 0.82 }, OUT],
        [620, {}],
      ],
    },
    rei: {
      at: 260,
      pivot: [0.5, 1],
      keys: [
        [0, {}, OUT],
        [110, { sx: 1.12, sy: 0.84 }, OUT],
        [300, { y: -14, sx: 0.95, sy: 1.06 }, IN],
        [470, { sx: 1.14, sy: 0.82 }, OUT],
        [620, {}],
      ],
    },
    peao: {
      at: 520,
      pivot: [0.5, 1],
      keys: [
        [0, {}, OUT],
        [110, { sx: 1.12, sy: 0.84 }, OUT],
        [300, { y: -14, sx: 0.95, sy: 1.06 }, IN],
        [470, { sx: 1.14, sy: 0.82 }, OUT],
        [620, {}],
      ],
    },
    casa1: {
      at: 450,
      pivot: [0.5, 0.5],
      keys: [
        [0, { o: 0 }],
        [60, { o: 1 }],
        [260, { o: 1 }, OUT],
        [560, { o: 0 }],
      ],
    },
    casa2: {
      at: 710,
      pivot: [0.5, 0.5],
      keys: [
        [0, { o: 0 }],
        [60, { o: 1 }],
        [260, { o: 1 }, OUT],
        [560, { o: 0 }],
      ],
    },
    casa3: {
      at: 970,
      pivot: [0.5, 0.5],
      keys: [
        [0, { o: 0 }],
        [60, { o: 1 }],
        [260, { o: 1 }, OUT],
        [560, { o: 0 }],
      ],
    },
  },
  "carregar-historico": {
    ficha1: {
      pivot: { x: 48, y: 83 },
      keys: [
        [0, {}, BOTH],
        [380, { r: 16 }],
        [620, { r: 16 }, OUT],
        [1000, { r: -5 }, BOTH],
        [1160, {}],
      ],
    },
    ficha3: {
      pivot: { x: 48, y: 83 },
      keys: [
        [0, {}, BOTH],
        [380, { r: -16 }],
        [620, { r: -16 }, OUT],
        [1000, { r: 5 }, BOTH],
        [1160, {}],
      ],
    },
    ficha2: {
      at: 340,
      pivot: [0.5, 1],
      keys: [
        [0, {}, OUT],
        [120, { sy: 0.95, sx: 1.03 }, OUT],
        [320, { y: -4 }, IN],
        [480, {}],
      ],
    },
  },
  "carregar-mestres": {
    pagina: {
      pivot: [0, 0.5],
      keys: [
        [0, {}, IN],
        [420, { sx: 0, y: -3 }, OUT],
        [900, { sx: -1 }],
      ],
    },
    marcador: {
      at: 300,
      pivot: [0.5, 0],
      keys: [
        [0, {}, OUT],
        [220, { r: 5 }, BOTH],
        [440, { r: -3 }, BOTH],
        [640, {}],
      ],
    },
  },
  "carregar-perfil": {
    arco: {
      pivot: { x: 48, y: 48 },
      keys: [
        [0, {}, BOTH],
        [1200, { r: 360 }],
      ],
    },
    peao: {
      at: 420,
      pivot: [0.5, 1],
      keys: [
        [0, {}, OUT],
        [110, { sx: 1.12, sy: 0.84 }, OUT],
        [300, { y: -5, sx: 0.95, sy: 1.06 }, IN],
        [470, { sx: 1.14, sy: 0.82 }, OUT],
        [620, {}],
      ],
    },
  },
  "carregar-ranking": {
    bloco1: {
      pivot: [0.5, 1],
      keys: [
        [0, {}, BOTH],
        [260, { sy: 0.35 }, OUT],
        [640, { sy: 1.06 }, BOTH],
        [800, {}],
      ],
    },
    bloco2: {
      at: 90,
      pivot: [0.5, 1],
      keys: [
        [0, {}, BOTH],
        [260, { sy: 0.35 }, OUT],
        [700, { sy: 1.06 }, BOTH],
        [860, {}],
      ],
    },
    bloco3: {
      at: 180,
      pivot: [0.5, 1],
      keys: [
        [0, {}, BOTH],
        [260, { sy: 0.35 }, OUT],
        [600, { sy: 1.06 }, BOTH],
        [760, {}],
      ],
    },
    peao: {
      at: 90,
      pivot: [0.5, 1],
      keys: [
        [0, {}, BOTH],
        [260, { y: 27, sy: 0.9 }, OUT],
        [660, { y: -11, sy: 1.06 }, IN],
        [860, { sx: 1.1, sy: 0.86 }, OUT],
        [1000, {}],
      ],
    },
  },
  "carregar-feedback": {
    carta: {
      pivot: [0.5, 0.5],
      keys: [
        [0, {}, BOTH],
        [300, { y: -4, r: -3 }, BOTH],
        [640, { y: 2, r: 2 }, BOTH],
        [900, {}],
      ],
    },
    linhas: {
      pivot: [1, 0.5],
      keys: [
        [0, {}, IN],
        [260, { x: -12, o: 0 }],
        [280, { x: 12, sx: 0.4, o: 0 }, OUT],
        [620, { x: -2 }, BOTH],
        [900, {}],
      ],
    },
  },
  "vazio-inicio": {
    torre: {
      pivot: [0.5, 1],
      keys: [
        [0, {}, BOTH],
        [900, { sx: 1.02, sy: 0.97 }, BOTH],
        [1800, {}],
      ],
    },
    lua: {
      pivot: [0.5, 0.5],
      keys: [
        [0, {}, BOTH],
        [600, { r: -9 }, BOTH],
        [1200, { r: 6 }, BOTH],
        [1800, {}],
      ],
    },
    z1: {
      pivot: [0.5, 0.5],
      keys: [
        [0, {}, IN],
        [250, { o: 0 }],
        [300, { x: -8, y: 9, s: 0.5, o: 0 }, OUT],
        [1000, {}],
      ],
    },
    z2: {
      at: 250,
      pivot: [0.5, 0.5],
      keys: [
        [0, {}, IN],
        [250, { o: 0 }],
        [300, { x: -8, y: 11, s: 0.4, o: 0 }, OUT],
        [1100, {}],
      ],
    },
  },
  "vazio-jogar": {
    botao1: {
      pivot: [0.5, 1],
      keys: [
        [0, {}, OUT],
        [120, { y: 4 }, OUT],
        [320, {}],
      ],
    },
    botao2: {
      at: 60,
      pivot: [0.5, 1],
      keys: [
        [0, {}, OUT],
        [180, { y: -4 }, BOTH],
        [420, { y: 1 }, BOTH],
        [560, {}],
      ],
    },
    relogio: {
      pivot: [0.5, 1],
      keys: [
        [0, {}, OUT],
        [120, { sx: 1.02, sy: 0.96 }, OUT],
        [320, {}],
      ],
    },
    ponteiro2: {
      at: 160,
      pivot: { x: 66, y: 62 },
      keys: [
        [0, {}, BOTH],
        [900, { r: 372 }, OUT],
        [1080, { r: 360 }],
      ],
    },
  },
  "vazio-historico": {
    ficha: {
      pivot: [0.5, 1],
      keys: [
        [0, {}, OUT],
        [160, { y: 8 }, OUT],
        [480, { y: -9, r: -4 }, BOTH],
        [820, { y: -4, r: 4 }, BOTH],
        [1150, {}],
      ],
    },
    caixa: {
      at: 60,
      pivot: [0.5, 1],
      keys: [
        [0, {}, OUT],
        [120, { sx: 1.03, sy: 0.93 }, OUT],
        [380, {}],
      ],
    },
  },
  "vazio-mestres": {
    livros: {
      pivot: [0.5, 1],
      keys: [
        [0, {}, OUT],
        [120, { sx: 1.03, sy: 0.93 }, OUT],
        [360, {}],
        [560, {}, OUT],
        [640, { sx: 1.03, sy: 0.95 }, OUT],
        [820, {}],
      ],
    },
    chapeu: {
      pivot: [0.5, 0.5],
      keys: [
        [0, {}, OUT],
        [120, { y: 2 }, OUT],
        [380, { y: -13, r: -8 }, IN],
        [580, { y: 2, r: 2 }, OUT],
        [740, {}],
      ],
    },
    franja: {
      pivot: { x: 76, y: 38 },
      keys: [
        [0, {}, OUT],
        [120, { y: 2 }, OUT],
        [380, { y: -9, x: -2, r: 26 }, IN],
        [580, { y: 2, r: -24 }, OUT],
        [780, { r: 12 }, BOTH],
        [1000, {}],
      ],
    },
  },
  "vazio-perfil": {
    cracha: {
      pivot: { x: 48, y: 4 },
      keys: [
        [0, {}, OUT],
        [260, { r: -8 }, BOTH],
        [620, { r: 6 }, BOTH],
        [960, { r: -3 }, BOTH],
        [1250, {}],
      ],
    },
    duvida: {
      pivot: { x: 48, y: 4 },
      keys: [
        [0, {}, OUT],
        [260, { r: -8 }, BOTH],
        [620, { r: 6 }, BOTH],
        [960, { r: -3 }, BOTH],
        [1250, {}],
      ],
    },
  },
  "vazio-ranking": {
    bandeira: {
      pivot: [0, 1],
      keys: [
        [0, {}, OUT],
        [220, { r: -9 }, BOTH],
        [520, { r: 8 }, BOTH],
        [820, { r: -4 }, BOTH],
        [1100, {}],
      ],
    },
    bloco2: {
      at: 0,
      pivot: [0.5, 1],
      keys: [
        [0, {}, OUT],
        [140, { sy: 0.96 }, OUT],
        [380, {}],
      ],
    },
  },
  "erro-inicio": {
    esquerda: {
      pivot: [0.5, 0.5],
      keys: [
        [0, {}, BOTH],
        [260, { x: 7 }],
        [340, { x: 7 }, OUT],
        [520, { x: -5 }, BOTH],
        [760, {}],
      ],
    },
    direita: {
      pivot: [0.5, 0.5],
      keys: [
        [0, {}, BOTH],
        [260, { x: -7 }],
        [340, { x: -7 }, OUT],
        [520, { x: 5 }, BOTH],
        [760, {}],
      ],
    },
    faisca: {
      pivot: [0.5, 0.5],
      keys: [
        [0, {}, IN],
        [120, { s: 0.4, o: 0 }],
        [320, { s: 0.4, o: 0 }, OUT],
        [460, { s: 1.25 }, BOTH],
        [700, {}],
      ],
    },
  },
  "erro-jogar": {
    rei: {
      pivot: { x: 26, y: 83 },
      keys: [
        [0, {}, BOTH],
        [300, { r: -26 }, IN],
        [560, { r: 1 }, OUT],
        [700, { r: -6 }, IN],
        [840, {}],
      ],
    },
    aviso: {
      at: 520,
      pivot: [0.5, 0.5],
      keys: [
        [0, {}, OUT],
        [120, { s: 0.5 }, OUT],
        [330, { s: 1.22 }, BOTH],
        [500, {}],
      ],
    },
  },
  "erro-historico": {
    metade1: {
      pivot: [0.5, 1],
      keys: [
        [0, {}, BOTH],
        [260, { x: 3 }],
        [330, { x: 3 }, OUT],
        [520, { x: -4, r: -5 }, BOTH],
        [800, {}],
      ],
    },
    metade2: {
      pivot: [0.5, 1],
      keys: [
        [0, {}, BOTH],
        [260, { x: -3 }],
        [330, { x: -3 }, OUT],
        [520, { x: 4, r: 5 }, BOTH],
        [800, {}],
      ],
    },
    aviso: {
      at: 420,
      pivot: [0.5, 0.5],
      keys: [
        [0, {}, OUT],
        [120, { s: 0.5 }, OUT],
        [330, { s: 1.22 }, BOTH],
        [500, {}],
      ],
    },
  },
  "erro-mestres": {
    folha: {
      pivot: [0.5, 0.5],
      keys: [
        [0, {}, IN],
        [240, { y: 14, r: -16 }, OUT],
        [560, { y: -7, r: 9 }, BOTH],
        [900, {}],
      ],
    },
    aviso: {
      at: 500,
      pivot: [0.5, 0.5],
      keys: [
        [0, {}, OUT],
        [120, { s: 0.5 }, OUT],
        [330, { s: 1.22 }, BOTH],
        [500, {}],
      ],
    },
  },
  "erro-perfil": {
    ponta: {
      pivot: [0.5, 0.5],
      keys: [
        [0, {}, BOTH],
        [240, { x: 4, r: -8 }, IN],
        [360, { x: -5, r: 10 }, OUT],
        [620, {}],
      ],
    },
    cabo: {
      pivot: [0.5, 0.5],
      keys: [
        [0, {}, BOTH],
        [240, { x: -4, r: 8 }, IN],
        [360, { x: 5, y: -5, r: -12 }, OUT],
        [620, {}],
      ],
    },
    aviso: {
      at: 340,
      pivot: [0.5, 0.5],
      keys: [
        [0, {}, OUT],
        [120, { s: 0.5 }, OUT],
        [330, { s: 1.22 }, BOTH],
        [500, {}],
      ],
    },
  },
  "erro-ranking": {
    taca: {
      pivot: [0.5, 1],
      keys: [
        [0, {}, OUT],
        [120, { r: -6 }, BOTH],
        [270, { r: 6 }, BOTH],
        [420, { r: -4 }, BOTH],
        [600, {}],
      ],
    },
    aviso: {
      at: 380,
      pivot: [0.5, 0.5],
      keys: [
        [0, {}, OUT],
        [120, { s: 0.5 }, OUT],
        [330, { s: 1.22 }, BOTH],
        [500, {}],
      ],
    },
  },
  "erro-feedback": {
    carta: {
      pivot: [0.5, 1],
      keys: [
        [0, {}, IN],
        [220, { x: 16, y: -14, r: 9 }, OUT],
        [480, { x: -4, r: -4 }, BOTH],
        [700, {}],
      ],
    },
    aviso: {
      at: 420,
      pivot: [0.5, 0.5],
      keys: [
        [0, {}, OUT],
        [120, { s: 0.5 }, OUT],
        [330, { s: 1.22 }, BOTH],
        [500, {}],
      ],
    },
  },
  "erro-usuario": {
    lupa: {
      pivot: [0.5, 0.5],
      keys: [
        [0, {}, BOTH],
        [360, { x: -22, y: 3 }, BOTH],
        [760, { x: 4, y: -5 }, BOTH],
        [1020, {}],
      ],
    },
    peao: {
      at: 700,
      pivot: [0.5, 1],
      keys: [
        [0, {}, OUT],
        [110, { sx: 1.12, sy: 0.84 }, OUT],
        [300, { y: -4, sx: 0.95, sy: 1.06 }, IN],
        [470, { sx: 1.14, sy: 0.82 }, OUT],
        [620, {}],
      ],
    },
  },
  "erro-casa": {
    peao: {
      pivot: [0.5, 1],
      keys: [
        [0, {}, BOTH],
        [240, { x: 9, r: 12 }, BOTH],
        [420, { x: 9, r: 18 }, OUT],
        [640, { x: -3, r: -6 }, BOTH],
        [840, {}],
      ],
    },
  },
} satisfies Record<string, Recipe>;
