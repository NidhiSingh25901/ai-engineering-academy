"""Optional Gemini adapter. Exact model and key must be authorized."""
import os,json
from core import ask,Answer
def model(prompt):
    from google import genai
    from google.genai import types
    client=genai.Client(api_key=os.environ["GEMINI_API_KEY"])
    response=client.models.generate_content(model=os.environ["GEMINI_MODEL"],
        contents=json.dumps({"question":prompt["question"],"evidence":prompt["evidence"]}),
        config=types.GenerateContentConfig(system_instruction=prompt["instruction"],
            response_mime_type="application/json",response_schema={"type":"OBJECT","properties":{
            "answer":{"type":"STRING"},"citations":{"type":"ARRAY","items":{"type":"STRING"}},
            "abstained":{"type":"BOOLEAN"}},"required":["answer","citations","abstained"]}))
    obj=json.loads(response.text)
    if set(obj)!={"answer","citations","abstained"} or not isinstance(obj["answer"],str) or not isinstance(obj["citations"],list) or not all(isinstance(x,str) for x in obj["citations"]) or type(obj["abstained"]) is not bool: raise ValueError("invalid schema")
    return Answer(obj["answer"],tuple(obj["citations"]),obj["abstained"])
if __name__=="__main__":
    if os.getenv("WORKSHOP_ENABLE_LIVE")!="yes": raise SystemExit("Live API disabled")
    print(ask("refund",model=model))
