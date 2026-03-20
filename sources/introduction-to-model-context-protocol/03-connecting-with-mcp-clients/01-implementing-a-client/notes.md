# Notes

MCP Client Implementation:

MCP Client = wrapper class around client session for connecting to MCP server with resource cleanup management

Client Session = actual connection to MCP server from MCP Python SDK, requires cleanup when closing

Resource Cleanup = necessary process when shutting down, handled by connect/cleanup/async enter/async exit functions

Client Purpose = exposes MCP server functionality to rest of codebase, provides interface between application code and server

Key Functions:
- list_tools() = await self.session.list_tools(), return result.tools
- call_tool() = await self.session.call_tool(tool_name, tool_input)

Implementation Flow:
1. Application requests tool list for Claude
2. Client calls list_tools() to get server's available tools
3. Claude selects tool and provides parameters
4. Client calls call_tool() to execute on server
5. Results returned to Claude

Testing = run MCP client.py directly with testing harness to verify connection and tool listing

Integration = once implemented, can run CLI to have Claude use tools (e.g., "what is contents of report.pdf document")

Common Practice = wrap client session in larger class rather than using directly for better resource management
