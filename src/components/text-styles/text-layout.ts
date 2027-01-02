/** Maximum characters allowed in the custom preview text input. */
export const MAX_PREVIEW_TEXT = 100;

export interface FontSpec {
	family: string;
	weight: number;
	style?: "normal" | "italic";
	/** CSS font-stretch percentage (e.g. 80, 100, 125). */
	stretch?: number;
	/** Extra letter spacing in em units. */
	track?: number;
	/** Width factor used by the SSR/jsdom heuristic when Canvas 2D is absent. */
	widthScale?: number;
	/** Cap-height / ascent above baseline as a multiple of fontSize. */
	ascentRatio?: number;
	/** Descent below baseline as a multiple of fontSize. */
	descentRatio?: number;
	/** Line step multiplier as a multiple of fontSize. */
	lineHeight?: number;
	uppercase?: boolean;
}

export interface FitOptions {
	font: FontSpec;
	boxW: number;
	boxH: number;
	cx?: number;
	cy?: number;
	maxSize: number;
	minSize?: number;
	maxLines?: number;
	lineHeight?: number;
	fontRev?: number;
	/** Optional vertical alignment of the whole text block around cy. */
	valign?: "center" | "top" | "bottom";
}

export interface FittedLine {
	text: string;
	/** Baseline y coordinate in viewBox units. */
	y: number;
	/** Rendered line width in viewBox units. */
	width: number;
	/** Left x coordinate of the rendered line in viewBox units. */
	left: number;
}

export interface FittedLayout {
	text: string;
	lines: FittedLine[];
	fontSize: number;
	lineStep: number;
	rtl: boolean;
	ascent: number;
	descent: number;
	bounds: {
		left: number;
		right: number;
		top: number;
		bottom: number;
		width: number;
		height: number;
		cx: number;
		cy: number;
	};
}

export interface StyledSegment {
	kind: "word" | "image";
	text: string;
	line: number;
	x: number;
	y: number;
	width: number;
	height: number;
	role: "base" | "accent" | "muted";
	font?: FontSpec;
	fontSize: number;
	/** True when preceded by a space on the same line. */
	spaced: boolean;
}

export interface TileGridOptions {
	boxW: number;
	boxH: number;
	cx?: number;
	cy?: number;
	maxTile: number;
	minTile?: number;
	maxRows?: number;
	/** Gap between tiles as a fraction of tile size. */
	gapRatio?: number;
	/** Horizontal advance multiplier of tile height (1 = square tile). */
	aspect?: number;
	/** Row gap multiplier relative to gapRatio. */
	rowGapRatio?: number;
	uppercase?: boolean;
}

export interface TileCell {
	char: string;
	index: number;
	row: number;
	col: number;
	x: number;
	y: number;
	w: number;
	h: number;
	cx: number;
	cy: number;
}

export interface TileGridLayout {
	cells: TileCell[];
	rows: number;
	tileW: number;
	tileH: number;
	gapX: number;
	gapY: number;
	rtl: boolean;
	bounds: {
		left: number;
		right: number;
		top: number;
		bottom: number;
		width: number;
		height: number;
	};
}

const REF_SIZE = 100;
const MAX_WIDTH_CACHE = 2000;
const RTL_CHAR =
	/[\u0590-\u05FF\u0600-\u06FF\u0700-\u074F\u0750-\u077F\u0780-\u07BF\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
const LTR_CHAR = /[A-Za-z\u00C0-\u024F\u0370-\u03FF\u0400-\u052F]/;
const WIDE_CHAR =
	/[\u1100-\u115F\u2E80-\uA4CF\uAC00-\uD7A3\uF900-\uFAFF\uFE10-\uFE19\uFE30-\uFE6F\uFF00-\uFF60\uFFE0-\uFFE6\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
const BREAK_AFTER = /[/\-_.?&=]/;
const BREAKABLE_WORD = /[/_?&=.-]|[\u3040-\u9FFF\uAC00-\uD7AF]/;
const shouldSplitWord = (word: string) =>
	word.length > 16 || BREAKABLE_WORD.test(word);

const segmenter =
	typeof Intl !== "undefined" && typeof Intl.Segmenter === "function"
		? new Intl.Segmenter(undefined, { granularity: "grapheme" })
		: null;

/**
 * Replaces newlines and tabs with spaces and clamps to MAX_PREVIEW_TEXT without
 * tearing a UTF-16 surrogate pair. Preserves trailing and internal spaces so
 * editing mid-sentence never jumps.
 */
export function sanitizeInput(raw: string): string {
	const singleLine = raw.replace(/[\r\n\t]+/g, " ");
	if (singleLine.length <= MAX_PREVIEW_TEXT) return singleLine;
	const sliced = singleLine.slice(0, MAX_PREVIEW_TEXT);
	const lastCode = sliced.charCodeAt(sliced.length - 1);
	if (lastCode >= 0xd800 && lastCode <= 0xdbff) {
		return sliced.slice(0, MAX_PREVIEW_TEXT - 1);
	}
	return sliced;
}

/** Collapses internal whitespace and trims; empty string triggers static SVGs. */
export function normalizePreviewText(raw: string): string {
	return raw.trim().replace(/\s+/g, " ");
}

/** Splits text into user-perceived grapheme clusters. */
export function splitGraphemes(text: string): string[] {
	if (!text) return [];
	if (segmenter) {
		return Array.from(segmenter.segment(text), (part) => part.segment);
	}
	return Array.from(text);
}

/** First-strong directional check for RTL scripts (Arabic, Hebrew, etc.). */
export function isRtlText(text: string): boolean {
	for (const ch of splitGraphemes(text)) {
		if (RTL_CHAR.test(ch)) return true;
		if (LTR_CHAR.test(ch)) return false;
	}
	return false;
}

/** Formats text according to the style's casing rule. */
export function applyCase(text: string, font: FontSpec): string {
	return font.uppercase ? text.toUpperCase() : text;
}

function heuristicWidth100(text: string, font: FontSpec): number {
	const graphemes = splitGraphemes(text);
	let total = 0;
	for (const ch of graphemes) {
		if (ch === " ") total += 0.28;
		else if (WIDE_CHAR.test(ch)) total += 0.96;
		else if (/^[MWmw@%#&]$/.test(ch)) total += 0.92;
		else if (/^[ilIjtrf.,:;!'|()[\]]$/.test(ch)) total += 0.32;
		else if (/^[A-Z0-9]$/.test(ch)) total += 0.68;
		else if (RTL_CHAR.test(ch)) total += 0.56;
		else total += 0.55;
	}
	const stretchFactor = (font.stretch ?? 100) / 100;
	const scale = (font.widthScale ?? 1) * stretchFactor ** 0.72;
	const track = isRtlText(text)
		? 0
		: (font.track ?? 0) * Math.max(0, graphemes.length - 1);
	return (total * scale + track) * REF_SIZE;
}

let cachedCtx: CanvasRenderingContext2D | null | undefined;
let cachedFontRev = -1;
let supportsFontStretch: boolean | undefined;
const widthCache = new Map<string, number>();

function getMeasureContext(): CanvasRenderingContext2D | null {
	if (typeof document === "undefined") return null;
	if (cachedCtx !== undefined) return cachedCtx;
	try {
		const canvas = document.createElement("canvas");
		canvas.width = 4;
		canvas.height = 4;
		const ctx = canvas.getContext("2d");
		cachedCtx = ctx ?? null;
	} catch {
		cachedCtx = null;
	}
	return cachedCtx;
}

export function buildCanvasFont(font: FontSpec, size: number): string {
	const style = font.style === "italic" ? "italic " : "";
	return `${style}${font.weight} ${size}px ${font.family}`;
}

export function applyCanvasFont(
	ctx: CanvasRenderingContext2D,
	font: FontSpec,
	size: number,
): number {
	ctx.font = buildCanvasFont(font, size);
	const stretch = font.stretch ?? 100;
	if (stretch === 100) return 1;
	const target =
		stretch <= 85 ? "condensed" : stretch >= 115 ? "expanded" : "normal";
	const stretchCtx = ctx as CanvasRenderingContext2D & {
		fontStretch?: string;
	};
	if (supportsFontStretch === undefined) {
		try {
			if ("fontStretch" in stretchCtx) {
				stretchCtx.fontStretch = "condensed";
				supportsFontStretch = stretchCtx.fontStretch === "condensed";
				stretchCtx.fontStretch = "normal";
			} else {
				supportsFontStretch = false;
			}
		} catch {
			supportsFontStretch = false;
		}
	}
	if (supportsFontStretch) {
		stretchCtx.fontStretch = target;
		return 1;
	}
	return (stretch / 100) ** 0.72;
}

function measureWidth100(text: string, font: FontSpec, fontRev = 0): number {
	if (!text) return 0;
	if (fontRev !== cachedFontRev) {
		widthCache.clear();
		cachedFontRev = fontRev;
	}
	const key = `${font.family}|${font.weight}|${font.style ?? ""}|${font.stretch ?? 100}|${font.track ?? 0}|${font.widthScale ?? 1}|${text}`;
	const hit = widthCache.get(key);
	if (hit !== undefined) return hit;

	let width = 0;
	const ctx = getMeasureContext();
	if (ctx) {
		try {
			const stretchFallback = applyCanvasFont(ctx, font, REF_SIZE);
			const measured = ctx.measureText(text).width;
			if (Number.isFinite(measured) && measured > 0) {
				const graphemes = splitGraphemes(text).length;
				const track = isRtlText(text)
					? 0
					: (font.track ?? 0) * REF_SIZE * Math.max(0, graphemes - 1);
				width = Math.max(1, measured * stretchFallback + track);
			}
		} catch {
			width = 0;
		}
	}
	if (!width) {
		width = heuristicWidth100(text, font);
	}
	if (widthCache.size >= MAX_WIDTH_CACHE) {
		const first = widthCache.keys().next().value;
		if (first !== undefined) widthCache.delete(first);
	}
	widthCache.set(key, width);
	return width;
}

/** Measures rendered text width at the requested font size (viewBox units). */
export function measureTextWidth(
	text: string,
	font: FontSpec,
	fontSize: number,
	fontRev = 0,
): number {
	if (!text || fontSize <= 0) return 0;
	return (measureWidth100(text, font, fontRev) * fontSize) / REF_SIZE;
}

/**
 * Splits an unbroken token (long URL, hash, CJK phrase) so each piece fits
 * within `maxWidth100` at the reference 100px size. Prefers breaking right
 * after URL/punctuation delimiters when one sits in the second half.
 */
export function breakLongToken(
	token: string,
	maxWidth100: number,
	font: FontSpec,
	fontRev = 0,
): string[] {
	if (!token) return [];
	if (measureWidth100(token, font, fontRev) <= maxWidth100) return [token];
	const graphemes = splitGraphemes(token);
	if (graphemes.length <= 1) return [token];

	const chunks: string[] = [];
	let start = 0;
	while (start < graphemes.length) {
		let end = start + 1;
		while (end < graphemes.length) {
			const candidate = graphemes.slice(start, end + 1).join("");
			if (measureWidth100(candidate, font, fontRev) > maxWidth100) break;
			end++;
		}
		if (end >= graphemes.length) {
			chunks.push(graphemes.slice(start).join(""));
			break;
		}
		// Look for a delimiter in the second half of this fitting slice.
		const half = start + Math.max(1, Math.floor((end - start) / 2));
		let chosen = end;
		for (let i = end - 1; i >= half; i--) {
			if (BREAK_AFTER.test(graphemes[i])) {
				chosen = i + 1;
				break;
			}
		}
		chunks.push(graphemes.slice(start, chosen).join(""));
		start = chosen;
	}
	return chunks;
}

function packLines(
	words: string[],
	targetCount: number,
	targetWidth100: number,
	font: FontSpec,
	fontRev: number,
): string[] {
	if (words.length <= 1 || targetCount <= 1) return [words.join(" ")];
	const spaceW = measureWidth100(" ", font, fontRev);
	const lines: string[] = [];
	let current = words[0];
	let currentW = measureWidth100(current, font, fontRev);

	for (let i = 1; i < words.length; i++) {
		const word = words[i];
		const wordW = measureWidth100(word, font, fontRev);
		const remainingLines = targetCount - lines.length;
		const canBreak = remainingLines > 1;
		const nextW = currentW + spaceW + wordW;
		if (canBreak && nextW > targetWidth100) {
			// Balance: only break if adding the word pushes farther past target than breaking now.
			const over = nextW - targetWidth100;
			const under = Math.max(0, targetWidth100 - currentW);
			if (over > under * 0.45 || words.length - i === remainingLines - 1) {
				lines.push(current);
				current = word;
				currentW = wordW;
				continue;
			}
		}
		current = `${current} ${word}`;
		currentW = nextW;
	}
	lines.push(current);
	return lines;
}

/**
 * Fits text into a centered rectangle by evaluating 1..maxLines balanced
 * wraps (breaking long unbroken URLs/CJK tokens for multi-line candidates)
 * and choosing the layout that yields the largest readable fontSize.
 */
export function fitTextLines(rawText: string, opts: FitOptions): FittedLayout {
	const {
		font,
		boxW,
		boxH,
		cx = 120,
		cy = 60,
		maxSize,
		minSize = 5.5,
		maxLines = 5,
		lineHeight = font.lineHeight ?? 1.12,
		fontRev = 0,
		valign = "center",
	} = opts;
	const text = applyCase(normalizePreviewText(rawText), font);
	const rtl = isRtlText(text);
	const ascentRatio = font.ascentRatio ?? 0.78;
	const descentRatio = font.descentRatio ?? 0.18;

	if (!text) {
		return {
			text: "",
			lines: [],
			fontSize: maxSize,
			lineStep: maxSize * lineHeight,
			rtl: false,
			ascent: maxSize * ascentRatio,
			descent: maxSize * descentRatio,
			bounds: {
				left: cx,
				right: cx,
				top: cy,
				bottom: cy,
				width: 0,
				height: 0,
				cx,
				cy,
			},
		};
	}

	const rawWords = text.split(" ");
	const totalGraphemes = splitGraphemes(text.replace(/ /g, "")).length;
	const totalW100 = measureWidth100(text, font, fontRev);
	const limitLines = Math.max(1, Math.min(maxLines, totalGraphemes));

	interface Candidate {
		lines: string[];
		widths100: number[];
		fontSize: number;
		k: number;
	}

	const candidates: Candidate[] = [];
	for (let k = 1; k <= limitLines; k++) {
		let tokens = rawWords;
		if (k > 1) {
			const chunkMax = Math.max(REF_SIZE * 0.85, (totalW100 / k) * 1.15);
			const splitTokens: string[] = [];
			for (const word of rawWords) {
				if (
					shouldSplitWord(word) &&
					measureWidth100(word, font, fontRev) > chunkMax
				) {
					splitTokens.push(...breakLongToken(word, chunkMax, font, fontRev));
				} else {
					splitTokens.push(word);
				}
			}
			tokens = splitTokens;
		}
		if (k > 1 && tokens.length < 2) continue;

		const targetW =
			k === 1
				? Number.POSITIVE_INFINITY
				: (tokens.reduce(
						(acc, t) => acc + measureWidth100(t, font, fontRev),
						0,
					) +
						measureWidth100(" ", font, fontRev) *
							Math.max(0, tokens.length - k)) /
					k;
		const lines = packLines(tokens, k, targetW * 1.06, font, fontRev);
		const widths100 = lines.map((line) => measureWidth100(line, font, fontRev));
		const maxLineW100 = Math.max(1, ...widths100);
		const fitW = (boxW / maxLineW100) * REF_SIZE;
		const heightUnits =
			ascentRatio + descentRatio + Math.max(0, lines.length - 1) * lineHeight;
		const fitH = boxH / heightUnits;
		const fontSize = Math.max(minSize, Math.min(maxSize, fitW, fitH));
		candidates.push({ lines, widths100, fontSize, k });
	}

	let best = candidates[0];
	const single = candidates.find((c) => c.k === 1);
	for (const candidate of candidates.slice(1)) {
		// Keep a single line when wrapping would give less than an 8% gain over 1 line.
		if (
			single &&
			best.k === 1 &&
			candidate.k === 2 &&
			single.fontSize >= candidate.fontSize * 0.92
		) {
			continue;
		}
		if (candidate.fontSize > best.fontSize * 1.015) {
			best = candidate;
		}
	}

	const { fontSize } = best;
	const lineStep = fontSize * lineHeight;
	const ascent = fontSize * ascentRatio;
	const descent = fontSize * descentRatio;
	const totalH =
		ascent + descent + Math.max(0, best.lines.length - 1) * lineStep;

	let top: number;
	if (valign === "top") top = cy - boxH / 2;
	else if (valign === "bottom") top = cy + boxH / 2 - totalH;
	else top = cy - totalH / 2;

	const firstBaseline = top + ascent;
	let maxW = 0;
	const lines: FittedLine[] = best.lines.map((line, i) => {
		const width = (best.widths100[i] * fontSize) / REF_SIZE;
		if (width > maxW) maxW = width;
		return {
			text: line,
			y: firstBaseline + i * lineStep,
			width,
			left: cx - width / 2,
		};
	});

	return {
		text,
		lines,
		fontSize,
		lineStep,
		rtl,
		ascent,
		descent,
		bounds: {
			left: cx - maxW / 2,
			right: cx + maxW / 2,
			top,
			bottom: top + totalH,
			width: maxW,
			height: totalH,
			cx,
			cy: top + totalH / 2,
		},
	};
}

function splitCamelOrMidpoint(word: string): [string, string] | null {
	const graphemes = splitGraphemes(word);
	if (graphemes.length < 4 || isRtlText(word)) return null;
	// Prefer hyphen/slash/underscore near the middle.
	const mid = Math.floor(graphemes.length / 2);
	let splitAt = -1;
	let bestDist = graphemes.length;
	for (let i = 1; i < graphemes.length; i++) {
		const prev = graphemes[i - 1];
		const curr = graphemes[i];
		const isBoundary =
			/[-/_.]/.test(prev) || (/[a-z]/.test(prev) && /[A-Z]/.test(curr));
		if (isBoundary) {
			const dist = Math.abs(i - mid);
			if (dist < bestDist) {
				bestDist = dist;
				splitAt = i;
			}
		}
	}
	if (splitAt < 1) splitAt = Math.ceil(graphemes.length / 2);
	return [
		graphemes.slice(0, splitAt).join(""),
		graphemes.slice(splitAt).join(""),
	];
}

export interface AccentLayoutResult {
	segments: StyledSegment[];
	lines: number;
	fontSize: number;
	lineStep: number;
	rtl: boolean;
	ascent: number;
	descent: number;
	bounds: FittedLayout["bounds"];
}

/**
 * Computes exact per-word coordinates for emphasis styles (Serif Accent,
 * Two-Tone, Highlight, Pill, Hand Underline, Outline). Guarantees an accented
 * word is never split across lines.
 */
export function layoutAccentWords(
	rawText: string,
	opts: {
		mode: "last-word" | "two-tone";
		baseFont: FontSpec;
		accentFont?: FontSpec;
		accentScale?: number;
		extraGap?: number;
		boxW: number;
		boxH: number;
		cx?: number;
		cy?: number;
		maxSize: number;
		minSize?: number;
		maxLines?: number;
		lineHeight?: number;
		fontRev?: number;
	},
): AccentLayoutResult {
	const {
		mode,
		baseFont,
		accentFont = baseFont,
		accentScale = 1,
		extraGap = 0,
		boxW,
		boxH,
		cx = 120,
		cy = 60,
		maxSize,
		minSize = 6,
		maxLines = 4,
		lineHeight = baseFont.lineHeight ?? 1.24,
		fontRev = 0,
	} = opts;
	const text = normalizePreviewText(rawText);
	const rtl = isRtlText(text);
	const ascentRatio = Math.max(
		baseFont.ascentRatio ?? 0.78,
		(accentFont.ascentRatio ?? 0.78) * accentScale,
	);
	const descentRatio = Math.max(
		baseFont.descentRatio ?? 0.18,
		(accentFont.descentRatio ?? 0.18) * accentScale,
	);

	interface Token {
		text: string;
		role: "base" | "accent" | "muted";
		font: FontSpec;
		scale: number;
		spaced: boolean;
		w100: number;
	}

	const rawWords = text ? text.split(" ") : [];
	const tokens: Token[] = [];

	if (mode === "two-tone") {
		if (rawWords.length === 1) {
			const halves = splitCamelOrMidpoint(rawWords[0]);
			if (halves) {
				tokens.push({
					text: applyCase(halves[0], baseFont),
					role: "base",
					font: baseFont,
					scale: 1,
					spaced: false,
					w100: measureWidth100(
						applyCase(halves[0], baseFont),
						baseFont,
						fontRev,
					),
				});
				tokens.push({
					text: applyCase(halves[1], baseFont),
					role: "muted",
					font: baseFont,
					scale: 1,
					spaced: false,
					w100: measureWidth100(
						applyCase(halves[1], baseFont),
						baseFont,
						fontRev,
					),
				});
			} else if (rawWords[0]) {
				const t = applyCase(rawWords[0], baseFont);
				tokens.push({
					text: t,
					role: "base",
					font: baseFont,
					scale: 1,
					spaced: false,
					w100: measureWidth100(t, baseFont, fontRev),
				});
			}
		} else {
			const keep = Math.ceil(rawWords.length / 2);
			rawWords.forEach((word, i) => {
				const t = applyCase(word, baseFont);
				tokens.push({
					text: t,
					role: i < keep ? "base" : "muted",
					font: baseFont,
					scale: 1,
					spaced: i > 0,
					w100: measureWidth100(t, baseFont, fontRev),
				});
			});
		}
	} else {
		rawWords.forEach((word, i) => {
			const isAccent = i === rawWords.length - 1;
			const font = isAccent ? accentFont : baseFont;
			const scale = isAccent ? accentScale : 1;
			const t = applyCase(word, font);
			tokens.push({
				text: t,
				role: isAccent ? "accent" : "base",
				font,
				scale,
				spaced: i > 0,
				w100: measureWidth100(t, font, fontRev) * scale,
			});
		});
	}

	const baseSpace100 = measureWidth100(" ", baseFont, fontRev);
	const spaceBetween = (prev: Token, next: Token) => {
		if (!next.spaced) return 0;
		const bonus =
			prev.role === "accent" || next.role === "accent"
				? extraGap * REF_SIZE
				: 0;
		return baseSpace100 + bonus;
	};

	const totalW100 = tokens.reduce(
		(acc, tok, i) =>
			acc + tok.w100 + (i > 0 ? spaceBetween(tokens[i - 1], tok) : 0),
		0,
	);

	// Break an oversized single token only when wrapping across multiple lines helps.
	const splitOversized = (k: number): Token[] => {
		if (k <= 1) return tokens;
		const chunkMax = Math.max(REF_SIZE * 0.9, (totalW100 / k) * 1.15);
		const out: Token[] = [];
		for (const tok of tokens) {
			if (shouldSplitWord(tok.text) && tok.w100 / tok.scale > chunkMax) {
				const pieces = breakLongToken(
					tok.text,
					chunkMax / tok.scale,
					tok.font,
					fontRev,
				);
				pieces.forEach((piece, idx) => {
					out.push({
						...tok,
						text: piece,
						spaced: idx === 0 ? tok.spaced : false,
						w100: measureWidth100(piece, tok.font, fontRev) * tok.scale,
					});
				});
			} else {
				out.push(tok);
			}
		}
		return out;
	};

	const packTokens = (list: Token[], targetLines: number): Token[][] => {
		if (list.length === 0) return [];
		if (targetLines <= 1 || list.length === 1) return [list];
		const total = list.reduce(
			(acc, tok, i) =>
				acc + tok.w100 + (i > 0 ? spaceBetween(list[i - 1], tok) : 0),
			0,
		);
		const target = (total / targetLines) * 1.08;
		const lines: Token[][] = [];
		let cur: Token[] = [list[0]];
		let curW = list[0].w100;
		for (let i = 1; i < list.length; i++) {
			const tok = list[i];
			const gap = spaceBetween(list[i - 1], tok);
			const nextW = curW + gap + tok.w100;
			const remain = targetLines - lines.length;
			if (remain > 1 && nextW > target) {
				const over = nextW - target;
				const under = Math.max(0, target - curW);
				if (over > under * 0.45 || list.length - i === remain - 1) {
					lines.push(cur);
					cur = [{ ...tok, spaced: false }];
					curW = tok.w100;
					continue;
				}
			}
			cur.push(tok);
			curW = nextW;
		}
		lines.push(cur);
		return lines;
	};

	const limitLines = Math.max(
		1,
		Math.min(maxLines, splitGraphemes(text.replace(/ /g, "")).length || 1),
	);
	let best: {
		lines: Token[][];
		widths100: number[];
		fontSize: number;
		k: number;
	} | null = null;
	let singleFontSize = 0;

	for (let k = 1; k <= limitLines; k++) {
		const list = splitOversized(k);
		if (k > 1 && list.length < 2) continue;
		const packed = packTokens(list, k);
		const widths100 = packed.map((line) =>
			line.reduce(
				(acc, tok, i) =>
					acc + tok.w100 + (i > 0 ? spaceBetween(line[i - 1], tok) : 0),
				0,
			),
		);
		const maxLineW = Math.max(1, ...widths100);
		const fitW = (boxW / maxLineW) * REF_SIZE;
		const heightUnits =
			ascentRatio + descentRatio + Math.max(0, packed.length - 1) * lineHeight;
		const fitH = boxH / heightUnits;
		const fontSize = Math.max(minSize, Math.min(maxSize, fitW, fitH));
		if (k === 1) singleFontSize = fontSize;
		if (!best) {
			best = { lines: packed, widths100, fontSize, k };
		} else if (best.k === 1 && k === 2 && singleFontSize >= fontSize * 0.92) {
		} else if (fontSize > best.fontSize * 1.015) {
			best = { lines: packed, widths100, fontSize, k };
		}
	}

	const chosen = best ?? { lines: [], widths100: [], fontSize: maxSize, k: 1 };
	const { fontSize } = chosen;
	const lineStep = fontSize * lineHeight;
	const ascent = fontSize * ascentRatio;
	const descent = fontSize * descentRatio;
	const totalH =
		ascent + descent + Math.max(0, chosen.lines.length - 1) * lineStep;
	const top = cy - totalH / 2;
	const firstBaseline = top + ascent;

	const segments: StyledSegment[] = [];
	let maxW = 0;

	chosen.lines.forEach((line, lineIdx) => {
		const lineW = (chosen.widths100[lineIdx] * fontSize) / REF_SIZE;
		if (lineW > maxW) maxW = lineW;
		const baseline = firstBaseline + lineIdx * lineStep;
		let cursor = rtl ? cx + lineW / 2 : cx - lineW / 2;
		line.forEach((tok, tokIdx) => {
			const gap =
				tokIdx > 0
					? (spaceBetween(line[tokIdx - 1], tok) * fontSize) / REF_SIZE
					: 0;
			const w = (tok.w100 * fontSize) / REF_SIZE;
			if (rtl) {
				cursor -= gap + w;
				segments.push({
					kind: "word",
					text: tok.text,
					line: lineIdx,
					x: cursor,
					y: baseline,
					width: w,
					height: fontSize * tok.scale * (tok.font.ascentRatio ?? 0.78),
					role: tok.role,
					font: tok.font,
					fontSize: fontSize * tok.scale,
					spaced: tok.spaced,
				});
			} else {
				cursor += gap;
				segments.push({
					kind: "word",
					text: tok.text,
					line: lineIdx,
					x: cursor,
					y: baseline,
					width: w,
					height: fontSize * tok.scale * (tok.font.ascentRatio ?? 0.78),
					role: tok.role,
					font: tok.font,
					fontSize: fontSize * tok.scale,
					spaced: tok.spaced,
				});
				cursor += w;
			}
		});
	});

	return {
		segments,
		lines: chosen.lines.length,
		fontSize,
		lineStep,
		rtl,
		ascent,
		descent,
		bounds: {
			left: cx - maxW / 2,
			right: cx + maxW / 2,
			top,
			bottom: top + totalH,
			width: maxW,
			height: totalH,
			cx,
			cy: top + totalH / 2,
		},
	};
}

/**
 * Inserts an inline landscape pill image directly into the line layout so
 * surrounding words wrap and center around it with zero overlap.
 */
export function layoutInlineImage(
	rawText: string,
	opts: {
		font: FontSpec;
		boxW: number;
		boxH: number;
		cx?: number;
		cy?: number;
		maxSize: number;
		minSize?: number;
		maxLines?: number;
		fontRev?: number;
	},
): AccentLayoutResult {
	const {
		font,
		boxW,
		boxH,
		cx = 120,
		cy = 60,
		maxSize,
		minSize = 6,
		maxLines = 4,
		fontRev = 0,
	} = opts;
	const text = applyCase(normalizePreviewText(rawText), font);
	const rtl = isRtlText(text);
	const ascentRatio = font.ascentRatio ?? 0.8;
	const descentRatio = font.descentRatio ?? 0.18;
	const lineHeight = font.lineHeight ?? 1.24;

	const pillW100 = 1.65 * REF_SIZE;
	const pillHFactor = 0.82;
	const space100 = measureWidth100(" ", font, fontRev);

	interface Token {
		kind: "word" | "image";
		text: string;
		w100: number;
		spaced: boolean;
	}

	const words = text ? text.split(" ") : [];
	const tokens: Token[] = [];
	const insertAt = words.length >= 2 ? 1 : words.length;
	for (let i = 0; i < words.length; i++) {
		if (i === insertAt) {
			tokens.push({ kind: "image", text: "", w100: pillW100, spaced: true });
		}
		tokens.push({
			kind: "word",
			text: words[i],
			w100: measureWidth100(words[i], font, fontRev),
			spaced: i > 0 || i === insertAt,
		});
	}
	if (insertAt === words.length) {
		tokens.push({
			kind: "image",
			text: "",
			w100: pillW100,
			spaced: words.length > 0,
		});
	}

	const totalW100 = tokens.reduce(
		(acc, tok, i) => acc + tok.w100 + (i > 0 && tok.spaced ? space100 : 0),
		0,
	);

	const splitOversized = (k: number): Token[] => {
		if (k <= 1) return tokens;
		const chunkMax = Math.max(REF_SIZE * 0.9, (totalW100 / k) * 1.15);
		const out: Token[] = [];
		for (const tok of tokens) {
			if (
				tok.kind === "word" &&
				shouldSplitWord(tok.text) &&
				tok.w100 > chunkMax
			) {
				const pieces = breakLongToken(tok.text, chunkMax, font, fontRev);
				pieces.forEach((p, idx) => {
					out.push({
						kind: "word",
						text: p,
						w100: measureWidth100(p, font, fontRev),
						spaced: idx === 0 ? tok.spaced : false,
					});
				});
			} else {
				out.push(tok);
			}
		}
		return out;
	};

	const pack = (list: Token[], k: number): Token[][] => {
		if (k <= 1 || list.length <= 1) return [list];
		const total = list.reduce(
			(acc, tok, i) => acc + tok.w100 + (i > 0 && tok.spaced ? space100 : 0),
			0,
		);
		const target = (total / k) * 1.08;
		const lines: Token[][] = [];
		let cur: Token[] = [list[0]];
		let curW = list[0].w100;
		for (let i = 1; i < list.length; i++) {
			const tok = list[i];
			const gap = tok.spaced ? space100 : 0;
			const nextW = curW + gap + tok.w100;
			const remain = k - lines.length;
			if (remain > 1 && nextW > target) {
				const over = nextW - target;
				const under = Math.max(0, target - curW);
				if (over > under * 0.45 || list.length - i === remain - 1) {
					lines.push(cur);
					cur = [{ ...tok, spaced: false }];
					curW = tok.w100;
					continue;
				}
			}
			cur.push(tok);
			curW = nextW;
		}
		lines.push(cur);
		return lines;
	};

	const limitLines = Math.max(1, Math.min(maxLines, tokens.length + 2));
	let best: {
		lines: Token[][];
		widths100: number[];
		fontSize: number;
		k: number;
	} | null = null;
	let singleFontSize = 0;

	for (let k = 1; k <= limitLines; k++) {
		const list = splitOversized(k);
		if (k > 1 && list.length < 2) continue;
		const packed = pack(list, k);
		const widths100 = packed.map((line) =>
			line.reduce(
				(acc, tok, i) => acc + tok.w100 + (i > 0 && tok.spaced ? space100 : 0),
				0,
			),
		);
		const maxLineW = Math.max(1, ...widths100);
		const fitW = (boxW / maxLineW) * REF_SIZE;
		const heightUnits =
			ascentRatio + descentRatio + Math.max(0, packed.length - 1) * lineHeight;
		const fitH = boxH / heightUnits;
		const fontSize = Math.max(minSize, Math.min(maxSize, fitW, fitH));
		if (k === 1) singleFontSize = fontSize;
		if (!best) best = { lines: packed, widths100, fontSize, k };
		else if (best.k === 1 && k === 2 && singleFontSize >= fontSize * 0.92)
			continue;
		else if (fontSize > best.fontSize * 1.015)
			best = { lines: packed, widths100, fontSize, k };
	}

	const chosen = best ?? { lines: [], widths100: [], fontSize: maxSize, k: 1 };
	const { fontSize } = chosen;
	const lineStep = fontSize * lineHeight;
	const ascent = fontSize * ascentRatio;
	const descent = fontSize * descentRatio;
	const totalH =
		ascent + descent + Math.max(0, chosen.lines.length - 1) * lineStep;
	const top = cy - totalH / 2;
	const firstBaseline = top + ascent;

	const segments: StyledSegment[] = [];
	let maxW = 0;
	chosen.lines.forEach((line, lineIdx) => {
		const lineW = (chosen.widths100[lineIdx] * fontSize) / REF_SIZE;
		if (lineW > maxW) maxW = lineW;
		const baseline = firstBaseline + lineIdx * lineStep;
		let cursor = rtl ? cx + lineW / 2 : cx - lineW / 2;
		line.forEach((tok, tokIdx) => {
			const gap =
				tokIdx > 0 && tok.spaced ? (space100 * fontSize) / REF_SIZE : 0;
			const w = (tok.w100 * fontSize) / REF_SIZE;
			const h = tok.kind === "image" ? fontSize * pillHFactor : fontSize * 0.78;
			if (rtl) {
				cursor -= gap + w;
				segments.push({
					kind: tok.kind,
					text: tok.text,
					line: lineIdx,
					x: cursor,
					y: tok.kind === "image" ? baseline - h : baseline,
					width: w,
					height: h,
					role: tok.kind === "image" ? "accent" : "base",
					font,
					fontSize,
					spaced: tok.spaced,
				});
			} else {
				cursor += gap;
				segments.push({
					kind: tok.kind,
					text: tok.text,
					line: lineIdx,
					x: cursor,
					y: tok.kind === "image" ? baseline - h : baseline,
					width: w,
					height: h,
					role: tok.kind === "image" ? "accent" : "base",
					font,
					fontSize,
					spaced: tok.spaced,
				});
				cursor += w;
			}
		});
	});

	return {
		segments,
		lines: chosen.lines.length,
		fontSize,
		lineStep,
		rtl,
		ascent,
		descent,
		bounds: {
			left: cx - maxW / 2,
			right: cx + maxW / 2,
			top,
			bottom: top + totalH,
			width: maxW,
			height: totalH,
			cx,
			cy: top + totalH / 2,
		},
	};
}

/**
 * Lays out per-character object styles (Keycaps, Ransom Note, Bauhaus) in 1..5
 * word-aware rows inside the frame, shrinking tiles smoothly up to 100 chars.
 */
export function layoutTileGrid(
	rawText: string,
	opts: TileGridOptions,
): TileGridLayout {
	const {
		boxW,
		boxH,
		cx = 120,
		cy = 60,
		maxTile,
		minTile = 7.5,
		maxRows = 5,
		gapRatio = 0.14,
		aspect = 1,
		rowGapRatio = 1.25,
		uppercase = false,
	} = opts;
	const clean = normalizePreviewText(rawText);
	const text = uppercase ? clean.toUpperCase() : clean;
	const rtl = isRtlText(text);
	const rawWords = text ? text.split(" ").map(splitGraphemes) : [];
	const totalChars = rawWords.reduce((sum, w) => sum + w.length, 0);

	if (totalChars === 0) {
		return {
			cells: [],
			rows: 0,
			tileW: maxTile * aspect,
			tileH: maxTile,
			gapX: maxTile * gapRatio,
			gapY: maxTile * gapRatio * rowGapRatio,
			rtl,
			bounds: { left: cx, right: cx, top: cy, bottom: cy, width: 0, height: 0 },
		};
	}

	const splitWord = (chars: string[], maxPerRow: number): string[][] => {
		if (chars.length <= maxPerRow) return [chars];
		const out: string[][] = [];
		for (let i = 0; i < chars.length; i += maxPerRow) {
			out.push(chars.slice(i, i + maxPerRow));
		}
		return out;
	};

	// Treat spaces between words as a 0.55 tile spacer slot on the same row.
	const SPACE_SLOTS = 0.55;

	const packRows = (rowCount: number): string[][][] => {
		const approxPerRow = Math.max(
			1,
			Math.ceil(
				(totalChars + Math.max(0, rawWords.length - rowCount) * SPACE_SLOTS) /
					rowCount,
			),
		);
		const pieces: string[][] = [];
		for (const w of rawWords) {
			if (w.length > approxPerRow) pieces.push(...splitWord(w, approxPerRow));
			else pieces.push(w);
		}
		const rows: string[][][] = [];
		let cur: string[][] = [];
		let curUnits = 0;
		for (let i = 0; i < pieces.length; i++) {
			const w = pieces[i];
			const add = w.length + (cur.length > 0 ? SPACE_SLOTS : 0);
			const remain = rowCount - rows.length;
			if (
				remain > 1 &&
				cur.length > 0 &&
				curUnits + add > approxPerRow * 1.08
			) {
				rows.push(cur);
				cur = [w];
				curUnits = w.length;
			} else {
				cur.push(w);
				curUnits += add;
			}
		}
		if (cur.length > 0) rows.push(cur);
		return rows;
	};

	const rowUnits = (row: string[][]) =>
		row.reduce(
			(sum, w, idx) => sum + w.length + (idx > 0 ? SPACE_SLOTS : 0),
			0,
		);

	let best: { rows: string[][][]; tileH: number; maxUnits: number } | null =
		null;
	const maxK = totalChars <= 5 ? 1 : Math.min(maxRows, totalChars);
	for (let k = 1; k <= maxK; k++) {
		const rows = packRows(k);
		const maxUnits = Math.max(1, ...rows.map(rowUnits));
		const actualRows = rows.length;
		const fitW =
			boxW / (maxUnits * aspect + Math.max(0, maxUnits - 1) * gapRatio);
		const fitH =
			boxH /
			(actualRows + Math.max(0, actualRows - 1) * gapRatio * rowGapRatio);
		const tileH = Math.max(minTile, Math.min(maxTile, fitW, fitH));
		if (!best || tileH > best.tileH * 1.02) {
			best = { rows, tileH, maxUnits };
		}
	}

	const chosen = best ?? {
		rows: [rawWords],
		tileH: minTile,
		maxUnits: totalChars,
	};
	const tileH = chosen.tileH;
	const tileW = tileH * aspect;
	const gapX = tileH * gapRatio;
	const gapY = tileH * gapRatio * rowGapRatio;
	const totalH =
		chosen.rows.length * tileH + Math.max(0, chosen.rows.length - 1) * gapY;
	const top = cy - totalH / 2;

	const cells: TileCell[] = [];
	let idx = 0;
	let minX = Number.POSITIVE_INFINITY;
	let maxX = Number.NEGATIVE_INFINITY;

	chosen.rows.forEach((row, r) => {
		const units = rowUnits(row);
		const rowW = units * tileW + Math.max(0, units - 1) * gapX;
		const y = top + r * (tileH + gapY);
		let col = 0;
		let cursor = rtl ? cx + rowW / 2 : cx - rowW / 2;
		const spaceAdvance = SPACE_SLOTS * (tileW + gapX);

		row.forEach((word, wIdx) => {
			if (wIdx > 0) cursor += rtl ? -spaceAdvance : spaceAdvance;
			for (const char of word) {
				const x = rtl ? cursor - tileW : cursor;
				minX = Math.min(minX, x);
				maxX = Math.max(maxX, x + tileW);
				cells.push({
					char,
					index: idx++,
					row: r,
					col: col++,
					x,
					y,
					w: tileW,
					h: tileH,
					cx: x + tileW / 2,
					cy: y + tileH / 2,
				});
				cursor += rtl ? -(tileW + gapX) : tileW + gapX;
			}
		});
	});

	return {
		cells,
		rows: chosen.rows.length,
		tileW,
		tileH,
		gapX,
		gapY,
		rtl,
		bounds: {
			left: Number.isFinite(minX) ? minX : cx,
			right: Number.isFinite(maxX) ? maxX : cx,
			top,
			bottom: top + totalH,
			width: Number.isFinite(minX) ? maxX - minX : 0,
			height: totalH,
		},
	};
}
