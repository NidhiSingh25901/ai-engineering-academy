"""Optional ADK agent configuration, for authorized use in a separate ADK project."""
import os
from google.adk.agents import Agent
from core import read_ticket

# App-side identity is fixed for the synthetic example; no writes.
def get_ticket(ticket_id:str)->dict:
    """Read an allowed synthetic work item."""
    return read_ticket(ticket_id,"reader")

def build_root_agent():
    if os.getenv("WORKSHOP_ENABLE_LIVE")!="yes": raise RuntimeError("Live model disabled")
    return Agent(name="qa_reader",model=os.environ["GEMINI_MODEL"],tools=[get_ticket],
                 instruction="Read synthetic QA ticket data only. Do not invent evidence.")
# ADK apps normally expose root_agent from their package's agent.py.
# Copy/adapt this factory according to the official ADK startup guide; no runtime invoked here.
