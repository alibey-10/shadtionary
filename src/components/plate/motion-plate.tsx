import * as React from "react";
import { CopyButton } from "@/components/copy-button";
import { MotionControls, useSpeed } from "@/components/motion-controls";
import { PromptButton, promptsOf } from "@/components/prompt-button";
import { SayButton } from "@/components/say-button";
import { BarGlass } from "@/components/site-glass";
import { Synonyms } from "@/components/synonyms";
import { splitAka } from "@/lib/words";
import "@/components/lifted.css";
import { BrowserChrome } from "./browser-chrome";
import "./clay-rim.css";
import "./motion-plate.css";
import { copyOf, itemFor, MOTION, type MotionKind } from "@/lib/motion";
import { MotionPreview, usePlayback } from "./motion-preview";

/** How long the pointer rests on a name before it counts as looking at it. */
const REST = 130;
/** The same, right after a click: the way to the copy button crosses names. */
const REST_AFTER_CLICK = 500;
/** Browsers cap how often the URL may change, so it follows with a delay. */
const URL_DELAY = 500;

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
	const { paused, setPaused } = usePlayback();
	const root = React.useRef<HTMLDivElement>(null);
	const stage = React.useRef<HTMLDivElement>(null);
	const tempo = useSpeed(stage, item);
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
										href={`/${kind}/quick-view?item=${i.slug}`}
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
					{kind === "styles" ? (
						<div className="bw-fit">
							<div className="bw-window">
								<BrowserChrome name={item.name} />
								<MotionPreview ref={stage} kind={kind} slug={item.slug} />
							</div>
						</div>
					) : (
						<div className="clay-rim">
							<MotionPreview
								ref={stage}
								kind={kind}
								slug={item.slug}
								paused={paused}
								rate={tempo.rate}
							/>
						</div>
					)}
					{/* On a phone, where the names scroll past the picture. */}
					{kind === "transitions" ? (
						<div className="mbar">
							<h2 aria-live="polite">{item.name}</h2>
							<CopyButton text={copyOf(item)} className="pbtn solid">
								Copy<span className="sr-only"> the prompt for {item.name}</span>
							</CopyButton>
						</div>
					) : null}
				</div>
				{kind === "transitions" ? (
					<MotionControls
						stage={stage}
						item={item}
						paused={paused}
						setPaused={setPaused}
						tempo={tempo}
					/>
				) : null}
				<div className="mdetail lifted">
					<div className="mdetail-info mhead" aria-live="polite">
						{kind === "styles" ? (
							<div className="say-line">
								<h2>{item.name}</h2>
								{"\u00a0"}
								<SayButton slug={item.slug} name={item.name} onSwitch />
							</div>
						) : (
							<h2>{item.name}</h2>
						)}
						<Synonyms
							items={splitAka(item.aka)}
							variant="chips"
							className="maka"
						/>
						<p className="mdesc">{item.desc}</p>
						{item.how ? <p className="mhow">Built with {item.how}</p> : null}
					</div>
					{kind === "styles" ? (
						// A key, so that an open panel closes with the style it was of.
						<PromptButton key={item.slug} side="top" text={promptsOf(item)} />
					) : (
						<CopyButton text={copyOf(item)} className="pbtn solid">
							Copy prompt<span className="sr-only"> for {item.name}</span>
						</CopyButton>
					)}
				</div>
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
