# AI Usage & Conversation Preservation

## Preservation Process
As per the assessment requirements, the complete history of AI interactions must be preserved.

1. **Session Logging**: Each session with Claude Code is logged.
2. **Exporting**: At the end of each phase or major milestone, the conversation history will be exported to `prompts/`.
3. **Format**: Markdown files named `prompts/session-<timestamp>-<id>.md`.
4. **Redaction**: Only local paths, personal names, and credentials will be redacted. Original logic and advice will remain untouched.

## AI Roles
- **Claude Code**: Primary implementation assistant, code reviewer, and TDD driver.
- **ChatGPT**: Initial requirements analysis, planning, and architectural brainstorming.

## Attribution Policy
Every commit message for code generated or significantly influenced by AI will include the co-author trailer:

```text
<Commit message>

Co-authored-by: Claude <AI@users.noreply.github.com>
```

This ensures transparency in the development process and honors the assessment's integrity rules.
