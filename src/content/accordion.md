An accordion is a stack of headings that open and close to show or hide the text under each one. You often see it in an FAQ, with a small arrow or plus sign beside each question.

It keeps a long page short: people read the headings first and open only what they need. Whether one section or several can be open at once is a setting, not a different component.

## Also known as

- **Expandable sections**
- **Collapsible sections**
- **Expansion panels** — the name in Angular Material; Material UI used it until it switched to Accordion
- **Collapse** — the name in Ant Design; in Bootstrap, collapse is one open/close area
- **Collapsible list**
- **Disclosure** — one open/close section on its own; an accordion is a stack of them

## Component Anatomy

| Part | Role |
|------|------|
| **Root** | The whole stack of sections |
| **Item** | One whole section: a heading and the text it hides |
| **Trigger** | The heading you click to open or close a section |
| **Content / Panel** | The hidden text that appears when a section is open |
| **Trigger icon** | Small arrow or plus sign that shows open or closed |
| **Divider** | Thin line between two sections |

## Common use cases

Use an accordion when people **do not need to see everything at once**:

- **FAQs** — people scan the questions and open the one they have
- **Settings** — many options in a few named groups
- **Help and product details** — size guide, shipping and returns under one another
- **Long forms** — optional fields stay closed until someone needs them
- **Menus on phones** — each main link opens its own list of pages

Avoid an accordion when people need to compare the hidden texts (show them side by side), when everybody needs to read all of it (use plain headings), or when there are only two or three short sections (leave them open). Never hide an error message inside a closed section.

**One at a time** closes the open section when you open another, which is common in FAQs. **Several at once** lets people compare and is kinder in settings and help pages.

## In a prompt

Clicking a heading opens or closes its text, and only one section is open at a time.
