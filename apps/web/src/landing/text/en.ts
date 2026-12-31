import { APP_NAME } from "@chess/coach/name";
import type { LandingText } from "./pt.ts";

export const text: LandingText = {
  answers: [
    {
      answer: "Yes. The code is open and the project does not exist to make money.",
      question: `Is ${APP_NAME} free?`,
    },
    {
      answer:
        "No. Enter your Chess.com username and see your first lesson. What you learn is kept in this browser. An account is optional and takes your lessons to other devices.",
      question: "Do I need an account?",
    },
    {
      answer:
        "For people who know the rules and play for fun. The lessons are about what decides those games most often: undefended pieces, threats and trades.",
      question: "What level is it for?",
    },
    {
      answer: "A few minutes for each lesson. You come back whenever you want.",
      question: "How long does it take?",
    },
    {
      answer:
        "A regular analysis shows the best move. Here you try first, and then understand the idea in simple words.",
      question: "How is it different from a regular analysis?",
    },
    {
      answer: "No. We only use the username to read your public games.",
      question: "Do you ask for my Chess.com password?",
    },
  ],
  coaches: {
    subjects: {
      capablanca: "Trading pieces",
      lasker: "Threats and double attacks",
      menchik: "Undefended pieces",
      morphy: "Checkmates and missed chances",
    },
    text: "Fictional characters, inspired by great players of history.",
    title: "Four coaches, one subject each",
  },
  community: {
    idea: "Send an idea",
    see: "See on GitHub",
    text: "Do you code, translate, play or just have an idea? Every bit of help counts.",
    title: "An open project, made by a community",
  },
  fits: {
    no: [
      "You train for professional tournaments",
      "You are looking for advanced opening theory",
      "You only want the computer's evaluation",
    ],
    noTitle: "Maybe not if",
    title: "Made for people who play for fun",
    yes: [
      "You play online and repeat the same mistakes",
      "You have a few minutes a day",
      "You want to learn to think before you move",
    ],
    yesTitle: "It is for you if",
  },
  footer: {
    credits: [
      "Inspired by Chesskit. Analysis by ",
      ", under GPL-3.0. Pieces by Cburnett. Flags from flag-icons. Typeface Schibsted Grotesk.",
    ],
    independent: "An independent project, not affiliated with Chess.com.",
    label: "Footer",
    licence: "Code under the AGPL-3.0 licence.",
    privacy: "Privacy",
    tagline: "Learn chess for fun, one lesson at a time.",
    terms: "Terms",
  },
  github: "Code on GitHub",
  head: {
    description:
      "Free and open source. Enter your Chess.com username and understand, in a few minutes, the move that decided your game.",
    picture: "Chess board with a pawn marked as a blunder",
    title: `${APP_NAME}: get better at chess with your own games`,
  },
  hero: {
    board:
      "Example: Black pushed the pawn to h6, a blunder. The white knight on g5 was already threatening f7.",
    button: "See my games",
    example: "your-username",
    label: "Your Chess.com username",
    note: "No sign-up. Free and open source.",
    rule: "3 to 25 letters or numbers",
    text: "Every game becomes a short lesson, explained in a simple way. For people who play for fun.",
    title: "Get better at chess with your own games",
  },
  languages: "Language",
  menu: "Main",
  method: {
    principles: [
      {
        text: "Looking for the move yourself teaches more than only reading the analysis.",
        title: "Try before you see the answer",
      },
      {
        text: "Seeing the position again on separate days sticks better than studying it all at once.",
        title: "Review on the right day",
      },
      {
        text: "At most three moments per game. If you miss a day, you lose nothing.",
        title: "Few ideas at a time",
      },
    ],
    study: "Read about the study by Dunlosky and others",
    text: "Practising by trying and spacing out the review are the two most useful of ten techniques assessed in a scientific review from 2013.",
    title: "A light method, without a heavy routine",
  },
  open: "Open",
  places: {
    coaches: "The coaches",
    how: "How it works",
    method: "The method",
    questions: "Questions",
  },
  questions: "Frequent questions",
  skip: "Skip to the content",
  steps: {
    after: "Black castled. Now the king and the rook defend f7.",
    before: "The same position before the mistake, with Black to move.",
    remember: {
      text: "The position comes back tomorrow, in 3, in 7 and in 21 days, until the idea stays with you.",
      title: "Remember",
    },
    returns: ["Tomorrow", "In 3 days", "In 7 days", "In 21 days"],
    think: {
      text: "We stop your game at the moment that changed everything. What would you play?",
      title: "Think",
    },
    understand: {
      text: "A coach shows you on the board why that move is better.",
      title: "Understand",
    },
  },
};
