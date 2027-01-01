A session expired message tells people that they were logged out after some time, and lets them log in again where they are.

Use it when work may be open on the page. For people who come in from outside, a normal [Login Form](/content/login-form) is enough.

## Also known as

- **Session timeout message**
- **Logged out message**
- **Log in again dialog**
- **Idle timeout warning** — the same box, a minute earlier
- **Re-authentication dialog**

## Component Anatomy

| Part | Role |
|------|------|
| **Overlay** | Dims what people were doing, which stays as it was |
| **Title** | Says that they have to log in again |
| **Text** | Why it happened, and that nothing is lost |
| **Password field** | Only the password, as you know who it is |
| **Log in button** | Takes people back to the same spot |

## Common use cases

Use a session expired message when people **were logged out while they were away**:

- **Banks and health** — log out after a few minutes to be safe
- **Long forms** — the text is still there afterwards
- **Tabs left open** — opened again on the next morning
- **Changed passwords** — every other device has to log in again

Avoid a session expired message when you can keep people logged in without a risk, when they may not see the page at all (use an access denied message), or when the connection is gone (use an offline banner).

**Keep what was typed**: losing a long text is worse than logging in. **Warn a minute before** with a button to stay. **Come back to the same page**, not to the start.

## In a prompt

It opens over the page without losing what was typed, moves the focus to the password, and goes on exactly where people were.
