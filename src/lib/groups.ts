/**
 * What the components are for, in the order of the word list. An Entry index
 * names its group, so people can browse without knowing a name.
 */
export const groups = [
	{ id: "forms", name: "Buttons and forms" },
	{ id: "menus", name: "Menus and getting around" },
	{ id: "overlays", name: "Overlays" },
	{ id: "messages", name: "Messages and loading" },
	{ id: "content", name: "Showing content" },
	{ id: "ai", name: "AI apps" },
	{ id: "sections", name: "Page sections and layouts" },
	{ id: "shop", name: "Shopping" },
	{ id: "trends", name: "Trend charts" },
	{ id: "comparisons", name: "Comparison charts and maps" },
	{ id: "distribution", name: "Distribution charts" },
	{ id: "shares", name: "Share charts" },
	{ id: "diagrams", name: "Diagrams" },
] as const;
