// Lets node --test load modules written for Next: "@/…" paths, extensionless files, JSON, next/* entry points.
import { registerHooks } from "node:module";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
const root = new URL("../", import.meta.url).href;
const ends = ["", ".ts", ".tsx", "/index.ts"];
registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith("@/")) {
      const base = new URL(specifier.slice(2), root).href;
      const end = ends.find((e) => existsSync(fileURLToPath(base + e)) && (e || /\.[a-z]+$/.test(base)));
      if (end !== undefined) return next(base + end, context);
    }
    if (specifier === "server-only") return { url: "data:text/javascript,", shortCircuit: true };
    if (/^next\/[a-z-]+$/.test(specifier)) return next(specifier + ".js", context);
    return next(specifier, context);
  },
  load(url, context, next) {
    // The bundler needs no `with { type: "json" }`; Node does.
    return next(url, url.endsWith(".json") ? { ...context, importAttributes: { type: "json" } } : context);
  },
});
