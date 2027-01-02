A toast is a short message that pops up in a corner and goes away by itself. It tells you that something worked, and may offer to undo it.

Use it to confirm something people just did, without stopping them. It leaves after a few seconds, while an [Alert](/content/alert) stays in the page until it is no longer needed.

## Also known as

- **Snackbar** — the name in Google's Material Design, mostly at the bottom
- **Toast notification**
- **Notification popup** — also used for the messages your phone or computer shows
- **Alert** — a different thing: a message box that stays in the page

## Component Anatomy

| Part | Role |
|------|------|
| **Toaster** | The corner where toasts appear, above everything else |
| **Toast** | The small box with one message |
| **Trigger** | The button or action that makes it appear |
| **Icon** | Small symbol for the kind of message, such as a tick |
| **Title** | What happened, in a few words |
| **Description** | One more line, if it is needed |
| **Action button** | One thing to do about it, such as Undo |
| **Close button** | Small cross for those who do not want to wait |

## Common use cases

Use a toast when something **worked and people can simply go on**:

- **Saved** — changes are stored
- **Copied** — a link is ready to paste
- **Sent** — a message or an invite is on its way
- **Removed** — with a button to undo it
- **Done in the background** — a download or an export is ready

Avoid a toast when the message has to stay, such as an error in a form (use an alert), when people must answer before they go on (use a dialog), or for news that has nothing to do with what they just did.

**Time** is short for slow readers, so let it wait while the mouse or the keyboard focus is on it. **Undo** should also be possible somewhere else, for those who miss it. **Several at once** should stack neatly and never hide a button people need.

## In a prompt

It leaves by itself after about five seconds, waits while people point at it or focus it, and is read out without taking the focus.
