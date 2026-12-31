import * as React from "react";
import {
	type StyleItem,
	StyleStage,
} from "@/components/style-preview/style-stage";
import { TransitionStage } from "@/components/transition-preview/transition-stage";
import { MOTION, type MotionItem, type MotionKind, shotOf } from "@/lib/motion";
import "@/components/style-preview/base.css";
import "@/components/style-preview/style-css";
import "@/components/transition-preview/transition-preview.css";
import "./motion-preview.css";

/**
 * One pass of a transition, from the first view to the second, as the lists play
 * it. All of them change over about the same second there, however short they
 * are in real life: a list is for telling them apart, and a change of 150ms is
 * over before the eye has found its card. Where one is shown alone, it takes the
 * time its prompt asks for (`useSpeed`).
 */
const PASS = 3000;
/** Transitions whose parts start one after another take longer to finish. */
const LATE: Record<string, number> = {
	stagger: 0.72,
	"column-wipe": 0.76,
	"tile-reveal": 0.74,
	"split-text": 0.72,
};
/** The stretch of a pass where something moves; the rest holds still. */
const moves = (slug: string) => [0.32, LATE[slug] ?? 0.68];

/** Halfway through, most transitions say what they do; these say it sooner or later. */
const TELLING: Record<string, number> = {
	curtain: 0.42,
	"curved-curtain": 0.405,
	blinds: 0.41,
	"column-wipe": 0.4,
	"tile-reveal": 0.37,
	"page-curl": 0.46,
	stagger: 0.5,
	"split-text": 0.47,
	"fade-through": 0.5,
	"shared-axis": 0.52,
	"fade-up": 0.48,
	"slide-over": 0.41,
	"bottom-sheet": 0.4,
	"toast-stacking": 0.38,
	"stacking-sections": 0.57,
	"skeleton-reveal": 0.5,
	"list-add": 0.49,
};
/** The moment to show, in ms, while an example does not play. */
const still = (item: MotionItem) =>
	"base" in item
		? (item.base as number) * 1000 * 0.6
		: (TELLING[item.slug] ?? 0.49) * PASS;

const animations = (el: Element | null) =>
	el?.getAnimations({ subtree: true }) ?? [];

function seek(el: Element | null, ms: number) {
	for (const a of animations(el)) a.currentTime = ms;
}

/** Goes to the moment that an example shows while it does not play. */
export const rest = (el: Element | null, item: MotionItem) =>
	seek(el, still(item));

/** Starts a transition again, just before it moves. */
export const restart = (el: Element | null) => seek(el, 0.27 * PASS);

/** Skips the wait on a view that holds still, to just before it changes. */
export function skipWait(el: Element | null, slug: string) {
	const at = progress(el, slug);
	if (at === 0) restart(el);
	// The way back runs in reverse, during the second pass.
	else if (at === 1) seek(el, (2 - moves(slug)[1] - 0.05) * PASS);
}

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

/** How a transition moves, over the stretch that `progress` runs through. */
export type Pace = {
	/** How fast the views change, 0 to 1, at moments the same time apart. */
	ticks: number[];
	/** In ms, as in the lists: until something moves, for how long, and in all. */
	starts: number;
	lasts: number;
	whole: number;
};

const TICK = 15;
const NOT_STYLES = ["offset", "computedOffset", "easing", "composite"];

/** Where an easing is at 0, 1, 2… 100% of its time, worked out by the browser. */
function curveOf(easing: string): number[] {
	const effect = new KeyframeEffect(null, null, {
		duration: 100,
		easing,
		fill: "both",
	});
	const ruler = new Animation(effect, null);
	return Array.from({ length: 101 }, (_, i) => {
		ruler.currentTime = i;
		return effect.getComputedTiming().progress ?? 0;
	});
}

/** Reads from the keyframes of an example when and how fast its parts move. */
export function paceOf(el: Element | null, slug: string): Pace {
	const [from, to] = moves(slug);
	const whole = (to - from) * PASS;
	const ticks = Array.from({ length: Math.round(whole / TICK) }, () => 0);
	const step = (to - from) / ticks.length;
	const curves = new Map<string, number[]>();
	let first = 1;
	let last = 0;

	for (const a of animations(el)) {
		const effect = a.effect as KeyframeEffect;
		const { delay = 0, duration } = effect.getComputedTiming();
		const late = delay / PASS;
		// What never runs backwards plays once over both passes.
		const passes = Number(duration) / PASS;
		const frames = effect.getKeyframes();
		const names = Object.keys(Object.assign({}, ...frames)).filter(
			(key) => !NOT_STYLES.includes(key),
		);
		for (const [i, frame] of frames.entries()) {
			const next = frames[i + 1];
			if (!next) break;
			const { computedOffset, easing } = frame;
			const start = computedOffset * passes + late;
			const length = (next.computedOffset - computedOffset) * passes;
			// Chrome leaves out custom properties. Then the easing tells: only what
			// moves has one.
			const same = names.length
				? names.every((name) => frame[name] === next[name])
				: easing === "linear";
			// Nothing changes, or all of it at once, out of sight.
			if (same || length < 0.01 || start >= 1) continue;
			first = Math.min(first, start);
			last = Math.max(last, start + length);

			const curve = curves.get(easing) ?? curveOf(easing);
			curves.set(easing, curve);
			const at = (time: number) => {
				const x = Math.max(0, Math.min(1, (time - start) / length)) * 100;
				const low = Math.floor(x);
				return (
					curve[low] + ((curve[low + 1] ?? curve[low]) - curve[low]) * (x - low)
				);
			};
			for (let t = 0; t < ticks.length; t++)
				ticks[t] += Math.abs(at(from + (t + 1) * step) - at(from + t * step));
		}
	}

	const top = Math.max(...ticks) || 1;
	return {
		ticks: ticks.map((tick) => tick / top),
		starts: Math.max(0, first - from) * PASS,
		lasts: Math.max(0, last - first) * PASS,
		whole,
	};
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
	return { paused: choice ?? reduced, setPaused };
}

/** The size the previews are drawn at; CSS scales them to their frame. */
export function MotionPreview({
	kind,
	slug,
	paused: chosen,
	rate = 1,
	ref,
}: {
	kind: MotionKind;
	slug: string;
	/** Leave out to follow the system's reduced motion setting. */
	paused?: boolean;
	rate?: number;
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
		if (paused) rest(box.current, item);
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
		</div>
	);
}
