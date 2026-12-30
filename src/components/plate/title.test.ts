import { describe, expect, it } from "vitest";
import entries from "@/contstants/data.json";
import styles from "@/contstants/styles.json";
import transitions from "@/contstants/transitions.json";
import { componentTitle, descriptionOf } from "@/lib/words";
import { descriptionFor, titleFor } from "./title";

const HOME = "Web UI Visual Dictionary: Components & Styles - Shadtionary";

describe("component titles and descriptions", () => {
	it("formats category-aware component titles within 60 characters and keeps synonyms", () => {
		expect(titleFor({ item: "site-header" })).toBe(
			"Site Header UI: Anatomy & When to Use - Shadtionary",
		);
		expect(titleFor({ item: "combobox" })).toBe(
			"Combobox (Autocomplete) UI: Parts & Uses - Shadtionary",
		);
		expect(titleFor({ item: "toggle-group" })).toBe(
			"Toggle Group (Segmented Control) UI - Shadtionary",
		);
		expect(titleFor({ item: "button" })).toBe(
			"Button UI Component: Parts & Uses - Shadtionary",
		);
	});

	it("gives every component entry a unique title <= 60 chars and unique brief description", () => {
		const titles = new Set<string>();
		const descriptions = new Set<string>();
		for (const entry of entries) {
			const title = componentTitle(entry.slug);
			expect(title.length, `${entry.slug}: ${title}`).toBeLessThanOrEqual(60);
			expect(title, entry.slug).toMatch(/ - Shadtionary$/);
			expect(titleFor({ item: entry.slug }), entry.slug).toBe(title);
			titles.add(title);

			const desc = descriptionOf(entry.slug);
			expect(desc, entry.slug).toBe(entry.description);
			expect(desc?.length, entry.slug).toBeGreaterThan(0);
			expect(descriptionFor({ item: entry.slug }), entry.slug).toBe(
				entry.description,
			);
			if (desc) descriptions.add(desc);
		}
		expect(titles.size).toBe(entries.length);
		expect(descriptions.size).toBe(entries.length);
	});

	it("keeps non-component views accurate and avoids 'page page' duplication", () => {
		expect(titleFor({})).toBe(HOME);
		expect(descriptionFor({})).toBeUndefined();

		expect(titleFor({ page: "shop" })).toBe(
			"Shop page with every part named - Shadtionary",
		);
		expect(descriptionFor({ page: "shop" })).toBeUndefined();

		expect(titleFor({ page: "landing" })).toBe(
			"Landing page with every part named - Shadtionary",
		);
		expect(titleFor({ page: "landing" })).not.toMatch(/page page/i);

		expect(titleFor({ page: "shop", at: "site-header" })).toBe(
			"Site Header on the Shop page - Shadtionary",
		);
		expect(descriptionFor({ page: "shop", at: "site-header" })).toBeUndefined();

		expect(titleFor({ page: "landing", at: "hero" })).toBe(
			"Hero on the Landing page - Shadtionary",
		);
		expect(titleFor({ page: "landing", at: "hero" })).not.toMatch(/page page/i);

		expect(titleFor({ quiz: true })).toMatch(/^Guess the names on the /);
		expect(descriptionFor({ quiz: true })).toBeUndefined();

		expect(titleFor({ view: "styles" })).toBe(
			"Visual styles by name - Shadtionary",
		);
		expect(descriptionFor({ view: "styles" })).toBeUndefined();

		const flat = styles.styles.find((s) => s.slug === "flat");
		expect(titleFor({ view: "styles", item: "flat" })).toBe(
			"Flat 2D style - Shadtionary",
		);
		expect(descriptionFor({ view: "styles", item: "flat" })).toBe(flat?.desc);

		expect(titleFor({ view: "transitions" })).toBe(
			"Transitions by name - Shadtionary",
		);
		expect(descriptionFor({ view: "transitions" })).toBeUndefined();

		const crossfade = transitions.transitions.find(
			(t) => t.slug === "crossfade",
		);
		expect(titleFor({ view: "transitions", item: "crossfade" })).toBe(
			"Crossfade transition - Shadtionary",
		);
		expect(descriptionFor({ view: "transitions", item: "crossfade" })).toBe(
			crossfade?.desc,
		);

		expect(titleFor({ item: "not-a-component" })).toBe(HOME);
		expect(descriptionFor({ item: "not-a-component" })).toBeUndefined();
	});
});
