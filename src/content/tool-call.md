A tool call is a row in an AI chat that shows which tool the AI used, such as a search or a calendar, and what came back.

It tells people what really happened, not only what the AI says about it. One line is enough for most of them; the details fold out for those who want to check.

## Also known as

- **Tool use**
- **Function call** — its name in code
- **Tool invocation**
- **Action log** — several of them in a list

## Component Anatomy

| Part | Role |
|------|------|
| **Trigger** | Row you press to see the details |
| **Tool icon** | Shows what kind of tool it is |
| **Tool name** | What the AI did, in plain words |
| **Status** | Whether it is running, done or went wrong |
| **Input** | What the AI asked the tool for |
| **Result** | What the tool sent back |

## Common use cases

Use a tool call when an AI **does more than write text**:

- **Search** — which words it looked for and how much it found
- **Your apps** — a calendar it read or an order it looked up
- **Coding** — a file it changed or a command it ran
- **Data** — a question to a database, with the rows that came back

Avoid a tool call when the AI only thinks (use reasoning steps), when it has to ask first (use an approval card), or when people want to see where a sentence comes from (use a citation).

**Say it in plain words**: "Looked up the wind", not "get_wind". **If it fails**, say so in the row and what the AI does next. **Many in a row** are easier to read folded into one line, such as "Used 6 tools".

## In a prompt

Show it as running at once, then as done or failed in the same row, and keep the details folded until someone opens them.
