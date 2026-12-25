"""Optional live Copilot SDK read-only session. Check installed SDK docs before running."""
import asyncio,os
async def main():
    from copilot import CopilotClient
    from core import read_ticket
    import json
    client=CopilotClient(mode="empty")
    await client.start()
    try:
        # Empty mode, no tools or permission handlers; approval-required operations are denied.
        session=await client.create_session(model=os.environ["COPILOT_MODEL"])
        ticket=read_ticket("42","reader")
        result=await session.send_and_wait("Summarize this synthetic QA data as JSON only: "+json.dumps(ticket))
        print(result.data.content)
    finally:
        await client.stop()
if __name__=="__main__":
    if os.getenv("WORKSHOP_ENABLE_LIVE")!="yes":
        raise SystemExit("Live SDK disabled. Check account/model, policy and costs first.")
    asyncio.run(main())
