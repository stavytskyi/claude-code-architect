# Notes

MCP Resource Access = method for clients to retrieve data from server resources

Client Implementation:
- read_resource function = takes URI parameter, requests resource from MCP server
- Uses await self.session.read_resource(AnyUrl(uri)) for server communication
- Accesses result.contents[0] = first resource from returned contents list

Response Parsing:
- Checks resource.mime_type property to determine data format
- If mime_type == "application/json": returns json.loads(resource.text)
- Otherwise: returns resource.text as plain text

Resource Integration:
- MCP client functions called by other application components
- Enables document selection via CLI interface with arrow keys + space
- Selected resource contents automatically included in LLM prompts
- Eliminates need for tools to read document contents during chat

Key Dependencies: json module, pydantic.AnyUrl for type handling
