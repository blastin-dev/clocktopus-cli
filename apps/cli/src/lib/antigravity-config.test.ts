import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { AGENTS } from "./agents";
import {
  AntigravityConfigParseError,
  applyAntigravityHooks,
  applyAntigravityMcp,
  readAntigravityContextCommand,
  readAntigravityHookCommands,
  readAntigravityJson,
  readAntigravityMcpUrl,
  removeAntigravityHooks,
  removeAntigravityMcp,
} from "./antigravity-config";

const HOOK = "clocktopus agent hook --provider antigravity";
const CONTEXT = "clocktopus agent context --provider antigravity";

const userHooks = {
  "lint-on-edit": {
    PostToolUse: [
      {
        matcher: "write_file",
        hooks: [{ type: "command", command: "./scripts/lint.sh" }],
      },
    ],
  },
};

describe("applyAntigravityHooks", () => {
  it("adds a clocktopus hook on SessionStart and Stop beside the user's own", () => {
    const next = applyAntigravityHooks(userHooks, { hookCommand: HOOK });

    expect(next).toEqual({
      ...userHooks,
      clocktopus: {
        SessionStart: [
          { type: "command", command: HOOK, timeout: 10 },
          { type: "command", command: CONTEXT, timeout: 5 },
        ],
        Stop: [{ type: "command", command: HOOK, timeout: 10 }],
      },
    });
    expect(readAntigravityHookCommands(next)).toEqual({
      SessionStart: HOOK,
      SessionEnd: HOOK,
    });
    expect(readAntigravityContextCommand(next)).toBe(CONTEXT);
  });

  it("replaces its own hook on a re-run rather than adding a second", () => {
    const once = applyAntigravityHooks(userHooks, {
      hookCommand: "clocktopus agent hook",
    });
    const twice = applyAntigravityHooks(once, { hookCommand: HOOK });

    expect(twice).toEqual(
      applyAntigravityHooks(userHooks, { hookCommand: HOOK }),
    );
  });

  it("skips a handler that is not an object", () => {
    const file = { clocktopus: { SessionStart: [null, 7], Stop: [null] } };

    expect(readAntigravityHookCommands(file)).toEqual({});
    expect(readAntigravityContextCommand(file)).toBeNull();
  });

  it("reads no commands from a file without its hook", () => {
    expect(readAntigravityHookCommands(userHooks)).toEqual({});
    expect(readAntigravityContextCommand(userHooks)).toBeNull();
  });
});

describe("removeAntigravityHooks", () => {
  it("removes only its own hook", () => {
    const installed = applyAntigravityHooks(userHooks, { hookCommand: HOOK });

    expect(removeAntigravityHooks(installed)).toEqual({
      file: userHooks,
      removed: true,
    });
    expect(removeAntigravityHooks(userHooks).removed).toBe(false);
  });
});

describe("Antigravity MCP entry", () => {
  it("adds and removes the clocktopus server by serverUrl, keeping the user's others", () => {
    const user = {
      mcpServers: { other: { serverUrl: "https://mcp.example.com" } },
    };
    const added = applyAntigravityMcp(user, {
      apiUrl: "https://clocktopus.app/",
    });

    expect(added.mcpServers).toMatchObject({
      clocktopus: { serverUrl: "https://clocktopus.app/api/mcp" },
    });
    expect(readAntigravityMcpUrl(added)).toBe("https://clocktopus.app/api/mcp");
    expect(removeAntigravityMcp(added)).toEqual({ file: user, removed: true });
    expect(removeAntigravityMcp(user).removed).toBe(false);
  });
});

describe("Antigravity files", () => {
  it("refuses to read a hooks.json that is not JSON", () => {
    const path = join(
      mkdtempSync(join(tmpdir(), "clocktopus-antigravity-")),
      "hooks.json",
    );
    writeFileSync(path, "{ not json");

    expect(() => readAntigravityJson(path)).toThrow(
      AntigravityConfigParseError,
    );
  });
});

describe("the Antigravity adapter", () => {
  const previousHome = process.env.HOME;
  let home: string;

  beforeEach(() => {
    home = mkdtempSync(join(tmpdir(), "clocktopus-antigravity-home-"));
    process.env.HOME = home;
  });

  afterEach(() => {
    process.env.HOME = previousHome;
    rmSync(home, { recursive: true, force: true });
  });

  it("installs into ~/.gemini/config, reads it back, and removes only its own entries", () => {
    const config = join(home, ".gemini", "config");
    mkdirSync(config, { recursive: true });
    const userMcp = {
      mcpServers: { other: { serverUrl: "https://mcp.example.com" } },
    };
    writeFileSync(join(config, "mcp_config.json"), JSON.stringify(userMcp));
    const antigravity = AGENTS.find((agent) => agent.id === "antigravity")!;

    antigravity.apply({
      token: "ct_ingest_example",
      endpoint: "https://otel.example.com",
      hookCommand: HOOK,
      apiUrl: "https://clocktopus.example.com",
      mcp: true,
    });

    expect(antigravity.read()).toMatchObject({
      token: "ct_ingest_example",
      endpoint: "https://otel.example.com",
      hookCommands: { SessionStart: HOOK, SessionEnd: HOOK },
      contextCommand: CONTEXT,
      mcpUrl: "https://clocktopus.example.com/api/mcp",
    });
    expect(antigravity.skillsDir?.()).toBe(join(config, "skills"));

    antigravity.remove();

    expect(
      JSON.parse(readFileSync(join(config, "mcp_config.json"), "utf8")),
    ).toEqual(userMcp);
    expect(antigravity.read()).toMatchObject({
      token: null,
      hookCommands: {},
      mcpUrl: null,
    });
  });
});
