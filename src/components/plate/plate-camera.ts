import {
	camEase,
	clamp01,
	hopCamera,
	hopDuration,
	nestChannels,
	ramp,
	type TransitionMode,
	transitionChannels,
} from "./camera-math";
import { depthKey, outerOf, partMark, selectorOf } from "./depth";
import {
	around,
	assignSides,
	between,
	blends,
	both,
	boxPath,
	brightness,
	common,
	cornerPath,
	dropPath,
	fitView,
	frameOf,
	grow,
	holePath,
	type Label,
	landing,
	matPath,
	mix,
	mixRect,
	NARROW,
	overlaps,
	PAD,
	type Point,
	pagePinSpot,
	partAt,
	pinSpot,
	type Rect,
	type Side,
	spread,
	type Target,
	toScreen,
	untangle,
	type View,
} from "./label-layout";

/** A leader line's end: a point of the page, plus a nudge in screen pixels. */
type Anchor = Point & { dx: number; dy: number };
type Kind = "part" | "sub";
type Row = {
	key: string;
	node: HTMLElement;
	line: SVGPathElement | null;
	/** How the line ends: in a drop if the name zooms in, else in a dot. */
	drop: SVGPathElement | null;
	dot: SVGCircleElement | null;
	size: { w: number; h: number };
	anchor: Anchor;
};
type Found = {
	rect: Rect;
	side?: Side;
	fx?: number;
	fy?: number;
};
type Part = Target & Omit<Found, "rect"> & { edge: number | null };
/** Moving between an open component and one inside it. */
type Nest = {
	outer: string;
	inner: string;
	/** Where the view rests on each of the two, for the grid. */
	rest: [Rest, Rest];
	/** The corner radius of each, if its own border is its outline. */
	frame: [number | null, number | null];
	/** How far anything of the inner one sticks out of it. */
	out: number;
	/** The corner radius of the outer one. */
	corner: number;
};
type Rest = View & { h: number };

const SIDES = ["left", "right", "top", "bottom"] as const;
/** From the edge of the drawing to the name, sideways and up or down. */
const REACH = { x: 34, y: 42 };
/** Kept in focus around a part that has no edge of its own. */
const AROUND = { gap: 8, corner: 10 };

export const reducedMotion = () =>
	window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Changes the camera or the stage make themselves, not the drawing. */
const OURS = new Set([
	"inert",
	"data-away",
	"data-around",
	"data-hide-z",
	"data-fade",
	"data-covers",
]);
/** Transitions that leave everything where it is. */
const STILL = /color|fill|stroke|shadow|outline|decoration|opacity/;

const SEEN = { visibilityProperty: true, opacityProperty: true };

const nameOf = (labels: Label[]) => labels.map((l) => l.key + l.side).join();
const num = (value: string | undefined) =>
	value === undefined || value === "" ? undefined : Number(value);

/** What can be seen of a part of `owner`, e.g. of a strip that slides. */
function seenOf(el: Element, owner: Element, toPage: (r: DOMRect) => Rect) {
	let rect = toPage(el.getBoundingClientRect());
	for (
		let up = el.parentElement;
		up && up !== owner.parentElement;
		up = up.parentElement
	) {
		if (getComputedStyle(up).overflow === "visible") continue;
		const c = toPage(up.getBoundingClientRect());
		const x = Math.max(rect.x, c.x);
		const y = Math.max(rect.y, c.y);
		rect = {
			x,
			y,
			w: Math.min(rect.x + rect.w, c.x + c.w) - x,
			h: Math.min(rect.y + rect.h, c.y + c.h) - y,
		};
	}
	return rect;
}

/**
 * The corner radius of a part that has an edge of its own, by a background or a
 * border; null if there are only words or shapes on the page.
 */
function edgeOf(el: Element): number | null {
	const css = getComputedStyle(el);
	if (
		brightness(css.backgroundColor) !== null ||
		css.backgroundImage !== "none" ||
		frameOf(el) !== null
	)
		return Math.min(
			...[
				css.borderTopLeftRadius,
				css.borderTopRightRadius,
				css.borderBottomRightRadius,
				css.borderBottomLeftRadius,
			].map((r) => Number.parseFloat(r) || 0),
		);
	// Its look may be that of a box which fills all of it.
	const inner = el.firstElementChild;
	if (!inner) return null;
	const a = el.getBoundingClientRect();
	const b = inner.getBoundingClientRect();
	const same = Math.abs(a.width - b.width) + Math.abs(a.height - b.height) < 3;
	return same ? edgeOf(inner) : null;
}

/**
 * Moves the drawing on a PlateStage and keeps the names, lines, ring and mask
 * on it. It writes to the DOM directly, because it runs on every frame.
 */
export class PlateCamera {
	/**
	 * The part that is zoomed in, or was until the zoom out ends. Like all parts
	 * here it is a word from `depthKey`, so it can be inside another one.
	 */
	focus: string | null = null;
	/** The part that is pointed out on the whole page. */
	hot: string | null = null;
	/** Another part pointed out next to it. */
	also: string | null = null;
	/** On narrow stages, moves closer to `hot`. */
	near = false;
	/** Called when a part's own parts come or go while it is open. */
	onParts: (labels: Label[]) => void = () => {};
	/** Called when the whole page is back in view. */
	onRest: () => void = () => {};

	private open = false;
	/** The part currently masked and isolated (`A` on hop exit, `B` on enter/settled). */
	private spotlight: string | null = null;
	private view: View = { x: 0, y: 0, s: 1 };
	/** Where the view comes to rest on the active spotlight, and how tall it is. */
	private rest: Rest = { ...this.view, h: 0 };
	private tall = 0;
	private wide = 0;
	private zoom = 0;
	private iso = 0;
	private sub = 0;
	private part = 1;
	private raf = 0;
	private targets = new Map<string, Part>();
	/** What can be opened from an open component. Not to be pointed at before. */
	private inner = new Map<string, Part>();
	private nest: Nest | null = null;
	/** From 0, on the outer component, to 1, on the one inside it. */
	private deep = 0;
	/** The drawing inside its rim, and its corners. */
	private sheet = { x: 0, y: 0, w: 0, h: 0, corner: 0 };
	/**
	 * Two sheets of blur, each with a hole for one part. While one fades in the
	 * other fades out, so the focus goes over from part to part.
	 */
	private sharp: [string | null, string | null] = [null, null];
	private front = 0;
	private subs = new Map<string, Found>();
	private texts: Rect[] = [];
	private rows = new Map<string, Row[]>();
	/** Unnamed twins of a part, marked `data-clear`: pins keep off them. */
	private clear: Rect[] = [];
	private pins: { node: HTMLElement; key: string; at: Anchor }[] = [];
	/** Logical target's corner radius if its own border is its outline. */
	private focusFrame: number | null = null;
	/** Active spotlight's corner radius if its own border is its outline. */
	private spotFrame: number | null = null;
	/** How far anything of the active spotlight sticks out of it. */
	private spotOut = 0;
	/** The corner radius of the component it is inside of. */
	private spotCorner = 0;
	private awayEls: Element[] = [];
	private aroundEls: Element[] = [];
	private hideZEls: Element[] = [];
	private fadeEls: Element[] = [];
	/** What would float over the lit part, and that part. */
	private coverEls: Element[] = [];
	private coversOf: string | null = null;
	/** Deferred until after hydration so SSR attributes on scene children stay intact. */
	private allowDomMarks = false;
	/** Where the stage was when the drawing was last placed on it. */
	private top = 0;

	constructor(private root: HTMLElement) {}

	private el<T extends Element>(selector: string) {
		return this.root.querySelector<T>(selector);
	}
	private get box() {
		return this.el<HTMLElement>(".pl-view") as HTMLElement;
	}
	/** The drawing itself, which on narrow stages can be wider than its box. */
	private get world() {
		return this.el<HTMLElement>(".pl-world") as HTMLElement;
	}
	private get page() {
		return this.el<HTMLElement>(".pl-page") as HTMLElement;
	}
	get narrow() {
		return this.root.clientWidth < NARROW;
	}
	get isScrollable() {
		return (
			!this.narrow &&
			!this.open &&
			!this.root.hasAttribute("data-quiz") &&
			!this.root.hasAttribute("data-locked")
		);
	}
	private find(key: string) {
		return this.page.querySelector<HTMLElement>(selectorOf(key));
	}
	private partOf(key: string | null) {
		if (!key) return undefined;
		return this.targets.get(key) ?? this.inner.get(key);
	}
	/** Whether the page's own code has arrived and drawn something visible. */
	get drawn() {
		return (
			this.root.clientWidth > 64 &&
			Boolean(this.page?.offsetWidth) &&
			Boolean(this.page.querySelector("[data-p]"))
		);
	}
	/** Between the open part and its outline. */
	private get pad() {
		if (this.focusFrame !== null) return 0;
		return this.narrow ? PAD.narrow : PAD.wide;
	}
	/** Between the active spotlight and its outline. */
	private get spotPad() {
		if (this.spotFrame !== null) return 0;
		return this.narrow ? PAD.narrow : PAD.wide;
	}
	get element() {
		return this.focus ? this.find(this.focus) : null;
	}

	private getToPage() {
		const { page } = this;
		const o = page.getBoundingClientRect();
		const scale = o.width / page.offsetWidth || 1;
		// Browsers lay out in 64ths of a pixel. Without rounding to those, what is
		// left of the scale tips the names back and forth while the camera follows.
		const px = (n: number) => Math.round((n / scale) * 64) / 64;
		return (r: DOMRect): Rect => ({
			x: px(r.x - o.x),
			y: px(r.y - o.y),
			w: px(r.width),
			h: px(r.height),
		});
	}

	private applySurround(s: {
		out: number;
		frame: number | null;
		near: string;
		far: string;
	}) {
		this.spotOut = s.out;
		this.spotFrame = s.frame;
		this.root.toggleAttribute("data-framed", s.frame !== null);
		this.root.style.setProperty("--near", s.near);
		this.root.style.setProperty("--far", s.far);
	}

	setDomMarks(on: boolean) {
		if (this.allowDomMarks === on) return;
		this.allowDomMarks = on;
		if (on && this.drawn) {
			this.applySpotlight(this.spotlight);
			this.cover();
			this.draw();
		} else if (!on) {
			for (const el of this.awayEls) el.removeAttribute("data-away");
			for (const el of this.aroundEls) el.removeAttribute("data-around");
			for (const el of this.hideZEls) el.removeAttribute("data-hide-z");
			this.awayEls = [];
			this.aroundEls = [];
			this.hideZEls = [];
			this.fade(null);
			this.uncover();
		}
	}

	/** Marks what lies between a component and one inside it, to fade it. */
	private fade(nest: Nest | null) {
		for (const el of this.fadeEls) el.removeAttribute("data-fade");
		this.fadeEls = [];
		if (!nest || !this.allowDomMarks) return;
		const outer = this.find(nest.outer);
		for (
			let cur: Element | null = this.find(nest.inner);
			cur?.parentElement && cur !== outer;
			cur = cur.parentElement
		)
			for (const other of cur.parentElement.children)
				if (other !== cur) this.fadeEls.push(other);
		for (const el of this.fadeEls) el.setAttribute("data-fade", "");
	}

	/** Start to move between the two, or go on if it already does. */
	private startNest(outer: string, inner: string) {
		if (this.nest?.inner !== inner) {
			const from = this.spotlight === inner ? 1 : 0;
			// First, as the outer one has no border while it is only around another.
			this.applySpotlight(outer);
			const look = (key: string) => {
				const el = this.find(key);
				return el ? this.surround(el, this.getToPage()) : null;
			};
			const [o, i] = [look(outer), look(inner)];
			const rest = { ...this.rest };
			this.deep = from;
			this.nest = {
				outer,
				inner,
				rest: [rest, rest],
				frame: [o?.frame ?? null, i?.frame ?? null],
				out: i?.out ?? 0,
				corner: this.cornerOf(outer),
			};
			// What fades out turns into what the inner one lies on.
			if (i) this.root.style.setProperty("--near", i.near);
		}
		this.fade(this.nest);
	}

	private endNest() {
		this.nest = null;
		this.fade(null);
	}

	private applySpotlight(slug: string | null) {
		for (const el of this.awayEls) el.removeAttribute("data-away");
		for (const el of this.aroundEls) el.removeAttribute("data-around");
		for (const el of this.hideZEls) el.removeAttribute("data-hide-z");
		this.awayEls = [];
		this.aroundEls = [];
		this.hideZEls = [];

		const el = slug ? this.find(slug) : null;
		if (slug && el) {
			if (this.allowDomMarks) {
				for (
					let cur: Element = el;
					cur.parentElement && !cur.classList.contains("pl-page");
					cur = cur.parentElement
				) {
					if (cur !== el) {
						this.aroundEls.push(cur);
						cur.setAttribute("data-around", "");
					}
					for (const other of cur.parentElement.children) {
						if (other === cur) continue;
						this.awayEls.push(other);
						other.setAttribute("data-away", "");
					}
				}
				for (const z of this.page.querySelectorAll("[data-z]")) {
					if (z === el || el.contains(z) || z.contains(el)) continue;
					this.hideZEls.push(z);
					z.setAttribute("data-hide-z", "");
				}
			}
			this.spotlight = slug;
			this.spotCorner = this.cornerOf(outerOf(slug));
			this.applySurround(this.surround(el, this.getToPage()));
		} else {
			this.spotlight = null;
			this.spotFrame = null;
			this.spotOut = 0;
			this.root.removeAttribute("data-framed");
		}
	}

	private cornerOf(key: string | null) {
		const el = key ? this.find(key) : null;
		return el
			? Number.parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0
			: 0;
	}

	private measure() {
		const revealForRead = Boolean(this.focus && this.spotlight !== this.focus);
		const hadClose = revealForRead && this.root.hasAttribute("data-close");
		const hadIsolating =
			revealForRead && this.root.hasAttribute("data-isolating");
		if (hadClose) this.root.removeAttribute("data-close");
		if (hadIsolating) this.root.removeAttribute("data-isolating");
		// What is fading is still there.
		const hadNesting = this.root.hasAttribute("data-nesting");
		if (hadNesting) this.root.removeAttribute("data-nesting");
		try {
			const { page } = this;
			const toPage = this.getToPage();
			this.targets = new Map();
			this.inner = new Map();
			const firsts = new Set<Element>();
			for (const el of page.querySelectorAll<HTMLElement>(
				"[data-p],[data-in]",
			)) {
				const rect = toPage(el.getBoundingClientRect());
				if (!rect.w) continue;
				const add = (to: Map<string, Part>, key: string) => {
					if (to.has(key)) return;
					to.set(key, {
						key,
						rect,
						z: Number(el.dataset.z ?? 0),
						fx: num(el.dataset.ax),
						fy: num(el.dataset.ay),
						edge: edgeOf(el),
					});
				};
				const { p } = el.dataset;
				if (p && !this.targets.has(p)) {
					add(this.targets, p);
					firsts.add(el);
				}
				const outer = el.parentElement?.closest<HTMLElement>("[data-p]");
				if (outer && firsts.has(outer))
					add(
						this.inner,
						depthKey(p ?? (el.dataset.in as string), outer.dataset.p),
					);
			}
			const sheet = page.querySelector(":scope > .sc") ?? page;
			this.sheet = {
				...toPage(sheet.getBoundingClientRect()),
				corner:
					Number.parseFloat(getComputedStyle(sheet).borderTopLeftRadius) || 0,
			};

			this.subs = new Map();
			const owner = this.element;
			this.focusFrame = null;
			if (owner) {
				const s = this.surround(owner, toPage);
				this.focusFrame = s.frame;
				if (this.spotlight === this.focus) this.applySurround(s);
			} else if (this.spotlight === null) {
				this.spotFrame = null;
				this.spotOut = 0;
				this.root.removeAttribute("data-framed");
			}
			const mark = owner && partMark(owner);
			const marked = mark
				? owner.querySelectorAll<HTMLElement>(`[${mark.part}]`)
				: [];
			for (const el of marked) {
				const key = el.getAttribute(mark?.part ?? "") as string;
				if (this.subs.has(key)) continue;
				if (el.parentElement?.closest(mark?.owner ?? "") !== owner) continue;
				if (!el.checkVisibility(SEEN)) continue;
				const rect = seenOf(el, owner as Element, toPage);
				if (rect.w <= 0 || rect.h <= 0) continue;
				// On an element that is also a part, these belong to the part's name.
				const own = !el.dataset.p;
				this.subs.set(key, {
					rect,
					side: el.dataset.side as Side | undefined,
					fx: own ? num(el.dataset.ax) : undefined,
					fy: own ? num(el.dataset.ay) : undefined,
				});
			}

			this.clear = [
				...(owner?.querySelectorAll<HTMLElement>("[data-clear]") ?? []),
			].map((el) => toPage(el.getBoundingClientRect()));

			// Everything a dot or pin should not sit on: words, and small drawings.
			this.texts = [];
			const range = document.createRange();
			// Close up, nothing but the part itself is there.
			const all = (this.open && owner) || page;
			const walk = document.createTreeWalker(all, NodeFilter.SHOW_TEXT);
			for (let n = walk.nextNode(); n; n = walk.nextNode()) {
				if (!n.textContent?.trim()) continue;
				if (n.parentElement?.closest("title,option,style")) continue;
				range.selectNodeContents(n);
				for (const r of range.getClientRects()) this.texts.push(toPage(r));
			}
			for (const el of all.querySelectorAll("svg,input")) {
				const r = toPage(el.getBoundingClientRect());
				if (r.w < 44 && r.h < 44) this.texts.push(r);
			}
		} finally {
			if (hadClose) this.root.setAttribute("data-close", "");
			if (hadIsolating) this.root.setAttribute("data-isolating", "");
			if (hadNesting) this.root.setAttribute("data-nesting", "");
		}
	}

	/**
	 * Tells for a point of the page whether ink would be lost there: on a dark
	 * strip, or a light one in the dark. Looks each color up only once.
	 */
	private lost() {
		const { page, element, root } = this;
		const o = page.getBoundingClientRect();
		const scale = o.width / page.offsetWidth || 1;
		const ink = brightness(getComputedStyle(root).color) ?? 0;
		const all = [...((this.open && element) || page).querySelectorAll("*")];
		if (this.open && element) all.unshift(element);
		// What is on top comes first.
		const zOf = (el: Element) =>
			Number(el.closest<HTMLElement>("[data-z]")?.dataset.z ?? 0);
		const things = all
			.map((el) => ({ el, z: zOf(el), r: el.getBoundingClientRect() }))
			.reverse()
			.sort((a, b) => b.z - a.z);
		return (p: Point) => {
			const x = o.x + p.x * scale;
			const y = o.y + p.y * scale;
			for (const { el, r } of things) {
				if (x <= r.left || x >= r.right || y <= r.top || y >= r.bottom)
					continue;
				const shape = el instanceof SVGGeometryElement;
				if (el instanceof SVGElement && !shape) continue;
				const css = getComputedStyle(el);
				const at = brightness(shape ? css.fill : css.backgroundColor);
				if (at === null || !el.checkVisibility(SEEN)) continue;
				if (shape) {
					const to = el.getScreenCTM()?.inverse();
					if (!to || !el.isPointInFill(new DOMPoint(x, y).matrixTransform(to)))
						continue;
				}
				return blends(ink, at);
			}
			return false;
		};
	}

	/** Find out how the open part ends, and on what it lies. */
	private surround(owner: HTMLElement, toPage: (r: DOMRect) => Rect) {
		const own = toPage(owner.getBoundingClientRect());
		let { x, y } = own;
		let right = x + own.w;
		let bottom = y + own.h;
		for (const el of owner.querySelectorAll("*")) {
			const r = toPage(el.getBoundingClientRect());
			if (r.w < 3 || r.h < 3) continue;
			if (
				r.x > x - 1 &&
				r.y > y - 1 &&
				r.x + r.w < right + 1 &&
				r.y + r.h < bottom + 1
			)
				continue;
			if (!el.checkVisibility(SEEN)) continue;
			const seen = seenOf(el, owner, toPage);
			if (seen.w <= 0 || seen.h <= 0) continue;
			x = Math.min(x, seen.x);
			y = Math.min(y, seen.y);
			right = Math.max(right, seen.x + seen.w);
			bottom = Math.max(bottom, seen.y + seen.h);
		}
		const out = Math.max(
			own.x - x,
			own.y - y,
			right - own.x - own.w,
			bottom - own.y - own.h,
		);
		const frame = out < 1 ? frameOf(owner) : null;

		// What it lies on, and what the whole page does: seen around the part.
		let near = "";
		let far = "";
		for (
			let up = owner.parentElement;
			up && up !== this.world;
			up = up.parentElement
		) {
			if (up === this.page) continue;
			const color = getComputedStyle(up).backgroundColor;
			if (/^rgba\(.*, 0\)$|\/ 0\)$|^transparent$/.test(color)) continue;
			near ||= color;
			far = color;
		}
		return {
			out,
			frame,
			near: near || "var(--pl-paper)",
			far: far || "var(--pl-paper)",
		};
	}

	/** The open part's own parts, in reading order, with the side for each. */
	private labels(): Label[] {
		const own = this.partOf(this.focus)?.rect;
		if (!own) return [];
		const rects = new Map([...this.subs].map(([key, s]) => [key, s.rect]));
		const forced = new Map(
			[...this.subs].flatMap(([key, s]) => (s.side ? [[key, s.side]] : [])),
		);
		const line = Math.max(12, own.h / 12);
		const order = (l: Label) => {
			const r = rects.get(l.key) as Rect;
			return Math.round(r.y / line) * 1e5 + r.x;
		};
		const { page } = this;
		const { flat } = fitView(
			this.root.clientWidth,
			this.box.clientHeight,
			{ w: page.offsetWidth, h: page.offsetHeight },
			own,
			this.pad,
		);
		return assignSides(own, rects, flat, forced, (r, side) =>
			between(r, own, side, this.texts),
		).sort((a, b) => order(a) - order(b));
	}

	private goal() {
		const W = this.root.clientWidth;
		const H = this.box.clientHeight;
		const size = { w: this.page.offsetWidth, h: this.page.offsetHeight };
		if (this.open && this.focus) {
			const r = this.partOf(this.focus)?.rect;
			if (r) {
				const sides = new Set(this.labels().map((l) => l.side));
				return fitView(
					W,
					H,
					size,
					r,
					this.pad,
					sides.size ? sides.has("top") || sides.has("bottom") : undefined,
					sides.size ? sides.has("left") || sides.has("right") : undefined,
				);
			}
		}
		const whole = fitView(W, this.isScrollable ? 0 : H, size, null);
		const r = this.partOf(this.hot)?.rect;
		if (!this.near || !this.narrow || !r) return whole;
		const s = Math.max(
			whole.s,
			Math.min(whole.s * 2.1, (W * 0.8) / r.w, (whole.h * 0.8) / r.h),
		);
		const keep = (at: number, view: number, page: number) =>
			Math.min(16, Math.max(view - page * s - 16, at));
		return {
			s,
			x: keep(W / 2 - (r.x + r.w / 2) * s, W, size.w),
			y: keep(whole.h / 2 - (r.y + r.h / 2) * s, whole.h, size.h),
			w: whole.w,
			h: whole.h,
		};
	}

	/** Decide where each line lands and in which order the names stand. */
	private plan() {
		const { root, narrow } = this;
		this.rows = new Map();
		this.pins = [];
		const goal = this.goal();
		const screen = (r: Rect) => toScreen(r, goal);
		const texts = this.texts.map(screen);
		const W = goal.w;
		const H = narrow || this.isScrollable ? goal.h : this.box.clientHeight;
		const back = (p: Point, ref: Rect): Anchor => {
			// Hold on to a point of the part, so that the line follows the zoom.
			const x = Math.max(ref.x, Math.min(ref.x + ref.w, p.x));
			const y = Math.max(ref.y, Math.min(ref.y + ref.h, p.y));
			return {
				x: (x - goal.x) / goal.s,
				y: (y - goal.y) / goal.s,
				dx: p.x - x,
				dy: p.y - y,
			};
		};

		if (narrow) {
			const taken: Point[] = [];
			const kind: Kind = this.open ? "sub" : "part";
			const from = this.open ? this.subs : this.targets;
			const all = [...[...from.values()].map((s) => s.rect), ...this.clear].map(
				screen,
			);
			for (const node of root.querySelectorAll<HTMLElement>(
				`.pl-pin[data-kind="${kind}"]`,
			)) {
				const key = node.dataset.key as string;
				const found = from.get(key);
				node.style.visibility = found ? "" : "hidden";
				if (!found) continue;
				const r = screen(found.rect);
				const others = all.filter((o) => !around(o, r));
				const bounds = { x: 2, y: 2, w: W - 4, h: H - 4 };
				const p = this.open
					? pinSpot(r, texts, others, taken, bounds)
					: pagePinSpot(r, taken, bounds);
				taken.push(p);
				this.pins.push({ node, key, at: back(p, r) });
			}
			return;
		}

		const lost = this.lost();
		const kinds: Kind[] = this.open ? ["sub"] : ["part"];
		for (const kind of kinds) {
			const from = kind === "part" ? this.targets : this.subs;
			const own =
				kind === "part"
					? { x: 0, y: 0, w: this.page.offsetWidth, h: this.page.offsetHeight }
					: this.partOf(this.focus)?.rect;
			if (!own) continue;
			const pad = kind === "part" ? 0 : this.pad;
			const ownBox = screen(own);
			const all = [...from.values()].map((f) => screen(f.rect));
			for (const side of SIDES) {
				const beside = side === "left" || side === "right";
				const edge = {
					left: ownBox.x - pad,
					right: ownBox.x + ownBox.w + pad,
					top: ownBox.y - pad,
					bottom: ownBox.y + ownBox.h + pad,
				}[side];
				const rows: (Row & {
					at: number;
					size: { w: number; h: number };
				})[] = [];
				for (const node of root.querySelectorAll<HTMLElement>(
					`.pl-lb[data-kind="${kind}"][data-side="${side}"]`,
				)) {
					const key = node.dataset.key as string;
					const id = `${kind}:${key}`;
					const found = from.get(key);
					node.style.visibility = found ? "" : "hidden";
					const g = root.querySelector<SVGGElement>(
						`.pl-ld[data-line="${CSS.escape(id)}"]`,
					);
					if (g) g.style.visibility = found ? "" : "hidden";
					if (!found) continue;
					const r = screen(found.rect);
					const { fx, fy } = found;
					const p = landing(
						r,
						side,
						edge,
						texts,
						all.filter(
							(b) =>
								b.w * b.h < r.w * r.h * 0.8 &&
								b.x >= r.x - 2 &&
								b.y >= r.y - 2 &&
								b.x + b.w <= r.x + r.w + 2 &&
								b.y + b.h <= r.y + r.h + 2,
						),
						beside
							? (fy ?? (kind === "part" && r.h > 90 ? 24 / r.h : 0.5))
							: (fx ?? 0.5),
					);
					// Written in the scene: use exactly that spot.
					if (fx !== undefined) p.x = r.x + r.w * fx;
					if (fy !== undefined) p.y = r.y + r.h * fy;
					// At the edge of a dark part its line is still on a light one: then ink
					// shows. So it is lost only if a little before the end it is, too.
					const on = { x: (p.x - goal.x) / goal.s, y: (p.y - goal.y) / goal.s };
					const step = (side === "left" || side === "top" ? -8 : 8) / goal.s;
					const before = beside
						? { x: on.x + step, y: on.y }
						: { x: on.x, y: on.y + step };
					g?.toggleAttribute("data-lost", lost(on) && lost(before));
					rows.push({
						key,
						node,
						line: g?.querySelector<SVGPathElement>(".pl-line") ?? null,
						drop: g?.querySelector<SVGPathElement>(".pl-drop") ?? null,
						dot: g?.querySelector("circle") ?? null,
						size: { w: node.offsetWidth, h: node.offsetHeight },
						anchor: back(p, r),
						at: beside ? p.y : p.x,
					});
				}
				const sorted = untangle(
					rows.map((row) => ({
						row,
						at: row.at,
						size: this.lengthOf(row, kind, beside),
						x: row.anchor.x * goal.s + goal.x + row.anchor.dx,
						y: row.anchor.y * goal.s + goal.y + row.anchor.dy,
					})),
					10,
					(beside ? H : W) - 10,
					edge + (side === "left" || side === "top" ? -10 : 10),
					beside,
				);
				this.rows.set(
					`${kind}:${side}`,
					sorted.map((s) => s.row),
				);
			}
		}
	}

	private lengthOf(row: Row, kind: Kind, beside: boolean) {
		if (!beside) return row.size.w + 22;
		return row.size.h + (kind === "part" ? 4 : 16);
	}

	private place(kind: Kind, own: Rect, pad: number, v: View) {
		const W = this.root.clientWidth;
		const H =
			this.narrow || this.isScrollable ? this.tall : this.box.clientHeight;
		for (const side of SIDES) {
			const rows = this.rows.get(`${kind}:${side}`);
			if (!rows?.length) continue;
			const beside = side === "left" || side === "right";
			const dir = side === "left" || side === "top" ? -1 : 1;
			const edge = {
				left: own.x - pad,
				right: own.x + own.w + pad,
				top: own.y - pad,
				bottom: own.y + own.h + pad,
			}[side];
			const ends = rows.map((row) => ({
				x: row.anchor.x * v.s + v.x + row.anchor.dx,
				y: row.anchor.y * v.s + v.y + row.anchor.dy,
			}));
			const lengths = rows.map((row) => this.lengthOf(row, kind, beside));
			const pos = spread(
				rows.map((_, i) => ({
					at: beside ? ends[i].y : ends[i].x,
					size: lengths[i],
				})),
				10,
				(beside ? H : W) - 10,
			);
			rows.forEach((row, i) => {
				const { x, y } = ends[i];
				const c = pos[i] + lengths[i] / 2;
				const { w, h } = row.size;
				const bend = edge + dir * 10;
				let line: string;
				if (beside) {
					const left = dir < 0 ? edge - REACH.x - w : edge + REACH.x;
					row.node.style.transform = `translate(${left}px,${c - h / 2}px)`;
					line = `M${edge + dir * (REACH.x - 6)} ${c}H${bend}L${x} ${y}`;
				} else {
					const top = dir < 0 ? edge - REACH.y - h : edge + REACH.y;
					row.node.style.transform = `translate(${c - w / 2}px,${top}px)`;
					line = `M${c} ${edge + dir * (REACH.y - 6)}V${bend}L${x} ${y}`;
				}
				row.line?.setAttribute("d", line);
				row.drop?.setAttribute(
					"d",
					dropPath(beside ? { x: bend, y: c } : { x: c, y: bend }, { x, y }),
				);
				row.dot?.setAttribute("cx", String(x));
				row.dot?.setAttribute("cy", String(y));
			});
		}
	}

	/** Another hole, for the part to compare with, unless they overlap. */
	private second(first: Rect, v: View) {
		const r = this.also && this.targets.get(this.also)?.rect;
		if (!r || overlaps(first, r)) return "";
		return boxPath(toScreen(r, v), 4);
	}

	/**
	 * What a part lies on, if that is about as light as paper. The sheet of blur
	 * has this color, so that no box shows around a part without an edge.
	 */
	private under(slug: string) {
		const light = !document.documentElement.classList.contains("dark");
		for (
			let up = this.find(slug)?.parentElement;
			up && up !== this.page;
			up = up.parentElement
		) {
			const color = getComputedStyle(up).backgroundColor;
			const at = brightness(color);
			if (at === null) continue;
			return (light ? at > 0.6 : at < 0.06) ? color : "";
		}
		return "";
	}

	/** All of the drawing but one part, which stays in focus. */
	private blurred(slug: string, v: View) {
		const part = this.partOf(slug);
		if (!part) return "";
		// Close up, the drawing is the open component and the room around it.
		const outer = this.partOf(outerOf(slug));
		const room = outer ? { ...outer.rect, corner: 14 / v.s } : this.sheet;
		const sheet = outer
			? grow(toScreen(room, v), this.spotPad)
			: toScreen(room, v);
		const gap = part.edge === null ? AROUND.gap : 0;
		const r = toScreen(part.rect, v);
		const hole = common(sheet, {
			x: r.x - gap,
			y: r.y - gap,
			w: r.w + gap * 2,
			h: r.h + gap * 2,
		});
		if (!hole.w || !hole.h) return "";
		const corner = part.edge === null ? AROUND.corner : part.edge * v.s;
		return (
			// Half a pixel more, or a sharp hairline is left along the edge.
			boxPath(sheet, 0.5, (this.spotFrame ?? room.corner) * v.s) +
			boxPath(hole, 0, corner)
		);
	}

	/** The parts that float over a corner of the lit one. */
	private over(lit: Target) {
		return [...this.targets.values()].filter(({ key, rect: r, z }) => {
			if (z <= lit.z || key === this.also || !overlaps(r, lit.rect))
				return false;
			if (around(r, lit.rect) || around(lit.rect, r)) return false;
			// A menu that hangs out of a header is still a part of that header.
			return !this.find(lit.key)?.contains(this.find(key));
		});
	}

	/**
	 * Takes what floats over the lit part out of the way, as it will be close up.
	 * Out of focus, it would be a smudge with hard edges on top of a sharp part.
	 * The guessing game keeps it, because there everything is a clue.
	 */
	private cover() {
		// On the way to the part, it must not come back.
		if (!this.hot && this.raf && this.focus === this.coversOf) return;
		const lit =
			this.allowDomMarks && !this.root.hasAttribute("data-quiz")
				? this.targets.get(this.hot ?? "")
				: undefined;
		const toPage = this.getToPage();
		const els = (lit ? this.over(lit) : []).flatMap(({ key }) => {
			const el = this.find(key);
			if (!el || !lit) return [];
			// The button of a menu can stay, unless the two share a background.
			if (brightness(getComputedStyle(el).backgroundColor) !== null)
				return [el];
			return [...el.children].filter((child) =>
				overlaps(toPage(child.getBoundingClientRect()), lit.rect),
			);
		});
		for (const el of this.coverEls)
			if (!els.includes(el)) el.removeAttribute("data-covers");
		for (const el of els) el.setAttribute("data-covers", "");
		this.coverEls = els;
		this.coversOf = els.length ? this.hot : null;
	}

	private uncover() {
		for (const el of this.coverEls) el.removeAttribute("data-covers");
		this.coverEls = [];
		this.coversOf = null;
	}

	/** In the guessing game, what floats over the lit part is not lit with it. */
	private floats(lit: Target | undefined, v: View) {
		if (!lit) return "";
		const gap = 4;
		const { x, y, w, h } = lit.rect;
		let path = "";
		for (const { rect: r } of this.over(lit)) {
			const left = Math.max(x, r.x);
			const top = Math.max(y, r.y);
			const a = toScreen(
				{
					x: left,
					y: top,
					w: Math.min(x + w, r.x + r.w) - left,
					h: Math.min(y + h, r.y + r.h) - top,
				},
				v,
			);
			// Filled twice is not filled, so this puts back what the hole took.
			path += `M${a.x} ${a.y - (top > y ? 0 : gap)}h${a.w}V${a.y + a.h}h${-a.w}Z`;
		}
		return path;
	}

	private outline(rect: Element | null, a: Rect | undefined, gap: number) {
		if (!rect || !a) return;
		const h = a.h + gap * 2;
		for (const [name, value] of Object.entries({
			x: a.x - gap,
			y: a.y - gap,
			width: a.w + gap * 2,
			height: h,
			rx: Math.min(14, h / 2),
		}))
			rect.setAttribute(name, String(value));
	}

	private tag(node: HTMLElement | null, a: Rect | undefined) {
		if (!node || !a) return;
		const W = this.wide;
		const above = a.y > 46;
		const x = Math.max(8, Math.min(a.x - 4, W - node.offsetWidth - 8));
		const y = above ? a.y - 12 : a.y + a.h + 12;
		node.style.transform = `translate(${x}px,${y}px) translateY(${above ? "-100%" : "0"})`;
	}

	/**
	 * Whether the room around a component goes past the edge of the one it is
	 * inside of. Then that has to be covered, or the edge would show in it. Not
	 * if it hangs out of that one itself, like a menu: then it lies on the page.
	 */
	private crosses(key: string | null, out: number, room: number) {
		const inner = this.partOf(key)?.rect;
		const outer = key && this.partOf(outerOf(key))?.rect;
		if (!inner || !outer || out >= 1 || !room) return false;
		const fits = (r: Rect) => {
			const seen = common(r, outer);
			return seen.w > r.w - 0.5 && seen.h > r.h - 0.5;
		};
		return fits(inner) && !fits(grow(inner, room));
	}

	/** What is seen of a component that fills a corner of the one around it. */
	private cutOut(a: Rect, v: View) {
		const key = this.spotlight && outerOf(this.spotlight);
		const outer = this.partOf(key)?.rect;
		return outer
			? cornerPath(a, toScreen(outer, v), this.spotCorner * v.s)
			: boxPath(a, 0, 0);
	}

	/** The grid moves with the page, and comes to rest on whole pixels. */
	private grid(v: View, rest: Rest) {
		const s = v.s / rest.s;
		this.el(".pl-ink pattern")?.setAttribute(
			"patternTransform",
			`translate(${v.x - rest.x * s} ${v.y - rest.y * s}) scale(${s})`,
		);
		// Its ends stay where they are as the stage grows on leaving.
		if (rest.h)
			this.el(".pl-ink mask rect")?.setAttribute("height", String(rest.h));
	}

	/**
	 * Between an open component and one inside it, the window in the squared paper
	 * closes in on the inner one, while what is next to that fades out. The page
	 * around them stays out of sight all the way.
	 */
	private drawNest(nest: Nest, v: View, W: number, H: number) {
		const [outer, inner] = [nest.outer, nest.inner].map((key) => {
			const rect = this.partOf(key)?.rect;
			return rect && toScreen(rect, v);
		});
		if (!outer || !inner) return;
		const p = this.deep;
		const wide = this.narrow ? PAD.narrow : PAD.wide;
		const [gap, innerGap] = [
			mix(
				nest.frame[0] === null ? wide : 0,
				nest.frame[1] === null ? wide : 0,
				p,
			),
			nest.frame[1] === null ? wide : 0,
		];
		const [a, b] = nest.frame.map((r) => (r === null ? 14 : r * v.s));
		const over = this.crosses(nest.inner, nest.out, innerGap / v.s);
		// It goes past the edge of the outer one only when that is covered.
		const most = nest.frame[0] === null ? gap : innerGap * ramp(p, 0.85, 1);
		const window = common(
			grow(mixRect(outer, inner, p), gap),
			grow(both(outer, inner), most),
		);
		const hole = holePath(W, H + 2, window, 0, mix(a, b, p));
		this.el(".pl-ink > .pl-mask")?.setAttribute("d", hole);
		this.el(".pl-ink > .pl-grid")?.setAttribute("d", hole);
		const clear = over ? 0 : Math.min(innerGap, 6 + nest.out * v.s);
		const kept = common(window, grow(inner, clear));
		this.el(".pl-ink > .pl-mat")?.setAttribute(
			"d",
			boxPath(window, 0, mix(a, b, p)) +
				(over
					? cornerPath(kept, outer, nest.corner * v.s)
					: boxPath(kept, 0, 0)),
		);
		this.outline(this.el(".pl-ink > .pl-ring:not(.also)"), window, 0);
		this.grid(v, nest.rest[p < 0.5 ? 0 : 1]);
		const { style } = this.root;
		style.setProperty("--deep", clamp01((p - 0.2) / 0.65).toFixed(3));
		// The lines cannot be at rest on both, so they change out of sight.
		style.setProperty("--grid", Math.abs(1 - 2 * p).toFixed(3));
		style.setProperty(
			"--ring",
			mix(
				nest.frame[0] === null ? 1 : 0,
				nest.frame[1] === null ? 1 : 0,
				p,
			).toFixed(3),
		);
	}

	private draw() {
		const { root, box, page } = this;
		const v = this.view;
		const k = this.zoom;
		const { narrow } = this;
		box.style.height = narrow ? `${this.tall}px` : "";
		root.style.height = this.isScrollable ? `${this.tall}px` : "";
		this.world.style.width = narrow ? `${this.wide}px` : "";
		const W = narrow ? this.wide : root.clientWidth;
		const H = narrow || this.isScrollable ? this.tall : box.clientHeight;
		page.style.transform = `translate(${v.x}px,${v.y}px) scale(${v.s})`;
		const moving = this.raf !== 0;
		root.style.setProperty("--k", k.toFixed(3));
		root.style.setProperty("--iso", this.iso.toFixed(3));
		root.style.setProperty("--sub", this.sub.toFixed(3));
		root.style.setProperty("--part", this.part.toFixed(3));
		root.toggleAttribute("data-moving", moving);
		root.toggleAttribute("data-nesting", this.nest !== null);
		const over = this.crosses(this.spotlight, this.spotOut, this.spotPad / v.s);
		root.toggleAttribute("data-crosses", over);
		root.toggleAttribute(
			"data-close",
			(!moving || this.nest !== null) &&
				this.open &&
				this.zoom > 0.99 &&
				this.allowDomMarks,
		);
		root.toggleAttribute("data-isolating", moving && this.iso > 0.001);
		root.toggleAttribute("data-iso-deep", moving && this.iso > 0.85);

		const hot = this.partOf(this.hot)?.rect;
		const rect = this.spotlight ? this.partOf(this.spotlight)?.rect : hot;
		if (this.nest) this.drawNest(this.nest, v, W, H);
		else if (rect) {
			const a = toScreen(rect, v);
			const gap = this.spotlight
				? mix(rect.x < 2 ? -1 : 4, this.spotPad, k)
				: 4;
			const corner =
				this.spotlight && this.spotFrame !== null
					? mix(14, this.spotFrame * v.s, k)
					: undefined;
			const hole =
				holePath(W, H + 2, a, gap, corner) +
				this.second(rect, v) +
				(this.spotlight
					? ""
					: this.floats(this.targets.get(this.hot ?? ""), v));
			this.el(".pl-ink > .pl-mask")?.setAttribute("d", hole);
			this.el(".pl-ink > .pl-grid")?.setAttribute("d", hole);
			if (this.spotlight) {
				// Covers what is next to the part inside its outline.
				this.el(".pl-ink > .pl-mat")?.setAttribute(
					"d",
					over
						? boxPath(a, gap) + this.cutOut(a, v)
						: matPath(a, gap, 6 + this.spotOut * v.s),
				);
				this.grid(v, this.rest);
			}
			this.outline(this.el(".pl-ink > .pl-ring:not(.also)"), a, gap);
			if (narrow) this.tag(this.el(".pl-tag:not(.also)"), a);
		}
		const also = this.also ? this.targets.get(this.also)?.rect : undefined;
		if (also) {
			const a = toScreen(also, v);
			this.outline(this.el(".pl-ink > .pl-ring.also"), a, 4);
			if (narrow) this.tag(this.el(".pl-tag.also"), a);
		}

		root.querySelectorAll<HTMLElement>(".pl-blur").forEach((el, i) => {
			const slug = this.sharp[i];
			const path = slug && this.blurred(slug, v);
			if (path) el.style.clipPath = `path(evenodd, "${path}")`;
		});

		for (const { node, at } of this.pins)
			node.style.transform = `translate(${at.x * v.s + v.x + at.dx}px,${at.y * v.s + v.y + at.dy}px) translate(-50%,-50%)`;
		if (narrow) return;
		if (this.open) {
			const own = this.partOf(this.focus)?.rect;
			const there = this.nest !== null || this.spotlight === this.focus;
			if (own && there && this.sub > 0.001)
				this.place("sub", toScreen(own, v), this.pad, v);
		} else if (this.part > 0.001) {
			// The names wait where the whole page will be, and fade in.
			const { offsetWidth: w, offsetHeight: h } = page;
			const rest = this.goal();
			this.place("part", toScreen({ x: 0, y: 0, w, h }, rest), 0, rest);
		}
	}

	/** Place everything for the current state at once, without moving. */
	settle() {
		if (!this.drawn) return;
		cancelAnimationFrame(this.raf);
		this.raf = 0;
		if (!this.isScrollable) this.root.style.height = "";
		this.endNest();
		this.measure();
		this.applySpotlight(this.open ? this.focus : null);
		this.zoom = this.open ? 1 : 0;
		this.iso = this.open ? 1 : 0;
		this.sub = this.open ? 1 : 0;
		this.part = this.open ? 0 : 1;
		const { w, h, s, x, y } = this.goal();
		if (![s, x, y].every(Number.isFinite)) return;
		if (this.isScrollable) this.root.style.height = `${h}px`;
		this.top = this.offset;
		this.view = { s, x, y };
		if (this.open) this.rest = { s, x, y, h };
		this.tall = h;
		this.wide = w;
		if (this.narrow) this.box.style.height = `${h}px`;
		this.plan();
		this.cover();
		this.draw();
		if (!this.open) this.focus = null;
	}

	private get offset() {
		return this.root.getBoundingClientRect().top + window.scrollY;
	}

	/** Start over on `slug`, or on the whole page. */
	reset(slug: string | null) {
		this.focus = slug;
		this.open = Boolean(slug);
		if (!this.isScrollable) this.root.style.height = "";
		// Whatever was scrolled to, by hand or by the focus, was somewhere else.
		this.box.scrollTo(0, 0);
		this.settle();
		return this.show(this.labels());
	}

	/** Zoom to `slug`, or back out to the whole page. */
	go(slug: string | null) {
		if (!this.drawn) {
			if (!slug) this.onRest();
			return [];
		}
		const prevFocus = this.focus;
		const prevSpot = this.spotlight;
		const wasOpen = this.open;
		const oldScrollY = window.scrollY;
		const oldViewTop = this.top - oldScrollY;
		const prevTall = this.tall;
		const initial = {
			k: this.zoom,
			iso: this.iso,
			sub: this.sub,
			part: this.part,
		};
		const from = {
			...this.view,
			w: this.wide || this.root.clientWidth,
			h: this.tall || this.box.clientHeight,
		};

		this.open = Boolean(slug);
		this.focus = slug ?? prevFocus;
		if (reducedMotion()) {
			if (slug && !this.narrow && oldScrollY > 0) {
				window.scrollTo({ top: 0, behavior: "instant" });
			}
			const labels = this.reset(slug);
			if (!slug) this.onRest();
			return labels;
		}

		// Between a component and one inside it, which has to be in full view.
		const nested =
			wasOpen && slug && prevFocus && prevFocus !== slug && this.zoom > 0.99
				? outerOf(slug) === prevFocus
					? ([prevFocus, slug] as const)
					: outerOf(prevFocus) === slug
						? ([slug, prevFocus] as const)
						: null
				: null;
		if (this.nest && !nested) {
			this.endNest();
			this.applySpotlight(prevFocus);
		}
		const mode: TransitionMode = nested
			? "nest"
			: wasOpen && slug && prevFocus && prevFocus !== slug
				? "hop"
				: !wasOpen && slug
					? "open"
					: wasOpen && !slug
						? "close"
						: "settle";

		// Go on from what is in sight, if the drawing was scrolled sideways.
		from.x -= this.box.scrollLeft;
		this.box.scrollTo(0, 0);

		let closeTall: number | null = null;
		if (mode === "open" && !this.narrow) {
			this.root.style.height = "";
			if (oldScrollY > 0) window.scrollTo({ top: 0, behavior: "instant" });
			const newViewTop = this.root.getBoundingClientRect().top;
			this.top = newViewTop + window.scrollY;
			if (oldViewTop + prevTall > 0) {
				from.y += oldViewTop - newViewTop;
				this.view = { ...this.view, y: from.y };
			}
			this.measure();
		} else if (mode === "close" && !this.narrow) {
			this.measure();
			const wholeGoal = this.goal();
			if (this.isScrollable) {
				closeTall = wholeGoal.h;
				this.tall = wholeGoal.h;
				this.root.style.height = `${wholeGoal.h}px`;
				if (prevFocus) {
					const r = this.targets.get(prevFocus)?.rect;
					if (r) {
						const stageDocTop =
							this.root.getBoundingClientRect().top + window.scrollY;
						const centerDocY =
							stageDocTop + (r.y + r.h / 2) * wholeGoal.s + wholeGoal.y;
						const vh = window.innerHeight;
						if (centerDocY > vh - 120) {
							const scrollTarget = Math.max(
								0,
								Math.min(
									stageDocTop + wholeGoal.h - vh + 64,
									Math.round(centerDocY - vh * 0.52),
								),
							);
							window.scrollTo({ top: scrollTarget, behavior: "instant" });
						}
					}
				}
			}
			const newViewTop = this.root.getBoundingClientRect().top;
			this.top = newViewTop + window.scrollY;
			from.y += oldViewTop - newViewTop;
			this.view = { ...this.view, y: from.y };
		} else {
			if (!this.narrow) {
				const newViewTop = this.root.getBoundingClientRect().top;
				from.y += oldViewTop - newViewTop;
				this.top = newViewTop + window.scrollY;
			}
			this.measure();
		}
		if (nested) {
			this.startNest(...nested);
			this.sub = 0;
		} else if (mode === "hop") {
			// Keep the outgoing spotlight locked on A during exit; hide labels immediately
			// so the synchronous relabel() right after go() never flashes B on A's view.
			if (prevSpot ?? prevFocus) {
				this.spotlight = prevSpot ?? prevFocus;
			}
			this.sub = 0;
			this.part = 0;
		} else if (mode === "open") {
			this.applySpotlight(slug);
			this.sub = 0;
			this.iso = 0;
		}

		const fromRect =
			mode === "hop" ? this.partOf(this.spotlight)?.rect : undefined;
		const toRect = mode === "hop" ? this.partOf(slug)?.rect : undefined;
		const fromDeep = this.deep;
		const toDeep = nested?.[1] === slug ? 1 : 0;
		const end = this.partOf(nested?.[1] ?? this.focus)?.rect;
		const px = end ? end.x + end.w / 2 : this.page.offsetWidth / 2;
		const py = end ? end.y + end.h / 2 : this.page.offsetHeight / 2;
		const ms =
			mode === "hop"
				? fromRect && toRect
					? hopDuration(fromRect, toRect)
					: 640
				: mode === "nest"
					? toDeep
						? 620
						: 520
					: mode === "open"
						? 680
						: mode === "close"
							? this.near
								? 420
								: 540
							: 420;
		const start = performance.now();
		cancelAnimationFrame(this.raf);
		const frame = (now: number) => {
			const t = clamp01((now - start) / ms);
			const e = camEase(t);
			const to = this.goal();
			const ch =
				mode === "nest"
					? nestChannels(t)
					: transitionChannels(mode, t, initial, this.open);
			if (mode === "hop" && ch.phase === "enter" && this.spotlight !== slug)
				this.applySpotlight(slug);
			if (mode === "close" && ch.k <= 0.001 && this.spotlight !== null)
				this.applySpotlight(null);
			// When hopping, the grid is out of sight as it changes to the next part.
			if (this.open && this.spotlight === slug) this.rest = to;
			if (this.nest) {
				this.deep = mix(fromDeep, toDeep, e);
				this.nest.rest[toDeep] = to;
			}
			this.zoom = ch.k;
			this.iso = ch.iso;
			this.sub = ch.sub;
			this.part = ch.part;
			if (mode === "hop" && fromRect && toRect) {
				const whole = fitView(
					this.root.clientWidth,
					this.box.clientHeight,
					{ w: this.page.offsetWidth, h: this.page.offsetHeight },
					null,
				);
				const next = hopCamera(
					from,
					to,
					whole.s,
					fromRect,
					toRect,
					this.narrow,
					e,
				);
				this.view = { s: next.s, x: next.x, y: next.y };
				this.tall = next.h;
				this.wide = next.w;
			} else {
				const s = Math.exp(mix(Math.log(from.s), Math.log(to.s), e));
				const sx = mix(from.x + px * from.s, to.x + px * to.s, e);
				const sy = mix(from.y + py * from.s, to.y + py * to.s, e);
				this.view = { s, x: sx - px * s, y: sy - py * s };
				this.tall = closeTall ?? mix(from.h, to.h, e);
				this.wide = mix(from.w, to.w, e);
			}
			if (t < 1) {
				this.draw();
				this.raf = requestAnimationFrame(frame);
			} else {
				this.settle();
				if (this.open) this.tell();
				else this.onRest();
			}
		};
		this.raf = requestAnimationFrame(frame);
		this.draw();
		return this.show(this.labels());
	}

	/** The names in the DOM have changed: place them. */
	relabel() {
		if (!this.drawn) return;
		this.plan();
		this.draw();
	}

	/** Something may have changed size: the window, a font, or an open part. */
	refresh() {
		if (!this.drawn) return;
		if (this.raf) {
			this.measure();
			this.plan();
		} else this.settle();
		if (this.open) this.tell();
	}

	/** Pass it on if other parts can be seen now than the ones handed out. */
	private tell() {
		const labels = this.labels();
		if (nameOf(labels) !== this.shown) this.onParts(this.show(labels));
	}

	/** Keep up with the open part while something in it moves. */
	follow() {
		if (!this.open) return;
		const running = performance.now() < this.until;
		this.until = performance.now() + 420;
		if (running) return;
		const step = () => {
			this.refresh();
			if (this.open && performance.now() < this.until)
				this.trail = requestAnimationFrame(step);
			else this.until = 0;
		};
		cancelAnimationFrame(this.trail);
		this.trail = requestAnimationFrame(step);
	}
	private until = 0;
	private trail = 0;

	/** Notice whatever changes in the drawing, however that comes about. */
	watch() {
		const { page } = this;
		const seen = new MutationObserver((list) => {
			const other = (m: MutationRecord) =>
				m.type !== "attributes" ||
				(m.target !== page && !OURS.has(m.attributeName ?? ""));
			if (list.some(other)) this.follow();
		});
		seen.observe(page, {
			attributes: true,
			characterData: true,
			childList: true,
			subtree: true,
		});
		const follow = (e: Event) => {
			if (e instanceof TransitionEvent && STILL.test(e.propertyName)) return;
			this.follow();
		};
		const events = [
			"input",
			"scroll",
			"transitionrun",
			"transitionend",
			"animationend",
		];
		for (const name of events) page.addEventListener(name, follow, true);
		return () => {
			seen.disconnect();
			for (const name of events) page.removeEventListener(name, follow, true);
		};
	}

	/** Remember which labels were handed out, to notice when they change. */
	private show(labels: Label[]) {
		this.shown = nameOf(labels);
		return labels;
	}
	private shown = "";

	point(slug: string | null) {
		if (slug && slug !== this.hot) {
			this.front = 1 - this.front;
			this.sharp[this.front] = slug;
		}
		this.hot = slug;
		this.cover();
		this.draw();
		this.root.querySelectorAll<HTMLElement>(".pl-blur").forEach((el, i) => {
			el.toggleAttribute("data-on", Boolean(slug) && i === this.front);
			if (slug && i === this.front)
				el.style.setProperty("--under", this.under(slug) || "var(--pl-paper)");
		});
	}

	at(clientX: number, clientY: number, touch: boolean) {
		const b = this.world.getBoundingClientRect();
		const { x, y, s } = this.view;
		return partAt(
			this.targets.values(),
			{ x: (clientX - b.x - x) / s, y: (clientY - b.y - y) / s },
			touch ? 34 / s : 0,
		);
	}

	stop() {
		cancelAnimationFrame(this.raf);
		cancelAnimationFrame(this.trail);
		this.raf = 0;
		this.until = 0;
		this.root.removeAttribute("data-moving");
		this.root.removeAttribute("data-isolating");
		this.root.removeAttribute("data-iso-deep");
	}
}
