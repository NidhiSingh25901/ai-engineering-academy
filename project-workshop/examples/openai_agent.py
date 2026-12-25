"""Optional OpenAI Agents SDK read-only tool. The host validates authorization."""
import os,json
from core import read_ticket
if __name__=="__main__":
    if os.getenv("WORKSHOP_ENABLE_LIVE")!="yes":
        raise SystemExit("Live API disabled.")
    from agents import Agent,Runner,function_tool
    @function_tool
    def get_ticket(ticket_id:str)->str:
        """Read an authorized synthetic ticket; no write capability."""
        return json.dumps(read_ticket(ticket_id,"reader"))
    agent=Agent(name="QA reader", model=os.environ["OPENAI_MODEL"],
                instructions="Use the tool to read a synthetic ticket; do not invent facts.",tools=[get_ticket])
    result=Runner.run_sync(agent,"Read ticket 42",max_turns=3)
    print(result.final_output)
    # Free text is not publication evidence. Validate against fixtures before using downstream.
