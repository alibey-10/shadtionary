An alert dialog is a small box that stops you with one question, such as “Delete this file?”, and stays until you answer it.

Use it before something that cannot be undone. A [Dialog](/content/dialog) for other tasks can be closed with a click outside, and this one cannot.

## Also known as

- **Confirmation dialog**
- **Confirm dialog**
- **Are-you-sure box**
- **Confirmation modal**
- **Confirm box**

## Component Anatomy

| Part | Role |
|------|------|
| **Trigger** | The button that asks for something risky |
| **Overlay** | Darkens the page; a click on it does nothing |
| **Title** | The question, in a few words |
| **Description** | What will happen, and that it stays that way |
| **Cancel button** | The safe way out, chosen at first |
| **Action button** | Does it, and says what in its name |

## Common use cases

Use an alert dialog when an action is **serious and cannot be taken back**:

- **Deleting** — an account, a project, all photos
- **Money** — pay or cancel a plan
- **Leaving** — a form that has not been saved
- **Sending** — a message to thousands of people

Avoid an alert dialog when it can be undone (use a toast with Undo), when people fill something in (use a dialog), or for news that needs no answer (use an alert).

**Name the action** on the button: "Delete album", never "Yes" or "OK". **For very big things**, let people type the name first. **Too many of them** teach people to click without reading.

## In a prompt

The focus starts on Cancel, Escape cancels too, a click outside does nothing, and the button names the action.
