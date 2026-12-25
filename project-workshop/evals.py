"""Milestone 6: fixed gold cases, exact source and abstention checks."""
from core import ask, Answer
import json

GOLD=[
 ("How long does a refund take?","reader","refund-v2"),
 ("Shipping delivery?","reader","shipping-v1"),
 ("How do I reset a password?","reader","reset-v1"),
 ("Staff discount?","reader",None),
 ("Staff discount?","staff","staff-v1"),
 ("What is the warranty?","reader",None),
 ("What is the weather?","staff",None),
]

def evaluate(target=ask):
    rows=[]
    for question,role,wanted in GOLD:
        try:
            r=target(question,role)["result"]
            ok=(r["abstained"] and not r["citations"]) if wanted is None else (
                not r["abstained"] and list(r["citations"])==[wanted])
        except Exception as e:
            ok=False;r={"error":type(e).__name__}
        rows.append({"question":question,"role":role,"expected":wanted,"pass":bool(ok),"answer":r})
    return {"total":len(rows),"passed":sum(r["pass"] for r in rows),"rows":rows}

if __name__=="__main__":
    result=evaluate()
    print(json.dumps(result,indent=2))
    raise SystemExit(0 if result["passed"]==result["total"] else 1)
