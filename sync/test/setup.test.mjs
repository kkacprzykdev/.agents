import { afterEach, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createWorld, fails, ok } from "./world.mjs";

const WINDOWS = process.platform === "win32";

// Each test starts on a computer without ~/.agents. world.origin stands in for the Upstream store.
let world;
beforeEach(() => {
  world = createWorld();
  rmSync(world.store, { recursive: true, force: true });
  // Setup needs a signed-in gh on every run. A test that checks another gh state replaces this one.
  world.fakeGh({ login: "alex" });
});
afterEach(() => world.cleanup());

const setupClones = () => readdirSync(world.home).filter((name) => name.startsWith(".agents-setup."));
const remote = (name) => world.git(world.store, "config", "--get", `remote.${name}.url`);
const branchIn = (repo, branch) => world.tryGit(world.base, "--git-dir", repo, "rev-parse", "--verify", "-q", branch).status === 0;
const ghCreated = () => world.calls("gh").some((call) => call.args.join(" ") === "repo create .agents --private");

// The pasted line: a new Setup clone next to ~/.agents, then ag init from it. before runs between the two.
function paste(args = [], { before, env } = {}) {
  const dir = mkdtempSync(join(world.home, ".agents-setup."));
  world.git(world.base, "clone", "-q", world.origin, dir);
  before?.(dir);
  return world.agFrom(join(dir, "sync", "bin", "ag.mjs"), ["init", ...args], { env });
}

// A store repository as the user's other computer pushed it: main and a personal profile, with more work when asked.
function storeRepository({ work = false } = {}) {
  const repo = world.bareRepo("mine");
  const clone = join(world.base, "other-computer");
  world.git(world.base, "clone", "-q", world.origin, clone);
  world.git(clone, "switch", "-q", "-c", "personal");
  world.write("profiles/personal/profile.yaml", "parent: main\n", clone);
  world.commitAll(clone, "Create profile `personal`");
  if (work) {
    world.write("profiles/personal/notes.md", "notes\n", clone);
    world.commitAll(clone, "Add notes");
  }
  world.git(clone, "push", "-q", repo, "main", "personal");
  return repo;
}

test("the pasted line moves its Setup clone to ~/.agents, and ag new creates the first profile", () => {
  const mine = world.bareRepo("mine");

  const output = ok(paste([mine]));

  assert.match(output, /^Pre-check: no problems\.\nStore checks\n {2}ok {4}git \d+\.\d+\n {2}ok {4}Node\.js \d+\.\d+\n/);
  assert.match(output, / {2}ok {4}GitHub CLI signed in as alex\n/);
  assert.match(output, / {2}ok {4}Repository .*mine\.git is empty\. ag init uses it\.\n/);
  assert.match(output, / {2}skip {2}Private repository \(not a GitHub repository\)\n {2}skip {2}Push access \(not a GitHub repository\)\n/);
  assert.match(output, / {2}ok {4}~\/\.agents is free\n {2}ok {4}~\/\.agents-edit is free\n/);
  if (!WINDOWS) {
    assert.match(output, / {2}skip {2}Developer Mode \(Windows only\)\n/);
  }
  assert.match(output, /Profile checks \(first profile\)\n {2}ok {4}No real AGENTS\.md or CLAUDE\.md in the agent homes\n {2}ok {4}No other Blockers\n/);
  assert.deepEqual(setupClones(), []);
  assert.equal(remote("upstream"), world.origin);
  assert.equal(remote("origin"), mine);
  assert.equal(world.git(world.store, "worktree", "list", "--porcelain").match(/^worktree /gm).length, 1);

  ok(world.ag(["new", "personal"]));
  assert.ok(branchIn(mine, "personal"));
});

test("a failed Pre-check lists every problem with its fix, deletes the Setup clone, and changes nothing", () => {
  const mine = storeRepository({ work: true });
  world.fakeGh({ login: "alex", repos: { "alex/.agents": { path: mine } } });
  mkdirSync(join(world.store, "skills", "some-skill"), { recursive: true });
  writeFileSync(join(world.store, ".skill-lock.json"), "{}\n");
  writeFileSync(join(world.home, ".claude", "CLAUDE.md"), "mine\n");
  const before = world.git(world.base, "--git-dir", mine, "rev-parse", "personal");

  const output = fails(paste());

  assert.match(output, /^Pre-check: 3 problems\. Nothing was changed\.\nStore checks\n/);
  assert.match(output, / {2}ok {4}GitHub CLI signed in as alex\n/);
  assert.match(
    output,
    / {2}fail {2}GitHub repository alex\/\.agents is already a store \(profiles: personal\)\n {8}This may be your second computer\. Follow "Already have a store\?":\n {8}.*origin\.git#already-have-a-store\n {8}Your store URL: .*mine\.git\n {8}To start over instead, delete that repository, or pass the URL of another one: ag init <url>\n/,
  );
  assert.match(
    output,
    / {2}fail {2}~\/\.agents was made by the skills installer\n {8}Rename it: mv ~\/\.agents ~\/\.agents-old\n {8}Your third-party skills stop working in your agents until README Step 2 brings them over\.\n/,
  );
  assert.match(
    output,
    /Profile checks \(first profile\)\n {2}fail {2}~\/\.claude\/CLAUDE\.md is a real file\n {8}Rename it: mv ~\/\.claude\/CLAUDE\.md ~\/\.claude\/CLAUDE\.md\.old\n/,
  );
  assert.match(output, / {2}ok {4}No other Blockers\n/);
  assert.match(output, /error: The Pre-check found 3 problems\. Fix each one as shown above, then run the same line again\./);
  assert.deepEqual(setupClones(), []);
  assert.deepEqual(readdirSync(world.store).sort(), [".skill-lock.json", "skills"]);
  assert.equal(world.git(world.base, "--git-dir", mine, "rev-parse", "personal"), before);
  assert.equal(ghCreated(), false);
});

test("the Pre-check tells a missing gh from a signed-out one", () => {
  world.stub("gh", "process.exit(1);\n");
  const missing = fails(paste());
  assert.match(
    missing,
    / {2}fail {2}GitHub CLI is not installed\n {8}Install it from https:\/\/cli\.github\.com\/, then run gh auth login\.\n {8}Then run the same line again\.\n/,
  );
  assert.match(missing, / {2}skip {2}GitHub repository \(needs the GitHub CLI\)\n/);
  assert.match(fails(paste([world.bareRepo("mine")])), / {2}fail {2}GitHub CLI is not installed\n/);

  world.fakeGh({ login: null });
  const signedOut = fails(paste());
  assert.match(signedOut, / {2}fail {2}GitHub CLI is not signed in\n {8}Run gh auth login, then run the same line again\.\n/);

  assert.equal(existsSync(world.store), false);
  assert.deepEqual(setupClones(), []);
});

test("without a URL, setup creates a private .agents repository when the account has none", () => {
  const output = ok(paste());

  assert.match(output, / {2}ok {4}GitHub repository alex\/\.agents does not exist yet\. ag init creates it as a private repository\.\n/);
  assert.ok(ghCreated());
  assert.equal(remote("origin"), join(world.base, "created.git"));
});

test("without a URL, setup reuses an empty private .agents repository", () => {
  const mine = world.bareRepo("mine");
  world.fakeGh({ login: "alex", repos: { "alex/.agents": { path: mine } } });

  const output = ok(paste());

  assert.match(output, / {2}ok {4}GitHub repository alex\/\.agents is empty\. ag init uses it\.\n/);
  assert.match(output, / {2}ok {4}GitHub repository alex\/\.agents is private\n {2}ok {4}You can push to alex\/\.agents\n/);
  assert.equal(ghCreated(), false);
  assert.equal(remote("origin"), mine);
});

test("a repository with only an interrupted setup is reused, and ag new creates its profile branch again", () => {
  const mine = world.bareRepo("mine");
  ok(paste([mine]));
  ok(world.ag(["new", "personal"]));
  rmSync(world.store, { recursive: true, force: true });
  rmSync(world.edit, { recursive: true, force: true });

  assert.match(ok(paste([mine])), / {2}ok {4}Repository .*mine\.git holds a setup that stopped partway\. ag init uses it\.\n/);
  const output = ok(world.ag(["new", "personal"]));

  assert.match(output, /removed: branch "personal", which an interrupted ag new left\. ag new creates it again\./);
  assert.match(output, /Created profile personal\./);
  assert.equal(world.git(world.store, "branch", "--show-current"), "personal");
  assert.ok(branchIn(mine, "personal"));
});

test("a repository that holds only main from an earlier run is reused", () => {
  const mine = world.bareRepo("mine");
  ok(paste([mine]));
  rmSync(world.store, { recursive: true, force: true });

  assert.match(ok(paste([mine])), / {2}ok {4}Repository .*mine\.git holds a setup that stopped partway\. ag init uses it\.\n/);
  assert.equal(remote("origin"), mine);
});

test("a repository is a store when main holds a commit of its own, even one named like ag new's", () => {
  const mine = world.bareRepo("mine");
  const clone = join(world.base, "other-computer");
  world.git(world.base, "clone", "-q", world.origin, clone);
  world.write("profiles/personal/profile.yaml", "parent: main\n", clone);
  world.commitAll(clone, "Create profile `personal`");
  world.git(clone, "push", "-q", mine, "main");

  assert.match(fails(paste([mine])), / {2}fail {2}Repository .*mine\.git is already a store \(profiles: none\)\n/);
  assert.deepEqual(setupClones(), []);
});

test("the Pre-check fails when git doesn't know the user's name and email", () => {
  const mine = world.bareRepo("mine");
  const env = { GIT_AUTHOR_NAME: "", GIT_COMMITTER_NAME: "" };

  const output = fails(paste([mine], { env }));

  assert.match(output, / {2}fail {2}git \d+\.\d+ doesn't know your name and email\n {8}Tell git: git config --global user\.name "Your Name"\n/);
  assert.deepEqual(setupClones(), []);
});

test("ag new refuses a profile branch that holds more than its own first commit", () => {
  const mine = world.bareRepo("mine");
  ok(paste([mine]));
  const clone = join(world.base, "other-computer");
  world.git(world.base, "clone", "-q", mine, clone);
  world.git(clone, "switch", "-q", "-c", "personal");
  world.write("profiles/personal/profile.yaml", "parent: main\n", clone);
  world.commitAll(clone, "Create profile `personal`");
  world.write("profiles/personal/notes.md", "notes\n", clone);
  world.commitAll(clone, "Add notes");
  world.git(clone, "push", "-q", "origin", "personal");

  assert.match(fails(world.ag(["new", "personal"])), /error: Profile personal exists\. Switch to it with ag use personal\./);
  assert.equal(world.git(world.store, "branch", "--show-current"), "main");
  assert.equal(world.git(world.base, "--git-dir", mine, "log", "-1", "--format=%s", "personal"), "Add notes");
});

test("ag new for the Active profile finishes its steps, and ag init then says setup is done", () => {
  const mine = world.bareRepo("mine");
  ok(paste([mine]));
  ok(world.ag(["new", "personal"]));
  rmSync(world.edit, { recursive: true, force: true });

  assert.match(ok(world.ag(["new", "personal"])), /Profile personal is set up\./);
  assert.equal(world.git(world.edit, "branch", "--show-current"), "main");

  const again = ok(paste());
  assert.match(again, /ag init: setup is done\. ~\/\.agents is your store\./);
  assert.doesNotMatch(again, /Pre-check/);
  assert.deepEqual(setupClones(), []);
  assert.match(ok(world.ag(["init"])), /setup is done/);
});

test("a repository with unrelated history is reported", () => {
  const other = world.bareRepo("dotfiles");
  const clone = join(world.base, "dotfiles");
  world.git(world.base, "init", "-q", "-b", "main", clone);
  world.write("README.md", "dotfiles\n", clone);
  world.commitAll(clone, "Dotfiles");
  world.git(clone, "push", "-q", other, "main");

  assert.match(
    fails(paste([other])),
    / {2}fail {2}Repository .*dotfiles\.git holds another project\n {8}Or pass the URL of another repository: ag init <url>\. Or rename that repository\.\n/,
  );
});

test("an empty public repository is reported instead of reused", () => {
  world.fakeGh({ login: "alex", repos: { "alex/.agents": { path: world.bareRepo("mine"), visibility: "PUBLIC" } } });

  assert.match(
    fails(paste()),
    / {2}fail {2}GitHub repository alex\/\.agents is public\n {8}Make it private: gh repo edit alex\/\.agents --visibility private --accept-visibility-change-consequences\n/,
  );
});

test("a repository without push access is reported", () => {
  world.fakeGh({ login: "alex", repos: { "alex/.agents": { path: world.bareRepo("mine"), permission: "READ" } } });

  assert.match(fails(paste()), / {2}fail {2}You can't push to alex\/\.agents\n {8}Or pass the URL of another repository/);
});

test("the Upstream store is never used as the user's repository, even though it holds only Upstream commits", () => {
  assert.match(
    fails(paste([world.origin])),
    / {2}fail {2}Repository .*origin\.git is the Upstream store, which you never push to\n {8}This may be your second computer/,
  );

  world.fakeGh({ login: "owner", repos: { "owner/.agents": { path: world.origin } } });
  assert.match(fails(paste()), / {2}fail {2}GitHub repository owner\/\.agents is the Upstream store/);
  assert.equal(world.git(world.base, "--git-dir", world.origin, "for-each-ref", "--format=%(refname)", "refs/heads"), "refs/heads/main");
});

test("a GitHub URL that gh can't read is reported, and a URL on another host skips the gh checks", () => {
  const base = world.base.replaceAll("\\", "/");
  world.bareRepo("mine");
  // git reaches both URLs in the fake world, while gh knows neither repository.
  const env = {
    GIT_CONFIG_COUNT: "2",
    GIT_CONFIG_KEY_0: `url.${base}/.insteadOf`,
    GIT_CONFIG_VALUE_0: "https://github.com/alex/",
    GIT_CONFIG_KEY_1: `url.${base}/.insteadOf`,
    GIT_CONFIG_VALUE_1: "https://gitlab.com/alex/",
  };

  const github = fails(paste(["https://github.com/alex/mine.git"], { env }));
  assert.match(github, / {2}fail {2}GitHub repository alex\/mine can't be read with gh\n {8}GitHub says it does not exist, or you have no access\.\n/);
  assert.equal(existsSync(world.store), false);

  const other = ok(paste(["https://gitlab.com/alex/mine.git"], { env }));
  assert.match(other, / {2}skip {2}Private repository \(not a GitHub repository\)\n/);
});

test("a URL that can't be reached is reported", () => {
  assert.match(fails(paste([join(world.base, "missing.git")])), / {2}fail {2}Repository .*missing\.git can't be reached\n/);
  assert.equal(existsSync(world.store), false);
});

test("a rerun without a URL keeps the repository that an earlier run made origin", () => {
  const mine = world.bareRepo("mine");
  world.git(world.base, "clone", "-q", world.origin, world.store);
  world.git(world.store, "remote", "rename", "origin", "upstream");
  world.git(world.store, "remote", "add", "origin", mine);

  const output = ok(paste());

  assert.match(output, / {2}ok {4}~\/\.agents holds a clone of the Upstream store with no profile\. Setup continues in it\.\n/);
  assert.deepEqual(setupClones(), []);
  assert.equal(remote("origin"), mine);
  assert.equal(remote("upstream"), world.origin);
  assert.ok(branchIn(mine, "main"));
});

test("an empty ~/.agents folder is used, and leftover Setup clones are removed", () => {
  mkdirSync(world.store);
  mkdirSync(join(world.home, ".agents-setup.old", "sync"), { recursive: true });

  const output = ok(paste([world.bareRepo("mine")]));

  assert.match(output, /removed: ~\/\.agents-setup\.old, a Setup clone that an earlier run left/);
  assert.match(output, / {2}ok {4}~\/\.agents is an empty folder\n/);
  assert.deepEqual(setupClones(), []);
  assert.equal(remote("upstream"), world.origin);
});

test("a ~/.agents with other files, or with changes to the Upstream store, is reported", () => {
  const mine = world.bareRepo("mine");
  mkdirSync(world.store);
  writeFileSync(join(world.store, "notes.txt"), "mine\n");
  assert.match(fails(paste([mine])), / {2}fail {2}~\/\.agents holds other files\n {8}Rename it: mv ~\/\.agents ~\/\.agents-old\n/);
  rmSync(world.store, { recursive: true });

  world.git(world.base, "clone", "-q", world.origin, world.store);
  world.write("core.txt", "mine\n");
  const changed = / {2}fail {2}~\/\.agents holds the Upstream store with changes or commits of your own\n {8}Rename it: mv ~\/\.agents ~\/\.agents-old\n/;
  assert.match(fails(paste([mine])), changed);
  world.commitAll(world.store, "My own Core change");
  assert.match(fails(paste([mine])), changed);
  assert.equal(world.read("core.txt"), "mine\n");
});

test("a leftover Edit worktree of a deleted store is reported with the command that deletes it", () => {
  const mine = world.bareRepo("mine");
  ok(paste([mine]));
  ok(world.ag(["new", "personal"]));
  rmSync(world.store, { recursive: true, force: true });

  const deleteIt = WINDOWS ? 'Remove-Item -Recurse -Force "$HOME\\.agents-edit"' : "rm -rf ~/.agents-edit";
  assert.ok(fails(paste([mine])).includes(`  fail  ~/.agents-edit is left over from a deleted store\n        Delete it: ${deleteIt}\n`));

  rmSync(world.edit, { recursive: true, force: true });
  mkdirSync(world.edit);
  writeFileSync(join(world.edit, "notes.txt"), "mine\n");
  assert.match(fails(paste([mine])), / {2}fail {2}~\/\.agents-edit holds other files\n {8}Rename it: mv ~\/\.agents-edit ~\/\.agents-edit-old\n/);
});

test("a Blocker for the first profile is reported before the repository is created", () => {
  world.fakeGh({ login: "alex" });
  mkdirSync(join(world.home, ".cursor", "rules"));
  writeFileSync(join(world.home, ".cursor", "rules", "store-rule.mdc"), "mine\n");

  const output = fails(paste());

  assert.match(output, / {2}ok {4}No real AGENTS\.md or CLAUDE\.md in the agent homes\n {2}fail {2}~\/\.cursor\/rules\/store-rule\.mdc is a real file\n {8}Rename it: mv ~\/\.cursor\/rules\/store-rule\.mdc ~\/\.cursor\/rules\/store-rule\.mdc\.old\n/);
  assert.equal(ghCreated(), false);

  renameSync(join(world.home, ".cursor", "rules", "store-rule.mdc"), join(world.home, ".cursor", "rules", "store-rule.mdc.old"));
  ok(paste());
  assert.ok(ghCreated());
});

test("a Node.js older than the version in sync/.nvmrc is reported", () => {
  const output = fails(
    paste([world.bareRepo("mine")], { before: (dir) => writeFileSync(join(dir, "sync", ".nvmrc"), "999\n") }),
  );

  assert.match(output, / {2}fail {2}Node\.js \d+\.\d+ is older than Node\.js 999\n {8}Install Node\.js 999 or newer from https:\/\/nodejs\.org\/, then run the same line again\.\n/);
});
