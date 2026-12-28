An empty state is the message a page shows when there is nothing in it yet, with a hint on how to start. It says what will be here and gives you a button for the first step.

Use it instead of a blank page, which looks broken. An empty state is not an error: nothing went wrong. When something did, use an [Alert](/content/alert). While content is still on its way, use a [Skeleton](/content/skeleton).

## Also known as

- **Blank state**
- **Empty screen**
- **Zero state**
- **No results screen** — the version after a search that found nothing
- **Blank slate** — the name in GitHub's Primer
- **Empty** — the name in shadcn/ui

## Component Anatomy

| Part | Role |
|------|------|
| **Empty** (Root) | The whole empty state |
| **EmptyHeader** | Holds the picture, title and text together |
| **EmptyMedia** | Icon or small drawing of what is missing |
| **EmptyTitle** | Says that there is nothing here yet |
| **EmptyDescription** | What will show up here, or how to start |
| **EmptyContent** | The button for the first step |

## Common use cases

Use an empty state when a place **has nothing to show**:

- **New accounts** — no projects, photos or friends so far
- **Search and filters** — nothing matches, with a button to clear the filters
- **Finished lists** — all tasks done, no new messages
- **Things you deleted** — an empty cart or an empty folder

Avoid an empty state while content is still loading (use a skeleton), or when it could not be loaded (use an alert that says what went wrong). Do not say "No photos yet" before you know that there are none.

**One button** for the most useful next step is enough. **After a search**, repeat what was searched for and suggest another try. **A joke or a drawing** is fine, as long as people still see what to do.

## In a prompt

It shows only when there is really nothing there, not while loading, and goes away with the first item.
