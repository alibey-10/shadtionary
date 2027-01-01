A crash screen is the screen people see when the whole app has stopped working. It says sorry and offers a fresh start.

Use it as the last net under your app, instead of an empty white page. If only one part failed, show an [Error State](/content/error-state) there and keep the rest.

## Also known as

- **Error boundary screen**
- **App crashed screen**
- **Something went wrong screen**
- **White screen of death** — what people see without one
- **Fatal error page**
- **Oops page**

## Component Anatomy

| Part | Role |
|------|------|
| **Illustration** | Makes a bad moment a little lighter |
| **Heading** | Says that the app stopped, not the person |
| **Text** | What is safe, and what usually helps |
| **Reload button** | Starts the app again |
| **Error details** | A code for the people who fix it |

## Common use cases

Use a crash screen when **nothing on the screen can be trusted anymore**:

- **Web apps** — a mistake in the code stops the page
- **Phone apps** — the start screen after a crash
- **Tools for work** — say that the last version is saved
- **Games** — back to the last point that was saved

Avoid a crash screen when a part still works (use an error state), when the address is wrong (use an error page), or when the site is closed on purpose (use a maintenance page).

**Say what is saved** before anything else. **Send the details yourself**, so that people do not have to copy them. **Offer another way** if a fresh start does not help.

## In a prompt

It is so simple that it cannot fail itself, starts the app again with one button, sends the error to us, and shows a short code that people can copy.
