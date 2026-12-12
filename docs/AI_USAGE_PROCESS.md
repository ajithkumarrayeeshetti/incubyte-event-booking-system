# AI History Preservation

## Claude Code
Original Claude Code session transcripts are preserved in `prompts/claude/` in their native `.jsonl` format. 
These files are archived using `scripts/archive-claude-history.ps1`.

**Archival Checklist:**
1. Run `.\scripts\archive-claude-history.ps1` to capture latest session states.
2. Inspect the `.jsonl` files for any accidental exposure of credentials or sensitive local paths.
3. Commit the `.jsonl` files to the repository.

## ChatGPT
If ChatGPT was used for planning or code suggestions:
- **Export Method**: Provide public share links or copy the full markdown transcript into a new file in `prompts/chatgpt/`.
- **Naming Convention**: `prompts/chatgpt/session-<date>-<topic>.md`.
- **Status**: Currently, no ChatGPT history has been archived. The user must provide these transcripts if they wish them to be included in the final assessment deliverables.

## Final Archival
Before final submission:
1. Ensure all Claude sessions are closed.
2. Run the archival script one last time.
3. Verify that all manual entries for ChatGPT are present.
4. Ensure no summaries or reconstructions are used.
