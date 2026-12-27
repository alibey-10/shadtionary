A cohort grid is a table that shows how many people from each starting group are still around after one week, two weeks and so on. A stronger color means more stayed.

A cohort is a group that started at the same time, such as everyone who signed up in May. Read across to follow one group, and down to see whether newer groups stay longer than older ones. The grid forms a triangle because new groups have less history.

## Also known as

- **Cohort table**
- **Cohort chart**
- **Retention table**
- **Retention heatmap**
- **Triangle chart** — for its stepped edge: newer groups have fewer weeks to show

## Component Anatomy

| Part | Role |
|------|------|
| **CohortGrid** (Root) | The whole table |
| **PeriodHeader** | Time since the start, such as week 1 and week 2 |
| **CohortRow** | One group that started at the same time |
| **RetentionCell** | Share of the group still there; stronger color means more |
| **SummaryRow** | The average of all groups |
| **Tooltip** | The exact numbers when you point at a cell |

## Common use cases

Use a cohort grid when you want to know whether **newer groups stay longer than older ones**:

- **Apps** — who still opens it after a week
- **Subscriptions** — who still pays after three months
- **Shops** — who buys again
- **Courses** — who is still learning in week five

Avoid a cohort grid when one overall number is enough (use a line chart), when the groups are very small (wait for more people, because one person changes the result a lot), or when the rows are not groups with a start date (use a heatmap). Show the size of each group beside its row.

**The first column** is always 100%, because everyone is there at the start. **The current week** is not over yet, so mark it or leave it out.

## In a prompt

Give each starting group a row and each week a column, and use a stronger color where more people stayed.
