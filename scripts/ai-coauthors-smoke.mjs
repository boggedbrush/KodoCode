import * as NodeAssert from "node:assert/strict";
import * as NodeChildProcess from "node:child_process";
import * as NodeFS from "node:fs";
import * as NodeOS from "node:os";
import * as NodePath from "node:path";
import * as NodeURL from "node:url";
import * as NodeTest from "node:test";

NodeTest.test(
  "repairs a merge history without changing trees, human trailers or the original branch",
  (t) => {
    const cwd = NodeFS.mkdtempSync(NodePath.join(NodeOS.tmpdir(), "kodo-ai-trailers-"));
    t.after(() => NodeFS.rmSync(cwd, { recursive: true, force: true }));
    const git = (...args) =>
      NodeChildProcess.execFileSync("git", args, { cwd, encoding: "utf8" }).trim();
    const command = (...args) =>
      NodeChildProcess.spawnSync(
        process.execPath,
        [NodeURL.fileURLToPath(new URL("./ai-coauthors.mjs", import.meta.url)), ...args],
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
    NodeAssert.equal(check.status, 1);
    NodeAssert.ok(check.stdout.includes(bad));
    NodeAssert.equal(command("check", "wrong-sha", head).status, 2);
    const repair = command("repair", base, head, "repaired");
    NodeAssert.equal(repair.status, 0, repair.stderr);
    const fixed = git("rev-parse", "repaired");
    NodeAssert.equal(command("check", base, fixed).status, 0);
    NodeAssert.equal(git("rev-parse", "HEAD"), head);
    NodeAssert.equal(git("rev-parse", "main"), base);
    NodeAssert.equal(git("rev-parse", `${head}^{tree}`), git("rev-parse", `${fixed}^{tree}`));
    NodeAssert.equal(git("rev-list", "--count", "--merges", `${base}..${fixed}`), "1");
    NodeAssert.ok(git("log", "--format=%B", `${base}..${fixed}`).includes(human));
    NodeAssert.equal(command("repair", base, head, "repaired").status, 2);
  },
);

NodeTest.test(
  "cleans a commit message file and preserves the human trailer and editor footer",
  (t) => {
    const cwd = NodeFS.mkdtempSync(NodePath.join(NodeOS.tmpdir(), "kodo-ai-message-"));
    t.after(() => NodeFS.rmSync(cwd, { recursive: true, force: true }));
    NodeChildProcess.execFileSync("git", ["init", "-q"], { cwd });
    const file = NodePath.join(cwd, "COMMIT_EDITMSG");
    const expected = "Subject\n\nCo-authored-by: Human <human@example.org>\n\n# Editor footer\n";
    NodeFS.writeFileSync(
      file,
      expected.replace(
        "Co-authored-by: Human",
        "Co-authored-by: Codex <codex@openai.com>\nCo-authored-by: Human",
      ),
    );
    NodeChildProcess.execFileSync(
      process.execPath,
      [
        NodeURL.fileURLToPath(new URL("./ai-coauthors.mjs", import.meta.url)),
        "clean-message",
        file,
      ],
      { cwd },
    );
    NodeAssert.equal(NodeFS.readFileSync(file, "utf8"), expected);
  },
);
