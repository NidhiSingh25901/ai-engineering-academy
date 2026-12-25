"""Exact toy retrieval over fixed, handwritten vectors; not a semantic model."""
import math
DOCS=[
    {"id":"refund","text":"Refunds take five business days.","vector":[1.,0.]},
    {"id":"support","text":"Support hours are 9 to 5.","vector":[.3,.9]},
    {"id":"shipping","text":"Shipping takes three days.","vector":[0.,1.]}
]
def cosine(a,b):
    if len(a)!=len(b) or not a: raise ValueError("dimension mismatch")
    norm=math.sqrt(sum(x*x for x in a)*sum(x*x for x in b))
    if not norm: raise ValueError("zero vector")
    return sum(x*y for x,y in zip(a,b))/norm
def retrieve(query,docs=DOCS,k=2):
    return sorted(((cosine(query,d["vector"]),d["id"],d["text"]) for d in docs),reverse=True)[:k]
def evidence(query,threshold=.75):
    matches=retrieve(query)
    return {"status":"grounded_candidate","source_id":matches[0][1],"source_text":matches[0][2]} if matches and matches[0][0]>=threshold else {"status":"unsupported","source_id":None}
if __name__=="__main__":
    print(retrieve([1.,.1]))
    print(evidence([1.,.1]))
    print(evidence([-1.,0.]))
