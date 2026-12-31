import { APP_NAME } from "@chess/coach/name";
import type { LegalText } from "../page.tsx";

export const privacy: LegalText = {
  intro:
    "Guardamos lo mínimo para que el sitio funcione. No hay anuncios, no vendemos datos y no usamos herramientas que te siguen por internet.",
  sections: [
    {
      paragraphs: [
        "Tus lecciones, tu usuario de Chess.com, la partida con un maestro y la última partida que pegaste se quedan solo en tu navegador. Si borras los datos del navegador, desaparecen.",
        "Tu navegador pide tus partidas públicas directamente a Chess.com. Chess.com recibe ese pedido como recibe cualquier visita.",
      ],
      title: "Sin cuenta",
    },
    {
      paragraphs: [
        "Guardamos tu correo, un apodo inventado, tus lecciones, las partidas que ya revisaste y el usuario de Chess.com que escribiste. Eso lleva tus lecciones a otros dispositivos.",
        "Si entras con Google o GitHub, recibimos de ellos el correo y la confirmación de quién eres. No guardamos tu nombre ni tu foto.",
      ],
      title: "Con cuenta",
    },
    {
      paragraphs: [
        "Empieza desactivado. Si participas, los demás participantes solo ven tu apodo, tu pieza, cuántas lecciones recordaste en la semana y si subiste o bajaste. Usamos tu puntuación en Chess.com para comparar personas de nivel parecido, sin mostrarla a nadie.",
      ],
      title: "Ranking",
    },
    {
      paragraphs: [
        "El análisis se hace en tu dispositivo. Si es lento, la partida de una lección va a nuestro servidor, que guarda las jugadas y el resultado del análisis, sin el nombre de los jugadores.",
      ],
      title: "Análisis de las partidas",
    },
    {
      paragraphs: [
        "Guardamos solo el asunto y el texto, sin relación con tu cuenta. Evita escribir datos personales en el mensaje.",
      ],
      title: "Opiniones",
    },
    {
      paragraphs: [
        "Usamos cookies solo para que entres y sigas conectado. Para evitar abusos, contamos pedidos durante una hora como máximo con un código creado a partir de tu dirección de internet.",
        "Las empresas que alojan el sitio y entregan los correos procesan datos técnicos en nuestro nombre.",
      ],
      title: "Cookies y seguridad",
    },
    {
      paragraphs: [
        "Puedes ver, corregir y borrar tus datos, como garantiza la LGPD, la ley brasileña de protección de datos. En Perfil, “Borrar mi cuenta” elimina al momento tu cuenta, tus lecciones y tu participación en el ranking.",
      ],
      title: "Tus derechos",
    },
  ],
  title: "Privacidad",
};

export const terms: LegalText = {
  intro: `${APP_NAME} es un proyecto abierto y gratuito para aprender con tus propias partidas.`,
  sections: [
    {
      paragraphs: [
        "Usa el sitio para aprender y divertirte. No intentes tumbar el servicio, entrar en la cuenta de otra persona ni saltarte los límites de uso.",
        "No uses los análisis durante una partida en curso. Eso es trampa y rompe las reglas de Chess.com.",
      ],
      title: "Uso",
    },
    {
      paragraphs: [
        "Tú cuidas el acceso a tu correo, que es la llave de tu cuenta. Si tienes menos de 12 años, pide a un responsable que cree la cuenta.",
      ],
      title: "Tu cuenta",
    },
    {
      paragraphs: [
        "Las lecciones las hacen programas y pueden equivocarse. El sitio se ofrece tal como está, sin garantía de que funcione siempre ni de que mejore tu puntuación.",
      ],
      title: "Sin garantías",
    },
    {
      paragraphs: [
        "El código usa la licencia AGPL-3.0: puedes usarlo, estudiarlo y cambiarlo, siempre que compartas los cambios con la misma licencia.",
        "Los maestros son personajes ficticios inspirados en jugadores históricos. El proyecto no tiene vínculo con Chess.com ni con los jugadores o sus familias.",
      ],
      title: "Código y personajes",
    },
    {
      paragraphs: [
        "Podemos cambiar el sitio y estos términos. Si el cambio es importante, lo avisaremos en el propio sitio. Puedes borrar tu cuenta cuando quieras. Se aplica la ley brasileña.",
      ],
      title: "Cambios",
    },
  ],
  title: "Términos de uso",
};
