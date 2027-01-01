A node editor is a canvas with boxes that you join with lines to build a process, without writing code. Each box does one thing and hands its result on.

It suits things that split and join again, which a plain list of steps cannot show. Big ones get hard to follow, so let people zoom, fold parts in and undo.

## Also known as

- **Workflow builder**
- **Flow editor**
- **Node canvas**
- **Automation builder**
- **Flow builder**
- **Node-based editor**
- **Visual programming editor**

## Component Anatomy

| Part | Role |
|------|------|
| **Node palette** | Boxes you can add |
| **Canvas** | Endless area where the boxes lie |
| **Node** | One box that does one thing; you can move it |
| **Node type** | What kind it is, such as a start or a condition |
| **Port** (Handle) | Dot on the edge where a line starts or ends |
| **Connection** (Edge) | Line that hands the result to the next box |

## Common use cases

Use a node editor when people **build their own process**:

- **Automation** — when an order comes in, send a message
- **AI** — a prompt, a search and a check, one after the other
- **Images** — effects in video and 3D tools
- **Phone menus** — press 1 for sales

Avoid a node editor when the steps never split (use a form with a list of steps), when people only read the process (use a flowchart), or mainly on phones, where there is no room to drag.

**Dots only join if they fit**: say so with color or shape while someone drags a line. **Offer a tidy button** that lines up the boxes.

## In a prompt

Let people drag boxes and pull lines from dot to dot, and offer zoom, undo and the arrow keys.
