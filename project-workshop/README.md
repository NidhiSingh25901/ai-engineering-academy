# Build a QA Knowledge Assistant, step by step

This repo is a **learning implementation**, not a ready-to-deploy enterprise product. All data is synthetic. The default code uses a deterministic scripted model. No real ADO, GitHub, Azure or model API is contacted. You can run the actual FastAPI application and the offline framework examples.

## Windows / PowerShell
Unzip the download and open the `project-workshop` directory in VS Code. Open its terminal. Check `python --version` (3.11+). Run:
```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements-api.txt
.\.venv\Scripts\python.exe -m unittest discover -v
.\.venv\Scripts\python.exe -m uvicorn app:app --host 127.0.0.1 --port 8000
```
Open http://127.0.0.1:8000 in your browser, then http://127.0.0.1:8000/docs to explore the API. Stop with Ctrl+C. No activation required. Do not expose localhost demo token authentication on the Internet.

## Linux/macOS
```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements-api.txt
.venv/bin/python -m unittest discover -v
.venv/bin/python -m uvicorn app:app --host 127.0.0.1 --port 8000
```
If using Windows commands substitute your .venv Python path in examples below.

## Follow the project in order
1. `python core.py` — see the synthetic dataset, scripted model, authorization and tool routing.
2. Read data.json and core.py. Trace one refund query through tokenize → filter → rank → prompt → answer → validator. Try an unknown query, then the staff discount as reader and staff.
3. Start the API as above; inspect the request/response in browser dev tools or FastAPI /docs. Change the frontend question, watch HTTP status and citation. A 200 response only indicates the API handled the request, not proof of correctness.
4. `python workflow.py` — inspect SQLite state machine, approval hash and duplicate-write prevention; test recovery using `test_workshop.py`. Real services must also reconcile external effects and authenticate approvals.
5. `python evals.py` — compare fixed input/output cases; run `python -m unittest discover -v` before changing anything. Change a keyword or inject a fake answer; verify tests catch a regression; revert the change or repair it.
6. While the API is up, run `python benchmark.py` from a second terminal. This measures a local serial synthetic workload, not GPU inference or real model latency. Record samples, successful answers, p50 and p95.
7. Read Dockerfile and .github/workflows/qa-workshop.yml. They are examples for your sandbox, not deployed production infrastructure. Pin approved versions and use real authenticated staging with service credentials, limits, redaction and operational monitoring before deployment.

## Framework workshop
Create a separate virtual environment for optional dependencies. This avoids conflicting packages. The core LangChain and LangGraph examples require a small set of tested versions:
```sh
python -m pip install -r examples/requirements-langgraph.txt
python -m examples.langchain_chain
python -m examples.langgraph_flow
```
For the additional offline examples:
```sh
python -m pip install -r examples/requirements-frameworks.txt
python -m examples.langchain_agent
python -m examples.pydantic_agent
python -m examples.haystack_retriever
python -m examples.llama_index_demo
python -m examples.langsmith_target
```
The scripted fake model and mock embeddings are not evidence of model intelligence, semantic relevance or live-provider tool reliability. Refer to the website's verification labels and framework docs if the dependency/API version changes.

Additional guarded recipes in examples/ are for OpenAI Responses, OpenAI Agents SDK, Copilot SDK, Google ADK and Microsoft Agent Framework. They require an authorized account/key and installed provider package (or Azure identity); no calls were made to paid endpoints. Read the actual official docs, use a separate fresh environment and set model/deployment variables to an allowed model. Only set WORKSHOP_ENABLE_LIVE=yes after you decide to make a live call. For ADK, follow the official project setup to expose the factory as the app's agent; it is configuration, not a complete served application. Never use a live customer ticket or production secret for learning. A real answer must be validated, not trusted just because it came from a framework.

## Optional live provider recipe setup (not executed in this workshop)
Choose only one provider at a time, in a fresh isolated environment. Check the linked current official documentation, model availability and cost. Do not reuse corporate or private data.
- OpenAI Responses: `python -m pip install openai`; configure OPENAI_API_KEY and OPENAI_MODEL.
- Anthropic Messages: `python -m pip install anthropic`; configure ANTHROPIC_API_KEY and ANTHROPIC_MODEL.
- Google Gemini: `python -m pip install google-genai`; configure GEMINI_API_KEY and GEMINI_MODEL.
- OpenAI Agents SDK: `python -m pip install openai-agents`; configure an allowed model and key.
- Copilot SDK: `python -m pip install github-copilot-sdk`; configure approved authentication and COPILOT_MODEL.
- Microsoft Agent Framework: follow the Foundry provider quickstart; install the documented agent-framework and azure-identity packages. Configure approved Azure identity, FOUNDRY_PROJECT_ENDPOINT and FOUNDRY_MODEL.
- Google ADK: follow the ADK quickstart (google-adk), configure the official agent package and adapt the supplied factory.
- MCP server: install the supported `mcp` package; run `python -m examples.mcp_server` only in a deliberately configured synthetic test client, then verify the tool contract.
Set WORKSHOP_ENABLE_LIVE=yes only for an explicitly authorized model call. Without opt-in, the scripts refuse to make live calls. Agent outputs in these recipes are not release evidence until you evaluate them. No provider key is supplied or requested.

## Skills
Original read-only procedure examples live in skills/*/SKILL.md. A skill is reusable guidance, not a permission grant. Review before installing; do not execute arbitrary scripts from the internet. Copy one into the project's agent skill directory as documented for your chosen coding assistant. No installation or credential setup is performed by this project.

## Production gap checklist
- Replace demo tokens with proper authenticated and authorized server-side identities. Tenant isolation must be enforced in data access.
- Replace mock model with a provider adapter and validated outputs; record model/date/config and evaluate against held-out human-reviewed cases.
- Replace SQLite single-process demo workflow with a durable deployment appropriate to concurrency, state migrations, replays, authenticated approvals and external write reconciliation.
- Add rate limits, deadlines, queue, secret manager, telemetry redaction, audit, network restrictions, content policy, incident/rollback and ongoing evals.
- Pair every acceptance criterion with a meaningful executed test; never ship if a protected case fails or was not run.
