A field error is a short message right under a field that says what is wrong and how to fix it. The field gets a colored edge.

Use it for one [Text Field](/content/text-field), select or checkbox. In a long form, add an [Error Summary](/content/error-summary) at the top.

## Also known as

- **Validation message**
- **Inline error**
- **Form error**
- **Input error**
- **Error text**
- **Helper text** — different: the hint that stands there before anything is wrong

## Component Anatomy

| Part | Role |
|------|------|
| **Label** | Name of the field, still there |
| **Invalid field** | The field, with a colored edge |
| **Icon** | Says the same as the color, for people who cannot see it |
| **Error message** | What is wrong and how to fix it |

## Common use cases

Use a field error when **one answer cannot be used**:

- **Typing mistakes** — an email without its end
- **Empty fields** — something that has to be filled in
- **Wrong length** — a password that is too short
- **Taken names** — somebody else has this one already

Avoid a field error when the whole form failed to send (use an alert), while people are still typing their first letters, or for advice they may ignore (use a hint).

**Say how to fix it**: "Add the end, such as .com" beats "Not valid". **Wait until people leave the field**, then clear it as soon as it is right. **Do not rely on color** alone.

## In a prompt

It appears when people leave the field, is connected to it so that a screen reader reads both, and goes away as soon as the answer is right.
