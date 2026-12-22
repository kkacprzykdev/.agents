# ~/.agents

Link your global setup into every coding agent you use. One store holds it. `ag sync` puts a symlink to each file in each coding agent's global folder. Where a coding agent reads another format, the link goes to a copy in that format, which `ag sync` writes for you.

Many people use several coding agents, because they have different subscriptions. You want one simple workflow in all of them, on every computer. This store gives you that. It works only on your global setup. It never changes a project's own `.cursor/`, `.claude/`, `AGENTS.md`, or `CLAUDE.md`.

## Why use it

### Your setup, everywhere

- Change a skill once, and every coding agent uses it. Most links go to your own file, so an edit shows up right away. Where a coding agent needs another format, `ag sync` rewrites its copy, and `ag status` says when one is out of date.
- Bring your files from Cursor, Claude, or Codex as they are. Each one reaches all three coding agents.
- Get the same setup on every computer. See [Set it up on another computer](#already-have-a-store).
- Use any coding agent. A new one is one entry in `sync/runtimes.yaml`.
- Run it on macOS, Linux, or Windows. You need git and Node.js, plus the GitHub CLI to set it up.

### Yours to keep

- Keep your global setup in your own GitHub repository, private or public. You never lose it, and git keeps its history.
- Get updates from this repository without merge conflicts. Core is read-only in your store.

### Profiles

- Switch setups with one command: `ag use <profile>`. Try a skill pack such as [mattpocock/skills](https://github.com/mattpocock/skills) or [pstack](https://github.com/cursor/plugins/tree/main/pstack/skills) without mixing it with your own skills.
- Start from nothing. A clean profile links nothing, for benchmarks or simple tests: `ag new clean --clean`.
- Build one profile on another. For example, `work` gets everything from `personal` and adds work skills.
- Keep a profile on your computer. A protected profile never leaves it. Use one for work or private content in a public repository.

### Safe and agent-friendly

- `ag sync` checks everything first. It never deletes your real files. When it stops, it changes no links.
- Your coding agent can manage the store for you.

## How it compares

Many tools sync skills into coding agents. Most sync skills only, and most also manage project setups.

This store does one job: your global setup, in profiles, on all your computers, set up quickly and easily.

- **Global setup only.** It never touches a project's own setup. Your project's repository already handles that.
- **Every kind of artifact.** Skills, commands, rules, subagents, and your `AGENTS.md` and `CLAUDE.md`, not only skills. See [Current coverage](#current-coverage) for what each coding agent receives today.
- **Third-party skills too.** Install a skill pack globally with `ag skills add <url>`. It lands in your Active profile, is committed and pushed, and every coding agent gets it, the same as your own skills.
- **Profiles on git branches.** One profile can build on another, for example `work` on `personal`. Switch with `ag use <profile>`.
- **Your own git repository.** Private or public, with full history. Get the same setup on another computer with one clone.
- **No app to run.** `ag` is one command for you and your agent. It needs git and Node.js, plus the GitHub CLI for setup.

## Current coverage

Every kind reaches Cursor, Claude, and Codex:

- Skills in `~/.cursor/skills/`, `~/.claude/skills/`, and `~/.codex/skills/`
- Commands in `~/.cursor/commands/` and `~/.claude/commands/`. Codex gets each one as a skill you invoke as `$<name>`, in `~/.codex/skills/cmd-<name>/`.
- Rules in `~/.cursor/rules/` and `~/.claude/rules/`. Codex reads them by path from its `~/.codex/AGENTS.md`.
- Subagents in `~/.cursor/agents/`, `~/.claude/agents/`, and `~/.codex/agents/`
- `AGENTS.md` in `~/.claude/`, as the rule `~/.cursor/rules/AGENTS.mdc` in Cursor, and copied into `~/.codex/AGENTS.md` in Codex. `CLAUDE.md` only in `~/.claude/`.

A file can be in the format of any of the three coding agents. Where another agent needs a different format, `ag sync` writes a Derived file into `~/.agents/sync/.generated/` and links that. A Derived file says which file it comes from. Edit that file, never the Derived one. Each coding agent reads the files in a slightly different way. Refer to [`docs/runtime-support.md`](./docs/runtime-support.md).

## Edit only this tree

Do not make or change files in the folders of a coding agent, for example `~/.cursor/` or `~/.claude/`. The `ag sync` command puts links in these folders. A real file in these folders can stop the command.

## Get started

Your store is your own repository. This repository becomes its Upstream store, and `ag init` sets that up. You never push to this repository. `ag push` sends commits to your repository only.

You write your files in a profile. Core stays read-only, so an update from this repository never conflicts with them. When a change belongs somewhere else, `ag` refuses it and says where it goes.

### Before you start

- You need git, Node.js 22 or newer, and the [GitHub CLI](https://cli.github.com/), signed in with `gh auth login`.
- **Windows:** turn on Developer Mode in Settings → System → For developers. `ag sync` links artifacts with symlinks, and Windows creates file symlinks only in Developer Mode.
- `ag init` uses the GitHub CLI to create a private repository named `.agents` on your GitHub account, or to use the one you already have when it is empty. It also checks that your repository is private and that you can push to it.

You don't need to clear anything by hand first. Before it creates anything, setup runs a Pre-check. It lists everything in the way, such as an existing `~/.agents` folder from the skills installer or a real `~/.claude/CLAUDE.md`, with the command that fixes each one.

### Step 1: Create your store

**macOS and Linux** (Terminal):

```bash
d=$(mktemp -d "$HOME/.agents-setup.XXXXXX") && git clone https://github.com/kkacprzykdev/.agents "$d" && node "$d/sync/bin/ag.mjs" init && node ~/.agents/sync/bin/ag.mjs new personal
```

**Windows** (PowerShell):

```powershell
$d = "$HOME\.agents-setup.$(Get-Random)"; git clone https://github.com/kkacprzykdev/.agents $d; if ($?) { node "$d\sync\bin\ag.mjs" init }; if ($?) { node "$HOME\.agents\sync\bin\ag.mjs" new personal }
```

The line names your first profile `personal`. To choose another name, change `personal` at its end before you run it. The name becomes a branch name, so use letters, digits, dots, dashes, or underscores.

To use a repository with another name, add its URL after `init`, for example `init https://github.com/<you>/my-store`. It must be private, and empty or holding only a setup that stopped partway.

<details>
<summary>What these commands do</summary>

The line clones this repository into a new temporary folder next to `~/.agents`, named `~/.agents-setup.<random>`, and runs `ag init` from it.

`ag init` first runs the Pre-check. It checks git and Node.js, the GitHub CLI, your repository, `~/.agents`, `~/.agents-edit`, and Developer Mode on Windows. These are the Store checks. It also checks the agent homes for real files that would block your first profile's links. These are the Profile checks. Each line says `ok`, `fail`, or `skip`, and a `fail` has its fix under it. When any check fails, `ag init` deletes the temporary folder, changes nothing, and stops, so `ag new` does not run. Fix what it lists, then paste the same line again.

When every check passes, `ag init` renames the temporary folder to `~/.agents`. It renames the clone's `origin` remote to `upstream` and adds your own repository as `origin`. Then it pushes `main` there, turns on the git hooks, and writes the `ag` Launcher: `~/.local/bin/ag` on macOS and Linux, and `ag.cmd` plus an `ag` shell script for Git Bash in `%USERPROFILE%\.local\bin` on Windows. The Launcher runs `~/.agents/sync/bin/ag.mjs` with whichever `node` comes first on `PATH`, so `ag` keeps working after you switch Node versions.

`ag new personal` runs its own Pre-check for the profile, then creates it and links its artifacts into your agents. `ag update` keeps bringing Core changes from `upstream` down to it. Add `--protect` to `ag new` to keep the profile on this computer only.

**Running the line again** is safe. Setup keeps no state file. A step that already ran is skipped or done again. A setup that stopped partway finishes, and a finished one says `setup is done`, then `Profile personal is set up`. A temporary folder that an earlier run left is removed. Setup never moves or renames your files: it only tells you how.

The first terminal runs everything through `node`, because the Launcher's folder may not be on `PATH` yet:

- **macOS and Linux:** when `~/.local/bin` is not on `PATH`, `ag` prints the line to add and the file to add it to, such as `export PATH="$HOME/.local/bin:$PATH"` in `~/.zshrc`. `ag init` and every command that syncs print it until the folder is on `PATH`, and `ag status` shows it too. `ag` never edits the file itself.
- **Windows:** `ag` adds the folder to your user `PATH` itself, and says so.

Plain `ag` works in a new terminal after that. A GUI app or an agent shell that reads no shell startup file needs both the Launcher's folder and `node` on its `PATH`.

`ag` warns about every folder on `PATH` that holds an old `npm link` of `ag`, or another link to this store's `ag`. To remove it, run `npm rm -g ag` with that folder's `node` version, then delete the files the warning names. The package has no `bin` entry, so `npm rm -g ag` leaves the `ag` link, and on Windows its shims. It also warns when another tool named `ag`, such as The Silver Searcher, comes before the Launcher on `PATH`. It never deletes either.

</details>

### Step 2: Bring over what you had before

Do only the items that match what you already have. Every file that `ag sync` links is an artifact: your skills, rules, commands, and subagents (agents), your `AGENTS.md` and `CLAUDE.md`, and third-party skills, installed with [`npx skills`](https://github.com/vercel-labs/skills).

- **Third-party skills:** copy the `skills` folder and the `.skill-lock.json` file from your old folder into `~/.agents`. There is no need to install them again.
- **Artifacts in an agent home**, such as `~/.cursor/rules/` or `~/.codex/agents/`: move them into `~/.agents/profiles/<name>/artifacts/<kind>-profile-me/`, in the format they have. `<kind>` is `skills`, `rules`, `commands`, or `subagents`. Move rather than copy, because a real file left in an agent home can block the link that replaces it. When you have one artifact in two agents' formats, such as a rule as `x.mdc` and `x.md`, keep one of them: `ag sync` makes the other, and stops with a Collision when both are there.
- **Your old `AGENTS.md` and `CLAUDE.md`:** your profile already has both files, in `~/.agents/profiles/<name>/artifacts/instructions-profile-me/`. Merge the text of your old files, such as `~/.claude/CLAUDE.md.old`, into that `AGENTS.md`. Every coding agent gets the text of `AGENTS.md`. Claude reads `CLAUDE.md`, which imports `AGENTS.md` with its one line, `@~/.claude/AGENTS.md`. Put any lines for Claude only in `CLAUDE.md`, under the import. No other coding agent gets them. Then delete the old files.
- **Other artifacts you wrote**, kept anywhere else on your computer: copy each one into the same profile folders. A rule is a Cursor `.mdc` rule or a Claude `.md` rule. A subagent is a Markdown file or a Codex `.toml` file.

Then commit in `~/.agents`, run `ag push`, and run `ag sync`.

`ag sync` checks every agent home before it changes anything. A real file or folder with the same name as a store artifact is a Blocker. Sync lists every Blocker and changes nothing until you delete or rename them. For a real `AGENTS.md` or `CLAUDE.md`, it names the `AGENTS.md` to move the text into. Any other real file or folder stays where it is. Sync lists it with the profile folder to move it into, unless the coding agent owns it, such as `~/.claude/skills/synced/`.

### Already have a store?

<details>
<summary>Set it up on another computer</summary>

Do this on each extra computer. The store must live in `~/.agents`, so first rename an existing `~/.agents` folder, for example to `~/.agents-old`, and an existing `~/.agents-edit` folder. Also rename the global `AGENTS.md` and `CLAUDE.md` files in the folder of every coding agent you use, for example `~/.claude/CLAUDE.md` to `~/.claude/CLAUDE.md.old`. Then merge the text you want to keep into your profile's `AGENTS.md`, as in Step 2.

**macOS and Linux:**

```bash
git clone <your-store-url> ~/.agents
git -C ~/.agents remote add upstream https://github.com/kkacprzykdev/.agents
node ~/.agents/sync/bin/ag.mjs use <profile>
```

Then, in a new terminal:

```bash
ag setup
```

**Windows:**

```powershell
git clone <your-store-url> "$HOME\.agents"
git -C "$HOME\.agents" remote add upstream https://github.com/kkacprzykdev/.agents
node "$HOME\.agents\sync\bin\ag.mjs" use <profile>
```

Then, in a new terminal:

```powershell
ag setup
```

Replace these placeholders:

- `<your-store-url>` is the URL of your own repository, not this one.
- `<profile>` is the profile to use on this computer.

Git does not clone remotes, so the second line adds this repository as `upstream` again. `ag update` then merges Core updates on this computer too. If your store is the Upstream store itself, skip the `remote add upstream` line.

`ag use` switches to the profile, syncs, and writes the Launcher, as `ag init` does on the first computer. On macOS and Linux, add the `PATH` line it prints, if any, before you open the new terminal.

`ag setup` names the profile's setup skill. Ask your agent to run that skill. It fills in the profile's local settings. When the profile has no setup skill yet, `ag setup` prints a prompt instead. Give it to an agent to write the skill.

Protected profiles stay on the computer that created them, so you cannot clone them on another one.

</details>

---

## Core and profiles

<details>
<summary>See details</summary>

The `main` branch is the Core branch. It holds Core: the `ag` tool, the git hooks, store artifacts, the runtime mappings, and these docs. It holds no profile, so it is generic and shareable.

Each profile lives on its own branch, named after the profile. A Root profile is created from `main`. Any other profile is created from a Parent profile and keeps receiving its parent's changes by merge. The Lineage is the chain from `main` down to a profile, for example `main` → `default` → `work`. A profile's branch contains the folder of every profile in its Lineage, and `ag sync` links all of their artifacts. When a Core change moves where a profile keeps its files, it ships a Profile migration in `sync/migrations/`. `ag update` runs it on each profile after the merge that brings it, and records the profile's Migration level in its `profile.yaml`.

### The `default` profile

`default` is the profile this repository's maintainer uses. It needs tools that are still private, so only the maintainer can use it for now. Create your profiles from `main`, which is what `ag new <name>` does.

</details>

## Layout

<details>
<summary>See details</summary>

```
~/.agents/
├── artifacts/           # store artifacts: skills-, commands-, rules-, subagents-store-me/ and -core-me/
├── docs/                # Core ADRs, runtime support notes, and agent-skill config
├── sync/                # the ag tool
│   ├── bin/ag.mjs
│   ├── migrations/      # Profile migrations: 0001-<slug>.mjs, numbered without gaps
│   ├── runtimes.yaml    # runtime mappings: agent homes and target folders
│   └── test/            # node:test suite
├── .githooks/           # pre-push (push protection) and pre-commit (guards Core, runs the ag tests)
├── .github/workflows/   # runs the ag tests on Linux, macOS, and Windows
├── .gitattributes       # Unix line endings in every checkout
├── LICENSE              # MIT, covers Core only
│
│   # On profile branches only:
├── profiles/
│   ├── .env.active      # ACTIVE_PROFILE, committed per profile branch
│   └── <name>/          # one folder per profile in the Lineage
│       ├── profile.yaml # parent, clean, local-files, migration-level
│       └── artifacts/   # skills-, commands-, rules-, subagents-, instructions-profile-me/
├── skills/              # third-party skills (the skills installer writes here)
└── .skill-lock.json     # skills installer metadata (do not edit)
```

The `-me` suffix marks artifacts authored or maintained by hand. Store artifacts are about editing and documenting this store, or running `ag`. They live outside every profile, are committed on `main`, and every profile links them. Core-owner artifacts in `artifacts/<kind>-core-me/` are the exception: they serve the Core change workflow, so `ag sync` links them only in a store that owns its Core. Third-party skills go in `skills/` only, because the skills installer hardcodes `~/.agents/skills/` for global installs.

A profile may add more files to its folder, such as references, docs, or a `CONTEXT.md` glossary. Those are the profile's own conventions. See the profile's `README.md`.

A profile's own `README.md` lists any extra tools it needs.

</details>

## The `ag` command

<details>
<summary>See details</summary>

```bash
ag help                               # list commands
ag init [<url>]                       # after a Pre-check, turn a clone of the Upstream store into your own store: upstream for Core, origin for your pushes, and the Launcher
ag new <name> [--from <parent>] [--protect] [--clean]
                                      # after a Pre-check, create a profile from main or a parent profile, or finish the Active one; --clean creates a clean profile from main
ag use <profile>                      # switch ~/.agents to the profile's branch, then sync with that branch's ag
ag sync [--dry-run]                   # rebuild the Derived files, recreate the symlinks in every coding agent for the Active profile's Lineage, and remove old ones
ag status                             # whether Core is read-only, Active profile, Lineage, Migration levels, Edit worktree, protection, Launcher, stale symlinks and Derived files
ag setup                              # name the Active profile's setup skill for your agent to run, or print the prompt to create it; a clean profile needs no setup
ag owner <path>                       # the resolved store path, the branch that owns it, and where to edit it
ag edit <branch>                      # switch the Edit worktree to a branch
ag push                               # push the branches of ~/.agents and ~/.agents-edit, except local-only ones
ag update                             # fast-forward main from upstream if any, bring main level with origin, merge each Lineage branch with its parent and run its Profile migrations, then sync
ag skills add <url> [--skill <name>]  # install third-party skills, commit, push, update
ag protect <profile>                  # block pushes that contain the profile's commits
ag issue bug|idea --title <title> --body-file <path> [--yes]
                                      # file a Core issue on the store that owns Core; without --yes, only a preview
```

Every `ag` command reads `~/.agents` and `~/.agents-edit`, from any directory, so its output does not depend on where it runs. Only `ag owner` uses the current directory, to resolve a relative path.

**Before it changes anything,** every command that switches, merges, commits, or pushes (`new`, `use`, `edit`, `update`, `skills add`) checks both checkouts. When one has uncommitted changes, it prints git's own `git status --short` output for that checkout, then one line, and changes nothing:

```
 M README.md
?? notes.txt
error: ~/.agents-edit has uncommitted changes (listed above). Commit or discard them first.
```

When both checkouts have changes, both blocks are printed, `~/.agents` first. A checkout in the middle of a merge, rebase, cherry-pick, or revert is refused with `error: <checkout> has a merge in progress. Finish or abort it first.` Those commands and `ag push` also refuse when the clone has no `origin` remote: `error: no origin remote. Add it with: git remote add origin <url>`.

**`ag init [<url>]`** turns a clone of the Upstream store into your own store. It runs a Pre-check first and changes nothing when any check fails. When it runs from a Setup clone, a folder named `.agents-setup.*` next to `~/.agents`, it deletes that clone on a failure. When every check passes, it renames the clone to `~/.agents`. When `~/.agents` already holds a clone of the same Upstream store, with no profile and no changes of yours, it deletes the Setup clone and continues in `~/.agents`. It also removes Setup clones that earlier runs left. In a store that already has a profile, it prints `setup is done` and exits with success.

Your repository is `<url>` when you pass one. Without a URL, it is the repository `origin` already points to, when an earlier run set it. Otherwise it is `.agents` on the account `gh` is signed in to. When that repository does not exist, `ag init` creates it with `gh repo create .agents --private`. It reuses an empty repository, and one that holds only an interrupted setup: `main` at an Upstream store commit, plus profile branches that each hold only `ag new`'s first commit. It reports a repository that is already a store, with the link to "Already have a store?", your store URL, and its profile names. It also reports the Upstream store itself, a repository with unrelated history, and one it can't reach. It reports a public repository and one you can't push to. Until setup is done, `ag init` needs `gh` signed in, with or without a URL. For a repository that is not on GitHub, the public and push checks show `skip`.

Then it renames `origin` to `upstream` and adds your repository as `origin`. A URL passed on a rerun replaces `origin`. It pushes `main` to `origin`, sets `core.hooksPath=.githooks`, and writes the Launcher, as every command that syncs does (see below). Each of these steps does nothing when it is already done.

**`ag new <name>`** refuses when a checkout is not ready (see above) or the parent branch is missing. When `<name>` is the Active profile, it finishes the steps an earlier run did not: it pushes the branch, creates the Edit worktree, runs `ag update`, and prints `Profile <name> is set up`. It ignores the other arguments then, so `--protect` does not protect a profile that already exists. When a branch `<name>` exists, locally or on `origin`, and holds only `ag new`'s own first commit, an interrupted run left it: `ag new` removes it in both places and creates it again. Any other existing branch is refused with `Profile <name> exists. Switch to it with ag use <name>.` Before it creates anything, `ag new` runs a Pre-check: `~/.agents-edit`, Developer Mode on Windows, and the Profile checks. The Profile checks plan the new profile in a temporary worktree of its parent and list every real file or folder in an agent home that would block its links, the global `AGENTS.md` and `CLAUDE.md` among them. When a check fails, it creates nothing. Otherwise it creates the branch from `main`, or from the parent given with `--from`. It writes the profile skeleton: `profile.yaml` and the five `artifacts/<kind>-profile-me/` folders. `profile.yaml` gets the Core migration level of the checkout that holds the running `ag`, read before the switch, as `migration-level` when it is above 0. In a Root profile that is not clean, the instructions folder gets an empty `AGENTS.md` and a `CLAUDE.md` that holds `@~/.claude/AGENTS.md`. It writes `profiles/.env.active`, commits, runs `ag protect` when you pass `--protect`, and pushes with `ag push`. Then it creates the Edit worktree as `ag use` does, without its sync, and runs `ag update`. That update merges `main` into the Lineage, runs any pending Profile migrations, and syncs, so it also fixes a Migration level that differs from the branch's Core. When it stops, `ag sync`'s level check applies: a profile below the level is refused, one above it gets a warning.

With `--clean`, `ag new` creates a clean profile from `main`. Its `profile.yaml` has `clean: true`. A clean profile links no store artifacts, so one created from `main` links nothing into any coding agent. Use it for benchmarks and simple tests. `--clean` with `--from` is refused. `ag setup` in a clean profile prints that it needs no setup.

With `--from <parent>`, the parent must have a setup skill at `profiles/<parent>/artifacts/skills-profile-me/setup-<parent>/SKILL.md`. Without one, `ag new` creates nothing and prints a prompt to give an agent, which researches the parent and writes the skill. With one, `ag new` copies the parent's local files listed in `profile.yaml` and tells you to run that skill. Your values may already be right, and the skill asks.

**`ag use <profile>`** refuses when a checkout is not ready, and refuses `main`. It creates the local branch from `origin` when it is missing. When the Edit worktree holds the profile's branch, `ag use` moves it to `main`. If `~/.agents` holds `main`, it detaches the Edit worktree instead: the worktree keeps its files and commit, without a branch. Then it switches `~/.agents` and syncs. Each branch is synced by its own `ag`, which knows that branch's layout. So when `sync/bin/ag.mjs` on the switched branch differs from the running `ag`, `ag use` runs that file's `ag sync` in a new process. It runs no `ag update` and no Profile migration. When the sync refuses because a migration is pending, `~/.agents` stays on the new branch, so `ag update` can finish the migration. When it fails for any other reason, such as a Blocker, `ag use` switches `~/.agents` back to the previous branch and the agent homes stay unchanged. Then it creates the Edit worktree at `~/.agents-edit` if it is missing. Local files stay on disk across switches.

An `ag` from before Profile migrations cannot hand the sync over. When it switches onto a profile whose `profile.yaml` has `migration-level`, its sync fails with `unknown key "migration-level"`. Run `ag sync` again: it runs the switched branch's `ag`. This stops happening on a branch once it has run `ag update` with the newer Core.

**`ag sync`** stops on `main`, where there is no Active profile. It also stops on a `profile.yaml` with a `runtimes` line, because every profile links into every coding agent. Before anything else, it compares the Migration level of each Lineage profile with the Core migration level of `~/.agents`, the number of migrations in its `sync/migrations/`, never `origin`'s. When a profile is below it, a migration is pending: sync lists the profiles, changes nothing, and exits with code 3, which no other failure uses. Run `ag update`, or give the message to your coding agent. When a profile is above it, sync warns and continues. It rebuilds every Derived file in `sync/.generated/`: it writes them all into a staged folder in `.git/`, then swaps that folder in, so a crash never leaves half of them. For each coding agent in `sync/runtimes.yaml`, it removes the existing symlinks in the target folders, then removes old links outside them, then creates fresh absolute-path symlinks, each to an artifact or to its Derived file. What each coding agent gets from each source format is in [`docs/runtime-support.md`](./docs/runtime-support.md). Old links come from a Runtime target or a coding agent that Core no longer lists. To find them, sync scans every agent home in `sync/runtimes.yaml` and every agent home it synced before on this computer, two levels deep, without following symlinked folders. It removes each symlink there that points into a profile folder, `artifacts/`, `skills/`, or `sync/.generated/` of the store, and that this sync does not create. Sync remembers the agent homes it synced in `.git/ag-agent-homes`, which is never committed. On the first run with this scan, that record is empty, so an agent home whose coding agent Core removed earlier is not cleaned on that computer. For each artifact kind, the sources are `skills/` (skills only), then `artifacts/<kind>-store-me`, then `artifacts/<kind>-core-me` when the store has no `upstream` remote, then each Lineage profile's `artifacts/<kind>-profile-me`, from the top down. A clean profile has no `artifacts/<kind>-store-me` or `artifacts/<kind>-core-me` source. A coding agent with `reads-store-skills: true` has no `skills/` source. The `instructions` kind has only the profile sources, and each of those folders may hold only `AGENTS.md` and `CLAUDE.md`. Its target is the agent home itself, where clearing the target touches only the names that coding agent gets, in any letter case: both in Claude, and only `AGENTS.md` in Codex. Every other file in the agent home stays as it is, and so does every symlink there that does not point into the store. Non-symlink files (e.g. `.DS_Store`) are left alone. Sync links only entries that git tracks on the current branch. Hidden entries, `desktop.ini`, and `Thumbs.db` in a source folder are not linked either. Sync names each untracked entry it skips, so it can be committed. A branch switch can leave a folder behind when it holds only ignored files, such as `.DS_Store`. Sync names those folders too, because a coding agent that reads `skills/` itself still sees them until they are deleted. Missing agent homes and missing source folders are skipped with a warning. If every source for a mapping is missing, its target folder is not cleared, though the scan still removes its links into the store. Missing target folders are created. It fails loudly on a name collision between sources, including names that differ only in letter case. One name in two source formats is a Collision too: a rule as `x.mdc` and `x.md`, a subagent as `x.md` and `x.toml`, and a rule named `AGENTS` next to an `AGENTS.md`. The message names both files. Keep one of them, because sync makes the other format. Before it changes any coding agent, it checks the target folders of every coding agent. A real file or folder with the name of a store artifact is a Blocker: sync lists every Blocker it found and changes nothing. For a Blocker named `AGENTS.md` or `CLAUDE.md`, it names the `AGENTS.md` to move the text into, because an instructions folder accepts no other file name. Entries a coding agent owns, listed as `agent-owned` in `sync/runtimes.yaml`, are neither listed nor removed, and an artifact with one of their names stops sync. Any other real file or folder that is not hidden is an Unmanaged artifact. Sync leaves it alone and lists it with the profile folder to move it into, so the store can manage it. Sync also tries one test link in each target folder first, so a failed sync leaves the old links in place. On Windows, directories are linked as junctions and files as symlinks, which need Developer Mode. Without it, `ag sync` stops with that hint. It also writes every Lineage profile's local files into `.git/info/exclude`, so they stay out of git on every branch. The root `.gitignore` also ignores every `.env*` file except `*.example` templates and `profiles/.env.active`, so env files stay out of git before anyone lists them.

**`ag update`** first writes the Lineage's local files into `.git/info/exclude`, so a file just added to `local-files` does not count as a change. It refuses when a checkout is not ready. When the store has an `upstream` remote, it fast-forwards `main` to `upstream/main` in `~/.agents-edit`. When `main` or `origin/main` has commits that `upstream/main` does not, it stops before it merges or pushes anything. It lists those commits and prints the two commands that reset `main` to `upstream/main`. Those commands drop the listed commits, so copy any change you want to keep into a profile first. When `origin/main` has commits that the local `main` does not, for example from another computer, it pulls them into `main` in `~/.agents-edit`, so the Edit worktree never rests on an old `main`. When the local `main` has commits that `origin` does not, it pulls and pushes `main` in `~/.agents-edit`, because profiles merge `main` from `origin`. When `sync/bin/ag.mjs` on `main` differs from the running `ag`, the update starts that file in a new process and lets it finish. The process that started the update keeps its old code, so it would not understand a new artifact kind or a new coding agent. Then, for each branch of the Lineage, from the top down:

1. A branch that can be pushed pulls itself: `git pull origin <branch> --no-rebase`.
2. It merges its parent: `git pull origin <parent> --no-rebase` when the parent can be pushed, which `main` always can, or `git merge <parent>` when the parent is local only.
3. It runs its pending Profile migrations: each migration in `sync/migrations/` above the profile's Migration level, in number order, on the branch's own profile folder, loaded from the checkout that holds the branch. Each one gets its own commit, which also raises `migration-level`.
4. A branch that can be pushed and is ahead of `origin` is pushed.

Ancestors are updated in `~/.agents-edit`. The Active profile's branch is updated last, in `~/.agents`. The Edit worktree is left on `main`, then `ag sync` runs. When every branch is up to date, nothing is committed or pushed. On a conflict, it shows git's own output, then one line naming the checkout and branch, and stops. Resolve the conflict there, commit, and run `ag update` again. It continues where it stopped.

A Profile migration that needs a decision stops the update the same way. Its changes so far stay uncommitted, and the level is not raised. `ag update` prints the checkout, the branch, the steps to finish, and the commit message. Do the steps, or give the message to your coding agent, commit with that message, and run `ag update` again. The migration then sees its work is done, and `ag update` commits the raised level. A migration that crashes puts the profile folder back to its last commit: tracked changes are reverted and new files are removed, but ignored local files stay. Levels committed before it stay too. `ag update` prints the error, and runs that migration again on the next run.

**The Launcher.** `ag init` and every command that syncs (`sync`, `use`, `new`, `update`, `skills add`) write it. A missing Launcher is written, one that an older `ag` wrote is rewritten to the current text, and a link from its path to the store's `sync/bin/ag.mjs` is replaced by a Launcher. Each file holds a marker line, `# ag launcher` or `@rem ag launcher`, and the absolute path of `~/.agents`. Any other file at the Launcher's path stays, and `ag` names it. When the Launcher cannot be written, `ag` warns with the `node` command to use instead. A Launcher problem, a `PATH` hint, or a warning about another `ag` never stops a command, and Sync still links. `--dry-run` reports what it would do and writes nothing. On Windows, `ag` reads and writes only the user `PATH`, through PowerShell, never with `setx`.

A computer that opted in to the old Codex parity script had a Launcher that ran its wrapper. The first `ag update` that removes the wrapper points the Launcher back at `sync/bin/ag.mjs`, and may then end once with `Cannot find module …codex-parity-sync.mjs`. The update itself has succeeded: run `ag status`, which runs normally.

**`ag status`** prints the Launcher: each file with its target, whether its folder is on `PATH`, and the warnings about other `ag` commands. It only reports, and writes nothing. It also prints one line with each Lineage profile's Migration level against the Core migration level, for example `Migration level: default 3/3, work 2/3 (run ag update)`. Its stale-link report uses the same scan as `ag sync`. On `main`, where there is no Active profile, it prints neither the Migration levels nor the stale links.

**`ag issue bug|idea`** files a Core issue on the store that owns Core: the `upstream` remote's repository when there is one, otherwise `origin`. It refuses a remote that is not on GitHub. The body file must use the headings of the matching issue form, and only those. A bug has `### What happened`, `### What you expected`, and an optional `### OS`. An idea has `### Problem` and `### Proposed change`. Without `--yes`, it prints the repository, title, and body, and files nothing. That repository may be public, so an agent shows the preview to you and adds `--yes` only after you approve it. With `--yes`, it refuses when `gh` is missing or not signed in. It adds the `bug` or `enhancement` label only when you can push to that repository, because GitHub keeps labels on a new issue only from someone with push access. An issue from anyone else gets `needs-triage` from the repository's workflow, and triage sets its category.

</details>

## Editing the store

<details>
<summary>See details</summary>

Every store path has one owning branch. `ag owner <path>` prints the store path it resolved, the owning branch, and the checkout to edit. A relative path is resolved from the current directory, so `profiles/default` typed in `~/.agents/sync` is `sync/profiles/default`, which belongs to `main`. The owning branch is decided like this:

- `profiles/<name>`, and everything in it, belongs to branch `<name>`. A name with no branch is an error.
- Other files directly in `profiles/`, such as `profiles/.env.active`, belong to the Active profile.
- A third-party skill belongs to the highest branch in the Lineage that contains it. A new one, the `skills/` folder itself, and `.skill-lock.json` belong to the Active profile.
- Everything else belongs to `main`.

In a store that owns its Core, the `pre-commit` hook rejects a commit on a profile branch that stages a file outside `profiles/`, `skills/`, and `.skill-lock.json`, so a Core change lands on `main`. A branch is a profile branch when it has its own `profiles/<branch>/profile.yaml`, so the branch of a Core change worktree passes. A commit that concludes a merge passes too.

In a store with an Upstream store, Core is read-only, and `ag status` prints `Core: read-only, from <url>`. `ag owner` refuses every path that belongs to `main`, and `ag edit main` refuses too. `ag push` and `ag update` refuse while `main` has commits that `upstream/main` does not, and print how to reset it. The `pre-commit` hook rejects a raw `git commit` on `main`, and a commit on any other branch that stages a file outside `profiles/`, `skills/`, and `.skill-lock.json`. A commit that concludes a merge passes. The message of `ag owner` and `ag edit` says where the change goes instead:

- A profile artifact goes in a profile, under `profiles/<profile>/artifacts/<kind>-profile-me/`.
- A change to `ag`, the docs, or the runtime mappings goes in a Core issue on the Upstream store, filed with `ag issue`.
- To own Core yourself, run `git -C ~/.agents remote remove upstream`. `ag update` then stops taking Core updates.

A store without an `upstream` remote owns its Core. `ag status` prints `Core: owned by this store`, and Core is edited on `main`.

`ag owner` follows symlinks, such as a runtime link under `~/.cursor`, and uses each folder's letter case as it is on disk. It does so even for a file that does not exist yet. When an ancestor has no local branch yet, it checks `origin`'s copy.

The checkout line says `~/.agents` when that checkout holds the owner, `~/.agents-edit (already on <branch>)` when the Edit worktree does, and `~/.agents-edit (run ag edit <branch> first)` otherwise.

Edit the Active profile's branch in `~/.agents`. For any other branch, run `ag edit <branch>` and edit in `~/.agents-edit`. `ag edit` refuses when a checkout is not ready, and pulls the branch from `origin` first when it can be pushed. Then commit, run `ag push`, and run `ag update`. Agents do this after every change, without asking, except in a Core change worktree (see below).

In a store that owns its Core, a small Core edit, such as a typo, goes to `main` in `~/.agents-edit` like any other edit. A Core change that needs a spec follows the Core change workflow: Grilling → Spec → Implementation → Merge.

1. **Grilling:** run `/core-grill <issue>` in your usual checkout. It runs `ag update`, marks the issue `in-progress`, then grills you on the issue with `/grill-with-docs` and `/domain-modeling`. The grilling itself changes no file in the store. It keeps a list of planned doc changes instead of writing docs, and a decision log outside the store.
2. **Spec:** when the design is clear, run `/to-spec` in the same session. `/core-grill` first has a subagent check the decision log against the full discussion and resolves its findings. It then creates the spec, has another subagent review it, and fixes it. It also offers to comment on the original issue with a link to the spec. The spec gets `ready-for-agent`. The original issue stays open and `in-progress` until the spec is done. Optionally run `/to-tickets` after it.
3. **Implementation:** start a new session in a new git worktree from `main`, a Core change worktree, and run `/core-implement <issue>`. It marks the issue `in-progress`, so other agents leave it alone. It builds the change on that worktree's branch, tests and reviews it as far as the changed files need, and opens one PR into `main` that closes the issue. A spec's PR also closes the original issue. It chooses its recommended option for implementation decisions without pausing for a selection, and records the choices and reasons in the PR and final message. The PR also lists what to verify on a real machine, under Check before merge, and each follow-up keeps that list current. Then it waits for CI, and fixes or reruns a failed check. For a follow-up, run `/core-implement <PR>`. It continues on the PR's branch.
4. **Merge:** run the PR's Check before merge steps, then review and merge the PR. Run `ag update`.

The two commands and the rule `core-change-worktree.mdc` are Core-owner artifacts, so a store with an Upstream store never links them. In a Core change worktree, the rule replaces the steps above: agents commit only there, `git push` only its branch, run no `ag` command that changes state, and test only with `npm test` in `sync/`. The skills the commands use, such as `/to-spec` and `/tdd`, are not Core. They come from your Lineage, and a command stops when one is missing.

To change a third-party skill for every profile, edit it on its owning branch. To change it for one profile only, edit it on that profile's branch. That change stays on the profile's branch, and a later update of the skill on an ancestor can conflict with it.

A plain `git push` also works. The pre-push hook still rejects a branch that carries a Protected profile. Run `ag update` afterwards to bring the change down to the Active profile.

</details>

## Push protection

<details>
<summary>See details</summary>

Push protection is optional, but recommended for any profile that holds private data. Git does not copy local config in a clone, so run it once per clone for each profile:

```bash
ag protect <profile>
```

It sets `core.hooksPath=.githooks`, adds the profile to `ag.noPush` in local git config, and sets `branch.<profile>.pushRemote=no_push`. The committed `pre-push` hook then rejects any push that contains a commit with `profiles/<profile>/`, whatever the branch name. That blocks the profile's branch and every branch created from it. `ag push` and `ag update` use the same test: a branch is local only when any commit that `origin` does not have yet contains a protected profile's folder. `ag push` then prints that the branch is local only and pushes nothing.

`git push --no-verify` skips hooks. Push protection guards against accidents, not intent.

</details>

## Install third-party skills

<details>
<summary>See details</summary>

`ag skills add` runs [Vercel skills](https://github.com/vercel-labs/skills), installing globally to `~/.agents/skills/` with `--agent amp`:

```bash
# a specific skill: npx skills add <url> --skill <name> --yes --agent amp -g
ag skills add https://github.com/anthropics/skills --skill frontend-design

# selected skills from a repo, through the interactive installer: npx skills add <url> --agent amp -g
ag skills add https://github.com/mattpocock/skills
```

It refuses on `main`. It installs into the Active profile's branch, commits, runs `ag push`, then `ag update`. A skill meant for a whole Lineage is installed while the highest profile that needs it is active. When two branches both change `.skill-lock.json`, keep both sets of entries during the merge.

Recent Vercel skills versions do not symlink into agent directories ([#744](https://github.com/vercel-labs/skills/issues/744)). `ag sync` handles that.

</details>

## Configure runtimes

<details>
<summary>See details</summary>

`sync/runtimes.yaml` holds the runtime mappings. Every profile links into every coding agent listed there:

```yaml
cursor:
  home: ~/.cursor
  targets:
    skills: skills
    commands: commands
    rules: rules
    subagents: agents
claude:
  home: ~/.claude
  targets:
    skills: skills
    commands: commands
    rules: rules
    subagents: agents
    instructions: .
  agent-owned:
    - skills/synced
codex:
  home: ~/.codex
  reads-store-skills: true
  targets:
    skills: skills
    commands: skills
    subagents: agents
    instructions: .
```

A target receives links to artifacts, or to their Derived files. A kind without a target gets no links in that coding agent: Codex's rules reach it by path through its Derived `AGENTS.md`, and Cursor's Global instructions through its Derived rule `AGENTS.mdc`. Codex's commands share `~/.codex/skills/` with its skills, as `cmd-<name>` folders.

The adapters that write the Derived files live in `sync/bin/ag.mjs`. They pick by each file's source format and by the coding agent's name, so a mapping never names them. A coding agent they do not know gets plain links.

`instructions: .` links the Global instructions files into the agent home itself. There `ag sync` manages only the names that coding agent gets. It never removes or lists any other file or symlink in the agent home.

`agent-owned` lists entries that a coding agent keeps in its own agent home, by path from that home. Claude keeps the skills of the user's account in `~/.claude/skills/synced/` and updates them itself. `ag sync` never removes, lists, or links over an agent-owned entry. An artifact with the name of one stops sync before it changes anything.

`reads-store-skills: true` marks a coding agent that reads `~/.agents/skills/` on its own. Codex does, so `ag sync` does not link third-party skills into `~/.codex/skills/`. A link there would show each skill twice. Store and profile skills are still linked.

Add a kind to a coding agent only after its format and behavior have been verified there. See [`docs/runtime-support.md`](./docs/runtime-support.md).

</details>

## Tests

<details>
<summary>See details</summary>

```bash
cd ~/.agents/sync && npm test
```

The suite builds throwaway stores with a local `origin` and a fake home directory. Stubs stand in for `npm`, `npx`, `gh`, and `powershell`, so a test never installs packages, creates repositories, or changes the user `PATH`. A layout test also reads this repository's own `artifacts/` folder. It fails on an entry that is not a `<kind>-store-me` or `<kind>-core-me` folder of a known kind, and on a name that a Store artifact and a Core-owner artifact of one kind share. A setup test runs the README's Step 1 line for the OS it runs on, with this repository's URL replaced by a local one, so a placeholder in that line fails it. The `pre-commit` hook runs the suite for every commit that changes `sync/` or `.githooks/`. For a commit that changes only text, it runs just the two tests that read `artifacts/` and the README, or none when neither changed. A failing test blocks the commit. The `ag tests` GitHub Actions workflow runs it on Linux, macOS, and Windows, then runs a git hook from that checkout. It does so for a push to `main` or to a pull request when `sync/`, `.githooks/`, `.gitattributes`, or `.github/workflows/` changed since the last run that passed on that branch. For any other change, including one to `sync/CONTEXT.md`, it runs only the two tests that read `artifacts/` and the README, on Linux. The suite is split by test file into jobs that run at the same time: ten on Windows, which starts processes slowly, and two on macOS. One more Linux job runs it on the minimum Node.js version, which `sync/.nvmrc` holds. Every pull request starts the workflow, and its `ag tests result` job passes only when every test job passed or the full tests did not need to run. A test job that GitHub cancels, for example because it has no free macOS machine, fails it. A pull request into `main` can merge only when that check passes and the branch is up to date with `main`, so two pull requests cannot merge Profile migrations with the same number unnoticed. A test checks that migration numbers start at `0001` and have no gaps or repeats. The workflow runs only in this repository. In your own store's repository its jobs are skipped, so it uses none of your Actions minutes.

Domain glossary: [`CONTEXT-MAP.md`](./CONTEXT-MAP.md). Decisions: [`docs/adr/`](./docs/adr/). Docs describe the current state only (`artifacts/rules-store-me/store-docs.mdc`).

</details>

## Contributing

<details>
<summary>See details</summary>

Issues are welcome. Pull requests are not accepted for now.

Ask your agent to file a Core issue with `ag issue bug` or `ag issue idea`. It finds this repository through your store's `upstream` remote and shows you the issue before it files it. To file one by hand, use the bug or idea form on this repository's [issues page](https://github.com/kkacprzykdev/.agents/issues/new/choose).

</details>

## License

Core is under the [MIT license](./LICENSE). Your profiles, your artifacts, and the third-party skills you install are your own content, under your own terms. A third-party skill keeps its own license.
