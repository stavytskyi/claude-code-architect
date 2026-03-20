# Notes

MCP = Model Context Protocol, communication layer providing Claude with context and tools without requiring developers to write tedious code.

Core Architecture: MCP client connects to MCP server. MCP server contains tools, resources, and prompts as internal components.

Problem Solved: Traditional approach requires developers to manually author tool schemas and functions for each service integration (like GitHub API tools). This creates maintenance burden for complex services with many features.

MCP Solution: Shifts tool definition and execution from developer's server to dedicated MCP server. MCP server = interface to outside service, wrapping functionality into pre-built tools.

Key Benefits: Eliminates need for developers to write/maintain tool schemas and function implementations. Someone else authors the tools, packages them in MCP server.

Common Questions:
- Who authors MCP servers? Anyone, but often service providers create official implementations
- Difference from direct API calls? Saves developer time by providing pre-built tool schemas/functions instead of manual authoring
- Relationship to tool use? MCP and tool use are complementary, not identical. MCP focuses on who does the work of creating tools

Core Value: Reduces developer burden by outsourcing tool creation to MCP server implementations rather than requiring custom tool development for each service integration.
