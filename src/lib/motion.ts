import type { TransitionItem } from "@/components/transition-preview/transition-stage";
import stylesData from "@/contstants/styles.json";
import transitionsData from "@/contstants/transitions.json";
import { kebab, motionUrlSlug } from "@/lib/motion-urls";
import { QUICK_VIEW_FIRST, shotNames } from "@/lib/page-motion";

/*
 * The list of styles and transitions, without their previews. Routes read it
 * for titles, and what a route file imports loads on every page of the site, so
 * nothing here may import `motion-preview.tsx`, its drawings or its CSS.
 */

export type MotionKind = "styles" | "transitions";
/** Only styles have a prompt of their own for a web page. */
export type MotionItem = TransitionItem & { pagePrompt?: string };

export const MOTION: Record<
	MotionKind,
	{
		one: "style" | "transition";
		categories: { id: string; name: string; note: string }[];
		items: MotionItem[];
		/** Category ids shown in the margins left and right of the example. */
		left: string[];
		right: string[];
		first: string;
	}
> = {
	styles: {
		one: "style",
		categories: stylesData.categories,
		items: stylesData.styles,
		left: ["graphic", "depth", "drawn", "eras"],
		right: ["texture", "retro", "mood", "typeui"],
		first: QUICK_VIEW_FIRST.styles,
	},
	transitions: {
		one: "transition",
		categories: transitionsData.categories,
		items: transitionsData.transitions,
		left: ["fade", "slide", "scale"],
		right: ["reveal", "choreo"],
		first: QUICK_VIEW_FIRST.transitions,
	},
};
export const firstOf = (kind: MotionKind) => MOTION[kind].first;

/** Finds a picture again on the page that opens from it. */
export const shotOf = (kind: MotionKind, item: MotionItem) =>
	shotNames(kind, item.slug, motionUrlSlug(kind, item));

/** The item for a slug or a spelled-out name (`riso`, `risograph`), else the first one. */
export function itemFor(kind: MotionKind, slug: string): MotionItem {
	const { items, first } = MOTION[kind];
	return (
		items.find((i) => i.slug === slug) ??
		items.find((i) => kebab(i.name) === kebab(slug)) ??
		items.find((i) => i.slug === first) ??
		items[0]
	);
}
