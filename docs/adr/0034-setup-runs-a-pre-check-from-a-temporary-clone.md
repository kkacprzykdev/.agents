# Setup runs a Pre-check from a temporary clone

Setup checks everything it knows can go wrong before it creates anything. It lists every problem at once, with the fix for each, and can be run again after the cause is fixed.

- **A temporary clone:** the pasted setup line clones the Upstream store into a new Setup clone next to `~/.agents`, named `~/.agents-setup.<random>`, and runs `ag init` from there. `ag` exists before anything else, so it can check the computer with its own code. Only when `ag init` succeeds does the same line run `ag new`.
- **A Pre-check before anything is created:** `ag init` runs every Setup check that setup needs, in two groups. Store checks cover the computer and the store's place: git, Node.js, the GitHub CLI or a URL, the user's repository, `~/.agents`, `~/.agents-edit`, and Developer Mode. Profile checks cover the first profile's Global setup. When any check fails, it prints the whole list, deletes the Setup clone, and exits with an error. When every check passes, it renames the Setup clone to `~/.agents`, one rename on the same disk. `ag new` runs its own Pre-check for the profile it creates, before it commits, so a later profile can't fail after its push either.
- **Exact Profile checks:** the Profile checks plan the new profile in a temporary worktree of its parent and use the same plan as `ag sync`. So they find exactly the Blockers that the first sync would find.
- **Report only:** setup never moves, renames, or adopts the user's files. Each problem comes with the exact command that fixes it. Moving files aside and adopting them can build on the same Setup checks later.
- **Remove and redo for re-runs:** setup keeps no state file. A step that is cheap to check and already safe to repeat is skipped. A step that is simpler to redo is removed and redone: a profile branch that holds only `ag new`'s own first commit is deleted and created again. A finished setup reports `setup is done`.
- **A second computer is recognized:** when the user's repository is already a store, or is the Upstream store itself, the report links the README section "Already have a store?". It adds the two values the README can't know, the store URL and the profile names, and prints no commands of its own.

The checks are data: each has a group, a status, and a fix. A later command can run one group alone, or print them as JSON, from the same list.

## Considered Options

- **A bootstrap script** (Homebrew, rustup): a script downloaded and run by the shell, and on Windows by PowerShell. It needs a second implementation of every check in each shell language, and the shell checks would drift from the ones `ag` runs later.
- **Clone first, with the Pre-check at the start of `ag init`** (the issue's existing flow): the clone already sits in `~/.agents` when the checks run, so it can't check `~/.agents` itself. A failure leaves a clone in the way of the next paste.
- **A state file** (Copier, Flyway, golang-migrate): it records which steps ran, so a re-run resumes. A crash between a step and its record leaves the file wrong, and golang-migrate's dirty flag shows that recovery then needs a human. Checking the real state each time needs no recovery.
