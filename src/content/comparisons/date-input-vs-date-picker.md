A **date input** uses the calendar built into your browser or phone, while a **date picker** opens a calendar the site has designed itself. That is why a date input looks different on every device and a date picker looks the same everywhere. In daily talk, people call both a date picker.

## Key differences

| | **Date Input** | **Date Picker** |
|---|-----------|----------|
| **Who draws the calendar** | The browser or phone | The site |
| **How you fill it in** | Type into the slots, or open the calendar | Click a day in the calendar |
| **Start and end date** | Needs two fields | One calendar can pick both |
| **Gray out single days** | No, only an earliest and a latest date | Yes, any day |
| **Look** | Cannot be styled much | Matches the rest of the site |
| **Work to build** | Very little: `<input type="date">` | More: a field, a panel and a calendar |
| **Also called** | Date field, native date picker | Datepicker, calendar picker, date selector |

## Common use cases for Date Input

**One plain date**, with as little work as possible:

- **Birthdays** — people know the date and can type it
- **Forms used on phones** — the phone shows its own familiar picker
- **Internal tools** — where looks matter less
- **Expiry and due dates** — a single day in a longer form

## Common use cases for Date Picker

**Choosing a day** when the month around it matters:

- **Trips and hotels** — arrival and departure in one calendar
- **Appointments** — with full days grayed out
- **Reports** — a period, with shortcuts such as "Last 7 days"
- **Deadlines** — where the day of the week matters
