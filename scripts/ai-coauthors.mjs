import * as NodeChildProcess from "node:child_process";
import * as NodeFS from "node:fs";

const env = { ...process.env, GIT_NO_REPLACE_OBJECTS: "1" };
const git = (args, input) =>
  NodeChildProcess.execFileSync("git", args, {
    env,
    input,
    encoding: "utf8",
    maxBuffer: 32 * 1024 * 1024,
  });

const blocked = [
  /^(claude([ -]code)?|cursor([ -](agent|ai))?|((openai|chatgpt) )?codex([ -](agent|cli))?|copilot|github[ -]copilot|gemini([ -]cli)?|amazon q( developer)?|windsurf|devin|aider|cline|roo code)(\[bot\])?\s*</i,
  /<(noreply|no-reply|bot|agent|cursoragent|claude|codex)@([a-z0-9-]+\.)*(anthropic\.com|cursor\.com|cursor\.sh|openai\.com|devin\.ai|windsurf\.com|codeium\.com)>\s*$/i,
  /<(\d+\+)?(claude|claude-code|cursor|cursoragent|codex|openai-codex|copilot|github-copilot|gemini-code-assist|devin-ai)(\[bot\])?@users\.noreply\.github\.com>\s*$/i,
];

function blockedTrailer(line) {
  const value = /^co-authored-by\s*:\s*(.*)/i.exec(line)?.[1];
  return value !== undefined && blocked.some((pattern) => pattern.test(value));
}

function trailers(message) {
  return git(["interpret-trailers", "--parse", "--no-divider"], message).trimEnd().split("\n");
}

function clean(message, original) {
  // Keep the original message bytes outside the final trailer paragraph.
  const end = message.trimEnd().length;
  const start = [...message.slice(0, end).matchAll(/\n[^\S\n]*\n/g)].at(-1);
  const offset = start ? start.index + start[0].length : 0;
  const tail = message.slice(offset, end).split(/\n(?![ \t])/);
  const result =
    message.slice(0, offset) +
    tail.filter((line) => !blockedTrailer(line.replace(/\r?\n[ \t]+/g, " "))).join("\n") +
    message.slice(end);
  const expected = original.filter((line) => !blockedTrailer(line));
  const actual = trailers(result);
  if ((actual[0] === "" ? "" : actual.join("\n")) !== expected.join("\n")) {
    throw new Error("Could not safely remove the trailers without changing other attribution.");
  }
  if (result === message || (offset === 0 && tail.length === 1)) {
    throw new Error("Could not safely locate the commit trailer block.");
  }
  return result;
}

function main() {
  const [mode, base, head, branch] = process.argv.slice(2);
  if (mode === "clean-message") {
    if (!base) throw new Error("Provide a commit message file.");
    const message = NodeFS.readFileSync(base, "utf8");
    const original = trailers(message);
    if (original.some(blockedTrailer)) {
      // Git's editor may leave a help footer in the commit message file.
      const comment = git(["config", "--default", "#", "--get", "core.commentChar"]).trimEnd();
      const lines = message.split("\n");
      const marker = comment === "auto" ? "#" : comment;
      let end = lines.length;
      while (end > 0 && (!lines[end - 1].trim() || lines[end - 1].startsWith(marker))) end--;
      const body = lines.slice(0, end).join("\n");
      const suffix = lines.slice(end).join("\n");
      const result = clean(body, original) + (end < lines.length ? "\n" + suffix : "");
      NodeFS.writeFileSync(base, result);
      console.log("Removed blocked AI co-author trailers from the commit message.");
    }
    return;
  }
  const oid = /^(?:[0-9a-f]{40}|[0-9a-f]{64})$/;
  if (!oid.test(base) || !oid.test(head) || !["check", "repair"].includes(mode)) {
    throw new Error(
      "Usage: node scripts/ai-coauthors.mjs check|repair BASE_SHA HEAD_SHA [new-branch]",
    );
  }
  if (mode === "repair") {
    if (!branch || branch.startsWith("-")) throw new Error("Provide a new local branch name.");
    git(["check-ref-format", "--branch", branch]);
  }
  const range = git(["rev-list", "--reverse", "--topo-order", `${base}..${head}`])
    .trim()
    .split("\n")
    .filter(Boolean);
  const rewritten = new Map();
  let failures = 0;
  for (const sha of range) {
    const commit = git(["cat-file", "commit", sha]);
    const separator = commit.indexOf("\n\n");
    const message = commit.slice(separator + 2);
    const original = trailers(message);
    const hasBlocked = original.some(blockedTrailer);
    if (hasBlocked) {
      failures++;
      console.log(
        `${mode === "check" ? "::error::" : ""}Commit ${sha} declares a blocked AI co-author.`,
      );
    }
    if (mode !== "repair") continue;
    const headers = commit.slice(0, separator);
    const changedHeaders = headers.replace(
      /^parent ([a-f0-9]+)$/gm,
      (_, parent) => `parent ${rewritten.get(parent) ?? parent}`,
    );
    if (!hasBlocked && changedHeaders === headers) continue;
    if (commit.includes("\uFFFD") || /^(?:gpgsig(?:-sha256)?|mergetag) /m.test(headers)) {
      throw new Error(`Cannot safely rewrite signed, tagged, or non-UTF-8 commit ${sha}.`);
    }
    const cleaned = hasBlocked ? clean(message, original) : message;
    rewritten.set(
      sha,
      git(
        ["hash-object", "-t", "commit", "-w", "--stdin"],
        `${changedHeaders}\n\n${cleaned}`,
      ).trim(),
    );
  }
  if (mode === "check") {
    process.exitCode = failures ? 1 : 0;
  } else if (failures) {
    git(["update-ref", `refs/heads/${branch}`, rewritten.get(head), "0".repeat(head.length)]);
    console.log(`Created local branch ${branch}. The original branch was not changed.`);
  } else {
    console.log("No blocked trailers found. No branch was created.");
  }
}

try {
  main();
} catch (error) {
  console.error(error.message);
  process.exitCode = 2;
}
