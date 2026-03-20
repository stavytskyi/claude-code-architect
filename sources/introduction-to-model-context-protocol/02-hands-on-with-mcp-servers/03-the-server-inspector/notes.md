# Notes

MCP Inspector = in-browser debugger for testing MCP servers without connecting to actual applications

Access: Run \`mcp dev [server_file.py]\` in terminal with activated Python environment → opens server on port → visit provided localhost address

Interface: Left sidebar with Connect button → top navigation bar shows Resources/Prompts/Tools sections → Tools section lists available tools → click tool to open right panel for manual testing

Testing process: Select tool → input required parameters (like document ID) → click Run Tool → verify output/success message

Key features: Live development testing, tool invocation simulation, parameter input fields, success/failure feedback

Status: Inspector in active development - UI may change but core functionality remains similar

Usage pattern: Essential for MCP server development and debugging before production deployment
