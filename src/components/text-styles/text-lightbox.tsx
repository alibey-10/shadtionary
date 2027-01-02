import {
	ArrowLeft01Icon,
	ArrowRight01Icon,
	Cancel01Icon,
	Copy01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";
import { CopyButton } from "@/components/copy-button";
import { TextSample } from "@/components/text-styles/text-sample";
import textStyles from "@/contstants/text-styles.json";
import { quietFocus } from "@/lib/page-motion";
import "./text-lightbox.css";

const COUNT = textStyles.length;

/** From the cell to its large place and back, in ms. */
const OPEN = 460;
const CLOSE = 380;
const EASE = "cubic-bezier(0.3, 0.45, 0.15, 1)";

/**
 * From one drawing to the next, in widths of a drawing. Their frames overlap a
 * little: most words leave a tenth free at each side, and so the next one shows.
 */
const STEP = 0.9;
/** How fast the row comes to rest: a spring that never goes past its place. */
const STIFF = 15;
/** While an arrow key is held, one step in this many ms. */
const HELD = 120;
/** How much is left of the drawings at the sides. */
const SIDE = 0.26;

/** The row goes round, so a place in it can be any whole number. */
const styleAt = (place: number) =>
	textStyles[((place % COUNT) + COUNT) % COUNT];

const wantsCalm = () =>
	window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Holds the page still, with the room of its scrollbar kept free. */
function holdPage() {
	const html = document.documentElement;
	const { body } = document;
	const before = [html.style.overflow, body.style.paddingRight];
	const bar = window.innerWidth - html.clientWidth;
	html.style.overflow = "hidden";
	if (bar > 0) body.style.paddingRight = `${bar}px`;
	return () => {
		[html.style.overflow, body.style.paddingRight] = before;
	};
}

/** Brings a cell into view at once, if it is not. It happens behind the paper. */
function bringIntoView(cell: HTMLElement) {
	const { top, bottom, height } = cell.getBoundingClientRect();
	const header =
		document.querySelector(".sitehead")?.getBoundingClientRect().bottom ?? 0;
	const stuckBar =
		document.querySelector(".tbar[data-stuck]")?.getBoundingClientRect()
			.bottom ?? 0;
	const topEdge = Math.max(header, stuckBar);
	if (top >= topEdge && bottom <= window.innerHeight) return;
	const room = window.innerHeight - topEdge;
	window.scrollTo({
		top: window.scrollY + top - topEdge - Math.max(0, (room - height) / 2),
		behavior: "instant",
	});
}

/**
 * The text styles one by one, large, in a row that goes round. The drawing grows
 * out of its card and goes back into the card of the style that is shown last.
 *
 * It lies inside `.tsheet`, for the colors of the drawings. As a modal <dialog>
 * it is on top of everything all the same, and the page behind it is inert.
 */
export function TextLightbox({
	start,
	quick,
	text,
	onClosed,
}: {
	start: number;
	/** At once, for the keyboard. */
	quick: boolean;
	/** Custom preview text typed on /text, if any. */
	text?: string;
	onClosed: () => void;
}) {
	/** The place that is shown or on its way. The words follow it at once. */
	const [at, setAt] = React.useState(start);
	/** The place whose neighbors are drawn, two at each side. */
	const [seen, setSeen] = React.useState(start);
	/** While it grows out of its card, the drawing is the only one. */
	const [alone, setAlone] = React.useState(true);

	const dialog = React.useRef<HTMLDialogElement>(null);
	const stage = React.useRef<HTMLDivElement>(null);
	const track = React.useRef<HTMLDivElement>(null);
	const words = React.useRef<HTMLDivElement>(null);
	// Where the row is, in places. Outside React, as it changes in every frame.
	const row = React.useRef({
		x: start,
		speed: 0,
		goal: start,
		frame: 0,
		time: 0,
	});
	const drag = React.useRef<{
		id: number;
		fromX: number;
		fromY: number;
		x: number;
		goal: number;
		width: number;
		on: boolean;
		last: number;
		time: number;
	} | null>(null);
	const dragged = React.useRef(false);
	const lastStep = React.useRef(0);
	const flight = React.useRef({
		timer: 0,
		frame: 0,
		/** Sets off, when that still has to happen. */
		start: null as (() => void) | null,
		cell: null as HTMLElement | null,
		closing: false,
	});
	const release = React.useRef<(() => void) | null>(null);

	function paint() {
		const line = track.current;
		if (!line) return;
		const { x } = row.current;
		line.style.transform = `translate3d(${-x * STEP * 100}%, 0, 0)`;
		for (const slide of line.children as HTMLCollectionOf<HTMLElement>) {
			const away = Math.min(1, Math.abs(Number(slide.dataset.place) - x));
			slide.style.opacity = String(1 - away * (1 - SIDE));
		}
		// The first time a drawing is painted can take long, above all in Safari
		// with a filter. So while the row moves, only what is about to be seen.
		const near = Math.round(x);
		const still = !row.current.frame && !drag.current?.on;
		line.toggleAttribute("data-still", still);
		if (still) setSeen(near);
		else setSeen((was) => (Math.abs(x - was) > 1 ? near : was));
	}

	function rest() {
		cancelAnimationFrame(row.current.frame);
		row.current.frame = 0;
	}

	/** Lets the row run to its goal. A new goal on the way only bends its path. */
	function run() {
		const r = row.current;
		if (r.frame) return;
		if (wantsCalm()) {
			r.x = r.goal;
			r.speed = 0;
			paint();
			return;
		}
		r.time = performance.now();
		const tick = (now: number) => {
			const dt = Math.min(0.05, Math.max(0, now - r.time) / 1000);
			r.time = now;
			const off = r.x - r.goal;
			// Faster than this it would shoot past its place.
			const most = STIFF * Math.abs(off);
			if (r.speed * off < 0) r.speed = Math.max(-most, Math.min(most, r.speed));
			const c = r.speed + STIFF * off;
			const fade = Math.exp(-STIFF * dt);
			r.x = r.goal + (off + c * dt) * fade;
			r.speed = (r.speed - STIFF * c * dt) * fade;
			if (Math.abs(r.x - r.goal) < 0.0005 && Math.abs(r.speed) < 0.01) {
				r.x = r.goal;
				r.speed = 0;
				r.frame = 0;
			} else r.frame = requestAnimationFrame(tick);
			paint();
		};
		r.frame = requestAnimationFrame(tick);
	}

	/**
	 * Sets off once everything is painted in its first place. Otherwise a slow
	 * first frame would swallow half of the way.
	 */
	function afterPaint(setOff: () => void) {
		flight.current.frame = requestAnimationFrame(() => {
			flight.current.frame = requestAnimationFrame(setOff);
		});
	}

	function stopFlight() {
		clearTimeout(flight.current.timer);
		cancelAnimationFrame(flight.current.frame);
	}

	function goTo(place: number) {
		if (flight.current.closing) return;
		land();
		row.current.goal = place;
		setAt(place);
		run();
	}
	const go = (by: number) => goTo(row.current.goal + by);

	/** Shows the cell again and the row around the drawing. */
	function land() {
		stopFlight();
		flight.current.start?.();
		setAlone(false);
		flight.current.cell?.removeAttribute("data-away");
		flight.current.cell = null;
		dialog.current?.removeAttribute("data-flying");
	}

	/**
	 * The large drawing, and the transform that puts it over the one in its cell.
	 * Measured on what is around it, as the drawing itself may be on its way.
	 */
	function overCell(place: number) {
		const cell = document.getElementById(styleAt(place).slug);
		const small = cell?.querySelector("svg")?.getBoundingClientRect();
		const frame = track.current?.querySelector(
			`[data-place="${place}"] .tl-art`,
		);
		const art = frame?.firstElementChild as HTMLElement | undefined;
		const large = frame?.getBoundingClientRect();
		if (!cell || !small?.width || !large?.width || !art) return null;
		return {
			cell,
			art,
			transform: `translate(${small.left - large.left}px, ${small.top - large.top}px) scale(${small.width / large.width})`,
		};
	}

	function closed() {
		const back = document.getElementById(styleAt(row.current.goal).slug);
		stopFlight();
		dialog.current?.close();
		land();
		release.current?.();
		release.current = null;
		// Shown to those who use the keyboard. Firefox has to be told.
		back?.querySelector<HTMLElement>(".topen")?.focus({
			preventScroll: true,
			focusVisible: true,
			...quietFocus(),
		} as FocusOptions);
		onClosed();
	}

	function close(atOnce = false) {
		const box = dialog.current;
		// Asked twice, or a press on the page while it still closes: done.
		if (!box || flight.current.closing) {
			closed();
			return;
		}
		flight.current.closing = true;
		drag.current = null;
		rest();
		const { goal } = row.current;
		const cell = document.getElementById(styleAt(goal).slug);
		if (cell) bringIntoView(cell);
		if (atOnce || wantsCalm()) {
			closed();
			return;
		}
		land();
		const way = overCell(goal);
		box.dataset.flying = "";
		if (way) {
			way.cell.dataset.away = "";
			flight.current.cell = way.cell;
		}
		afterPaint(() => {
			delete box.dataset.on;
			if (way) {
				way.art.style.transition = `transform ${CLOSE}ms ${EASE}`;
				way.art.style.transform = way.transform;
			}
			flight.current.timer = window.setTimeout(closed, CLOSE);
		});
	}

	// biome-ignore lint/correctness/useExhaustiveDependencies: opens once
	React.useLayoutEffect(() => {
		const box = dialog.current;
		if (!box) return;
		flight.current.closing = false;
		release.current = holdPage();
		box.showModal();
		// Not on the first button: nothing in here comes before the drawing.
		box.focus({ preventScroll: true });
		const open = quick || wantsCalm() ? null : overCell(start);
		if (open) {
			box.dataset.flying = "";
			open.cell.dataset.away = "";
			flight.current.cell = open.cell;
			open.art.style.transform = open.transform;
			flight.current.start = () => {
				flight.current.start = null;
				open.art.style.transition = `transform ${OPEN}ms ${EASE}`;
				open.art.style.transform = "none";
				box.dataset.on = "";
			};
			afterPaint(() => {
				flight.current.start?.();
				flight.current.timer = window.setTimeout(land, OPEN);
			});
		} else {
			box.dataset.quick = "";
			box.dataset.on = "";
			land();
		}
		const { current: way } = flight;
		return () => {
			rest();
			clearTimeout(way.timer);
			cancelAnimationFrame(way.frame);
			way.cell?.removeAttribute("data-away");
			release.current?.();
			release.current = null;
			if (box.open) box.close();
		};
	}, []);

	// New drawings have to be in place before they are seen.
	React.useLayoutEffect(paint);

	function onKeyDown(e: React.KeyboardEvent<HTMLDialogElement>) {
		if (e.key === "Tab" && !e.altKey && !e.ctrlKey && !e.metaKey) {
			// Round the buttons, and not out of the window. Done here, as Safari by
			// default passes over buttons and would leave at once.
			const buttons = [...e.currentTarget.querySelectorAll("button")];
			const now = buttons.indexOf(document.activeElement as HTMLButtonElement);
			const next = e.shiftKey ? (now < 0 ? -1 : now - 1) : now + 1;
			buttons.at(next % buttons.length)?.focus();
			e.preventDefault();
			return;
		}
		if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
		// Only has an effect with large letters, when the words need more room.
		const down = { ArrowUp: -1, ArrowDown: 1 }[e.key];
		if (down) words.current?.scrollBy({ top: down * 60 });
		const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
		if (!by) return;
		e.preventDefault();
		// A held key walks through the row at a pace that the eye can follow.
		if (e.repeat && e.timeStamp - lastStep.current < HELD) return;
		lastStep.current = e.timeStamp;
		go(by);
	}

	function onPointerDown(e: React.PointerEvent) {
		dragged.current = false;
		if (!e.isPrimary || e.button !== 0 || flight.current.closing) return;
		drag.current = {
			id: e.pointerId,
			fromX: e.clientX,
			fromY: e.clientY,
			x: 0,
			goal: 0,
			width: 1,
			on: false,
			last: 0,
			time: 0,
		};
	}

	function onPointerMove(e: React.PointerEvent) {
		const d = drag.current;
		if (!d || d.id !== e.pointerId) return;
		const r = row.current;
		if (!d.on) {
			const dx = Math.abs(e.clientX - d.fromX);
			if (dx < 6 || dx < Math.abs(e.clientY - d.fromY)) return;
			// From here on it is a drag. It takes the row from where it is now.
			rest();
			land();
			d.on = dragged.current = true;
			d.fromX = e.clientX;
			d.x = d.last = r.x;
			d.goal = r.goal;
			d.width = (track.current?.offsetWidth || 1) * STEP;
			d.time = e.timeStamp;
			r.speed = 0;
			stage.current?.setPointerCapture?.(e.pointerId);
			stage.current?.setAttribute("data-drag", "");
		}
		r.x = d.x - (e.clientX - d.fromX) / d.width;
		const dt = (e.timeStamp - d.time) / 1000;
		if (dt > 0) {
			r.speed += ((r.x - d.last) / dt - r.speed) * Math.min(1, dt * 30);
			d.last = r.x;
			d.time = e.timeStamp;
		}
		paint();
	}

	function onPointerEnd(e: React.PointerEvent) {
		const d = drag.current;
		if (!d || d.id !== e.pointerId) return;
		drag.current = null;
		stage.current?.removeAttribute("data-drag");
		if (!d.on) return;
		const r = row.current;
		// The finger came to rest before it let go.
		if (e.timeStamp - d.time > 80) r.speed = 0;
		const flick = e.type === "pointercancel" ? 0 : r.speed * 0.25;
		const near = Math.round(r.x + Math.max(-0.5, Math.min(0.5, flick)));
		// A flick always goes on by one, also when it was short or the row was still
		// on its way from the flick before.
		if (flick > 0.3) goTo(Math.max(near, d.goal + 1));
		else if (flick < -0.3) goTo(Math.min(near, d.goal - 1));
		else goTo(near);
	}

	const style = styleAt(at);
	const number = ((at % COUNT) + COUNT) % COUNT;

	return (
		<dialog
			ref={dialog}
			className="tl"
			aria-label="Text styles, one by one"
			tabIndex={-1}
			onKeyDown={onKeyDown}
			onCancel={(e) => {
				e.preventDefault();
				close();
			}}
			// The browser may close it without asking, on a second Escape. That can
			// be on the way back, and then the card must not stay empty.
			onClose={(e) => {
				if (release.current && !e.currentTarget.open) closed();
			}}
			onPointerDownCapture={() => {
				if (flight.current.closing) closed();
			}}
		>
			<div className="tl-paper" />
			<div className="tl-bar tl-rest">
				<p className="tl-count" aria-hidden="true">
					<strong>{String(number + 1).padStart(2, "0")}</strong> / {COUNT}
				</p>
				<button
					type="button"
					className="pbtn ghost tl-icon"
					aria-label="Close"
					onClick={(e) => close(e.detail === 0)}
				>
					<HugeiconsIcon icon={Cancel01Icon} size={19} strokeWidth={2} />
				</button>
			</div>
			{/* biome-ignore lint/a11y/useKeyWithClickEvents: Escape and the arrow keys do the same */}
			{/* biome-ignore lint/a11y/noStaticElementInteractions: see above */}
			<div
				ref={stage}
				className="tl-stage"
				onPointerDown={onPointerDown}
				onPointerMove={onPointerMove}
				onPointerUp={onPointerEnd}
				onPointerCancel={onPointerEnd}
				onClick={(e) => {
					if (dragged.current) return;
					const slide = (e.target as Element).closest<HTMLElement>(".tl-slide");
					if (!slide) close();
					else if (Number(slide.dataset.place) !== at)
						goTo(Number(slide.dataset.place));
				}}
			>
				<div ref={track} className="tl-track">
					{(alone ? [0] : [-2, -1, 0, 1, 2]).map((by) => {
						const place = seen + by;
						return (
							<div
								key={place}
								className="tl-slide"
								data-place={place}
								data-now={place === at || undefined}
								data-far={Math.abs(by) === 2 ? by / 2 : undefined}
								style={{ left: `${place * STEP * 100}%` }}
							>
								<div className="tl-art">
									<TextSample slug={styleAt(place).slug} big text={text} />
								</div>
								<div className="tl-hit" />
							</div>
						);
					})}
				</div>
			</div>
			<div className="tl-foot tl-rest">
				<h2>{style.name}</h2>
				<button
					type="button"
					className="pbtn tl-icon tl-prev"
					aria-label="Previous text style"
					onClick={() => go(-1)}
				>
					<HugeiconsIcon icon={ArrowLeft01Icon} size={20} strokeWidth={2} />
				</button>
				<div ref={words} className="tl-words">
					<p>{style.prompt}</p>
				</div>
				<button
					type="button"
					className="pbtn tl-icon tl-next"
					aria-label="Next text style"
					onClick={() => go(1)}
				>
					<HugeiconsIcon icon={ArrowRight01Icon} size={20} strokeWidth={2} />
				</button>
				<CopyButton text={style.prompt} className="pbtn solid tl-copy">
					<span className="tcopy-label">
						<HugeiconsIcon
							icon={Copy01Icon}
							size={16}
							strokeWidth={2}
							aria-hidden="true"
						/>
						Copy prompt
					</span>
				</CopyButton>
			</div>
			<p className="sr-only" aria-live="polite">
				{style.name}, {number + 1} of {COUNT}
			</p>
		</dialog>
	);
}
