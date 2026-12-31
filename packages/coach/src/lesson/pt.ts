import type { Piece } from "../moment.ts";
import type { LessonText } from "./text.ts";
import { upperFirst } from "./text.ts";

const THE: Record<Piece, string> = {
  b: "o bispo",
  k: "o rei",
  n: "o cavalo",
  p: "o peão",
  q: "a dama",
  r: "a torre",
};
const YOUR: Record<Piece, string> = {
  b: "seu bispo",
  k: "seu rei",
  n: "seu cavalo",
  p: "seu peão",
  q: "sua dama",
  r: "sua torre",
};

export const PORTUGUESE: LessonText = {
  attacksTogether: (by, targets) =>
    `${upperFirst(THE[by])} dele ataca ${targets.map((piece) => YOUR[piece]).join(" e ")} ao mesmo tempo.`,
  badTrade: (square) => `A troca em ${square} termina com você perdendo material.`,
  capturesTheirs: (piece) => `Você captura ${THE[piece]} dele.`,
  capturesYours: (piece, square) =>
    `Ele captura ${YOUR[piece]} em ${square} e fica com material a mais.`,
  castled: () => "fez o roque",
  defends: (by, square) => `Agora ${THE[by]} também defende ${square}.`,
  hadMate: (moves) =>
    moves === 1 ? "Você tinha xeque-mate neste lance." : `Você tinha mate em ${moves} lances.`,
  isMate: "É xeque-mate.",
  leavesDanger: (piece) => `${upperFirst(THE[piece])} sai do perigo.`,
  matesYou: (moves) =>
    moves === 1 ? "Ele dá xeque-mate no próximo lance." : `Ele força o mate em ${moves} lances.`,
  moved: (_, piece, square) => `moveu ${THE[piece]} para ${square}`,
  took: (_, piece, square) => `capturou ${THE[piece]} em ${square}`,
  topics: {
    chances: {
      question: "Tem alguma peça dele sem defesa?",
      rule: "Antes de jogar, procure peças dele sem defesa.",
      title: "Aproveitar a chance",
    },
    forks: {
      question: "Onde uma peça dele atacaria duas suas?",
      rule: "Cuidado com casas de onde ele ataca duas peças.",
      title: "Ataque duplo",
    },
    mates: {
      question: "Tem algum xeque que decide a partida?",
      rule: "Olhe todos os xeques, os seus e os dele.",
      title: "Xeque-mate",
    },
    safety: {
      question: "Que peça sua fica sem defesa?",
      rule: "Depois do seu lance, todas as peças estão defendidas?",
      title: "Peças seguras",
    },
    threats: {
      question: "O que o último lance dele ameaça?",
      rule: "Antes de jogar: o que o lance dele ataca?",
      title: "Ver a ameaça",
    },
    trades: {
      question: "Quem sai ganhando nessa troca?",
      rule: "Conte as peças antes de trocar.",
      title: "Contar a troca",
    },
  },
  wasLoose: (piece, square) =>
    `${upperFirst(THE[piece])} dele em ${square} estava sem defesa suficiente.`,
};
