import comparisons from "@/contstants/comparisons.json";
import { titleOf } from "@/lib/words";

export type Comparison = (typeof comparisons)[number];

export const comparisonsWith = (slug: string) =>
	comparisons.filter((c) => c.entries.includes(slug));

/**
 * The things a comparison compares, by the names it uses for them: its title
 * is "Checkbox vs Switch", and its description has one line for each.
 */
export function subjectsOf(comparison: Comparison) {
	const names = comparison.title.split(/\s+vs\.?\s+/i);
	const lines = comparison.description.split("\n");
	return comparison.entries.map((slug, i) => {
		const name = names[i] ?? titleOf(slug);
		const text = lines[i]?.replace(/^[^:]*:\s*/, "").trim() ?? "";
		return { slug, name, line: text.charAt(0).toUpperCase() + text.slice(1) };
	});
}

/** Drawn far wider than tall, so they need all the width there is. */
const WIDE = new Set([
	"site-header",
	"navigation-bar",
	"marquee",
	"logo-cloud",
	"alert",
	"tabs",
	"toggle-group",
	"stepper",
]);
export const isWide = (slug: string) => WIDE.has(slug);
