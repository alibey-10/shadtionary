import type { AnyRouter } from "@tanstack/react-router";

declare module "@tanstack/history" {
	interface HistoryState {
		/** A link to the page before this one, so it moves the way Back does. */
		turn?: "back";
	}
}

/**
 * How one page hands off to the next, as in an app (ADR-0012):
 * - `forward`: deeper into a section, on to the next page of a row, or rightward across main sections
 * - `back`: the same way back, or leftward across main sections
 * - `switch`: to a non-section route
 * - `settle`: from a word on the Plate to its own page, with the same drawing
 * - `zoom`: a picture grows into its own page, or shrinks back into its list
 */
export type PageMotion = "forward" | "back" | "switch" | "settle" | "zoom";

/** Order of the main sections in the site header. */
const SECTIONS = ["", "styles", "text", "transitions", "comparison"] as const;

/** Default item shown by a quick view when the address omits `?item=`. */
export const QUICK_VIEW_FIRST = {
	styles: "flat",
	transitions: "crossfade",
} as const;

type Place = {
	pathname: string;
	search?: unknown;
	hash?: string;
	state?: { __TSR_index?: number; turn?: "back" };
};

/** Where a page is on the site. */
function spotOf({ pathname, search, hash }: Place) {
	const [, first = "", slug] = pathname.replace(/\/+$/, "").split("/");
	const target = hash?.replace(/^#/, "") || undefined;
	if (first) {
		const section = first === "content" ? "" : first;
		const { item } = (search ?? {}) as { item?: string };
		const quickView = slug === "quick-view";
		const quickItem = quickView
			? item || QUICK_VIEW_FIRST[first as keyof typeof QUICK_VIEW_FIRST]
			: undefined;
		return {
			page: `${first}/${slug ?? ""}`,
			section,
			deep: Boolean(slug),
			word: first === "content" ? slug : undefined,
			quickView,
			quickItem,
			hash: target,
			// A quick view goes by the item it shows, and a style by its slug there.
			shot: quickView
				? quickItem && `${first}:${quickItem}`
				: slug && `${first}/${slug}`,
		};
	}
	const { item } = (search ?? {}) as { item?: string };
	return {
		// Parts and Scenes are one page: the Plate moves its own camera there.
		page: "/",
		section: "",
		deep: Boolean(item),
		word: item,
		quickView: false,
		quickItem: undefined,
		hash: target,
		shot: undefined,
	};
}

/**
 * The motion from one address to another, and the picture that both pages
 * may show. Null if it is the same page.
 */
export function motionBetween(
	from: Place,
	to: Place,
): {
	motion: Exclude<PageMotion, "zoom">;
	shot?: string;
	anyInList?: boolean;
} | null {
	// Back undoes the step that led here, whatever that was.
	const undo = (to.state?.__TSR_index ?? 0) < (from.state?.__TSR_index ?? 0);
	const [start, end] = undo ? [to, from] : [from, to];
	const a = spotOf(start);
	const b = spotOf(end);
	if (a.page === b.page) return null;

	if (a.word && a.word === b.word) return { motion: "settle" };
	const back =
		end.state?.turn === "back" || (!b.deep && a.section === b.section);
	if (!b.deep && !back) {
		const fromSection = SECTIONS.indexOf(
			a.section as (typeof SECTIONS)[number],
		);
		const toSection = SECTIONS.indexOf(b.section as (typeof SECTIONS)[number]);
		if (fromSection !== -1 && toSection !== -1 && fromSection !== toSection) {
			const left = toSection < fromSection;
			return { motion: left === undo ? "forward" : "back" };
		}
		return { motion: "switch" };
	}
	let nextShot: string | undefined;
	let anyInList = false;
	if (!back) {
		nextShot = b.shot || undefined;
		anyInList = !a.deep && b.quickView && a.section === b.section;
	} else if (a.quickView && !b.deep && a.section === b.section) {
		const first = QUICK_VIEW_FIRST[a.section as keyof typeof QUICK_VIEW_FIRST];
		const backItem = b.hash || (a.quickItem === first ? first : undefined);
		if (backItem) {
			nextShot = `${a.section}:${backItem}`;
			anyInList = true;
		}
	}
	return {
		motion: back === undo ? "forward" : "back",
		shot: nextShot,
		...(anyInList ? { anyInList: true } : {}),
	};
}

/** What `MotionPreview` puts on its picture, to be found by `shot`. */
export const shotNames = (kind: string, slug: string, urlSlug: string) =>
	`${kind}/${urlSlug} ${kind}:${slug}`;

const NAME = "page-shot";

/** The picture that moves between the pages now. */
let shot: string | null = null;
let named: HTMLElement | null = null;
/** What was last pressed. */
let pressed: Node | null = null;
/** Back and Forward of the browser, for which nothing on the page is pressed. */
let travels = false;
/** Keys get there at once, here as everywhere on the site. */
let byKey = false;
/** For a heading that gets the focus: Safari would also ring it after a tap. */
export const quietFocus = (): FocusOptions & { focusVisible?: boolean } =>
	byKey ? {} : { focusVisible: false };

/** The browser moved the page itself, such as after a swipe from the edge. */
let moved = false;

function name(el: HTMLElement | null) {
	if (named) named.style.viewTransitionName = "";
	if (el) el.style.viewTransitionName = NAME;
	named = el;
}

/**
 * The picture on screen. One in a list counts only if its own link was pressed:
 * "Next" slides on, also if the next style is in the list above it.
 */
function findShot(of: string, anyInList: boolean) {
	const all = document.querySelectorAll<HTMLElement>(
		`#main [data-shot~="${CSS.escape(of)}"]`,
	);
	return (
		[...all].find((el) => {
			const { top, bottom } = el.getBoundingClientRect();
			if (bottom < 60 || top > window.innerHeight) return false;
			const row = el.closest("li");
			return anyInList || !row || row.contains(pressed);
		}) ?? null
	);
}

/** Whether this picture has to be there from the first frame of its page. */
export const isShot = (names: string) =>
	shot !== null && names.split(" ").includes(shot);

/**
 * Keeps track of how the visitor moves. Has to be called before the router is
 * made: that listens to `popstate` too, and may move before the next listener.
 */
export function watchVisitor() {
	if (typeof window === "undefined") return;
	window.addEventListener(
		"pointerdown",
		(e) => {
			byKey = travels = false;
			pressed = e.target as Node;
		},
		true,
	);
	window.addEventListener("keydown", () => (byKey = true), true);
	window.addEventListener(
		"popstate",
		(e) => {
			travels = true;
			moved = Boolean(e.hasUAVisualTransition);
		},
		true,
	);
}

/** How to go there now, or null for at once. */
function plan(from: Place | undefined, to: Place): PageMotion | null {
	const done = moved;
	const anyInList = travels;
	shot = null;
	name(null);
	moved = travels = false;
	if (!from || done || byKey || document.hidden) return null;
	if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
		return null;
	const next = motionBetween(from, to);
	if (!next) return null;
	const picture = next.shot
		? findShot(next.shot, anyInList || Boolean(next.anyInList))
		: null;
	if (!next.shot || !picture) return next.motion;
	shot = next.shot;
	name(picture);
	return "zoom";
}

/** The longest wait for a new page, in ms. Until then the old one stands still. */
const PATIENCE = 500;

/**
 * Lets the router move between pages. Its own `defaultViewTransition` shows the
 * new page too early: it does not wait until that is scrolled into place, which
 * Safari then does in the middle of the motion.
 *
 * Browsers that cannot tell the motions apart get none.
 */
export function setUpPageMotion(router: AnyRouter) {
	if (
		typeof window === "undefined" ||
		!document.startViewTransition ||
		!window.CSS?.supports?.("selector(:active-view-transition-type(a))")
	)
		return;

	let from: Place | undefined;
	let to: Place | undefined;
	let onRendered = () => {};
	router.subscribe("onBeforeLoad", (change) => {
		from = change.fromLocation;
		to = change.toLocation;
	});
	// After the router's own listener, which scrolls.
	router.subscribe("onRendered", () => onRendered());

	router.startViewTransition = (draw) => {
		const motion = to ? plan(from, to) : null;
		if (!motion) {
			draw();
			return;
		}
		const transition = document.startViewTransition({
			types: [motion],
			update: async () => {
				const rendered = new Promise<void>((resolve) => {
					onRendered = resolve;
					setTimeout(resolve, PATIENCE);
				});
				await draw();
				await rendered;
				if (shot) name(findShot(shot, true));
			},
		});
		// Skipped, such as by the next one. The page is there all the same.
		transition.ready.catch(() => {});
	};
}
