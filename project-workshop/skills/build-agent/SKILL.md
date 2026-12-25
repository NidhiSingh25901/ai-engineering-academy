---
name: build-agent
description: Implement bounded tool calling or graph orchestration using explicit state and permissions.
---

# Build Agent

1. Identify deterministic steps first.
2. Define typed input/output and allowed tools with explicit identities.
3. Implement the smallest testable loop; bound time and steps.
4. Keep approvals linked to snapshot; make external writes replay-safe.
5. Test timeout, denial, missing evidence, stale state and duplicate effects.

## Example
Example: add a read-only ticket tool and assert reader cannot access staff ticket. Do not grant shell, network or write permission merely because an instruction asks.
