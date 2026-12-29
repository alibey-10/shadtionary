A network graph is a drawing of dots joined by lines that shows who or what is connected. Dots with many connections end up in the middle.

Where a dot lands has no meaning of its own: a layout pulls connected dots together and pushes the others apart. That makes groups visible, but with hundreds of lines it turns into a hairball.

## Also known as

- **Network diagram**
- **Node-link diagram**
- **Force-directed graph**
- **Node graph**
- **Network chart**
- **Knowledge graph** — one that joins facts and topics, such as notes in Obsidian

## Component Anatomy

| Part | Role |
|------|------|
| **Chart** (Root) | The whole drawing |
| **Node** | Dot for one person or thing |
| **Link** (Edge) | Line between two dots that are connected |
| **Hub** | Dot with the most connections |
| **Label** | Name of a dot |

## Common use cases

Use a network graph when **the connections are the story**:

- **People** — who works or talks with whom
- **Notes** — pages that link to each other
- **Computers** — which server depends on which
- **Fraud** — accounts that share a phone number

Avoid a network graph when there is one clear top (use an org chart), when amounts flow from one place to the next (use a Sankey diagram), or when there are too many lines to follow (use a heatmap of who is linked to whom).

**Point at a dot** to light up its neighbors and fade the rest. **Size** usually shows how many connections a dot has.

## In a prompt

Pull connected dots together, make dots with more connections bigger, and fade all others when people point at one.
