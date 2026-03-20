# Notes

StreamableHTTP Transport = MCP transport enabling client-server communication over HTTP connections, allows remote server hosting unlike standard I/O transport which requires same-machine operation.

Key advantage = Remote hosting capability - servers can be publicly accessible at URLs like mcpserver.com, expanding MCP server possibilities.

Critical limitation = Restricted server-to-client messaging functionality due to HTTP's unidirectional nature - clients easily request from servers, but servers cannot easily initiate requests to clients.

Two key settings impact functionality:
- stateless HTTP (default: false)
- JSON response (default: false)

Setting these to true = Reduced functionality, breaks progress bars, logging notifications, progress notifications, and sampling requests.

HTTP communication constraint = Server doesn't know client address and client may not be publicly accessible, making server-initiated requests challenging.

Affected message types when using HTTP = Sampling requests, listing routes, progress notifications, logging notifications - all require server-to-client communication.

Common deployment issue = Application works fine locally with standard I/O transport but fails when deployed with HTTP transport due to these messaging restrictions.

Solution exists = StreamableHTTP transport has workarounds for server-to-client communication challenges, but with caveats.
