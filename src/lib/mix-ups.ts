/**
 * How people describe a thing when they do not know its name; shown before
 * they start typing. Keep `typed` vague: a name anyone would recognise, like
 * "modal", does not need this site.
 */
export const mixUps = [
	{
		typed: "that box that pops up",
		kind: "component",
		slug: "dialog",
		title: "Dialog",
	},
	{
		typed: "slides in from the side",
		kind: "component",
		slug: "sheet",
		title: "Sheet",
	},
	{
		typed: "buttons stuck together",
		kind: "component",
		slug: "toggle-group",
		title: "Toggle Group",
	},
	{
		typed: "click it and more text opens",
		kind: "component",
		slug: "accordion",
		title: "Accordion",
	},
	{
		typed: "tiny links saying where I am",
		kind: "component",
		slug: "breadcrumb",
		title: "Breadcrumb",
	},
	{
		typed: "words that never stop moving",
		kind: "component",
		slug: "marquee",
		title: "Marquee",
	},
	{
		typed: "blurry see-through look",
		kind: "style",
		slug: "glass",
		title: "Glassmorphism",
	},
	{
		typed: "photo grows into the next page",
		kind: "transition",
		slug: "shared-element",
		title: "Shared element",
	},
] as const;
