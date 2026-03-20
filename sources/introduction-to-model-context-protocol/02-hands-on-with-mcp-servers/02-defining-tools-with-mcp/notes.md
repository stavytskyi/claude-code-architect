# Notes

MCP server implementation = Python SDK simplifies tool creation vs manual JSON schemas

Tool definition syntax = @mcp.tool decorator + function with typed parameters + Field descriptions

Document storage = in-memory dictionary with doc_id keys and content values

Tool 1 - read_doc_contents = takes doc_id string parameter, returns document content from docs dictionary, raises ValueError if doc not found

Tool 2 - edit_document = takes doc_id, old_string, new_string parameters, performs find/replace operation on document content, includes existence validation

MCP Python SDK benefits = auto-generates JSON schemas from decorated functions, single line server creation, eliminates manual schema writing

Parameter definition = use Field() with description for tool arguments, import from pydantic

Error handling = validate document existence before operations, raise ValueError for missing documents

Implementation pattern = decorator → function definition → parameter typing → validation → core logic
