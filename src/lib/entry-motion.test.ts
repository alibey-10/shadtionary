import { describe, expect, it } from "vitest";
import entries from "@/contstants/data.json";
import { transitions } from "@/contstants/transitions.json";
import { firstSentence, MOTION_OF, metIn, motionOf } from "./entry-motion";

describe("links between components and transitions", () => {
	const components = new Set(entries.map((entry) => entry.slug));
	const names = new Set(transitions.map((item) => item.slug));

	it("only has components and transitions that exist, each once", () => {
		for (const [component, motions] of Object.entries(MOTION_OF)) {
			expect(components, component).toContain(component);
			expect(motions.length, component).toBeGreaterThan(0);
			expect(motions.length, component).toBeLessThanOrEqual(3);
			expect(new Set(motions).size, component).toBe(motions.length);
			for (const motion of motions) expect(names, motion).toContain(motion);
		}
	});

	it("leads both ways", () => {
		for (const component of Object.keys(MOTION_OF))
			for (const { slug } of motionOf(component))
				expect(metIn(slug), slug).toContain(component);
		expect(metIn("scale-in")).toEqual([
			"alert-dialog",
			"command-palette",
			"dialog",
		]);
		expect(motionOf("tabs").map(({ slug }) => slug)[0]).toBe("tab-indicator");
		expect(motionOf("sparkline")).toEqual([]);
	});

	it("starts every description with a sentence that fits a card", () => {
		for (const { slug, desc } of transitions) {
			expect(firstSentence(desc).length, slug).toBeLessThanOrEqual(140);
		}
	});
});
