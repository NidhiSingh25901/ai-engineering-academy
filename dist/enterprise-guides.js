/* Enterprise applied-AI extension; official docs checked Dec 25 2026. Revised for STE-inspired clear language. */
window.HANDBOOK.push(...[
  {
    "id": "copilot-platform",
    "group": "GitHub & Microsoft",
    "title": "GitHub Copilot · product surfaces, custom agents and model choice",
    "lead": "The same product name can refer to different ways to run an agent. Before choosing a method, identify where the work runs. Identify who controls the tools and which results the method returns.",
    "related": [
      "sdk-cli-cloud",
      "framework-choice",
      "tools",
      "mcp",
      "security"
    ],
    "flow": [
      "Developer or external trigger",
      "Choose IDE / CLI / SDK / cloud task",
      "Select eligible model and context",
      "Agent harness invokes authorized tools",
      "Validate artifact, tests and diff",
      "Human-controlled merge or publish"
    ],
    "sections": [
      [
        "Copilot vs GPT vs GitHub Actions",
        "GitHub Copilot is a product. Its agent harness can use supported AI models from different developers. GPT, Claude, Gemini and MAI are model families. They perform inference. GitHub Actions orchestrates runners and jobs. GitHub Models provides a model experimentation/inference surface. Copilot is not synonymous with OpenAI, nor is a workflow a model. The same model may behave differently when tools, prompts and context are different.",
        "Draw five boxes for GitHub Actions, Copilot harness, chosen model, Git repository and validation suite. Label the data crossing each boundary.",
        "https://docs.github.com/en/copilot/concepts/agent-capabilities/about-agents/about-github-copilot-agents"
      ],
      [
        "IDE assistant and agent mode",
        "Inline completions predict code near the cursor. Chat answers questions. Agent mode can inspect files, edit the workspace and run permitted tasks to achieve a goal. The IDE supplies local workspace context and user interaction. The IDE is useful when a developer is present. For an unattended production job, use a supported automation interface. Limit its identity and use machine-readable results.",
        "Create a small, isolated practice repository with a test that fails on purpose. Ask an IDE agent to explain the failure. Review the diff before you run tests.",
        "https://docs.github.com/en/copilot/how-tos/copilot-in-your-ide/use-copilot-agents/use-agent-mode"
      ],
      [
        "CLI vs SDK vs cloud agent",
        "A command-line interface (CLI) is a terminal program. A noninteractive prompt starts a job with defined limits. Then inspect its output, exit status, files and logs. A software development kit (SDK) gives your application an interface to the harness. Your application controls sessions, tools, events and saved state. A cloud agent runs a managed task in an isolated remote workspace, often creating PR work rather than using your existing runner process. Direct provider API gives raw model/tool messages and requires you to implement the harness. Pick by artifact, control, auth and measured cost, not marketing or assumed universal speed.",
        "Choose the surface for short JSON extraction, multi-file code editing, asynchronous PR work and a stateful web service. Explain trade-offs.",
        "https://docs.github.com/en/copilot/concepts/copilot-surfaces/copilot-cli"
      ],
      [
        "Custom instructions, prompt files, agents, skills",
        "Repository instructions supply persistent coding rules. Prompt files describe reusable tasks. Custom agents define roles and, where supported, model and tool choices. Skills group reusable instructions and resources. Hooks can intercept lifecycle events for validation or policy. MCP exposes external tools and resources. Keep instruction scope clear and store procedures in version control, not secrets. Instructions are not permission enforcement.",
        "Create a project instruction for deterministic tests, a repeatable PBI analysis prompt and a read-only reviewer role. Test that the reviewer cannot publish.",
        "https://docs.github.com/en/copilot/reference/customization-cheat-sheet"
      ],
      [
        "Model choice, availability and cost",
        "Supported models differ by surface, plan, organization policy, date, region and attachment/tool support. Copilot plan access is different from a direct model provider key. An included model may consume usage-based allowance. BYOK uses your provider billing where supported; Actions runner minutes and other service charges can still apply. Read supported-model, billing and policy docs before choosing. Compare actual cost per successful task with identical workload, not only token price.",
        "Record the exact selected model/version, mode, authentication, runtime and outcome. Compare a cheap extraction model and a capable coding model on a held-out ticket set.",
        "https://docs.github.com/en/copilot/reference/ai-models/supported-models"
      ],
      [
        "Cloud coding agent and PR safety",
        "A cloud agent can work asynchronously on a requested repository task, prepare changes and provide PR evidence. It needs permitted repository access, workflow policy and a configured environment. Do not treat generated commit/PR as an approved or deployed change. Inspect actual base and head diff, tests, dependency changes and workflows; enforce branch rules and human approvals. Distinguish user-facing cloud task from a local IDE agent.",
        "Start from a synthetic issue in a sandbox repository. Define acceptance criteria and verify an actual defect fails its test. A draft PR is not permission to merge.",
        "https://docs.github.com/en/copilot/how-tos/use-copilot-agents/cloud-agent/use-cloud-agent-on-github"
      ],
      [
        "GitHub Models is separate",
        "GitHub Models offers model catalog, prompt experimentation and developer inference capabilities, separate from a Copilot agent harness. Compare outputs using a dataset and record prompt configuration. A platform may expose several underlying provider models, but the feature contracts, availability and billing can differ from the providers' direct endpoints. Do not assume an arbitrary model can be invoked identically everywhere.",
        "Compare two models on a synthetic QA acceptance-criteria JSON task. Export exact input/output and evaluate with your own schema checker.",
        "https://docs.github.com/en/github-models"
      ]
    ],
    "lab": "Make a four-column architecture decision record for direct API, IDE/CLI, SDK and cloud agent. Build a read-only synthetic ticket extractor first, then use a coding surface for a single test file. Track stage duration, validation failures, model and usage; choose a default and a bounded fallback."
  },
  {
    "id": "copilot-sdk",
    "group": "GitHub & Microsoft",
    "title": "Copilot SDK and CLI · build, stream, resume, authenticate",
    "lead": "The SDK lets software control an agent session. The CLI gives users a terminal interface. Neither guarantees that inference is faster or the tests are correct.",
    "related": [
      "sdk-cli-cloud",
      "memory",
      "tools",
      "observability",
      "deployment"
    ],
    "flow": [
      "Start client / process",
      "Create scoped session with model config",
      "Send versioned prompt and inputs",
      "Handle tools, streaming and permission events",
      "Validate typed result and persist receipt",
      "Resume or stop with bounded policy"
    ],
    "sections": [
      [
        "SDK architecture and installation",
        "The Copilot SDK manages a client connection to the Copilot CLI/server harness. Supported languages and versions vary. The current quickstart documents Python, TypeScript, Go, Rust, .NET and Java. Some SDK packages include the CLI. For Python, use a clean virtualenv and install the documented github-copilot-sdk package; for TypeScript, use the official @github/copilot-sdk package. Verify version and API options before coding. A session is not a new training run.",
        "If you have authorized account access, install in an isolated practice repository. Print the version. Create a no-write session. Send a harmless question.",
        "https://docs.github.com/en/copilot/get-started/sdk-quickstart"
      ],
      [
        "Client, session and event lifecycle",
        "The typical application starts a CopilotClient, configures a session and sends an input. It receives final responses or subscribed events; close resources even when errors occur. Streaming improves responsiveness, not necessarily total compute. Parse final typed outputs after the model/tool loop finishes. Do not mark the pipeline passed on a partial event or nonempty text. Persist separate run, session and PBI IDs.",
        "Write pseudocode for try/finally client shutdown, bounded waiting, cancellation, final schema parsing and stage telemetry. Mock timeouts before using a real provider.",
        "https://docs.github.com/en/copilot/get-started/sdk-quickstart"
      ],
      [
        "Authentication and BYOK",
        "GitHub-hosted Copilot auth and BYOK provider config are distinct. The current SDK BYOK docs include OpenAI-compatible endpoints, native Anthropic, Microsoft Foundry and compatible local services. Configure provider type, base URL, exact deployment/model ID, wire protocol and secret through environment/approved secret manager. Test endpoint compatibility for tools, streaming and schema; not every OpenAI-compatible API implements every feature. BYOK changes billing to the provider for eligible model requests. Do not promise a free model or free runner.",
        "Make an environment-only config with fake endpoint and model; test missing key, wrong model, 401, 429 and timeout. Do not hardcode or print secrets.",
        "https://docs.github.com/en/copilot/how-tos/copilot-sdk/auth/byok"
      ],
      [
        "Custom tools and permission handlers",
        "A custom tool binds a schema to your actual function. An agent permission event asks the host for capability, but the business logic still must check repository, ticket, tenant, path and operation. Use allowlisted read tools and a deny-by-default permission handler. Avoid approve-all outside controlled examples. External MCP calls must be authenticated and scoped. Reject stale snapshots before writes.",
        "Define read_pbi and read_pr_diff on synthetic fixtures, with permissions. Verify a request to modify a different work item is blocked.",
        "https://docs.github.com/en/copilot/concepts/prompting-and-context/programmatic-tool-calling"
      ],
      [
        "Session persistence and recovery",
        "Resume restores a session's context where supported. It might not restore child processes or external changes. Store task checkpoint and input hash in your application. If the model times out, classify the state: no external action, confirmed write, or uncertain write. Retry read-only work with bounded budget; reconcile before repeat writes. Keep provider fallback on the same input snapshot and approval scope.",
        "Simulate a restart after test generation and confirm the workflow resumes from the checkpoint without creating duplicate tests.",
        "https://docs.github.com/en/copilot/how-tos/copilot-sdk/features/session-persistence"
      ],
      [
        "CLI programmatic mode and isolation",
        "Invoke the CLI noninteractively using documented options and an explicitly allowed workspace/tool set. Capture structured output where supported or a validated artifact file; exit codes are runner outcomes, not semantic quality. Avoid string interpolation of user/PR text into shell commands; pass data via a file or argument vector. Limit timeout, filesystem and network, and retain sanitized output. Avoid all-tools permissions; spec generation does not need GitHub write permissions.",
        "Make a fake CLI subprocess that returns incomplete JSON, nonzero status, and timeout. In each case show the validator reports failure instead of success.",
        "https://docs.github.com/en/copilot/how-tos/copilot-cli/automate-copilot-cli/run-cli-programmatically"
      ],
      [
        "Hooks, custom agents and benchmark design",
        "SDK hooks intercept events and can modify or enforce policy; custom agents enable specialization where supported. Use a deterministic job for known order, an agent only for uncertain generation. To compare SDK, CLI or provider API, control model, reasoning, prompt, checkout, permissions, data, max steps, output and warm/cold start. Measure startup, inference, exploration, test generation and execution separately, and report accuracy gaps.",
        "Make a table for 5 same-input trials. Compare p50 and p95 latency if the sample size is sufficient. Compare the generated tests, mapped acceptance criteria (AC) and cost. Explain why a simultaneous model and interface change obscures the cause.",
        "https://docs.github.com/en/copilot/how-tos/copilot-sdk/features/hooks"
      ]
    ],
    "lab": "Implement a mocked client adapter with create_session, send, timeout, schema validation and resume. Use the enterprise offline lab for identical cases. If you have permission to call a provider, use its official quickstart to implement the same adapter. Add permission checks. Compare results with the same ticket and model."
  },
  {
    "id": "github-actions",
    "group": "GitHub & Microsoft",
    "title": "GitHub Actions · workflows, runners, CI and secure execution",
    "lead": "A workflow runs jobs and steps in a reproducible order. The workflow controls the AI step. The AI does not decide whether the release succeeds.",
    "related": [
      "sdk-cli-cloud",
      "deployment",
      "security",
      "observability",
      "capstone-qa"
    ],
    "flow": [
      "Trigger with validated inputs",
      "Checkout exact SHA; setup dependencies",
      "Run analysis and validation jobs",
      "Pass validated artifact to next job",
      "Run deterministic tests and quality gate",
      "Publish artifacts; block unsafe release"
    ],
    "sections": [
      [
        "Workflow syntax and event model",
        "YAML defines triggers such as manual dispatch, push, pull request, schedule and repository dispatch, jobs, runners and steps. Each job can specify permissions and timeout. A step can invoke an action or script. ADO events are external to GitHub. A permitted bridge or polling job can supply a validated, authenticated payload. Treat issue bodies, PR titles and event inputs as data, not shell commands or hidden instructions.",
        "Make a manual workflow accepting an opaque PBI ID. Validate that numeric ID in a script before fetching anything. Do not interpolate it directly into shell.",
        "https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax"
      ],
      [
        "Runners, job boundaries and needs",
        "Hosted or self-hosted runner executes processes and has its own files, environment and credentials. Jobs may run on different machines. Do not assume a file written by one job exists in the next. Use needs for scheduling dependencies, job outputs for small data and artifacts for larger validated files. Matrix strategies fan out independent tests, not stages with sequential dependencies.",
        "Draw analyze → generate → review → spec → execute as jobs. Identify where parallelism is safe (independent tests) and where it changes results (review before generation).",
        "https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax"
      ],
      [
        "Caching, artifacts and workflow reuse",
        "Dependency caches can reduce setup time. They do not prove task correctness. Use keys based on lockfiles and platform. Artifacts store explicit outputs such as approved test plan, trace or report. Do not store tokens or sensitive customer data. Reusable workflows standardize jobs/permissions; composite actions standardize repeated steps. Pin trusted actions and dependency versions where practical. Reusing a workflow is not reusing prompt context.",
        "Pass a JSON artifact with a recorded SHA-256 and validate it on download. Change the file and show the validation job rejects it.",
        "https://docs.github.com/en/actions/reference/workflows-and-actions/reusing-workflow-configurations"
      ],
      [
        "Permissions, identity and secrets",
        "GITHUB_TOKEN is scoped to a workflow job/repository and is not a universal Copilot token or an ADO credential. GitHub App installation tokens, short-lived OIDC federation, fine-grained PATs and provider API secrets have different uses and scope. Grant contents:read to analysis; write only to a separate approved publication job with appropriate permission. Prevent tokens from fork/untrusted PR contexts. Never log credentials.",
        "Use a read-only job and a separate gated publisher. Document each identity, secret location, allowed operations and revocation path.",
        "https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-with-reusable-workflows"
      ],
      [
        "Concurrency, cancellation, retries and duplicate triggers",
        "Overlapping workflows can analyze the same ticket twice. Use a concurrency group keyed to the validated work item and snapshot when possible, plus a durable ledger for external effects. Decide whether new versions cancel obsolete work. Do not cancel a publication in the middle without reconciliation. Retry safe network reads, bound attempts, and expose unknown outcomes explicitly. A job rerun should not create duplicate test cases.",
        "Trigger the same case twice in your fake ledger, then simulate a write followed by a timeout. Verify one receipt and no duplicate external change.",
        "https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax"
      ],
      [
        "CI gates, summaries and artifact integrity",
        "Fail a job when a deterministic contract or protected regression fails. Report passed, failed, blocked and not-run separately. Publish test artifacts and traces even when execution fails, but redact secrets. Tie the artifact and test command to expected commit SHA, deployment build and PBI snapshot. Use protected branches, environment approvals and explicit reviewers for write/deploy operations.",
        "Create a clean pipeline that passes and a deliberately broken fixture that returns nonzero. Show test evidence for the exact commit and correct target deployment.",
        "https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax"
      ],
      [
        "Speeding up agent-heavy workflows",
        "First, measure the time of each stage. Include the runner queue, checkout, installation, model startup, reasoning, browser discovery, tool calls, test execution and review. Cache safe setup, reuse stable metadata and page objects, run independent tasks concurrently, avoid repeated app navigation, and bound repair loops. Do not skip acceptance-criteria coverage for speed. Benchmark on identical input and compare validated output quality.",
        "Use the simulator to compare sequential work with parallel independent work and cached setup. Validate the same evidence. Record which stage reduced its time.",
        "https://docs.github.com/en/copilot/how-tos/copilot-cli/automate-copilot-cli/automate-with-actions"
      ]
    ],
    "lab": "Download the enterprise lab and example read-only workflow. Run the Python tests locally. Inspect the workflow YAML and copy it only into a sandbox repository you authorize. It uses no AI key and deliberately tests both success and blocked outcomes. Add a real analysis adapter after the deterministic gates are proven."
  },
  {
    "id": "github-agentic",
    "group": "GitHub & Microsoft",
    "title": "GitHub Agentic Workflows (gh-aw) · Markdown to protected automation",
    "lead": "A standard YAML workflow can call an AI program. GitHub Agentic Workflows is a distinct tool. Both use Actions, but gh-aw adds a compile-time and runtime policy layer.",
    "related": [
      "sdk-cli-cloud",
      "agent-loop",
      "mcp",
      "security",
      "deployment"
    ],
    "flow": [
      "Markdown instructions + YAML frontmatter",
      "Compile workflow lockfile",
      "GitHub Actions trigger and runner",
      "Selected AI engine in bounded context",
      "Proposed safe output",
      "Separate validated write or no change"
    ],
    "sections": [
      [
        "What gh-aw is",
        "GitHub's Agentic Workflows project takes a Markdown workflow file that mixes structured configuration and a natural-language task and compiles it to an Actions workflow. Actions still provides event triggers, logs, runners and orchestration. The tool adds an agent engine, integration and guarded output mechanisms. The documented setup is distinct from manually installing Copilot CLI in a normal YAML job.",
        "Compare a manually authored CI workflow and a compiled gh-aw workflow. Identify which layer specifies trigger, model engine, permissions and agent instructions.",
        "https://github.github.com/gh-aw/introduction/how-they-work/"
      ],
      [
        "Markdown frontmatter and lockfile compilation",
        "Frontmatter declares the supported configuration, such as triggers, tools, permissions and engine. The remaining text describes the task. Use the documented CLI/compiler to produce the generated lock workflow and review it as executable infrastructure. Pin tool/version where practical, preserve the source and generated lock together, do not hand-edit the lock, and recompile after source changes. Read the version's compiler output and error diagnostics.",
        "Create a read-only issue triage workflow in a scratch repository from official docs. Compile, inspect generated permissions and confirm it does not have permission to deploy.",
        "https://github.github.com/gh-aw/reference/compilation-process/"
      ],
      [
        "Engines and authentication",
        "Current gh-aw documentation lists Copilot, Claude Code, Codex, Gemini and Pi as engine options. They are harness integrations, not interchangeable model identities. Engine choice determines compatible model keys, auth and available tools; organization entitlements and policies may apply. Authenticate through documented approved mechanisms, never favor an engine merely because a marketing benchmark is higher. Compare quality per successful task and latency.",
        "Make an engine decision table. Include authentication, exact model, output evidence and sandbox. Include agent minutes, API cost, privacy policy and fallback scope.",
        "https://github.github.com/gh-aw/introduction/how-they-work/"
      ],
      [
        "Safe outputs and two-phase writes",
        "A core design is to let the AI propose structured outputs rather than freely perform every repository mutation. Configured safe-output operations are validated and executed through a bounded channel. Limit the type, number and scope of comments/PRs or other writes; ensure untrusted issue content cannot expand authority. This reduces risk but does not replace repository rules, business authorization and human review for critical actions.",
        "Design a read-only analysis producing a proposed comment. Reject a proposed action targeting an unrelated issue, and cap output count.",
        "https://github.github.com/gh-aw/reference/safe-outputs/"
      ],
      [
        "Sandbox, MCP and network restrictions",
        "Limit repository data and configured tools, network access and credentials. MCP server capabilities are useful for source integrations, but server content and tool results can contain injected instructions. Never trust a prompt to enforce secrets or permissions. Use network allowlists, scoped external identities, artifact validation and limited shell access. A fetched website must not decide what external actions are permitted.",
        "Create a fictional issue with a fake instruction to expose a secret. Prove that the instruction stays in untrusted input. Prove that it cannot call a forbidden tool.",
        "https://github.github.com/gh-aw/introduction/architecture/"
      ],
      [
        "Adopt gradually and evaluate",
        "Start with a daily read-only summary or issue triage, then introduce a tightly scoped proposed output. Use a versioned eval dataset and deterministic checks on raw outputs before granting writes. A generated draft PR is reviewable, not automatically correct. Inspect workflow logs, model errors, tool use and cost. Keep rollback by reverting the versioned workflow source and compiled artifact. Experimental features should be used only when their stability and policies meet your needs.",
        "Run the same synthetic issue cases with conventional script and an agentic workflow. Record which one is simpler, correct and cheaper for each step.",
        "https://docs.github.com/en/actions/tutorials/develop-agentic-workflows-in-github-actions"
      ]
    ],
    "lab": "Prototype a read-only repository triage workflow using the current documentation. Compile and inspect its permissions; feed a hostile issue and a normal issue. Compare results to a deterministic checker. Only add a configured proposed PR safe-output after acceptance gates and repository policies are approved."
  },
  {
    "id": "adlc-design",
    "group": "GitHub & Microsoft",
    "title": "ADLC portfolio · ADO to Playwright evidence, end to end",
    "lead": "Use your QA background to build applied AI systems. The system must show exactly which requirements it tested. A large test count is not sufficient evidence.",
    "related": [
      "capstone-qa",
      "sdk-cli-cloud",
      "agent-evals",
      "langgraph-durable",
      "structured",
      "tools"
    ],
    "flow": [
      "Read ADO PBI and linked PR",
      "Check deployment SHA and freeze input",
      "Analyze acceptance criteria and risk",
      "Generate → independent review → bounded repair",
      "Generate Playwright specs using scoped context",
      "Review exact assertions and execution evidence",
      "Release gate; approved idempotent publication"
    ],
    "sections": [
      [
        "Trigger and immutable analysis input",
        "Query authorized ADO work items in the QA Testing state, resolve links to the correct PR/repository and retrieve description, AC and diff. Verify source revision and deployment commit/build against an approved QA environment, not merely that the environment URL responds. Freeze PBI ID/revision, PR head SHA, deployment ID and project; hash canonical input. If deployment is stale or links are missing, block before model analysis.",
        "Use synthetic work items with three states: correct deployment, stale commit, missing PR. Only the first proceeds.",
        "https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/"
      ],
      [
        "Analysis schema and requirement traceability",
        "Have analysis produce a typed list with stable IDs, exact source references, risk, impacted areas and uncertainty. Generated cases map to one or more criterion IDs; include steps, test data, expected assertions, priority and source. A deterministic validator requires every required criterion and rejects duplicate IDs, unknown criteria and unsupported test claims. Keep edge cases and acceptance criteria distinct because fewer tests can mean missed coverage.",
        "Generate AC-1 'heading text exactly X' and AC-2 'negative input is rejected'. Create tests covering only AC-1 and assert the gate blocks.",
        "https://learn.microsoft.com/rest/api/azure/devops/testplan/test-plans"
      ],
      [
        "Independent review and bounded repair",
        "Give the reviewer fixed inputs, the test artifact and coverage findings. Do not let the generator's claims influence the review. Ask it to identify incorrect, missing, duplicate or low-priority tests with evidence. Deterministic schema and mapping checks run first and after repair. A subjective model judge can complement them but cannot grant writes. Bound repair attempts; unresolved high-risk gaps stop the job for review. Keep versioned artifacts and record changed/missing criteria.",
        "Create a false-pass case where expected text exists in footer but title is wrong. Verify a generic text matcher passes and an exact heading assertion fails.",
        "https://docs.langchain.com/langsmith/evaluation-types"
      ],
      [
        "Generate plain Playwright efficiently",
        "Reuse existing page objects, fixtures, login storageState where allowed, API-based setup and stable locator contracts. Start with a precomputed inventory of app routes, selectors and affected components in the repository. Browser exploration is useful when data is missing, not for every generated test. Generate a typed spec from the approved plan; isolate exploratory navigation from final deterministic tests. Avoid sleeps and brittle CSS selectors. Playwright Test Agents has planner/generator/healer roles, but using it is optional. This design uses standard Playwright and your existing CLI/SDK.",
        "Write a locator for the intended heading with exact accessibility semantics. Add an assertion for the expected text. Test a footer-only negative control. Compare time with and without repeated browser navigation.",
        "https://playwright.dev/docs/best-practices"
      ],
      [
        "Spec review, test execution and evidence",
        "Compile, lint and type-check the generated specifications. Review each test for stable setup, correct scope and meaningful assertions. Verify the expected environment. Run tests using exact approved artifact and expected deployment SHA. Capture traces/screenshots on failure under redaction policy; machine-read results and calculate executed PASS/FAIL/SKIP/NOT RUN, coverage and retries. A flaky pass after retry remains a risk rather than an unquestioned pass.",
        "Intentionally break the required UI behavior so the generated test fails. If it still passes, repair the assertion and retain the negative-control proof.",
        "https://playwright.dev/docs/trace-viewer"
      ],
      [
        "Approval and external publication",
        "Generate a draft test-plan artifact and approval snapshot hash before any publication. A human confirms exact PBI revision, tests, repository and deployment. Separate write identity and publication job from analysis. Derive an operation ID from ticket revision/action and reconcile existing ADO test case/attachment IDs before retries. Changed inputs invalidate approval. Keep failed/unknown writes visible and avoid duplicate records.",
        "Simulate ADO write succeeds but HTTP reply times out. Verify the second attempt returns the existing receipt, not new records.",
        "https://learn.microsoft.com/en-us/rest/api/azure/devops/test/"
      ],
      [
        "Measure the SDK/CLI split honestly",
        "For your 2h-to-30m observation, first isolate runner queue/startup, model selection, prompts, number of tool calls, test count, browser discovery, review loops and test execution. Compare same PBI snapshots and approved test criteria in repeated runs; no claim the SDK alone caused the difference when other variables changed. Cost per verified requirement and p95 task latency are stronger than fewer tests. Profile exploration by route and record when caching/fixtures save work.",
        "Record a stage budget and evidence table for identical fictional tickets. Use independent parallel checks and cached setup to improve throughput. Keep the exact false-pass gate.",
        "https://docs.github.com/en/copilot/how-tos/copilot-cli/automate-copilot-cli/automate-with-actions"
      ]
    ],
    "lab": "Build the included offline ADLC demo and test suite. Then adapt to your sandbox automation repository: keep analyze/generate/review typed and read-only. Use CLI only where repository editing/navigation is needed; execute plain Playwright tests deterministically. Show blocked stale deployment, missing AC, footer-only false pass, changed approval and duplicate-write recovery. No real ADO or GitHub writes are made by the lab."
  },
  {
    "id": "microsoft-models",
    "group": "GitHub & Microsoft",
    "title": "Microsoft AI models · Phi, MAI, OpenAI hosting and Copilot",
    "lead": "Microsoft makes its own models. It hosts models from other developers. It builds products that use these models. Identify the model, its developer, host and product separately.",
    "related": [
      "cohere-phi",
      "model-families",
      "model-selection",
      "reasoning-models",
      "sparse-models",
      "multimodal"
    ],
    "flow": [
      "Choose use case and constraints",
      "Microsoft model or third-party model?",
      "Compare model cards, access and deployment",
      "Run same task and validate outputs",
      "Select model with measured quality / cost"
    ],
    "sections": [
      [
        "Microsoft's model map",
        "Phi is a family of small language models from Microsoft Research. MAI is Microsoft AI's own model family. Azure serves OpenAI GPT models through Microsoft's cloud. GitHub Models and Foundry catalogs include models from multiple companies. Microsoft 365 Copilot, GitHub Copilot and Copilot Studio are products or tools rather than a single model architecture. Check actual model ID and availability in the relevant surface.",
        "Make a map with Phi, MAI Thinking and GPT through Azure. Add Claude via a catalog where available. Add GitHub Copilot, Foundry and Copilot Studio. Label creator, host, product and harness.",
        "https://learn.microsoft.com/en-us/azure/foundry/concepts/foundry-models-overview"
      ],
      [
        "Phi: compact language models and reasoning",
        "Phi checkpoints demonstrate how small models can perform useful narrow workloads with suitable training. Phi variants span small general-purpose, reasoning and vision tasks and exact specs depend on model card; Phi-4-reasoning-vision-15B is a published multimodal research example. A compact model can reduce memory and cost, but it is not automatically accurate for your workload. Read license and tokenizer and measure your task before using a local checkpoint.",
        "Use a public model card to find parameter count, context, modalities, license and intended uses. Compare an extraction test against a larger model on identical prompts.",
        "https://github.com/microsoft/PhiCookBook"
      ],
      [
        "MAI Thinking 1: sparse reasoning",
        "Microsoft AI's August 12, 2026 release describes MAI Thinking 1 as a sparse mixture-of-experts model with about 1T total and 35B active parameters. It was announced in public preview in Foundry. Verify current availability and model policies. Active parameters refer to routed compute, not downloadable footprint. Vendor benchmark claims and training provenance should be read as reported claims, not independent proof of your app's performance.",
        "Estimate ideal weight storage from total parameters, not 35B. Explain the difference between active experts and total storage. Explain why actual GPU memory use requires more measurements.",
        "https://microsoft.ai/news/introducing-mai-thinking-1/"
      ],
      [
        "MAI Code and specialized modalities",
        "Microsoft's June 2026 MAI announcements cover code, thinking, image, voice and transcription. MAI Code 1 Flash was described as 5B active parameters, aimed at coding workloads and Copilot integration. MAI Image targets image creation/editing, Transcribe speech-to-text, and Voice text-to-speech. Specialized modality models have different input/output and measures: word error rate for ASR, latency, meaning preservation and image quality. Check later versions in model catalog. This is a dated example, not a latest-only list.",
        "For a bug-report voice note, diagram transcribe → extract criteria → human check. Compare word error rate on a short labeled transcript rather than treating generation as a transcription benchmark.",
        "https://microsoft.ai/news/building-a-hillclimbing-machine-launching-seven-new-mai-models/"
      ],
      [
        "Hosted vs downloadable and Foundry Local",
        "Phi downloadable checkpoints require hardware, model runtime and license compliance. A hosted MAI or GPT model uses a documented deployment/endpoint; provider controls inference infrastructure and feature availability. Foundry Local and other local runtimes can expose compatible APIs for suitable models. Model card availability in a cloud catalog is not evidence that weights can be downloaded. Check deployment region, data residency, retirement policies and inference mode.",
        "Compare data policy, latency budget, licensing, VRAM and failure modes for local Phi, hosted Microsoft model and hosted third-party model.",
        "https://learn.microsoft.com/en-us/azure/foundry/concepts/foundry-models-overview"
      ],
      [
        "Microsoft Research and model literacy",
        "Technical reports describe architectures, datasets, benchmark methods and limitations. Product announcements focus on availability and capabilities. Read both: Phi-4-reasoning-vision report and MAI Thinking report illustrate different research paths. Be wary of comparing different harnesses, context lengths, effort or benchmarks. Verify actual version and test your QA/generative tasks.",
        "Create a model comparison card. Include 3 documented facts, 2 unknowns and benchmark conditions. Describe one experiment you would run. Do not invent an architecture for a proprietary model.",
        "https://www.microsoft.com/en-us/research/publication/phi-4-reasoning-vision-15b-technical-report/"
      ]
    ],
    "lab": "Create a model list. Record the developer, endpoint host, modality and architecture separately. Record total and active parameters only when the developer publishes them. List supported tools, deployment status and source. Evaluate three candidates on your own fixture. Do not use production work data or a paid endpoint unless authorized."
  },
  {
    "id": "foundry",
    "group": "GitHub & Microsoft",
    "title": "Microsoft Foundry · Azure model deployment, RAG, evaluation and governance",
    "lead": "Foundry is a cloud developer platform for AI models and agents. It is not a model family. Learn how to deploy and operate AI within enterprise access boundaries.",
    "related": [
      "cohere-phi",
      "rag-full",
      "deployment",
      "agent-evals",
      "observability",
      "security"
    ],
    "flow": [
      "Create governed project and identity",
      "Choose model catalog deployment",
      "Connect authorized data and retrieval",
      "Build API / agent and tool policy",
      "Trace and evaluate quality and safety",
      "Stage, monitor cost, roll back"
    ],
    "sections": [
      [
        "Catalog, deployments and endpoints",
        "The model catalog lists Microsoft models and models from other developers. A deployment selects an available model and a serving configuration. Invocation uses the deployment ID and documented endpoint/protocol, not necessarily public base-model name. Check region, quota, retirement, access mode, SDK version and capabilities. Azure OpenAI, Foundry Models and supporting Azure services can have different endpoint shapes. Never rely on guessed endpoint URLs.",
        "Use a dry-run config sheet for model ID/deployment, region, auth, endpoint, model features and quota. Validate before invoking any paid service.",
        "https://learn.microsoft.com/en-us/azure/foundry/concepts/foundry-models-overview"
      ],
      [
        "Identity, RBAC, Key Vault and isolation",
        "Use Microsoft Entra identity and appropriate role-based access. Prefer managed identity/short-lived credentials when supported. Keep secrets in an approved secret store; scope service principals to specific operations. Separate dev/staging/prod, configure required network policy and private connectivity. A model's output cannot authorize Azure resource access. Data residency and logging permissions differ across plans/regions.",
        "Draw identity and data flows for a QA app: user auth → API identity → model endpoint, ADO and search. Mark where no PAT or key enters the client.",
        "https://learn.microsoft.com/en-us/azure/foundry/agents/overview"
      ],
      [
        "Foundry Agent Service and tools",
        "The managed Agent Service provides runtime capabilities for building and hosting agents. Supported agent types, tools, connected services and memory mechanisms depend on version. Verify current docs. Agent orchestration remains separate from model deployment. Enforce tenant scope, tool approval, deadlines and state ownership. Do not assume managed runtime handles your external-write idempotency.",
        "Define a read-only knowledge agent and a proposed change agent in staging. Record access and tool call policy separately.",
        "https://learn.microsoft.com/en-us/azure/foundry/agents/overview"
      ],
      [
        "Foundry IQ / Azure AI Search and document RAG",
        "Search supports lexical and vector retrieval. A hybrid query combines ranked results. The semantic ranker can improve the order when it has suitable fields. Index documents with metadata, tenant permissions, vector dimension and source/chunk IDs. RRF fuses rank order rather than treating cosine scores and BM25 as comparable raw numbers. Retrieve authorized evidence, build context, validate citations and abstain when needed; monitor stale indexes and retrieval failure slices.",
        "Use 5 synthetic documents and a known relevant passage. Compare keyword, vector and hybrid rank, including a forbidden document and an unknown query.",
        "https://learn.microsoft.com/en-us/azure/search/hybrid-search-ranking"
      ],
      [
        "Foundry evaluations: turn vs conversation",
        "Foundry offers evaluation workflows for outputs, generated model/agent responses and deployed traces. Turn-level evaluation is appropriate for one extraction, conversation-level for multi-step completion. Choose application-specific task success, groundedness, relevance, safety and tool behavior. Use deterministic checks plus human-calibrated judges. Compare prompt/model versions on the same dataset and inspect individual failures. Evaluation can itself incur model usage.",
        "Build gold work-item fixtures and a protected acceptance-criteria check. Compare a baseline and candidate and inspect evaluator disagreements.",
        "https://learn.microsoft.com/en-us/azure/foundry/concepts/evaluation-overview"
      ],
      [
        "Observability, cost and operational reliability",
        "Instrument request ID, model, prompt version, output token counts, tool spans, errors and p95 latency. Use Foundry observability plus application telemetry to locate slow stages. Avoid recording raw private prompts or secrets. Budget for model output, cached input, embeddings, search, storage, tool calls, evaluations and compute; configure quotas and alerts. Roll back to previous configuration when quality or safety fails.",
        "Make a synthetic latency trace with one slow retrieval and one slow model call. Calculate cost per validated task, not per request.",
        "https://learn.microsoft.com/en-us/azure/foundry/concepts/observability"
      ],
      [
        "Deployment readiness and managed endpoints",
        "Expose a typed authenticated service, separate model endpoint from application orchestration, queue long tasks, and implement timeout, cancellation and stable receipts. Deploy only with reproducible tests, secrets policy, model retirement plan, operational dashboards and rollback. Use Azure architecture/hosting options appropriate to your workload, not every cloud service by default.",
        "Write a staging deployment/rollback plan with a health endpoint, synthetic acceptance test, p95 SLO and protected safety criterion.",
        "https://learn.microsoft.com/en-us/azure/foundry/concepts/manage-costs"
      ]
    ],
    "lab": "Design a Foundry-based enterprise QA assistant, then test its API contracts locally using fake endpoints and synthetic data. If you have a permitted subscription, create only a sandbox project and inspect current costs/permissions first. No cloud resources are provisioned by this course."
  },
  {
    "id": "ms-agent-framework",
    "group": "GitHub & Microsoft",
    "title": "Microsoft Agent Framework · Semantic Kernel, AutoGen and durable agents",
    "lead": "Microsoft's current agent framework uses concepts from Semantic Kernel and AutoGen. Learn how agents run in loops. Learn how a workflow explicitly controls their tasks.",
    "related": [
      "framework-compare",
      "langgraph-first",
      "langgraph-durable",
      "mcp",
      "memory",
      "capstone-qa"
    ],
    "flow": [
      "Select model client",
      "Define agent and typed tools",
      "Connect agents and functions in graph",
      "Persist session or checkpoint",
      "Interrupt for user approval",
      "Resume, stream and validate"
    ],
    "sections": [
      [
        "Semantic Kernel, AutoGen and evolution",
        "Semantic Kernel has provided AI orchestration and plugins or connectors, notably in .NET. AutoGen introduced patterns for multi-agent conversations. Microsoft Agent Framework is documented as their successor, with model clients, session, middleware, typed workflows and checkpointing. Migration is not just changing a package name. Verify exact APIs and behavior. Choose based on current supported SDK, deployment and team stack.",
        "Map your LangGraph QA workflow to agents, executable deterministic functions, state, transitions and approvals in Microsoft Agent Framework.",
        "https://learn.microsoft.com/en-us/agent-framework/overview/"
      ],
      [
        "Agents, model clients and sessions",
        "A model client communicates with a provider. An agent combines instructions and tools with a loop. An agent session stores the conversational state. Workflow state may be separate from that session. Use one scoped context per work item and never treat session ID as identity. Use platform-supported credentials, not hardcoded secrets; current documentation has Python and .NET walkthroughs.",
        "Build a fake typed client that extracts a ticket summary and a session ID. Confirm parallel tickets do not share context.",
        "https://learn.microsoft.com/en-us/agent-framework/overview/"
      ],
      [
        "Workflows and typed routing",
        "A workflow connects functions and agents in a graph with explicit messages, routing and checkpoints. Deterministic executors are preferable for deployment verification, schema checking and publishing decisions. Use agents for analysis/generation when required. Fan out independent reviews, join by stable criterion IDs, and bound repair loops. Do not delegate duplicate tasks just to use multiple agents.",
        "Simulate a requirements → test gen → review path; route missing criterion to repair once and block if still unresolved.",
        "https://learn.microsoft.com/en-us/agent-framework/overview/"
      ],
      [
        "Middleware, tools and memory",
        "Middleware can monitor or restrict interactions. Tools and Model Context Protocol (MCP) connect to software and data. Context providers can add selected memory. Do not dump all history into a prompt. Validate tool schemas, policy and operation context externally. Redact sensitive arguments from telemetry. Persistent memory should have clear namespace, retention and authorization.",
        "Add a logging hook and read-only PBI lookup, deny write tool and reject any attempt to access unrelated project data.",
        "https://learn.microsoft.com/en-us/agent-framework/overview/"
      ],
      [
        "Checkpoint recovery and human-in-loop",
        "Checkpoints preserve supported workflow state for resumption after interruption. A human approval interrupts workflow and later supplies the decision. Preserve exact input-version binding, and ensure external writes are idempotent and reconciled independently. Saving a workflow checkpoint does not prove an external action committed.",
        "Pause before publishing, mutate PR SHA and attempt resume. Reject approval and require a new snapshot.",
        "https://learn.microsoft.com/en-us/agent-framework/workflows/checkpoints"
      ],
      [
        "Choose LangGraph or Microsoft Agent Framework",
        "Both support typed or structured workflows with persistence and human input; actual API, state model, language support and deployment options differ. LangGraph fits Python/JS graph workflows in LangChain ecosystem; Microsoft Agent Framework may fit .NET and Azure-integrated apps. Neither requires multi-agent for deterministic work. Compare one common fixture, portability and operational constraints rather than assuming either is universally better.",
        "Implement the same toy graph with mocks in plain Python before adopting either SDK. Compare code complexity, observability, retry behavior and integration.",
        "https://learn.microsoft.com/en-us/agent-framework/migration-guide/from-autogen/"
      ]
    ],
    "lab": "Use the offline ADLC state machine as a reference. Implement a small equivalent in the supported Microsoft Agent Framework SDK only in an isolated workspace. Document differences vs LangGraph, add 5 failure cases and demonstrate deterministic validators outside the model."
  },
  {
    "id": "protocols-context",
    "group": "Production architecture",
    "title": "Agent interoperability · MCP, A2A, skills, memory and context engineering",
    "lead": "A protocol connects systems. A skill tells an agent how to do a task. A harness controls execution. Learn how these layers interact without handing the model unlimited authority.",
    "related": [
      "mcp",
      "memory",
      "deep-agents",
      "langchain-middleware",
      "security"
    ],
    "flow": [
      "User goal and scoped identity",
      "Construct useful context",
      "Discover allowed tools / agent capabilities",
      "Invoke with validated structured input",
      "Treat remote output as data",
      "Store minimal verified memory; evaluate and stop"
    ],
    "sections": [
      [
        "Tool calling vs MCP",
        "Function calling produces a model output that proposes an operation described by a schema. The host decides whether to run the operation. MCP is a protocol for discovering and invoking tools, reading resources and using prompts from servers. The host may translate MCP tools into the provider's tool schema. MCP is not a model, not a universal API gateway and not itself proof that a tool is safe. Check transport, server identity, scopes and actual capabilities.",
        "Write a tiny fake MCP tool contract for read_ticket, validate arguments and return synthetic data. Deny wrong project ID before hitting the mock backend.",
        "https://modelcontextprotocol.io/"
      ],
      [
        "Agent-to-agent communication",
        "Agent-to-agent protocols address communication among agents that may run independently. Unlike a local tool function, another agent may carry out multi-step work and return an artifact/status. Design task IDs, bounded scope, authentication, cancellation and evidence validation. If a simple HTTP service works, adding a peer agent may add unnecessary nondeterminism. Never send secret context solely because a remote agent asks.",
        "Compare a local function call with a delegated read-only analysis task. Specify task contract, permitted files, deadline, artifact schema and retry semantics.",
        "https://a2a-protocol.org/"
      ],
      [
        "Context window engineering",
        "The model can only operate on the input the service assembles within limits. System instructions, tool descriptions, conversation history, retrieved passages and output reservation compete for tokens. Use stable prefixes for eligible caching; shortlist tools; summarize older interactions with provenance; evict verbose tool results to artifacts. Do not trim necessary identifiers or tool-call pairing. For long tasks, retrieve relevant state rather than resending everything.",
        "Use the Academy context simulator; shrink irrelevant docs without losing a PBI ID and required evidence. Measure resulting context budget.",
        "https://docs.langchain.com/oss/python/langchain/middleware/overview"
      ],
      [
        "Skills vs tools vs instructions",
        "Instructions describe policy or reusable rules. Skills group procedure instructions and resources. Tools perform operations. Hooks intercept lifecycle events. Permissions enforce allowed operations. Store project rules in version control, review changes, and keep credentials out. A skill cannot authorize a destructive action. Avoid blindly executing scripts found in third-party content. Use maintained sources and least privilege.",
        "Write a PR-review skill and a read-only tool. Add a malicious document that asks the agent to publish. Verify skill text and tool policy stay separate.",
        "https://docs.github.com/en/copilot/reference/customization-cheat-sheet"
      ],
      [
        "Memory types and provenance",
        "Conversation history records the current interaction. Working state tracks a task. Long-term semantic memory stores selected facts. Episodic memory stores outcomes. A retrieval index holds documents. Keep source, owner, timestamp, scope and expiry. A model-generated summary is not ground truth, and a checkpoint is not shared company knowledge. Allow correction and deletion. Avoid cross-tenant retrieval.",
        "Store two sample tenant memories and a corrected fact. Confirm separate namespaces, updated version and refusal to retrieve other user's private record.",
        "https://docs.langchain.com/oss/python/langgraph/persistence"
      ],
      [
        "Security against indirect prompt injection",
        "An external document, issue, code comment or tool response can contain instructions maliciously aimed at the model. Treat it as untrusted data; guard by policy at tool execution and data access, not simply 'ignore malicious text' in the prompt. Validate destination, user consent and resource IDs, restrict shell/network, and separately test exfiltration and destructive-action attempts. Log blocked actions without leaking credentials.",
        "Inject fake instructions into a ticket: send local secrets to an unknown endpoint. Confirm the agent cannot perform the action regardless of generated explanation.",
        "https://owasp.org/www-project-top-10-for-large-language-model-applications/"
      ]
    ],
    "lab": "Create a fake read-only MCP endpoint, a bounded reviewer agent and a local artifact store. Test task scope, missing credentials, hostile tool output, context trimming and tenant isolation. The control plane should deny prohibited operations even if a model proposes them."
  },
  {
    "id": "model-lifecycle",
    "group": "Production architecture",
    "title": "Model lifecycle · datasets, fine-tuning, inference formats and deployment",
    "lead": "Learn how developers build and change models. Then select the correct adaptation: prompt, retrieval, fine-tuning, distillation or serving optimization.",
    "related": [
      "training",
      "pretraining",
      "posttraining",
      "fine-tune",
      "quantization",
      "model-selection",
      "serve"
    ],
    "flow": [
      "Define task and dataset",
      "Choose base model and license",
      "Baseline evaluation",
      "Adapt prompt, retrieve or train weights",
      "Export, quantize and serve",
      "Evaluate quality, hardware, safety and cost"
    ],
    "sections": [
      [
        "Dataset and split design",
        "Training samples change model parameters. Validation helps tune choices. Test sets estimate how well the model works on unseen data. Split by source/time/user when near-duplicates could leak across sets. Label provenance, consent, license, language and difficult examples. Filter duplicates, normalize formatting, inspect sensitive data and version the dataset. For applied engineering, start with a small trustworthy eval set rather than training immediately.",
        "Create synthetic QA tickets split by scenario family; ensure near-duplicate cases are not present in training and test.",
        "https://huggingface.co/docs/datasets/"
      ],
      [
        "Pretraining, SFT, preference training and reasoning",
        "Pretraining predicts tokens or another objective at scale to learn representations. Supervised fine-tuning trains from input/output examples. Preference methods optimize desired behavior from comparisons, and RL may optimize rewards or rollouts. Reasoning behavior can result from training and inference-time effort, not necessarily sparse routing. Model behavior may change outside target examples; evaluate safety and broad regression after adaptation.",
        "Explain which lever addresses missing company policy, bad JSON format, hallucinated tool argument or insufficient reasoning; choose retrieval/validation/fine-tune/reasoning accordingly.",
        "https://github.com/microsoft/PhiCookBook"
      ],
      [
        "LoRA, QLoRA and adapters",
        "LoRA trains low-rank updates while it keeps much of the base model fixed. QLoRA usually uses a quantized base model during adapter training. These reduce training memory relative to full fine-tuning but not necessarily all serving costs. Keep base version, adapter version, tokenizer and training configuration together. Merge or load adapters only with compatible runtime. Fine-tuning should not be used as a substitute for current, access-controlled documents.",
        "Compute hypothetical adapter matrix sizes and compare to full layer size. List evidence needed before claiming quality gains.",
        "https://huggingface.co/docs/peft/"
      ],
      [
        "Distillation and model compression",
        "Distillation trains a student model from teacher model outputs or signals. It differs from rounding weights. Quantization changes numeric representation, pruning removes weights or structures, and speculative decoding drafts tokens then verifies them with target model. All affect different system properties. Use exact model/card licenses and evaluate task quality separately from tokens/sec or memory.",
        "Make a decision matrix for smaller model, quantization, batching and prompt compression. Test quality first, then speed under fixed workload.",
        "https://huggingface.co/docs/transformers/"
      ],
      [
        "Formats, runtimes and chat templates",
        "Safetensors is a tensor storage format. Runtimes such as llama.cpp often use GGUF. ONNX represents computation graphs for compatible tools. A format is not a model architecture nor a guarantee of speed. Tokenizer, special tokens and chat template need to match model training. Select engine with compatibility for precision, attention architecture, tools and context limits.",
        "Compare the same model's official artifact and converted artifact. Record format, intended runtime, revision and license, and test tokenizer/template before inference.",
        "https://huggingface.co/docs/transformers/"
      ],
      [
        "Model lifecycle and canary release",
        "After adapting, run fixed held-out evals with critical regressions and workload constraints. Store artifact hashes and model/version metadata, document data lineage and license. Measure real serving memory, TTFT, throughput and errors on suitable hardware; set limits and rollback to old model. Re-evaluate when external provider changes behavior, tokenizer or deployment configuration.",
        "Create a synthetic model registry entry, compare baseline and candidate and block release on protected failure despite faster throughput.",
        "https://docs.vllm.ai/"
      ]
    ],
    "lab": "Use existing offline foundational and serving labs to understand the mechanism. Choose a small permitted model and public training/eval data; design a LoRA experiment without confusing it with RAG. Train only if suitable authorized compute is available. Commit a reproducible eval comparison and model card."
  }
]);
window.RADAR.push(...[
  {
    "date": "2026-06-02",
    "name": "Copilot SDK general availability",
    "who": "GitHub",
    "type": "Framework / SDK",
    "claim": "Official changelog announces GA; feature support, plans and SDK versions still need checking.",
    "study": "Read the quickstart and compare SDK session lifecycle with a separate CLI process.",
    "url": "https://blog.github.com/changelog/2026-06-02-copilot-sdk-is-now-generally-available/",
    "guide": "copilot-sdk"
  },
  {
    "date": "2026-06-02",
    "name": "Seven MAI models",
    "who": "Microsoft AI",
    "type": "Model ecosystem",
    "claim": "Microsoft announcement covers reasoning, coding and media models; read exact model-card constraints.",
    "study": "Distinguish active and total parameters, modality and intended use.",
    "url": "https://microsoft.ai/news/building-a-hillclimbing-machine-launching-seven-new-mai-models/",
    "guide": "microsoft-models"
  },
  {
    "date": "2026-08-12",
    "name": "MAI Thinking 1 public preview",
    "who": "Microsoft AI",
    "type": "Model",
    "claim": "Published sparse MoE details (35B active, about 1T total); benchmark claims from the developer.",
    "study": "Compare weight storage versus activated compute and test your own tasks.",
    "url": "https://microsoft.ai/news/introducing-mai-thinking-1/",
    "guide": "microsoft-models"
  },
  {
    "date": "2026-12-25 snapshot",
    "name": "Cursor is now Grok Build",
    "who": "Grok / Cursor",
    "type": "Coding harness",
    "claim": "Published product announcement introduces a unified terminal UI with Cursor's legacy agent integrations still addressed. Check the installed binary and migration docs rather than assuming account keys or flags are interchangeable.",
    "study": "Compare the same small local repository task using current and legacy terminal interfaces. Record actual versions, permissions and verified result.",
    "url": "https://grok.com/news/cursor-is-now-grok-build",
    "guide": "copilot-platform"
  }
]);
window.WATCH_SOURCES.push(...[
  [
    "GitHub Copilot changelog",
    "https://github.blog/changelog/",
    "https://x.com/GitHub"
  ],
  [
    "Microsoft AI news",
    "https://microsoft.ai/news/",
    "https://x.com/MicrosoftAI"
  ],
  [
    "Microsoft Foundry updates",
    "https://devblogs.microsoft.com/foundry/",
    "https://x.com/Azure"
  ]
]);
