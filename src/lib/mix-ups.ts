/** Names people often use for something else; shown before they start typing. */
export const mixUps = [
	{ typed: "modal", kind: "component", slug: "dialog", title: "Dialog" },
	{ typed: "dropdown", kind: "component", slug: "select", title: "Select" },
	{ typed: "side panel", kind: "component", slug: "sheet", title: "Sheet" },
	{
		typed: "image slider",
		kind: "component",
		slug: "carousel",
		title: "Carousel",
	},
	{
		typed: "on off button",
		kind: "component",
		slug: "switch",
		title: "Switch",
	},
	{
		typed: "segmented control",
		kind: "component",
		slug: "toggle-group",
		title: "Toggle Group",
	},
	{
		typed: "frosted glass",
		kind: "style",
		slug: "glass",
		title: "Glassmorphism",
	},
	{
		typed: "magic move",
		kind: "transition",
		slug: "shared-element",
		title: "Shared element",
	},
] as const;
