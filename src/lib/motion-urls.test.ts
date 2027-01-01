import { describe, expect, it } from "vitest";
import stylesData from "@/contstants/styles.json";
import transitionsData from "@/contstants/transitions.json";
import {
	motionPageDescription,
	motionPageTitle,
	motionPath,
	motionUrlSlug,
	quickViewMeta,
	quickViewSearch,
	RENAMED,
	resolveMotionItem,
} from "./motion-urls";

describe("motion-urls", () => {
	it("produces unique descriptive slugs for all 105 styles", () => {
		expect(stylesData.styles).toHaveLength(105);
		const slugs = stylesData.styles.map((item) =>
			motionUrlSlug("styles", item),
		);
		expect(new Set(slugs).size).toBe(105);

		expect(
			motionUrlSlug("styles", { slug: "glass", name: "Glassmorphism" }),
		).toBe("glassmorphism");
		expect(motionUrlSlug("styles", { slug: "nb", name: "Neo-brutalism" })).toBe(
			"neo-brutalism",
		);
		expect(
			motionUrlSlug("styles", { slug: "bau", name: "Bauhaus geometric" }),
		).toBe("bauhaus-geometric");
		expect(motionPath("styles", { slug: "glass", name: "Glassmorphism" })).toBe(
			"/styles/glassmorphism",
		);
	});

	it("produces unique slugs for all 43 transitions", () => {
		expect(transitionsData.transitions).toHaveLength(43);
		const slugs = transitionsData.transitions.map((item) =>
			motionUrlSlug("transitions", item),
		);
		expect(new Set(slugs).size).toBe(43);
		expect(
			motionPath("transitions", { slug: "crossfade", name: "Crossfade" }),
		).toBe("/transitions/crossfade");
	});

	it("resolves canonical slugs without redirecting and legacy slugs with redirect", () => {
		const canonicalStyle = resolveMotionItem("styles", "glassmorphism");
		expect(canonicalStyle).not.toBeNull();
		expect(canonicalStyle?.item.slug).toBe("glass");
		expect(canonicalStyle?.canonicalSlug).toBe("glassmorphism");
		expect(canonicalStyle?.needsRedirect).toBe(false);

		for (const [legacy, expected] of [
			["glass", "glassmorphism"],
			["nb", "neo-brutalism"],
			["bau", "bauhaus-geometric"],
			["Glassmorphism", "glassmorphism"],
		] as const) {
			const resolved = resolveMotionItem("styles", legacy);
			expect(resolved).not.toBeNull();
			expect(resolved?.canonicalSlug).toBe(expected);
			expect(resolved?.needsRedirect).toBe(true);
		}

		const canonicalTransition = resolveMotionItem("transitions", "crossfade");
		expect(canonicalTransition?.needsRedirect).toBe(false);
		expect(canonicalTransition?.canonicalSlug).toBe("crossfade");

		const casedTransition = resolveMotionItem("transitions", "Circle Reveal");
		expect(casedTransition?.needsRedirect).toBe(true);
		expect(casedTransition?.canonicalSlug).toBe("circle-reveal");
	});

	it("leads the old names of transitions to the new ones", () => {
		for (const [old, now] of Object.entries(RENAMED)) {
			const resolved = resolveMotionItem("transitions", old);
			expect(resolved?.canonicalSlug, old).toBe(now);
			expect(resolved?.needsRedirect, old).toBe(true);
			expect(quickViewSearch("transitions")({ item: old }).item).toBe(now);
		}
		// Styles have a "pop" of their own.
		expect(resolveMotionItem("styles", "pop")?.item.slug).toBe("pop");
	});

	it("returns null for unknown slugs", () => {
		expect(resolveMotionItem("styles", "does-not-exist")).toBeNull();
		expect(resolveMotionItem("transitions", "does-not-exist")).toBeNull();
		expect(resolveMotionItem("styles", "---")).toBeNull();
	});

	it("titles every style page as name Style - Visual styles - Shadtionary", () => {
		expect(motionPageTitle("styles", { name: "Glassmorphism" })).toBe(
			"Glassmorphism Style - Visual styles - Shadtionary",
		);
		for (const item of stylesData.styles) {
			expect(motionPageTitle("styles", item)).toBe(
				`${item.name} Style - Visual styles - Shadtionary`,
			);
		}
	});

	it("titles every transition page as name Transition - UI transitions - Shadtionary", () => {
		for (const item of transitionsData.transitions) {
			const section = item.name.length > 18 ? "Transitions" : "UI transitions";
			expect(motionPageTitle("transitions", item)).toBe(
				`${item.name} Transition - ${section} - Shadtionary`,
			);
		}
	});

	it("keeps every motionPageTitle at most 60 characters", () => {
		for (const item of stylesData.styles) {
			const title = motionPageTitle("styles", item);
			expect(title.length, `${item.slug}: "${title}"`).toBeLessThanOrEqual(60);
		}
		for (const item of transitionsData.transitions) {
			const title = motionPageTitle("transitions", item);
			expect(title.length, `${item.slug}: "${title}"`).toBeLessThanOrEqual(60);
		}
	});

	it("keeps every motionPageDescription at most 160 characters", () => {
		for (const item of stylesData.styles) {
			const desc = motionPageDescription("styles", item);
			expect(desc.length, `${item.slug}: "${desc}"`).toBeLessThanOrEqual(160);
		}
		for (const item of transitionsData.transitions) {
			const desc = motionPageDescription("transitions", item);
			expect(desc.length, `${item.slug}: "${desc}"`).toBeLessThanOrEqual(160);
		}
	});

	it("reads which one a quick view shows, also from old links", () => {
		const style = quickViewSearch("styles");
		expect(style({ item: "riso" })).toEqual({ item: "riso" });
		expect(style({ item: "risograph" })).toEqual({ item: "riso" });
		expect(style({ item: "nope" }).item).toBeUndefined();
		expect(style({ item: ["riso"] }).item).toBeUndefined();
		expect(quickViewSearch("transitions")({ item: "push" }).item).toBe("push");
	});

	it("keeps the titles of the quick views at most 60 characters", () => {
		for (const [kind, items] of [
			["styles", stylesData.styles],
			["transitions", transitionsData.transitions],
		] as const)
			for (const slug of [undefined, ...items.map((item) => item.slug)]) {
				const title = quickViewMeta(kind, slug)[0].title as string;
				expect(title.length, title).toBeLessThanOrEqual(60);
			}
	});
});
