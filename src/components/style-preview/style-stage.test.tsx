// @vitest-environment jsdom
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import styles from "@/contstants/styles.json";
import { STYLE_ART } from "./style-art";
import { StyleStage } from "./style-stage";

afterEach(cleanup);

const folder = join(process.cwd(), "src/components/style-preview");
const cssOf = (slug: string) =>
	readFileSync(join(folder, "styles", slug, "style.css"), "utf8");
const movesIn = (css: string) =>
	[...css.matchAll(/@keyframes ([\w-]+)/g)].map(([, name]) => name);

// jsdom has no canvas to draw on.
const drawn = styles.styles.filter((s) => s.slug !== "dither");

describe("StyleStage", () => {
	it("keeps its drawing when the speed or the pause changes", () => {
		for (const item of drawn) {
			const { container, rerender } = render(
				<StyleStage item={item} rate={1} paused={false} />,
			);
			const drawing = container.querySelector(".sty > *");
			expect(drawing, item.slug).not.toBeNull();

			rerender(<StyleStage item={item} rate={0.25} paused={false} />);
			rerender(<StyleStage item={item} rate={0.25} paused />);
			expect(container.querySelector(".sty > *"), item.slug).toBe(drawing);
			cleanup();
		}
	});

	it("shows the same hero in every style", () => {
		const words = new Set<string>();
		for (const item of drawn) {
			const { container } = render(<StyleStage item={item} rate={1} paused />);
			const text = [".sh-nav", ".sh-copy"].map(
				(part) => container.querySelector(part)?.textContent,
			);
			words.add(text.join(" "));
			expect(container.querySelector(".sh-art > *"), item.slug).not.toBeNull();
			cleanup();
		}
		expect(words.size).toBe(1);
		expect([...words][0]).toContain("Book a lesson");
	});

	it("dresses every style, and only styles that exist", () => {
		const slugs = styles.styles.map((s) => s.slug);
		expect(readdirSync(join(folder, "styles")).sort()).toEqual(slugs.sort());
		for (const slug of slugs)
			expect(cssOf(slug), slug).toMatch(new RegExp(`\\.sty\\.s-${slug} \\{`));
		for (const slug of Object.keys(STYLE_ART)) expect(slugs).toContain(slug);
	});

	it("keeps the rules of a style in its own folder", () => {
		const shared = movesIn(readFileSync(join(folder, "base.css"), "utf8"));
		const all = [...shared];
		for (const { slug } of styles.styles) {
			const css = cssOf(slug);
			for (const [, other] of css.matchAll(/\.s-([a-z0-9]+)/g))
				expect(other).toBe(slug);
			// What it moves with is here or in `base.css`, never with another style.
			const own = movesIn(css);
			for (const [name] of css.matchAll(/\bms-[a-z0-9-]+/g))
				expect([...own, ...shared], slug).toContain(name);
			all.push(...own);
		}
		// All of them are on one page, so a second one would replace the first.
		expect(new Set(all).size).toBe(all.length);
	});
});

describe("prompts for a web page", () => {
	it.each(styles.styles)("$name can be pasted as it is", ({ pagePrompt }) => {
		expect(pagePrompt).toMatch(/^[A-Z].* this page\b.*\.$/);
		expect(pagePrompt.length).toBeLessThan(200);
		expect(pagePrompt).not.toContain("—");
	});
});
