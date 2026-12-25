"""Optional Claude Messages adapter; guarded, returns only valid extractive evidence."""
import os,json
from core import ask,Answer

def model(prompt):
    from anthropic import Anthropic
    client=Anthropic(timeout=20,max_retries=0)
    response=client.messages.create(model=os.environ["ANTHROPIC_MODEL"],max_tokens=256,
        system=prompt["instruction"]+" Return JSON with answer, citations, abstained.",
        messages=[{"role":"user","content":json.dumps(prompt)}])
    obj=json.loads("".join(block.text for block in response.content if block.type=="text"))
    if set(obj)!={"answer","citations","abstained"} or not isinstance(obj["answer"],str) or not isinstance(obj["citations"],list) or not all(isinstance(x,str) for x in obj["citations"]) or type(obj["abstained"]) is not bool: raise ValueError("invalid schema")
    return Answer(obj["answer"],tuple(obj["citations"]),obj["abstained"])

if __name__=="__main__":
    if os.getenv("WORKSHOP_ENABLE_LIVE")!="yes": raise SystemExit("Live API disabled")
    print(ask("refund",model=model))
