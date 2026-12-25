"""Optional Foundry + Microsoft Agent Framework adapter, synthetic text only."""
import asyncio,os
from core import read_ticket
async def main():
    from agent_framework.foundry import FoundryChatClient
    from azure.identity import AzureCliCredential
    import json
    client=FoundryChatClient(project_endpoint=os.environ["FOUNDRY_PROJECT_ENDPOINT"],
                model=os.environ["FOUNDRY_MODEL"],credential=AzureCliCredential())
    agent=client.as_agent(name="QAReader",instructions="Summarize only the supplied synthetic ticket.")
    print(await agent.run(json.dumps(read_ticket("42","reader"))))
if __name__=="__main__":
    if os.getenv("WORKSHOP_ENABLE_LIVE")!="yes": raise SystemExit("Live Foundry disabled.")
    asyncio.run(main())
