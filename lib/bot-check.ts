import { checkBotId } from "botid/server";

const LIMIT_MS = 3_000;

/**
 * Asks Vercel BotID about the current request (browser part: instrumentation-client.ts).
 * "unknown" means that the check itself did not work. The caller then lets the enquiry through: a spam
 * message costs LabWell less than a lost customer. BotID works only on Vercel.
 */
export async function checkForBot(): Promise<"human" | "bot" | "unknown"> {
  if (!process.env.VERCEL) return "human";
  let timer: ReturnType<typeof setTimeout> | undefined;
  const limit = new Promise<"unknown">((resolve) => {
    timer = setTimeout(() => resolve("unknown"), LIMIT_MS);
  });
  const verdict = checkBotId().then(
    ({ isBot }) => (isBot === true ? "bot" : isBot === false ? "human" : "unknown"),
    () => "unknown" as const,
  );
  return Promise.race([verdict, limit]).finally(() => clearTimeout(timer));
}
