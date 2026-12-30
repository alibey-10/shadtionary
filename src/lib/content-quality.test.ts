import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { categories } from "@/components/entry/comparisons";
import comparisons from "@/contstants/comparisons.json";
import entries from "@/contstants/data.json";
import styles from "@/contstants/styles.json";
import transitions from "@/contstants/transitions.json";
import { parseEntry } from "@/lib/content.parse";
import { groups } from "@/lib/groups";

const contentDir = join(process.cwd(), "src/content");
const scenesDir = join(process.cwd(), "src/components/plate/scenes");
const read = (path: string) => readFileSync(join(contentDir, path), "utf8");
const slugsIn = (path: string) =>
	readdirSync(join(contentDir, path))
		.filter((file) => file.endsWith(".md"))
		.map((file) => file.replace(/\.md$/, ""))
		.sort();

const entrySlugs = entries.map((entry) => entry.slug);
const comparisonSlugs = comparisons.map((comparison) => comparison.slug);

const headings = (md: string) =>
	[...md.matchAll(/^## (.+)$/gm)].map((match) => match[1]);
const firstParagraph = (md: string) => md.split(/\n\s*\n/)[0] ?? "";
const firstSentence = (text: string) =>
	text.match(/^.+?[.!?](?=\s|$)/)?.[0] ?? text;

/** Internal links that lead nowhere. */
const brokenLinks = (md: string) =>
	[...md.matchAll(/\]\((\/[^)]*)\)/g)]
		.map((match) => match[1] ?? "")
		.filter((href) => {
			const [, kind, slug = ""] = href.split("/");
			if (kind === "content") return !entrySlugs.includes(slug);
			if (kind === "comparison") return !comparisonSlugs.includes(slug);
			return !["", "styles", "transitions"].includes(kind ?? "");
		});

it("every entry has an article and every article an entry", () => {
	expect(slugsIn(".")).toEqual([...entrySlugs].sort());
	expect(new Set(entrySlugs).size).toBe(entrySlugs.length);
});

it("every entry is in a group of the word list, and no group is empty", () => {
	expect([...new Set(entries.map((entry) => entry.group))].sort()).toEqual(
		groups.map((group) => group.id).sort(),
	);
});

describe.each(entries)("$slug", (entry) => {
	const md = read(`${entry.slug}.md`);
	const intro = firstParagraph(md);
	const { parts } = parseEntry(md, entry.slug);

	it("has the sections of an Entry article, in order", () => {
		expect(headings(md)).toEqual([
			"Also known as",
			"Component Anatomy",
			"Common use cases",
			"In a prompt",
		]);
	});

	it("opens with a short, plain definition", () => {
		expect(intro).not.toMatch(/^#/);
		expect(firstSentence(intro).length).toBeLessThanOrEqual(160);
		expect(firstSentence(intro)).not.toContain("**");
		expect(intro).not.toContain("—");
		// The home page shows all of it, above the drawing.
		expect(intro.length).toBeLessThanOrEqual(230);
	});

	it("says when to use it and when not to", () => {
		const usage = md.split("## Common use cases\n\n")[1] ?? "";
		const bullets = usage.match(/^- \*\*.+?\*\* — .+$/gm) ?? [];
		expect(usage).toMatch(/^Use .+:\n/);
		expect(bullets.length).toBeGreaterThanOrEqual(4);
		expect(usage).toMatch(/^Avoid .+\.$/m);
		// Dashes only separate a term from its explanation in a list.
		const prose = md.split("\n").filter((line) => !line.startsWith("- "));
		expect(prose.join("\n")).not.toContain("—");
	});

	it("names its parts with short roles", () => {
		expect(parts.length).toBeGreaterThanOrEqual(3);
		expect(new Set(parts.map((part) => part.name)).size).toBe(parts.length);
		for (const { name, role } of parts) {
			expect(role, name).not.toBe("");
			expect(role.length, `${name}: ${role}`).toBeLessThanOrEqual(70);
			expect(role, name).not.toContain("—");
		}
	});

	it("lists other names, all of them explained in the article", () => {
		expect(entry.alsoCalled.length).toBeGreaterThan(0);
		const names = entry.alsoCalled.map((name) => name.toLowerCase());
		expect(new Set(names).size).toBe(names.length);
		expect(names).not.toContain(entry.title.toLowerCase());
		const listed = [...md.matchAll(/^- \*\*(.+?)\*\*/gm)].map((match) =>
			match[1]?.toLowerCase(),
		);
		for (const name of names) expect(listed).toContain(name);
	});

	it("has a plain card description", () => {
		expect(entry.description).not.toMatch(/—|\n/);
		expect(entry.description).toMatch(/\.$/);
		expect(entry.description.length).toBeLessThanOrEqual(180);
	});

	it("links only to pages that exist", () => {
		expect(brokenLinks(md)).toEqual([]);
	});
});

it("every comparison has an article and every article a comparison", () => {
	expect(slugsIn("comparisons")).toEqual([...comparisonSlugs].sort());
	expect(new Set(comparisonSlugs).size).toBe(comparisonSlugs.length);
});

it("comparisons are listed by category, and no category is empty", () => {
	const listed = comparisons.map((comparison) => comparison.category);
	expect([...new Set(listed)]).toEqual(categories.map(({ id }) => id));
	// Each category in one piece, so that Next follows the page.
	expect(listed).toEqual(
		categories.flatMap(({ id }) => listed.filter((other) => other === id)),
	);
});

describe.each(comparisons)("$slug", (comparison) => {
	const md = read(`comparisons/${comparison.slug}.md`);
	const titles = comparison.entries.map(
		(slug) =>
			entries
				.find((entry) => entry.slug === slug)
				?.title.replace(/ \(.+\)$/, "") ?? `missing entry ${slug}`,
	);

	it("compares entries that exist", () => {
		expect(comparison.entries.length).toBeGreaterThanOrEqual(2);
		for (const slug of comparison.entries) expect(entrySlugs).toContain(slug);
		// One line per compared entry.
		expect(comparison.description.split("\n")).toHaveLength(
			comparison.entries.length,
		);
	});

	it("has the sections of a Comparison article, in order", () => {
		expect(headings(md)).toEqual([
			"Key differences",
			...titles.map((title) => `Common use cases for ${title}`),
		]);
	});

	it("states the difference in its first sentence", () => {
		const first = firstSentence(firstParagraph(md));
		expect(first.length).toBeLessThanOrEqual(220);
		expect(first.match(/\*\*/g)).toHaveLength(comparison.entries.length * 2);
		expect(firstParagraph(md)).not.toContain("—");
	});

	it("links only to pages that exist", () => {
		expect(brokenLinks(md)).toEqual([]);
	});
});

it("every part drawn on the home page is named in its article", () => {
	const names = new Set(
		entrySlugs.flatMap((slug) =>
			parseEntry(read(`${slug}.md`), slug).parts.map((part) => part.name),
		),
	);
	const drawn = readdirSync(scenesDir)
		.filter((file) => file.endsWith(".tsx"))
		.flatMap((file) => [
			...readFileSync(join(scenesDir, file), "utf8").matchAll(
				/data-s="([^"]+)"/g,
			),
		])
		.map((match) => match[1] ?? "");
	const unknown = drawn.filter(
		(part) => ![...names].some((name) => name.startsWith(part)),
	);
	expect(unknown).toEqual([]);
});

it("styles and transitions use no em dashes", () => {
	for (const item of [...styles.styles, ...transitions.transitions]) {
		for (const text of [item.name, item.aka, item.desc, item.prompt]) {
			expect(text, item.slug).not.toBe("");
			expect(text, item.slug).not.toContain("—");
		}
	}
});

it("no page loads the old thumbnails and their chart library", () => {
	const src = join(process.cwd(), "src");
	const users = readdirSync(src, { recursive: true, encoding: "utf8" }).filter(
		(file) =>
			/\.tsx?$/.test(file) &&
			!/^components\/(thumbnails|evilcharts)\//.test(file) &&
			/from "[^"]*(thumbnails|evilcharts|echarts)|import\("[^"]*(thumbnails|evilcharts|echarts)/.test(
				readFileSync(join(src, file), "utf8"),
			),
	);
	expect(users).toEqual([]);
});
