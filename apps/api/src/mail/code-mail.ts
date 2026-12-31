import { APP_NAME } from "@chess/coach/name";
import type { Language } from "@chess/coach";
import type { Mail } from "./provider.ts";

const TEXTS: Record<Language, { how: string; notYou: string; subject: (code: string) => string }> =
  {
    en: {
      how: "Enter it on the site to sign in. It lasts 10 minutes and works only once.",
      notYou: "Was it not you? Ignore this email. Nobody signs in without the code.",
      subject: (code) => `${code} is your code`,
    },
    es: {
      how: "Escríbelo en el sitio para entrar. Dura 10 minutos y solo funciona una vez.",
      notYou: "¿No fuiste tú? Ignora este correo. Nadie entra sin el código.",
      subject: (code) => `${code} es tu código`,
    },
    "pt-BR": {
      how: "Digite no site para entrar. Vale por 10 minutos e só funciona uma vez.",
      notYou: "Não foi você? Ignore este e-mail. Ninguém entra sem o código.",
      subject: (code) => `${code} é seu código`,
    },
  };

/** `code` is six digits made by us, so it needs no escaping. */
export function codeMail(to: string, code: string, language: Language): Mail {
  const spaced = `${code.slice(0, 3)} ${code.slice(3)}`;
  const { how, notYou, subject } = TEXTS[language];
  return {
    html: `<!doctype html><html lang="${language}"><body style="margin:0;padding:32px 16px;background:#f3f4f6;color:#17181c;font-family:system-ui,sans-serif"><div style="max-width:440px;margin:auto;padding:32px;border-radius:16px;background:#fff"><p style="margin:0;font-weight:700">${APP_NAME}</p><p style="margin:24px 0;font-size:40px;font-weight:700;letter-spacing:4px">${spaced}</p><p>${how}</p><p style="color:#5e626c">${notYou}</p></div></body></html>`,
    subject: subject(spaced),
    text: `${spaced}\n\n${how}\n\n${notYou}`,
    to,
  };
}
