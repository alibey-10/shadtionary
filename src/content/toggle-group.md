A toggle group is a set of buttons joined together where the picked one stays pressed. You use it to switch the view or format text, as with bold and italic.

Some groups allow one pick, others several. It changes how something looks or works. To swap one area of content for another, use [Tabs](/content/tabs). For a question in a form, use a [Radio Group](/content/radio-group).

## Also known as

- **Segmented control** — the name in Apple's guidelines
- **Segmented button** — the name in Material Design 3, now replaced by the connected button group
- **Button group** — different: in shadcn/ui, joined buttons that each run an action and do not stay pressed
- **Toggle button group**
- **Filter chips** — similar, but each choice is a separate pill

## Component Anatomy

| Part | Role |
|------|------|
| **ToggleGroup** | The whole set of joined buttons |
| **ToggleGroupItem** | One button; it stays pressed when picked |
| **Icon** | Small symbol on a button, such as a bold B |
| **Label** | The word on a button |

## Common use cases

Use a toggle group when people **switch between a few views or settings** and should see them all:

- **Views** — list, grid or map
- **Periods** — day, week or month on a chart
- **Text formatting** — bold, italic, underline
- **Alignment** — left, center, right

Avoid a toggle group when there are more than about five options (use a select), when it is a plain on or off (use a switch), or when each option opens other content (use tabs). Buttons with only an icon need a name for screen readers, and a tooltip.

**Pick one** works like radio buttons: pressing one releases the other. **Pick several** suits formatting, where text can be bold and italic together.

## In a prompt

Pressing one button releases the other, and the picked one stays pressed.
