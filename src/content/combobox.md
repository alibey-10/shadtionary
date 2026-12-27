A combobox is a text box with a list under it that gets shorter as you type. It suits lists too long to scroll, such as countries or airports.

You type a few letters, then pick a match. Unlike a [Select](/content/select), you can search the list. Unlike a [Text Field](/content/text-field), the answer normally has to be one of the options.

## Also known as

- **Autocomplete** — the name in Material UI; in Ant Design, AutoComplete lets you type anything
- **Typeahead**
- **Searchable select**
- **Searchable dropdown**
- **Autosuggest** — when the list only suggests and you may type anything

## Component Anatomy

| Part | Role |
|------|------|
| **Combobox** (Root) | The whole control: box and list |
| **ComboboxInput** | The box you type in to narrow the list |
| **ComboboxTrigger** | Small arrow that opens the full list |
| **ComboboxClear** | Small x that empties the box |
| **ComboboxContent** | The panel that opens under the box |
| **ComboboxList** | The options that match what you typed |
| **ComboboxItem** | One option you can pick |
| **ComboboxEmpty** | Message shown when nothing matches |
| **ComboboxGroup** | Options that belong together |
| **ComboboxLabel** | Small heading above a group of options |
| **ComboboxSeparator** | Thin line between two groups |

## Common use cases

Use a combobox when the list is long and **typing is faster than scrolling**:

- **Places** — country, city or airport
- **People** — who to assign a task to or share a file with
- **Products** — one item in a large catalog
- **Tags and categories** — find an existing one by name

Avoid a combobox when there are only a few options (use a select or a radio group), when any answer is fine (use a text field), or when people pick several from a short list (use a checkbox group). Always say so when nothing matches.

**Several choices** can show as small removable tags inside the box. **Lists from a server** should show that they are loading, so people do not think there is no match.

## In a prompt

Typing makes the list shorter, and the answer has to be one of the options.
