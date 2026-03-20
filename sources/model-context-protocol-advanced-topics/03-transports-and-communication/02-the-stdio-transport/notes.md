# Notes

MCP Transport = mechanism for moving JSON messages between client and server

Stdio Transport = transport where client launches server as separate process, communicates via standard input/output streams

Communication mechanism: Client writes to server's stdin, reads from server's stdout. Server writes to stdout, reads from stdin.

Advantages: Bidirectional communication - either client or server can initiate requests at any time

Limitations: Only works when client and server run on same physical machine

Message exchange patterns:
- Client-to-server request: Write to stdin, read response from stdout
- Server-to-client request: Server writes to stdout, client responds via stdin

Required initialization sequence:
1. Initialize request (client to server)
2. Initialize result (server to client) 
3. Initialize notification (client to server, no response required)

Message types:
- Requests = expect responses
- Notifications = no response required
- Results = responses to requests

Key characteristic: Full bidirectional communication support - both parties can initiate requests

Contrast with HTTP transport: HTTP transport has limitations on server-initiated requests that stdio transport doesn't have
