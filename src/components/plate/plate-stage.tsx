import * as React from "react";
import { Arrow } from "@/components/arrow";
import { akaOf, type Part, partFor, plainName, titleOf } from "@/lib/words";
import { depthKey, outerOf, selectorOf, slugOf } from "./depth";
import { fitView, frameOf, holePath, type Label, PAD } from "./label-layout";
import { PlateCamera, reducedMotion } from "./plate-camera";
import { insideOf, type Scene } from "./scenes";
import "./plate.css";
import "./clay-rim.css";

/** How long a page is shown before zooming into a part of it, in ms. */
const LOOK_FIRST = 650;
/** A click this soon after opening a part is the second half of a double one. */
const TWICE = 240;
/** Between the lines of the grid around an open part, in px. */
const GRID = 24;

/** A round of the guessing game, as far as the drawing is concerned. */
export type Quiz = {
	/** The part to name. */
	ask: string | null;
	/** The part that was picked by mistake, to show where that is. */
	wrong: string | null;
	/** Whether a part's name may be shown. */
	named: (slug: string) => boolean;
};

const never = () => () => {};
/** True in the server's HTML and while React takes it over, then false. */
export const useServerHtml = () =>
	React.useSyncExternalStore(
		never,
		() => false,
		() => true,
	);

/**
 * Puts the page where it belongs before the first paint, ahead of React. The
 * names are placed later, when it is known how large they are.
 */
const placeEarly = (open: string | null) => `(()=>{
const r=document.currentScript.parentNode,v=r.querySelector(".pl-view"),p=r.querySelector(".pl-page"),
e=${open ? `p.querySelector('${selectorOf(open)}')` : "null"},W=r.clientWidth,a=p.getBoundingClientRect(),b=e&&e.getBoundingClientRect(),
c=e&&(${frameOf})(e),d=c!==null?0:W<860?${PAD.narrow}:${PAD.wide},
f=(${fitView})(W,e||r.hasAttribute("data-quiz")?v.clientHeight:0,{w:p.offsetWidth,h:p.offsetHeight},b&&{x:b.x-a.x,y:b.y-a.y,w:b.width,h:b.height},d);
if(W<860){v.style.height=f.h+"px";v.firstElementChild.style.width=f.w+"px"}else if(!e&&!r.hasAttribute("data-quiz")){r.style.height=f.h+"px"}
p.style.transform="translate("+f.x+"px,"+f.y+"px) scale("+f.s+")";
if(b){const q={x:(b.x-a.x)*f.s+f.x,y:(b.y-a.y)*f.s+f.y,w:b.width*f.s,h:b.height*f.s},g=r.querySelector(".pl-ring");
r.style.setProperty("--k",1);r.style.setProperty("--sub",1);r.style.setProperty("--part",0);r.style.setProperty("--iso",1);const h=(${holePath})(f.w,f.h+2,q,d,c===null?14:c*f.s);for(const m of r.querySelectorAll(".pl-mask,.pl-grid"))m.setAttribute("d",h);
if(c!==null)r.setAttribute("data-framed","");
g.setAttribute("x",q.x-d);g.setAttribute("y",q.y-d);g.setAttribute("width",q.w+d*2);g.setAttribute("height",q.h+d*2);g.setAttribute("rx",14)}
})()`;

function SceneView({ scene, onDraw }: { scene: Scene; onDraw: () => void }) {
	// Settled once, as switching from one to the other would start it over.
	const [View] = React.useState(() => scene.loaded ?? scene.Lazy);
	return (
		<>
			<View />
			<Drawn onDraw={onDraw} />
		</>
	);
}

function Drawn({ onDraw }: { onDraw: () => void }) {
	React.useLayoutEffect(onDraw, [onDraw]);
	return null;
}

/**
 * A page with every part named in the margins, like the labelled house in a
 * printed visual dictionary. Opening a part zooms into it and names its own
 * parts the same way.
 *
 * A Scene marks its parts with `data-p="<entry slug>"`, and the parts of those
 * with `data-s="<name in the entry's anatomy table>"`. Either may say where
 * its leader line lands with `data-ax`/`data-ay` (0..1 of its own size), and a
 * `data-s` may pick its margin with `data-side`. Numbered pins keep off what has
 * `data-clear`.
 *
 * From 860px wide it fills the height of its parent. Narrower than that it
 * takes the height it needs, with the names in a numbered list below.
 *
 * The line of a name that zooms in is solid and ends in a drop. Close up, that
 * is a part which is a component of its own (`inside` of the Scene, `data-in`
 * in its drawing); the lines of all others, which lead nowhere, are dashed.
 */
export function PlateStage({
	scene: wantedScene,
	open: wanted,
	onOpen,
	parts,
	drawn,
	lit = null,
	onUnlit,
	quiz = null,
	locked = false,
	onHotChange,
	children,
}: {
	scene: Scene;
	/** The part that is zoomed in, if any, as a word from `depthKey`. */
	open: string | null;
	/** Called with what to zoom in to, or null to go back up one level. */
	onOpen: (key: string | null) => void;
	/** Roles for the open part's own parts. */
	parts?: Part[];
	/**
	 * The names of the open part's parts in the drawing, if known beforehand:
	 * then they are in the server's HTML too, and nothing moves later.
	 */
	drawn?: string[];
	/** A part to point out on the whole page, until something else is. */
	lit?: string | null;
	onUnlit?: () => void;
	quiz?: Quiz | null;
	/** Always zoomed into `open`, for showing one part on its own. */
	locked?: boolean;
	/** The part pointed at on the whole page, or null; not while zoomed in or guessing. */
	onHotChange?: (slug: string | null) => void;
	/** Goes right below the drawing. */
	children?: React.ReactNode;
}) {
	// What is on screen runs behind what is asked for: another page has to load
	// first, and is then shown as a whole before zooming into a part of it.
	const [scene, setScene] = React.useState(wantedScene);
	const [looking, setLooking] = React.useState(false);
	const open = scene === wantedScene && !looking ? wanted : null;

	const [hover, setHover] = React.useState<string | null>(null);
	const [subs, setSubs] = React.useState<
		| {
				of: string;
				list: Label[];
				roles: Part[];
		  }
		| undefined
	>(() =>
		open && drawn?.length
			? {
					of: open,
					list: drawn.map((key) => ({ key, side: "left" })),
					roles: parts ?? [],
				}
			: undefined,
	);
	const [narrow, setNarrow] = React.useState(false);
	const [ready, setReady] = React.useState(false);
	/** Whose code runs: the server's HTML can be placed before React has it. */
	const [alive, setAlive] = React.useState<Scene>();
	const serverHtml = useServerHtml();
	const id = React.useId();

	const root = React.useRef<HTMLDivElement>(null);
	const camera = React.useRef<PlateCamera>(null);
	const openRef = React.useRef(open);
	const openedAt = React.useRef(0);

	// `subs` outlast `open` until the whole page is back: do not point at
	// anything before that, though the mouse may already be on something.
	const settled = !open && !subs;
	/** What a part of the open component opens, if it is one itself. */
	const into = (part: string) =>
		locked || !subs || outerOf(subs.of)
			? undefined
			: insideOf(scene, subs.of, part);
	/** The name pointed at close up, if it zooms in further. */
	const [hoverIn, setHoverIn] = React.useState<string | null>(null);
	const hotIn = hoverIn && subs?.of === open ? into(hoverIn) : undefined;
	const hot = quiz
		? quiz.ask
		: looking
			? wanted && (outerOf(wanted) ?? wanted)
			: settled
				? (hover ?? lit)
				: null;
	const wrong = quiz?.wrong ?? null;

	// Tell whoever shows more about it what is pointed at on the whole page.
	const pointed = open || wanted || quiz || locked ? null : hot;
	const tellHot = React.useEffectEvent((slug: string | null) =>
		onHotChange?.(slug),
	);
	React.useEffect(() => tellHot(pointed), [pointed]);
	React.useEffect(() => () => tellHot(null), []);

	// Kept with the names, which are still there for a moment after closing.
	const roles = React.useRef(parts);
	React.useLayoutEffect(() => {
		roles.current = parts;
	}, [parts]);
	const label = React.useCallback((list: Label[]) => {
		const of = openRef.current;
		if (of) setSubs({ of, list, roles: roles.current ?? [] });
	}, []);

	/** The page's code is here and drawn: place it. */
	const begin = React.useCallback(() => {
		const cam = camera.current;
		if (!cam?.drawn) return;
		setNarrow(cam.narrow);
		label(cam.reset(openRef.current));
		setReady(true);
	}, [label]);

	const onDraw = React.useCallback(() => {
		begin();
		setAlive(scene);
	}, [begin, scene]);

	React.useLayoutEffect(() => {
		if (!root.current) return;
		const cam = new PlateCamera(root.current);
		camera.current = cam;
		cam.onParts = label;
		cam.onRest = () => setSubs(undefined);
		begin();
		let live = true;
		document.fonts?.ready.then(() => live && cam.refresh());
		let lastW = root.current.clientWidth;
		let lastH = root.current.clientHeight;
		const ro = new ResizeObserver(() => {
			const el = root.current;
			if (!el) return;
			const w = el.clientWidth;
			const h = el.clientHeight;
			if (w === lastW && (h === lastH || cam.isScrollable)) return;
			lastW = w;
			lastH = h;
			setNarrow(cam.narrow);
			cam.refresh();
		});
		ro.observe(root.current);
		// The room around an open part takes its color from the drawing.
		const theme = new MutationObserver(() => cam.refresh());
		theme.observe(document.documentElement, { attributeFilter: ["class"] });
		return () => {
			live = false;
			ro.disconnect();
			theme.disconnect();
			cam.stop();
		};
	}, [begin, label]);

	// biome-ignore lint/correctness/useExhaustiveDependencies: each page has its own element
	React.useEffect(() => camera.current?.watch(), [scene]);

	const show = React.useEffectEvent(() => {
		setScene(wantedScene);
		setHover(null);
		setLooking(Boolean(wanted) && !locked && !reducedMotion());
	});
	React.useLayoutEffect(() => {
		if (scene === wantedScene) return;
		if (wantedScene.loaded) return show();
		let live = true;
		wantedScene.load().then(
			() => live && show(),
			// Let the page itself report what went wrong.
			() => live && show(),
		);
		return () => {
			live = false;
		};
	}, [scene, wantedScene]);

	// biome-ignore lint/correctness/useExhaustiveDependencies: starts again with each page
	React.useEffect(() => {
		if (!looking) return;
		const id = setTimeout(() => setLooking(false), LOOK_FIRST);
		return () => clearTimeout(id);
	}, [looking, scene, wanted]);

	// Runs after the page above it has been swapped, which starts by itself.
	const drawnScene = React.useRef(scene);
	React.useLayoutEffect(() => {
		const cam = camera.current;
		const same = drawnScene.current === scene;
		drawnScene.current = scene;
		if (openRef.current === open && same) return;
		openRef.current = open;
		openedAt.current = performance.now();
		if (!cam) return;
		if (locked || !same) {
			setSubs(undefined);
			return begin();
		}
		setHover(null);
		setHoverIn(null);
		label(cam.go(open));
	}, [scene, open, locked, begin, label]);

	const asking = Boolean(quiz?.ask);
	React.useLayoutEffect(() => {
		const cam = camera.current;
		if (!cam) return;
		// The bar above has another height with a question in it.
		const turned = cam.near !== asking;
		const moved = turned || (cam.narrow && asking && cam.hot !== hot);
		cam.near = asking;
		cam.also = wrong;
		cam.point(hot ?? (open && hotIn ? depthKey(hotIn, open) : null));
		if (moved && !openRef.current) cam.go(null);
	}, [hot, wrong, asking, open, hotIn]);

	// biome-ignore lint/correctness/useExhaustiveDependencies: names must exist before they can be placed
	React.useLayoutEffect(
		() => camera.current?.relabel(),
		[subs, narrow, scene, quiz],
	);

	// Defer scene DOM marks until after hydration commits so SSR attributes stay intact.
	React.useEffect(() => {
		camera.current?.setDomMarks(alive === scene);
	}, [alive, scene]);

	// Only the open part can be used; the rest of the page is a backdrop.
	const unused = React.useRef(new Set<Element>());
	React.useEffect(() => {
		const part = open && alive === scene ? camera.current?.element : null;
		const before = unused.current;
		const off = new Set<Element>();
		unused.current = off;
		for (
			let el: Element | null | undefined = part;
			el?.parentElement && !el.classList.contains("pl-page");
			el = el.parentElement
		) {
			for (const other of el.parentElement.children) {
				if (other === el) continue;
				if (before.has(other) || !other.hasAttribute("inert")) off.add(other);
			}
		}
		// Only what changes: to the drawings, this is how a visit starts, and one
		// level deeper is still the same visit.
		for (const el of before) if (!off.has(el)) el.removeAttribute("inert");
		for (const el of off) if (!before.has(el)) el.setAttribute("inert", "");
	}, [open, scene, alive]);
	React.useEffect(
		() => () => {
			for (const el of unused.current) el.removeAttribute("inert");
			unused.current = new Set();
		},
		[],
	);

	const onEscape = React.useEffectEvent((e: KeyboardEvent) => {
		if (e.key !== "Escape" || e.defaultPrevented) return;
		// Leave it to a search box or menu elsewhere, if that has the focus.
		const at = document.activeElement;
		if (at && at !== document.body && !at.closest("main")) return;
		if (document.querySelector(":popover-open")) return;
		if (wanted) onOpen(null);
		else onUnlit?.();
	});
	React.useEffect(() => {
		if (locked || !(wanted || lit)) return;
		window.addEventListener("keydown", onEscape);
		return () => window.removeEventListener("keydown", onEscape);
	}, [locked, wanted, lit]);

	/** Point at a part, which ends what was pointed out from the start. */
	const pointAt = (slug: string | null) => {
		if (slug !== hover) setHover(slug);
		if (slug && lit && slug !== lit) onUnlit?.();
	};

	const names: Label[] = locked
		? []
		: [
				...scene.left.map((key) => ({ key, side: "left" as const })),
				...scene.right.map((key) => ({ key, side: "right" as const })),
			];
	const lines = [
		...names.map((l) => ({ ...l, kind: "part" })),
		...(subs?.list ?? []).map((l) => ({ ...l, kind: "sub" })),
	];
	/** The open component, and it again as what has to stay in sight. */
	const it = open && selectorOf(open);
	const blank = (slug: string) => quiz && slug !== wrong && !quiz.named(slug);

	return (
		<div
			ref={root}
			className="stage plate"
			data-ready={ready ? "" : undefined}
			data-hot={hot ? "" : undefined}
			data-hot-in={hotIn ? "" : undefined}
			data-open={open ? "" : undefined}
			data-lit={hot && !quiz && !hover ? "" : undefined}
			data-quiz={quiz ? "" : undefined}
			data-locked={locked ? "" : undefined}
			suppressHydrationWarning
			onPointerMove={(e) => {
				if (open || quiz || locked || e.pointerType === "touch") return;
				if ((e.target as Element).closest(".pl-lb")) return;
				const at = camera.current?.at(e.clientX, e.clientY, false) ?? null;
				pointAt(at);
			}}
			onPointerLeave={() => setHover(null)}
		>
			<div className="pl-view" suppressHydrationWarning>
				<div className="pl-world" suppressHydrationWarning>
					{it ? (
						<style>{`.plate .pl-page ${it}{pointer-events:auto}.plate:not([data-close]):not([data-moving]) .pl-page [data-z]:not(${it}):not(:has(${it})){visibility:hidden}`}</style>
					) : null}
					{/* biome-ignore lint/a11y/noStaticElementInteractions: a shortcut for the mouse, every part is also a link */}
					<div
						role="presentation"
						className="pl-catch"
						data-over={hover ? "" : undefined}
						onClick={(e) => {
							if (locked || quiz || !ready) return;
							// The second click of a double one was meant to open it, too.
							const twice =
								e.detail > 1 || performance.now() - openedAt.current < TWICE;
							if (wanted) return twice ? undefined : onOpen(null);
							const touch =
								(e.nativeEvent as PointerEvent).pointerType === "touch";
							const slug = camera.current?.at(e.clientX, e.clientY, touch);
							if (slug) onOpen(slug);
							else onUnlit?.();
						}}
					/>
					<div
						key={scene.id}
						className="pl-page"
						inert={!open}
						data-nosnippet=""
						suppressHydrationWarning
					>
						<React.Suspense>
							<SceneView scene={scene} onDraw={onDraw} />
						</React.Suspense>
					</div>
					{/* Two, to take turns; see PlateCamera. */}
					<div className="pl-blur" aria-hidden="true" />
					<div className="pl-blur" aria-hidden="true" />
					<svg className="pl-ink" aria-hidden="true">
						<path
							className="pl-mask"
							fillRule="evenodd"
							suppressHydrationWarning
						/>
						{/* Where the camera comes to rest its lines are on whole pixels, as
						    they are here: the server's HTML needs no script for that. */}
						<defs>
							<pattern
								id={`${id}grid`}
								width={GRID}
								height={GRID}
								patternUnits="userSpaceOnUse"
							>
								<rect width={GRID} height={GRID} />
								<path d={`M0 .5H${GRID}M.5 0V${GRID}`} />
							</pattern>
							<linearGradient id={`${id}ends`} x2="0" y2="1">
								<stop offset="0" stopColor="#fff" stopOpacity="0" />
								<stop offset=".16" stopColor="#fff" />
								<stop offset=".84" stopColor="#fff" />
								<stop offset="1" stopColor="#fff" stopOpacity="0" />
							</linearGradient>
							<mask
								id={`${id}fade`}
								width="100%"
								height="100%"
								x="0"
								y="0"
								maskUnits="userSpaceOnUse"
							>
								<rect width="100%" height="100%" fill={`url(#${id}ends)`} />
							</mask>
						</defs>
						<path
							className="pl-grid"
							fillRule="evenodd"
							fill={`url(#${id}grid)`}
							mask={`url(#${id}fade)`}
							suppressHydrationWarning
						/>
						<path className="pl-mat" fillRule="evenodd" />
						{/* Under the lines, which end inside it. */}
						<rect className="pl-ring" suppressHydrationWarning />
						{wrong ? <rect className="pl-ring also" /> : null}
						<g className="pl-lds">
							{narrow
								? null
								: lines.map((l) => {
										const zooms = l.kind === "part" || Boolean(into(l.key));
										const flat = l.side === "top" || l.side === "bottom";
										const far = l.side === "right" || l.side === "bottom";
										const fill = `${id}${l.kind}${l.key.replace(/\W/g, "")}`;
										return (
											<g
												key={`${scene.id}${l.kind}${l.key}`}
												className={`pl-ld ${l.kind}`}
												data-line={`${l.kind}:${l.key}`}
												data-zooms={zooms ? "" : undefined}
												data-on={
													(
														l.kind === "part"
															? l.key === hot || l.key === wrong
															: hotIn && l.key === hoverIn
													)
														? ""
														: undefined
												}
											>
												<path className="pl-line" />
												{zooms ? (
													<>
														{/* From the color of the line to that of its end. */}
														<linearGradient
															id={fill}
															x1={!flat && far ? 1 : 0}
															x2={!flat && !far ? 1 : 0}
															y1={flat && far ? 1 : 0}
															y2={flat && !far ? 1 : 0}
														>
															<stop stopColor="var(--lead)" />
															<stop offset=".6" stopColor="var(--end)" />
														</linearGradient>
														<path
															className="pl-drop"
															style={
																{
																	"--drop": `url("#${fill}")`,
																} as React.CSSProperties
															}
														/>
													</>
												) : (
													<circle r="3.5" />
												)}
											</g>
										);
									})}
						</g>
					</svg>
					{narrow && !quiz && !open
						? names.map((l, i) => (
								<span
									key={`${scene.id}${l.key}`}
									className="pl-pin part"
									data-kind="part"
									data-key={l.key}
									data-on={l.key === hot ? "" : undefined}
									aria-hidden="true"
								>
									{i + 1}
								</span>
							))
						: null}
					{narrow
						? subs?.list.map((l, i) => (
								<span
									key={`${subs.of}${l.key}`}
									className="pl-pin"
									data-kind="sub"
									data-key={l.key}
									aria-hidden="true"
								>
									{i + 1}
								</span>
							))
						: null}
					<div className="pl-tag" data-on={hot && !quiz ? "" : undefined}>
						{hot && !quiz ? titleOf(hot) : null}
					</div>
					{wrong ? (
						<div className="pl-tag also" data-on="">
							{titleOf(wrong)}
						</div>
					) : null}
				</div>
			</div>
			{children}
			{serverHtml ? (
				<script
					suppressHydrationWarning
					// biome-ignore lint/security/noDangerouslySetInnerHtml: our own code, and `open` is a known slug
					dangerouslySetInnerHTML={{ __html: placeEarly(open) }}
				/>
			) : null}
			{names.length ? (
				<nav
					className="pl-lbs pl-names"
					aria-label="Parts of this page"
					inert={Boolean(open)}
					aria-hidden={quiz ? true : undefined}
				>
					<ul>
						{names.map((l, i) => (
							<li
								key={`${scene.id}${l.key}`}
								className="pl-lb part"
								data-kind="part"
								data-side={l.side}
								data-key={l.key}
								data-on={l.key === hot || l.key === wrong ? "" : undefined}
								data-blank={blank(l.key) ? "" : undefined}
								onPointerEnter={(e) =>
									e.pointerType !== "touch" && pointAt(l.key)
								}
							>
								{quiz ? (
									<span>{blank(l.key) ? "?" : titleOf(l.key)}</span>
								) : (
									<a
										href={`/content/${l.key}`}
										onFocus={(e) =>
											e.currentTarget.matches(":focus-visible") &&
											pointAt(l.key)
										}
										onBlur={() => setHover(null)}
										onClick={(e) => {
											if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
												return;
											e.preventDefault();
											onOpen(l.key);
										}}
									>
										<i className="pl-part-no" aria-hidden="true">
											{i + 1}
										</i>
										<span className="pl-part-name">{titleOf(l.key)}</span>
										{akaOf(l.key).length ? (
											<span className="pl-part-aka">
												<span className="sr-only">, also called </span>
												{akaOf(l.key).slice(0, 2).join(", ")}
											</span>
										) : null}
									</a>
								)}
							</li>
						))}
					</ul>
				</nav>
			) : null}
			{subs?.list.length ? (
				<div className="pl-lbs pl-subs" aria-hidden={open ? undefined : true}>
					<ul key={subs.of} aria-label={`Parts of ${titleOf(slugOf(subs.of))}`}>
						{subs.list.map((l, i) => {
							const slug = into(l.key);
							const name = <b>{plainName(l.key, titleOf(slugOf(subs.of)))}</b>;
							return (
								<li
									key={l.key}
									className="pl-lb sub"
									data-kind="sub"
									data-side={l.side}
									data-key={l.key}
									data-zooms={slug ? "" : undefined}
									data-on={slug && l.key === hoverIn ? "" : undefined}
									// Not when it comes to a mouse at rest, after zooming.
									onPointerMove={
										slug
											? (e) => e.pointerType !== "touch" && setHoverIn(l.key)
											: undefined
									}
									onPointerLeave={slug ? () => setHoverIn(null) : undefined}
								>
									<i aria-hidden="true">{i + 1}</i>
									<div>
										{slug ? (
											<a
												href={`/content/${slug}`}
												data-opens={slug}
												onFocus={(e) =>
													e.currentTarget.matches(":focus-visible") &&
													setHoverIn(l.key)
												}
												onBlur={() => setHoverIn(null)}
												onClick={(e) => {
													if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
														return;
													e.preventDefault();
													onOpen(depthKey(slug, subs.of));
												}}
											>
												{name}
											</a>
										) : (
											name
										)}
										<span>{partFor(subs.roles, l.key)?.role}</span>
									</div>
									{slug ? <Arrow /> : null}
								</li>
							);
						})}
					</ul>
				</div>
			) : null}
		</div>
	);
}
