import comparisons from "@/contstants/comparisons.json";
import { titleOf } from "@/lib/words";

export type Comparison = (typeof comparisons)[number];

/**
 * What the compared things are for, in the order of the list. The comparisons
 * in comparisons.json are in this order too.
 */
export const categories = [
	{
		id: "overlays",
		name: "Overlays",
		note: "Panels and boxes that open on top of the page",
	},
	{
		id: "inputs",
		name: "Choices and inputs",
		note: "Ways to pick something or fill it in",
	},
	{
		id: "navigation",
		name: "Getting around",
		note: "Finding the way through a site or a task",
	},
	{
		id: "layout",
		name: "Page sections",
		note: "How words and pictures are laid out",
	},
	{
		id: "status",
		name: "Messages and numbers",
		note: "Telling people what is going on",
	},
];

export const categoryOf = (comparison: Comparison) =>
	categories.find(({ id }) => id === comparison.category);

/** Up to three others: first those of the same category, then what follows. */
export function moreLike(comparison: Comparison) {
	// By slug, as the one from the loader is a copy.
	const at = comparisons.findIndex(({ slug }) => slug === comparison.slug);
	const rest = [...comparisons.slice(at + 1), ...comparisons.slice(0, at)];
	const alike = (c: Comparison) => c.category === comparison.category;
	return [...rest.filter(alike), ...rest.filter((c) => !alike(c))].slice(0, 3);
}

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
	"checkbox-group",
	"switch",
]);
export const isWide = (slug: string) => WIDE.has(slug);
