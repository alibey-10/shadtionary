/** Where the stylesheet gives the index its narrow layout. */
const NARROW = "(max-width: 999px)";
/** 90% there after 0.2s, and still after 0.4s. */
const STIFF = 19;

/** What turns a ratio into about as many px, to tell when it is at rest. */
const UNIT = { open: 200, spread: 100 } as const;
const zero = () => ({
	// The window: its size and place.
	w: 0,
	h: 0,
	x: 0,
	/** Where the lines behind it are. */
	y: 0,
	/** How open it is, from 0 to 1. */
	open: 0,
	/** How far the current line is from the bar (0) to its columns (1). */
	spread: 0,
	// How far the white tab is behind: in the bar, in the columns (across and
	// down), in width.
	bar: 0,
	column: 0,
	drop: 0,
	grow: 0,
});
type Motion = ReturnType<typeof zero>;
const KEYS = Object.keys(zero()) as (keyof Motion)[];

/** Where everything is at rest, which only the stylesheet decides. */
type Look = Pick<Motion, "w" | "h" | "x"> & {
	/** The words of the current section, from its corner. */
	words: Map<Element, { x: number; y: number; w: number }>;
	/** Between which edges its pages can be seen. */
	from: number;
	to: number;
};

/**
 * Brings the current page into view if its line is wider than the screen. The
 * server's HTML runs this too, so it can use nothing from outside.
 */
export const center = (pages: Element | null, smooth?: boolean) => {
	const page = pages?.querySelector(".ix-tab")?.parentElement;
	if (pages && page)
		pages.scrollTo({
			left: page.offsetLeft - (pages.clientWidth - page.offsetWidth) / 2,
			behavior: smooth ? "smooth" : "instant",
		});
};

/**
 * Folds and unfolds the page index. At rest the stylesheet alone places it, so
 * the server's HTML, a new font and another window size need nothing from here.
 * To move, it looks up both ends and goes from one to the other with one
 * critically damped spring: all parts share each frame, none overshoots, and a
 * click on the way carries the speed along. Like PlateCamera it writes to the
 * DOM directly, as it runs on every frame.
 */
export class PageFold {
	private now = zero();
	private speed = zero();
	private goal = zero();
	private raf = 0;
	private last = 0;
	/** The longest step in ms: after a late frame it catches up, but starts softly. */
	private most = 16;
	private ends?: { folded: Look; unfolded: Look };
	/** What glides from the bar to the columns, how far, and how much of it the
	 * bar shows: if its line is too long, some of it is scrolled out of sight. */
	private glide: { el: HTMLElement; x: number; y: number; seen: number }[] = [];

	constructor(private bar: HTMLElement) {}

	private el(selector: string) {
		return this.bar.querySelector(selector) as HTMLElement;
	}
	private get unfolding() {
		return this.bar.hasAttribute("data-moving");
	}

	/** Leaves it to the stylesheet. */
	private clear() {
		const { bar } = this;
		bar.removeAttribute("data-moving");
		for (const el of [bar, ...bar.querySelectorAll("[style]")])
			el.removeAttribute("style");
	}

	/** Be where it should be at once, without moving. */
	rest = () => {
		const { unfolding } = this;
		cancelAnimationFrame(this.raf);
		this.raf = 0;
		this.now = { ...this.goal };
		this.speed = zero();
		this.clear();
		if (unfolding && !this.bar.hasAttribute("data-open"))
			center(this.el(".ix-row[data-on] .ix-pages"));
		this.edges();
	};

	/** Get there at once, colors too: the keyboard should never have to wait. */
	jump() {
		this.rest();
		// Not the fades at the ends of a long line, which follow the scrolling.
		for (const change of this.bar.getAnimations({ subtree: true }))
			if (change.timeline === document.timeline) change.finish();
	}

	/** On a phone the open index may scroll: it fades only where there is more. */
	edges = () => {
		const view = this.el(".ix-view");
		if (!this.bar.hasAttribute("data-open")) return;
		const { scrollTop: up, scrollHeight, clientHeight } = view;
		const fade = (px: number) => `${Math.max(0, Math.min(28, px))}px`;
		view.style.setProperty("--up", fade(up));
		view.style.setProperty("--down", fade(scrollHeight - clientHeight - up));
	};

	private look(row: HTMLElement): Look {
		const bar = this.bar.getBoundingClientRect();
		const { left, top } = row.getBoundingClientRect();
		const pages = row.lastElementChild?.getBoundingClientRect() ?? bar;
		const slot = this.bar.parentElement as HTMLElement;
		return {
			w: bar.width,
			h: bar.height,
			x: bar.left - slot.getBoundingClientRect().left,
			words: new Map(
				[...row.querySelectorAll(".ix-mark,.ix-rule,li")].map((el) => {
					const r = el.getBoundingClientRect();
					return [el, { x: r.left - left, y: r.top - top, w: r.width }];
				}),
			),
			from: pages.left - left,
			to: pages.right - left,
		};
	}

	/**
	 * Goes to what the HTML says by now, from where it is.
	 * @param wasOpen whether it was unfolded before
	 * @param from the page that was the current one
	 */
	go(wasOpen: boolean, from: Element | null) {
		const { bar, now, goal } = this;
		const speed = this.speed;
		const open = bar.hasAttribute("data-open");
		const turned = open !== wasOpen;
		const narrow = matchMedia(NARROW).matches;
		const row = this.el(".ix-row[data-on]");
		const pages = this.el(".ix-row[data-on] .ix-pages");
		const tab = this.el(".ix-tab");
		const page = tab.parentElement as HTMLElement;
		const other = !row.contains(from);

		if (turned) {
			const { unfolding } = this;
			const view = this.el(".ix-view");
			const sheet = this.el(".ix-sheet");
			// Look at how it was first: then each color changes only once.
			bar.toggleAttribute("data-open", wasOpen);
			const scrolled = view.scrollTop;
			this.clear();
			if (unfolding && !wasOpen) center(pages);
			const before = this.look(row);
			const topBefore = row.offsetTop;
			bar.toggleAttribute("data-open", open);
			if (!open) center(pages);
			const after = this.look(row);
			const top = open ? row.offsetTop : topBefore;
			const tall = sheet.offsetHeight;
			const [folded, unfolded] = open ? [before, after] : [after, before];
			this.ends = { folded, unfolded };
			this.glide = narrow
				? []
				: [...unfolded.words].map(([el, to]) => {
						const { x, y, w } = folded.words.get(el) ?? to;
						const inside =
							Math.min(x + w, folded.to) - Math.max(x, folded.from);
						return {
							el: el as HTMLElement,
							x: x - to.x,
							y: y - to.y,
							seen: el.matches("li") ? Math.max(0, Math.min(1, inside / w)) : 1,
						};
					});

			const at = (is: boolean, { w, h, x }: Look) => ({
				w,
				h,
				x,
				y: is ? 0 : -top,
				open: Number(is),
				spread: Number(is),
			});
			if (!unfolding) {
				const start = at(wasOpen, before);
				Object.assign(now, start);
				for (const key in start) speed[key as keyof Motion] = 0;
			}
			Object.assign(goal, at(open, after));
			if (other) {
				now.spread = 1;
				speed.spread = 0;
			}

			bar.setAttribute("data-moving", "");
			this.paint();
			// Scrolling and sliding are one position: hand it from one to the other.
			view.scrollTop = open
				? Math.max(0, Math.min(top - 45, tall - after.h + 2))
				: 0;
			now.y += view.scrollTop - scrolled;
			if (narrow) pages.animate({ opacity: [0, 1] }, 220);
		} else if (!this.unfolding) {
			const here = this.look(row);
			this.ends = { folded: here, unfolded: here };
		}
		if (!open && !turned) center(pages, true);

		// The tab is where it belongs already, and catches up from where it was.
		if (other || (turned && narrow)) {
			for (const key of ["bar", "column", "drop", "grow"] as const)
				now[key] = speed[key] = 0;
			if (other) tab.animate({ opacity: [0, 1] }, 140);
		} else if (from && from !== page && this.ends) {
			const { folded, unfolded } = this.ends;
			const away = ({ words }: Look, key: "x" | "y" | "w") =>
				(words.get(from)?.[key] ?? 0) - (words.get(page)?.[key] ?? 0);
			now.bar += away(folded, "x");
			now.column += away(unfolded, "x");
			now.drop += away(unfolded, "y");
			now.grow += away(folded, "w");
		}

		this.paint();
		// Another drawing has to be painted first: start counting after that.
		if (this.raf) return;
		this.last = from === page ? performance.now() : 0;
		this.most = 16;
		this.raf = requestAnimationFrame(this.tick);
	}

	private tick = (t: number) => {
		const { now, goal } = this;
		const speed = this.speed;
		const dt =
			this.last && Math.min(Math.max(t - this.last, 4), this.most) / 1000;
		const e = Math.exp(-STIFF * dt);
		this.last = t;
		if (dt) this.most = 34;
		let busy = !dt;
		for (const key of KEYS) {
			const d = now[key] - goal[key];
			const c = (speed[key] + STIFF * d) * dt;
			const unit = key === "open" || key === "spread" ? UNIT[key] : 1;
			now[key] = goal[key] + (d + c) * e;
			speed[key] = (speed[key] - STIFF * c) * e;
			if (
				Math.abs(now[key] - goal[key]) * unit > 0.05 ||
				Math.abs(speed[key]) * unit > 2
			)
				busy = true;
		}
		if (!busy) return this.rest();
		this.paint();
		this.raf = requestAnimationFrame(this.tick);
	};

	private paint() {
		const { bar, now } = this;
		const tab = this.el(".ix-tab");
		if (now.bar || now.column || now.drop || now.grow) {
			const page = tab.parentElement as HTMLElement;
			const w = this.ends?.folded.words.get(page)?.w ?? 0;
			tab.style.width = `${w + now.grow}px`;
			tab.style.transform = `translate(${now.bar + (now.column - now.bar) * now.spread}px,${now.drop * now.spread}px)`;
		}
		if (!this.unfolding) return;
		bar.style.width = `${now.w}px`;
		bar.style.height = `${now.h}px`;
		bar.style.transform = `translate(${now.x}px,0)`;
		bar.style.borderRadius = `${12 + 4 * now.open}px`;
		this.el(".ix-sheet").style.transform =
			`translate(${4 * now.open - 4}px,${now.y}px)`;
		const back = 1 - now.spread;
		for (const { el, x, y, seen } of this.glide) {
			el.style.transform = `translate(${x * back}px,${y * back}px)`;
			if (seen < 1) el.style.opacity = `${1 - (1 - seen) * back}`;
		}
		// The name's own background goes along with the mark at its end.
		if (this.glide.length)
			this.el(".ix-row[data-on] .ix-sec").style.setProperty(
				"--in",
				`${-this.glide[0].x * back}px`,
			);
		else this.edges();
	}
}
