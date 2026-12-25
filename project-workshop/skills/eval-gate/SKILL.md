---
name: eval-gate
description: Create reproducible gold fixtures and fail a release on critical regressions.
---

# Eval Gate

1. Freeze input snapshots, expected outcomes and model configuration.
2. Add deterministic validators and negative controls; separate held-out cases.
3. Run baseline and candidate under the same conditions.
4. Report protected regressions, passed/failed/not-run, cost and latency.
5. Fail CI for required failures; review suspicious judge disagreements.

## Example
Example: make the expected heading appear only in a footer; prove a scoped assertion rejects it.
