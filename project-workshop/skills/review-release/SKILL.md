---
name: review-release
description: Review a change for deployment readiness, quality, privacy and rollback before proposing release.
---

# Review Release

1. Review actual diff against intended base, and explain reason.
2. Check acceptance criteria, auth, secret handling, malicious inputs and tool boundaries.
3. Run appropriate tests; verify artifacts bind to exact version.
4. Show deploy plan, measured SLOs, rollback and missing evidence.
5. Prepare a readable PR summary, only publish when expressly authorized.

## Example
Example: propose a FastAPI release gate; list tests run and remaining live-provider checks. No automatic merge or deployment.
