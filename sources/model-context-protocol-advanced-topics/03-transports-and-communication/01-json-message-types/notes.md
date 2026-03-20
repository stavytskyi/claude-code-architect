# Notes

JSON Message Types in MCP:

MCP communication = JSON messages between clients and servers. Each message type has distinct purpose.

Message categories:
- Request/Result pairs = Always come together (call_tool_request + call_tool_result, initialize_request + initialize_result)
- Notifications = Events that don't need responses (progress_notification, logging_message_notification, tool_change_notification)

Message direction classification:
- Client messages = Sent by MCP client to server
- Server messages = Sent by MCP server to client

Key insight: Servers can send messages TO clients (server requests, server notifications). This directional capability becomes critical limitation in streamable HTTP transport.

Schema definition = TypeScript file in MCP spec repository (schema.ts). Not executable code, just type descriptions for convenience.

Message structure = JSON-RPC format with method, params, ID fields.
