A password field is a box that hides what you type behind dots. An eye button shows the letters, and a small bar can say how strong a new password is.

Use it wherever a secret is typed. A code that was sent to you goes into an [Input OTP](/content/input-otp) and should stay readable.

## Also known as

- **Password input**
- **Show password field**
- **Password box**
- **Password strength meter** — the bar on its own

## Component Anatomy

| Part | Role |
|------|------|
| **Label** | Says which password is meant |
| **Input** | Box where each letter turns into a dot |
| **Show password button** | Eye that shows or hides the letters |
| **Strength meter** | Fills up as the password gets harder to guess |
| **Hint** | Says what is missing, such as "Add a number" |

## Common use cases

Use a password field when people **type a secret**:

- **Signing in** — the second box of a login form
- **New accounts** — choose a password, with the strength meter
- **Changing a password** — the old one first, then the new one
- **Locked things** — open a protected file or a Wi-Fi network

Avoid a password field when the text is not secret (use a text field), when people type a code from a message (use an input OTP), or for card numbers (use a text field), which people need to check.

**Let people paste**, as password managers do. **The strength meter** is only for new passwords, never for signing in. **One field is enough** if the letters can be shown, so there is no need to type it twice.

## In a prompt

The eye switches between dots and letters without losing the cursor, pasting works, and the strength meter changes while you type.
