A data table is a list of records in rows and columns that you can sort, filter and page through. Click a column heading to sort by it.

Use it for many items of the same kind, such as orders, users or invoices, when people need to find, compare or act on them. A plain table only shows its rows. In shadcn/ui, a data table is not a single component: you build it from `<Table />` and TanStack Table.

## Also known as

- **Data grid** — often means a version you can edit like a spreadsheet
- **Table**
- **Sortable table**
- **Grid view**

## Component Anatomy

| Part | Role |
|------|------|
| **Table** | The whole grid of rows and columns |
| **TableCaption** | A line that says what the table shows |
| **TableHeader** | The top row with the column names |
| **TableHead** | One column name; click it to sort |
| **TableBody** | All the rows of data |
| **TableRow** | One record, such as one order or one person |
| **TableCell** | One value, where a row and a column meet |
| **TableFooter** | Last row, for totals |
| **ColumnDef** | Setup in code for each column; you do not see it |
| **Toolbar** | Search, filters and column choices above the table |
| **Pagination** | Page buttons and row count below the table |

## Common use cases

Use a data table when people need to **find, compare and act on many records**:

- **Orders and invoices** — find one, check it, pay it
- **Users and roles** — who has access to what
- **Stock** — what is running low
- **Tasks** — owner, status and due date
- **Reports** — campaigns or events compared by their numbers

Avoid a data table when there are only a few rows that never change (use a plain table), when pictures matter more than numbers (use cards), or when the order of events is the point (use a timeline). On a phone, wide tables are hard to read: show fewer columns or a list.

**Numbers** are easier to compare when they line up on the right. **The heading row** should stay in view while people scroll. **Actions for one row** often sit behind three dots at the end of it.

## In a prompt

Clicking a column name sorts by it. Line numbers up on the right and keep the heading row in view.
