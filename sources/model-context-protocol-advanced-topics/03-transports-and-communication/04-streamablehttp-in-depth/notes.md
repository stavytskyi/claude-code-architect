# Notes

StreamableHTTP Transport = HTTP-based MCP transport using server-sent events (SSE) to enable server-to-client communication

Core Problem: MCP requires server-to-client requests (sampling, notifications, logging) but HTTP naturally supports only client-to-server requests

Workaround Solution: Uses SSE connections to allow server streaming messages to client

Session ID = Random identifier assigned during initialization, included in all subsequent requests as HTTP header

Initialization Flow:
1. Client sends initialize request
2. Server responds with result + MCP session ID header
3. Client sends initialized notification with session ID
4. Client optionally makes GET request with session ID to establish SSE connection

Two SSE Connections:
1. Long-lived SSE connection = For server-initiated requests (sampling, notifications)
2. Short-lived SSE connection = For specific tool call responses, automatically closed after result

Message Routing:
- Progress notifications → Long-lived SSE connection
- Logging messages + tool results → Short-lived SSE connection tied to specific request

Key Limitation: Setting certain flags to true breaks the workaround, making StreamableHTTP complex to understand and use properly

Critical Point: SSE responses enable bidirectional communication over HTTP by keeping connections open and streaming individual messages from server to client
