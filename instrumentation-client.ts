import { initBotId } from "botid/client/core";

/**
 * Bot protection of the contact form (Vercel BotID, server part in lib/bot-check.ts). The form's server
 * action is a POST to the address of the page, whichever page the form is on. BotID loads its script with
 * the first such request, so it costs nothing to a visitor who only reads.
 */
initBotId({ protect: [{ path: "/*", method: "POST" }] });
