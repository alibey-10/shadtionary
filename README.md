<div align="center">

<a href="https://shadtionary.com">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/readme/logo-dark.svg">
    <img alt="Shadtionary" src="docs/readme/logo-light.svg" width="360">
  </picture>
</a>

### The visual dictionary for web UI

See a thing, learn what it and its parts are called, and ask a developer or an AI agent for exactly that.

**[Open the dictionary](https://shadtionary.com)** &nbsp;·&nbsp; [Styles](https://shadtionary.com/styles) &nbsp;·&nbsp; [Transitions](https://shadtionary.com/transitions) &nbsp;·&nbsp; [Comparisons](https://shadtionary.com/comparison) &nbsp;·&nbsp; [Suggest a word](https://github.com/alibey-10/shadtionary/issues/new)

<br>

<a href="https://shadtionary.com">
  <img alt="The home page: a bar with the pages of the E-commerce section above a kite shop page with 13 components named in its margins, among them product gallery, mega menu, buy box, star rating and size selector" src="docs/readme/plate.webp">
</a>

</div>

## From “that box thing” to its name

Printed visual dictionaries show a whole house and name the gutter, the gable and the eaves. Shadtionary does that for web pages. You find a component where you would meet it, on a real page, without knowing its name first.

**1. Click it.** The page zooms in and names every part.

<a href="https://shadtionary.com/?item=dialog">
  <img alt="The page for Dialog: what it is, its other names and a button that copies the prompt, above a dialog up close with its trigger, title, description, footer, overlay, close button, header and content named and explained" src="docs/readme/dialog.webp">
</a>

**2. Copy the prompt.** It names the parts and says how they should behave, ready for your AI tool:

```text
Add a dialog to this page: a box that opens on top of the page and waits for you to answer or close it.
Its parts:
- Trigger: the button that opens the dialog
- Overlay: darkens the page behind the dialog
- Content: the box itself, in the middle of the screen
- Title: says what the dialog is about
- Description: explains what will happen
- Footer: bottom row with the buttons, such as Cancel and Delete
- Close: small x that closes the dialog
The page behind goes dark and cannot be used. Escape, the x and a click outside all close it.
Make it accessible and fully usable with the keyboard.
```

## What you can look up

The components are drawn on 31 pages in five sections:

- **[E-commerce](https://shadtionary.com/?page=browse)**: filters, product cards, reviews, carts, checkout, orders
- **[Marketing](https://shadtionary.com/?page=landing)**: heroes, pricing, testimonials, blog, footers, page layouts
- **[App UI](https://shadtionary.com/?page=actions)**: buttons, fields, pickers, menus, dialogs, errors, tables, accounts, node editors
- **[AI](https://shadtionary.com/?page=ai)**: chats, prompts, tool calls, approvals, plans, diffs, artifacts
- **[Charts](https://shadtionary.com/?page=trends)**: trends, comparisons, maps, distribution, shares, diagrams

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="https://shadtionary.com/?q=box+that+pops+up"><img alt="Searching for “box that pops up” finds Dialog first, with a picture of it" src="docs/readme/search.webp"></a>
      <p><b>260 components, by description</b><br>Press <kbd>/</kbd> and type what you see, in any language. Other names work too: “modal” finds Dialog.</p>
    </td>
    <td width="50%" valign="top">
      <a href="https://shadtionary.com/comparison"><img alt="A drawer coming up from the bottom of a phone, next to a sheet sliding in from the side of a browser" src="docs/readme/comparisons.webp"></a>
      <p><b>18 easily confused sets</b><br>Drawer or sheet? Tooltip, popover or hover card? See them side by side.</p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://shadtionary.com/styles"><img alt="Six styles: Memphis, Neo-brutalism, Pop art comic, Paper cutout, Isometric and Wireframe hologram" src="docs/readme/styles.webp"></a>
      <p><b>105 visual styles</b><br>Each one moves, with one prompt for a web page and one for a video.</p>
    </td>
    <td width="50%" valign="top">
      <a href="https://shadtionary.com/transitions"><img alt="Six transitions, each caught halfway: Push, Slide over, Bottom sheet, Scale in, Origin-aware scale and Cube" src="docs/readme/transitions.webp"></a>
      <p><b>43 transitions</b><br>Play them, slow them down or drag through them, then copy the prompt.</p>
    </td>
  </tr>
</table>

Think you know them all? Choose **Guess the names** in the footer and fill in the labels yourself.

## Missing a word?

[Tell us what you saw](https://github.com/alibey-10/shadtionary/issues/new), even if you can only describe it. A screenshot helps.

## Run it yourself

You need [Bun](https://bun.sh).

```sh
bun install
bun run dev
```

The search works without any setup. To let AI read the descriptions that the word list is not sure of, copy `.env.example` to `.env` and add an [OpenRouter key](https://openrouter.ai/settings/keys). Give that key a daily spending limit.

On Cloudflare the key is a secret, not a file: `bunx wrangler secret put OPENROUTER_API_KEY`. It stays on the server, `.env` is ignored by git, and `wrangler.jsonc` limits how often each visitor may ask. Descriptions sent to OpenRouter are limited to providers that do not collect them.

The star count in the header needs no setup either. GitHub may refuse servers that share an address; then the browser asks instead. To always have the number in the page from the start, add a GitHub token without any permissions as `GITHUB_TOKEN`, in the same two places.

---

<div align="center">

Made by [@alibey_10](https://x.com/alibey_10)

</div>
