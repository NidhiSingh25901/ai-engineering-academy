---
name: plan-feature
description: Turn a feature request into a small implementable plan, acceptance checks and a scoped diff.
---

# Plan Feature

1. Read README, current tests and relevant files.
2. Convert requested behavior into observable acceptance criteria.
3. Sketch request → business logic → dependency → result and risks.
4. Make the smallest reversible change; add failing test first.
5. Run targeted and regression tests; report actual results and untested parts.

## Example
Use when starting a new feature. Example: plan the /ask endpoint and a 401 test. Stop before writes outside the chosen repo.
