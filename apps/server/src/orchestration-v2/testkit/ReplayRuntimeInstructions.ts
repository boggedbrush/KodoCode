import type { ProviderDriverKind, ProviderReplayTranscript } from "@t3tools/contracts";

import { buildRuntimeInstructions } from "@t3tools/provider-core/server/runtimeInstructions";

// KODO: replay-plan-mode-instructions
import { KODO_PLAN_MODE_INSTRUCTIONS } from "../../kodo/interactionMode.ts";

// KODO: replay-plan-mode-instructions
function replaceKodoPlanModePlaceholder(text: string): string {
  return text.replace("<kodo_plan_mode_instructions>", () => KODO_PLAN_MODE_INSTRUCTIONS);
}

// KODO: replay-plan-mode-instructions
function replaceTextItemsPlaceholder(items: ReadonlyArray<unknown>): ReadonlyArray<unknown> {
  let changed = false;
  const next = items.map((item) => {
    if (
      typeof item === "object" &&
      item !== null &&
      "type" in item &&
      item.type === "text" &&
      "text" in item &&
      typeof item.text === "string" &&
      item.text.includes("<kodo_plan_mode_instructions>")
    ) {
      changed = true;
      return { ...item, text: replaceKodoPlanModePlaceholder(item.text) };
    }
    return item;
  });
  return changed ? next : items;
}

// KODO: replay-plan-mode-instructions
function materializeKodoPlanModeTranscript(
  transcript: ProviderReplayTranscript,
): ProviderReplayTranscript {
  return {
    ...transcript,
    entries: transcript.entries.map((entry) => {
      if (entry.type !== "expect_outbound") return entry;
      const frame = entry.frame;
      if (typeof frame !== "object" || frame === null) return entry;
      if (
        "method" in frame &&
        frame.method === "turn/start" &&
        "params" in frame &&
        typeof frame.params === "object" &&
        frame.params !== null &&
        "input" in frame.params &&
        Array.isArray(frame.params.input)
      ) {
        const nextInput = replaceTextItemsPlaceholder(frame.params.input);
        return nextInput === frame.params.input
          ? entry
          : { ...entry, frame: { ...frame, params: { ...frame.params, input: nextInput } } };
      }
      if (
        "type" in frame &&
        frame.type === "session.promptAsync" &&
        "input" in frame &&
        typeof frame.input === "object" &&
        frame.input !== null &&
        "parts" in frame.input &&
        Array.isArray(frame.input.parts)
      ) {
        const nextParts = replaceTextItemsPlaceholder(frame.input.parts);
        return nextParts === frame.input.parts
          ? entry
          : { ...entry, frame: { ...frame, input: { ...frame.input, parts: nextParts } } };
      }
      return entry;
    }),
  };
}

export function materializeReplayTranscriptRuntimeInstructions(
  rawTranscript: ProviderReplayTranscript,
  runtime: { readonly driver: ProviderDriverKind; readonly model: string },
): ProviderReplayTranscript {
  // KODO: replay-plan-mode-instructions
  const transcript = materializeKodoPlanModeTranscript(rawTranscript);
  const harness =
    runtime.driver === "cursor"
      ? "Cursor"
      : runtime.driver === "grok"
        ? "Grok"
        : runtime.driver === "kiro"
          ? "Kiro"
          : runtime.driver === "acpRegistry"
            ? "acpRegistry"
            : runtime.driver === "fx"
              ? "fx"
              : undefined;
  if (harness === undefined) return transcript;
  const instructions = buildRuntimeInstructions({ harness, model: runtime.model });

  return {
    ...transcript,
    entries: transcript.entries.map((entry) => {
      if (entry.type !== "expect_outbound") return entry;
      const frame = entry.frame;
      if (typeof frame !== "object" || frame === null) return entry;
      if (
        runtime.driver === "cursor" &&
        "type" in frame &&
        frame.type === "run.start" &&
        "message" in frame &&
        typeof frame.message === "string"
      ) {
        // KODO: replay-plan-mode-instructions
        const prompt = frame.message.replace(
          "<kodo_plan_mode_instructions>",
          () => KODO_PLAN_MODE_INSTRUCTIONS,
        );
        const message = prompt.endsWith(instructions) ? prompt : `${prompt}\n\n${instructions}`;
        return message === frame.message ? entry : { ...entry, frame: { ...frame, message } };
      }
      if (
        "method" in frame &&
        frame.method === "session/prompt" &&
        "params" in frame &&
        typeof frame.params === "object" &&
        frame.params !== null &&
        "prompt" in frame.params &&
        Array.isArray(frame.params.prompt)
      ) {
        const prompt: ReadonlyArray<unknown> = frame.params.prompt;
        const lastPart = prompt.at(-1);
        if (
          typeof lastPart === "object" &&
          lastPart !== null &&
          "type" in lastPart &&
          lastPart.type === "text" &&
          "text" in lastPart &&
          typeof lastPart.text === "string" &&
          // A recording that switched models mid-thread already carries the
          // instructions for the model each prompt ran on.
          (lastPart.text === instructions || lastPart.text.startsWith("<runtime_info>"))
        ) {
          return entry;
        }
        return {
          ...entry,
          frame: {
            ...frame,
            params: { ...frame.params, prompt: [...prompt, { type: "text", text: instructions }] },
          },
        };
      }
      return entry;
    }),
  };
}
