An input OTP is a row of small boxes, one for each digit, where you type a code sent to you by text or email. The cursor moves to the next box by itself.

OTP is short for one-time password. The boxes show how long the code is before you start, and you can paste the whole code at once. For passwords or long keys, a normal [Text Field](/content/text-field) works better.

## Also known as

- **OTP input**
- **Verification code input**
- **PIN input** — the name in Chakra UI and Mantine
- **One-time code field**
- **One-time password input** — OTP is short for one-time password

## Component Anatomy

| Part | Role |
|------|------|
| **InputOTP** | The whole row of boxes |
| **InputOTPGroup** | Boxes that sit together, such as the first three |
| **InputOTPSlot** | One box for one digit |
| **InputOTPSeparator** | Dash or gap between two groups of boxes |

## Common use cases

Use an input OTP when people have to **copy a short code from a message or an app**:

- **Signing in** — the code from a text message or an app
- **New accounts** — confirm an email address or phone number
- **Payments** — the code your bank sends
- **Pairing** — type the code shown on your TV

Avoid an input OTP when the length can vary (use a text field), for passwords (use a password field), or for long keys (use a text field that people can paste into). Always offer a way to send the code again.

**Six digits** is the most common length, often split into two groups of three. **Autofill**: with `autocomplete="one-time-code"`, a phone can offer the code from the message. **Pasting** the whole code should fill every box.

## In a prompt

The cursor moves to the next box by itself, and pasting the whole code fills every box.
