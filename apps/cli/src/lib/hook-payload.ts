import { z } from "zod";

// Empty reads as missing, so `cwd: ""` falls back to a workspace path.
const OptionalString = z.string().min(1).optional().catch(undefined);
const Roots = z
  .array(z.string().min(1).nullable().catch(null))
  .catch([])
  .transform((roots) => roots.filter((root) => root !== null));

// Each field catches on its own, so one malformed field drops only itself and
// the hook still reads the rest of what the host sent.
const HookPayloadSchema = z
  .object({
    session_id: OptionalString,
    cwd: OptionalString,
    workspace_roots: Roots,
    hook_event_name: OptionalString,
    duration_ms: z.number().int().nonnegative().optional().catch(undefined),
    source: OptionalString,
    reason: OptionalString,
    // Read locally for Codex's spend (`reportCodexSpend`), never sent.
    transcript_path: z.string().min(1).nullable().optional().catch(undefined),
    // Antigravity's camelCase names for the same fields.
    conversationId: OptionalString,
    workspacePaths: Roots,
    hookEventName: OptionalString,
  })
  .catch({ workspace_roots: [], workspacePaths: [] });

// Cursor names its events `sessionStart` / `sessionEnd`, gives the workspace in
// `workspace_roots` (or `CURSOR_PROJECT_DIR`) rather than `cwd`, and reports the
// session's `duration_ms` at its end. Antigravity has no session-end event, so its
// `Stop`, at the end of each turn, is read as SessionEnd.
export function readHookPayload(
  input: unknown,
  projectDir: string | undefined,
) {
  const payload = HookPayloadSchema.parse(input);
  const event = payload.hook_event_name ?? "";

  return {
    sessionId: payload.session_id ?? payload.conversationId ?? null,
    cwd:
      payload.cwd ??
      payload.workspace_roots[0] ??
      payload.workspacePaths[0] ??
      (projectDir || null),
    eventName:
      payload.hookEventName === "Stop"
        ? "SessionEnd"
        : (payload.hookEventName ??
          event.charAt(0).toUpperCase() + event.slice(1)),
    durationMs: payload.duration_ms ?? null,
    source: payload.source,
    reason: payload.reason,
    transcriptPath: payload.transcript_path ?? null,
  };
}
