A bulk action bar is a bar that appears when you select rows in a list, with what you can do to all of them at once.

Use it with a [Data Table](/content/data-table) or list that has checkboxes. It is only there while something is selected.

## Also known as

- **Selection bar**
- **Batch actions**
- **Multi-select toolbar**
- **Contextual action bar** — its name on Android
- **Floating action bar**

## Component Anatomy

| Part | Role |
|------|------|
| **Count** | Says how many are selected |
| **Clear button** | Small x that selects nothing again |
| **Action button** | Something to do to all of them, such as Move |
| **Delete action** | The dangerous one, set apart from the others |
| **Selected row** | Row that will be changed, tinted |

## Common use cases

Use a bulk action bar when people **do the same thing to many items**:

- **Email** — archive or mark ten messages
- **Files and photos** — move, share or delete
- **Orders** — print the labels of all new ones
- **People** — invite or remove several members

Avoid a bulk action bar when people work on one row at a time (use a dropdown menu), when the actions are always there (use a toolbar), or when nothing can be selected (use a button).

**Do not cover the last row**: leave room below the list. **"Select all"** must say if it means this page or everything. **Offer Undo** after deleting, since the mistake is ten times as big.

## In a prompt

It slides in with the first selected row and leaves with the last one, counts along, and offers Undo after deleting.
