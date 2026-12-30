import {
	ArrowReloadHorizontalIcon,
	PauseIcon,
	PlayIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Link } from "@tanstack/react-router";
import * as React from "react";
import { BarGlass } from "@/components/site-glass";
import { Synonyms } from "@/components/synonyms";
import { splitAka } from "@/lib/words";
import "./motion-plate.css";
import {
	firstOf,
	itemFor,
	MOTION,
	type MotionKind,
	MotionPreview,
	progress,
	restart,
	scrub,
	usePlayback,
} from "./motion-preview";
import {
	CopyPrompt,
	MotionPrompt,
	type PromptUse,
	UseSwitch,
} from "./motion-prompt";

export { firstOf, type MotionKind, MotionPreview };

/** How long the pointer rests on a name before it counts as looking at it. */
const REST = 130;
/** The same, right after a click: the way to the copy button crosses names. */
const REST_AFTER_CLICK = 500;
/** Browsers cap how often the URL may change, so it follows with a delay. */
const URL_DELAY = 500;

const USE_LABELS = {
	page: "For a web page",
	video: "For a video or animation",
};

export function MotionPlate({
	kind,
	slug,
	onPick,
}: {
	kind: MotionKind;
	slug: string;
	/** Called with the shown item once the visitor settles on it. */
	onPick: (slug: string) => void;
}) {
	const set = MOTION[kind];
	const [shown, setShown] = React.useState(slug);
	const item = itemFor(kind, shown);
	const { paused, setPaused, slow, setSlow, rate } = usePlayback();
	const [use, setUse] = React.useState<PromptUse>("page");
	const root = React.useRef<HTMLDivElement>(null);
	const stage = React.useRef<HTMLDivElement>(null);
	const line = React.useRef<SVGGElement>(null);

	// The URL leads when it changes from outside: a link, or the back button.
	const sent = React.useRef(slug);
	React.useEffect(() => {
		if (slug === sent.current) return;
		sent.current = slug;
		setShown(slug);
	}, [slug]);

	const hover = React.useRef(0);
	const url = React.useRef(0);
	const clicked = React.useRef(false);
	React.useEffect(
		() => () => {
			window.clearTimeout(hover.current);
			window.clearTimeout(url.current);
		},
		[],
	);

	const show = (next: string, delay = URL_DELAY) => {
		window.clearTimeout(hover.current);
		window.clearTimeout(url.current);
		setShown(next);
		const here = window.location.href;
		url.current = window.setTimeout(() => {
			// Not if the visitor has left for another page in the meantime.
			if (next === sent.current || window.location.href !== here) return;
			sent.current = next;
			onPick(next);
		}, delay);
	};

	const onKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
		if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey)
			return;
		const from = (event.target as Element).closest<HTMLElement>(".mname");
		const names = [
			...(root.current?.querySelectorAll<HTMLElement>(".mname") ?? []),
		];
		if (!from) return;
		const at = names.indexOf(from);
		let to: HTMLElement | undefined;
		if (event.key === "ArrowDown") to = names[at + 1];
		else if (event.key === "ArrowUp") to = names[at - 1];
		else if (event.key === "Home") to = names[0];
		else if (event.key === "End") to = names[names.length - 1];
		else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
			// The name straight across, in the other margin.
			const mine = from.closest(".mcol") as HTMLElement;
			const side = event.key === "ArrowLeft" ? "left" : "right";
			if (mine.dataset.side !== side) {
				const y = from.getBoundingClientRect().y;
				const off = (el: Element) => Math.abs(el.getBoundingClientRect().y - y);
				to = names
					.filter((n) => !mine.contains(n))
					.sort((a, b) => off(a) - off(b))[0];
			}
		} else return;
		event.preventDefault();
		if (!to) return;
		to.focus();
		show(to.dataset.slug as string);
	};

	// One leader line, from the current name to the example.
	// biome-ignore lint/correctness/useExhaustiveDependencies: redraw when the word changes
	React.useLayoutEffect(() => {
		const el = root.current;
		if (!el) return;
		const draw = () => {
			const name = el.querySelector(".mname[aria-current]");
			if (!name || !stage.current || !line.current) return;
			const o = el.getBoundingClientRect();
			const n = name.getBoundingClientRect();
			const p = stage.current.getBoundingClientRect();
			const left = n.x < p.x;
			const y0 = n.y + n.height / 2 - o.y;
			const y1 = Math.max(p.y - o.y + 30, Math.min(p.bottom - o.y - 30, y0));
			const x0 = (left ? n.right : n.x) - o.x;
			const x1 = (left ? p.x + 24 : p.right - 24) - o.x;
			const bend = (left ? p.x - 18 : p.right + 18) - o.x;
			const d = `M${x0} ${y0}H${bend}V${y1}H${x1}`;
			for (const path of line.current.querySelectorAll("path"))
				path.setAttribute("d", d);
			const dot = line.current.querySelector("circle");
			dot?.setAttribute("cx", String(x1));
			dot?.setAttribute("cy", String(y1));
		};
		draw();
		document.fonts?.ready.then(draw);
		const ro = new ResizeObserver(draw);
		ro.observe(el);
		// The example stays in view while the names scroll past it.
		window.addEventListener("scroll", draw, { passive: true });
		return () => {
			ro.disconnect();
			window.removeEventListener("scroll", draw);
		};
	}, [item.slug, kind]);

	const column = (ids: string[], side: "left" | "right") => (
		<nav
			className="mcol"
			data-side={side}
			aria-label={`Names of ${kind}, ${side === "left" ? "first" : "second"} half`}
			onKeyDown={onKeyDown}
			onPointerLeave={() => {
				clicked.current = false;
			}}
		>
			{ids.map((id) => (
				<section key={id}>
					<h2>{set.categories.find((c) => c.id === id)?.name}</h2>
					<ul>
						{set.items
							.filter((i) => i.category === id)
							.map((i) => (
								<li key={i.slug}>
									<a
										href={`/?view=${kind}&item=${i.slug}`}
										className="mname"
										data-slug={i.slug}
										aria-current={i === item ? "true" : undefined}
										// One tab stop; the arrow keys do the rest.
										tabIndex={i === item ? 0 : -1}
										onPointerEnter={(e) => {
											window.clearTimeout(hover.current);
											if (e.pointerType !== "mouse" || i === item) return;
											hover.current = window.setTimeout(
												() => show(i.slug),
												clicked.current ? REST_AFTER_CLICK : REST,
											);
										}}
										onPointerLeave={() => window.clearTimeout(hover.current)}
										onClick={(e) => {
											if (e.metaKey || e.ctrlKey || e.shiftKey) return;
											e.preventDefault();
											clicked.current = true;
											show(i.slug, 0);
										}}
									>
										{i.name}
									</a>
								</li>
							))}
					</ul>
				</section>
			))}
		</nav>
	);

	return (
		<div ref={root} className="motion" data-kind={kind}>
			<div className="mmid">
				<div className="mstick">
					<BarGlass />
					<div className="mframe">
						<MotionPreview
							ref={stage}
							kind={kind}
							slug={item.slug}
							paused={paused}
							rate={rate}
							caption={false}
						/>
						<div className="mbar">
							<button type="button" onClick={() => setPaused(!paused)}>
								<HugeiconsIcon
									icon={paused ? PlayIcon : PauseIcon}
									size={18}
									strokeWidth={2.2}
								/>
								<span className="mlabel">{paused ? "Play" : "Pause"}</span>
							</button>
							{kind === "transitions" ? (
								<>
									<button
										type="button"
										onClick={() => {
											restart(stage.current);
											setPaused(false);
										}}
									>
										<HugeiconsIcon
											icon={ArrowReloadHorizontalIcon}
											size={18}
											strokeWidth={2.2}
										/>
										<span className="mlabel">Start over</span>
									</button>
									<Timeline
										key={item.slug}
										stage={stage}
										slug={item.slug}
										paused={paused}
										onScrub={() => setPaused(true)}
									/>
								</>
							) : null}
							<button
								type="button"
								className="mslow"
								aria-pressed={slow}
								onClick={() => setSlow(!slow)}
							>
								Slow<span className="mlabel"> motion</span>
							</button>
						</div>
					</div>
				</div>
				<div className="mdetail">
					<div className="mdetail-info mhead" aria-live="polite">
						<h2>{item.name}</h2>
						<Synonyms
							items={splitAka(item.aka)}
							variant="chips"
							className="maka"
						/>
						<p className="mdesc">{item.desc}</p>
						{item.how ? <p className="mhow">Built with {item.how}</p> : null}
					</div>
					<div className="mdetail-prompt">
						<MotionPrompt
							item={item}
							use={use}
							choice={
								item.pagePrompt ? (
									<UseSwitch
										legend={`Prompt for ${item.name}`}
										labels={USE_LABELS}
										use={use}
										onUse={setUse}
									/>
								) : null
							}
						>
							<CopyPrompt item={item} use={use} className="pbtn solid" />
						</MotionPrompt>
					</div>
				</div>
			</div>
			<div className="mall">
				<Link
					to={kind === "styles" ? "/styles" : "/transitions"}
					hash={item.slug === firstOf(kind) ? undefined : item.slug}
					className="pbtn"
				>
					See all {set.items.length} side by side
				</Link>
				<p className="mhint">Arrow keys move through the names</p>
			</div>
			{column(set.left, "left")}
			{column(set.right, "right")}
			<svg className="mink" aria-hidden="true">
				<g ref={line}>
					<path className="halo" />
					<path />
					<circle r="5" />
				</g>
			</svg>
		</div>
	);
}

/**
 * Where the transition is between its two views. It moves by itself while the
 * example plays, and dragging it shows any moment in between.
 */
function Timeline({
	stage,
	slug,
	paused,
	onScrub,
}: {
	stage: React.RefObject<HTMLDivElement | null>;
	slug: string;
	paused?: boolean;
	onScrub: () => void;
}) {
	const input = React.useRef<HTMLInputElement>(null);

	React.useEffect(() => {
		const el = input.current;
		if (!el) return;
		let frame = 0;
		const follow = () => {
			const at = progress(stage.current, slug);
			el.value = String(at);
			setTrack(el, at, paused);
			if (!paused) frame = requestAnimationFrame(follow);
		};
		follow();
		if (paused) return;

		// Nobody sees it move while it is scrolled away or in a hidden tab.
		let inView = true;
		const update = () => {
			cancelAnimationFrame(frame);
			if (inView && !document.hidden) follow();
		};
		const observer = new IntersectionObserver((entries) => {
			inView = entries[entries.length - 1].isIntersecting;
			update();
		});
		observer.observe(el);
		document.addEventListener("visibilitychange", update);
		return () => {
			cancelAnimationFrame(frame);
			observer.disconnect();
			document.removeEventListener("visibilitychange", update);
		};
	}, [stage, slug, paused]);

	return (
		<label className="mtime" data-at="before">
			<span>Before</span>
			<input
				ref={input}
				type="range"
				min={0}
				max={1}
				step={0.01}
				defaultValue={0}
				aria-label="Moment between the view before and the view after"
				onChange={(e) => {
					const at = Number(e.currentTarget.value);
					onScrub();
					scrub(stage.current, slug, at);
					setTrack(e.currentTarget, at, true);
				}}
			/>
			<span>After</span>
		</label>
	);
}

function setTrack(input: HTMLInputElement, at: number, paused?: boolean) {
	input.style.setProperty("--at", String(at));
	// A moving number would be read out without end.
	input.setAttribute(
		"aria-valuetext",
		paused ? `${Math.round(at * 100)}% of the way` : "Playing",
	);
	const label = input.parentElement as HTMLElement;
	const side = at < 0.5 ? "before" : "after";
	if (label.dataset.at !== side) label.dataset.at = side;
}
