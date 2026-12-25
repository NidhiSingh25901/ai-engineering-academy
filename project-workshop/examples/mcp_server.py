"""Optional local MCP server exposing one read-only synthetic tool only."""
from mcp.server.fastmcp import FastMCP
from core import read_ticket
mcp=FastMCP("workshop-readonly")

@mcp.tool()
def get_ticket(ticket_id:str)->dict:
    """Read a synthetic QA ticket for reader, no write permissions."""
    return read_ticket(ticket_id,"reader")

if __name__=="__main__":
    # Stdio transport; install official MCP package and configure client explicitly.
    mcp.run(transport="stdio")
