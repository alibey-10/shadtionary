import * as React from "react";
import {
	type StyleItem,
	StyleStage,
} from "@/components/style-preview/style-stage";
import {
	type TransitionItem,
	TransitionStage,
} from "@/components/transition-preview/transition-stage";
import stylesData from "@/contstants/styles.json";
import transitionsData from "@/contstants/transitions.json";
import { motionUrlSlug } from "@/lib/motion-urls";
import { shotNames } from "@/lib/page-motion";
import "@/components/style-preview/style-preview.css";
import "@/components/style-preview/style-preview-screens.css";
import "@/components/style-preview/style-preview-crafts.css";
import "@/components/style-preview/style-preview-aesthetics.css";
import "@/components/transition-preview/transition-preview.css";
import "./motion-preview.css";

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
		first: "iso",
	},
	transitions: {
		one: "transition",
		categories: transitionsData.categories,
		items: transitionsData.transitions,
		left: ["fade", "slide", "scale"],
		right: ["reveal", "choreo"],
		first: "shared-element",
	},
};
export const firstOf = (kind: MotionKind) => MOTION[kind].first;

/** Finds a picture again on the page that opens from it. */
export const shotOf = (kind: MotionKind, item: MotionItem) =>
	shotNames(kind, item.slug, motionUrlSlug(kind, item));

const kebab = (name: string) =>
	name
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-|-$/g, "");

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

/** One pass of a transition, from the first view to the second. */
const PASS = 3000;
/** Transitions whose parts start one after another take longer to finish. */
const LATE: Record<string, number> = {
	stagger: 0.76,
	"column-wipe": 0.74,
	"tile-reveal": 0.74,
};
/** The stretch of a pass where something moves; the rest holds still. */
const moves = (slug: string) => [0.32, LATE[slug] ?? 0.68];

/** Halfway through, most transitions say what they do; these say it sooner or later. */
const TELLING: Record<string, number> = {
	curtain: 0.42,
	"column-wipe": 0.39,
	"tile-reveal": 0.37,
	stagger: 0.53,
	"fade-through": 0.57,
	"shared-axis": 0.57,
	"fade-up": 0.54,
};
/** The moment to show, in ms, while an example does not play. */
const still = (item: MotionItem) =>
	"base" in item
		? (item.base as number) * 1000 * 0.6
		: (TELLING[item.slug] ?? 0.48) * PASS;

const animations = (el: Element | null) =>
	el?.getAnimations({ subtree: true }) ?? [];

function seek(el: Element | null, ms: number) {
	for (const a of animations(el)) a.currentTime = ms;
}

/** Starts a transition again, just before it moves. */
export const restart = (el: Element | null) => seek(el, 0.27 * PASS);

/** Shows a transition at a point between its two views, 0 to 1. */
export function scrub(el: Element | null, slug: string, at: number) {
	const [from, to] = moves(slug);
	seek(el, (from + at * (to - from)) * PASS);
}

/** Where a transition is between its two views, 0 to 1. */
export function progress(el: Element | null, slug: string): number {
	const first = animations(el).find(
		(a) => !a.effect?.getComputedTiming().delay,
	);
	const t = (Number(first?.currentTime ?? 0) % (2 * PASS)) / PASS;
	const [from, to] = moves(slug);
	return Math.max(0, Math.min(1, ((t > 1 ? 2 - t : t) - from) / (to - from)));
}

const REDUCE = "(prefers-reduced-motion: reduce)";
function onReduceChange(notify: () => void) {
	const query = window.matchMedia(REDUCE);
	query.addEventListener("change", notify);
	return () => query.removeEventListener("change", notify);
}

/**
 * Whether examples play. Until the visitor chooses, they play unless the
 * system asks for less motion. The server cannot know that, so there and
 * during hydration `paused` is undefined and CSS decides.
 */
export function usePlayback() {
	const reduced = React.useSyncExternalStore(
		onReduceChange,
		() => window.matchMedia(REDUCE).matches,
		() => undefined,
	);
	const [choice, setPaused] = React.useState<boolean | null>(null);
	const [slow, setSlow] = React.useState(false);
	return {
		paused: choice ?? reduced,
		setPaused,
		slow,
		setSlow,
		rate: slow ? 0.25 : 1,
	};
}

/** The size the previews are drawn at; CSS scales them to their frame. */
export function MotionPreview({
	kind,
	slug,
	paused: chosen,
	rate = 1,
	caption = kind === "transitions",
	ref,
}: {
	kind: MotionKind;
	slug: string;
	/** Leave out to follow the system's reduced motion setting. */
	paused?: boolean;
	rate?: number;
	/** Says which of a transition's two views is showing. */
	caption?: boolean;
	ref?: React.RefObject<HTMLDivElement | null>;
}) {
	const own = React.useRef<HTMLDivElement>(null);
	const box = ref ?? own;
	const auto = usePlayback().paused;
	const paused = chosen ?? auto;
	const known = paused !== undefined;
	const item = MOTION[kind].items.find((i) => i.slug === slug);

	// biome-ignore lint/correctness/useExhaustiveDependencies: only where a new example starts
	React.useLayoutEffect(() => {
		if (!item || !known) return;
		if (paused) seek(box.current, still(item));
		else if (kind === "transitions") restart(box.current);
	}, [kind, slug, known]);

	// biome-ignore lint/correctness/useExhaustiveDependencies: a new example needs its rate set too
	React.useLayoutEffect(() => {
		// Not `updatePlaybackRate`: Safari forgets it for an animation that has
		// only just started.
		for (const a of animations(box.current)) a.playbackRate = rate;
	}, [box, rate, kind, slug]);

	if (!item) return null;
	return (
		<div
			ref={box}
			className="mprev motion-gallery"
			data-paused={paused}
			data-shot={shotOf(kind, item)}
		>
			<div>
				{kind === "styles" ? (
					<StyleStage
						key={slug}
						item={item as unknown as StyleItem}
						rate={rate}
						paused={paused ?? false}
					/>
				) : (
					<TransitionStage key={slug} item={item} />
				)}
			</div>
			{caption ? (
				<p key={slug} className="mnow" aria-hidden="true">
					<span>Before</span>
					<span>After</span>
				</p>
			) : null}
		</div>
	);
}
