"""Execute an actual LangChain or Deep Agents tool loop with a scripted chat model."""
import os
os.environ["LANGSMITH_TRACING"]="false"
os.environ["LANGCHAIN_TRACING_V2"]="false"
from langchain.agents import create_agent
from langchain_core.language_models.fake_chat_models import FakeMessagesListChatModel
from langchain_core.messages import AIMessage,ToolMessage
from core import read_ticket
import json

def get_ticket(ticket_id:str)->str:
    """Read a synthetic ticket as reader. No write permission."""
    return json.dumps(read_ticket(ticket_id,"reader"))

class ScriptedToolModel(FakeMessagesListChatModel):
    # A predictable fake for teaching tool dispatch, not a real model.
    def bind_tools(self,tools,**kwargs):
        return self

def model_for(ticket):
    return ScriptedToolModel(responses=[
       AIMessage(content="",tool_calls=[{"name":"get_ticket","args":{"ticket_id":ticket},"id":"demo-call"}]),
       AIMessage(content="Read result; examine the tool response for actual evidence.")])

def run_engine(deep=False,ticket="42"):
    model=model_for(ticket)
    if deep:
        from deepagents import create_deep_agent
        from deepagents.backends import StateBackend
        # In-memory state backend; no local filesystem or shell tool configured.
        agent=create_deep_agent(model=model,tools=[get_ticket],backend=StateBackend(),
                                system_prompt="Read synthetic work items only.")
    else:
        agent=create_agent(model=model,tools=[get_ticket],system_prompt="Read synthetic work items only.")
    result=agent.invoke({"messages":[{"role":"user","content":"Read ticket "+ticket}]},
                        config={"recursion_limit":12})
    tool_results=[json.loads(m.content) for m in result["messages"] if isinstance(m,ToolMessage) and m.name=="get_ticket"]
    assert len(tool_results)==1
    return tool_results[0]

if __name__=="__main__":
    for deep in (False,True):
        print("Deep Agents" if deep else "LangChain")
        assert run_engine(deep)["id"]=="42"
        assert "error" in run_engine(deep,"99")
        print("PASS: scripted tool dispatch and denied access")
