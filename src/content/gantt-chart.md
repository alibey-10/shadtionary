A Gantt chart is a project plan drawn as bars on a calendar, one bar for each task. Each bar starts and ends where the task does, so you see what overlaps.

It is named after Henry Gantt, an engineer who made it popular in the 1910s. Use it when tasks have dates and depend on each other. A [Timeline](/content/timeline) lists single events and does not show how long things take.

## Also known as

- **Gantt diagram**
- **Project timeline**
- **Timeline view** — the name in tools such as Jira and Notion
- **Project schedule**
- **Roadmap** — a simpler version that shows plans by month or quarter

## Component Anatomy

| Part | Role |
|------|------|
| **Chart** (Root) | The whole plan |
| **TaskList** | Names of the tasks, down the left |
| **TimeAxis** | Days, weeks or months along the top |
| **TaskBar** | One task, from its start day to its end day |
| **ProgressFill** | Filled part that shows how much is done |
| **Milestone** | Diamond for a key date, such as a launch |
| **DependencyLink** | Arrow to a task that has to wait for this one |
| **TodayLine** | Line that marks today |

## Common use cases

Use a Gantt chart when people need to see **which tasks run when, and what has to wait**:

- **Building** — walls first, then the roof
- **Product launches** — design, testing and marketing at once
- **Events** — what has to be ready by which week
- **Moves and renovations** — who comes when

Avoid a Gantt chart when tasks have no dates (use a task list or a kanban board), when there are hundreds of small tasks (group them), or when you look back at what happened (use a timeline). Plans change, so it is only useful if someone keeps it up to date.

**Zoom** from days to weeks to months, so both the detail and the whole plan are readable. **The critical path** is the chain of tasks that decides the end date: if one of them is late, everything is late.

## In a prompt

Each bar starts and ends on the dates of its task, and a line marks today.
