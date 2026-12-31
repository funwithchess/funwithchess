import type { Piece } from "../moment.ts";
import type { LessonText } from "./text.ts";
import { upperFirst } from "./text.ts";

const THE: Record<Piece, string> = {
  b: "el alfil",
  k: "el rey",
  n: "el caballo",
  p: "el peón",
  q: "la dama",
  r: "la torre",
};
const NAMES: Record<Piece, string> = {
  b: "alfil",
  k: "rey",
  n: "caballo",
  p: "peón",
  q: "dama",
  r: "torre",
};

export const SPANISH: LessonText = {
  attacksTogether: (by, targets) =>
    `${upperFirst(THE[by])} rival ataca ${targets.map((piece) => `tu ${NAMES[piece]}`).join(" y ")} al mismo tiempo.`,
  badTrade: (square) => `El cambio en ${square} termina con pérdida de material para ti.`,
  capturesTheirs: (piece) => `Capturas ${THE[piece]} rival.`,
  capturesYours: (piece, square) =>
    `Tu rival captura tu ${NAMES[piece]} en ${square} y queda con más material.`,
  castled: (who) => (who === "you" ? "enrocaste" : "enrocó"),
  defends: (by, square) => `Ahora ${THE[by]} también defiende ${square}.`,
  hadMate: (moves) =>
    moves === 1 ? "Tenías jaque mate en esta jugada." : `Tenías mate en ${moves} jugadas.`,
  isMate: "Es jaque mate.",
  leavesDanger: (piece) => `${upperFirst(THE[piece])} sale del peligro.`,
  matesYou: (moves) =>
    moves === 1
      ? "Tu rival da jaque mate en la próxima jugada."
      : `Tu rival fuerza el mate en ${moves} jugadas.`,
  moved: (who, piece, square) => `${who === "you" ? "moviste" : "movió"} ${THE[piece]} a ${square}`,
  took: (who, piece, square) =>
    `${who === "you" ? "capturaste" : "capturó"} ${THE[piece]} en ${square}`,
  topics: {
    chances: {
      question: "¿Hay alguna pieza rival sin defensa?",
      rule: "Antes de jugar, busca piezas rivales sin defensa.",
      title: "Aprovechar la ocasión",
    },
    forks: {
      question: "¿Dónde atacaría una pieza rival a dos tuyas?",
      rule: "Cuidado con las casillas desde donde el rival ataca dos piezas.",
      title: "Ataque doble",
    },
    mates: {
      question: "¿Hay algún jaque que decide la partida?",
      rule: "Mira todos los jaques, los tuyos y los del rival.",
      title: "Jaque mate",
    },
    safety: {
      question: "¿Qué pieza tuya queda sin defensa?",
      rule: "Después de tu jugada, ¿están defendidas todas las piezas?",
      title: "Piezas seguras",
    },
    threats: {
      question: "¿Qué amenaza la última jugada del rival?",
      rule: "Antes de jugar: ¿qué ataca la jugada del rival?",
      title: "Ver la amenaza",
    },
    trades: {
      question: "¿Quién sale ganando en este cambio?",
      rule: "Cuenta las piezas antes de cambiar.",
      title: "Contar el cambio",
    },
  },
  wasLoose: (piece, square) =>
    `${upperFirst(THE[piece])} rival en ${square} no tenía defensa suficiente.`,
};
