#!/usr/bin/env node
/**
 * Copies the pre-built Monaco Editor (AMD "min" build) from node_modules into
 * public/monaco/vs so the editor is served from this app's own origin.
 *
 * Why: @monaco-editor/react loads Monaco from a public CDN by default. JWT Studio
 * is privacy-first and ships a strict Content-Security-Policy, so every script is
 * self-hosted instead. The copied folder is generated and git-ignored.
 */
import { cpSync, existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = join(root, "node_modules", "monaco-editor", "min", "vs");
const target = join(root, "public", "monaco", "vs");
const stamp = join(root, "public", "monaco", ".version");

if (!existsSync(source)) {
  console.warn("[copy-monaco] monaco-editor is not installed; skipping copy.");
  process.exit(0);
}

const version = JSON.parse(
  readFileSync(join(root, "node_modules", "monaco-editor", "package.json"), "utf8"),
).version;

if (existsSync(stamp) && readFileSync(stamp, "utf8").trim() === version && existsSync(target)) {
  process.exit(0);
}

mkdirSync(dirname(target), { recursive: true });
cpSync(source, target, { recursive: true, force: true });
writeFileSync(stamp, `${version}\n`);
console.log(`[copy-monaco] Copied monaco-editor@${version} to public/monaco/vs`);
