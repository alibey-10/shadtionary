import * as React from "react";
import { isRtlText, splitGraphemes } from "./text-layout";

export interface DeletedSlice {
	text: string;
	/** Inclusive start grapheme index inside previous normalized preview text. */
	start: number;
	/** Exclusive end grapheme index inside previous normalized preview text. */
	end: number;
}

export interface TextChange {
	seq: number;
	kind: "letter" | "chunk" | "delete" | "reset";
	/** Inclusive start grapheme index inside normalized preview text. */
	start: number;
	/** Exclusive end grapheme index inside normalized preview text. */
	end: number;
	/** Removed non-edge-space slice from previous text (for upward exit ghosts). */
	deleted?: DeletedSlice;
}

export interface LineRangeMatch {
	lineIndex: number;
	before: string;
	changed: string;
	after: string;
	/** UTF-16 code-unit index of `changed` across the `<text>` element. */
	utf16Offset: number;
}

export interface LineDeleteAnchor {
	lineIndex: number;
	/** UTF-16 code-unit index across the `<text>` element to anchor from. */
	utf16Anchor: number;
	placement: "before" | "at" | "after" | "after-space";
	/** Text on the anchored line before the ghost slot (used for fallback estX). */
	beforeText: string;
}

const EASE_ENTER = "cubic-bezier(0.18, 0.88, 0.26, 1)";
const EASE_EXIT = "cubic-bezier(0.22, 0.72, 0.35, 1)";

const clampNum = (v: number, min: number, max: number) =>
	Math.max(min, Math.min(max, v));

const enterTravel = (glyphH: number) => clampNum(glyphH * 0.4, 5, 15);
const exitTravel = (glyphH: number) => clampNum(glyphH * 0.42, 5, 16);

export function enterSlideKeyframes(travelPx: number): Keyframe[] {
	const t = Math.round(travelPx * 10) / 10;
	return [
		{ opacity: 0, transform: `translate3d(0, ${t}px, 0)` },
		{ opacity: 1, transform: "translate3d(0, 0, 0)" },
	];
}

export function exitSlideKeyframes(travelPx: number): Keyframe[] {
	const t = Math.round(travelPx * 10) / 10;
	return [
		{ opacity: 1, transform: "translate3d(0, 0, 0)" },
		{ opacity: 0, transform: `translate3d(0, -${t}px, 0)` },
	];
}

export const SOFT_ENTER_KEYFRAMES: Keyframe[] = [
	{ opacity: 0.45, transform: "translate3d(0, 6px, 0)" },
	{ opacity: 1, transform: "translate3d(0, 0, 0)" },
];

export const SOFT_EXIT_KEYFRAMES: Keyframe[] = [
	{ opacity: 0.6, transform: "translate3d(0, -4px, 0)" },
	{ opacity: 1, transform: "translate3d(0, 0, 0)" },
];

export const RESET_SETTLE_KEYFRAMES: Keyframe[] = [
	{
		opacity: 0.35,
		transform: "translate3d(0, 6px, 0)",
	},
	{
		opacity: 1,
		transform: "translate3d(0, 0, 0)",
	},
];

/**
 * Diffs two normalized preview strings in grapheme coordinates, returning the
 * smallest changed slice (and any removed slice) so only added, replaced, or
 * deleted letters animate.
 */
export function diffPreviewText(
	prev: string,
	next: string,
	seq: number,
): TextChange | null {
	if (prev === next) return null;
	if (prev !== "" && next === "") {
		return { seq, kind: "reset", start: 0, end: 0 };
	}

	const gPrev = splitGraphemes(prev);
	const gNext = splitGraphemes(next);
	const minLen = Math.min(gPrev.length, gNext.length);

	let prefix = 0;
	while (prefix < minLen && gPrev[prefix] === gNext[prefix]) {
		prefix++;
	}

	let suffix = 0;
	while (
		suffix < minLen - prefix &&
		gPrev[gPrev.length - 1 - suffix] === gNext[gNext.length - 1 - suffix]
	) {
		suffix++;
	}

	let start = prefix;
	let end = gNext.length - suffix;

	// Trim spaces at the edges of the changed slice so "Hello" -> "Hello w"
	// targets only "w".
	while (start < end && gNext[start] === " ") start++;
	while (end > start && gNext[end - 1] === " ") end--;

	let delStart = prefix;
	let delEnd = gPrev.length - suffix;
	while (delStart < delEnd && gPrev[delStart] === " ") delStart++;
	while (delEnd > delStart && gPrev[delEnd - 1] === " ") delEnd--;

	const deleted: DeletedSlice | undefined =
		delStart < delEnd
			? {
					text: gPrev.slice(delStart, delEnd).join(""),
					start: delStart,
					end: delEnd,
				}
			: undefined;

	if (start >= end) {
		return deleted
			? { seq, kind: "delete", start, end: start, deleted }
			: { seq, kind: "delete", start, end: start };
	}
	if (end - start === 1) {
		return deleted
			? { seq, kind: "letter", start, end, deleted }
			: { seq, kind: "letter", start, end };
	}
	return deleted
		? { seq, kind: "chunk", start, end, deleted }
		: { seq, kind: "chunk", start, end };
}

/**
 * Maps a grapheme slice `[start, end)` of `fullText` onto a single wrapped SVG
 * line, computing its UTF-16 offset across `<text>` for `getStartPositionOfChar`.
 * Returns `null` for RTL scripts, ranges over 12 graphemes, multi-line slices,
 * or casing transforms that changed grapheme count (e.g. `ß` -> `SS`).
 */
export function mapRangeToLines(
	fullText: string,
	lines: { text: string }[],
	start: number,
	end: number,
): LineRangeMatch | null {
	if (!fullText || lines.length === 0) return null;
	if (isRtlText(fullText)) return null;
	if (start < 0 || end <= start || end - start > 12) return null;

	const totalGraphemes = splitGraphemes(fullText);
	const lineGraphemes = lines.map((line) => splitGraphemes(line.text));
	const lineTotal = lineGraphemes.reduce((sum, g) => sum + g.length, 0);
	const lineBreaks = Math.max(0, lines.length - 1);

	// Allow single spaces turned into line wraps, and reject casing expansions.
	if (lineTotal > totalGraphemes.length) return null;
	if (totalGraphemes.length - lineTotal > lineBreaks) return null;

	let cursor = 0;
	let utf16Prev = 0;
	for (let li = 0; li < lines.length; li++) {
		const gs = lineGraphemes[li];
		const lineStart = cursor;
		const lineEnd = lineStart + gs.length;

		if (start >= lineStart && end <= lineEnd) {
			const relStart = start - lineStart;
			const relEnd = end - lineStart;
			const before = gs.slice(0, relStart).join("");
			const changed = gs.slice(relStart, relEnd).join("");
			const after = gs.slice(relEnd).join("");
			return {
				lineIndex: li,
				before,
				changed,
				after,
				utf16Offset: utf16Prev + before.length,
			};
		}

		utf16Prev += lines[li].text.length;
		cursor = lineEnd;
		// Advance past a single space that became this line break, if present.
		if (li < lineBreaks && totalGraphemes[cursor] === " ") {
			cursor++;
		}
	}

	return null;
}

/**
 * Maps the start grapheme index of a deleted slice onto an anchored LTR SVG line
 * so the ghost glyph can slide upward and fade out from where it used to sit.
 */
export function mapDeleteAnchorToLines(
	fullText: string,
	lines: { text: string }[],
	delStart: number,
): LineDeleteAnchor | null {
	if (!fullText || lines.length === 0) return null;
	if (isRtlText(fullText)) return null;
	if (delStart < 0) return null;

	const totalGraphemes = splitGraphemes(fullText);
	const lineGraphemes = lines.map((line) => splitGraphemes(line.text));
	const lineTotal = lineGraphemes.reduce((sum, g) => sum + g.length, 0);
	const lineBreaks = Math.max(0, lines.length - 1);

	if (lineTotal > totalGraphemes.length) return null;
	if (totalGraphemes.length - lineTotal > lineBreaks) return null;

	let cursor = 0;
	let utf16Prev = 0;
	for (let li = 0; li < lines.length; li++) {
		const gs = lineGraphemes[li];
		const lineStart = cursor;
		const lineEnd = lineStart + gs.length;

		if (delStart <= lineStart && li === 0) {
			return {
				lineIndex: 0,
				utf16Anchor: 0,
				placement: "before",
				beforeText: "",
			};
		}

		if (delStart > lineStart && delStart < lineEnd) {
			const beforeText = gs.slice(0, delStart - lineStart).join("");
			return {
				lineIndex: li,
				utf16Anchor: utf16Prev + beforeText.length,
				placement: "at",
				beforeText,
			};
		}

		if (delStart === lineStart && li > 0) {
			return {
				lineIndex: li,
				utf16Anchor: utf16Prev,
				placement: "before",
				beforeText: "",
			};
		}

		if (delStart === lineEnd) {
			const lineText = lines[li].text;
			const lastG = gs[gs.length - 1] ?? "";
			const lastOffset = Math.max(0, lineText.length - lastG.length);
			return {
				lineIndex: li,
				utf16Anchor: utf16Prev + lastOffset,
				placement: "after",
				beforeText: lineText,
			};
		}

		if (li === lines.length - 1 && delStart > lineEnd) {
			const lineText = lines[li].text;
			const lastG = gs[gs.length - 1] ?? "";
			const lastOffset = Math.max(0, lineText.length - lastG.length);
			return {
				lineIndex: li,
				utf16Anchor: utf16Prev + lastOffset,
				placement: "after-space",
				beforeText: `${lineText} `,
			};
		}

		utf16Prev += lines[li].text.length;
		cursor = lineEnd;
		if (li < lineBreaks && totalGraphemes[cursor] === " ") {
			cursor++;
		}
	}

	return null;
}

/**
 * Maps grapheme slice `[start, end)` in `fullText` to non-space tile indices
 * for per-character styles (Keycaps, Ransom Note, Bauhaus).
 */
export function mapRangeToNonSpace(
	fullText: string,
	start: number,
	end: number,
): [number, number] {
	const graphemes = splitGraphemes(fullText);
	let tileStart = 0;
	let tileEnd = 0;
	for (let i = 0; i < graphemes.length; i++) {
		if (graphemes[i] === " ") continue;
		if (i < start) tileStart++;
		if (i < end) tileEnd++;
	}
	return [tileStart, tileEnd];
}

const wantsCalm = () =>
	typeof window !== "undefined" &&
	typeof window.matchMedia === "function" &&
	window.matchMedia("(prefers-reduced-motion: reduce)").matches;

interface ActiveEntry {
	anim: Animation;
	restore: () => void;
}

interface PopPlan {
	popGroup: SVGGElement;
	hole: SVGTSpanElement;
	glyphText: SVGTextElement;
	x: number;
	y: number;
	h: number;
}

interface ExitPlan {
	exitGroup: SVGGElement;
	glyphText: SVGTextElement;
	x: number;
	y: number;
	h: number;
}

interface TilePlan {
	el: Element;
	h: number;
}

/**
 * Animates added/replaced letters sliding up from below and deleted letters
 * sliding up and fading out inside viewport-visible cards using WAAPI
 * `transform` + `opacity` only. Leaves already-typed letters still and
 * restores every SVG cleanly on completion or cancel.
 */
export function useCardTextMotion({
	gridRef,
	change,
	paused,
}: {
	gridRef: React.RefObject<HTMLOListElement | null>;
	change: TextChange | null;
	paused: boolean;
}): () => void {
	const lastSeqRef = React.useRef<number>(change?.seq ?? 0);
	const visibleRef = React.useRef<Set<number>>(new Set());
	const observedRef = React.useRef(false);
	const activeRef = React.useRef<Map<Element, ActiveEntry>>(new Map());

	const cancelAll = React.useCallback(() => {
		const entries = [...activeRef.current.values()];
		activeRef.current.clear();
		for (const entry of entries) {
			entry.anim.cancel();
			entry.restore();
		}
	}, []);

	React.useEffect(() => {
		const grid = gridRef.current;
		if (!grid || typeof IntersectionObserver === "undefined") return;
		const observer = new IntersectionObserver(
			(entries) => {
				observedRef.current = true;
				for (const entry of entries) {
					const idx = Number((entry.target as HTMLElement).dataset.idx);
					if (Number.isNaN(idx)) continue;
					if (entry.isIntersecting) visibleRef.current.add(idx);
					else visibleRef.current.delete(idx);
				}
			},
			{ threshold: 0.05, rootMargin: "-48px 0px 0px 0px" },
		);
		const cards = grid.querySelectorAll<HTMLElement>("li.tcard");
		for (const card of cards) observer.observe(card);
		return () => {
			observer.disconnect();
			cancelAll();
		};
	}, [gridRef, cancelAll]);

	React.useLayoutEffect(() => {
		if (!change || change.seq === lastSeqRef.current) return;
		lastSeqRef.current = change.seq;

		// Always clean up any previous mid-flight slide animations immediately.
		cancelAll();

		if (paused || wantsCalm()) return;
		if (
			typeof Element === "undefined" ||
			typeof Element.prototype.animate !== "function"
		) {
			return;
		}
		const grid = gridRef.current;
		if (!grid) return;

		const cards = grid.children as HTMLCollectionOf<HTMLElement>;
		const visible: number[] = [];

		if (observedRef.current) {
			for (const idx of visibleRef.current) {
				if (idx >= 0 && idx < cards.length) visible.push(idx);
			}
		} else {
			for (let i = 0; i < cards.length; i++) {
				const rect = cards[i].getBoundingClientRect();
				if (rect.top > window.innerHeight) break;
				if (rect.bottom > 48 && rect.top < window.innerHeight) {
					visible.push(i);
				}
			}
		}

		if (visible.length === 0) return;

		const isSettle =
			change.kind === "reset" ||
			(change.kind === "chunk" && change.end - change.start > 12);

		if (isSettle) {
			const cols = window.innerWidth < 1020 ? 2 : 4;
			let minRow = Number.POSITIVE_INFINITY;
			for (const idx of visible) {
				const r = Math.floor(idx / cols);
				if (r < minRow) minRow = r;
			}
			for (const idx of visible) {
				const sample = cards[idx]?.querySelector<HTMLElement>(".tsample");
				if (!sample) continue;
				const diag = Math.floor(idx / cols) - minRow + (idx % cols);
				const delay = change.kind === "reset" ? Math.min(diag * 12, 60) : 0;
				const anim = sample.animate(RESET_SETTLE_KEYFRAMES, {
					duration: 230,
					delay,
					easing: EASE_ENTER,
					fill: "backwards",
				});
				activeRef.current.set(sample, { anim, restore: () => {} });
				const cleanup = () => {
					if (activeRef.current.get(sample)?.anim === anim) {
						activeRef.current.delete(sample);
					}
				};
				anim.onfinish = cleanup;
				anim.oncancel = cleanup;
			}
			return;
		}

		// Batched Read Pass: measure glyph coordinates before mutating any DOM styles.
		const popPlans: PopPlan[] = [];
		const exitPlans: ExitPlan[] = [];
		const tiles: TilePlan[] = [];
		const exitTiles: TilePlan[] = [];
		const softs: Element[] = [];

		for (const idx of visible) {
			const svg = cards[idx]?.querySelector<SVGSVGElement>(".tsample svg");
			if (!svg) continue;

			const pairs = svg.querySelectorAll<SVGGElement>("[data-ch-pair]");
			for (const pair of pairs) {
				const baseText = pair.querySelector<SVGTextElement>("[data-ch-base]");
				if (!baseText) continue;

				const hole = pair.querySelector<SVGTSpanElement>("[data-ch-hole]");
				const popGroup = pair.querySelector<SVGGElement>("[data-ch-pop]");
				const glyphText = pair.querySelector<SVGTextElement>("[data-ch-glyph]");
				if (hole && popGroup && glyphText) {
					const estX = Number(popGroup.dataset.chX ?? "120");
					const estY = Number(popGroup.dataset.chY ?? "60");
					const estH = Number(popGroup.dataset.chH ?? "20");
					const utf16 = Number(hole.dataset.chUtf16 ?? "0");

					let x = estX;
					let y = estY;
					let h = estH;

					if (
						typeof baseText.getStartPositionOfChar === "function" &&
						typeof baseText.getExtentOfChar === "function"
					) {
						try {
							const startPos = baseText.getStartPositionOfChar(utf16);
							const startExt = baseText.getExtentOfChar(utf16);
							if (
								Number.isFinite(startPos.x) &&
								Number.isFinite(startPos.y) &&
								(startPos.x !== 0 || startPos.y !== 0)
							) {
								x = startPos.x;
								y = startPos.y;
								if (Number.isFinite(startExt.height) && startExt.height > 0) {
									h = startExt.height;
								}
							}
						} catch {
							// Fallback to precomputed data-ch-* estimates (e.g. inside <mask>).
						}
					}

					popPlans.push({ popGroup, hole, glyphText, x, y, h });
				}

				const exitGroup = pair.querySelector<SVGGElement>("[data-ch-exit]");
				const exitGlyph = pair.querySelector<SVGTextElement>(
					"[data-ch-exit-glyph]",
				);
				if (exitGroup && exitGlyph) {
					const estX = Number(exitGroup.dataset.chX ?? "120");
					const estY = Number(exitGroup.dataset.chY ?? "60");
					const estW = Number(exitGroup.dataset.chW ?? "12");
					const estH = Number(exitGroup.dataset.chH ?? "20");
					const anchorUtf16 = Number(exitGroup.dataset.chAnchor ?? "0");
					const placement = exitGroup.dataset.chPlacement ?? "after";

					let x = estX;
					let y = estY;
					let h = estH;

					if (
						typeof baseText.getStartPositionOfChar === "function" &&
						typeof baseText.getExtentOfChar === "function"
					) {
						try {
							const ext = baseText.getExtentOfChar(anchorUtf16);
							if (Number.isFinite(ext.height) && ext.height > 0) {
								h = ext.height;
							}
							if (placement === "after" || placement === "after-space") {
								const spaceGap =
									placement === "after-space" ? Math.max(2, h * 0.28) : 0;
								if (typeof baseText.getEndPositionOfChar === "function") {
									const endPos = baseText.getEndPositionOfChar(anchorUtf16);
									if (
										Number.isFinite(endPos.x) &&
										Number.isFinite(endPos.y) &&
										(endPos.x !== 0 || endPos.y !== 0)
									) {
										x = endPos.x + spaceGap;
										y = endPos.y;
									}
								} else if (
									Number.isFinite(ext.x) &&
									Number.isFinite(ext.width) &&
									(ext.x !== 0 || ext.y !== 0)
								) {
									const startPos = baseText.getStartPositionOfChar(anchorUtf16);
									x = ext.x + ext.width + spaceGap;
									if (Number.isFinite(startPos.y) && startPos.y !== 0) {
										y = startPos.y;
									}
								}
							} else {
								const startPos = baseText.getStartPositionOfChar(anchorUtf16);
								if (
									Number.isFinite(startPos.x) &&
									Number.isFinite(startPos.y) &&
									(startPos.x !== 0 || startPos.y !== 0)
								) {
									const isReplace = exitGroup.hasAttribute("data-ch-replace");
									x =
										placement === "before"
											? startPos.x - estW
											: isReplace
												? startPos.x
												: startPos.x - estW * 0.5;
									y = startPos.y;
								}
							}
						} catch {
							// Fallback to precomputed data-ch-* estimates (e.g. inside <mask>).
						}
					}

					exitPlans.push({ exitGroup, glyphText: exitGlyph, x, y, h });
				}
			}

			for (const tile of svg.querySelectorAll("[data-ch-tile]")) {
				const h = Number(tile.getAttribute("data-ch-h") ?? "24");
				tiles.push({ el: tile, h: Number.isFinite(h) && h > 0 ? h : 24 });
			}
			for (const tile of svg.querySelectorAll("[data-ch-exit-tile]")) {
				const h = Number(tile.getAttribute("data-ch-h") ?? "24");
				exitTiles.push({ el: tile, h: Number.isFinite(h) && h > 0 ? h : 24 });
			}
			for (const soft of svg.querySelectorAll("[data-ch-soft]")) {
				softs.push(soft);
			}
		}

		// Batched Write Pass: run compositor-only WAAPI animations.
		const enterDuration = change.kind === "letter" ? 260 : 280;
		for (const plan of popPlans) {
			const { popGroup, hole, glyphText, x, y, h } = plan;
			glyphText.setAttribute("x", String(x));
			glyphText.setAttribute("y", String(y));
			hole.style.fillOpacity = "0";
			hole.style.strokeOpacity = "0";
			hole.style.opacity = "0";
			popGroup.setAttribute("visibility", "visible");

			const restore = () => {
				hole.style.fillOpacity = "";
				hole.style.strokeOpacity = "";
				hole.style.opacity = "";
				popGroup.setAttribute("visibility", "hidden");
			};

			const anim = popGroup.animate(enterSlideKeyframes(enterTravel(h)), {
				duration: enterDuration,
				delay: 0,
				easing: EASE_ENTER,
				fill: "none",
			});
			activeRef.current.set(popGroup, { anim, restore });
			const cleanup = () => {
				if (activeRef.current.get(popGroup)?.anim === anim) {
					activeRef.current.delete(popGroup);
					restore();
				}
			};
			anim.onfinish = cleanup;
			anim.oncancel = cleanup;
		}

		for (const plan of exitPlans) {
			const { exitGroup, glyphText, x, y, h } = plan;
			glyphText.setAttribute("x", String(x));
			glyphText.setAttribute("y", String(y));
			exitGroup.setAttribute("visibility", "visible");

			const restore = () => {
				exitGroup.setAttribute("visibility", "hidden");
			};

			const anim = exitGroup.animate(exitSlideKeyframes(exitTravel(h)), {
				duration: 220,
				delay: 0,
				easing: EASE_EXIT,
				fill: "none",
			});
			activeRef.current.set(exitGroup, { anim, restore });
			const cleanup = () => {
				if (activeRef.current.get(exitGroup)?.anim === anim) {
					activeRef.current.delete(exitGroup);
					restore();
				}
			};
			anim.onfinish = cleanup;
			anim.oncancel = cleanup;
		}

		tiles.forEach(({ el, h }, idx) => {
			const anim = el.animate(enterSlideKeyframes(enterTravel(h)), {
				duration: enterDuration,
				delay: tiles.length === 1 ? 0 : Math.min(idx * 16, 64),
				easing: EASE_ENTER,
				fill: tiles.length === 1 ? "none" : "backwards",
			});
			activeRef.current.set(el, { anim, restore: () => {} });
			const cleanup = () => {
				if (activeRef.current.get(el)?.anim === anim) {
					activeRef.current.delete(el);
				}
			};
			anim.onfinish = cleanup;
			anim.oncancel = cleanup;
		});

		for (const { el, h } of exitTiles) {
			el.setAttribute("visibility", "visible");
			const restore = () => {
				el.setAttribute("visibility", "hidden");
			};
			const anim = el.animate(exitSlideKeyframes(exitTravel(h)), {
				duration: 220,
				delay: 0,
				easing: EASE_EXIT,
				fill: "none",
			});
			activeRef.current.set(el, { anim, restore });
			const cleanup = () => {
				if (activeRef.current.get(el)?.anim === anim) {
					activeRef.current.delete(el);
					restore();
				}
			};
			anim.onfinish = cleanup;
			anim.oncancel = cleanup;
		}

		const softFrames =
			change.kind === "delete" ? SOFT_EXIT_KEYFRAMES : SOFT_ENTER_KEYFRAMES;
		const softEase = change.kind === "delete" ? EASE_EXIT : EASE_ENTER;
		for (const soft of softs) {
			const anim = soft.animate(softFrames, {
				duration: 180,
				delay: 0,
				easing: softEase,
				fill: "none",
			});
			activeRef.current.set(soft, { anim, restore: () => {} });
			const cleanup = () => {
				if (activeRef.current.get(soft)?.anim === anim) {
					activeRef.current.delete(soft);
				}
			};
			anim.onfinish = cleanup;
			anim.oncancel = cleanup;
		}
	}, [change, paused, gridRef, cancelAll]);

	return cancelAll;
}
