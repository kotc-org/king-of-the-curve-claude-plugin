#!/usr/bin/env node
// Validates the King of the Curve plugin packages for Claude, ChatGPT / OpenAI
// Agent Plugin, Gemini CLI, and Antigravity. Zero external dependencies.
// Usage: node scripts/validate-plugins.mjs

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const MCP_URL = "https://kotc-mcp-347848146862.us-central1.run.app/mcp";
const VERSION = "1.1.0";
const NAME = "king-of-the-curve";

const ANTIGRAVITY_KEYS = [
  "name",
  "displayName",
  "version",
  "description",
  "logo",
  "suggestedPrompts",
  "author",
  "homepage",
];

const BANNED_PHRASES = [
  "for demonstration only",
  "for informational purposes only",
  "for reference only",
  "educational review only",
  "not a substitute for",
  "subject to validation",
  "preliminary",
  "approximate only",
  "designed to help",
  "intended to assist",
  "aims to support",
  "may help",
  "illustrative",
  "working mvp",
  "working prototype",
  "in development",
  "company-reported",
  "self-reported",
];

const MIDDLE_DOT = "\u00B7";

const SECRET_PATTERNS = [
  ["OpenAI/Anthropic-style API key", /\bsk-(?:ant-)?[A-Za-z0-9_-]{20,}/],
  ["GitHub token", /\b(?:ghp|gho|ghu|ghs|ghr|github_pat)_[A-Za-z0-9_]{20,}/],
  ["AWS access key ID", /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/],
  ["Google API key", /\bAIza[0-9A-Za-z_-]{35}\b/],
  ["Slack token", /\bxox[abprs]-[A-Za-z0-9-]{10,}/],
  ["Private key block", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ["JWT", /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/],
  ["Bearer token", /\bBearer\s+[A-Za-z0-9._~+/-]{20,}=*/],
  [
    "Credential assignment",
    /["']?(?:api[_-]?key|access[_-]?token|client[_-]?secret|password|secret)["']?\s*[:=]\s*["'][^"'\s]{8,}["']/i,
  ],
];

const errors = [];
const fail = (msg) => errors.push(msg);
const rel = (p) => (relative(ROOT, p) || p).replaceAll("\\", "/");
const abs = (p) => join(ROOT, p);

function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

function readJson(path) {
  try {
    return JSON.parse(readFileSync(abs(path), "utf8"));
  } catch (err) {
    fail(`${path}: ${existsSync(abs(path)) ? `invalid JSON (${err.message})` : "missing"}`);
    return null;
  }
}

function expectEqual(path, label, actual, expected) {
  if (actual !== expected) {
    fail(`${path}: ${label} must be ${JSON.stringify(expected)}, found ${JSON.stringify(actual)}`);
  }
}

function expectFile(fromPath, ref) {
  const target = resolve(dirname(abs(fromPath)), ref);
  if (!existsSync(target)) fail(`${fromPath}: referenced path ${ref} does not exist`);
  return target;
}

function checkServer(path, servers, field) {
  const server = servers?.mcpServers?.[NAME];
  if (!server) {
    fail(`${path}: missing mcpServers.${NAME}`);
    return;
  }
  expectEqual(path, `mcpServers.${NAME}.${field}`, server[field], MCP_URL);
}

function checkSkill(path) {
  if (!existsSync(abs(path))) {
    fail(`${path}: missing`);
    return;
  }
  const text = readFileSync(abs(path), "utf8");
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  if (!match) {
    fail(`${path}: missing YAML frontmatter`);
    return;
  }
  const fields = Object.fromEntries(
    match[1]
      .split(/\r?\n/)
      .map((line) => line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/))
      .filter(Boolean)
      .map((m) => [m[1], m[2].trim()]),
  );
  expectEqual(path, "frontmatter name", fields.name, "kotc-study-companion");
  if (!fields.description) fail(`${path}: frontmatter description is empty`);
}

// 1. JSON parsing across every platform folder.
const jsonFiles = [
  ...walk(abs(".claude-plugin")),
  abs(".mcp.json"),
  ...walk(abs("clients/chatgpt")),
  ...walk(abs("extensions/gemini-cli")),
  ...walk(abs("clients/antigravity")),
]
  .filter((p) => p.endsWith(".json"))
  .map(rel);
const parsed = Object.fromEntries(jsonFiles.map((p) => [p, readJson(p)]));

// 2. Claude.
const claude = parsed[".claude-plugin/plugin.json"];
if (claude) {
  expectEqual(".claude-plugin/plugin.json", "name", claude.name, NAME);
  expectEqual(".claude-plugin/plugin.json", "version", claude.version, VERSION);
  expectEqual(".claude-plugin/plugin.json", "license", claude.license, "UNLICENSED");
  if (claude.icon) expectFile(".claude-plugin/plugin.json", join("..", claude.icon));
}
checkServer(".mcp.json", parsed[".mcp.json"], "url");
checkSkill("skills/kotc-study-companion/SKILL.md");

// 3. ChatGPT / OpenAI Agent Plugin.
const chatgptPath = "clients/chatgpt/plugin.json";
const chatgpt = parsed[chatgptPath];
if (chatgpt) {
  expectEqual(chatgptPath, "name", chatgpt.name, NAME);
  expectEqual(chatgptPath, "displayName", chatgpt.displayName, "King of the Curve");
  expectEqual(chatgptPath, "version", chatgpt.version, VERSION);
  expectEqual(chatgptPath, "license", chatgpt.license, "UNLICENSED");
  expectEqual(chatgptPath, "skills", chatgpt.skills, "./skills/");
  expectEqual(chatgptPath, "mcpServers", chatgpt.mcpServers, "./mcp.json");
  for (const key of ["description", "author", "homepage"]) {
    if (!chatgpt[key]) fail(`${chatgptPath}: missing ${key}`);
  }
  expectEqual(chatgptPath, "assets.logo", chatgpt.assets?.logo, "./assets/logo.png");
  if (chatgpt.skills) expectFile(chatgptPath, chatgpt.skills);
  if (chatgpt.mcpServers) expectFile(chatgptPath, chatgpt.mcpServers);
  if (chatgpt.assets?.logo) expectFile(chatgptPath, chatgpt.assets.logo);
}
checkServer("clients/chatgpt/mcp.json", parsed["clients/chatgpt/mcp.json"], "url");
expectEqual(
  "clients/chatgpt/mcp.json",
  `mcpServers.${NAME}.type`,
  parsed["clients/chatgpt/mcp.json"]?.mcpServers?.[NAME]?.type,
  "http",
);
checkSkill("clients/chatgpt/skills/kotc-study-companion/SKILL.md");

// 4. Gemini CLI.
const geminiPath = "extensions/gemini-cli/gemini-extension.json";
const gemini = parsed[geminiPath];
if (gemini) {
  expectEqual(geminiPath, "name", gemini.name, NAME);
  expectEqual(geminiPath, "version", gemini.version, VERSION);
  expectEqual(geminiPath, "contextFileName", gemini.contextFileName, "GEMINI.md");
  if (!gemini.description) fail(`${geminiPath}: missing description`);
  checkServer(geminiPath, gemini, "httpUrl");
  if (gemini.contextFileName) expectFile(geminiPath, gemini.contextFileName);
}

// 5. Antigravity.
const agPath = "clients/antigravity/plugin.json";
const ag = parsed[agPath];
if (ag) {
  const extra = Object.keys(ag).filter((k) => !ANTIGRAVITY_KEYS.includes(k));
  const missing = ANTIGRAVITY_KEYS.filter((k) => !(k in ag));
  if (extra.length) fail(`${agPath}: disallowed top-level keys: ${extra.join(", ")}`);
  if (missing.length) fail(`${agPath}: missing top-level keys: ${missing.join(", ")}`);
  expectEqual(agPath, "name", ag.name, NAME);
  expectEqual(agPath, "version", ag.version, VERSION);
  expectEqual(agPath, "logo", ag.logo, "./assets/logo.png");
  expectEqual(agPath, "homepage", ag.homepage, "https://kotc-mcp-347848146862.us-central1.run.app/docs");
  expectEqual(agPath, "author.name", ag.author?.name, "King of the Curve LLC");
  expectEqual(agPath, "author.url", ag.author?.url, "https://kingofthecurve.org");
  if (ag.logo) expectFile(agPath, ag.logo);
  const prompts = ag.suggestedPrompts;
  if (
    !Array.isArray(prompts) ||
    prompts.length !== 3 ||
    !prompts.every((p) => typeof p === "string" && p.trim().length > 0)
  ) {
    fail(`${agPath}: suggestedPrompts must be exactly 3 non-empty strings`);
  }
}
checkServer("clients/antigravity/mcp_config.json", parsed["clients/antigravity/mcp_config.json"], "url");
checkSkill("clients/antigravity/skills/kotc-study-companion/SKILL.md");

// 6. Proprietary license.
if (!existsSync(abs("LICENSE"))) {
  fail("LICENSE: missing");
} else {
  const license = readFileSync(abs("LICENSE"), "utf8");
  if (!license.includes("UNLICENSED")) fail("LICENSE: must declare UNLICENSED");
  if (!/King of the Curve LLC/.test(license)) fail("LICENSE: must name King of the Curve LLC");
  if (!/All Rights Reserved/i.test(license)) fail("LICENSE: must reserve all rights");
}

// 7. Copy rules and secret scan across manifests, skills, and docs.
const copyFiles = [
  ...jsonFiles,
  "README.md",
  "LICENSE",
  ...[
    ...walk(abs("skills")),
    ...walk(abs("clients")),
    ...walk(abs("extensions")),
  ]
    .filter((p) => /\.(md|json)$/.test(p))
    .map(rel),
].filter((p, i, all) => all.indexOf(p) === i && existsSync(abs(p)));

for (const path of copyFiles) {
  const text = readFileSync(abs(path), "utf8");
  const lines = text.split(/\r?\n/);
  lines.forEach((line, i) => {
    const where = `${path}:${i + 1}`;
    const lower = line.toLowerCase();
    for (const phrase of BANNED_PHRASES) {
      if (lower.includes(phrase)) fail(`${where}: banned phrase "${phrase}"`);
    }
    if (line.includes(MIDDLE_DOT)) fail(`${where}: middle dot character is not allowed`);
    for (const [label, pattern] of SECRET_PATTERNS) {
      if (pattern.test(line)) fail(`${where}: possible ${label}`);
    }
  });
}

if (errors.length) {
  console.error(`Plugin validation FAILED with ${errors.length} error(s):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log(
  `Plugin validation passed: ${jsonFiles.length} JSON files, ${copyFiles.length} copy files, 4 platforms on ${MCP_URL}.`,
);
