A time input is a form field for a time of day that uses the browser's own time picker. It shows slots such as --:-- and a small clock button.

The browser or phone supplies the picker, and shows a 12-hour or 24-hour clock to match the person's settings. If only some times are free, such as appointments, use a [Time Slot Picker](/content/time-slot-picker) instead.

## Also known as

- **Time field**
- **Native time picker**
- **Time picker** — different: a [Time Picker](/content/time-picker) opens a list of times that the site has designed
- **Duration field** — different: it asks how long, not when

## Component Anatomy

| Part | Role |
|------|------|
| **Input** | The whole field, which only accepts real times |
| **Icon** | Small clock picture that hints at a time |
| **Value** | The time itself: hours and minutes |
| **Picker button** | Opens the time picker of your browser or phone |

## Common use cases

Use a time input when a form needs **one time of day and nothing special**:

- **Meetings** — when it starts
- **Opening hours** — from and until
- **Reminders** — when to send it
- **Alarms and schedules** — when something should run

Avoid a time input when only some times are free (use a time slot picker), when you ask how long something takes (use a number field), or when people are in different time zones (add a field for the zone). It looks a little different on every device, because the browser draws it.

**The stored value** always uses 24 hours, such as 17:30, even if the field shows 5:30 PM. **Steps**, such as every 15 minutes, can be set with `step`, but not every picker shows them.

## In a prompt

Use the browser's own time picker instead of building one.
