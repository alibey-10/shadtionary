An approval card is a box in which an AI asks before it does something, with a button to allow it and one to say no.

Use it for steps that cost money, reach other people or cannot be undone. The AI waits until you choose, and the card shows exactly what will happen.

## Also known as

- **Permission request**
- **Tool approval**
- **Confirmation card**
- **Human in the loop** — the idea behind it: a person decides

## Component Anatomy

| Part | Role |
|------|------|
| **Question** | What the AI wants to do, as a short question |
| **Action icon** | Shows which app or kind of action it is about |
| **Preview** | Exactly what will be sent, bought or changed |
| **Remember choice** | Optional, and never for payments or deleting |
| **Deny button** | Says no; nothing happens |
| **Allow button** | Lets the AI go on |

## Common use cases

Use an approval card when an AI is about to **do something that matters**:

- **Messages** — send an email in your name
- **Money** — book a room or pay a bill
- **Coding** — run a command or delete files
- **Your data** — read your calendar for the first time

Avoid an approval card when the step does no harm (show it with a tool call), when people press the button themselves (use an alert dialog), or when the AI only needs more details from you (use a chat).

**Show the real thing**, such as the whole email, not "Send an email". **Too many of them** and people stop reading, so ask only when it counts. **After the choice**, keep a line that says what was decided.

## In a prompt

Nothing happens until someone chooses, and afterwards the card says what was decided. Never offer to remember the choice for something that costs money or cannot be undone.
