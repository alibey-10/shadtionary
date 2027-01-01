/** Geometry for the labelled page. No DOM in here, so it can be unit tested. */

export type Rect = { x: number; y: number; w: number; h: number };
export type Point = { x: number; y: number };
export type Side = "left" | "right" | "top" | "bottom";
export type Label = { key: string; side: Side };
/** Where the page sits in the stage. */
export type View = { x: number; y: number; s: number };

/** Room between a zoomed part and the outline that is drawn around it. */
export const PAD = { wide: 24, narrow: 14 };
/** Below this stage width the names go under the page and leader lines go. */
export const NARROW = 860;

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const mixRect = (a: Rect, b: Rect, t: number): Rect => ({
	x: mix(a.x, b.x, t),
	y: mix(a.y, b.y, t),
	w: mix(a.w, b.w, t),
	h: mix(a.h, b.h, t),
});
export const ease = (t: number) =>
	t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2;

export const toScreen = (r: Rect, v: View): Rect => ({
	x: r.x * v.s + v.x,
	y: r.y * v.s + v.y,
	w: r.w * v.s,
	h: r.h * v.s,
});

/**
 * The view that shows the whole page, or one part of it. `w` and `h` are the
 * size of the drawing: on narrow stages it is as high as it needs to be, and
 * long, thin parts are wider than the stage, to be scrolled sideways.
 *
 * Self-contained on purpose: its source is also inlined in the server's HTML
 * to place the page before the first paint (see PlateStage).
 */
export function fitView(
	W: number,
	H: number,
	page: { w: number; h: number },
	part: Rect | null,
	/** Between the part and its outline; none if it has a border of its own. */
	pad = 24,
	/** Whether there are names above/below and beside; worked out if left out. */
	rows?: boolean,
	cols?: boolean,
) {
	const mid = (w: number, h: number, s: number, r: Rect) => ({
		s,
		x: w / 2 - (r.x + r.w / 2) * s,
		y: h / 2 - (r.y + r.h / 2) * s,
		w,
		h,
		/** Whether names above and below leave it more room than beside. */
		flat: false,
	});
	if (W < 860) {
		if (!part) {
			const s = (W - 32) / page.w;
			return { s, x: 16, y: 2, w: W, h: page.h * s + 4, flat: false };
		}
		const room = 32 + pad * 2;
		const s = Math.max(
			Math.min((W - room) / part.w, 400 / part.h, 2.2),
			Math.min(0.62, 130 / part.h),
		);
		return mid(
			Math.max(W, part.w * s + room),
			Math.max(part.h * s + room, 130),
			s,
			part,
		);
	}
	if (!part) {
		// Holds the longest names; their width is limited in the stylesheet.
		const margin = Math.max(180, Math.min(214, W * 0.148));
		if (!H) {
			const s = Math.min(1.05, (W - margin * 2) / page.w);
			const h = Math.ceil(page.h * s + 24);
			return mid(W, h, s, { x: 0, y: 0, ...page });
		}
		const s = Math.min(
			(W - margin * 2) / page.w,
			Math.max(H - 20, 100) / page.h,
		);
		return mid(W, H, s, { x: 0, y: 0, ...page });
	}
	const col = Math.max(180, Math.min(320, W * 0.18));
	// Close enough to read its parts, not so close that it looks blown up.
	const max = Math.min(2.25, Math.max(1.85, W / 620));
	// What names beside it, names above and below it, or nothing takes up. In a
	// window that is hardly high enough for names, still show something.
	const beside = col * 2 + 50 + pad * 2;
	const above = 290 + pad * 2;
	const bare = 52 + pad * 2;
	const scale = (across: number, down: number) =>
		Math.min((W - across) / part.w, Math.max(H - down, 60) / part.h, max);
	const flat =
		part.w > part.h * 2.6 && scale(bare, above) * 1.3 >= scale(beside, bare);
	const s = scale(
		(cols ?? !flat) ? beside : bare,
		(rows ?? flat) ? above : bare,
	);
	return { ...mid(W, H, s, part), flat };
}

/** Everything but a rounded hole. Self-contained for the same reason. */
export function holePath(
	W: number,
	H: number,
	a: Rect,
	gap: number,
	corner = 14,
) {
	const x = a.x - gap;
	const y = a.y - gap;
	const w = a.w + gap * 2;
	const h = a.h + gap * 2;
	const r = Math.max(0, Math.min(corner, h / 2, w / 2));
	const arc = (dx: number, dy: number) => `a${r} ${r} 0 0 1 ${dx} ${dy}`;
	return `M0 0H${W}V${H}H0ZM${x + r} ${y}h${w - 2 * r}${arc(r, r)}v${h - 2 * r}${arc(-r, r)}h${2 * r - w}${arc(-r, -r)}v${2 * r - h}${arc(r, -r)}Z`;
}

/** A rounded box, with room around it. */
export const boxPath = (a: Rect, gap = 0, corner = 14) => {
	const hole = holePath(0, 0, a, gap, corner);
	return hole.slice(hole.indexOf("Z") + 1);
};

/** What two rectangles have in common; it has no size if that is nothing. */
export function common(a: Rect, b: Rect): Rect {
	const x = Math.max(a.x, b.x);
	const y = Math.max(a.y, b.y);
	return {
		x,
		y,
		w: Math.max(0, Math.min(a.x + a.w, b.x + b.w) - x),
		h: Math.max(0, Math.min(a.y + a.h, b.y + b.h) - y),
	};
}

/**
 * The strip between a part and its outline. It stays clear of the part, so that
 * round corners and focus rings are not cut off.
 */
export function matPath(a: Rect, gap: number, clear = 6) {
	const c = Math.min(clear, Math.max(0, gap));
	const w = a.w + c * 2;
	return `${holePath(0, 0, a, gap)}M${a.x - c} ${a.y - c}h${w}v${a.h + c * 2}h${-w}Z`;
}

/** The smallest rectangle that holds both. */
export function both(a: Rect, b: Rect): Rect {
	const x = Math.min(a.x, b.x);
	const y = Math.min(a.y, b.y);
	return {
		x,
		y,
		w: Math.max(a.x + a.w, b.x + b.w) - x,
		h: Math.max(a.y + a.h, b.y + b.h) - y,
	};
}

/** `a` without what the round corners of `outer` cut off where they meet. */
export function cornerPath(a: Rect, outer: Rect, corner: number) {
	// The border of the outer one may lie between the two.
	const near = (p: number, q: number) => Math.abs(p - q) < corner * 0.3;
	const left = near(a.x, outer.x);
	const top = near(a.y, outer.y);
	const right = near(a.x + a.w, outer.x + outer.w);
	const bottom = near(a.y + a.h, outer.y + outer.h);
	const most = Math.min(corner, a.w / 2, a.h / 2);
	const [tl, tr, br, bl] = [
		top && left,
		top && right,
		bottom && right,
		bottom && left,
	].map((meets) => (meets ? most : 0));
	const arc = (r: number, dx: number, dy: number) =>
		r ? `a${r} ${r} 0 0 1 ${dx * r} ${dy * r}` : "";
	return `M${a.x + tl} ${a.y}h${a.w - tl - tr}${arc(tr, 1, 1)}v${a.h - tr - br}${arc(br, -1, 1)}h${bl + br - a.w}${arc(bl, -1, -1)}v${tl + bl - a.h}${arc(tl, 1, -1)}Z`;
}

/**
 * The corner radius of a part that has a border on all sides, which then is its
 * outline; null if it needs one. Self-contained, like `fitView`.
 */
export function frameOf(el: Element) {
	const css = getComputedStyle(el);
	for (const side of ["top", "right", "bottom", "left"]) {
		const get = (name: string) =>
			css.getPropertyValue(`border-${side}-${name}`);
		if (!Number.parseFloat(get("width")) || get("style") === "none")
			return null;
		if (/^rgba\(.*, 0\)$|\/ 0\)$|^transparent$/.test(get("color"))) return null;
	}
	return Math.min(
		...["top-left", "top-right", "bottom-right", "bottom-left"].map(
			(at) =>
				Number.parseFloat(css.getPropertyValue(`border-${at}-radius`)) || 0,
		),
	);
}

/** How many of `texts` lie between a part and one side of `own`. */
export function between(r: Rect, own: Rect, side: Side, texts: Rect[]) {
	const midX = r.x + r.w / 2;
	const midY = r.y + r.h / 2;
	const way: Rect = {
		left: { x: own.x, y: midY - 1, w: r.x - own.x - 1, h: 2 },
		right: {
			x: r.x + r.w + 1,
			y: midY - 1,
			w: own.x + own.w - r.x - r.w - 1,
			h: 2,
		},
		top: { x: midX - 1, y: own.y, w: 2, h: r.y - own.y - 1 },
		bottom: {
			x: midX - 1,
			y: r.y + r.h + 1,
			w: 2,
			h: own.y + own.h - r.y - r.h - 1,
		},
	}[side];
	if (way.w <= 0 || way.h <= 0) return 0;
	return texts.filter((t) => overlaps(t, way)).length;
}

/** Push labels apart so none overlap, keeping each near its anchor. */
export function spread(
	items: { at: number; size: number }[],
	min: number,
	max: number,
) {
	const pos = items.map((i) => i.at - i.size / 2);
	for (let i = 0; i < pos.length; i++)
		pos[i] = Math.max(pos[i], i ? pos[i - 1] + items[i - 1].size : min);
	for (let i = pos.length - 1; i >= 0; i--)
		pos[i] = Math.min(
			pos[i],
			(i < pos.length - 1 ? pos[i + 1] : max) - items[i].size,
		);
	return pos;
}

/** Which side of a part to write each sub-part's name on. */
export function assignSides(
	own: Rect,
	parts: Map<string, Rect>,
	/** Above and below rather than beside. */
	flat: boolean,
	forced: Map<string, Side> = new Map(),
	/** How much writing a line from that side has to cross. */
	blocked: (r: Rect, side: Side) => number = () => 0,
): Label[] {
	const list = [...parts]
		.filter(([key]) => !forced.has(key))
		.map(([key, r]) => ({ key, r }));
	const out: Label[] = [...parts.keys()].flatMap((key) => {
		const side = forced.get(key);
		return side ? [{ key, side }] : [];
	});
	const count = { left: 0, right: 0, top: 0, bottom: 0 };
	for (const { side } of out) count[side]++;
	/** The nearer side first, unless its line would run through writing. */
	const clearer = <A extends Side, B extends Side>(
		r: Rect,
		/** How much nearer to `a` than to `b`, -1..1. */
		nearer: number,
		a: A,
		b: B,
	): [A | B, A | B] =>
		blocked(r, a) - blocked(r, b) < nearer * 4 ? [a, b] : [b, a];

	if (flat) {
		const mid = own.y + own.h / 2;
		const off = (r: Rect) => r.y + r.h / 2 - mid;
		list.sort((a, b) => Math.abs(off(b.r)) - Math.abs(off(a.r)));
		for (const { key, r } of list) {
			const [near, far] = clearer(r, (-2 * off(r)) / own.h, "top", "bottom");
			const side = count[near] > count[far] + 1 ? far : near;
			count[side]++;
			out.push({ key, side });
		}
		return out;
	}
	const gap = (r: Rect) => r.x - own.x - (own.x + own.w - r.x - r.w);
	list.sort((a, b) => Math.abs(gap(b.r)) - Math.abs(gap(a.r)));
	for (const { key, r } of list) {
		const [near, far] = clearer(r, -gap(r) / own.w, "left", "right");
		const free = Math.abs(gap(r)) < own.w * 0.12;
		const side = count[near] > count[far] + (free ? 0 : 2) ? far : near;
		count[side]++;
		out.push({ key, side });
	}
	return out;
}

/** With room around it on all sides. */
export const grow = (r: Rect, by: number): Rect => ({
	x: r.x - by,
	y: r.y - by,
	w: r.w + by * 2,
	h: r.h + by * 2,
});
const has = (r: Rect, p: Point) =>
	p.x > r.x && p.x < r.x + r.w && p.y > r.y && p.y < r.y + r.h;
export const overlaps = (a: Rect, b: Rect) =>
	a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
/** The area two rectangles have in common. */
const shared = (a: Rect, b: Rect) =>
	Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) *
	Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

/** Tried in turn, nearest to the middle first. */
const ALONG = [0.5, 0.4, 0.6, 0.3, 0.7, 0.2, 0.8, 0.12, 0.88];

/**
 * Where on a part its leader line lands: on the side it comes from, clear of
 * any writing and of smaller parts, crossing as little writing as it can.
 * Everything is in screen pixels.
 */
export function landing(
	r: Rect,
	side: Side,
	/** Where the line starts, along the axis it travels. */
	edge: number,
	texts: Rect[],
	/** Parts inside this one, which the dot must not seem to point at. */
	inner: Rect[],
	/** Where along the side to prefer, 0..1. */
	prefer = 0.5,
): Point {
	const beside = side === "left" || side === "right";
	const dir = side === "left" || side === "top" ? -1 : 1;
	const depth = beside ? r.w : r.h;
	const length = beside ? r.h : r.w;
	const start = beside
		? dir < 0
			? r.x
			: r.x + r.w
		: dir < 0
			? r.y
			: r.y + r.h;
	const small = depth < 90 || length < 90;
	// Outwards from the part's own edge. Never past the edge the line comes from.
	const room = Math.max(0, (edge - start) * dir);
	// A band across the whole page: the dot sits on the page's own outline.
	if (!room) {
		const along = (beside ? r.y : r.x) + length * prefer;
		return beside ? { x: edge, y: along } : { x: along, y: edge };
	}
	const outs = small ? [0, 6, -8] : [-9, -20, 6];
	let best: { p: Point; cost: number } | undefined;
	const spots = [prefer, ...ALONG.filter((f) => f !== prefer)];
	outs.forEach((out, i) => {
		const across = start + dir * Math.min(out, room);
		spots.forEach((f, j) => {
			const along = (beside ? r.y : r.x) + length * f;
			const p = beside ? { x: across, y: along } : { x: along, y: across };
			const near = grow({ ...p, w: 0, h: 0 }, 6);
			const from = Math.min(edge, across);
			const run = Math.abs(edge - across);
			const line = beside
				? { x: from, y: along - 1, w: run, h: 2 }
				: { x: along - 1, y: from, w: 2, h: run };
			const cost =
				(texts.some((t) => overlaps(t, near)) ? 60 : 0) +
				(inner.some((t) => has(grow(t, 8), p)) ? 45 : 0) +
				texts.filter((t) => overlaps(t, line)).length * 9 +
				// On an empty bit of a part, a dot seems to point at nothing.
				(small && !texts.some((t) => overlaps(t, grow(near, 14))) ? 12 : 0) +
				i * 7 +
				j;
			if (!best || cost < best.cost) best = { p, cost };
		});
	});
	return best?.p ?? { x: r.x, y: r.y };
}

/**
 * The end of a line that runs from `from` to `to`, swelling into a drop around
 * `to`. It starts as thin as nothing: its outline makes it as wide as the line.
 */
export function dropPath(from: Point, to: Point, r = 3.5, long = 18) {
	const far = Math.hypot(to.x - from.x, to.y - from.y) || 1;
	const tail = Math.min(long, far);
	const ux = (to.x - from.x) / far;
	const uy = (to.y - from.y) / far;
	/** `along` the line from its end, and `off` to one side of it. */
	const at = (along: number, off: number) =>
		`${(to.x + ux * along - uy * off).toFixed(2)} ${(to.y + uy * along + ux * off).toFixed(2)}`;
	// Where the neck meets the round end, and the way it runs there.
	const [cos, sin] = [0.5, 0.866];
	const [x, y] = [-r * cos, r * sin];
	const neck = (side: 1 | -1) => [
		at(-tail * 0.45, 0),
		at(x - r * sin, side * (y - r * cos)),
		at(x, side * y),
	];
	const [a, b, c] = neck(1);
	const [d, e, f] = neck(-1);
	return `M${at(-tail, 0)}C${a} ${b} ${c}A${r} ${r} 0 1 0 ${f}C${e} ${d} ${at(-tail, 0)}Z`;
}

/** How bright a computed color is, 0..1; null if it is see-through or unknown. */
export function brightness(color: string) {
	const [r, g, b, a = 1] = (color.match(/-?[\d.]+(?:e-?\d+)?/g) ?? []).map(
		Number,
	);
	const top = { rgb: 255, srgb: 1 }[
		/^(?:color\()?(s?rgb)/.exec(color)?.[1] ?? ""
	];
	if (!top || b === undefined || a < 0.5) return null;
	const [lr, lg, lb] = [r, g, b].map((v) => {
		const c = v / top;
		return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
	});
	return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
}

/** Whether a mark of brightness `a` would be lost on `b`. */
export const blends = (a: number, b: number) =>
	(Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) < 2;

/** Whether one part lies all the way around another. */
export const around = (outer: Rect, inner: Rect) =>
	shared(outer, inner) > inner.w * inner.h * 0.98;

/**
 * Where to put a numbered pin on a part: clear of writing, of other pins, and
 * above all of the other parts, which it would seem to be about.
 */
export function pinSpot(
	r: Rect,
	texts: Rect[],
	others: Rect[],
	taken: Point[],
	bounds: Rect,
	radius = 12,
): Point {
	const { x, y, w, h } = r;
	const midX = x + w / 2;
	const midY = y + h / 2;
	const o = radius + 1;
	const spots: Point[] = [
		{ x: x - o, y: midY },
		{ x, y },
		{ x: x + w + o, y: midY },
		{ x: x + w, y },
		{ x: midX, y: y - o },
		{ x: midX, y: y + h + o },
		{ x, y: y + h },
		{ x: x + w, y: y + h },
		{ x: x + w + o, y: y + h + o },
		{ x: x - o, y: y + h + o },
		{ x: x + w + o, y: y - o },
		{ x: x - o, y: y - o },
		...[0.25, 0.5, 0.75].flatMap((fy) =>
			[0.25, 0.5, 0.75].map((fx) => ({ x: x + w * fx, y: y + h * fy })),
		),
	];
	const cost = (p: Point, i: number) => {
		const box = grow({ ...p, w: 0, h: 0 }, radius);
		const out =
			box.x < bounds.x ||
			box.y < bounds.y ||
			box.x + box.w > bounds.x + bounds.w ||
			box.y + box.h > bounds.y + bounds.h;
		const hits = taken.filter(
			(t) => Math.hypot(t.x - p.x, t.y - p.y) < radius * 2 + 2,
		).length;
		// Covering the end of a word is not as bad as covering all of it.
		const covered = texts.reduce((sum, t) => sum + shared(t, box), 0);
		const wrong = others.reduce((sum, t) => sum + shared(t, box), 0);
		return (
			(out ? 200 : 0) +
			hits * 100 +
			(wrong ? 25 : 0) +
			(covered * 50 + wrong * 90) / (box.w * box.h) +
			i / 2
		);
	};
	return spots.reduce((a, b, i) =>
		cost(b, i) < cost(a, spots.indexOf(a)) ? b : a,
	);
}

/**
 * Where to put a numbered pin on a component of the whole page. That drawing is
 * too small to read, so a pin may cover something, but it has to be plain which
 * component it is on: in a corner of a large one, on an end of a flat one.
 */
export function pagePinSpot(
	{ x, y, w, h }: Rect,
	taken: Point[],
	bounds: Rect,
	radius = 11,
): Point {
	const xs = w < 60 ? [0, 1] : h < 40 ? [0, 1, 0.5] : [];
	const o = radius + 3;
	const spots: Point[] = xs.length
		? xs.map((f) => ({ x: x + w * f, y: y + h / 2 }))
		: [o, w - o, w / 2].flatMap((dx) =>
				[o, h - o, h / 2].map((dy) => ({ x: x + dx, y: y + dy })),
			);
	const inside = spots.map((p) => ({
		x: Math.max(bounds.x + radius, Math.min(bounds.x + bounds.w - radius, p.x)),
		y: Math.max(bounds.y + radius, Math.min(bounds.y + bounds.h - radius, p.y)),
	}));
	const room = (p: Point) =>
		Math.min(
			radius * 2 + 1,
			...taken.map((t) => Math.hypot(t.x - p.x, t.y - p.y)),
		);
	return inside.reduce((a, b) => (room(b) > room(a) ? b : a));
}

type Row = { at: number; size: number; x: number; y: number };

const cross = (a: Point, b: Point, c: Point, d: Point) => {
	const turn = (p: Point, q: Point, r: Point) =>
		(q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
	return turn(a, b, c) * turn(a, b, d) < 0 && turn(c, d, a) * turn(c, d, b) < 0;
};

/** Order the names along one side so that their leader lines do not cross. */
export function untangle<T extends Row>(
	rows: T[],
	min: number,
	max: number,
	/** Where the lines start, on the axis they travel. */
	edge: number,
	beside: boolean,
): T[] {
	const crossings = (list: T[]) => {
		const pos = spread(list, min, max);
		const from = list.map((row, i) => {
			const c = pos[i] + row.size / 2;
			return beside ? { x: edge, y: c } : { x: c, y: edge };
		});
		let n = 0;
		for (let i = 0; i < list.length; i++)
			for (let j = i + 1; j < list.length; j++)
				if (cross(from[i], list[i], from[j], list[j])) n++;
		return n;
	};
	let best = [...rows].sort((a, b) => a.at - b.at);
	let count = crossings(best);
	for (let pass = 0; count && pass < rows.length; pass++) {
		const before = count;
		for (let i = 0; i + 1 < best.length; i++) {
			const next = [...best];
			[next[i], next[i + 1]] = [next[i + 1], next[i]];
			const n = crossings(next);
			if (n < count) {
				best = next;
				count = n;
			}
		}
		if (count === before) break;
	}
	return best;
}

export type Target = { key: string; rect: Rect; z: number };

/**
 * The part at a point of the page: the one on top, then the smallest. `reach`
 * makes small parts easier to hit with a finger; it is their least size.
 */
export function partAt(targets: Iterable<Target>, p: Point, reach = 0) {
	let best: Target | undefined;
	let bestArea = 0;
	for (const t of targets) {
		const r: Rect = {
			x: t.rect.x - Math.max(0, reach - t.rect.w) / 2,
			y: t.rect.y - Math.max(0, reach - t.rect.h) / 2,
			w: Math.max(reach, t.rect.w),
			h: Math.max(reach, t.rect.h),
		};
		if (!has(r, p)) continue;
		// Between two small neighbours, the nearer one.
		const area =
			r.w * r.h +
			Math.hypot(t.rect.x + t.rect.w / 2 - p.x, t.rect.y + t.rect.h / 2 - p.y);
		if (!best || t.z > best.z || (t.z === best.z && area < bestArea)) {
			best = t;
			bestArea = area;
		}
	}
	return best?.key ?? null;
}
