# Enterprise AI engineering laboratory

This is a local, standard-library Python simulation. It never accesses Copilot, ADO, GitHub or Azure. No credentials, GPU or network needed.

1. Run `python -m unittest discover -v`.
2. Run `python adlc_gate.py`: see a clean case and blocked stale deployment, missing acceptance criterion and stale approval. Contrast broad text matching with exact heading matching.
3. Run `python timing_worksheet.py`: this is a hypothetical calculation, NOT measured provider performance. Replace with measured stage timings for identical PBIs; record quality alongside time.
4. If you choose to create a disposable sandbox repository with these files at its root, the included read-only illustrative GitHub Actions workflow runs the same offline test suite. Review action versions and pin vetted commits per your organization's policy. No workflow has been installed on your account.

## Next implementation
- Use a typed provider interface. First mock the direct API / SDK / CLI adapters. Test missing credentials, rate limits, timeout, malformed output and missing acceptance IDs.
- If an authorized Copilot account or BYOK provider is available, follow the official quickstart and authentication docs: https://docs.github.com/en/copilot/get-started/sdk-quickstart and https://docs.github.com/en/copilot/how-tos/copilot-sdk/auth/byok . Use a scoped permission handler and test with synthetic data. This does not run a live provider.
- For a real workflow verify deployment SHA, ADO permissions and exact PR/PBI snapshot; keep read-only analysis separate from publication. Store durable receipts and checkpoints, not the example's in-memory fake store.
- Replace the simple criterion checker with application-specific verified evidence. Plain Playwright tests should correctly fail intentional broken behaviors. No generic "test passes" claims.
- Do not call this lab production-ready software; it demonstrates requirements to implement in a real deployment.
