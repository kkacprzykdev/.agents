---
name: council-review-and-fix
disable-model-invocation: true
description: Review local changes in rounds with a 3-model council, auto-fixing every verified finding that is safe to fix and reporting the rest, until all delegates reach the target score (default 8) or max rounds (default 3). User-invoked only.
---

# Council review and fix

Iteratively review and fix local changes using the `council` skill and the `council-members` rule. Keep council scores in chat only and leave PR descriptions untouched unless the user explicitly asks to edit one. In the chat report, always display each delegate with its effort as `<Model> (<Effort>)` (for example, `Claude Opus 5.5 (High)`).

## Defaults

Override any of these when the user states a different value in the prompt:

- **Target score (`minScore`):** `8` (all 3 delegates must score `>= minScore`)
- **Max rounds (`maxRounds`):** `3`
- **Fix policy:** fix everything that is confirmed and safe to fix, and report only what needs a human decision. Route every verified finding through the flow in step 3 of the `council-review` skill (`../council-review/SKILL.md`, "Verify and filter findings"), then act on the exit it reaches:

  | Flow exit | Action |
  | --- | --- |
  | `Fix in this PR` | Auto-fix. |
  | `Fix or follow-up`, pre-existing, fix size `XS`/`S`, low-risk, in code the change already touches | Auto-fix. |
  | `Fix or follow-up`, any other case | Report. |
  | `Skip / follow-up` | Report. |
  | `Verify manually` | Confirm first, then fix or report. |
  | `Drop`, for a finding that holds in the code | Report as below the threshold. |

  - **Confirm first:** try to settle the effect in the checkout with a test or a measurement. When that confirms it, route the finding through the flow again with `Yes, by the code`. Report it as `Verify manually` only when the effect needs a person to look at it.
  - **Sub-target feedback:** whenever any delegate scores below `minScore`, also fix verified in-scope feedback holding that delegate below `minScore` so every delegate can reach the target score.

## 1. Check scope and checkout

- Work only in a local git checkout. If the user gave a remote PR link that is not checked out locally, stop and ask where to work.
- Default review target is the combined diff from `<merge-base>` to the working tree (`git diff <merge-base>` plus untracked files from `git status --short`), covering committed, pushed, staged, and unstaged changes together. Use a narrower scope if the user states one.
- Before round 1, fix any known issues and run relevant checks so council reviews a clean starting state.

## 2. Run the review-and-fix loop

Repeat for `round = 1..maxRounds`:

1. **Dispatch a read-only round:** follow `council` and `council-members` to launch all 3 delegates in parallel. Leave files untouched while any delegate is still reviewing the checkout. Give every delegate the same brief:
   - Read-only review. Inspect surrounding code, callers, configs, and tests.
   - Give an overall score out of 10 (`X/10`).
   - Classify each finding using the shared rubric:
     - **Must-fix:** correctness bug, behavior regression, security or data leak, crash/OOM/performance cliff, broken contract, or broken wiring/DI.
     - **Non-blocking:** minor edge case, style or clarity nit, or optional test coverage.
   - Cite exact `file:line`, origin (`regression`, `new bug`, or `pre-existing`), whether it is in scope of the change's stated goal (`Yes`, `No`, or `—` when unclear or not applicable), concrete failure scenario, and rough fix size (`XS`, `S`, `M`, `L`) for every finding.
   - In round 2+, include the updated diff, a short list of what changed since the prior round, and an instruction to stay within the original change's scope.

2. **Verify and select findings:** check every candidate finding directly against the code, then apply the fix policy to each one. This sorts the findings into three lists: auto-fix, report, and below the threshold. Drop out-of-scope requests and scope creep from sub-target feedback.

3. **Check stopping conditions:**
   - **Done:** all 3 delegates scored `>= minScore` and no auto-fixable findings remain. Exit the loop.
   - **`round == maxRounds` and not done** (either a delegate scored `< minScore` or auto-fixable findings remain): stop without editing further or starting another round. Report the round-by-round scores, list remaining and reported findings in the format below, and give a clear recommendation on whether applying fixes and running another round is worthwhile or hitting diminishing returns so the user can decide.

4. **Apply fixes and verify:** fix the findings on the auto-fix list. Fight scope creep across rounds. Run relevant checks (tests, lint, typecheck) and confirm they pass before starting the next round.

## 3. Report in chat

1. Print the round-by-round score table using `<Model> (<Effort>)`. If stopped at `maxRounds` or if reported findings remain, add a one-line `**Orchestrator call:**` summarizing whether continuing or fixing reported items makes sense.
2. For each round, list every fix that was applied, with its origin and `<N> of 3 models`, so the user can revert any single one. Name the checks that ran.
3. For any **remaining unfixed or reported findings**, list each using this layout (keep `Must-fix` / `Non-blocking` severity labels inside the per-model table only; leave them out of the overall summary, top metadata line, and recommendation reason):
   - Top metadata line (not bullets): `**Recommendation:** <Fix in this PR | Fix or follow-up | Skip / follow-up | Verify manually + brief reason> · **Found by:** <N> of 3 models · **Origin:** <origin> · **Fix size:** <size>`
   - Compact 3-row table listing all 3 delegates (`<Model> (<Effort>)`, using `—` when a delegate did not flag the issue, or when `In scope` is unclear or not applicable):
     `| Model | Found | Severity | Origin | In scope | Fix size | Notes |`
   - Three bullets: `**Where:**`, `**Impact:**` (for `Verify manually`, include the check steps with the wrong result to look for), and `**Suggested fix:**`.
4. **Below the threshold** (omit when empty): one line per finding with its `Found by` count and the reason the flow dropped it.
