import { describe, expect, it } from "vitest";
import entries from "@/contstants/data.json";
import styles from "@/contstants/styles.json";
import transitions from "@/contstants/transitions.json";
import { componentTitle, descriptionOf, titleOf } from "@/lib/words";
import { descriptionFor, titleFor } from "./title";

describe("component titles and descriptions", () => {
	it("formats component titles as '<Name> Component - Shadtionary'", () => {
		expect(titleFor({ item: "site-header" })).toBe(
			"Site Header Component - Shadtionary",
		);
		expect(titleFor({ item: "combobox" })).toBe(
			"Combobox Component - Shadtionary",
		);
	});

	it("gives every component entry its formatted title and unique brief description", () => {
		const descriptions = new Set<string>();
		for (const entry of entries) {
			const expectedTitle = `${titleOf(entry.slug)} Component - Shadtionary`;
			expect(componentTitle(entry.slug), entry.slug).toBe(expectedTitle);
			expect(titleFor({ item: entry.slug }), entry.slug).toBe(expectedTitle);

			const desc = descriptionOf(entry.slug);
			expect(desc, entry.slug).toBe(entry.description);
			expect(desc?.length, entry.slug).toBeGreaterThan(0);
			expect(descriptionFor({ item: entry.slug }), entry.slug).toBe(
				entry.description,
			);
			if (desc) descriptions.add(desc);
		}
		expect(descriptions.size).toBe(entries.length);
	});

	it("keeps non-component views unchanged and returns descriptions only for selected items", () => {
		expect(titleFor({})).toBe("Shadtionary - The Visual Dictionary for Web UI");
		expect(descriptionFor({})).toBeUndefined();

		expect(titleFor({ page: "shop" })).toBe(
			"Shop page with every part named · Shadtionary",
		);
		expect(descriptionFor({ page: "shop" })).toBeUndefined();

		expect(titleFor({ page: "shop", at: "site-header" })).toBe(
			"Site Header on the Shop page · Shadtionary",
		);
		expect(descriptionFor({ page: "shop", at: "site-header" })).toBeUndefined();

		expect(titleFor({ quiz: true })).toMatch(/^Guess the names on the /);
		expect(descriptionFor({ quiz: true })).toBeUndefined();

		expect(titleFor({ view: "styles" })).toBe(
			"Visual styles by name · Shadtionary",
		);
		expect(descriptionFor({ view: "styles" })).toBeUndefined();

		const flat = styles.styles.find((s) => s.slug === "flat");
		expect(titleFor({ view: "styles", item: "flat" })).toBe(
			"Flat 2D style · Shadtionary",
		);
		expect(descriptionFor({ view: "styles", item: "flat" })).toBe(flat?.desc);

		expect(titleFor({ view: "transitions" })).toBe(
			"Transitions by name · Shadtionary",
		);
		expect(descriptionFor({ view: "transitions" })).toBeUndefined();

		const crossfade = transitions.transitions.find(
			(t) => t.slug === "crossfade",
		);
		expect(titleFor({ view: "transitions", item: "crossfade" })).toBe(
			"Crossfade transition · Shadtionary",
		);
		expect(descriptionFor({ view: "transitions", item: "crossfade" })).toBe(
			crossfade?.desc,
		);

		expect(titleFor({ item: "not-a-component" })).toBe(
			"Shadtionary - The Visual Dictionary for Web UI",
		);
		expect(descriptionFor({ item: "not-a-component" })).toBeUndefined();
	});
});
