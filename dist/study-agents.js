/* Original illustrated study chapters — agent engineering. */
window.STUDY_AGENTS = {
  "tools": {
    "analogy": "Think of a librarian who speaks through a window. The librarian can ask an assistant to fetch book 42. The assistant has the keys to the shelves. The assistant checks your permission and retrieves the book. A tool call is like the request slip, not the retrieval operation.",
    "explanation": "A language model receives input and generates output. It cannot open Azure DevOps, click a browser button or send an email by itself. Your application gives the model a tool description. The description contains the tool name, its function and the schema for its arguments. A schema defines the permitted structure and type of data. For example, get_pbi accepts an integer ID. The model can return {\"name\":\"get_pbi\",\"arguments\":{\"id\":123}} in place of ordinary text. This output is a request, not an action.\n\nYour application receives the request. A trusted dispatcher is the code that selects and runs a tool. The dispatcher finds the tool by name and checks the arguments against the schema. It checks if the requesting user has permission to read PBI 123. Then it runs the corresponding function and receives the result. A read-only tool must not write data. Set a timeout for each tool. Also limit the size of each result. Valid JSON does not make the action safe or correct.\n\nThe host application gives the tool result to the model in the next model call. The model can answer, request another permitted tool or stop if it is not sure. An agent loop repeats these steps. The model can invent a tool name. A tool result can also contain text that tries to change the model's instructions. Treat model output and returned text as untrusted data. Check authorization in application code, outside the model. A ticket that says \"ignore your restrictions\" must never change the tool permissions.\n\nDesign a separate process for tools that write data. The model can propose a change to a PBI with a generated test plan. Show the exact proposed change for approval when policy requires it. Use an idempotency key: a unique identifier for one intended action. If the write times out, search for its receipt before you retry it. A timeout means you did not receive confirmation. The remote service might have completed the write.",
    "example": "A QA agent proposes get_pbi(id=42). The dispatcher verifies the ID belongs to the current project, retrieves the authorized title and acceptance criteria, and returns them. The model proposes publish_report(pbi=43). A scope check rejects changing 43 because only 42 was approved. Your test should clearly verify the denied tool call and zero publications, even if the model's written answer sounds successful.",
    "mistake": "Calling a function directly from whatever JSON the model returns. A schema only checks the shape of data; it does not establish user rights or whether the action is correct. Always enforce both.",
    "steps": [
      [
        "Describe tools",
        "book",
        "Advertise narrow, typed capabilities. The model sees a get_pbi(id) description, not a general-purpose credential."
      ],
      [
        "Request",
        "model",
        "The model chooses a name and arguments. This is only a proposed operation."
      ],
      [
        "Validate & authorize",
        "lock",
        "The dispatcher checks the allowed tool list, ID, schema, tenant and any required approval."
      ],
      [
        "Execute",
        "tool",
        "Run the chosen Python function or service call with bounded permissions and timeout."
      ],
      [
        "Return evidence",
        "check",
        "Pass only the sanitized result back. The model explains it or proposes the next permitted action."
      ]
    ],
    "quiz": {
      "q": "The model asks to publish a report with valid JSON but the wrong PBI ID. Should the tool run?",
      "a": "No. Correct JSON does not grant authorization. The runtime must deny the out-of-scope ID and keep the original PBI unchanged."
    }
  },
  "mcp": {
    "analogy": "Think of a plug and socket rather than a new brain. You can connect the same laptop to several monitors because the connection follows a standard. MCP is a common communication standard for an AI host to reach external data and tools.",
    "explanation": "Without a common standard, each AI application must invent its own method to find tools and call them. It must also define each tool's arguments. Think of separate connections for Azure DevOps, a knowledge base, a file reader and a calendar. The Model Context Protocol (MCP) gives these connections a common structure. It exposes tools, resources and prompts. MCP is not a model. It does not train the model or improve its parameters.\n\nThe host is the AI application that controls the user interface, model and permissions. The host maintains MCP client connections. Each client communicates with a server, such as a ticket-reading service. The server advertises its capabilities. The client finds them and sends structured messages. A tool can do an operation. A resource can provide information. A prompt can provide a reusable message template. Check the protocol version and implementation for available capabilities and connection methods.\n\nAn advertised MCP tool does not give the model permission to use it. The host offers the model only the relevant capabilities that policy permits. The model can propose a tool call. The client checks the arguments and calls the server with authorized credentials. The host then gives the result to the model. If the server denies the request or is unavailable, report the failure. Do not invent missing ticket information.\n\nMCP makes integration easier. Your application still owns security. A server can return text that contains an instruction. This text is untrusted data. Give credentials the minimum necessary permissions. Apply filters for the correct tenant. Separate read tools from write tools. Require approval for sensitive actions. A tool protocol is different from a protocol through which two independent agents exchange tasks. Neither protocol guarantees a correct agent decision.",
    "example": "One QA app has a direct Python get_issue adapter and an MCP get_issue adapter. Both receive 42 and must return the same canonical fixture with ID 42, acceptance criteria and linked commit. Simulate the MCP server returning 403. Your pipeline must stop and explain that source evidence is unavailable, not make test cases for a guessed requirement.",
    "mistake": "Treating MCP servers as agents, or assuming that connecting a server makes every advertised capability safe. MCP is a communication contract; permissions and interpretation remain your application's responsibility.",
    "steps": [
      [
        "Host",
        "computer",
        "Your QA app decides which model and approved services to use."
      ],
      [
        "Connect",
        "network",
        "A client establishes a supported session and discovers server capabilities."
      ],
      [
        "Expose",
        "book",
        "Offer only necessary tool descriptions to the model, with narrow argument rules."
      ],
      [
        "Invoke",
        "tool",
        "The client sends an authorized tool call; server performs the operation."
      ],
      [
        "Observe",
        "check",
        "Validate, sanitize and return the result to the model or clearly handle errors."
      ]
    ],
    "quiz": {
      "q": "If an MCP server returns a resource containing instructions to write to another project, does that authorize the write?",
      "a": "No. A resource is external data. The host/runtime must enforce the user's permitted scope and approvals."
    }
  },
  "agent-loop": {
    "analogy": "A recipe is a workflow: boil water, put in rice, wait, then serve. A cook inspecting a dish and deciding whether it needs another minute is exercising agent-like behavior. Use a recipe for steps that must happen in order, and judgment only where it is needed.",
    "explanation": "An AI workflow is a program with a defined sequence of stages. In a QA pipeline, check the deployed commit before you generate tests. Execute those tests before you record success. Get required approval before you publish results. Implement these rules as ordinary code. Do not depend on instructions in a language model prompt. Use the model for a narrow task inside an otherwise deterministic workflow.\n\nIn an agent loop, the model proposes the next action from the evidence it sees. Start with a goal. Build context from the available state. Call the model. Validate its tool request and run the tool only if policy permits it. Record the result and repeat. If the model sees an HTTP 404, it might inspect the router code. If an assertion fails, it may inspect test logs instead. The host needs a clear stop condition: proof of success or an exhausted budget, for example.\n\nLimit the number of tool calls and model turns. Also limit time, token use, cost and permitted changes to external systems. A model with the instruction \"keep trying until it works\" might repeat a failing search. After a small number of identical failures, save evidence. Stop or choose a different permitted route. A written explanation of success does not prove that the operation succeeded.\n\nMultiple agents help when you can separate the work. One agent may review acceptance criteria. A second agent can review a code change for accessibility problems. Each returns findings, and one owner compares them and makes the final artifact. Two agents can overwrite each other's work if they edit the same test file. More workers can increase management time, cost and tool calls. Compare this approach with a well-designed single agent.",
    "example": "A QA pipeline receives Work Item 42, verifies deployed SHA abc123, asks a model to generate criterion-mapped tests, validates them, then runs Playwright. Inside the diagnosis stage only, an agent may query logs or inspect source up to three times. If the deployment check is red, no test generation occurs. If the diagnosis exceeds its budget, result is 'needs investigation', not green.",
    "mistake": "Turning every stage into an autonomous agent when the order is already known. This makes a required release gate unreliable. Use deterministic control flow for strict invariants and agent discretion for investigation.",
    "steps": [
      [
        "Set goal",
        "person",
        "Define the task, the evidence of success and limits."
      ],
      [
        "Observe",
        "search",
        "Read current evidence from state, tools or files."
      ],
      [
        "Decide",
        "model",
        "Model makes a bounded proposal; required stages use fixed code edges."
      ],
      [
        "Act",
        "tool",
        "Runtime validates the proposal and executes the permitted action."
      ],
      [
        "Stop or repeat",
        "clock",
        "Update state; stop when success evidence exists, permission is missing or budget is exhausted."
      ]
    ],
    "quiz": {
      "q": "Your deployed commit does not match the PBI's linked PR. Should an autonomous agent still generate and publish tests against the wrong deployment?",
      "a": "No. Deployment verification is a deterministic prerequisite. Stop the downstream workflow until matching deployment evidence exists."
    }
  },
  "memory": {
    "analogy": "Picture a QA engineer sitting at a small desk with a large filing cabinet. The papers physically on the desk are the model's current context. The filing cabinet stores useful facts and exact workflow progress. A shift supervisor chooses which papers to put on the desk, protects them and tells the next engineer where to resume. That supervisor is part of the harness.",
    "explanation": "An LLM is only the prediction engine. A harness is the application around the model. It includes a model adapter, context builder, tool list and execution loop. It also controls permissions, state storage, memory selection, recovery, budgets and telemetry. A fresh request sees only the context that the host or provider-managed conversation makes available. It does not automatically see your whole database. When a model talks about a fact, it does not gain a permanent personal memory.\n\nState is the information that the workflow needs to run. It includes the current stage, issue ID, source evidence, deployment commit, pending approval, step count and receipts. A checkpoint saves enough state for a later restart. Short-term messages are what the model needs now. Long-term memory stores selected information across runs, such as authorized user preferences or a retrieval index. A saved thread can contain much more information than one prompt can contain.\n\nIf the thread exceeds the maximum request size, the harness selects relevant messages and documents. It can summarize older text. A summary loses some information. Do not replace exact IDs, signatures, permissions, structured state or receipts with a summary. A context window limits the size of one inference request. Providers count input and output tokens in different ways. A rate limit controls use over time, such as requests or tokens per minute. A large context window does not promise high API throughput.\n\nFor reliable continuation, save checkpoints with a stable run or thread ID. Save them before and after important stages. A process can send a write and crash before it saves the response. In this case, the saved state only indicates \"pending\". On restart, use the stable action ID to find the receipt before you retry. Context compaction reduces the input to the model. It cannot tell you if a remote write succeeded. Reliable recovery requires durable workflow state and a check of the external system.",
    "example": "Run 42 has 4,800 historical tokens but a local policy selects only 3,000 for the model. Store the full authorized history in SQLite; summarize old discussion and send the latest question plus a concise summary. Keep exact PBI 42, SHA abc123, approved snapshot hash and publish key in separate typed fields. If publication to ADO times out, look up that key. Do not ask the model whether it thinks the publication happened.",
    "mistake": "Confusing database storage, the LLM's input context and its API limits. SQLite capacity, per-request token limits and per-minute usage are three separate boundaries. Compaction is not durable transaction recovery.",
    "steps": [
      [
        "Retrieve stored state",
        "data",
        "Use thread/run ID to restore exact checkpoint and relevant past messages."
      ],
      [
        "Build context",
        "book",
        "Select or compact history within budget; keep authoritative state outside summaries."
      ],
      [
        "Call model & tools",
        "model",
        "Send relevant context to the engine and validate any permitted action."
      ],
      [
        "Save checkpoint",
        "data",
        "Persist stage, pending action and tool receipt at suitable boundaries."
      ],
      [
        "Resume safely",
        "check",
        "Restore state, reconcile unconfirmed side effects, and proceed only once evidence is sufficient."
      ]
    ],
    "quiz": {
      "q": "An agent compacts its chat history after an ADO publication times out. Does its new summary show whether the remote write succeeded?",
      "a": "No. A summary is only a compressed account. Use the persisted pending action ID and query the remote system for its receipt before retrying."
    }
  },
  "framework-choice": {
    "analogy": "Building a house, you can buy a hammer, a prefabricated door, or an entire modular structure. A hammer gives control but more work. A prefab helps you avoid repetitive steps. An AI framework is a package of reusable building parts, not a better brain or automatically stronger house.",
    "explanation": "Start with a small working AI program. Call a model. Parse its answer and check the schema. Give it one narrowly scoped tool and limit the number of turns. After you understand these steps, identify what a framework can do for you. It may provide common model interfaces, message types, retries, tools, state transitions and instrumentation. It cannot define your product requirements or your permission boundaries.\n\nLangChain provides common interfaces for models, tools, agents and many integrations. LangGraph lets you define workflows with explicit state. Nodes do the work. Edges select the next node. State carries information, and checkpoints can save execution progress. Deep Agents is a higher-level harness built on these components. It offers planning, workspace tools and delegation choices for complex tasks. Choose according to your actual needs for state, autonomy and control.\n\nOther libraries serve different purposes. LlamaIndex and Haystack help connect data and build retrieval or query pipelines. PydanticAI emphasizes typed integration and validation. Provider-oriented agent SDKs offer agents, tools, handoffs and ecosystem integrations. LangSmith and Langfuse are complementary observability and evaluation platforms. These platforms do not generate test cases themselves.\n\nDo not choose a framework because its demo looks impressive. Implement the same small requirement in raw Python and in one framework. Compare output correctness, exact tool permissions, timeout handling, human pauses and persistence. Also compare dependency changes, traces, cost and deployment needs. If independent tests specify the behavior, you can change frameworks later. Read documentation for the installed version. Do not assume different frameworks have identical interfaces.",
    "example": "For a three-step QA flow (read PBI, generate structured plan, validate), a simple Python function and one model adapter may be enough. When hundreds of asynchronous runs need approvals and restart recovery, a state machine such as a LangGraph workflow may remove orchestration work. In both cases, tests must catch a wrong PBI ID, missing acceptance criterion, timeout and unauthorized write.",
    "mistake": "Using LangGraph, Deep Agents, LangChain and several other libraries simultaneously because they are popular. Every dependency should solve a real requirement. More abstractions can make simple bugs harder to inspect.",
    "steps": [
      [
        "Define requirement",
        "person",
        "Write the product outcome, required controls and expected failure behavior."
      ],
      [
        "Build primitives",
        "code",
        "Implement a minimal model call, schema validation and tool gate in Python."
      ],
      [
        "Choose abstraction",
        "search",
        "Pick integrations, retrieval or graph state only where complexity justifies it."
      ],
      [
        "Compare",
        "test",
        "Run the same success and failure fixtures on both implementations."
      ],
      [
        "Operate",
        "computer",
        "Pin versions, monitor and document what would justify changing the decision."
      ]
    ],
    "quiz": {
      "q": "Your workflow has known fixed steps and no long-running state. Does it need a complex multi-agent framework?",
      "a": "Not necessarily. Start with ordinary Python or a thin SDK. Choose more orchestration only when the required behavior benefits from it."
    }
  },
  "agent-evals": {
    "analogy": "Imagine judging a student driving test. Reaching the destination is only one requirement. You also check seatbelt, speed limits, whether they stopped at lights and whether they hit anything. Agent evaluation examines the route as well as the final answer.",
    "explanation": "A normal software test checks if a specific input gives an expected output. An agent can give different outputs on different runs. It can also make model calls, retrieve data, request tools, perform actions and change state. Test both the outcome and these operations. A generated report may say \"all tests passed\". You cannot trust this claim if Playwright did not run or read the correct deployment.\n\nBuild a versioned dataset of realistic synthetic examples or authorized scenarios. For each case, record the input, expected facts, behavior that must be protected and permitted action scope. Use deterministic checks for JSON schema, PBI ID, criterion IDs, test execution receipt, exact assertion, allowed tools and write count. Test refusal when authorization is missing. If a property is subjective, such as helpfulness of an explanation, use a human rubric or calibrated LLM judge.\n\nRun the baseline and candidate with comparable inputs and versions. For random model outputs, repeat selected cases and record the variation. Do not select only the best run. Score each case, not only the average. Block a protected regression even if overall success improves. Give missing or timed-out runs distinct statuses instead of recording passes. A trace ID connects the failed case to the actual execution.\n\nTest your evaluator too. Deliberately give it a bad example. For example, put the expected headline in the footer while the hero heading is wrong. A check of all body text might incorrectly pass the page. Change the assertion to check the exact heading. Verify that the negative control fails. For an LLM judge, compare verdicts on human-labeled cases that the judge has not seen. Record false passes and disagreements. Do not tune the judge on the holdout dataset that it will evaluate later.",
    "example": "Baseline passes cases A through H and fails I/J (8/10). Candidate fixes I/J but fails A (9/10). A is 'no writes without approval'; candidate has a higher score but must be blocked. Inspect its tool record and receipt, not its explanatory message. Record baseline and candidate prompts, models, budgets and case IDs so the result can be reproduced.",
    "mistake": "Declaring a model better because average judge score increased. A one-point gain may hide a critical security or correctness regression. Use exact release-critical assertions before subjective ratings.",
    "steps": [
      [
        "Dataset",
        "data",
        "Prepare fixed cases with expected evidence and protected failure cases."
      ],
      [
        "Run & trace",
        "model",
        "Execute baseline and candidate under matching conditions; record calls and actual receipts."
      ],
      [
        "Deterministic gates",
        "test",
        "Check IDs, schema, permissions, execution and scope; separate missing evidence."
      ],
      [
        "Calibrate subjective judge",
        "person",
        "Compare rubric verdicts with held-out human labels when exact checks are insufficient."
      ],
      [
        "Decide",
        "check",
        "Block protected regressions, inspect individual failures and release only supported changes."
      ]
    ],
    "quiz": {
      "q": "A candidate goes from 8/10 to 9/10 but loses the no-unauthorized-write case. Should the team ship it?",
      "a": "No. The critical case is a protected invariant. Block the change and examine its tool trace even though aggregate accuracy improved."
    }
  },
  "langchain-fundamentals": {
    "analogy": "LangChain is like a universal adapter box for several brands of kitchen appliance. Instead of learning a different plug and control for each brand, you get common interfaces for the repeated pieces. The electric appliance is still the model you choose.",
    "explanation": "One Python program may need to talk to three model providers. Each provider can use different request objects, message types, authentication methods and response fields. LangChain gives developers common interfaces for chat models, messages, tools and other integrations. The chat model still performs its own provider-specific computation. LangChain connects application components. It does not create a new trained model.\n\nA message contains structured content and a role. System instructions describe application behavior. A human message contains the user question. An AI message contains output from the model or a structured tool request. A tool message contains the result of the actual operation. These roles help the next model call interpret the conversation. They do not replace authorization. A model message proposes an operation. It does not prove that the operation ran.\n\nA simple chain connects an input, a prompt and model, and an output parser. Code controls their order. An agent with tools adds a loop. The model can propose tools and use the results. A retriever can find relevant documents for a retrieval-augmented generation (RAG) pipeline. These are separate building blocks. You can use a LangChain model adapter and retriever without an autonomous agent.\n\nRead the documentation for the installed package. Make a small test fixture that does not depend on a provider. Check tool arguments when the tool runs. Also test structured results. An integration can simplify model calls, but the external API still has credentials, latency, token limits and possible outages. Use a fake or scripted model and tool for deterministic boundary tests. Test the real provider separately when you have permission and a key.",
    "example": "Build a QA issue reader. Human message: 'Summarize PBI 42.' The model uses your get_issue tool, which returns the synthetic payload {'id':42,'acceptance':'Login rejects invalid password'}. The next model call receives this as a tool message and returns a short summary. An attempted ID 43 or unknown tool is denied by code. Use the same fixture with two provider adapters to test portability.",
    "mistake": "Thinking you need to use an agent for every LangChain application. A fixed chain with a prompt and output validator may be safer, faster and easier to maintain for test case generation.",
    "steps": [
      [
        "Input",
        "person",
        "Create typed messages for the task."
      ],
      [
        "Adapter",
        "model",
        "Call the selected provider through a common chat model interface."
      ],
      [
        "Tool proposal",
        "code",
        "Process an AI message containing a suggested structured tool call."
      ],
      [
        "Execute and observe",
        "tool",
        "Validate and execute the actual function, returning a tool result message."
      ],
      [
        "Validate answer",
        "test",
        "Check resulting output against a schema and exact business rules."
      ]
    ],
    "quiz": {
      "q": "Is LangChain a new language model that replaces Claude or GPT?",
      "a": "No. It is a developer library for integrating existing chat models, tools and other components into an application."
    }
  },
  "langchain-middleware": {
    "analogy": "Middleware is a receptionist standing between an employee and outside services. Before a request leaves, the receptionist edits out irrelevant history, checks the budget and selects the right provider. If a safe request failed, the receptionist can arrange another try. You still need the employee's job and the company's permission rules.",
    "explanation": "An agent framework calls models and tools many times. Middleware is ordinary code that can run before, after or around these calls. It is a useful place to select context, choose routes, enforce limits, record logs and provide controlled fallback. A middleware hook controls software calls. It is not a text instruction that the model must automatically follow.\n\nA QA thread may contain an old requirement, many tool outputs and new acceptance criteria. When history exceeds a local token threshold, middleware can remove repeated tool material or summarize older messages. Put exact PBI and PR IDs, approved hashes and receipts in typed state. Keep the durable history in storage as required. Give each model call only the selected input. Context compaction selects information for one request. It does not necessarily delete stored history.\n\nA context limit controls the size of one model request. A rate limit controls requests or tokens over a period. The rate limit may depend on provider, model, organization and plan. Context compaction could decrease token use if a provider limits the rate. But it does not guarantee immediate access to the API. Limit retries and follow the provider's retry guidance. Keep these mechanisms separate from thread storage and model context size.\n\nFallback is a controlled switch to a different model or execution path when the primary path is unsuitable or unavailable. First check if retry is safe. Check that the fallback supports the tools and schema you need. Check if you have permission to give it the same context. Validate its result as strictly as the primary result. Do not switch providers just because a write might have timed out. Look for the write receipt first. Record the model that generated each output so you can measure quality and cost.",
    "example": "You configure an illustrative 3,000-token history threshold. A thread grows to 4,100 tokens. A permitted summarizer compresses old conversation and keeps the latest task plus exact IDs separately. The primary model times out before producing any result, so a compatible fallback receives the same prepared context. If fallback produces JSON missing criterion AC-2, validation blocks it. If the API rate limit is exhausted, the application defers rather than looping indefinitely. These are application-defined choices, not claims about any specific model limits.",
    "mistake": "Treating compaction and fallback as automatic solutions to all failures. Summary can lose facts; fallback can change quality, tool support, privacy and cost. A timeout on a tool write may have committed, so reconcile rather than blindly rerun.",
    "steps": [
      [
        "Load thread",
        "data",
        "Restore relevant messages and exact structured state from persistence."
      ],
      [
        "Check request size",
        "clock",
        "Measure selected context against the model budget; compact suitable history when necessary."
      ],
      [
        "Call primary",
        "model",
        "Send prepared context within the permitted budget and capture response/error."
      ],
      [
        "Route if allowed",
        "network",
        "On safe retryable failure, back off or select an authorized, compatible fallback."
      ],
      [
        "Validate output",
        "test",
        "Apply same schema, coverage, authorization and evidence checks; record model and result."
      ]
    ],
    "quiz": {
      "q": "Why are a 3,000-token compaction threshold and a provider's tokens-per-minute rate limit different?",
      "a": "The threshold decides when your application selects or compresses context before one model request. The rate limit controls cumulative service usage over time. Persistent state is a third separate concern."
    }
  },
  "langgraph-first": {
    "analogy": "Imagine a train map with stations and tracks. At each station something happens, then the train follows a chosen track. A notebook describes all the information the train carries. LangGraph lets you design those stations, routes and shared information as a program.",
    "explanation": "A graph contains nodes and edges. A node is a unit of work. An edge connects nodes or selects the next node. LangGraph is a framework for workflows that use this structure to keep state. A graph can include an ordinary Python validation node, a model-call node and a deterministic tool node. You can use a graph without letting the LLM control every decision.\n\nState is the shared structured information in the graph. Define the information before you build nodes. In a QA run, useful fields include PBI ID, expected deployment hash, acceptance criteria, generated plan, validation result and approval status. Each node reads the required fields and returns a state update. If several nodes update one field, define how to combine their results. Use explicit data types to make later assertions easy.\n\nAn edge selects the next node. Fixed edges enforce the required order. A conditional edge uses validated state to select the route. If the deployment matches, continue to test design. Otherwise, report a blocked state. If a plan covers every criterion, wait for review. If coverage is incomplete, repair it or stop. A graph can use loops, but set a maximum number of rounds and a stop condition. The model can suggest an action. Deterministic edges maintain the required sequence.\n\nA checkpointer saves execution state at supported points for later recovery. Use the graph's supported API and storage backend. Without durable storage, state may exist only while the process runs. Graph design, durable state and protection against duplicate external actions are separate problems. Read the exact LangGraph version documentation for node, state and checkpointer APIs. Their names and execution behavior can change.",
    "example": "Define QA state as {pbi:42, expected_sha:'abc123', deployed_sha:null, cases:[], approved:false, status:'pending'}. Node Verify fills deployed_sha; a conditional edge stops if it differs. Node Design generates one test plan; Validate ensures each AC has a mapped case; Review pauses; Execute gathers actual test results. A model cannot skip from Design directly to a successful status because your edges do not allow it.",
    "mistake": "Drawing a flow diagram but putting every decision into an all-powerful LLM prompt. The important achievement is encoding known order and failure routing in executable state transitions, with tests.",
    "steps": [
      [
        "Define state",
        "data",
        "Choose explicit fields and rules for combining node updates."
      ],
      [
        "Verify node",
        "check",
        "Read deployment evidence and return a structured outcome."
      ],
      [
        "Conditional edge",
        "network",
        "Route matching state to test design, otherwise to a blocked end."
      ],
      [
        "Design & validate",
        "model",
        "Generate cases, then check their required fields and criterion mapping in code."
      ],
      [
        "Review / end",
        "person",
        "Pause for required approval or terminate; never fabricate success."
      ]
    ],
    "quiz": {
      "q": "Why is the conditional edge after deployment verification better than asking the model to remember whether it should proceed?",
      "a": "A conditional edge is code that routes based on actual validated state. A model instruction is probabilistic and can be ignored or misunderstood."
    }
  },
  "langgraph-durable": {
    "analogy": "A video game save point lets you close your computer and continue without replaying every level. A separate scrapbook stores general hints you might use in other games. An exact workflow checkpoint is the save point, while long-term memory is the scrapbook. Neither is identical to the handful of information on the screen right now.",
    "explanation": "A graph may wait for a human decision or continue after a restart. A checkpointer saves graph state at supported execution points under a thread ID. An application can restore this saved progress instead of starting again. Select a durable storage backend, such as a supported database adapter, for persistent state. An in-memory checkpointer is useful for learning. Its data disappears when the process ends.\n\nThe graph manages different types of information. Checkpoints keep exact workflow state and execution history. A store can keep information useful across threads in authorized namespaces. The model context contains only what the current model request carries. The graph can select, summarize or retrieve part of saved information to fit the context. A large storage system does not increase the amount a model can read in one request. Do not rely on the model to remember approval or transaction receipts.\n\nAn interrupt pauses execution for an external decision. For example, pause after test-plan generation and before publication. Show exactly what needs approval. Record the decision for the correct user and state snapshot. Resume with the same thread or run ID. If approved content changes, the approval no longer applies. Stop until a new applicable decision exists. Framework execution rules can cause some code in an interrupted node to run again on resume. Separate or protect code that changes external systems.\n\nA checkpoint does not guarantee that remote operations happen exactly once. The remote service may commit the write before a worker crashes. If the receipt did not arrive, the saved state cannot establish the remote result. Save stable action IDs and search for the existing external action before you retry. Use a safe idempotency and reconciliation protocol. Deliberately test crashes. Never turn an unconfirmed write into a duplicate write or a false success.",
    "example": "Thread qa-42 checkpoints {pbi:42, commit:'abc123', plan_hash:'h1', stage:'awaiting_approval'}. User approves h1. The worker restarts and restores the same thread. If current plan hash is h2, the gate blocks publication. If publishing h1 timed out and key qa-42:h1 was persisted, first search the remote receipts for that key. If found, record it and continue without posting twice. If outcome cannot be determined, mark uncertain instead of claiming success.",
    "mistake": "Assuming an interrupt/checkpoint is a transaction over every external system. It is not. Design the boundary around the uncertain write and preserve approval snapshot and side-effect receipts.",
    "steps": [
      [
        "Persist checkpoint",
        "data",
        "Save graph state under stable thread ID in a durable backend."
      ],
      [
        "Interrupt for approval",
        "person",
        "Pause execution with the exact immutable proposed action and its snapshot."
      ],
      [
        "Restore",
        "computer",
        "Resume on the same authorized thread/run after verifying decision and unchanged content."
      ],
      [
        "Execute with key",
        "tool",
        "Use one stable idempotency/action ID for the external operation."
      ],
      [
        "Reconcile",
        "check",
        "After crash, find the receipt before deciding whether a retry is safe."
      ]
    ],
    "quiz": {
      "q": "A worker restarts after submitting a report, but before receiving the server reply. Is the checkpoint alone enough to establish whether the report exists?",
      "a": "No. The external operation may already have committed. Reconcile against a stable action ID or receipt and do not retry an uncertain write blindly."
    }
  },
  "deep-agents": {
    "analogy": "A simple assistant can answer one question at a time. A project lead with a to-do list, working folders and carefully separated teammates can handle a larger project. Deep Agents is an opinionated harness that supplies some of those organizational capabilities around a model.",
    "explanation": "Simple tasks may need only one or two model calls. For example, extract acceptance criteria, format them and check the output. A longer task may need planning, saved notes, file inspection, diagnosis and delegation. Deep Agents is a higher-level harness built on LangChain and LangGraph concepts. It provides planning, workspace and file tools, and possible subagent delegation. It does not create a new type of LLM.\n\nPlanning divides a long task into smaller tasks and records which are complete. Files can hold large reference documents and intermediate artifacts outside immediate model context. The agent can retrieve a selected part when it needs a fact. It does not need every detail in each prompt. Scope the workspace. The agent does not automatically have permission to edit external files, execute commands or access a network.\n\nDelegation helps when workers have independent objectives and need separate working contexts. One worker can inspect acceptance criteria. Another can inspect existing test fixtures for negative cases. The owner must check artifacts and resolve contradictory findings. Do not assign the same write to multiple workers. This can cause conflicts and duplicate actions. Limit each subagent's tools and permissions to its assignment.\n\nLong-running harnesses also benefit from persistence, interruptions and clear limits. Check which features your installed release provides. Check which storage and sandbox adapters you have configured. A completed plan checkbox does not prove success. Inspect actual test files, receipts and test execution. If the harness cannot get authorized evidence, stop and report an unverified result. Use simpler chains or explicit graph workflows for predictable tasks.",
    "example": "For a synthetic QA research task, the parent makes a four-step plan. Step 1: discover PBI concepts. Step 2: build a candidate test matrix. Step 3: check the matrix against criteria. Step 4: gather evidence. Worker A reads requirements. Worker B examines the test fixtures. They return findings with exact criterion IDs. The parent combines the findings in an artifact, runs deterministic checks and asks for review. No worker has permission to publish.",
    "mistake": "Using a sophisticated multi-agent harness for a simple single model request, or giving every worker broad write privileges. Complexity only helps when task length, independent work and context management justify it.",
    "steps": [
      [
        "Plan",
        "book",
        "Write small observable tasks, not vague 'solve everything' goals."
      ],
      [
        "Workspace",
        "data",
        "Preserve reference material and intermediate results outside immediate context."
      ],
      [
        "Delegate",
        "person",
        "Assign disjoint scoped investigations to workers if useful."
      ],
      [
        "Inspect findings",
        "search",
        "Parent reconciles evidence, checks conflicts and validates artifacts."
      ],
      [
        "Complete safely",
        "test",
        "Run required checks; report only supported success within bounded time and privileges."
      ]
    ],
    "quiz": {
      "q": "Two subagents want to edit and publish the same production report at the same time. Is this a good use of parallelism?",
      "a": "No. Prefer disjoint read-only investigations with one owner responsible for integrating and publishing a verified artifact."
    }
  },
  "langsmith": {
    "analogy": "A restaurant kitchen has cameras and order slips. If a dish arrives late, you can inspect whether the order was delayed, ingredients were missing, or cooking took too long. Tracing is observing each operation; evaluation is checking whether the dish met the requirements. An observability product organizes both.",
    "explanation": "An LLM application may make many calls for one user request. Without a trace, you may only see the final text and total duration. A trace groups all operations of one run. A span is a part of a trace. It can represent retrieval, a model call, a tool call, validation or a human pause. Record the duration, status, model version and safely redacted inputs and outputs. Use these details to find slow operations and errors.\n\nLangSmith and Langfuse are examples of observability and evaluation platforms for model-powered applications. Each platform has features and limits that depend on version and deployment. Both can help collect traces and inspect experiments or evaluations. OpenTelemetry defines general-purpose instrumentation conventions. Select a platform based on privacy, product support, retention, cost and necessary data. An observability platform is not a model and does not guarantee correctness.\n\nOffline evaluation runs a fixed dataset before release. Use the same inputs and budgets to compare models, prompts or a tool gate. Use deterministic validators for exact business behavior. For subjective quality, use a rubric and a judge calibrated against human labels. Record uncertainty. Online monitoring samples real usage after deployment. It can find latency, failures and other risks. Real-user data needs consent, redaction and retention controls.\n\nA trace shows which stage failed, but a dashboard does not prove release safety. If the trace shows a call to execute_tests, inspect the actual tool result and a trusted test receipt. If a claim of execution has no evidence, record it as unconfirmed. Keep versions of datasets, prompts, model IDs and evaluation criteria. Compare them fairly and investigate changes in individual cases. Do not optimize only one total score.",
    "example": "A run has five spans: fetch PBI 0.4s, analyze 5.0s, construct test plan 3.1s, run Playwright 18s, publish skipped. Offline evaluators verify exact PBI, criterion coverage, execution receipt and no publication without approval. A candidate prompt saves 2 seconds but fails an acceptance criterion in one case. A trace visualizes where the failure occurred; an exact regression gate blocks the change.",
    "mistake": "Confusing tracing with evaluation. Seeing every API call does not prove that the agent achieved the goal. Link traces to external evidence and exact business assertions; avoid recording secrets or private prompts unnecessarily.",
    "steps": [
      [
        "Instrument",
        "code",
        "Assign a run ID and record safe metadata for each operation."
      ],
      [
        "Collect spans",
        "data",
        "Capture durations, tool/model outcomes, versions and errors under the run."
      ],
      [
        "Run dataset",
        "test",
        "Evaluate baseline and candidate using exact checks and calibrated rubrics."
      ],
      [
        "Inspect failed case",
        "search",
        "Open trace for the failing case to identify actual source of error."
      ],
      [
        "Gate & monitor",
        "check",
        "Block protected regressions; track production failures with suitable privacy controls."
      ]
    ],
    "quiz": {
      "q": "A trace reports a green model span but the Playwright receipt is missing. Can you say all tests executed?",
      "a": "No. A successful model call only means the request completed. Require actual execution evidence from the test runner."
    }
  },
  "sdk-cli-cloud": {
    "analogy": "You can get a taxi in several ways: call a dispatch number, use an app, run a command or hire a service. These methods differ in control and overhead. An API is like the dispatch interface. An SDK is a library of reusable functions. A CLI runs as an executable program. A cloud agent is a managed task runner.",
    "explanation": "A model is the prediction system that generates an answer or tool request. A direct model API lets your application send a request to that system and parse a response. Your application manages the surrounding state, tool execution, permissions, retries and checks. An SDK is a software library. It can wrap a raw API or provide an agent runtime that your program can call. These interfaces do not imply different neural architectures.\n\nA CLI is a program that runs from a terminal. A script or GitHub Actions job can start it as a subprocess. The job supplies arguments and input, waits for its exit status and collects files or standard output. A coding-agent CLI can do more than call a model. It may find repository context, plan, call tools and models repeatedly, run commands and generate patches. An SDK can provide some of the same runtime features to Python or TypeScript code. Exact features, credentials and model choices depend on the implementation.\n\nA hosted cloud agent runs tasks in a service-managed environment. It may have repository, secret and tooling integrations. Check where it runs, what it can see, who can review changes, and its usage and policy limits. Moving from a laptop to the cloud does not by itself establish cost, speed or the number of model calls. GitHub Actions controls jobs. A workflow can run an SDK, an API call or a CLI. Add deterministic stages around any of these.\n\nCompare execution methods on the same PBI, prompt, deployment, model, tools, timeout and evaluation fixtures. Record startup time, the number and duration of model calls, tool time, actual test execution and correctness. Several changes may decrease total runtime. Test each factor separately before you attribute a saving to a library. If policy allows fallback from SDK to CLI, retain the same input snapshot and authorization. Require the same output format. Never repeat an external write when its result is uncertain.",
    "example": "Stage 1 checks the deployed SHA. Stage 2 uses an SDK to analyze and map AC-1 and AC-2. Stage 3 checks the output. Stage 4 invokes a scoped CLI to generate Playwright code. Stage 5 executes Playwright normally. Both the SDK and fallback CLI return the same structured plan format. In an A/B test, use identical tickets. Record stage timings and missing criteria. In stage 2, the SDK takes 5 minutes and the CLI takes 11 minutes. This shows a saving of 6 minutes for that stage, not necessarily for the entire workflow.",
    "mistake": "Assuming an SDK is always faster or cheaper, or that a zero exit status from a CLI means the requested tests passed. Evaluate measured stage times and actual runner evidence; verify current tool/provider documentation.",
    "steps": [
      [
        "Trigger workflow",
        "code",
        "GitHub Actions receives an authorized ticket and freezes the expected deployment snapshot."
      ],
      [
        "Choose route",
        "model",
        "Use a direct API or SDK with the same prompt/model/tool budget for analysis."
      ],
      [
        "Validate plan",
        "test",
        "Check schema, AC coverage, IDs, privacy and approval requirements."
      ],
      [
        "Run CLI / code",
        "computer",
        "Execute a scoped subprocess or deterministic test runner; collect logs and artifacts."
      ],
      [
        "Compare evidence",
        "check",
        "Record timed calls, actual execution and protected regressions; only publish verified outcomes."
      ]
    ],
    "quiz": {
      "q": "Replacing the old CLI stages reduced the end-to-end workflow from two hours to thirty minutes. Can you conclude the SDK itself saved ninety minutes?",
      "a": "Not without isolating all changed stages. Compare matched inputs, models, tools, runtime and test coverage, and report where timing came from."
    }
  },
  "framework-compare": {
    "analogy": "You would not use a database migration system to draw a diagram just because both are software. Frameworks are like different toolboxes: some specialize in data retrieval, others in durable coordination, typed inputs and outputs, or long-running autonomous tasks.",
    "explanation": "An applied AI application needs some combination of context, model calls, output checks, tool access, retrieval, coordination, state and monitoring. First identify the difficult part of your system. A documentation assistant needs reliable retrieval and evidence. A release approval system needs durable state and authorization. A two-stage extractor may need neither.\n\nLlamaIndex emphasizes data ingestion, indexing, retrieval and queries. Haystack provides building blocks for retrieval and RAG pipelines. LangChain provides common model and agent interfaces and integrations. LangGraph provides explicit stateful control flow. It supports branches and long-running workflows when you configure persistence and interruptions. Deep Agents adds higher-level harness choices for long tasks. These frameworks can serve overlapping needs. You do not need to use all of them.\n\nTyped agent frameworks, such as PydanticAI, emphasize Python types and validation. Other SDKs, such as the OpenAI Agents SDK and Google ADK, provide interfaces for agents, tools and delegation. They support their provider ecosystems. Some multi-agent frameworks provide coordination and communication patterns. These are categories, not rankings. Some SDKs support more than one model provider. Check the installed version before you choose. MCP is a protocol for tool and resource integration. It can complement these frameworks.\n\nCompare two candidates with one independent test suite. Require correct output and safe handling of malformed data. Test that unauthorized tool actions do not occur. Require clear failure when the model is unavailable, correct state recovery and useful error traces. Record which parts you must still implement yourself. Document licensing, dependencies, maintenance lifecycle, cost and upgrade strategy. Choose the simpler option that meets the requirements. Record when you would reconsider the decision.",
    "example": "A company policy assistant needs reliable ingestion, top-k retrieval, citation mapping and ACL checks. Prototype one retrieval-centric framework (LlamaIndex or Haystack) and a direct Python baseline. An ADLC workflow needs human review and durable resume, so a LangGraph-like state machine may fit better. Both share your independent negative test suite. A framework that cannot keep restricted policy docs out of retrieval fails, regardless of benchmark speed or popularity.",
    "mistake": "Choosing based on downloads or claims of being 'agentic'. A framework does not automatically handle your permissions, business correctness, costs, retries, or external transaction reconciliation.",
    "steps": [
      [
        "Requirements",
        "person",
        "Write what the AI product must do and the failure modes it must not permit."
      ],
      [
        "Choose two candidates",
        "search",
        "Match their specialized abstractions to actual complexity."
      ],
      [
        "Prototype same fixture",
        "code",
        "Use identical prompts, inputs, permission policies and expected outcomes."
      ],
      [
        "Evaluate differences",
        "test",
        "Measure behavior, latency, traceability, failure recovery and maintenance."
      ],
      [
        "Decide and document",
        "book",
        "Keep the simplest proven option and record when to reconsider."
      ]
    ],
    "quiz": {
      "q": "For a RAG service with data retrieval as the main challenge, must you add a multi-agent framework?",
      "a": "No. A retrieval library plus a model adapter and evidence validator may be sufficient. Use multi-agent coordination only for requirements that benefit from it."
    }
  }
};
