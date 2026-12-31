import { describe, expect, it } from "vitest";
import styleNotes from "@/contstants/style-notes.json";
import { styles } from "@/contstants/styles.json";
import transitionNotes from "@/contstants/transition-notes.json";
import { transitions } from "@/contstants/transitions.json";
import type { MotionNotes } from "./motion-notes.functions";

describe.each<[string, Record<string, MotionNotes>, { slug: string }[]]>([
	["styles", styleNotes, styles],
	["transitions", transitionNotes, transitions],
])("%s", (kind, notes, items) => {
	const slugs = items.map((item) => item.slug);

	it("has notes for every one of them, and for nothing else", () => {
		expect(Object.keys(notes).sort()).toEqual([...slugs].sort());
	});

	describe.each(Object.entries(notes))("%s", (slug, {
		signs,
		uses,
		avoid,
		confused,
		fixes,
	}) => {
		it("fills every part of the page", () => {
			expect(signs).toHaveLength(4);
			expect(uses).toHaveLength(3);
			expect(avoid).toHaveLength(2);
			expect(confused).toHaveLength(2);
		});

		it("has four tailored follow-up fixes for transitions only", () => {
			if (kind === "styles") {
				expect(fixes).toBeUndefined();
				return;
			}
			expect(fixes).toHaveLength(4);
			const problems = new Set<string>();
			for (const fix of fixes ?? []) {
				expect(fix.problem.length, fix.problem).toBeGreaterThanOrEqual(6);
				expect(fix.problem.length, fix.problem).toBeLessThanOrEqual(48);
				expect(fix.problem, fix.problem).not.toMatch(/[—*`.]/);
				expect(problems.has(fix.problem), fix.problem).toBe(false);
				problems.add(fix.problem);

				expect(fix.prompt.length, fix.prompt).toBeGreaterThanOrEqual(35);
				expect(fix.prompt.length, fix.prompt).toBeLessThanOrEqual(240);
				expect(fix.prompt, fix.prompt).toMatch(/\.$/);
				expect(fix.prompt, fix.prompt).not.toMatch(/[—*`]/);
			}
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
