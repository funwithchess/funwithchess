import { APP_NAME } from "@chess/coach/name";

/** The landing page. The other languages must have the same keys. */
export const text = {
  answers: [
    {
      answer: "Sim. O código é aberto e o projeto não existe para ganhar dinheiro.",
      question: `O ${APP_NAME} é grátis?`,
    },
    {
      answer:
        "Não. Digite seu usuário do Chess.com e veja a primeira lição. O que você aprende fica guardado neste navegador. A conta é opcional e leva suas lições para outros aparelhos.",
      question: "Preciso criar uma conta?",
    },
    {
      answer:
        "Para quem já sabe as regras e joga por diversão. As lições tratam do que mais decide essas partidas: peças sem defesa, ameaças e trocas.",
      question: "Para qual nível é?",
    },
    {
      answer: "Poucos minutos por lição. Você volta quando quiser.",
      question: "Quanto tempo leva?",
    },
    {
      answer:
        "A análise comum mostra o melhor lance. Aqui você tenta primeiro e depois entende a ideia em palavras simples.",
      question: "O que muda em relação a uma análise comum?",
    },
    {
      answer: "Não. Usamos só o nome de usuário para ler suas partidas públicas.",
      question: "Vocês pedem a senha do meu Chess.com?",
    },
  ],
  coaches: {
    subjects: {
      capablanca: "Trocas de peças",
      lasker: "Ameaças e ataques duplos",
      menchik: "Peças sem defesa",
      morphy: "Mates e chances perdidas",
    },
    text: "Personagens fictícios, inspirados em grandes jogadores da história.",
    title: "Quatro mestres, um assunto cada",
  },
  community: {
    idea: "Enviar uma ideia",
    see: "Ver no GitHub",
    text: "Programa, traduz, joga ou só teve uma ideia? Toda ajuda conta.",
    title: "Um projeto aberto, feito em comunidade",
  },
  fits: {
    no: [
      "Treina para torneios profissionais",
      "Procura teoria avançada de aberturas",
      "Quer só a avaliação do computador",
    ],
    noTitle: "Talvez não seja se",
    title: "Feito para quem joga por diversão",
    yes: [
      "Joga online e repete os mesmos erros",
      "Tem poucos minutos por dia",
      "Quer aprender a pensar antes de mover",
    ],
    yesTitle: "É para você se",
  },
  footer: {
    credits: [
      "Inspirado no Chesskit. Análise do ",
      ", sob a GPL-3.0. Peças de Cburnett. Bandeiras do flag-icons. Letra Schibsted Grotesk.",
    ],
    independent: "Projeto independente, sem vínculo com o Chess.com.",
    label: "Rodapé",
    licence: "Código sob a licença AGPL-3.0.",
    privacy: "Privacidade",
    tagline: "Xadrez por diversão, uma lição de cada vez.",
    terms: "Termos",
  },
  github: "Código no GitHub",
  head: {
    description:
      "Grátis e de código aberto. Digite seu usuário do Chess.com e entenda, em poucos minutos, o lance que decidiu sua partida.",
    picture: "Tabuleiro de xadrez com um peão marcado como erro grave",
    title: `${APP_NAME}: evolua no xadrez com suas próprias partidas`,
  },
  hero: {
    board:
      "Exemplo: as pretas avançaram o peão para h6, um erro grave. O cavalo branco em g5 já ameaçava f7.",
    button: "Ver minhas partidas",
    example: "seu-usuario",
    label: "Seu usuário no Chess.com",
    note: "Sem cadastro. Grátis e de código aberto.",
    rule: "De 3 a 25 letras ou números",
    text: "Cada partida vira uma lição curta, explicada de um jeito simples. Para quem joga por diversão.",
    title: "Evolua no xadrez com as suas próprias partidas",
  },
  languages: "Idioma",
  menu: "Principal",
  method: {
    principles: [
      {
        text: "Procurar o lance sozinho ensina mais do que só ler a análise.",
        title: "Tente antes de ver a resposta",
      },
      {
        text: "Rever a posição em dias separados fixa mais do que estudar tudo de uma vez.",
        title: "Reveja no dia certo",
      },
      {
        text: "No máximo três momentos por partida. Se faltar um dia, você não perde nada.",
        title: "Poucas ideias por vez",
      },
    ],
    study: "Ler sobre o estudo de Dunlosky e outros",
    text: "Praticar tentando e espaçar a revisão são as duas técnicas mais úteis entre dez avaliadas em uma revisão científica de 2013.",
    title: "Um método leve, sem rotina pesada",
  },
  open: "Abrir",
  places: {
    coaches: "Os mestres",
    how: "Como funciona",
    method: "O método",
    questions: "Perguntas",
  },
  questions: "Perguntas frequentes",
  skip: "Pular para o conteúdo",
  steps: {
    after: "As pretas fizeram o roque. Agora o rei e a torre defendem f7.",
    before: "A mesma posição antes do erro, com as pretas para jogar.",
    remember: {
      text: "A posição volta amanhã, em 3, em 7 e em 21 dias, até a ideia ficar com você.",
      title: "Lembre",
    },
    returns: ["Amanhã", "Em 3 dias", "Em 7 dias", "Em 21 dias"],
    think: {
      text: "Paramos sua partida no momento que mudou tudo. O que você jogaria?",
      title: "Pense",
    },
    understand: {
      text: "Um mestre mostra no tabuleiro por que aquele lance é melhor.",
      title: "Entenda",
    },
  },
};

export type LandingText = typeof text;
