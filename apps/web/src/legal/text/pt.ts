import { APP_NAME } from "@chess/coach/name";
import type { LegalText } from "../page.tsx";

export const privacy: LegalText = {
  intro:
    "Guardamos o mínimo para o site funcionar. Não há anúncios, não vendemos dados e não usamos ferramentas que seguem você pela internet.",
  sections: [
    {
      paragraphs: [
        "Suas lições, seu usuário do Chess.com, a partida com um mestre e a última partida que você colou ficam só no seu navegador. Se você limpar os dados do navegador, eles somem.",
        "Suas partidas públicas são pedidas direto ao Chess.com pelo seu navegador. O Chess.com recebe esse pedido como recebe qualquer visita.",
      ],
      title: "Sem conta",
    },
    {
      paragraphs: [
        "Guardamos seu e-mail, um apelido inventado, suas lições, as partidas que você já reviu e o usuário do Chess.com que você digitou. Isso leva suas lições para outros aparelhos.",
        "Se você entrar com Google ou GitHub, recebemos deles o e-mail e a confirmação de quem você é. Não guardamos seu nome nem sua foto.",
      ],
      title: "Com conta",
    },
    {
      paragraphs: [
        "Ele começa desligado. Se você participar, os outros participantes veem só seu apelido, sua peça, quantas lições você lembrou na semana e se você subiu ou desceu. Usamos sua pontuação no Chess.com para comparar pessoas de nível parecido, sem mostrar a ninguém.",
      ],
      title: "Ranking",
    },
    {
      paragraphs: [
        "A análise roda no seu aparelho. Se ele for lento, a partida de uma lição vai para o nosso servidor, que guarda os lances e o resultado da análise, sem o nome dos jogadores.",
      ],
      title: "Análise das partidas",
    },
    {
      paragraphs: [
        "Guardamos só o assunto e o texto, sem ligação com sua conta. Evite escrever dados pessoais na mensagem.",
      ],
      title: "Feedback",
    },
    {
      paragraphs: [
        "Usamos cookies só para você entrar e continuar conectado. Para evitar abuso, contamos pedidos por até uma hora com um código criado a partir do seu endereço de internet.",
        "Empresas que hospedam o site e entregam e-mails processam dados técnicos em nosso nome.",
      ],
      title: "Cookies e segurança",
    },
    {
      paragraphs: [
        "Você pode ver, corrigir e apagar seus dados, como garante a LGPD. Em Perfil, “Apagar minha conta” remove na hora sua conta, suas lições e sua participação no ranking.",
      ],
      title: "Seus direitos",
    },
  ],
  title: "Privacidade",
};

export const terms: LegalText = {
  intro: `O ${APP_NAME} é um projeto aberto e gratuito para aprender com suas próprias partidas.`,
  sections: [
    {
      paragraphs: [
        "Use o site para aprender e se divertir. Não tente derrubar o serviço, entrar na conta de outra pessoa ou burlar os limites de uso.",
        "Não use as análises durante uma partida em andamento. Isso é trapaça e quebra as regras do Chess.com.",
      ],
      title: "Uso",
    },
    {
      paragraphs: [
        "Você cuida do acesso ao seu e-mail, que é a chave da sua conta. Se tiver menos de 12 anos, peça a um responsável para criar a conta.",
      ],
      title: "Sua conta",
    },
    {
      paragraphs: [
        "As lições são feitas por programas e podem errar. O site é oferecido como está, sem garantia de funcionar sempre ou de melhorar sua pontuação.",
      ],
      title: "Sem garantias",
    },
    {
      paragraphs: [
        "O código usa a licença AGPL-3.0: você pode usar, estudar e mudar, desde que compartilhe as mudanças com a mesma licença.",
        "Os mestres são personagens fictícios inspirados em jogadores históricos. O projeto não tem vínculo com o Chess.com nem com os jogadores ou suas famílias.",
      ],
      title: "Código e personagens",
    },
    {
      paragraphs: [
        "Podemos mudar o site e estes termos. Se a mudança for importante, avisaremos no próprio site. Você pode apagar sua conta quando quiser. Vale a lei brasileira.",
      ],
      title: "Mudanças",
    },
  ],
  title: "Termos de uso",
};
