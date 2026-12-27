An alert is a message box that sits in the page and tells you something important, such as an error or a warning. It has an icon and a short title, and it stays until you fix or close it.

Use it when a message should stay in view while people keep working. Unlike a toast, it does not float or disappear by itself. Unlike a [Dialog](/content/dialog), it does not cover the page or ask for an answer first.

## Also known as

- **Banner** — also used for a strip across the top of the whole page
- **Callout**
- **Notice**
- **Inline message**
- **Inline alert**
- **Status message**
- **Message bar** — the name in Microsoft Fluent
- **Toast** — a different thing: a small message that floats in a corner and goes away by itself

## Component Anatomy

| Part | Role |
|------|------|
| **Alert** | The whole box, often tinted to show how serious it is |
| **Icon** | Small symbol for the kind of message, such as a warning |
| **AlertTitle** | The message in a few words |
| **AlertDescription** | More detail, and what to do next |
| **AlertAction** | Button to undo, close or fix the problem |

## Common use cases

Use an alert when people should **notice a message but keep working**:

- **Errors in a form** — what went wrong, above the fields
- **Warnings** — "Your trial ends in 3 days"
- **Service news** — planned maintenance or an outage
- **Success that should stay** — payment received, file uploaded
- **Missing content** — why a list is empty and what to do next

Avoid an alert for a quick "Saved" that nobody needs to act on (use a toast), when people must answer before they go on (use a dialog), or for long texts (use a card or a page of its own). Several alerts at once are easy to ignore, so combine them into one.

**Color** helps, but add an icon or a clear word too, because not everyone can tell red from green. **A close button** makes sense only when the message is no longer needed after reading.

## In a prompt

It sits in the page and stays until people fix the problem or close it.
