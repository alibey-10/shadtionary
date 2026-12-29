An error state is a message in place of one part of a page that did not load, with a button to try again. The rest of the page still works.

Use it inside a card, a list or a chart. If everything loaded but there is nothing in it, that is an [Empty State](/content/empty-state).

## Also known as

- **Failed to load message**
- **Error placeholder**
- **Retry state**
- **Error card**
- **Load error**
- **Inline error state**

## Component Anatomy

| Part | Role |
|------|------|
| **Icon** | Shows that something is missing here |
| **Title** | What did not load |
| **Text** | What still works, or what to do |
| **Retry button** | Loads only this part again |

## Common use cases

Use an error state when **one part of a page fails**:

- **Dashboards** — one chart is missing, the others are fine
- **Feeds** — the next ten posts did not arrive
- **Pictures** — a photo that cannot be shown
- **Maps and videos** — things that come from another company

Avoid an error state when a field was filled in wrong (use a field error), when the whole app stopped (use a crash screen), or when an action failed but the page is fine (use a toast).

**Keep the size** of what is missing, so that nothing jumps. **Name the thing**: "The wind did not load" beats "Error". **Show old numbers** with their time, if you have them.

## In a prompt

It takes the place and size of what is missing, says what did not load, and tries again on its own a few times before it asks people to.
