"""Optional live OpenAI SDK adapter; explicit opt-in and authorized API/model required."""
import os,json
from core import ask,Answer

def model(prompt):
    from openai import OpenAI
    client=OpenAI(timeout=20,max_retries=0)
    response=client.responses.create(
      model=os.environ["OPENAI_MODEL"],
      instructions=prompt["instruction"]+" Return JSON keys answer, citations (list), abstained (boolean).",
      input=json.dumps({"question":prompt["question"],"evidence":prompt["evidence"]}))
    obj=json.loads(response.output_text)
    if set(obj)!={"answer","citations","abstained"} or not isinstance(obj["answer"],str) or not isinstance(obj["citations"],list) or not all(isinstance(x,str) for x in obj["citations"]) or type(obj["abstained"]) is not bool:
        raise ValueError("invalid schema")
    return Answer(obj["answer"],tuple(obj["citations"]),obj["abstained"])

if __name__=="__main__":
    if os.getenv("WORKSHOP_ENABLE_LIVE")!="yes":
        raise SystemExit("Live API disabled. Review docs, model and authorized credentials first.")
    print(ask("refund",model=model))
