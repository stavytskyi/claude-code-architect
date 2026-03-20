# Notes

Resources = MCP server feature that exposes data to clients for read operations

Resource types:
- Direct/Static = static URI (e.g., docs://documents)
- Templated = parameterized URI with wildcards (e.g., documents/{doc_id})

Resource flow:
1. Client sends read resource request with URI
2. MCP server matches URI to resource function
3. Server executes function, returns result
4. Client receives data via read resource result message

Implementation:
- Use @mcp.resource decorator
- Define URI (route-like address)
- Set MIME type (application/json, text/plain, etc.)
- Templated resources: URI parameters become function keyword arguments
- Python MCP SDK auto-serializes return values to strings

Common pattern = One resource per distinct read operation (list items vs fetch single item)

MIME types = hints to client about returned data format for proper deserialization
