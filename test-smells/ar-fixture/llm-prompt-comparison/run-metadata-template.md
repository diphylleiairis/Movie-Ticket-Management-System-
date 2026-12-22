# Prompt comparison run metadata

## Proposed configuration

- Model family: GPT-6 (observed current Codex runtime; not an API pin)
- Provider/interface: OpenAI API with pinned model ID (proposed; no project API client exists)
- Exact API model ID / snapshot: fill from provider before running; required for a pinned-version claim
- Temperature: 0 (proposed; confirm endpoint support)
- Top-p: 1 (proposed)
- Maximum output tokens: 8192 (proposed; raise equally for all calls if needed)
- Seed: omit unless endpoint supports it; if used, record exact value
- Conversation state: one stateless request per item

## Actual run record

- Run ID:
- Date/time and timezone:
- Repository commit:
- Fixture source revision/hash:
- API model ID returned for each call (or path to per-call metadata):
- Provider/API version:
- Temperature actually sent:
- Top-p actually sent:
- Maximum output tokens actually sent:
- Seed actually sent or `not supported`:
- Other generation settings:
- Prompt template hashes:
- Notes/limitations:
