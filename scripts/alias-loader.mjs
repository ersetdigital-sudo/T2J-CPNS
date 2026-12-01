// Minimal ESM resolve hook so `@/…` aliases work outside Next.
import { pathToFileURL } from "node:url";
import { existsSync } from "node:fs";

const ROOT = process.cwd().replace(/\\/g, "/");

export async function resolve(specifier, context, next) {
  if (specifier.startsWith("@/")) {
    const base = `${ROOT}/${specifier.slice(2)}`;
    for (const ext of [".ts", ".tsx", "/index.ts", "/index.tsx", ""]) {
      if (existsSync(base + ext)) return next(pathToFileURL(base + ext).href, context);
    }
  }
  return next(specifier, context);
}