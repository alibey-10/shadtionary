An app shell is the frame around every screen of an app: the bar on top, the menu at the side and the empty place where the content goes.

Use it once for the whole app. Only the middle changes when you go somewhere, so the app never seems to load from the start.

## Also known as

- **Application shell**
- **App layout**
- **Page layout**
- **App frame**
- **Scaffold** — its name on Android

## Component Anatomy

| Part | Role |
|------|------|
| **Header** | Bar along the top, with search and account |
| **Sidebar** | Menu at the side, the same on every screen |
| **Content area** | The part that changes |
| **Collapse button** | Makes the sidebar narrow |
| **Workspace switcher** | Changes between teams or projects |

## Common use cases

Use an app shell when people **stay for a while and move between many screens**:

- **Work tools** — projects, people, reports
- **Email and chat** — folders on the left, messages in the middle
- **Admin pages** — tables and forms of a shop
- **Music and video** — the player stays while you look around

Avoid an app shell when people read one page and leave (use a site header), when there are only a few screens on a phone (use a bottom navigation), or for one long form (use a wizard).

**Only the middle scrolls**, and the frame stays where it is. **On a phone**, the sidebar hides behind a button. **Show it at once**, with a skeleton in the middle, while the content loads.

## In a prompt

Header and sidebar stay in place while only the content scrolls; the sidebar can be made narrow and becomes a menu on phones.
