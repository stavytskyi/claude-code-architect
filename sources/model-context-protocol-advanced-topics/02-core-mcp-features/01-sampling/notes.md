# Notes

Sampling = technique allowing MCP servers to request language model text generation from clients instead of directly accessing LLMs themselves.

Purpose = shifts LLM access responsibility from server to client, avoiding need for servers to handle API keys, authentication, or token costs.

Architecture = Server creates message request → Client receives via sampling callback → Client calls LLM → Client returns generated text to server.

Benefits = eliminates server complexity for LLM integration, removes API key requirements from servers, prevents unauthorized token usage on public servers.

Implementation = Server uses create_message() function with message list, Client implements sampling callback to handle LLM requests and return create_message_result.

Primary use case = publicly accessible MCP servers that need LLM capabilities without direct LLM access or associated costs/security concerns.
