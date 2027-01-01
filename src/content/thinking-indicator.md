A thinking indicator is a small line that moves while an AI gets its answer ready, often with three dots or a shimmer over the words.

It shows up at once and goes away with the first words of the answer. Saying what is going on, such as "Reading three pages", makes the wait feel shorter.

## Also known as

- **Typing indicator** — also for people who are writing in a chat
- **AI loader**
- **Thinking state**
- **Shimmer text** — the version with light running over the words
- **Typing dots**

## Component Anatomy

| Part | Role |
|------|------|
| **Dots** | Move as long as it takes |
| **Label** | What the AI is doing right now |
| **Time** | How long it has been at it |

## Common use cases

Use a thinking indicator when **an answer takes more than a moment**:

- **AI chats** — between your question and the first word
- **Search with AI** — while it reads the pages
- **Writing help** — while it works on a new version
- **Chats with people** — someone is writing

Avoid a thinking indicator when you know how far it is (use a progress bar), when a page or picture is loading (use a skeleton or spinner), or when people want to see each step (use reasoning steps).

**The words should be true**: only say "Reading three pages" if it does. **After ten seconds** or so, people want to see a time. A way to stop belongs in the [prompt input](/content/prompt-input), where Send turns into Stop. **Less motion**: for people who ask for it, the words alone are enough.

## In a prompt

It shows up at once, its words follow what the AI is really doing, and the answer takes its place without a jump. For people who ask for less motion, only the words show.
