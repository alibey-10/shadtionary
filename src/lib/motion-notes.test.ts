import { describe, expect, it } from "vitest";
import styleNotes from "@/contstants/style-notes.json";
import { styles } from "@/contstants/styles.json";
import transitionNotes from "@/contstants/transition-notes.json";
import { transitions } from "@/contstants/transitions.json";
import type { MotionNotes } from "./motion-notes.functions";

describe.each<[string, Record<string, MotionNotes>, { slug: string }[]]>([
	["styles", styleNotes, styles],
	["transitions", transitionNotes, transitions],
])("%s", (_kind, notes, items) => {
	const slugs = items.map((item) => item.slug);

	it("has notes for every one of them, and for nothing else", () => {
		expect(Object.keys(notes).sort()).toEqual([...slugs].sort());
	});

	describe.each(Object.entries(notes))("%s", (slug, {
		signs,
		uses,
		avoid,
		confused,
	}) => {
		it("fills every part of the page", () => {
			expect(signs).toHaveLength(4);
			expect(uses).toHaveLength(3);
			expect(avoid).toHaveLength(2);
			expect(confused).toHaveLength(2);
		});

		it("is only confused with others that exist", () => {
			const others = confused.map((other) => other.slug);
			expect(new Set(others).size).toBe(others.length);
			expect(others).not.toContain(slug);
			for (const other of others) expect(slugs).toContain(other);
		});

		it("is short and plain", () => {
			const lines = [
				...signs.flatMap(({ name, text }) => [name, text]),
				...uses,
				...avoid,
				...confused.map(({ text }) => text),
			];
			for (const line of lines) {
				expect(line.length, line).toBeGreaterThan(3);
				expect(line.length, line).toBeLessThanOrEqual(160);
				expect(line, line).not.toMatch(/[—*`]/);
			}
		});
	});
});
