import { Link } from "@tanstack/react-router";
import * as React from "react";
import { flushSync } from "react-dom";
import type { HomeSearch } from "./links";
import { center, PageFold } from "./page-index-fold";
import { reducedMotion } from "./plate-camera";
import { useServerHtml } from "./plate-stage";
import { SCENES, type Scene, SECTIONS } from "./scenes";
import "./page-index.css";

/** TanStack marks a link current if its search is a subset; match all of it. */
const EXACT = { exact: true, includeSearch: true, explicitUndefined: true };
/** A click this close to the last one is on what slid under a resting mouse. */
const SAME_SPOT = 5;
/** The pages of the section that is showing. */
const LINE = ".ix-row[data-on] .ix-pages";
/** Columns for the pages when it is open: a longer section takes a second line. */
const COLUMNS = 6;

/** The first page needs no address of its own. */
export const pageSearch = (scene: Scene): HomeSearch => ({
	page: scene === SCENES[0] ? undefined : scene.id,
});

const sceneAt = (id: string) => SCENES.find((s) => s.id === id) ?? SCENES[0];

/** The page last looked at in each section, for as long as the site is open. */
type Visited = Record<string, string>;
let visited: Visited = {};

type Spot = { x: number; y: number };
const near = (a: Spot, e: React.MouseEvent) =>
	Math.hypot(e.clientX - a.x, e.clientY - a.y) <= SAME_SPOT;

/** Up to five strokes for the lines of the index, the current one in color. */
function Mark({ at }: { at: number }) {
	const strokes = Math.min(SECTIONS.length, 5);
	const on = Math.round((at / (SECTIONS.length - 1)) * (strokes - 1));
	return (
		<span className="ix-mark" aria-hidden="true">
			{["a", "b", "c", "d", "e"].slice(0, strokes).map((key, i) => (
				<i key={key} data-on={i === on ? "" : undefined} />
			))}
		</span>
	);
}

/**
 * The pages of the Plate, one section at a time. The section's name unfolds the
 * other lines around it, like the index of a printed dictionary, and choosing a
 * page folds it again. PageFold moves it; the stylesheet has every resting place.
 */
export function PageIndex({ scene }: { scene: Scene }) {
	const [open, setOpen] = React.useState(false);
	const [shown, setShown] = React.useState(scene);
	// Folds in the same commit that changes the page. So the new drawing, which
	// takes a few frames to make, is ready before anything moves.
	if (shown !== scene) {
		setShown(scene);
		setOpen(false);
	}

	const current = SECTIONS.find((s) => scene.id in s.pages) ?? SECTIONS[0];
	const [last, setLast] = React.useState(visited);
	if (last[current.name] !== scene.id)
		setLast({ ...last, [current.name]: scene.id });
	React.useEffect(() => {
		visited = last;
	}, [last]);

	// Another line may slide under the resting mouse. Until that moves, nothing
	// lights up, and a second click only closes.
	const [rested, setRested] = React.useState<Spot | null>(null);
	if (rested && !open) setRested(null);

	const serverHtml = useServerHtml();
	const id = React.useId();
	const bar = React.useRef<HTMLElement>(null);
	const fold = React.useRef<PageFold>(null);
	/** The mouse asked for it, so it moves; the keyboard gets there at once. */
	const byMouse = React.useRef(false);
	/** The section's name was chosen, and is about to become another element. */
	const byName = React.useRef(false);

	React.useLayoutEffect(() => {
		const el = bar.current;
		if (!el) return;
		const own = new PageFold(el);
		fold.current = own;
		const rest = () => {
			own.rest();
			if (!el.hasAttribute("data-open")) center(el.querySelector(LINE));
		};
		rest();
		const ro = new ResizeObserver(rest);
		ro.observe(el.parentElement as HTMLElement);
		document.fonts?.addEventListener("loadingdone", rest);
		return () => {
			ro.disconnect();
			document.fonts?.removeEventListener("loadingdone", rest);
			own.rest();
		};
	}, []);

	const before = React.useRef({ open, scene });
	React.useLayoutEffect(() => {
		const was = before.current;
		before.current = { open, scene };
		const el = bar.current;
		if (!el || (was.open === open && was.scene === scene)) return;
		if (byMouse.current && !reducedMotion())
			fold.current?.go(
				was.open,
				el.querySelector(`[data-page="${was.scene.id}"]`),
			);
		else {
			fold.current?.jump();
			if (!open) center(el.querySelector(LINE));
		}
		if (byName.current)
			el.querySelector<HTMLElement>(`${LINE} [aria-current]`)?.focus({
				preventScroll: true,
				// No ring for the mouse.
				focusVisible: !byMouse.current,
			});
		byMouse.current = false;
		byName.current = false;
	}, [open, scene]);

	React.useEffect(() => {
		if (!open) return;
		const onDown = (e: PointerEvent) => {
			if (bar.current?.contains(e.target as Node)) return;
			byMouse.current = true;
			setOpen(false);
		};
		document.addEventListener("pointerdown", onDown);
		return () => document.removeEventListener("pointerdown", onDown);
	}, [open]);

	const pick = (e: React.MouseEvent, next: Scene, name = false) => {
		if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
		if (next === scene && !open) return;
		byMouse.current = e.detail > 0;
		byName.current = name;
		if (next === scene) setOpen(false);
	};

	const onKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
		if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
		const el = e.currentTarget;
		const at = e.target as Element;
		if (e.key === "Escape" && open) {
			e.preventDefault();
			flushSync(() => setOpen(false));
			el.querySelector<HTMLElement>(".ix-row[data-on] .ix-sec")?.focus();
			return;
		}
		const step = {
			ArrowLeft: [-1, 0],
			ArrowRight: [1, 0],
			ArrowUp: [0, -1],
			ArrowDown: [0, 1],
		}[e.key];
		if (!step) return;
		e.preventDefault();
		if (step[1] && !open) flushSync(() => setOpen(true));
		const rows = [...el.querySelectorAll(".ix-row")];
		const cells = (row: Element) => [
			...row.querySelectorAll<HTMLElement>(".ix-sec,.ix-pages a"),
		];
		const line = rows.findIndex((row) => row.contains(at));
		const place = cells(rows[line]).indexOf(at as HTMLElement);
		const to = cells(rows[(line + step[1] + rows.length) % rows.length]);
		to[step[1] ? Math.min(place, to.length - 1) : place + step[0]]?.focus();
	};

	return (
		<div
			className="ix-slot"
			style={{ "--ix-columns": COLUMNS } as React.CSSProperties}
		>
			<nav
				ref={bar}
				className="ix"
				aria-label="Example pages"
				data-open={open ? "" : undefined}
				data-rested={rested ? "" : undefined}
				onKeyDown={onKeyDown}
				onPointerMove={(e) => rested && !near(rested, e) && setRested(null)}
				onClickCapture={(e) => {
					if (!rested || !e.detail || !near(rested, e)) return;
					e.preventDefault();
					e.stopPropagation();
					byMouse.current = true;
					setOpen(false);
				}}
				onBlur={(e) => {
					if (
						open &&
						e.relatedTarget &&
						!e.currentTarget.contains(e.relatedTarget)
					)
						setOpen(false);
				}}
			>
				<div className="ix-view" onScroll={() => fold.current?.edges()}>
					<div className="ix-sheet" id={id}>
						{SECTIONS.map((section, i) => {
							const pages = Object.entries(section.pages);
							const back = sceneAt(last[section.name] ?? pages[0][0]);
							const name = (
								<>
									{section.name}
									<Mark at={i} />
								</>
							);
							return (
								<div
									key={section.name}
									className="ix-row"
									data-on={section === current ? "" : undefined}
								>
									{section === current ? (
										<button
											type="button"
											className="ix-sec"
											aria-expanded={open}
											aria-controls={id}
											aria-label={`${section.name}, section ${i + 1} of ${SECTIONS.length}`}
											onClick={(e) => {
												const mouse = e.detail > 0;
												byMouse.current = mouse;
												if (mouse && !open)
													setRested({ x: e.clientX, y: e.clientY });
												setOpen(!open);
											}}
										>
											{name}
										</button>
									) : (
										<Link
											className="ix-sec"
											to="/"
											search={pageSearch(back)}
											resetScroll={false}
											activeOptions={EXACT}
											onPointerEnter={() => back.load().catch(() => {})}
											onClick={(e) => pick(e, back, true)}
										>
											{name}
										</Link>
									)}
									<span className="ix-rule" />
									<ul className="ix-pages" aria-label={section.name}>
										{pages.map(([id, label]) => {
											const page = sceneAt(id);
											return (
												<li key={id} data-page={id}>
													{page === scene ? <span className="ix-tab" /> : null}
													<Link
														to="/"
														search={pageSearch(page)}
														resetScroll={false}
														activeOptions={EXACT}
														aria-current={page === scene ? "page" : undefined}
														onPointerEnter={() => page.load().catch(() => {})}
														onClick={(e) => pick(e, page)}
													>
														{label}
													</Link>
												</li>
											);
										})}
									</ul>
								</div>
							);
						})}
					</div>
				</div>
			</nav>
			{serverHtml ? (
				<script
					suppressHydrationWarning
					// biome-ignore lint/security/noDangerouslySetInnerHtml: our own code
					dangerouslySetInnerHTML={{
						// Once more with the right font, in which the words are wider.
						__html: `(c=>{const p=document.currentScript.parentNode.querySelector("${LINE}");c(p);document.fonts.ready.then(()=>c(p))})(${center})`,
					}}
				/>
			) : null}
		</div>
	);
}
