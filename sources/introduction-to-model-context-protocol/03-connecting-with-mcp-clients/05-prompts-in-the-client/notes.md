# Notes

MCP Client Prompt Implementation:

List prompts function = await self.session.list_prompts(), return result.props

Get prompt function = await self.session.get_prompt(prompt_name, arguments), return result.messages

Prompt workflow = Client requests prompt by name → passes arguments as keyword parameters → MCP server interpolates arguments into prompt template → returns formatted messages for AI model

Arguments flow = Client arguments → prompt function keyword arguments → interpolated into prompt text (e.g., document_id parameter gets inserted into prompt template)

Return format = Messages array that forms conversation input for AI model

CLI usage = /format command → select document → prompt with document ID sent to Claude → Claude uses tools to fetch document → returns formatted result

Key concept = Prompts are server-defined templates that clients can invoke with parameters, enabling reusable AI instructions with dynamic content insertion.
