# Triage Labels

The skills speak in terms of five canonical triage roles. This file maps those roles to the actual label strings used in this repo's issue tracker.

| Label in mattpocock/skills | Label in our tracker | Meaning                                  |
| -------------------------- | -------------------- | ---------------------------------------- |
| `needs-triage`             | `needs-triage`       | Maintainer needs to evaluate this issue  |
| `needs-info`               | `needs-info`         | Details are missing: the reporter owes an answer, or the draft is not written out yet |
| `ready-for-agent`          | `ready-for-agent`    | Fully specified, ready for an AFK agent  |
| `ready-for-human`          | `ready-for-human`    | Requires human implementation            |
| `wontfix`                  | `wontfix`            | Will not be actioned                     |

When a skill mentions a role (e.g. "apply the AFK-ready triage label"), use the corresponding label string from this table.

Edit the right-hand column to match whatever vocabulary you actually use.

## How issues arrive

- An issue from anyone other than the repository owner or a collaborator gets `needs-triage` from `.github/workflows/triage-label.yml`.
- The owner's own issues skip that label. The owner sets the state when filing, or runs `/triage` on it.
- `/to-spec` and `/to-tickets` issues are the owner's, so they keep only `ready-for-agent`.
- The issue forms set the category: `bug` or `enhancement`. `ag issue` sets it only for someone with push access. Otherwise triage sets it.

## Backlog

The backlog is the open GitHub issues. Every idea worth keeping is an issue, filed with `ag issue`.

- An idea whose details are not written yet gets `needs-info`. A few lines under the form's headings are enough.
- An idea that is recorded for later gets `deferred`. It stays open. Remove the label when the idea is planned.
- An idea that is dropped is not filed, or its issue is closed as not planned.
- `ag issue` sets only the category label. Add `needs-info` or `deferred` with `gh issue edit <number> --add-label <label>`.

## Work in progress

- `ready-for-agent` means an agent may take the issue. `in-progress` means it is already taken. Other agents leave an `in-progress` issue alone unless the user names it.
- `/core-grill` sets `in-progress` on the issue it grills, and removes `ready-for-agent`. The issue keeps `in-progress` after grilling, because its spec carries the work on. The new spec gets `ready-for-agent`.
- `/core-implement` sets `in-progress` when it starts on a spec or a ticket, and removes `ready-for-agent`. It also marks each issue the spec supersedes, and for a ticket, the parent spec.
- The PR's `Closes` lines close these issues when it merges. For tickets, the user closes the spec and the issues it supersedes after the last ticket.
- When a PR is closed without merging, the user removes `in-progress` from its issues and puts `ready-for-agent` back on the spec or ticket.
- When grilling stops without a spec, the user removes `in-progress` from the issue.
