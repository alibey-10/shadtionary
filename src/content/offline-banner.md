An offline banner is a thin bar that says the internet connection is gone. It stays until the connection is back.

Use it in apps that go on working without a connection. For news from you to everybody, use an [Announcement Bar](/content/announcement-bar).

## Also known as

- **No internet banner**
- **Connection lost bar**
- **Offline indicator**
- **Network status bar**
- **Reconnecting bar**

## Component Anatomy

| Part | Role |
|------|------|
| **Icon** | A crossed out signal |
| **Message** | Says that you are offline |
| **Saved note** | What happens to your work until then |
| **Retry button** | Tries to connect again right now |

## Common use cases

Use an offline banner when **the connection comes and goes**:

- **Apps for the road** — trains, tunnels and basements
- **Editors** — keep writing, it is sent later
- **Chats** — messages wait until you are back
- **Live numbers** — say that they are old by now

Avoid an offline banner when the internet is fine but your server is not (use an error state), when nothing works without a connection (use the whole screen), or for a gap of a few seconds (wait before you show it).

**Say what still works** and that nothing is lost. **Take it away by itself**, with a short "You are back". **Do not cover** the buttons people need.

## In a prompt

It appears a few seconds after the connection is lost, is read out once, does not push the page around, and leaves by itself when the connection is back.
