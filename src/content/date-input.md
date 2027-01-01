A date input is a form field for one date that uses the browser’s own date picker. It shows slots such as mm/dd/yyyy and a small calendar button.

The browser or phone supplies the calendar, so it costs little work and feels familiar on a phone, but you cannot style that calendar. If you need date ranges or your own look, use a [Date Picker](/content/date-picker).

## Also known as

- **Date field**
- **Native date picker**
- **Date picker** — different: a [Date Picker](/content/date-picker) opens a calendar the site has designed
- **Datetime-local input** — the same kind of field for a date and a time together

## Component Anatomy

| Part | Role |
|------|------|
| **Input** | The whole field, which only accepts real dates |
| **Icon** | Small calendar picture that hints at a date |
| **Value** | The date itself: month, day and year |
| **Picker button** | Opens the calendar of your browser or phone |

## Common use cases

Use a date input when a form needs **one date and nothing special**:

- **Birthdays** — people know the date and type it
- **Due and expiry dates** — one day in a longer form
- **Forms used on phones** — the phone shows the picker people already know
- **Internal tools** — it works without extra code

Avoid a date input when you need a start and an end date in one go (use a date picker), when some days must be grayed out (use a calendar or a date picker), or when it has to look the same everywhere (use a date picker). The browser decides whether the day or the month comes first, based on the person's settings.

**The stored value** is always written as year, month, day, such as 2026-05-31, whatever the field shows. **Earliest and latest dates** can be set with `min` and `max`. **In code**, build the value from the local date: `toISOString()` uses UTC and can shift it by a day.

## In a prompt

Use the browser's own date picker instead of building a calendar.
