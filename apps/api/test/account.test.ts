import type { Moment, Progress } from "@chess/coach";
import { NO_PROGRESS } from "@chess/coach";
import { afterAll, beforeEach, expect, it, vi } from "vitest";
import { startApp } from "./harness.ts";

const DAY = 86_400_000;
const { allow, clientFor, env, mails, request, sendMail, sql, stop } = await startApp(
  "account",
  14,
);

const moment: Moment = {
  accepted: [{ san: "O-O", uci: "e8g8" }],
  best: { san: "O-O", uci: "e8g8" },
  color: "b",
  fen: "r1bqk2r/pppp1ppp/2n2n2/2b1p1N1/2B1P3/3P4/PPP2PPP/RNBQK2R b KQkq - 2 5",
  moveNumber: 5,
  played: { san: "h6", uci: "h7h6" },
  previous: null,
  reason: { kind: "loose", lost: { piece: "p", square: "f7" } },
  remedy: { kind: "other" },
  reply: null,
  threatened: true,
  winAfter: 20,
  winBefore: 50,
};

function withLesson(step: number, due: number, updatedAt: number): Progress {
  const lesson = { id: "l1", moment, recall: { due, step }, savedAt: 1, updatedAt };
  return { ...NO_PROGRESS, lessons: [lesson] };
}

const post = (path: string, body: unknown): Promise<Response> =>
  request(`/api/auth/${path}`, {
    body: JSON.stringify(body),
    headers: {
      "accept-language": "es",
      "content-type": "application/json",
      origin: env.WEB_ORIGIN,
    },
    method: "POST",
  });

async function askCode(email: string): Promise<string> {
  await post("email-otp/send-verification-otp", { email, type: "sign-in" });
  await vi.waitFor(() => {
    expect(mails.at(-1)?.to).toBe(email);
  });
  return mails.at(-1)?.text.slice(0, 7).replace(" ", "") ?? "";
}

async function signIn(email: string) {
  const answer = await post("sign-in/email-otp", { email, otp: await askCode(email) });
  expect(answer.status).toBe(200);
  const cookie = answer.headers.getSetCookie().map((one) => one.split(";")[0]);
  return clientFor(cookie.join("; "));
}

beforeEach(() => {
  mails.length = 0;
});
afterAll(stop);

it("signs in with a code that works once, and keeps no name, photo or address", async () => {
  const code = await askCode("ana@example.com");
  expect(code).toMatch(/^\d{6}$/);
  expect(mails.at(-1)?.subject).toMatch(/es tu código$/);
  const email = "ana@example.com";
  const wrong = await post("sign-in/email-otp", { email, otp: code === "111111" ? "2" : "111111" });
  expect(wrong.status).toBe(400);
  const right = await post("sign-in/email-otp", { email, otp: code });
  expect(right.status).toBe(200);
  expect(right.headers.get("set-cookie")).toMatch(/HttpOnly.*SameSite=Lax/);
  await expect(post("sign-in/email-otp", { email, otp: code })).resolves.toMatchObject({
    status: 400,
  });
  const [row] = await sql`
    select u.name, u.image, s.ip_address, s.user_agent
    from "user" u join session s on s.user_id = u.id where u.email = ${email}`;
  expect(row).toEqual({ image: null, ip_address: null, name: "", user_agent: null });
});

it("keeps personal data behind the session, and the rest of the library closed", async () => {
  const stranger = clientFor();
  await expect(stranger.account.me.query()).resolves.toBeNull();
  await expect(stranger.ranking.week.query({ scope: "similar" })).rejects.toThrow("UNAUTHORIZED");
  await expect(stranger.progress.sync.mutate(NO_PROGRESS)).rejects.toThrow("UNAUTHORIZED");
  await expect(post("sign-up/email", {})).resolves.toMatchObject({ status: 404 });
});

it("limits codes by person and by inbox", async () => {
  allow.mockImplementation((action) => Promise.resolve(action !== "code-email"));
  const answer = await post("email-otp/send-verification-otp", {
    email: "Bia@example.com",
    type: "sign-in",
  });
  expect(answer.status).toBe(429);
  expect(allow).toHaveBeenLastCalledWith("code-email", "bia@example.com");
  expect(mails).toHaveLength(0);
  allow.mockImplementation(() => Promise.resolve(true));
});

it("joins two devices and counts only what was really due", async () => {
  const bia = await signIn("bia@example.com");
  const yesterday = Date.now() - DAY;
  await bia.progress.sync.mutate(withLesson(0, yesterday, 1));
  await bia.account.setRanked.mutate({ isRanked: true, rating: 900 });
  await expect(bia.ranking.week.query({ scope: "similar" })).resolves.toEqual([]);

  const ahead = withLesson(1, Date.now() + 3 * DAY, 2);
  await bia.progress.sync.mutate(ahead);
  await bia.progress.sync.mutate(ahead);
  // Saying it again before it is due adds nothing.
  await bia.progress.sync.mutate(withLesson(2, Date.now() + 7 * DAY, 3));
  const player = await bia.account.me.query();
  await expect(bia.ranking.week.query({ scope: "similar" })).resolves.toEqual([
    {
      isYou: true,
      moved: null,
      nickname: player?.nickname,
      piece: player?.piece,
      place: 1,
      remembered: 1,
      rememberedToday: 1,
    },
  ]);

  const old = await bia.progress.sync.mutate(withLesson(0, yesterday, 1));
  expect(old.lessons[0]?.recall.step).toBe(2);
});

it("shows others only while the person takes part", async () => {
  const caio = await signIn("caio@example.com");
  await expect(caio.ranking.week.query({ scope: "similar" })).resolves.toMatchObject([
    { isYou: false, place: 1 },
  ]);
  await caio.account.setRanked.mutate({ isRanked: true, rating: 1500 });
  await expect(caio.ranking.week.query({ scope: "similar" })).resolves.toEqual([]);
  await expect(caio.ranking.week.query({ scope: "all" })).resolves.toMatchObject([{ place: 1 }]);
  await caio.account.setRanked.mutate({ isRanked: true, rating: 1000 });
  const bia = await signIn("bia@example.com");
  await bia.account.setRanked.mutate({ isRanked: false, rating: 900 });
  await expect(caio.ranking.week.query({ scope: "similar" })).resolves.toEqual([]);
});

it("shows who climbed since yesterday", async () => {
  // The week starts on Monday, so the day before must still be inside it.
  const [{ hours }] = await sql<[{ hours: number }]>`
    select extract(epoch from now() - date_trunc('week', now() at time zone 'America/Sao_Paulo')
      at time zone 'America/Sao_Paulo')::int / 3600 as hours`;
  const dora = await signIn("dora@example.com");
  const eva = await signIn("eva@example.com");
  await dora.account.setRanked.mutate({ isRanked: true, rating: 2000 });
  await eva.account.setRanked.mutate({ isRanked: true, rating: 2000 });
  const remember = (email: string, lessonId: string, hoursAgo: number) => sql`
    insert into remembered (user_id, lesson_id, at)
    select id, ${lessonId}, now() - ${hoursAgo} * interval '1 hour' from "user" where email = ${email}`;
  const old = hours > 25 ? 25 : 0;
  await remember("dora@example.com", "a", old);
  await remember("dora@example.com", "b", old);
  await remember("eva@example.com", "a", old);
  await remember("eva@example.com", "b", 0);
  await remember("eva@example.com", "c", 0);
  const isLate = old > 0;
  await expect(eva.ranking.week.query({ scope: "similar" })).resolves.toMatchObject([
    { isYou: true, moved: isLate ? 1 : null, place: 1, rememberedToday: isLate ? 2 : 3 },
    { isYou: false, moved: isLate ? -1 : null, place: 2, rememberedToday: isLate ? 0 : 2 },
  ]);
  await dora.account.delete.mutate();
  await eva.account.delete.mutate();
});

it("changes the nickname and erases everything with the account", async () => {
  const bia = await signIn("bia@example.com");
  const before = await bia.account.me.query();
  const after = await bia.account.rename.mutate();
  expect(after.nickname).not.toBe(before?.nickname);
  await bia.account.delete.mutate();
  await expect(bia.account.me.query()).resolves.toBeNull();
  const [left] = await sql`
    select (select count(*)::int from "user" where email = 'bia@example.com') as users,
      (select count(*)::int from progress) as progress,
      (select count(*)::int from remembered) as remembered`;
  expect(left).toEqual({ progress: 0, remembered: 0, users: 0 });
});

it("says so when the code could not be sent", async () => {
  sendMail.mockRejectedValueOnce(new Error("The day is used up"));
  await expect(
    post("email-otp/send-verification-otp", { email: "caio@example.com", type: "sign-in" }),
  ).resolves.toMatchObject({ status: 503 });
});

it("keeps a message even when the mail server is down", async () => {
  const spy = vi.spyOn(console, "error").mockReturnValue();
  await clientFor().feedback.send.mutate({ kind: "idea", text: " Um tema escuro " });
  await expect(sql`select kind, text from feedback`).resolves.toMatchObject([
    { kind: "idea", text: "Um tema escuro" },
  ]);
  expect(spy).toHaveBeenCalledOnce();
  await expect(clientFor().feedback.send.mutate({ kind: "idea", text: "  " })).rejects.toThrow();
});
