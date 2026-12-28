A skeleton is a set of gray shapes that stand where the content will be while it loads. You see the shape of the page before the words and pictures arrive.

Use it when you know what the content will look like, such as a list of posts. If you do not, or the wait is about one small thing, use a [Spinner](/content/spinner). To show how much is done, use a [Progress Bar](/content/progress-bar).

## Also known as

- **Skeleton screen** — when it stands in for the whole page
- **Skeleton loader**
- **Loading placeholder**
- **Shimmer** — strictly the pale light that moves across the shapes
- **Ghost elements**

## Component Anatomy

| Part | Role |
|------|------|
| **Skeleton** | One gray shape, or all of them together |
| **Block** | Stands where a picture or a card will be |
| **Circle** | Stands where a round profile picture will be |
| **Line** | Stands where a line of text will be |

## Common use cases

Use a skeleton when **content with a known shape** takes a moment to load:

- **Lists and feeds** — posts, messages or search results
- **Cards** — a block for the picture and two lines for the text
- **Profiles** — a circle and a name
- **Dashboards** — boxes where the charts will be

Avoid a skeleton for something people started themselves, such as saving or paying (use a spinner), for an upload (use a progress bar), or when the content is there almost at once. It is also wrong for a list with nothing in it: that needs an [Empty State](/content/empty-state).

**The same size as the content**: if the shapes are smaller or larger, the page jumps when it arrives. **A slow, soft movement** shows that the page is not stuck. **Not every detail** needs a shape, only the big ones.

## In a prompt

The shapes are as large as the real content and fade softly until it takes their place. Nothing on the page jumps.
