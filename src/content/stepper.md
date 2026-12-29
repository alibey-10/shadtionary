A stepper is a row of numbered steps that shows how far you are in a task, such as a checkout. Finished steps get a check mark, and the current one stands out.

Use it when a task has about three to seven steps in a fixed order. The stepper only shows progress; the full flow, with its forms and buttons, is a [Wizard](/content/wizard). For things that already happened, use a [Timeline](/content/timeline).

## Also known as

- **Steps** — the name in Ant Design
- **Step indicator**
- **Progress steps**
- **Progress tracker**
- **Number stepper** — different: in Apple's guidelines, a stepper is the pair of plus and minus buttons that changes a number, see [Number Field](/content/number-field)

## Component Anatomy

| Part | Role |
|------|------|
| **Root** | The whole stepper |
| **Nav / List** | All the steps, in order |
| **Item** | One step |
| **Trigger** | Click a step to go back to it, if the site allows it |
| **Indicator** | The number, or a check mark when the step is done |
| **Title** | Name of the step, such as Payment |
| **Description** | A few extra words under the name |
| **Separator** | The line from one step to the next |
| **Content / Panel** | What you fill in or read during this step |
| **Prev / Next** | Buttons to go back or continue |

## Common use cases

Use a stepper when people go through **a task in several steps** and want to know how far they are:

- **Checkout** — Cart, Address, Payment, Done
- **New accounts** — Profile, Preferences, First project
- **Orders** — Paid, Packed, Shipped, Delivered
- **Long forms** — so people know how much is left

Avoid a stepper when the task fits on one screen (use a plain form), when people can open the parts in any order (use tabs), or for things that have already happened (use a timeline). With more than about seven steps, show a progress bar instead.

**Side by side** works for a few short names. **One below the other** has room for longer names and small texts. **On phones**, "Step 2 of 4" often says enough.

## In a prompt

Finished steps get a check mark, and the current step stands out.
