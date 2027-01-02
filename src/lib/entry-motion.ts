import { resolveMotionItem } from "./motion-urls";

/**
 * The transitions that a component is known for, the usual one first. Its entry
 * page links to them, and their pages link back. Only what people really meet
 * there: a component without a line here has no such section.
 */
export const MOTION_OF: Record<string, string[]> = {
	accordion: ["expand"],
	"action-sheet": ["bottom-sheet"],
	"alert-dialog": ["scale-in"],
	"add-to-cart-button": ["button-loading", "icon-swap"],
	"before-after-slider": ["wipe"],
	"bottom-navigation": ["fade-through"],
	button: ["button-loading", "icon-swap"],
	card: ["container-transform", "shared-element"],
	carousel: ["push", "cube", "liquid-distortion"],
	"code-block": ["text-morph", "icon-swap"],
	"command-palette": ["scale-in"],
	"context-menu": ["origin-scale"],
	"countdown-timer": ["rolling-digits"],
	"data-table": ["reorder"],
	dialog: ["scale-in", "container-transform"],
	drawer: ["bottom-sheet"],
	"dropdown-menu": ["origin-scale"],
	"faq-accordion": ["expand"],
	"faq-section": ["expand"],
	footer: ["footer-reveal"],
	"hamburger-menu": ["push-menu", "circle-reveal"],
	hero: ["split-text", "liquid-distortion"],
	"image-gallery": ["shared-element"],
	"kanban-board": ["reorder"],
	"kpi-card": ["rolling-digits"],
	list: ["list-add", "stagger"],
	"login-form": ["shared-axis"],
	popover: ["origin-scale", "container-transform"],
	"portfolio-section": ["stacking-sections", "container-transform"],
	"product-price": ["rolling-digits"],
	"product-details-tabs": ["tab-indicator"],
	"product-gallery": ["crossfade", "push"],
	select: ["origin-scale"],
	sheet: ["slide-over", "push-menu"],
	"shopping-cart": ["list-add"],
	skeleton: ["skeleton-reveal"],
	tabs: ["tab-indicator", "shared-axis"],
	"task-list": ["list-add", "reorder"],
	toast: ["toast-stacking", "fade-up"],
	"toggle-group": ["tab-indicator"],
	tooltip: ["origin-scale"],
	"wishlist-button": ["icon-swap"],
	wizard: ["shared-axis", "push"],
};

/** What the first line of a description says: what moves, without when to use it. */
export const firstSentence = (text: string) =>
	/^.+?[.!?](?=\s|$)/.exec(text)?.[0] ?? text;

/** The transitions of a component, with what each of them does. */
export const motionOf = (slug: string) =>
	(MOTION_OF[slug] ?? []).flatMap(
		(name) => resolveMotionItem("transitions", name)?.item ?? [],
	);

/** The components a transition is met in, those it is most typical of first. */
export const metIn = (transition: string) =>
	Object.entries(MOTION_OF)
		.map(([slug, names]) => ({ slug, at: names.indexOf(transition) }))
		.filter(({ at }) => at >= 0)
		.sort((a, b) => a.at - b.at)
		.map(({ slug }) => slug);
