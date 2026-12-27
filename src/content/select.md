A select is a form field that shows one choice and opens a list of the others when you click it. It has a small down arrow, and most people call it a dropdown.

Use it when there are more than about five fixed options and only one can be right. If people would rather type than scroll, use a [Combobox](/content/combobox). If picking an option should do something, use a [Dropdown Menu](/content/dropdown-menu).

## Also known as

- **Dropdown**
- **Dropdown list**
- **Select menu**
- **Select box**
- **Pop-up button** — the name in Apple's guidelines
- **Picker** — the name on iPhone and in React Native; also used for dates and colors
- **Listbox** — the open list on its own, in accessibility terms

## Component Anatomy

| Part | Role |
|------|------|
| **Root** | The field and its list, together |
| **Trigger** | The field you click to open the list |
| **Value** | The choice you made, or a hint when there is none |
| **Content** | The list that opens |
| **Group** | Options that belong together |
| **Label** | Small heading above a group of options |
| **Item** | One option you can pick |
| **Separator** | Thin line between two groups |

## Common use cases

Use a select when people **pick one option from a fixed list**:

- **Forms** — status, role, size
- **Filters** — sort order, category
- **Settings** — language, theme, page size
- **Groups** — cities by region

Avoid a select when there are only two to four options (use a radio group or a toggle group), when the list is long enough to search (use a combobox), when several answers are fine (use a checkbox group), or when picking runs an action (use a dropdown menu). An option called "Select..." is a hint, not an answer.

**The browser's own version** (`<select>`) is the safest choice on phones, where it opens the picker people know. **The styled version** lets you add icons and groups, but has to be built to work with the keyboard.

## In a prompt

Only one option can be picked. The list must also work with the keyboard.
