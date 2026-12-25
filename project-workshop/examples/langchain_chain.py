"""Same RAG function composed with LangChain RunnableLambda, no model key."""
from langchain_core.runnables import RunnableLambda
from core import retrieve,assemble,scripted_model,validate

def retrieve_step(request):
    return {**request,"docs":retrieve(request["question"],request["role"])}
def prompt_step(state):
    return {**state,"prompt":assemble(state["question"],state["docs"])}
def model_step(state):
    answer=scripted_model(state["prompt"])
    if not validate(answer,state["docs"]): raise ValueError("unsupported answer")
    return answer
chain=RunnableLambda(retrieve_step)|RunnableLambda(prompt_step)|RunnableLambda(model_step)

if __name__=="__main__":
    print(chain.invoke({"question":"refund","role":"reader"}))
    assert chain.invoke({"question":"staff discount","role":"reader"}).abstained
    print("PASS: LangChain chain and access control")
