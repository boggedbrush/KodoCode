import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";

test("repairs a merge history without changing trees, human trailers or the original branch", (t) => {
  const cwd = mkdtempSync(join(tmpdir(), "kodo-ai-trailers-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const git = (...args) => execFileSync("git", args, { cwd, encoding: "utf8" }).trim();
  const command = (...args) =>
    spawnSync(
      process.execPath,
      [fileURLToPath(new URL("./ai-coauthors.mjs", import.meta.url)), ...args],
      {
        cwd,
        encoding: "utf8",
      },
    );
  const commit = (message) => {
    git("commit", "--allow-empty", "-qm", message);
    return git("rev-parse", "HEAD");
  };
  git("init", "-q", "-b", "main");
  git("config", "user.name", "Human");
  git("config", "user.email", "human@example.org");
  const base = commit("Existing base\n\nCo-authored-by: Claude <noreply@anthropic.com>");
  git("switch", "-qc", "feature");
  const human = "Co-authored-by: Claude Martin <human@example.org>";
  const bad = commit(
    `Mentions Cursor in the subject\n\n${human}\nCo-authored-by: Cursor Agent\n <cursoragent@cursor.com>`,
  );
  git("switch", "-qc", "side", base);
  commit("Side\n\nCo-authored-by: Codex <codex@users.noreply.github.com>");
  git("switch", "-q", "feature");
  git("merge", "--no-ff", "--no-edit", "side");
  const head = git("rev-parse", "HEAD");
  const check = command("check", base, head);
  assert.equal(check.status, 1);
  assert.ok(check.stdout.includes(bad));
  assert.equal(command("check", "wrong-sha", head).status, 2);
  const repair = command("repair", base, head, "repaired");
  assert.equal(repair.status, 0, repair.stderr);
  const fixed = git("rev-parse", "repaired");
  assert.equal(command("check", base, fixed).status, 0);
  assert.equal(git("rev-parse", "HEAD"), head);
  assert.equal(git("rev-parse", "main"), base);
  assert.equal(git("rev-parse", `${head}^{tree}`), git("rev-parse", `${fixed}^{tree}`));
  assert.equal(git("rev-list", "--count", "--merges", `${base}..${fixed}`), "1");
  assert.ok(git("log", "--format=%B", `${base}..${fixed}`).includes(human));
  assert.equal(command("repair", base, head, "repaired").status, 2);
});

test("cleans a commit message file and preserves the human trailer and editor footer", (t) => {
  const cwd = mkdtempSync(join(tmpdir(), "kodo-ai-message-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  execFileSync("git", ["init", "-q"], { cwd });
  const file = join(cwd, "COMMIT_EDITMSG");
  const expected = "Subject\n\nCo-authored-by: Human <human@example.org>\n\n# Editor footer\n";
  writeFileSync(
    file,
    expected.replace(
      "Co-authored-by: Human",
      "Co-authored-by: Codex <codex@openai.com>\nCo-authored-by: Human",
    ),
  );
  execFileSync(
    process.execPath,
    [fileURLToPath(new URL("./ai-coauthors.mjs", import.meta.url)), "clean-message", file],
    { cwd },
  );
  assert.equal(readFileSync(file, "utf8"), expected);
});
