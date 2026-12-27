A textarea is a large box for typing more than one line, such as a message or a review. You can often drag its bottom corner to make it bigger.

Use it when the answer may run to a few sentences. It holds plain text only: no bold, links or lists. For one short line, use a [Text Field](/content/text-field).

## Also known as

- **Text area**
- **Multi-line text field** — the name in Material UI
- **Comment box**
- **Rich text editor** — different: it also does bold, links and lists

## Component Anatomy

| Part | Role |
|------|------|
| **Field** | Keeps the label, the box and the messages together |
| **FieldLabel** | Says what to write; click it to jump into the box |
| **Textarea** | The large box you type in |
| **FieldDescription** | A hint below the box, such as the longest length |
| **FieldError** | Says what is wrong and how to fix it |

## Common use cases

Use a textarea when the answer may take **more than one line**:

- **Comments and reviews** — a few sentences in people's own words
- **Support** — describe what went wrong
- **Descriptions** — a profile, a product or an event
- **Notes** — for the driver, the kitchen or the team

Avoid a textarea when one short line is enough (use a text field), when people need bold text or links (use a rich text editor), or when there is a list of answers (use a select). A very small box suggests that you want a very short answer.

**Growing with the text** saves people from scrolling inside a tiny box. **A limit** needs a count of the characters that are left. **Pasted text** should not be cut off without a warning.

## In a prompt

It grows with the text, and shows how many characters are left if there is a limit.
