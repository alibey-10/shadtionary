An **alert** is a message inside the page that you can read and ignore, while a **dialog** opens on top of the page and you have to deal with it first. The word alert causes confusion: the pop-up box a browser calls an alert, and the alert on an iPhone, are both dialogs. The shadcn/ui component for that is called Alert Dialog.

## Key differences

| | **Alert** | **Dialog** |
|---|-----------|----------|
| **Where it is** | In the page, among the other content | On top of the page |
| **Can you go on working** | Yes | Not until you close it |
| **The page behind** | Looks the same | Goes dark |
| **Asks for an answer** | No, at most a small button | Often, such as Cancel or Delete |
| **Opens by itself** | Yes, when something happens | Best only after a click |
| **Also called** | Banner, callout, notice | Modal, popup, dialog box |

## Common use cases for Alert

**Telling people something** while they work:

- **Errors in a form** — what went wrong and where
- **Warnings** — "Your trial ends in 3 days"
- **Service news** — planned maintenance or an outage
- **Good news that should stay** — "Payment received"

## Common use cases for Dialog

**Stopping for an answer** or a short task:

- **Confirming** — "Delete this project?"
- **Unsaved changes** — save, discard or go back
- **Short forms** — invite a person, rename a file
- **Permission or terms** — something people must accept first
