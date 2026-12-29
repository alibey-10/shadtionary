A dialog is a box that opens on top of the page and waits for you to answer or close it. The page behind goes dark and cannot be used until you do.

Use it when people must decide, confirm or finish something short before they go on. Because it stops everything else, it is too much for a simple notice: use an [Alert](/content/alert) for that.

## Also known as

- **Modal** — strictly, a dialog that blocks the page behind it, as most do
- **Modal dialog**
- **Popup** — loose: people also say it for small panels
- **Dialog box**
- **Alert dialog** — a different thing: it asks you to confirm and has to be answered, see [Alert Dialog](/content/alert-dialog)
- **Lightbox** — the version for photos and video; see [Lightbox](/content/lightbox)

## Component Anatomy

| Part | Role |
|------|------|
| **Root** | The whole dialog, open or closed |
| **Trigger** | The button that opens the dialog |
| **Portal** | Invisible layer that keeps the dialog above the page |
| **Overlay** | Darkens the page behind the dialog |
| **Content** | The box itself, in the middle of the screen |
| **Header** | Top part with the title and short text |
| **Title** | Says what the dialog is about |
| **Description** | Explains what will happen |
| **Footer** | Bottom row with the buttons, such as Cancel and Delete |
| **Close** | Small x that closes the dialog |

## Common use cases

Use a dialog when people need to **decide or finish something short** before they go on:

- **Confirming** — "Delete this project?"
- **Short forms** — invite a person, rename a file
- **Unsaved changes** — save, discard or go back
- **Terms and permissions** — something people must accept first

Avoid a dialog when the task is long or has many steps (use a wizard or a page of its own), when people need to see the page behind it (use a sheet), or for news that can wait (use an alert). Do not open a dialog from inside a dialog.

**Escape**, the x and a click outside should all close it, unless an answer is really needed. **Buttons** should say what they do: "Delete project" is clearer than "OK". **The keyboard** has to stay inside the dialog while it is open and return to the button that opened it.

## In a prompt

The page behind goes dark and cannot be used. Escape, the x and a click outside all close it.
