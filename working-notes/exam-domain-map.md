# Exam Domain Map

Exam: Claude Certified Architect - Foundations

## Domain 1. Agentic Architecture and Orchestration

Primary repo sources:

- `sources/building-with-the-claude-api/11-agents-and-workflows/`
- `sources/building-with-the-claude-api/10-anthropic-apps/`
- `sources/claude-code-in-action/`
- `exams/claude-certified-architect-foundations/claude-certified-architect-foundations-exam-guide.md`

Focus areas:

- agent loops and stop conditions
- subagent delegation and coordination
- workflow patterns: chaining, routing, parallelization
- enforcement with hooks and deterministic gates
- session resumption, forking, and context handoff

## Domain 2. Tool Design and MCP Integration

Primary repo sources:

- `sources/introduction-to-model-context-protocol/`
- `sources/model-context-protocol-advanced-topics/`
- `sources/building-with-the-claude-api/09-model-context-protocol/`
- `exams/claude-certified-architect-foundations/claude-certified-architect-foundations-exam-guide.md`

Focus areas:

- tool descriptions and interface boundaries
- resources vs tools vs prompts
- structured error responses
- roots, notifications, sampling
- stdio vs StreamableHTTP tradeoffs

## Domain 3. Claude Code Configuration and Workflows

Primary repo sources:

- `sources/claude-code-in-action/`
- `sources/building-with-the-claude-api/10-anthropic-apps/`
- `exams/claude-certified-architect-foundations/claude-certified-architect-foundations-exam-guide.md`

Focus areas:

- `CLAUDE.md` and project-specific guidance
- slash commands and custom workflows
- GitHub and CI integration
- hooks, SDK usage, and safe automation
- when to use plan mode vs direct execution

## Domain 4. Prompt Engineering and Structured Output

Primary repo sources:

- `sources/building-with-the-claude-api/04-prompt-engineering/`
- `sources/building-with-the-claude-api/05-prompt-evaluations/`
- `sources/building-with-the-claude-api/08-context-windows-and-cost-optimization/`
- `sources/ai-fluency-framework-foundations/`
- `exams/claude-certified-architect-foundations/claude-certified-architect-foundations-exam-guide.md`

Focus areas:

- few-shot patterns and XML structuring
- evaluation and grading loops
- JSON schema enforcement
- extraction patterns and citations
- prompt clarity, decomposition, and rubric design

## Domain 5. Context Management and Reliability

Primary repo sources:

- `sources/building-with-the-claude-api/08-context-windows-and-cost-optimization/`
- `sources/claude-code-in-action/02-getting-hands-on/09-controlling-context/`
- `sources/model-context-protocol-advanced-topics/`
- `exams/claude-certified-architect-foundations/claude-certified-architect-foundations-exam-guide.md`

Focus areas:

- long-context strategies
- prompt caching and cost control
- escalation paths and human handoff
- deterministic controls vs prompt-only controls
- error handling, retry boundaries, and observability

## Suggested Weighting For Study Time

- Domain 1: heavy
- Domain 2: heavy
- Domain 3: heavy
- Domain 4: medium-heavy
- Domain 5: medium-heavy

Reason: these domains match both the official exam weighting and the highest-value implementation tradeoffs that show up across the courses.
