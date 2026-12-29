import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { linkNames, parseArticle, parseEntry } from "./content.parse";

const SAMPLE = `A dialog is a **box** on top of the page.

Use it when people must decide.

## Also known as

- **Modal**
- **Popup** — informal

## Component Anatomy

| Part | Role |
|------|------|
| **Chart** (Root) | Holds \\| everything |
| **Title** | Says what it is about |

## Common use cases

Use a dialog for:

- **Confirmations** — delete an account

Avoid a dialog when the content is **long** (use a wizard or page), or for **quick notes** (use an alert). Do not stack them.

**Modal** ones block the page. **Others** do not.

## In a prompt

Escape closes it.
`;

describe("parseEntry", () => {
	const entry = parseEntry(SAMPLE, "dialog");

	it("reads names and parts", () => {
		expect(entry.defMd).toBe("A dialog is a **box** on top of the page.");
		expect(entry.names).toEqual([
			{ termMd: "Modal", textMd: "" },
			{ termMd: "Popup", textMd: "Informal" },
		]);
		expect(entry.parts).toEqual([
			{ name: "Chart", role: "Holds | everything" },
			{ name: "Title", role: "Says what it is about" },
		]);
	});

	it("turns the cases to avoid into rows with links", () => {
		expect(entry.instead).toEqual([
			{
				termMd: "When the content is **long**",
				textMd: "Use a [wizard](/content/wizard) or page",
			},
			{
				termMd: "For **quick notes**",
				textMd: "Use an [alert](/content/alert)",
			},
		]);
		expect(entry.insteadNotes).toEqual(["Do not stack them."]);
		expect(entry.goodToKnow).toHaveLength(2);
		expect(entry.ask).toBe("Escape closes it.");
	});

	it("refuses what its page cannot show", () => {
		for (const [from, to] of [
			["## Also known as", "## Names"],
			["## In a prompt", "## Notes\n\nHi.\n\n## In a prompt"],
			["Do not stack them.", "\n\n1. Do not stack them."],
			["Use it when", "```ts\na\n```\n\nUse it when"],
			["- **Modal**", "Also:\n\n- **Modal**"],
		])
			expect(() => parseEntry(SAMPLE.replace(from, to), "dialog")).toThrow();
	});
});

describe("every article", () => {
	const dir = `${process.cwd()}/src/content`;
	const files = (path: string) =>
		readdirSync(path)
			.filter((f) => f.endsWith(".md"))
			.map((f) => [f.slice(0, -3), readFileSync(`${path}/${f}`, "utf8")]);

	it.each(files(dir))("%s can be shown in full", (slug, md) => {
		const article = parseEntry(md, slug);
		expect(article.names.length).toBeGreaterThan(0);
		expect(article.parts.length).toBeGreaterThan(0);
		expect(article.uses.length).toBeGreaterThan(0);
		expect(article.instead.length).toBeGreaterThan(0);
	});

	it.each(files(`${dir}/comparisons`))("%s can be shown in full", (_, md) => {
		expect(parseArticle(md).sections.length).toBeGreaterThan(2);
	});
});

it("links names once, never the entry's own, never inside links or code", () => {
	expect(linkNames("a card, a card, `tabs`, multi-select", "select")).toBe(
		"a [card](/content/card), a card, `tabs`, multi-select",
	);
	expect(linkNames("an alert dialog", "sheet")).toBe(
		"an [alert dialog](/content/alert-dialog)",
	);
	expect(linkNames("a chart dialogue", "sheet")).toBe("a chart dialogue");
	expect(linkNames("use a checkbox or checkboxes", "switch")).toBe(
		"use a [checkbox](/content/checkbox-group) or checkboxes",
	);
});
