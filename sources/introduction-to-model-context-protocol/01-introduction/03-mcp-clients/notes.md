# Notes

MCP Client = communication interface between your server and MCP server, provides access to server's tools.

Transport agnostic = client/server can communicate via multiple protocols (stdin/stdout, HTTP, WebSockets, etc). Common setup: both on same machine using stdin/stdout.

Communication = message exchange defined by MCP spec. Key message types:
- list tools request/result = client asks server for available tools, server responds with tool list
- call tool request/result = client asks server to run tool with arguments, server returns execution result

Typical flow: User query → Server asks MCP client for tools → MCP client sends list tools request to MCP server → Server gets tool list → Server sends query + tools to Claude → Claude requests tool execution → Server asks MCP client to run tool → MCP client sends call tool request to MCP server → MCP server executes tool (e.g., GitHub API call) → Results flow back through chain → Claude formulates final response → User gets answer.

MCP client acts as intermediary - doesn't execute tools itself, just facilitates communication between your server and MCP server that actually runs the tools.
