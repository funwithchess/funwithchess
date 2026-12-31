import { APP_NAME } from "@chess/coach/name";
import type { LegalText } from "../page.tsx";

export const privacy: LegalText = {
  intro:
    "We keep as little as the site needs to work. There are no ads, we do not sell data and we do not use tools that follow you around the internet.",
  sections: [
    {
      paragraphs: [
        "Your lessons, your Chess.com username, the game with a coach and the last game you pasted stay only in your browser. If you clear the browser's data, they are gone.",
        "Your public games are requested directly from Chess.com by your browser. Chess.com receives this request as it receives any visit.",
      ],
      title: "Without an account",
    },
    {
      paragraphs: [
        "We keep your email, an invented nickname, your lessons, the games you have already reviewed and the Chess.com username you entered. This takes your lessons to other devices.",
        "If you sign in with Google or GitHub, they give us your email and a confirmation of who you are. We do not keep your name or your photo.",
      ],
      title: "With an account",
    },
    {
      paragraphs: [
        "It starts turned off. If you join, the other participants only see your nickname, your piece, how many lessons you remembered in the week and whether you went up or down. We use your Chess.com rating to compare people of a similar level, without showing it to anyone.",
      ],
      title: "Ranking",
    },
    {
      paragraphs: [
        "The analysis runs on your device. If it is slow, the game of a lesson goes to our server, which keeps the moves and the result of the analysis, without the players' names.",
      ],
      title: "Analysis of the games",
    },
    {
      paragraphs: [
        "We only keep the subject and the text, with no link to your account. Avoid writing personal data in the message.",
      ],
      title: "Feedback",
    },
    {
      paragraphs: [
        "We only use cookies for you to sign in and stay signed in. To prevent abuse, we count requests for up to one hour with a code made from your internet address.",
        "Companies that host the site and deliver emails process technical data on our behalf.",
      ],
      title: "Cookies and security",
    },
    {
      paragraphs: [
        "You can see, correct and delete your data, as guaranteed by the LGPD, the Brazilian data protection law. In Profile, “Delete my account” immediately removes your account, your lessons and your place in the ranking.",
      ],
      title: "Your rights",
    },
  ],
  title: "Privacy",
};

export const terms: LegalText = {
  intro: `${APP_NAME} is an open and free project for learning from your own games.`,
  sections: [
    {
      paragraphs: [
        "Use the site to learn and have fun. Do not try to bring the service down, get into someone else's account or get around the usage limits.",
        "Do not use the analyses during a game in progress. That is cheating and breaks the rules of Chess.com.",
      ],
      title: "Use",
    },
    {
      paragraphs: [
        "You look after the access to your email, which is the key to your account. If you are under 12, ask a parent or guardian to create the account.",
      ],
      title: "Your account",
    },
    {
      paragraphs: [
        "The lessons are made by programs and can be wrong. The site is offered as it is, with no guarantee that it will always work or that your rating will improve.",
      ],
      title: "No guarantees",
    },
    {
      paragraphs: [
        "The code uses the AGPL-3.0 licence: you can use it, study it and change it, as long as you share the changes under the same licence.",
        "The coaches are fictional characters inspired by historical players. The project is not affiliated with Chess.com, nor with the players or their families.",
      ],
      title: "Code and characters",
    },
    {
      paragraphs: [
        "We may change the site and these terms. If the change is important, we will say so on the site itself. You can delete your account whenever you want. Brazilian law applies.",
      ],
      title: "Changes",
    },
  ],
  title: "Terms of use",
};
