# Agent store

The canonical store of agent artifacts, organized into named profiles on branches below one Core branch. Recipes stay in skills, commands, rules, and subagents. A profile's own conventions, such as references, are described in its folder.

## Language

### Core and profiles

**Core**:
Everything on the Core branch: the `ag` tool, the git hooks, store artifacts, the runtime mappings, and the store docs. It holds no profile and no personal values.
_Avoid_: Base, base files, trunk

**Core branch**:
`main`, the branch every profile starts from, directly or through its ancestors. It is the repository's default branch.
_Avoid_: Base branch, Default profile, default branch (for the profile)

**Upstream store**:
The store a user's own store was cloned from. The user's Core branch fast-forwards to its Core branch. The user reads it and never pushes to it. In a store with an Upstream store, Core is read-only: only `ag update` changes its Core branch. A store that was not cloned from another one has no Upstream store and owns its Core.
_Avoid_: upstream (alone), fork, template, parent store, maintainer, consumer

**Core issue**:
A bug report or idea about Core: the `ag` tool, the docs, or the runtime mappings. It goes on the issue tracker of the store that owns Core: the Upstream store, or the store itself when it has no Upstream store.
_Avoid_: Upstream issue, issue on the Upstream store

**Profile**:
A named environment: its profile artifacts, its `profile.yaml`, and whatever else its folder holds. Each profile is carried by its own Profile branch.
_Avoid_: Pack, context, overlay, defaults flag

**Root profile**:
A profile created from the Core branch. `default` is one.
_Avoid_: Base profile, Default profile

**Parent profile**:
The one profile a profile was created from. The child keeps receiving the parent's changes by merge.
_Avoid_: Base profile, upstream

**Lineage**:
The ordered chain from the Core branch down to a profile, for example `main` → `default` → `work`. Each profile names its parent in its `profile.yaml`.
_Avoid_: Inheritance chain, stack

**Profile branch**:
The git branch that carries one profile, named after it. It also carries the folder of every ancestor in its Lineage.
_Avoid_: Pack branch, environment branch

**Profile skeleton**:
What `ag new` always writes for a new profile: `profile.yaml` and the five `artifacts/<kind>-profile-me/` folders. A Root profile that is not a Clean profile also gets both Global instructions files: an empty `AGENTS.md`, and a `CLAUDE.md` that imports it with `@~/.claude/AGENTS.md`. Everything else in a profile folder is added later, only to extend the Lineage. The skeleton starts at the Core migration level of the running `ag`. When `main` has newer migrations, the final `ag update` of `ag new` runs them on the new profile.
_Avoid_: Profile template, copying the parent's folder

**Profile migration**:
A numbered change from Core that brings one profile's committed files into the layout Core expects. It is a module in `sync/migrations/`, and `ag update` runs it on each Lineage branch after that branch merges its parent. It is the last resort: when Core can derive what a coding agent needs at sync time, it does that instead.
_Avoid_: Schema version, upgrade

**Migration level**:
The layout level of a profile's files, kept as `migration-level` in its `profile.yaml`. A missing key means level 0. It is not a count of the migrations that ran, because a new profile starts at the level of the `ag` that created it.
_Avoid_: Version, schema version

**Core migration level**:
The number of the newest Profile migration in the Core of one checkout. It is read from that checkout's files, never from `origin`.

**Migration pending**:
A profile on its own branch is below that branch's Core migration level. Sync refuses until `ag update` runs the missing migrations.

**Clean profile**:
A Root profile with `clean: true` in its `profile.yaml`. It links no store artifacts. Created from the Core branch, it links nothing into any coding agent. It is for benchmarks and simple tests. `ag new <name> --clean` creates one.
_Avoid_: Empty profile, bare profile, blank profile

**Active profile**:
The one profile in force in a checkout. Each Profile branch commits its own Active profile value, so checking out a branch switches the Active profile. The Core branch has none.
_Avoid_: Deriving it from the branch name, a hand-set gitignored selector

**Protected profile**:
A profile whose commits must never leave the machine. A push that contains any of its commits is rejected, whatever the branch name. Every profile created from it is protected too. Protection is opted into once per clone, profile by profile.
_Avoid_: Private profile, local-only profile, no-push branch

**Local files**:
A profile's files that are never committed, such as machine-local settings. Its `profile.yaml` lists them under `local-files`. `ag new --from` copies the parent's local files into the child, and `ag sync` keeps them out of git on every branch. A Profile migration never changes them.
_Avoid_: Env files, machine setup, secrets

**Setup skill**:
The skill `setup-<profile>` inside a profile. It configures a profile created from that profile, or the profile itself on a new machine. A profile needs one before another profile can be created from it.
_Avoid_: setup-profile, a generated placeholder skill

### Artifacts

**Profile artifact**:
A skill, command, rule, subagent, or Global instructions file that lives inside one profile. Every profile in that profile's Lineage below it links it too.
_Avoid_: Local-only artifact, private skill, personal artifact directories at the store root

**Global instructions file**:
A profile's `AGENTS.md` or `CLAUDE.md`, in its `artifacts/instructions-profile-me/` folder. `AGENTS.md` holds the instructions for every Coding agent: `ag sync` links it into Claude, and Codex and Cursor get Derived files that copy its text. `CLAUDE.md` is Claude-only. It imports `AGENTS.md` with `@~/.claude/AGENTS.md`, `ag sync` links it only into Claude, and nothing from it reaches another agent. Only one profile in a Lineage can have each file, and a Root profile starts with both. A child profile that needs more global text uses a rule with `alwaysApply: true`.
_Avoid_: Memory file, global rule, context file

**Store artifact**:
A hand-authored artifact about the store itself: editing it, documenting it, or running `ag`. It lives outside every profile, is committed on the Core branch, and every profile links it, except a Core-owner artifact.
_Avoid_: Repo-local rule, putting store maintenance artifacts in a profile

**Third-party skill**:
An artifact installed by a skills installer. It is neither a Profile artifact nor a Store artifact. It lives at the store root, outside every profile, because the installer writes to a fixed location. It belongs to the highest branch in the Lineage that contains it. It never exists on the Core branch.
_Avoid_: Vendor skill, external artifact

**Global setup**:
The artifacts the Active profile makes available to coding agents: the profile artifacts of its Lineage, the store artifacts, and the third-party skills. A clean profile includes no store artifacts. References and local files are not part of it.
_Avoid_: Setup, machine setup

### Setup

**Setup check**:
One named check that setup runs, with a status and, when it fails, the fix. Its status is `ok`, `fail`, or `skip`, and a `skip` names its reason. Each one is a Store check or a Profile check.
_Avoid_: doctor, preflight, health check

**Pre-check**:
Running every Setup check that a command needs, before that command changes anything. `ag init` and `ag new` run one. It lists every failed check at once, each with its fix, and the command then changes nothing.
_Avoid_: doctor, preflight, health check

**Store check**:
A Setup check about the computer and the store's place: git, Node.js, the GitHub CLI or a URL, the user's repository, `~/.agents`, `~/.agents-edit`, and Developer Mode on Windows.
_Avoid_: doctor, preflight, health check

**Profile check**:
A Setup check about one profile's Global setup: the Global instructions files, and every other Blocker that its first sync would find.
_Avoid_: doctor, preflight, health check

**Setup clone**:
The temporary clone of the Upstream store that the pasted setup line makes next to `~/.agents`, in a folder named `.agents-setup.<random>`. `ag init` runs from it, and renames it to `~/.agents` once its Pre-check passes.
_Avoid_: bootstrap folder, staging clone

### Core changes

**Core change**:
A change to Core, made in a store that owns its Core. A small one is edited on the Core branch in the Edit worktree. One that needs a spec goes through the Core change workflow.
_Avoid_: release, feature

**Core change workflow**:
Grilling → Spec → Implementation → Merge, for a Core change that needs a spec. Grilling starts by bringing `main` level with `origin`.
_Avoid_: dev process, pipeline, Prep, Trial

**Core change worktree**:
A worktree of the store, other than `~/.agents` and the Edit worktree, where one Core change is implemented on its own branch. `ag` does not manage it.
_Avoid_: feature worktree, T3 worktree

**Profile impact**:
The spec section that says which profile files a Core change needs to change, or "none". When it names files, it also names the Profile migration that changes them, and that migration ships with its test in the same change.

**Core-owner artifact**:
A Store artifact that `ag sync` links only in a store that owns its Core. It lives in `artifacts/<kind>-core-me/`.
_Avoid_: maintainer artifact, private store artifact

### Design decisions

**Prior art**:
Another tool that solves part of the same problem, listed in `docs/prior-art.md`. It is one input to a design decision, next to the options in the issue and the agent's own. It never decides alone (ADR 0027).
_Avoid_: Source of truth, reference implementation, the standard
