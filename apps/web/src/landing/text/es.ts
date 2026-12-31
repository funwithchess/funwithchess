import { APP_NAME } from "@chess/coach/name";
import type { LandingText } from "./pt.ts";

export const text: LandingText = {
  answers: [
    {
      answer: "Sí. El código es abierto y el proyecto no existe para ganar dinero.",
      question: `¿${APP_NAME} es gratis?`,
    },
    {
      answer:
        "No. Escribe tu usuario de Chess.com y mira tu primera lección. Lo que aprendes se guarda en este navegador. La cuenta es opcional y lleva tus lecciones a otros dispositivos.",
      question: "¿Necesito crear una cuenta?",
    },
    {
      answer:
        "Para quien ya sabe las reglas y juega por diversión. Las lecciones tratan de lo que más decide esas partidas: piezas sin defensa, amenazas y cambios.",
      question: "¿Para qué nivel es?",
    },
    {
      answer: "Pocos minutos por lección. Vuelves cuando quieras.",
      question: "¿Cuánto tiempo lleva?",
    },
    {
      answer:
        "Un análisis común muestra la mejor jugada. Aquí lo intentas primero y después entiendes la idea con palabras simples.",
      question: "¿En qué se diferencia de un análisis común?",
    },
    {
      answer: "No. Solo usamos el nombre de usuario para leer tus partidas públicas.",
      question: "¿Piden la contraseña de mi Chess.com?",
    },
  ],
  coaches: {
    subjects: {
      capablanca: "Cambios de piezas",
      lasker: "Amenazas y ataques dobles",
      menchik: "Piezas sin defensa",
      morphy: "Mates y ocasiones perdidas",
    },
    text: "Personajes ficticios, inspirados en grandes jugadores de la historia.",
    title: "Cuatro maestros, un tema cada uno",
  },
  community: {
    idea: "Enviar una idea",
    see: "Ver en GitHub",
    text: "¿Programas, traduces, juegas o solo tuviste una idea? Toda ayuda cuenta.",
    title: "Un proyecto abierto, hecho en comunidad",
  },
  fits: {
    no: [
      "Entrenas para torneos profesionales",
      "Buscas teoría avanzada de aperturas",
      "Solo quieres la evaluación de la computadora",
    ],
    noTitle: "Quizás no si",
    title: "Hecho para quien juega por diversión",
    yes: [
      "Juegas en línea y repites los mismos errores",
      "Tienes pocos minutos al día",
      "Quieres aprender a pensar antes de mover",
    ],
    yesTitle: "Es para ti si",
  },
  footer: {
    credits: [
      "Inspirado en Chesskit. Análisis de ",
      ", bajo la GPL-3.0. Piezas de Cburnett. Banderas de flag-icons. Tipografía Schibsted Grotesk.",
    ],
    independent: "Proyecto independiente, sin vínculo con Chess.com.",
    label: "Pie de página",
    licence: "Código bajo la licencia AGPL-3.0.",
    privacy: "Privacidad",
    tagline: "Ajedrez por diversión, una lección a la vez.",
    terms: "Términos",
  },
  github: "Código en GitHub",
  head: {
    description:
      "Gratis y de código abierto. Escribe tu usuario de Chess.com y entiende, en pocos minutos, la jugada que decidió tu partida.",
    picture: "Tablero de ajedrez con un peón marcado como error grave",
    title: `${APP_NAME}: mejora en ajedrez con tus propias partidas`,
  },
  hero: {
    board:
      "Ejemplo: las negras avanzaron el peón a h6, un error grave. El caballo blanco en g5 ya amenazaba f7.",
    button: "Ver mis partidas",
    example: "tu-usuario",
    label: "Tu usuario en Chess.com",
    note: "Sin registro. Gratis y de código abierto.",
    rule: "De 3 a 25 letras o números",
    text: "Cada partida se vuelve una lección corta, explicada de forma simple. Para quien juega por diversión.",
    title: "Mejora en ajedrez con tus propias partidas",
  },
  languages: "Idioma",
  menu: "Principal",
  method: {
    principles: [
      {
        text: "Buscar la jugada por tu cuenta enseña más que solo leer el análisis.",
        title: "Intenta antes de ver la respuesta",
      },
      {
        text: "Repasar la posición en días separados se fija más que estudiar todo de una vez.",
        title: "Repasa en el día justo",
      },
      {
        text: "Como máximo tres momentos por partida. Si faltas un día, no pierdes nada.",
        title: "Pocas ideas a la vez",
      },
    ],
    study: "Leer sobre el estudio de Dunlosky y otros",
    text: "Practicar intentando y espaciar el repaso son las dos técnicas más útiles entre diez evaluadas en una revisión científica de 2013.",
    title: "Un método ligero, sin rutina pesada",
  },
  open: "Abrir",
  places: {
    coaches: "Los maestros",
    how: "Cómo funciona",
    method: "El método",
    questions: "Preguntas",
  },
  questions: "Preguntas frecuentes",
  skip: "Saltar al contenido",
  steps: {
    after: "Las negras enrocaron. Ahora el rey y la torre defienden f7.",
    before: "La misma posición antes del error, con las negras por jugar.",
    remember: {
      text: "La posición vuelve mañana, en 3, en 7 y en 21 días, hasta que la idea se quede contigo.",
      title: "Recuerda",
    },
    returns: ["Mañana", "En 3 días", "En 7 días", "En 21 días"],
    think: {
      text: "Paramos tu partida en el momento que lo cambió todo. ¿Qué jugarías?",
      title: "Piensa",
    },
    understand: {
      text: "Un maestro muestra en el tablero por qué esa jugada es mejor.",
      title: "Entiende",
    },
  },
};
