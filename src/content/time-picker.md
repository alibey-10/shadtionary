A time picker is a panel for choosing a time from lists or a clock, designed by the site itself. You scroll or tap instead of typing.

Use it when only some times are possible or when the look has to match. Typing is faster for an exact time, and a [Time Input](/content/time-input) does that with what the browser has.

## Also known as

- **Time selector**
- **Time dropdown**
- **Clock picker** — the version with a round clock
- **Hour and minute picker**

## Component Anatomy

| Part | Role |
|------|------|
| **Field** | Shows the time that is chosen |
| **Hours** | Column with the hours |
| **Minutes** | Column with the minutes, in steps |
| **Day half** | Switch between AM and PM |
| **Selected time** | The rows that are chosen now |
| **Done button** | Takes the time and closes the panel |

## Common use cases

Use a time picker when people **choose a time and typing is a bother**:

- **Alarms and reminders** — on a phone, with the thumb
- **Bookings** — only the times that are free
- **Opening hours** — the same few steps every day
- **Calendars** — start and end of an event

Avoid a time picker when people know the exact minute (use a time input), when there are only a few free times (use a radio group), or when the day matters too (use a date picker).

**Steps of 5 or 15 minutes** keep the list short. **Start near a likely time**, not at midnight. **Follow the region**: many countries use 24 hours and no AM or PM.

## In a prompt

Clicking the field opens the columns at the current choice, the arrow keys move inside a column, and Escape closes it without a change.
