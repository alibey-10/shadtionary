A sheet is a panel that slides in from the side of the screen and covers part of the page. Shopping carts, filters and phone menus often open this way.

Use it when a task needs more room than a small popup, but people should still feel they are on the same page. A [Dialog](/content/dialog) sits in the middle of the screen; a sheet stays attached to an edge.

## Also known as

- **Side panel**
- **Side sheet** — the name in Material Design
- **Slide-over**
- **Off-canvas panel** — the name in Foundation and Bootstrap (offcanvas)
- **Side drawer** — the name in many libraries, such as Ant Design and Material UI
- **Bottom sheet** — the version that comes up from the bottom; see [Drawer](/content/drawer)
- **Hamburger menu** — the ☰ button often opens its links in a sheet

## Component Anatomy

| Part | Role |
|------|------|
| **Sheet** | The whole sheet, open or closed |
| **SheetTrigger** | The button that opens the sheet |
| **SheetPortal** | Invisible layer that keeps the sheet above the page |
| **SheetOverlay** | Darkens the page behind the sheet |
| **SheetContent** | The panel that slides in |
| **SheetHeader** | Top part with the title and short text |
| **SheetTitle** | Says what the sheet is for |
| **SheetDescription** | A line of explanation under the title |
| **SheetFooter** | Bottom row with the main buttons |
| **SheetClose** | Small x or button that closes the sheet |

## Common use cases

Use a sheet when a task needs **some room but not a page of its own**:

- **Shopping carts** — check the cart and go on shopping
- **Details** — an order or a customer, opened from a list
- **Filters** — narrow the results and watch them change
- **Settings and short forms** — change something and go back to work
- **Phone menus** — the links behind a hamburger button

Avoid a sheet when the task is long (use a page or a wizard), when you only need a yes or no (use an alert dialog), or for a short notice (use an alert). On a phone, a panel from the bottom is easier to reach: use a drawer.

**From the right** is usual for carts, details and settings. **From the left** is usual for menus. **Closing** should work with the x, the Escape key and a click on the dark page.

## In a prompt

It slides in from the right and darkens the page behind. The x, Escape or a click outside closes it.
