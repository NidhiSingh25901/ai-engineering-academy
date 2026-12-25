"""PydanticAI TestModel example: validate output structure, no network."""
from pydantic import BaseModel
from pydantic_ai import Agent
from pydantic_ai.models.test import TestModel

class TicketSummary(BaseModel):
    ticket_id:str
    criteria:list[str]

if __name__=="__main__":
    model=TestModel(custom_output_args={"ticket_id":"42","criteria":["AC-1","AC-2"]})
    agent=Agent(model,output_type=TicketSummary)
    result=agent.run_sync("Extract test criteria for synthetic ticket 42")
    assert result.output.ticket_id=="42"
    assert result.output.criteria==["AC-1","AC-2"]
    print(result.output.model_dump_json())
    print("PASS: typed output; TestModel output is scripted, not reasoning")
