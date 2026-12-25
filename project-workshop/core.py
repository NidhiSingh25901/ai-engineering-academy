"""Milestones 1–3: typed, testable core. No network or model key."""
from dataclasses import dataclass, asdict
from pathlib import Path
from collections import Counter
import json, re

DATA = json.loads(Path(__file__).with_name("data.json").read_text(encoding="utf-8"))
PUBLIC_ROLES = ("reader", "staff")

def tokenize(text):
    """Toy tokenizer: lowercase words, not an LLM tokenizer."""
    return re.findall(r"[a-z0-9]+", text.lower())

def allowed(required, role):
    return role in PUBLIC_ROLES and (required == "reader" or role == "staff")

@dataclass(frozen=True)
class Answer:
    answer: str
    citations: tuple[str, ...]
    abstained: bool

def retrieve(question, role="reader", k=2):
    """Filter access FIRST; rank by documented lexical keyword overlap."""
    if role not in PUBLIC_ROLES or not 1 <= k <= 5:
        raise ValueError("invalid role or top-k")
    query = set(tokenize(question))
    rows = []
    for doc in DATA["documents"]:
        if not allowed(doc["role"], role):
            continue
        score = len(query.intersection(doc["keywords"]))
        if score:
            rows.append((score, doc))
    return [d for _, d in sorted(rows, key=lambda r: (-r[0], r[1]["id"]))[:k]]

def assemble(question, documents):
    """Separate instruction, question and evidence. Evidence is data."""
    return {
        "instruction": "Answer only with a supported sentence. If no evidence supports the question, abstain.",
        "question": question,
        "evidence": [{"id": d["id"], "text": d["text"]} for d in documents]
    }

def scripted_model(prompt):
    """A deterministic teaching model that copies an authorized fact; not an LLM."""
    if not prompt["evidence"]:
        return Answer("Insufficient evidence.", (), True)
    first = prompt["evidence"][0]
    return Answer(first["text"], (first["id"],), False)

def validate(answer, docs):
    """Exact extractive evidence gate; not semantic judging of arbitrary claims."""
    if answer.abstained:
        return answer.answer == "Insufficient evidence." and not answer.citations
    by_id = {d["id"]: d["text"] for d in docs}
    return (len(answer.citations) == 1 and answer.citations[0] in by_id
            and by_id[answer.citations[0]] == answer.answer)

def ask(question, role="reader", k=2, model=scripted_model):
    if not isinstance(question, str) or not question.strip() or len(question)>500:
        raise ValueError("question must have 1-500 characters")
    docs = retrieve(question, role, k)
    prompt = assemble(question, docs)
    answer = model(prompt)
    if not isinstance(answer, Answer) or not validate(answer, docs):
        raise ValueError("unsupported answer or citation")
    return {"result": asdict(answer), "retrieved": [d["id"] for d in docs]}

def read_ticket(ticket_id, role="reader"):
    ticket = DATA["tickets"].get(str(ticket_id))
    if not ticket or not allowed(ticket["role"], role):
        return {"error":"Not found or not authorized."}
    return dict(ticket)

def agent_loop(message, role="reader", max_calls=1):
    """A bounded scripted router demonstrates tool-call mechanics."""
    if role not in PUBLIC_ROLES or max_calls not in (0,1):
        raise ValueError("invalid role or budget")
    trace = [{"step":"route","input": message[:500]}]
    match = re.fullmatch(r"ticket\s+(\d+)", message.strip(), flags=re.I)
    if match and max_calls:
        trace.append({"step":"tool","name":"read_ticket","id":match.group(1)})
        result = read_ticket(match.group(1), role)
    elif match:
        result = {"error":"Tool budget exhausted."}
    else:
        trace.append({"step":"retrieval","name":"ask"})
        result = ask(message, role)
    trace.append({"step":"validate","status":"complete"})
    return {"trace":trace,"result":result}

if __name__ == "__main__":
    for question in ["How long do refunds take?", "What is the staff discount?", "What about the warranty?", "ticket 42"]:
        print(json.dumps(agent_loop(question), indent=2))
