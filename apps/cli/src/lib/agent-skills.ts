import {
  cpSync,
  existsSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { homedir } from "node:os";
import { join, relative } from "node:path";

import type { AgentProviderId } from "./agents.js";
import { pluginSourceDir } from "./claude-plugin.js";

// Codex, OpenCode and Cursor load `~/.agents/skills/<name>/SKILL.md`, and
// Antigravity the same layout in its own folder (each adapter's `skillsDir`).
// The skills the Claude plugin carries are copied there as `clocktopus-<name>`, so they
// cannot collide with the user's own, with the frontmatter `name` rewritten to
// match the folder, which OpenCode requires.

const SKILL_PREFIX = "clocktopus-";

export function agentSkillsDir() {
  return join(homedir(), ".agents", "skills");
}

function skillsSourceDir() {
  return join(pluginSourceDir(), "skills");
}

// The name a session invokes a skill by: the plugin namespaces it in Claude
// Code, the folder name everywhere else.
export function skillNameFor(provider: AgentProviderId, skill: string) {
  return provider === "claude_code"
    ? `clocktopus:${skill}`
    : `${SKILL_PREFIX}${skill}`;
}

function bundledSkills(sourceDir: string) {
  return readdirSync(sourceDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => ({
      source: join(sourceDir, entry.name),
      name: `${SKILL_PREFIX}${entry.name}`,
    }));
}

export function renderSkill(text: string, name: string) {
  return text.replace(/^name:.*$/m, `name: ${name}`);
}

// The `clocktopus-` folders in `targetDir`, ours whether or not this CLI still
// ships them.
function installedSkillFolders(targetDir: string) {
  if (!existsSync(targetDir)) return [];
  return readdirSync(targetDir, { withFileTypes: true })
    .filter(
      (entry) => entry.isDirectory() && entry.name.startsWith(SKILL_PREFIX),
    )
    .map((entry) => entry.name);
}

// Whether `agent setup` installed the skills here, so `agent refresh` keeps
// them current.
export function hasAgentSkills(input: { targetDir?: string } = {}) {
  return installedSkillFolders(input.targetDir ?? agentSkillsDir()).length > 0;
}

// Rewrites each skill folder whole, so a file dropped from the package goes
// too, and removes the `clocktopus-` skills the package no longer ships.
export function installAgentSkills(
  input: { sourceDir?: string; targetDir?: string } = {},
) {
  const targetDir = input.targetDir ?? agentSkillsDir();
  const bundled = bundledSkills(input.sourceDir ?? skillsSourceDir());
  for (const name of installedSkillFolders(targetDir)) {
    if (!bundled.some((skill) => skill.name === name)) {
      rmSync(join(targetDir, name), { recursive: true, force: true });
    }
  }
  return bundled.map((skill) => {
    const target = join(targetDir, skill.name);
    rmSync(target, { recursive: true, force: true });
    cpSync(skill.source, target, { recursive: true });
    const skillFile = join(target, "SKILL.md");
    writeFileSync(
      skillFile,
      renderSkill(readFileSync(skillFile, "utf8"), skill.name),
      "utf8",
    );
    return skill.name;
  });
}

// `outdated` is a skill with a file that differs from this CLI's copy, or is
// missing, such as a shared `setup.md` changed since it was installed.
export function readAgentSkills(
  input: { sourceDir?: string; targetDir?: string } = {},
) {
  const targetDir = input.targetDir ?? agentSkillsDir();
  const skills = bundledSkills(input.sourceDir ?? skillsSourceDir()).map(
    (skill) => {
      const installedDir = join(targetDir, skill.name);
      if (!existsSync(join(installedDir, "SKILL.md"))) {
        return { ...skill, state: "missing" };
      }
      const current = readdirSync(skill.source, {
        recursive: true,
        withFileTypes: true,
      })
        .filter((entry) => entry.isFile())
        .every((entry) => {
          const file = relative(
            skill.source,
            join(entry.parentPath, entry.name),
          );
          const installed = join(installedDir, file);
          if (!existsSync(installed)) return false;
          const source = readFileSync(join(skill.source, file), "utf8");
          const expected =
            file === "SKILL.md" ? renderSkill(source, skill.name) : source;
          return readFileSync(installed, "utf8") === expected;
        });
      return { ...skill, state: current ? "current" : "outdated" };
    },
  );
  const named = (state: string) =>
    skills.filter((skill) => skill.state === state).map((skill) => skill.name);
  return {
    dir: targetDir,
    installed: named("current"),
    outdated: named("outdated"),
    missing: named("missing"),
  };
}

export function removeAgentSkills(input: { targetDir?: string } = {}) {
  const targetDir = input.targetDir ?? agentSkillsDir();
  return installedSkillFolders(targetDir).map((name) => {
    const path = join(targetDir, name);
    rmSync(path, { recursive: true, force: true });
    return path;
  });
}
