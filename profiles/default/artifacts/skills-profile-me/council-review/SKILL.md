---
name: council-review
disable-model-invocation: true
description: Run a read-only 3-model council code review on a pull request or local changes, reporting verified findings with per-model breakdowns and fix recommendations, plus a GitHub comment draft when a PR link or number is given. User-invoked only.
---

# Council review

Run one read-only code review pass with three independent delegates using the `council` skill and the `council-members` rule. Leave PR descriptions untouched unless the user explicitly asks to edit one. In the chat report and GitHub comment draft, always display each delegate with its effort as `<Model> (<Effort>)` (for example, `Claude Opus 5.5 (High)`).

## 1. Resolve the target

- **PR link or number** (this repo or another): inspect read-only with `gh pr view`, `gh pr diff`, and `gh api` at the PR's head commit. Note that a PR reference was provided.
- **Local changes** (default when no PR link or number is given): inspect the combined diff from `<merge-base>` to the working tree (`git diff <merge-base>` plus untracked files from `git status --short`), covering committed, pushed, staged, and unstaged changes together. Use a narrower scope if the user states one.

## 2. Run one read-only council round

Follow `council` and `council-members` to resolve the three delegates and their efforts, and launch all three in parallel. Give every delegate the same self-contained brief:

- **Read-only:** edit no files, run no git mutations, and post nothing to GitHub.
- **Inspect beyond the diff:** read surrounding code, callers, configs, and tests before making a claim.
- **Score:** give an overall score out of 10 (`X/10`).
- **Shared severity rubric:**
  - **Must-fix:** correctness bug, behavior regression, security or data leak, crash/OOM/performance cliff, broken contract, or broken wiring/DI.
  - **Non-blocking:** minor edge case, style or clarity nit, or optional test coverage.
- **Evidence:** cite exact `file:line`, origin (`regression`, `new bug`, or `pre-existing`), whether it is in scope of the change's stated goal (`Yes`, `No`, or `—` when unclear or not applicable), concrete failure scenario, and rough fix size for every finding.

## 3. Verify and filter findings

Check every candidate finding directly against the code, then route it through this flow. The flow decides what is kept and which recommendation it gets.

```mermaid
flowchart TD
    A["Finding from a delegate"] --> B{"Does it hold in the code?"}
    B -- No --> X["Drop"]
    B -- Yes --> C{"How many delegates found it?"}

    C -- "3 of 3" --> P
    C -- "2 of 3" --> D{"Must-fix?"}
    C -- "1 of 3" --> N1
    D -- Yes --> P
    D -- No --> N1

    subgraph EXTRA["Found by 1 or 2 of 3"]
        N1{"Pre-existing?"}
        N1 -- No --> N2{"Is there an effect a user or a caller can notice?"}
        N2 -- "Yes, by the code" --> N3{"Can I follow the failure in the code, step by step?"}
        N2 -- "Cannot tell from the code" --> V1{"Is the mechanism confirmed, and is there a concrete check?"}
        N3 -- Yes --> MN{"Must-fix?"}
    end

    subgraph MAIN["Found by 3 of 3, or 2 of 3 and must-fix"]
        P{"Pre-existing?"}
        P -- No --> M{"Must-fix?"}
        M -- No --> S1{"Out of scope, or a risky fix?"}
        S1 -- No --> S2{"Judgment call or product trade-off?"}
        S2 -- No --> S3{"Fix size"}
    end

    N1 -- Yes --> X
    N2 -- "No, by the code" --> X
    N3 -- No --> X
    V1 -- No --> X

    V1 -- Yes --> F4["Verify manually"]
    MN -- Yes --> F1["Fix in this PR"]
    MN -- No --> F2["Fix or follow-up"]

    P -- Yes --> F2
    M -- Yes --> F1
    S1 -- Yes --> F3["Skip / follow-up"]
    S2 -- Yes --> F2
    S3 -- "XS or S" --> F1
    S3 -- "M" --> F2
    S3 -- "L" --> F3
```

How to answer each decision:

- **Must-fix?** Yes when your verification confirms the finding meets the must-fix rubric, or it blocks CI or merge. At the `2 of 3` gate, at least one flagging delegate must also have marked it must-fix.
- **Pre-existing?** Decide against the merge-base, whatever origin the delegate gave.
- **Is there an effect a user or a caller can notice?** An effect is wrong behavior or a slowdown someone would notice. Style, clarity, and test coverage findings are `No, by the code`. Answer `Cannot tell from the code` only after tracing the callers yourself, when the effect still depends on a runtime fact the code does not settle (how often something runs, timing, measured cost).
- **Can I follow the failure in the code, step by step?** Yes when you can cite `file:line` for every step from trigger to wrong result.
- **Is the mechanism confirmed, and is there a concrete check?** Yes when the cause is confirmed at exact lines, and you can write steps a human can run in a few minutes, with the wrong result to look for.
- **Fix size:** `XS`, `S`, `M`, or `L` with a rough line estimate.

The four recommendations are an orchestrator call:

- `Fix in this PR` — the change caused it, and it is a must-fix or a small, safe, in-scope fix.
- `Fix or follow-up` — the author decides whether to fold it in or defer it. Every pre-existing finding lands here, even when small.
- `Skip / follow-up` — the fix is large, risky, or out of scope.
- `Verify manually` — the cause is confirmed and the effect is not. It never blocks approval. The author or the user decides whether to run the check.

For each kept issue, determine:

- **Recommendation:** the exit the flow reached.
- **Found by:** `<N> of 3 models`.
- **Origin:** `regression`, `new bug`, or `pre-existing`.
- **Fix size.**
- **Where** (exact `file:line`), **Impact** (concrete failure scenario, and for `Verify manually` the check steps with the wrong result to look for), **Suggested fix**, and the **per-model breakdown** for all 3 delegates (including `In scope`: `Yes`, `No`, or `—`).

Keep `Must-fix` / `Non-blocking` severity labels inside the per-model breakdown table only; leave them out of the overall summary, top metadata line, and recommendation reason so one delegate's severity label is not overstated as consensus.

A dropped finding that holds in the code is **below the threshold**. Keep a one-line note of each for the chat report.

The review is done when every finding has reached an exit of the flow and every kept finding has been verified against the code at exact line numbers.

## 4. Report in chat

1. Print the score table using `<Model> (<Effort>)` (include prior round columns when reviewing a follow-up round), followed by `**Orchestrator call:**` summarizing the overall recommendation across the kept issues. When kept findings include pre-existing, optional, or `Verify manually` items that do not all need to land in the same PR, leave the scope call to the author and offer 2–3 concrete options naming the findings by number (for example, `finding 1`, `findings 2–5`). When every kept finding is `Verify manually`, state that the PR is ready to approve from the code review side, and make one option merging as is with the checks as a follow-up.
2. List the kept issues (or `None` if nothing met the threshold). For each issue, use this layout:
   - Top metadata line (not bullets): `**Recommendation:** <call + brief reason> · **Found by:** <N> of 3 models · **Origin:** <origin> · **Fix size:** <size>`
   - Compact 3-row table listing all 3 delegates (use `—` when a delegate did not flag the issue, or when `In scope` is unclear or not applicable):
     `| Model | Found | Severity | Origin | In scope | Fix size | Notes |`
   - Three bullets: `**Where:**`, `**Impact:**`, and `**Suggested fix:**`.
3. **Below the threshold** (chat only, omit when empty): one line per finding with its `Found by` count and the reason the flow dropped it. Leave these out of the GitHub comment draft.
4. **GitHub comment draft:**
   - **PR link or number provided:** draft a ready-to-paste GitHub comment in constructive teammate prose (full sentences, no semicolons). Always refer to findings as `finding 1` / `findings 2–5` (never `#1` / `#2`, which GitHub autolinks to repository issues and PRs). Never post the comment automatically.
     - **At least one issue kept:**
       - Two-sentence intro naming all 3 models with effort and pointing to the per-issue counts below (for example, `"I used the council skill to review this PR with 3 independent AI models: <Model A> (<Effort>), <Model B> (<Effort>), and <Model C> (<Effort>). Each finding below shows how many models independently flagged it and includes a per-model breakdown."`).
       - `**Overall recommendation:**` summarizing what to fix in the PR, with the same scoping options as the orchestrator call. When kept findings include pre-existing, optional, or `Verify manually` items, note that not everything has to land in this PR and list 2–3 concrete scoping options naming the findings (for example, `"Fix only finding 1 if you want..."`, `"Check findings 1 and 2 if you want..."`, `"Merge as is and do both checks as a follow-up..."`) so the author can decide scope.
       - Score table directly before issue 1 (`| Model | Round 1 |`, adding prior round columns such as `| Model | Round 1 | Round 2 |` on follow-up rounds).
       - For each issue: the top metadata line (`**Recommendation:** <call> · **Found by:** <N> of 3 models · **Origin:** <origin> · **Fix size:** <size>`), the three bullets (`**Where:**`, `**Impact:**`, `**Suggested fix:**`), and the 3-row per-model breakdown table (`| Model | Found | Severity | Origin | In scope | Fix size | Notes |`) directly below the bullets.
     - **No issues kept (clean pass):**
       - One-sentence intro naming the review round (if follow-up), reviewed commit, and all 3 models with effort.
       - Score table (`| Model | Round 1 |`, or `| Model | Round 1 | Round 2 |` on follow-up rounds).
       - One-line `**Overall recommendation:**` stating the PR is ready to approve as reviewed, noting that prior round findings are verified fixed (on follow-up rounds) and no remaining issues met the threshold.
   - **No PR link or number provided (local review):** skip the comment draft.
