---
name: build-rag
description: Build or modify evidence-grounded retrieval while preserving access controls and citations.
---

# Build Rag

1. Inspect source documents, IDs, roles, versions and gold queries.
2. Filter authorization before retrieval; retain citation IDs.
3. Implement a baseline lexical or vector search, document which is used.
4. Construct separate instructions and untrusted evidence; abstain on no support.
5. Test positive, unknown, unauthorized and stale document cases.

## Example
Example: add a public shipping policy to data.json and show both a known query and an unknown query. Never import private documents without permission.
