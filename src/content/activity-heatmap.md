An activity heatmap is a year of small squares, one for each day, with a stronger color on busier days. GitHub shows one on every profile.

Use it to spot streaks, quiet weeks and weekday habits over many months. Each column is a week and each row is a weekday. When the two sides are not dates, use a plain [Heatmap](/content/heatmap).

## Also known as

- **Contribution graph** — the name on GitHub
- **Contribution calendar**
- **Calendar heatmap**
- **Activity calendar**

## Component Anatomy

| Part | Role |
|------|------|
| **Chart** (Root) | The whole grid of days |
| **Cell** | One day; the stronger the color, the more happened |
| **WeekdayAxis** | Day names down the side, such as Mon and Wed |
| **MonthAxis** | Month names along the top |
| **ScaleLegend** | Row of shades from less to more |
| **Tooltip** | The date and count when you point at a day |

## Common use cases

Use an activity heatmap when you want to show **what happened on every day of a long period**:

- **Code** — changes per day on GitHub
- **Habits** — sports, reading or learning a language
- **Writing** — words or posts per day
- **Support** — which days bring the most requests

Avoid an activity heatmap when exact numbers matter (use a bar chart), when it covers only a few days (use a bar chart), or when the two sides are not dates (use a heatmap). Colors only give a rough idea.

**Four or five shades** of one color are enough. **Days with nothing** need their own light shade, so they do not look like missing data. **A total**, such as "812 this year", helps people read the grid.

## In a prompt

Use four or five shades of one color, and give days with nothing a light shade of their own.
