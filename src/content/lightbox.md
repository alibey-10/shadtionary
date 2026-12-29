A lightbox shows a photo or video large on top of the darkened page after you click its small version. Arrows take you to the next one, and an x takes you back.

Use it in galleries and shops, where people want a closer look without losing their place. It is a [Dialog](/content/dialog) made for pictures: the photo is the content, and there is little else on screen.

## Also known as

- **Image viewer**
- **Photo viewer**
- **Image popup**
- **Image modal**
- **Media viewer** — when it also plays video

## Component Anatomy

| Part | Role |
|------|------|
| **Root** | The whole viewer, open or closed |
| **Trigger** | The small picture you click to open it |
| **Portal** | Invisible layer that keeps the viewer above the page |
| **Overlay** | Darkens the page so the photo stands out |
| **Content** | The area that holds the photo and its text |
| **Media** | The photo or video, shown large |
| **Close** | Small x that takes you back to the page |
| **Previous** | Arrow to the photo before |
| **Next** | Arrow to the photo after |
| **Caption** | A line of text about the photo |
| **Counter** | Which photo you are on, such as 3 of 12 |

## Common use cases

Use a lightbox when people want a **closer look at a picture** without leaving the page:

- **Product photos** — see the details before you buy
- **Galleries** — move through an album at full size
- **News and blogs** — enlarge a map or a chart
- **Documents** — look at a page without downloading it

Avoid a lightbox when the content is mostly text or a form (use a dialog), when people compare pictures (use an image gallery), or when the picture is already large enough (leave it on the page). Do not change the picture by itself while someone is looking.

**Closing** should work with the x, the Escape key and a click on the dark area. **Arrow keys** should move to the photo before and after. **Loading** the photos next in line early makes it feel fast.

## In a prompt

The page behind goes dark. The arrow keys move between photos, and Escape, the x or a click on the dark area closes it.
