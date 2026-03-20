# Notes

Prompts = pre-written, tested instructions that MCP servers expose to clients for specialized tasks

MCP Prompts Feature:
- Servers define high-quality prompts tailored to their domain
- Clients can access these prompts via slash commands (e.g., /format)
- Alternative to users writing their own prompts manually

Implementation Pattern:
- Use @prompt decorator with name and description
- Function receives arguments (e.g., document ID)
- Returns list of messages (user/assistant format)
- Messages sent directly to Claude

Key Benefit: Server authors create optimized, tested prompts rather than leaving prompt quality to end users

Example Structure:
\`\`\`
@prompt(name="format", description="rewrites document in markdown")
def format_document(doc_id: str) -> list[messages]:
    return [base.user_message(prompt_text)]
\`\`\`

Workflow: User types /format → selects document → server returns specialized prompt → client sends to Claude → Claude uses tools to read/reformat/save document

Purpose = encapsulate domain expertise in prompt engineering within specialized MCP servers
