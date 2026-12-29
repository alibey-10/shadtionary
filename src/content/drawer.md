A drawer is a panel that slides in from the edge of the screen, on phones usually up from the bottom. The page behind goes dark, and you swipe or tap to close it.

Use it on phones for a short task, a set of filters or a list of choices that should stay close to the thumb. A panel that slides in from the side is usually called a [Sheet](/content/sheet).

## Also known as

- **Bottom sheet** — the name in Material Design
- **Slide-up panel**
- **Tray** — the name in Adobe Spectrum
- **Sheet** — on iPhone, and in many design systems
- **Navigation drawer** — in Material Design, the menu that slides in from the side
- **Side drawer** — many libraries use drawer for a side panel, which shadcn/ui calls a [Sheet](/content/sheet)

## Component Anatomy

| Part | Role |
|------|------|
| **Drawer** | The whole drawer, open or closed |
| **DrawerTrigger** | The button that opens the drawer |
| **DrawerPortal** | Invisible layer that keeps the drawer above the page |
| **DrawerOverlay** | Darkens the page behind the drawer |
| **DrawerContent** | The panel that slides in, often with a small grab bar |
| **DrawerHeader** | Top part with the title and short text |
| **DrawerTitle** | Says what the drawer is for |
| **DrawerDescription** | A line of explanation under the title |
| **DrawerFooter** | Bottom row with the main buttons |
| **DrawerClose** | Button that closes the drawer |

## Common use cases

Use a drawer when people need a **short task or a list of choices** without leaving the page:

- **Lists of choices** — share with, sort by, pick a size
- **Short forms on a phone** — edit a profile, add a note
- **Filters** — narrow a list without leaving it
- **Details** — tap a pin on a map and pull up the address

Avoid a drawer when the task is long (use a page or a wizard), when you only need a yes or no (use an alert dialog), or on a large screen (use a sheet or a dialog). Do not rely on swiping alone: add a button to close it.

**The grab bar** at the top tells people they can swipe it. **Stops along the way** let a drawer open halfway first and fill the screen when you pull it up. **A common pair** is a drawer on phones and a dialog on computers for the same task.

## In a prompt

It slides up from the bottom on phones and darkens the page behind. A swipe down, a tap outside or a button closes it.
