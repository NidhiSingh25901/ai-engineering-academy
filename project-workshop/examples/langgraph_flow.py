"""State graph with explicit branch, deterministic nodes, pause/resume."""
from typing import TypedDict
from langgraph.graph import StateGraph,START,END
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.types import interrupt,Command
from core import retrieve,assemble,scripted_model,validate

class State(TypedDict,total=False):
    question:str
    role:str
    docs:list
    answer:str
    status:str

def search(state):
    return {"docs":retrieve(state["question"],state["role"])}
def route(state):
    return "review" if state["docs"] else "abstain"
def abstain(state):
    return {"answer":"Insufficient evidence.","status":"abstained"}
def review(state):
    # No external effects occur before interrupt; replay is safe.
    accepted=interrupt({"source_ids":[d["id"] for d in state["docs"]],"approve":"Use these synthetic documents?"})
    return {"status":"approved" if accepted is True else "rejected"}
def answer(state):
    result=scripted_model(assemble(state["question"],state["docs"]))
    if not validate(result,state["docs"]): raise ValueError("unsupported")
    return {"answer":result.answer,"status":"complete"}

def build():
    builder=StateGraph(State)
    for name,fn in [("search",search),("review",review),("abstain",abstain),("answer",answer)]:
        builder.add_node(name,fn)
    builder.add_edge(START,"search")
    builder.add_conditional_edges("search",route,{"review":"review","abstain":"abstain"})
    builder.add_conditional_edges("review",lambda s:"answer" if s["status"]=="approved" else "end",{"answer":"answer","end":END})
    builder.add_edge("answer",END);builder.add_edge("abstain",END)
    return builder.compile(checkpointer=InMemorySaver())

if __name__=="__main__":
    g=build()
    config={"configurable":{"thread_id":"lesson-one"}}
    waiting=g.invoke({"question":"refund","role":"reader"},config)
    assert waiting.get("__interrupt__")
    print("Paused for source approval:",waiting["__interrupt__"])
    final=g.invoke(Command(resume=True),config)
    assert final["status"]=="complete"
    print("Resumed:",final["answer"])
    unknown=g.invoke({"question":"discount","role":"reader"},{"configurable":{"thread_id":"lesson-two"}})
    assert unknown["status"]=="abstained"
    print("PASS: LangGraph approval and authorization path")
