---
name: debug-system
description: Diagnose workflow or API issues from reproducible evidence, without weakening tests or security.
---

# Debug System

1. Reproduce with synthetic input and capture exact error plus request ID.
2. Inspect stage timings, sanitized logs and current version.
3. Isolate input, state, model/tool call or assertion failure.
4. Change one factor; add regression coverage.
5. Re-run evidence check; report uncertainty and avoid destructive resets.

## Example
Example: simulate timeout after publication; verify a stored receipt and do not blindly repeat external writes.
