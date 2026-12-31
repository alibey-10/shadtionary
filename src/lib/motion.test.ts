import { describe, expect, it } from "vitest";
import { ALWAYS, copyOf, MOTION } from "./motion";

const { items, categories, left, right } = MOTION.transitions;

describe("transitions", () => {
	it("plays each one for as long as its prompt says", () => {
		for (const { slug, ms, prompt } of items) {
			if (ms) {
				const times = [...prompt.matchAll(/\b(\d+)ms/g)].map((m) =>
					Number(m[1]),
				);
				expect(times, slug).toContain(ms);
				// It is the time in all, so no part of it can take longer.
				expect(Math.max(...times), slug).toBe(ms);
			} else {
				expect(prompt, slug).toMatch(/no duration or easing/);
				expect(prompt, slug).toMatch(/follows my scrolling/);
			}
		}
	});

	it("says in every prompt what starts it, and what happens on the way back", () => {
		for (const { slug, prompt } of items) {
			expect(prompt, slug).toMatch(/^(When|While) /);
			expect(prompt, slug).toMatch(
				/\b(back|again|reverse|reverses|both directions|other way|plays once|this way|closes)\b/i,
			);
			expect(prompt.length, slug).toBeLessThanOrEqual(640);
		}
	});

	it("adds what always applies once, where it is copied", () => {
		expect(ALWAYS).toContain("prefers-reduced-motion");
		for (const item of items) {
			expect(item.prompt, item.slug).not.toContain("reduced-motion");
			expect(copyOf(item).split(ALWAYS), item.slug).toHaveLength(2);
		}
	});

	it("says what each is for in one short line", () => {
		for (const item of items) {
			expect(item.for, item.slug).toBeTruthy();
			expect(item.for?.length, item.slug).toBeLessThanOrEqual(60);
			expect(item.for, item.slug).not.toMatch(/^[A-Z]|[.—]$/);
		}
	});

	it("has every category in one margin of the quick view, in their order", () => {
		const ids = categories.map((category) => category.id);
		expect([...left, ...right]).toEqual(ids);
		expect(items.map((item) => ids.indexOf(item.category))).toEqual(
			items.map((item) => ids.indexOf(item.category)).sort((a, b) => a - b),
		);
	});
});
