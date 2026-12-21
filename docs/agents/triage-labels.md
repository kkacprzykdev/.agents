# Triage Labels

The skills speak in terms of five canonical triage roles. This file maps those roles to the actual label strings used in this repo's issue tracker.

| Label in mattpocock/skills | Label in our tracker | Meaning                                  |
| -------------------------- | -------------------- | ---------------------------------------- |
| `needs-triage`             | `needs-triage`       | Maintainer needs to evaluate this issue  |
| `needs-info`               | `needs-info`         | Waiting on reporter for more information |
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

## Work in progress

- `in-progress` means an agent is implementing the issue in a PR. Other agents leave it alone unless the user names it.
- `/core-implement` sets it when it starts on a spec or a ticket, and removes `ready-for-agent`. It also marks each issue the spec supersedes, and for a ticket, the parent spec.
- The PR's `Closes` lines close these issues when it merges. For tickets, the user closes the spec and the issues it supersedes after the last ticket.
- When a PR is closed without merging, the user removes `in-progress` from its issues and puts `ready-for-agent` back on the spec or ticket.
