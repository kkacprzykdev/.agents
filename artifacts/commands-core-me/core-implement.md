---
description: Implement a Core change spec or ticket of the ~/.agents store in a Core change worktree, or continue its PR. Use with an issue or PR number or URL.
argument-hint: <issue or PR number or URL>
---

# Implement a Core change

This is the Implementation step of the Core change workflow: Grilling → Spec → Implementation → Merge. The argument the user gave with the command is an issue or a PR, as a number or a URL.

When a skill a step needs is missing, name it and stop. The skills come from the Core owner's Lineage, not from Core.

## Decisions during implementation

Choose the option you recommend and continue without asking the user to select or approve it. This applies to implementation tradeoffs, gaps in the spec, workarounds after verification, and unresolved review findings, including when a called skill or the spec asks for a decision before proceeding. Prefer the option that best serves the requested outcome with the smallest justified change. Implement and test it within the Core change worktree. The PR is the user's review point, and the user decides whether to merge.

Keep a decision log for the PR description and final thread message: the choice, why you recommend it, and any tradeoff or departure from the spec. Report these decisions at the end, without a question or selection prompt. Keep failed checks and unmet requirements visible as such, even when a workaround lets implementation continue. This decision policy does not bypass hooks, worktree restrictions, required checks, or the stopping limits below, and does not authorize merging the PR or changing the live setup.

## 1. Check the checkout

Stop unless the current checkout is a Core change worktree, as `core-change-worktree.mdc` defines it. Tell the user to start a new session in a new worktree from `main`. From here on, follow that rule. Keep the branch name as it is, because the tool that made the worktree, such as T3 Code, may track it by its branch.

## 2. Tell an issue from a PR

Try the argument as a PR first, and fall back to an issue, as `docs/agents/issue-tracker.md` describes. A PR is a follow-up. An issue is new work.

## New work

1. Run `git fetch origin`, then merge `origin/main`.
2. Read the issue with its comments. It is a spec, or a ticket of one. Mark it as taken, so other agents leave it alone: remove `ready-for-agent` and add `in-progress`, as `docs/agents/triage-labels.md` describes. For a spec, mark each issue its Supersedes line names too. For a ticket, mark its parent spec and the issues the spec supersedes, when they are not marked yet.
3. Build the change, with the steps the table below requires:
   - Make every item in the issue's Implementation Decisions and Planned doc changes sections.
   - Run `/tdd` with the seams from the issue's Testing Decisions. They are agreed, so `/tdd` does not ask about them again.
   - When `ag` needs a new Core file, add it to `CORE_FILES` in `sync/test/world.mjs`, so the tests copy it.
   - When the issue's Profile impact names a Profile migration, add it to `sync/migrations/` with the next free number, and test it on a profile fixture under `sync/test/fixtures/`. Never edit a real profile.
4. Run `/code-review origin/main`. Apply every finding you can confirm in the code. When neither the spec nor the code settles a finding, resolve it under Decisions during implementation. Keep each finding you reject, with its reason, for the PR description. Do one round, then rerun the tests the table requires.
5. Run `git fetch origin` and merge `origin/main` again. When an ADR or a Profile migration this branch adds now shares its number with another one in its folder, stop and tell the user. The user renumbers by hand. Otherwise run `npm test` in `sync/` when the table requires it.
6. Push the branch: `git push -u origin HEAD` the first time, `git push` after that.
7. Open one PR into `main`. Write its description with `/gen-pr-desc`, include the decision log and the `### Check before merge` section, add a section with the review findings you rejected and why, and end it with `Closes #<issue>`. For a spec, add a `Closes #<n>` line for each issue its Supersedes line names. Keep these lines every time you update the description. Number the rejected findings. Write each one as `**Reviewer:** <what the reviewer says is wrong>. **Not applied because:** <your reason>.`.
8. Wait for the PR's checks on the branch's latest commit:
   - Find its run with `gh run list --commit "$(git rev-parse HEAD)"`. Right after a push, the run can take a minute to appear, so look again for up to five minutes. When it still does not appear, stop and tell the user that CI is not checked.
   - When your host can wake you when the checks finish, use that and end the turn. Otherwise run `gh pr checks <PR> --watch`. After a rerun, wait for the new attempt, not the old result.
   - The checks pass when `ag tests result` succeeds. Its test jobs are skipped on purpose when only text, such as docs and artifacts, changed since the branch's last run that passed. Stop and tell the user about any other skipped or cancelled check.

   When a check fails, read its log with `gh run view <run> --log-failed`:
   - **The change caused it**, for example an assertion or an error in code this branch touched: fix it, rerun the tests the table requires, and commit. Review only the fix with `/code-review <the commit before the fix>`. Apply the findings you can confirm, rerun the tests, and commit them. Then push, and wait for the checks again.
   - **The change did not cause it**, for example a runner or network error, a timeout, or a test that has nothing to do with the diff and passes locally: rerun only the failed jobs with `gh run rerun <run> --failed`, and wait for the checks again.
   - **Unclear:** stop, and tell the user the failing lines and your guess at the cause.

   Judge each new failure the same way. In this step, push at most two fixes and rerun at most once, counted across turns. When a check still fails after that, stop and tell the user. When a fix changes what the PR does, update the PR description with `/gen-pr-desc`, and keep its Check before merge section current as that section says. A fix of a test only does not.
9. Stop. Your final message says whether every CI check passed, lists your fix commits when there are any, and summarizes the decision log. The user reviews and merges the PR.

After `/to-tickets`, each ticket gets its own worktree and its own PR, which closes that ticket. The spec issue, and each issue it supersedes, stays open until the user closes it after the last ticket.

## Check before merge

The PR description's `### Check before merge` section lists what to verify on a real machine or in a sandbox, beyond what the tests cover. The goal is to verify everything before merge. For now the steps are for the user, who runs them by hand when they choose. Only write the steps. Never run them, and never verify them in another way. Write each step so it works without the merged `main`. A step can run the PR's branch on another computer, in a sandbox, or against throwaway repositories. The section has no after-merge steps. When a check seems to need the merged `main`, first look for a way to write it as a step that runs before merge. When there is none, leave it out of the section and put it in the decision log. Name the test or step that covers it, or list it as not verified before merge, with the reason.

- Write it from the spec, the code, and the chat. Start from the spec's Checks before merge list. A spec written before that list has a Check after merge section instead. Start from it. When the spec has no tickets, replace that Check after merge section in the spec issue's body with one line that points to the PR. Leave the Checks before merge list as it is. For a ticket, take the steps of its parent spec that this ticket's change covers, and leave the parent spec as it is.
- Keep it current. Update it in step 7, after a CI fix that changes what the PR does, and in a follow-up. Each time, read every step against the final code and docs: its commands, paths, and the output it expects. Fix each step the change made wrong, and add steps for what the change added.
- No step runs `ag` in a clone or a worktree of this store. The clone's `origin` is the real store, so `ag` would push to it. The branch's `ag` in a worktree finds the store through git's common directory, so it acts on `~/.agents`. The fake-home tests cover what such a step would show.
- Steps may use real paths and commands, because the user runs them as written. A store path such as `~/.agents` is the same for every user, so the `/gen-pr-desc` rule against paths on the author's machine does not cover it.
- When nothing needs verification beyond the tests, the section says `Nothing needs verification beyond the tests.`

## Follow-up

1. Stop when the PR is merged or closed, or when this worktree has uncommitted changes. When the worktree is not on the PR's branch, run `git fetch origin` and `git switch <branch>`. When that branch is checked out in another worktree, stop and name that worktree.
2. Wait for the user's first message, which describes the change. Write no summary before it.
3. Implement only when the user asks for it. Otherwise ask a follow-up question.
4. Resolve implementation choices under Decisions during implementation, using the user's request, the PR, and its spec. Keep a list of the docs the change needs.
5. Run step 1 of New work. Build what the user asked for as step 3 builds a spec, then run steps 4 to 6, which push to the PR's branch. Then update the PR description with `/gen-pr-desc`, including the decision log. Keep its Check before merge section current as that section says. Resolve any existing `(decision needed)` findings under Decisions during implementation and remove that marker. Move a finding you then applied out of the rejected list. When the follow-up changes a decision in the spec, update the spec issue body too. Then run steps 8 and 9 of New work.

## Which steps a change needs

Look up the files in `git diff --name-only origin/main...HEAD`. The highest matching row wins. Plan with the files the change will touch, and check the real diff again before the PR.

| Changed | `/tdd` | `npm test` | `/code-review origin/main` |
|---|---|---|---|
| `sync/` (except `sync/CONTEXT.md`), `.githooks/`, `.gitattributes`, `.gitignore`, `.github/`, and any path not in the other rows | yes | yes | yes |
| `artifacts/`: any change, including new, renamed, or removed entries | only when the layout test needs a new case | yes | yes |
| Docs only: `README.md`, `docs/` (ADRs included), `CONTEXT.md`, `CONTEXT-MAP.md`, `sync/CONTEXT.md`, `LICENSE` | no | no | no |
