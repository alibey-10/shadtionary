A tooltip is a tiny label that appears when you rest the mouse on something, or reach it with the keyboard. It often tells you what a button with only an icon does.

Keep it to a few words, with nothing in it to click. For a preview with a picture, use a [Hover Card](/content/hover-card). For buttons and fields, use a [Popover](/content/popover). Touch screens have no hover, so do not hide anything important in it.

## Also known as

- **Hint**
- **Hover text**
- **Info bubble**
- **Infotip** — the name in older Microsoft software
- **Help tag** — the older name on the Mac
- **Toggletip** — the version that opens on click

## Component Anatomy

| Part | Role |
|------|------|
| **TooltipProvider** | Invisible; sets how long the tooltips wait to open |
| **Tooltip** (Root) | The control and its label, together |
| **TooltipTrigger** | The button or word you rest the mouse on |
| **TooltipContent** | The small label that appears |
| **Arrow** | Little point that shows what the label is about |

## Common use cases

Use a tooltip when **a few extra words help but are not essential**:

- **Buttons with only an icon** — "Bold", "Share", "Undo"
- **Text that is cut off** — the full file name or title
- **Short column names** — what they stand for
- **Shortcuts** — the keys that do the same thing

Avoid a tooltip when people need the text to finish the task (put it on the page), when there is something to click in it (use a popover), or when most people are on phones (show the text). Do not repeat what the button already says.

**It must also open with the keyboard**, not only with the mouse. **A short delay** keeps it from flashing up while the mouse passes by. **Grayed-out buttons** often do not show a tooltip, so explain them in the page.

## In a prompt

It opens after a short delay, on hover and with the keyboard. Keep it to a few words.
