import { afterEach, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createWorld, ok } from "./world.mjs";

const WINDOWS = process.platform === "win32";
const README = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "..", "README.md"), "utf8");
const UPSTREAM_URL = "https://github.com/kkacprzykdev/.agents";

let world;
beforeEach(() => {
  world = createWorld();
  rmSync(world.store, { recursive: true, force: true });
});
afterEach(() => world.cleanup());

// The code block for this OS in README Step 1.
function stepOneLine() {
  const section = README.slice(README.indexOf("### Step 1"), README.indexOf("### Step 2"));
  const fence = WINDOWS ? "powershell" : "bash";
  const block = section.match(new RegExp("```" + fence + "\\n([\\s\\S]*?)```"));
  assert.ok(block, `README Step 1 has no ${fence} block`);
  return block[1].trim();
}

test("the README's Step 1 line works as pasted, with no placeholder", () => {
  const line = stepOneLine();
  assert.doesNotMatch(line, /<[^>]+>/);
  assert.ok(line.includes(UPSTREAM_URL), line);
  world.fakeGh({ login: "alex" });

  const script = line.replaceAll(UPSTREAM_URL, world.origin);
  const result = WINDOWS
    ? spawnSync(
        join(process.env.SystemRoot ?? "C:\\Windows", "System32", "WindowsPowerShell", "v1.0", "powershell.exe"),
        // PowerShell sets $HOME from the real user profile, not from the fake home's USERPROFILE.
        ["-NoProfile", "-NonInteractive", "-Command", script.replaceAll("$HOME", "$env:USERPROFILE")],
        { cwd: world.home, env: world.env, encoding: "utf8" },
      )
    : spawnSync("sh", ["-c", script], { cwd: world.home, env: world.env, encoding: "utf8" });

  const output = ok(result);
  assert.match(output, /Pre-check: no problems\./);
  assert.match(output, /Created profile personal\./);
  assert.equal(world.git(world.store, "branch", "--show-current"), "personal");
  assert.equal(world.git(world.store, "config", "--get", "remote.origin.url"), join(world.base, "created.git"));
  assert.deepEqual(readdirSync(world.home).filter((name) => name.startsWith(".agents-setup.")), []);
});
