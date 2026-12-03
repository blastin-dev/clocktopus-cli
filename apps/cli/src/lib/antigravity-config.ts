import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";

import type { AgentCredentials } from "./credentials-file.js";
import { contextCommandFor } from "./context-hook.js";
import {
  readCredentialsFile,
  removeCredentialsFile,
  writeCredentialsFile,
} from "./credentials-file.js";
import { MCP_SERVER_NAME, mcpServerUrl } from "./mcp-server.js";

// Antigravity (the `agy` CLI and the IDE) reads its global hooks, MCP servers and
// skills from `~/.gemini/config`. It exports no spend, and documents no environment
// for a hook, so the token lives in a file Clocktopus owns beside them.

export const ANTIGRAVITY_HOOKS_FILENAME = "hooks.json";
export const ANTIGRAVITY_MCP_FILENAME = "mcp_config.json";
export const ANTIGRAVITY_CREDENTIALS_FILENAME = "clocktopus.json";

// `hooks.json` maps a hook's name to its events; this one is Clocktopus's whole.
export const ANTIGRAVITY_HOOK_NAME = "clocktopus";

// Seconds. Antigravity waits for a hook to exit; `agent hook` detaches itself at once.
export const ANTIGRAVITY_HOOK_TIMEOUT_SECONDS = 10;

// Short: `agent context` runs before the first model call and reads only local git state.
export const ANTIGRAVITY_CONTEXT_HOOK_TIMEOUT_SECONDS = 5;

// Antigravity has no session-end event. `Stop` fires each time the agent loop ends,
// so it stands in for SessionEnd and repeats once per turn.
const HOOK_EVENTS = {
  SessionStart: "SessionStart",
  SessionEnd: "Stop",
} as const;
type HookEvent = keyof typeof HOOK_EVENTS;

type JsonObject = Record<string, unknown>;

export class AntigravityConfigParseError extends Error {
  constructor(
    public readonly path: string,
    detail: string,
  ) {
    super(
      `${path} is not valid JSON (${detail}). Fix or move it, then run 'clocktopus agent setup' again.`,
    );
    this.name = "AntigravityConfigParseError";
  }
}

export function antigravityConfigDir(): string {
  return join(homedir(), ".gemini", "config");
}

export function antigravityHooksPath(): string {
  return join(antigravityConfigDir(), ANTIGRAVITY_HOOKS_FILENAME);
}

export function antigravityMcpPath(): string {
  return join(antigravityConfigDir(), ANTIGRAVITY_MCP_FILENAME);
}

export function antigravityCredentialsPath(): string {
  return join(antigravityConfigDir(), ANTIGRAVITY_CREDENTIALS_FILENAME);
}

export function antigravitySkillsDir(): string {
  return join(antigravityConfigDir(), "skills");
}

function asObject(value: unknown): JsonObject {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as JsonObject)
    : {};
}

// A handler that is not an object is skipped, so a hand-edited file can't crash
// `surveyAgents`, which rethrows anything but a parse error.
function asHandlers(value: unknown): JsonObject[] {
  return Array.isArray(value)
    ? value.filter(
        (item): item is JsonObject =>
          Boolean(item) && typeof item === "object" && !Array.isArray(item),
      )
    : [];
}

export function readAntigravityJson(path: string): {
  path: string;
  exists: boolean;
  modifiedAt: Date | null;
  file: JsonObject;
} {
  if (!existsSync(path)) {
    return { path, exists: false, modifiedAt: null, file: {} };
  }

  const raw = readFileSync(path, "utf8");
  const modifiedAt = statSync(path).mtime;
  if (raw.trim() === "") return { path, exists: true, modifiedAt, file: {} };

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error("expected an object");
    }
    return { path, exists: true, modifiedAt, file: parsed as JsonObject };
  } catch (error) {
    throw new AntigravityConfigParseError(
      path,
      error instanceof Error ? error.message : "unknown error",
    );
  }
}

// Written to a temporary file and renamed, so a crash never leaves a truncated file.
export function writeAntigravityJson(
  file: JsonObject,
  path: string,
): { backupPath: string | null } {
  mkdirSync(dirname(path), { recursive: true });

  let backupPath: string | null = null;
  if (existsSync(path)) {
    backupPath = `${path}.clocktopus-backup`;
    copyFileSync(path, backupPath);
  }

  const temporaryPath = `${path}.clocktopus-tmp`;
  writeFileSync(temporaryPath, `${JSON.stringify(file, null, 2)}\n`, {
    encoding: "utf8",
    mode: 0o600,
  });
  renameSync(temporaryPath, path);

  return { backupPath };
}

function isTelemetryHook(command: unknown): command is string {
  return typeof command === "string" && /agent\s+hook/.test(command);
}

function isContextHook(command: unknown): command is string {
  return typeof command === "string" && /agent\s+context/.test(command);
}

export function readAntigravityHookCommands(
  file: JsonObject,
): Partial<Record<HookEvent, string>> {
  const ours = asObject(file[ANTIGRAVITY_HOOK_NAME]);
  const commands: Partial<Record<HookEvent, string>> = {};
  for (const [event, antigravityEvent] of Object.entries(HOOK_EVENTS)) {
    const command = asHandlers(ours[antigravityEvent]).find((handler) =>
      isTelemetryHook(handler.command),
    )?.command;
    if (isTelemetryHook(command)) commands[event as HookEvent] = command;
  }
  return commands;
}

export function readAntigravityContextCommand(file: JsonObject): string | null {
  const command = asHandlers(
    asObject(file[ANTIGRAVITY_HOOK_NAME])[HOOK_EVENTS.SessionStart],
  ).find((handler) => isContextHook(handler.command))?.command;
  return isContextHook(command) ? command : null;
}

// Replaces the whole `clocktopus` hook, so a re-run never installs a second one.
export function applyAntigravityHooks(
  file: JsonObject,
  input: { hookCommand: string },
): JsonObject {
  const handler = (command: string, timeout: number) => ({
    type: "command",
    command,
    timeout,
  });
  return {
    ...file,
    [ANTIGRAVITY_HOOK_NAME]: {
      [HOOK_EVENTS.SessionStart]: [
        handler(input.hookCommand, ANTIGRAVITY_HOOK_TIMEOUT_SECONDS),
        // Its `injectSteps` is how the session learns its task and id.
        handler(
          contextCommandFor(input.hookCommand),
          ANTIGRAVITY_CONTEXT_HOOK_TIMEOUT_SECONDS,
        ),
      ],
      [HOOK_EVENTS.SessionEnd]: [
        handler(input.hookCommand, ANTIGRAVITY_HOOK_TIMEOUT_SECONDS),
      ],
    },
  };
}

export function removeAntigravityHooks(file: JsonObject): {
  file: JsonObject;
  removed: boolean;
} {
  if (!(ANTIGRAVITY_HOOK_NAME in file)) return { file, removed: false };
  const next = { ...file };
  delete next[ANTIGRAVITY_HOOK_NAME];
  return { file: next, removed: true };
}

export function readAntigravityMcpUrl(file: JsonObject): string | null {
  const server = asObject(asObject(file.mcpServers)[MCP_SERVER_NAME]);
  return typeof server.serverUrl === "string" ? server.serverUrl : null;
}

// Antigravity signs in to a remote server over OAuth on first use, so the URL is all
// it needs.
export function applyAntigravityMcp(
  file: JsonObject,
  input: { apiUrl: string },
): JsonObject {
  const servers = asObject(file.mcpServers);
  return {
    ...file,
    mcpServers: {
      ...servers,
      [MCP_SERVER_NAME]: {
        ...asObject(servers[MCP_SERVER_NAME]),
        serverUrl: mcpServerUrl(input.apiUrl),
      },
    },
  };
}

export function removeAntigravityMcp(file: JsonObject): {
  file: JsonObject;
  removed: boolean;
} {
  const servers = { ...asObject(file.mcpServers) };
  if (!(MCP_SERVER_NAME in servers)) return { file, removed: false };
  delete servers[MCP_SERVER_NAME];
  return { file: { ...file, mcpServers: servers }, removed: true };
}

export function readAntigravityCredentials(
  path = antigravityCredentialsPath(),
) {
  return readCredentialsFile(path);
}

export function writeAntigravityCredentials(
  credentials: AgentCredentials,
  path = antigravityCredentialsPath(),
): void {
  writeCredentialsFile(credentials, path);
}

export function removeAntigravityCredentials(
  path = antigravityCredentialsPath(),
): boolean {
  return removeCredentialsFile(path);
}
