A hover card is a small preview that appears when you rest the mouse on a link, a name or a picture. It shows a photo and a few facts, so you can decide whether to click.

It holds more than a [Tooltip](/content/tooltip), which is only a few words. It opens on hover and is for reading, while a [Popover](/content/popover) opens on click and is for doing something. Touch screens have no hover, so never put anything essential in it.

## Also known as

- **Preview card** — the name in Base UI
- **Link preview**
- **Hover preview**
- **Profile preview**

## Component Anatomy

| Part | Role |
|------|------|
| **HoverCard** (Root) | The link and its preview, together |
| **HoverCardTrigger** | The link or name you rest the mouse on |
| **HoverCardContent** | The preview that appears next to it |

## Common use cases

Use a hover card when a **quick look saves people a click**:

- **People** — photo, name and job when you point at a name
- **Links** — title and picture of the page behind the link
- **Products and orders** — price or status without opening them
- **Places** — a small map and the address

Avoid a hover card when it holds something people must read (put it on the page), when they need to click inside it (use a popover), or when a few words are enough (use a tooltip). It should not hold anything that people cannot also find by clicking the link.

**A short delay**, about half a second, stops cards from flashing up while the mouse only passes by. **The way to the card** must be safe: it should stay open while the mouse moves onto it.

## In a prompt

It opens after about half a second and stays open while the mouse moves onto it. It is only an extra, so put nothing essential in it.
