import { afterEach, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { join } from "node:path";
import { createWorld, fails, ok } from "./world.mjs";

const ALL = ["layout", "other", "readme"];
const TEXT = ["layout", "readme"];

let world;
beforeEach(() => {
  // Node skips the files of a node --test that starts inside another one, and knows it by this variable.
  delete process.env.NODE_TEST_CONTEXT;
  world = createWorld();
  // Stand-ins for the suite. Each records that the hook ran it.
  for (const name of ALL) {
    const line = JSON.stringify(`${name}\n`);
    const file = JSON.stringify(join(world.base, "ran.txt"));
    world.write(
      `sync/test/${name}.test.mjs`,
      `import { appendFileSync, existsSync } from "node:fs";
appendFileSync(${file}, ${line});
if (existsSync(${JSON.stringify(join(world.base, "break"))})) process.exit(1);
`,
    );
  }
  world.write("sync/CONTEXT.md", "glossary\n");
  world.write("README.md", "readme\n");
  world.commitPastHook(world.store, "Add stand-in tests");
  world.git(world.store, "config", "core.hooksPath", ".githooks");
});
afterEach(() => world.cleanup());

function commit(...files) {
  for (const file of files) {
    world.write(file, `changed ${file}\n`);
  }
  world.git(world.store, "add", "-A");
  return world.tryGit(world.store, "commit", "-q", "-m", "Change");
}

const ran = () => (world.exists("ran.txt", world.base) ? world.read("ran.txt", world.base).trim().split("\n").sort() : []);

test("pre-commit runs the full suite when the ag tool or a git hook changes", () => {
  ok(commit("sync/runtimes.yaml", "artifacts/rules-store-me/store-rule.mdc"));
  assert.deepEqual(ran(), ALL);
});

test("pre-commit runs the full suite for a Markdown file under sync/test/", () => {
  ok(commit("sync/test/fixtures/a.md"));
  assert.deepEqual(ran(), ALL);
});

test("pre-commit runs only the layout and README tests when only artifacts/ or the README changes", () => {
  ok(commit("artifacts/rules-store-me/store-rule.mdc", "README.md", "sync/CONTEXT.md"));
  assert.deepEqual(ran(), TEXT);
});

test("pre-commit runs no tests for text that no test reads", () => {
  ok(commit("sync/CONTEXT.md", "docs/notes.md"));
  assert.deepEqual(ran(), []);
});

test("pre-commit rejects a text-only commit when one of its tests fails", () => {
  world.write("break", "", world.base);
  assert.match(fails(commit("README.md")), /ag tests failed, commit rejected/);
});
