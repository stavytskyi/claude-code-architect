# Notes

MCP Roots = codified way for users to grant server access to specific files/folders

Problem without roots: User says "convert bikin.mp4" but Claude can't locate file in complex filesystem without full path. Requiring full paths inconvenient for users.

Solution with roots: Add 3 tools to MCP server:
- ConvertVideo (original tool)
- ReadDirectory (lists files/folders in directory)  
- ListRoots (returns available roots)

Root = file/folder user grants permission to access beforehand (via command line args when starting server)

Implementation requirement: Tools must check that accessed files/folders are contained within granted roots using function like is_path_allowed()

Two main benefits:
1. Permission control - limits server access to authorized areas only
2. Autonomous discovery - Claude can search through available roots to find files without user providing full paths

Key limitation: MCP SDK doesn't automatically enforce root restrictions. Server developer must implement access checks manually.

ListRoots tool optional - can alternatively include root list in prompt directly. Tool pattern allows Claude to dynamically check available roots when needed.
