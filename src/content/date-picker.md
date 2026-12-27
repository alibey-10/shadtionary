A date picker is a field that opens a small calendar when you click it, so you can choose a day instead of typing it. The field then shows the day you picked.

Use it when seeing the month helps, such as for a trip or a deadline, and when you want to gray out days that cannot be picked. For a date people know by heart, such as a birthday, typing is quicker.

## Also known as

- **Datepicker**
- **Calendar picker**
- **Date selector**
- **Calendar popup**
- **Date range picker** — the version with a start and an end day
- **Datetime picker** — the version that also asks for a time
- **Date input** — the browser's own field; see [Date Input](/content/date-input)

## Component Anatomy

| Part | Role |
|------|------|
| **Popover** | The field and the calendar it opens, together |
| **PopoverTrigger** | The field you click to open the calendar |
| **Trigger icon** | Small calendar picture in the field |
| **Trigger label** | The day you picked, or a hint such as "Pick a date" |
| **PopoverContent** | The panel that opens under the field |
| **Calendar** | The month grid where you click a day |

The parts of the month itself are named under [Calendar](/content/calendar).

## Common use cases

Use a date picker when **seeing the month helps people choose**:

- **Trips** — arrival and departure in one calendar
- **Deadlines** — where the day of the week matters
- **Appointments** — with full days grayed out
- **Reports** — a period, with shortcuts such as "Last 7 days"

Avoid a date picker when people know the date by heart (use a date input), when the month should always be in view (use a calendar), or when the time matters as much as the day (add a time input). Let people type the date as well, because clicking back many years is slow.

**One day**: the calendar closes as soon as you pick it. **A range**: it stays open until you have picked both ends, and often shows two months. **Write the month as a word**, such as Jan 4, because 1/4 means a different day in many countries.

## In a prompt

Picking a day fills in the field and closes the calendar. Write the month as a word, such as Jan 4.
