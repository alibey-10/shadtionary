A popover is a small panel that opens next to the button you click and holds things you can use, such as a few settings. Click anywhere else and it closes.

Unlike a [Dialog](/content/dialog), it leaves the page usable and stays beside its button. Unlike a [Tooltip](/content/tooltip), it opens on click and can hold fields, links and buttons.

## Also known as

- **Flyout**
- **Floating panel**
- **Popup panel**
- **Popup** — loose: people also say it for a [Dialog](/content/dialog)
- **Callout** — the name in older Microsoft Fluent, which now says popover

## Component Anatomy

| Part | Role |
|------|------|
| **Popover** (Root) | The button and its panel, together |
| **PopoverTrigger** | The button you click to open the panel |
| **PopoverAnchor** | Another spot the panel can point to instead |
| **PopoverContent** | The small panel that opens |
| **PopoverHeader** | Top part with the title and short text |
| **PopoverTitle** | Says what the panel is for |
| **PopoverDescription** | A line of explanation under the title |
| **PopoverClose** | Button that closes the panel; in Radix it is Popover.Close |

## Common use cases

Use a popover when people need **a few controls right next to the button they clicked**:

- **Small settings** — which columns to show, how to sort
- **Pickers** — a calendar, a color or an emoji
- **Quick edits** — rename something or change its size
- **Sharing** — copy a link or invite someone

Avoid a popover when the task is long (use a dialog or a sheet), when it only explains something (use a tooltip), or when it only shows a preview (use a hover card). For a plain list of actions, use a dropdown menu.

**It moves to the other side** of the button when there is not enough room. **Escape** or a click elsewhere closes it, so do not lose what people have typed.

## In a prompt

It opens on a click beside its button and leaves the page usable. Escape or a click elsewhere closes it.
