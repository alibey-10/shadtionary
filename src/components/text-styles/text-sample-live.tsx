import * as React from "react";
import {
	applyCase,
	type FittedLayout,
	type FontSpec,
	fitTextLines,
	isRtlText,
	layoutAccentWords,
	layoutInlineImage,
	layoutTileGrid,
	measureTextWidth,
	normalizePreviewText,
	splitGraphemes,
} from "./text-layout";
import {
	sampleAscii,
	sampleDrips,
	sampleFuzzyHairs,
	sampleLedDots,
	sampleMarqueeBulbs,
	sampleParticles,
	sampleVectorAnchors,
	useFontsReady,
} from "./text-raster";
import {
	mapDeleteAnchorToLines,
	mapRangeToLines,
	mapRangeToNonSpace,
	type TextChange,
} from "./use-card-motion";
import "./text-fonts.css";

const W = 240;
const H = 120;
const K = "#171611";
const INK = "var(--t-ink)";
const PAPER = "var(--t-paper)";
const A = "var(--t-a)";
const AD = "var(--t-a-dark)";
const AM = "var(--t-a-mid)";
const AP = "var(--t-a-pale)";
const SOFT = "var(--t-soft)";
const BOARD = "var(--t-board)";
const MUTED = "var(--t-muted)";
const LEAD = "var(--t-lead)";

const SANS_STACK =
	'"Archivo", "Archivo Fallback", ui-sans-serif, system-ui, sans-serif';
const MONO_STACK = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

const FONTS = {
	sans: {
		family: SANS_STACK,
		weight: 800,
		track: -0.02,
		ascentRatio: 0.76,
		descentRatio: 0.16,
		lineHeight: 1.08,
		widthScale: 1.02,
	},
	heavy: {
		family: SANS_STACK,
		weight: 900,
		track: -0.015,
		ascentRatio: 0.76,
		descentRatio: 0.16,
		lineHeight: 1.06,
		widthScale: 1.06,
	},
	semi: {
		family: SANS_STACK,
		weight: 600,
		track: -0.04,
		ascentRatio: 0.76,
		descentRatio: 0.18,
		lineHeight: 1.12,
		widthScale: 0.96,
	},
	thin: {
		family: SANS_STACK,
		weight: 200,
		track: -0.03,
		ascentRatio: 0.76,
		descentRatio: 0.18,
		lineHeight: 1.1,
		widthScale: 0.92,
	},
	dense: {
		family: SANS_STACK,
		weight: 900,
		stretch: 80,
		track: -0.015,
		ascentRatio: 0.78,
		descentRatio: 0.14,
		lineHeight: 1.02,
		widthScale: 1.02,
	},
	wide: {
		family: SANS_STACK,
		weight: 900,
		stretch: 125,
		track: 0,
		ascentRatio: 0.76,
		descentRatio: 0.16,
		lineHeight: 1.06,
		widthScale: 1.06,
	},
	tight: {
		family: SANS_STACK,
		weight: 800,
		track: -0.075,
		ascentRatio: 0.76,
		descentRatio: 0.16,
		lineHeight: 1.02,
		widthScale: 1.02,
	},
	condensed: {
		family: SANS_STACK,
		weight: 900,
		stretch: 75,
		track: -0.005,
		uppercase: true,
		ascentRatio: 0.78,
		descentRatio: 0.12,
		lineHeight: 0.96,
		widthScale: 0.95,
	},
	mono: {
		family: MONO_STACK,
		weight: 500,
		track: 0.06,
		uppercase: true,
		ascentRatio: 0.75,
		descentRatio: 0.2,
		lineHeight: 1.24,
		widthScale: 1.06,
	},
	round: {
		family: '"Ts Round", "Archivo", ui-sans-serif, sans-serif',
		weight: 400,
		track: -0.02,
		ascentRatio: 0.8,
		descentRatio: 0.18,
		lineHeight: 1.12,
		widthScale: 1.12,
	},
	neon: {
		family: '"Ts Neon", "Archivo", ui-sans-serif, sans-serif',
		weight: 400,
		track: 0.04,
		ascentRatio: 0.78,
		descentRatio: 0.18,
		lineHeight: 1.14,
		widthScale: 0.96,
	},
	hand: {
		family: '"Ts Hand", "Archivo", ui-sans-serif, sans-serif',
		weight: 900,
		track: 0.03,
		ascentRatio: 0.8,
		descentRatio: 0.16,
		lineHeight: 1.08,
		widthScale: 0.86,
	},
	pixel: {
		family: '"Ts Pixel", ui-monospace, monospace',
		weight: 400,
		track: 0.02,
		ascentRatio: 0.84,
		descentRatio: 0.16,
		lineHeight: 1.26,
		widthScale: 1.55,
	},
	black: {
		family: '"Ts Black", Georgia, serif',
		weight: 400,
		track: 0,
		ascentRatio: 0.82,
		descentRatio: 0.2,
		lineHeight: 1.14,
		widthScale: 0.92,
	},
	stencil: {
		family: '"Ts Stencil", "Archivo", ui-sans-serif, sans-serif',
		weight: 800,
		track: 0.01,
		uppercase: true,
		ascentRatio: 0.82,
		descentRatio: 0.14,
		lineHeight: 1.02,
		widthScale: 0.82,
	},
	serif: {
		family: '"Ts Serif", Georgia, serif',
		weight: 400,
		track: -0.025,
		ascentRatio: 0.78,
		descentRatio: 0.22,
		lineHeight: 1.08,
		widthScale: 0.9,
	},
	italic: {
		family: '"Ts Italic", Georgia, serif',
		weight: 400,
		style: "italic",
		track: -0.01,
		ascentRatio: 0.78,
		descentRatio: 0.22,
		lineHeight: 1.08,
		widthScale: 0.92,
	},
	didone: {
		family: '"Ts Didone", Georgia, serif',
		weight: 600,
		track: 0.01,
		ascentRatio: 0.78,
		descentRatio: 0.22,
		lineHeight: 1.1,
		widthScale: 0.98,
	},
	script: {
		family: '"Ts Script", "Brush Script MT", Georgia, cursive',
		weight: 400,
		track: 0,
		ascentRatio: 0.8,
		descentRatio: 0.22,
		lineHeight: 1.14,
		widthScale: 1.08,
	},
	slab: {
		family: '"Ts Slab", Georgia, serif',
		weight: 400,
		track: 0.02,
		ascentRatio: 0.78,
		descentRatio: 0.2,
		lineHeight: 1.1,
		widthScale: 1.02,
	},
	marker: {
		family: '"Ts Marker", "Archivo", cursive',
		weight: 400,
		track: 0.02,
		ascentRatio: 0.78,
		descentRatio: 0.18,
		lineHeight: 1.14,
		widthScale: 0.95,
	},
} satisfies Record<string, FontSpec>;

const r1 = (v: number) =>
	String(Math.round(v * 10) / 10).replace(/^(-?)0\./, "$1.");
const clamp = (v: number, lo: number, hi: number) =>
	Math.max(lo, Math.min(hi, v));

function makeRng(seedStart: number) {
	let seed = seedStart;
	return (a = 0, b = 1) => {
		seed = (seed * 16807) % 2147483647;
		return a + ((seed - 1) / 2147483646) * (b - a);
	};
}

function textStyle(
	font: FontSpec,
	fontSize: number,
	rtl = false,
): React.CSSProperties {
	return {
		fontFamily: font.family,
		fontWeight: font.weight,
		fontStyle: font.style ?? "normal",
		fontStretch: font.stretch ? `${font.stretch}%` : undefined,
		fontSize: `${r1(fontSize)}px`,
		letterSpacing: !rtl && font.track ? `${font.track}em` : undefined,
	};
}

const TextChangeContext = React.createContext<{
	rawText: string;
	change: TextChange | null;
	fontRev: number;
}>({ rawText: "", change: null, fontRev: 0 });

const isPerLetterChange = (change: TextChange | null) =>
	Boolean(
		change &&
			(change.kind === "letter" ||
				(change.kind === "chunk" && change.end - change.start <= 12)),
	);

const hasExitGhost = (
	change: TextChange | null,
): change is TextChange & { deleted: NonNullable<TextChange["deleted"]> } =>
	Boolean(
		change?.deleted &&
			change.deleted.text.length > 0 &&
			splitGraphemes(change.deleted.text).length <= 12,
	);

const getDeletedTileChars = (
	change: TextChange | null,
	uppercase = false,
): { chars: string[]; start: number } | null => {
	if (!hasExitGhost(change)) return null;
	const raw = uppercase
		? change.deleted.text.toUpperCase()
		: change.deleted.text;
	const chars = splitGraphemes(raw).filter((c) => c !== " ");
	if (chars.length === 0 || chars.length > 6) return null;
	return { chars, start: change.deleted.start };
};

function segmentNeighbors(ranges: [number, number][], idx: number) {
	let nextStart: number | undefined;
	for (let j = idx + 1; j < ranges.length; j++) {
		if (ranges[j][0] >= 0) {
			nextStart = ranges[j][0];
			break;
		}
	}
	return { nextStart, isLastWord: nextStart === undefined };
}

function tileGhostStartX(
	cells: { x: number; w: number; y: number }[],
	tileW: number,
	gapX: number,
	dIdx: number,
	count: number,
	isReplace: boolean,
): { x: number; y: number } | null {
	if (cells.length === 0) return null;
	const ghostW = count * tileW + Math.max(0, count - 1) * gapX;
	if (dIdx >= cells.length) {
		const last = cells[cells.length - 1];
		return { x: last.x + last.w + gapX, y: last.y };
	}
	if (dIdx <= 0) {
		const first = cells[0];
		return { x: first.x - ghostW - gapX, y: first.y };
	}
	if (isReplace) {
		const cell = cells[dIdx];
		return { x: cell.x, y: cell.y };
	}
	const cell = cells[dIdx];
	return {
		x: clamp(
			cell.x - ghostW * 0.5 - gapX * 0.5,
			4,
			Math.max(4, W - 4 - ghostW),
		),
		y: cell.y,
	};
}

/**
 * Computes grapheme start index for every styled segment (word or image pill),
 * matching `normalizePreviewText` spacing cleanly.
 */
function segmentGraphemeRanges(
	segments: { kind: "word" | "image"; text: string; spaced: boolean }[],
): [number, number][] {
	const ranges: [number, number][] = [];
	let cursor = 0;
	let seenWord = false;
	for (const seg of segments) {
		if (seg.kind === "image") {
			ranges.push([-1, -1]);
			continue;
		}
		if (seenWord && seg.spaced) cursor += 1;
		const len = splitGraphemes(seg.text).length;
		ranges.push([cursor, cursor + len]);
		cursor += len;
		seenWord = true;
	}
	return ranges;
}

function Lines({
	layout,
	font,
	cx,
	dy = 0,
	dx = 0,
	noLetterAnim = false,
	...rest
}: {
	layout: FittedLayout;
	font: FontSpec;
	cx?: number;
	dx?: number;
	dy?: number;
	noLetterAnim?: boolean;
} & Omit<React.SVGProps<SVGTextElement>, "x" | "y">) {
	const { rawText, change, fontRev } = React.useContext(TextChangeContext);
	const x = (cx ?? layout.bounds.cx) + dx;
	const active = !noLetterAnim && isPerLetterChange(change) ? change : null;
	const del = !noLetterAnim && hasExitGhost(change) ? change.deleted : null;

	if ((active || del) && layout.rtl) {
		return (
			<g data-ch-soft="">
				<text
					textAnchor="middle"
					dominantBaseline="alphabetic"
					direction="rtl"
					unicodeBidi="plaintext"
					style={textStyle(font, layout.fontSize, true)}
					{...rest}
				>
					{layout.lines.map((line) => (
						<tspan
							key={`${r1(line.y)}-${line.text}`}
							x={r1(x)}
							y={r1(line.y + dy)}
						>
							{line.text}
						</tspan>
					))}
				</text>
			</g>
		);
	}

	const match =
		active && !layout.rtl
			? mapRangeToLines(rawText, layout.lines, active.start, active.end)
			: null;
	const delAnchor =
		del && !layout.rtl
			? mapDeleteAnchorToLines(rawText, layout.lines, del.start)
			: null;

	if (match || delAnchor) {
		let popNode: React.ReactNode = null;
		if (match) {
			const targetLine = layout.lines[match.lineIndex];
			const beforeW = measureTextWidth(
				match.before,
				font,
				layout.fontSize,
				fontRev,
			);
			const changedW = Math.max(
				2,
				measureTextWidth(match.changed, font, layout.fontSize, fontRev),
			);
			const estX = x - targetLine.width / 2 + beforeW;
			const estY = targetLine.y + dy;
			popNode = (
				<g
					data-ch-pop=""
					visibility="hidden"
					data-ch-x={r1(estX)}
					data-ch-y={r1(estY)}
					data-ch-w={r1(changedW)}
					data-ch-h={r1(layout.ascent)}
				>
					<text
						data-ch-glyph=""
						x={r1(estX)}
						y={r1(estY)}
						textAnchor="start"
						dominantBaseline="alphabetic"
						style={textStyle(font, layout.fontSize, false)}
						{...rest}
					>
						{match.changed}
					</text>
				</g>
			);
		}

		let exitNode: React.ReactNode = null;
		if (del && delAnchor) {
			const delLine = layout.lines[delAnchor.lineIndex];
			const delText = applyCase(del.text, font);
			const delBeforeW = measureTextWidth(
				delAnchor.beforeText,
				font,
				layout.fontSize,
				fontRev,
			);
			const delW = Math.max(
				2,
				measureTextWidth(delText, font, layout.fontSize, fontRev),
			);
			const lineLeft = x - delLine.width / 2;
			const isReplace = Boolean(popNode);
			const delEstX =
				delAnchor.placement === "before"
					? lineLeft - delW
					: delAnchor.placement === "at" && !isReplace
						? lineLeft + delBeforeW - delW * 0.5
						: lineLeft + delBeforeW;
			const delEstY = delLine.y + dy;
			exitNode = (
				<g
					data-ch-exit=""
					visibility="hidden"
					data-ch-x={r1(delEstX)}
					data-ch-y={r1(delEstY)}
					data-ch-w={r1(delW)}
					data-ch-h={r1(layout.ascent)}
					data-ch-anchor={delAnchor.utf16Anchor}
					data-ch-placement={delAnchor.placement}
					data-ch-replace={isReplace ? "" : undefined}
				>
					<text
						data-ch-exit-glyph=""
						x={r1(delEstX)}
						y={r1(delEstY)}
						textAnchor="start"
						dominantBaseline="alphabetic"
						style={textStyle(font, layout.fontSize, false)}
						{...rest}
					>
						{delText}
					</text>
				</g>
			);
		}

		return (
			<g data-ch-pair="">
				<text
					data-ch-base=""
					textAnchor="middle"
					dominantBaseline="alphabetic"
					style={textStyle(font, layout.fontSize, false)}
					{...rest}
				>
					{layout.lines.map((line, idx) =>
						match && idx === match.lineIndex ? (
							<tspan
								key={`${r1(line.y)}-${line.text}`}
								x={r1(x)}
								y={r1(line.y + dy)}
							>
								{match.before}
								<tspan data-ch-hole="" data-ch-utf16={match.utf16Offset}>
									{match.changed}
								</tspan>
								{match.after}
							</tspan>
						) : (
							<tspan
								key={`${r1(line.y)}-${line.text}`}
								x={r1(x)}
								y={r1(line.y + dy)}
							>
								{line.text}
							</tspan>
						),
					)}
				</text>
				{popNode}
				{exitNode}
			</g>
		);
	}

	return (
		<text
			textAnchor="middle"
			dominantBaseline="alphabetic"
			direction={layout.rtl ? "rtl" : undefined}
			unicodeBidi={layout.rtl ? "plaintext" : undefined}
			style={textStyle(font, layout.fontSize, layout.rtl)}
			{...rest}
		>
			{layout.lines.map((line) => (
				<tspan key={`${r1(line.y)}-${line.text}`} x={r1(x)} y={r1(line.y + dy)}>
					{line.text}
				</tspan>
			))}
		</text>
	);
}

/** Single-line animated text helper for Chrome and Label Tape. */
function SingleLineText({
	line,
	lineIndex,
	lines,
	font,
	fontSize,
	ascent,
	rtl,
	x,
	y,
	...rest
}: {
	line: { text: string; width: number };
	lineIndex: number;
	lines: { text: string }[];
	font: FontSpec;
	fontSize: number;
	ascent: number;
	rtl: boolean;
	x: number;
	y: number;
} & Omit<React.SVGProps<SVGTextElement>, "x" | "y">) {
	const { rawText, change, fontRev } = React.useContext(TextChangeContext);
	const active = isPerLetterChange(change) ? change : null;
	const del = hasExitGhost(change) ? change.deleted : null;

	if ((active || del) && rtl) {
		return (
			<g data-ch-soft="">
				<text
					x={r1(x)}
					y={r1(y)}
					textAnchor="middle"
					direction="rtl"
					unicodeBidi="plaintext"
					style={textStyle(font, fontSize, true)}
					{...rest}
				>
					{line.text}
				</text>
			</g>
		);
	}

	const rawMatch =
		active && !rtl
			? mapRangeToLines(rawText, lines, active.start, active.end)
			: null;
	const match = rawMatch && rawMatch.lineIndex === lineIndex ? rawMatch : null;
	const rawDel =
		del && !rtl ? mapDeleteAnchorToLines(rawText, lines, del.start) : null;
	const delAnchor = rawDel && rawDel.lineIndex === lineIndex ? rawDel : null;

	if (match || delAnchor) {
		let popNode: React.ReactNode = null;
		if (match) {
			const beforeW = measureTextWidth(match.before, font, fontSize, fontRev);
			const changedW = Math.max(
				2,
				measureTextWidth(match.changed, font, fontSize, fontRev),
			);
			const estX = x - line.width / 2 + beforeW;
			popNode = (
				<g
					data-ch-pop=""
					visibility="hidden"
					data-ch-x={r1(estX)}
					data-ch-y={r1(y)}
					data-ch-w={r1(changedW)}
					data-ch-h={r1(ascent)}
				>
					<text
						data-ch-glyph=""
						x={r1(estX)}
						y={r1(y)}
						textAnchor="start"
						dominantBaseline="alphabetic"
						style={textStyle(font, fontSize, false)}
						{...rest}
					>
						{match.changed}
					</text>
				</g>
			);
		}

		let exitNode: React.ReactNode = null;
		if (del && delAnchor) {
			const lineUtf16Start = lines
				.slice(0, lineIndex)
				.reduce((sum, ln) => sum + ln.text.length, 0);
			const localAnchor = Math.max(0, delAnchor.utf16Anchor - lineUtf16Start);
			const delText = applyCase(del.text, font);
			const delBeforeW = measureTextWidth(
				delAnchor.beforeText,
				font,
				fontSize,
				fontRev,
			);
			const delW = Math.max(
				2,
				measureTextWidth(delText, font, fontSize, fontRev),
			);
			const lineLeft = x - line.width / 2;
			const isReplace = Boolean(popNode);
			const delEstX =
				delAnchor.placement === "before"
					? lineLeft - delW
					: delAnchor.placement === "at" && !isReplace
						? lineLeft + delBeforeW - delW * 0.5
						: lineLeft + delBeforeW;
			exitNode = (
				<g
					data-ch-exit=""
					visibility="hidden"
					data-ch-x={r1(delEstX)}
					data-ch-y={r1(y)}
					data-ch-w={r1(delW)}
					data-ch-h={r1(ascent)}
					data-ch-anchor={localAnchor}
					data-ch-placement={delAnchor.placement}
					data-ch-replace={isReplace ? "" : undefined}
				>
					<text
						data-ch-exit-glyph=""
						x={r1(delEstX)}
						y={r1(y)}
						textAnchor="start"
						dominantBaseline="alphabetic"
						style={textStyle(font, fontSize, false)}
						{...rest}
					>
						{delText}
					</text>
				</g>
			);
		}

		return (
			<g data-ch-pair="">
				<text
					data-ch-base=""
					x={r1(x)}
					y={r1(y)}
					textAnchor="middle"
					style={textStyle(font, fontSize, false)}
					{...rest}
				>
					{match ? (
						<>
							{match.before}
							<tspan data-ch-hole="" data-ch-utf16={match.before.length}>
								{match.changed}
							</tspan>
							{match.after}
						</>
					) : (
						line.text
					)}
				</text>
				{popNode}
				{exitNode}
			</g>
		);
	}

	return (
		<text
			x={r1(x)}
			y={r1(y)}
			textAnchor="middle"
			direction={rtl ? "rtl" : undefined}
			unicodeBidi={rtl ? "plaintext" : undefined}
			style={textStyle(font, fontSize, rtl)}
			{...rest}
		>
			{line.text}
		</text>
	);
}

/** Word-segment helper for Emphasis & Inline Image styles. */
function SegmentWord({
	seg,
	range,
	font,
	rtl,
	nextStart,
	isLastWord = false,
	style,
	...rest
}: {
	seg: {
		text: string;
		x: number;
		y: number;
		width: number;
		height: number;
		fontSize: number;
	};
	range: [number, number];
	font: FontSpec;
	rtl: boolean;
	nextStart?: number;
	isLastWord?: boolean;
	style?: React.CSSProperties;
} & Omit<React.SVGProps<SVGTextElement>, "x" | "y" | "style">) {
	const { change, fontRev } = React.useContext(TextChangeContext);
	const active = isPerLetterChange(change) ? change : null;
	const del = hasExitGhost(change) ? change.deleted : null;
	const [sStart, sEnd] = range;
	const overlaps =
		active !== null &&
		sStart >= 0 &&
		active.start >= sStart &&
		active.end <= sEnd &&
		active.start < active.end;

	const baseStyle = style ?? textStyle(font, seg.fontSize, rtl);

	if (
		(active || del) &&
		rtl &&
		sStart >= 0 &&
		((active && active.start < sEnd && active.end > sStart) ||
			(del && del.start >= sStart && del.start <= sEnd + (isLastWord ? 1 : 0)))
	) {
		return (
			<g data-ch-soft="">
				<text
					x={r1(seg.x + seg.width / 2)}
					y={r1(seg.y)}
					textAnchor="middle"
					direction="rtl"
					unicodeBidi="plaintext"
					style={baseStyle}
					{...rest}
				>
					{seg.text}
				</text>
			</g>
		);
	}

	let delPlacement: "before" | "at" | "after" | "after-space" | null = null;
	let delBeforeText = "";
	let delAnchorUtf16 = 0;
	if (del && !rtl && sStart >= 0) {
		if (del.start === sStart) {
			delPlacement = "before";
			delAnchorUtf16 = 0;
		} else if (del.start > sStart && del.start < sEnd) {
			delBeforeText = splitGraphemes(seg.text)
				.slice(0, del.start - sStart)
				.join("");
			delPlacement = "at";
			delAnchorUtf16 = delBeforeText.length;
		} else if (
			del.start === sEnd &&
			(isLastWord || (nextStart !== undefined && del.start < nextStart))
		) {
			const lastG = splitGraphemes(seg.text).at(-1) ?? "";
			delPlacement = "after";
			delBeforeText = seg.text;
			delAnchorUtf16 = Math.max(0, seg.text.length - lastG.length);
		} else if (isLastWord && del.start > sEnd) {
			const lastG = splitGraphemes(seg.text).at(-1) ?? "";
			delPlacement = "after-space";
			delBeforeText = `${seg.text} `;
			delAnchorUtf16 = Math.max(0, seg.text.length - lastG.length);
		}
	}

	if ((overlaps && active && !rtl) || delPlacement) {
		const gs = splitGraphemes(seg.text);
		let before = "";
		let changed = "";
		let after = "";
		let popNode: React.ReactNode = null;
		if (overlaps && active && !rtl) {
			const relStart = active.start - sStart;
			const relEnd = active.end - sStart;
			before = gs.slice(0, relStart).join("");
			changed = gs.slice(relStart, relEnd).join("");
			after = gs.slice(relEnd).join("");
			const beforeW = measureTextWidth(before, font, seg.fontSize, fontRev);
			const changedW = Math.max(
				2,
				measureTextWidth(changed, font, seg.fontSize, fontRev),
			);
			const estX = seg.x + beforeW;
			popNode = (
				<g
					data-ch-pop=""
					visibility="hidden"
					data-ch-x={r1(estX)}
					data-ch-y={r1(seg.y)}
					data-ch-w={r1(changedW)}
					data-ch-h={r1(seg.height)}
				>
					<text
						data-ch-glyph=""
						x={r1(estX)}
						y={r1(seg.y)}
						textAnchor="start"
						dominantBaseline="alphabetic"
						style={baseStyle}
						{...rest}
					>
						{changed}
					</text>
				</g>
			);
		}

		let exitNode: React.ReactNode = null;
		if (del && delPlacement) {
			const delText = applyCase(del.text, font);
			const delBeforeW = measureTextWidth(
				delBeforeText,
				font,
				seg.fontSize,
				fontRev,
			);
			const delW = Math.max(
				2,
				measureTextWidth(delText, font, seg.fontSize, fontRev),
			);
			const spaceGap = Math.max(2, seg.height * 0.28);
			const isReplace = Boolean(popNode);
			const delEstX =
				delPlacement === "before"
					? seg.x - delW
					: delPlacement === "at" && !isReplace
						? seg.x + delBeforeW - delW * 0.5
						: delPlacement === "after-space"
							? seg.x + seg.width + spaceGap
							: seg.x + seg.width;
			exitNode = (
				<g
					data-ch-exit=""
					visibility="hidden"
					data-ch-x={r1(delEstX)}
					data-ch-y={r1(seg.y)}
					data-ch-w={r1(delW)}
					data-ch-h={r1(seg.height)}
					data-ch-anchor={delAnchorUtf16}
					data-ch-placement={delPlacement}
					data-ch-replace={isReplace ? "" : undefined}
				>
					<text
						data-ch-exit-glyph=""
						x={r1(delEstX)}
						y={r1(seg.y)}
						textAnchor="start"
						dominantBaseline="alphabetic"
						style={baseStyle}
						{...rest}
					>
						{delText}
					</text>
				</g>
			);
		}

		return (
			<g data-ch-pair="">
				<text
					data-ch-base=""
					x={r1(seg.x + seg.width / 2)}
					y={r1(seg.y)}
					textAnchor="middle"
					style={baseStyle}
					{...rest}
				>
					{popNode ? (
						<>
							{before}
							<tspan data-ch-hole="" data-ch-utf16={before.length}>
								{changed}
							</tspan>
							{after}
						</>
					) : (
						seg.text
					)}
				</text>
				{popNode}
				{exitNode}
			</g>
		);
	}

	return (
		<text
			x={r1(seg.x + seg.width / 2)}
			y={r1(seg.y)}
			textAnchor="middle"
			direction={rtl ? "rtl" : undefined}
			unicodeBidi={rtl ? "plaintext" : undefined}
			style={baseStyle}
			{...rest}
		>
			{seg.text}
		</text>
	);
}

interface Ctx {
	text: string;
	uid: (name: string) => string;
	fontRev: number;
	visible: boolean;
	change: TextChange | null;
}

type Renderer = (ctx: Ctx) => React.ReactNode;

const starPath = (x: number, y: number, r: number) =>
	`M${r1(x)} ${r1(y - r)}q${r1(r * 0.1)} ${r1(r * 0.9)} ${r1(r)} ${r1(r)}q-${r1(r * 0.9)} ${r1(r * 0.1)}-${r1(r)} ${r1(r)}q-${r1(r * 0.1)}-${r1(r * 0.9)}-${r1(r)}-${r1(r)}q${r1(r * 0.9)}-${r1(r * 0.1)} ${r1(r)}-${r1(r)}z`;

const fiveStar = (x: number, y: number, r: number) =>
	`M${Array.from({ length: 10 }, (_, i) => {
		const a = (i * Math.PI) / 5 - Math.PI / 2;
		const k = i % 2 ? r * 0.42 : r;
		return `${r1(x + Math.cos(a) * k)} ${r1(y + Math.sin(a) * k)}`;
	}).join("L")}z`;

const ridgePath = (pts: [number, number][], top: number, h: number) => {
	const at = (k: number) => r1(top + h * k);
	return `M14 ${pts.map(([x, k], i) => `${i ? `L${x} ` : ""}${at(k)}`).join("")}L226 120L14 120z`;
};

const lensWarp = (x: number, y: number): [number, number, number] => {
	const u = (x - 120) / 108;
	const v = (y - 60) / 62;
	const k = Math.max(0, 1 - (u * u + v * v));
	const s = 1 + 0.72 * k * k;
	return [
		120 + (x - 120) * s * (1 - 0.1 * k),
		60 + (y - 60) * s * 1.02,
		1 + 0.56 * k * k,
	];
};

const heavyFit = (
	text: string,
	fontRev: number,
	extra: Partial<Parameters<typeof fitTextLines>[1]> = {},
) =>
	fitTextLines(text, {
		font: FONTS.heavy,
		boxW: 196,
		boxH: 88,
		maxSize: 58,
		minSize: 8.5,
		maxLines: 4,
		fontRev,
		...extra,
	});

const RENDERERS: Record<string, Renderer> = {
	// Row 1: Fills -----------------------------------------------------------
	"gradient-text": ({ text, uid, fontRev }) => {
		const l = heavyFit(text, fontRev);
		const g = uid("g");
		return (
			<>
				<defs>
					<linearGradient
						id={g}
						gradientUnits="userSpaceOnUse"
						x1="0"
						y1={r1(l.bounds.top)}
						x2="40"
						y2={r1(l.bounds.bottom)}
					>
						<stop offset="0.02" stopColor={INK} />
						<stop offset="0.36" stopColor="var(--t-mix)" />
						<stop offset="0.68" stopColor={A} />
						<stop offset="1" stopColor="var(--t-end)" />
					</linearGradient>
				</defs>
				<Lines layout={l} font={FONTS.heavy} fill={`url(#${g})`} />
			</>
		);
	},

	"grainy-gradient-text": ({ text, uid, fontRev }) => {
		const l = fitTextLines(text, {
			font: FONTS.wide,
			boxW: 198,
			boxH: 88,
			maxSize: 52,
			minSize: 8.5,
			maxLines: 4,
			fontRev,
		});
		const g = uid("g");
		const f = uid("n");
		return (
			<>
				<defs>
					<linearGradient
						id={g}
						gradientUnits="userSpaceOnUse"
						x1="20"
						y1={r1(l.bounds.top)}
						x2="100"
						y2={r1(l.bounds.bottom)}
					>
						<stop offset="0" stopColor={AP} />
						<stop offset="0.5" stopColor={A} />
						<stop offset="1" stopColor="#5f1a00" />
					</linearGradient>
					<filter
						id={f}
						filterUnits="userSpaceOnUse"
						x="-20"
						y="-20"
						width="280"
						height="160"
						colorInterpolationFilters="sRGB"
					>
						<feTurbulence
							type="fractalNoise"
							baseFrequency="1.5"
							numOctaves="2"
							seed="3"
						/>
						<feColorMatrix values="0 0 0 0 .2 0 0 0 0 .06 0 0 0 0 .01 1.9 1.9 0 0 -1.72" />
						<feComposite in2="SourceGraphic" operator="in" result="grain" />
						<feMerge>
							<feMergeNode in="SourceGraphic" />
							<feMergeNode in="grain" />
						</feMerge>
					</filter>
				</defs>
				<Lines
					layout={l}
					font={FONTS.wide}
					fill={`url(#${g})`}
					filter={`url(#${f})`}
				/>
			</>
		);
	},

	"silver-fade": ({ text, uid, fontRev }) => {
		const l = fitTextLines(text, {
			font: FONTS.semi,
			boxW: 170,
			boxH: 56,
			maxSize: 42,
			minSize: 8,
			maxLines: 3,
			fontRev,
		});
		const g = uid("g");
		const spot = uid("l");
		return (
			<>
				<defs>
					<linearGradient
						id={g}
						gradientUnits="userSpaceOnUse"
						x1="0"
						y1={r1(l.bounds.top)}
						x2="0"
						y2={r1(l.bounds.bottom)}
					>
						<stop offset="0.1" stopColor="#fff" />
						<stop offset="0.48" stopColor="#edeae0" />
						<stop offset="1" stopColor="#6b685f" />
					</linearGradient>
					<radialGradient id={spot} cx=".5" cy="0" r=".7">
						<stop stopColor="#fff" stopOpacity=".13" />
						<stop offset="1" stopColor="#fff" stopOpacity="0" />
					</radialGradient>
				</defs>
				<rect
					x="24"
					y="24"
					width="192"
					height="72"
					rx="8"
					fill={BOARD}
					stroke="var(--t-rim)"
				/>
				<rect
					x="24"
					y="24"
					width="192"
					height="72"
					rx="8"
					fill={`url(#${spot})`}
				/>
				<Lines layout={l} font={FONTS.semi} fill={`url(#${g})`} />
			</>
		);
	},

	"image-filled-text": ({ text, uid, fontRev }) => {
		const l = fitTextLines(text, {
			font: FONTS.dense,
			boxW: 204,
			boxH: 90,
			maxSize: 64,
			minSize: 9,
			maxLines: 4,
			fontRev,
		});
		const m = uid("m");
		const s = uid("s");
		const g = uid("g");
		const top = l.bounds.top;
		const h = Math.max(24, l.bounds.height);
		const at = (k: number) => r1(top + h * k);
		const waves = [0.8, 0.87, 0.94]
			.map((k, i) => `M${116 + i * 6} ${at(k)}h${50 - i * 12}`)
			.join("");
		return (
			<>
				<defs>
					<mask
						id={m}
						maskUnits="userSpaceOnUse"
						x="0"
						y="0"
						width={W}
						height={H}
					>
						<Lines layout={l} font={FONTS.dense} fill="#fff" />
					</mask>
					<linearGradient
						id={s}
						gradientUnits="userSpaceOnUse"
						x1="0"
						x2="0"
						y1={at(0)}
						y2={at(0.72)}
					>
						<stop offset="0" stopColor="#4c1400" />
						<stop offset="0.45" stopColor="#a82f00" />
						<stop offset="0.82" stopColor={A} />
						<stop offset="1" stopColor="#e08256" />
					</linearGradient>
					<radialGradient
						id={g}
						gradientUnits="userSpaceOnUse"
						cx="140"
						cy={at(0.56)}
						r={r1(clamp(h * 0.55, 22, 42))}
					>
						<stop offset="0" stopColor="#eba37c" stopOpacity="0.82" />
						<stop offset="0.48" stopColor="#e27948" stopOpacity="0.42" />
						<stop offset="1" stopColor="#e27948" stopOpacity="0" />
					</radialGradient>
				</defs>
				<g mask={`url(#${m})`}>
					<path fill={`url(#${s})`} d="M0 0h240v120H0z" />
					<rect x="0" y="0" width={W} height={H} fill={`url(#${g})`} />
					<path
						fill="#b8491f"
						d={ridgePath(
							[
								[14, 0.58],
								[34, 0.42],
								[52, 0.56],
								[74, 0.38],
								[98, 0.62],
								[140, 0.64],
								[166, 0.4],
								[184, 0.52],
								[204, 0.36],
								[226, 0.55],
							],
							top,
							h,
						)}
					/>
					<path
						fill={AD}
						d={ridgePath(
							[
								[14, 0.52],
								[30, 0.62],
								[48, 0.55],
								[84, 0.74],
								[150, 0.74],
								[178, 0.56],
								[196, 0.66],
								[226, 0.5],
							],
							top,
							h,
						)}
					/>
					<path fill="#4d1600" d={`M0 ${at(0.74)}h240v60H0z`} />
					<path
						fill="none"
						stroke="#d97b4e"
						strokeWidth="1.4"
						opacity="0.78"
						strokeLinecap="round"
						d={waves}
					/>
					<path
						fill="#2d0b02"
						d={`M0 ${at(0.84)}c40-3 66 2 82 20H0zM240 ${at(0.8)}c-40-2-70 6-84 24h84z`}
					/>
				</g>
			</>
		);
	},

	// Row 2: Emphasis --------------------------------------------------------
	"serif-accent": ({ text, fontRev }) => {
		const res = layoutAccentWords(text, {
			mode: "last-word",
			baseFont: FONTS.sans,
			accentFont: FONTS.italic,
			accentScale: 1.08,
			extraGap: 0.04,
			boxW: 204,
			boxH: 88,
			maxSize: 44,
			minSize: 6.5,
			maxLines: 5,
			fontRev,
		});
		const ranges = segmentGraphemeRanges(res.segments);
		return (
			<>
				{res.segments.map((seg, idx) => (
					<SegmentWord
						key={`${seg.line}-${r1(seg.x)}-${seg.text}`}
						seg={seg}
						range={ranges[idx]}
						{...segmentNeighbors(ranges, idx)}
						font={seg.font ?? FONTS.sans}
						rtl={res.rtl}
						fill={seg.role === "accent" ? A : INK}
					/>
				))}
			</>
		);
	},

	"two-tone-headline": ({ text, fontRev }) => {
		const res = layoutAccentWords(text, {
			mode: "two-tone",
			baseFont: FONTS.sans,
			boxW: 204,
			boxH: 88,
			maxSize: 44,
			minSize: 6.5,
			maxLines: 5,
			fontRev,
		});
		const ranges = segmentGraphemeRanges(res.segments);
		return (
			<>
				{res.segments.map((seg, idx) => (
					<SegmentWord
						key={`${seg.line}-${r1(seg.x)}-${seg.text}`}
						seg={seg}
						range={ranges[idx]}
						{...segmentNeighbors(ranges, idx)}
						font={FONTS.sans}
						rtl={res.rtl}
						fill={seg.role === "muted" ? SOFT : INK}
					/>
				))}
			</>
		);
	},

	"highlighted-text": ({ text, fontRev }) => {
		const res = layoutAccentWords(text, {
			mode: "last-word",
			baseFont: FONTS.sans,
			extraGap: 0.14,
			boxW: 192,
			boxH: 82,
			maxSize: 40,
			minSize: 6.5,
			maxLines: 5,
			fontRev,
		});
		const padX = clamp(res.fontSize * 0.18, 2.2, 6);
		const padY = clamp(res.fontSize * 0.14, 1.8, 5);
		const ranges = segmentGraphemeRanges(res.segments);
		return (
			<>
				{res.segments.map((seg) =>
					seg.role === "accent" ? (
						<rect
							key={`hl-${seg.line}-${r1(seg.x)}`}
							x={r1(seg.x - padX)}
							y={r1(seg.y - seg.height - padY * 0.6)}
							width={r1(seg.width + padX * 2)}
							height={r1(seg.height + padY * 1.65)}
							fill={AP}
						/>
					) : null,
				)}
				{res.segments.map((seg, idx) => (
					<SegmentWord
						key={`${seg.line}-${r1(seg.x)}-${seg.text}`}
						seg={seg}
						range={ranges[idx]}
						{...segmentNeighbors(ranges, idx)}
						font={FONTS.sans}
						rtl={res.rtl}
						fill={seg.role === "accent" ? K : INK}
					/>
				))}
			</>
		);
	},

	"pill-word": ({ text, fontRev }) => {
		const res = layoutAccentWords(text, {
			mode: "last-word",
			baseFont: FONTS.sans,
			extraGap: 0.24,
			boxW: 184,
			boxH: 78,
			maxSize: 36,
			minSize: 6.5,
			maxLines: 5,
			fontRev,
		});
		const padX = clamp(res.fontSize * 0.28, 3, 10);
		const padY = clamp(res.fontSize * 0.2, 2, 6.5);
		const ranges = segmentGraphemeRanges(res.segments);
		return (
			<>
				{res.segments.map((seg) => {
					if (seg.role !== "accent") return null;
					const h = seg.height + padY * 1.85;
					return (
						<rect
							key={`pl-${seg.line}-${r1(seg.x)}`}
							x={r1(seg.x - padX)}
							y={r1(seg.y - seg.height - padY * 0.72)}
							width={r1(seg.width + padX * 2)}
							height={r1(h)}
							rx={r1(h / 2)}
							fill={A}
						/>
					);
				})}
				{res.segments.map((seg, idx) => (
					<SegmentWord
						key={`${seg.line}-${r1(seg.x)}-${seg.text}`}
						seg={seg}
						range={ranges[idx]}
						{...segmentNeighbors(ranges, idx)}
						font={FONTS.sans}
						rtl={res.rtl}
						fill={seg.role === "accent" ? "#fff" : INK}
					/>
				))}
			</>
		);
	},

	// Row 3: Details & Pen ---------------------------------------------------
	"inline-image": ({ text, uid, fontRev }) => {
		const res = layoutInlineImage(text, {
			font: FONTS.sans,
			boxW: 202,
			boxH: 84,
			maxSize: 36,
			minSize: 8,
			fontRev,
		});
		const sky = uid("s");
		const ranges = segmentGraphemeRanges(res.segments);
		return (
			<>
				<defs>
					<linearGradient id={sky} x2="0" y2="1">
						<stop offset="0" stopColor={AP} />
						<stop offset="1" stopColor={A} />
					</linearGradient>
				</defs>
				{res.segments.map((seg, i) => {
					if (seg.kind === "image") {
						const clipId = uid(`c${i}`);
						const { x, y, width: w, height: h } = seg;
						return (
							<g key={`img-${seg.line}-${r1(seg.x)}`}>
								<defs>
									<clipPath id={clipId}>
										<rect
											x={r1(x)}
											y={r1(y)}
											width={r1(w)}
											height={r1(h)}
											rx={r1(h / 2)}
										/>
									</clipPath>
								</defs>
								<g clipPath={`url(#${clipId})`}>
									<rect
										x={r1(x)}
										y={r1(y)}
										width={r1(w)}
										height={r1(h)}
										fill={`url(#${sky})`}
									/>
									<circle
										cx={r1(x + w * 0.7)}
										cy={r1(y + h * 0.34)}
										r={r1(h * 0.17)}
										fill="#fff"
									/>
									<path
										fill={AD}
										d={`M${r1(x - 2)} ${r1(y + h * 0.74)}c${r1(w * 0.22)}-${r1(h * 0.3)} ${r1(w * 0.38)}-${r1(h * 0.28)} ${r1(w * 0.56)}-${r1(h * 0.06)}s${r1(w * 0.3)} ${r1(h * 0.14)} ${r1(w * 0.52)}-${r1(h * 0.14)}V${r1(y + h + 4)}H${r1(x - 2)}z`}
									/>
									<path
										fill={K}
										d={`M${r1(x - 2)} ${r1(y + h * 0.9)}c${r1(w * 0.32)}-${r1(h * 0.16)} ${r1(w * 0.56)} ${r1(h * 0.04)} ${r1(w + 4)}-${r1(h * 0.1)}V${r1(y + h + 4)}H${r1(x - 2)}z`}
									/>
								</g>
							</g>
						);
					}
					return (
						<SegmentWord
							key={`${seg.line}-${r1(seg.x)}-${seg.text}`}
							seg={seg}
							range={ranges[i]}
							{...segmentNeighbors(ranges, i)}
							font={FONTS.sans}
							rtl={res.rtl}
							fill={INK}
						/>
					);
				})}
			</>
		);
	},

	"hand-drawn-underline": ({ text, fontRev }) => {
		const res = layoutAccentWords(text, {
			mode: "last-word",
			baseFont: FONTS.sans,
			boxW: 204,
			boxH: 82,
			maxSize: 42,
			minSize: 8.5,
			fontRev,
		});
		const sw = clamp(res.fontSize * 0.12, 1.8, 4.5);
		const ranges = segmentGraphemeRanges(res.segments);
		return (
			<>
				{res.segments.map((seg, idx) => (
					<g key={`${seg.line}-${r1(seg.x)}-${seg.text}`}>
						<SegmentWord
							seg={seg}
							range={ranges[idx]}
							{...segmentNeighbors(ranges, idx)}
							font={FONTS.sans}
							rtl={res.rtl}
							fill={INK}
						/>
						{seg.role === "accent" ? (
							<path
								fill={A}
								d={`M${r1(seg.x - seg.width * 0.03)} ${r1(seg.y + sw * 2.2)}C${r1(seg.x + seg.width * 0.2)} ${r1(seg.y + sw * 1.1)} ${r1(seg.x + seg.width * 0.62)} ${r1(seg.y + sw * 0.7)} ${r1(seg.x + seg.width * 1.04)} ${r1(seg.y + sw * 0.95)}C${r1(seg.x + seg.width * 1.05)} ${r1(seg.y + sw * 1.0)} ${r1(seg.x + seg.width * 1.05)} ${r1(seg.y + sw * 1.35)} ${r1(seg.x + seg.width * 1.02)} ${r1(seg.y + sw * 1.4)}C${r1(seg.x + seg.width * 0.72)} ${r1(seg.y + sw * 1.5)} ${r1(seg.x + seg.width * 0.42)} ${r1(seg.y + sw * 1.9)} ${r1(seg.x + seg.width * 0.26)} ${r1(seg.y + sw * 2.35)}C${r1(seg.x + seg.width * 0.5)} ${r1(seg.y + sw * 2.1)} ${r1(seg.x + seg.width * 0.7)} ${r1(seg.y + sw * 2.1)} ${r1(seg.x + seg.width * 0.85)} ${r1(seg.y + sw * 2.2)}C${r1(seg.x + seg.width * 0.86)} ${r1(seg.y + sw * 2.3)} ${r1(seg.x + seg.width * 0.86)} ${r1(seg.y + sw * 2.5)} ${r1(seg.x + seg.width * 0.84)} ${r1(seg.y + sw * 2.55)}C${r1(seg.x + seg.width * 0.58)} ${r1(seg.y + sw * 2.65)} ${r1(seg.x + seg.width * 0.3)} ${r1(seg.y + sw * 2.95)} ${r1(seg.x + seg.width * 0.08)} ${r1(seg.y + sw * 3.55)}C${r1(seg.x + seg.width * 0.05)} ${r1(seg.y + sw * 3.6)} ${r1(seg.x + seg.width * 0.05)} ${r1(seg.y + sw * 3.35)} ${r1(seg.x + seg.width * 0.07)} ${r1(seg.y + sw * 3.2)}C${r1(seg.x + seg.width * 0.14)} ${r1(seg.y + sw * 2.85)} ${r1(seg.x + seg.width * 0.2)} ${r1(seg.y + sw * 2.55)} ${r1(seg.x + seg.width * 0.28)} ${r1(seg.y + sw * 2.3)}C${r1(seg.x + seg.width * 0.15)} ${r1(seg.y + sw * 2.5)} ${r1(seg.x + seg.width * 0.04)} ${r1(seg.y + sw * 2.75)} ${r1(seg.x - seg.width * 0.02)} ${r1(seg.y + sw * 2.95)}C${r1(seg.x - seg.width * 0.05)} ${r1(seg.y + sw * 2.95)} ${r1(seg.x - seg.width * 0.06)} ${r1(seg.y + sw * 2.45)} ${r1(seg.x - seg.width * 0.03)} ${r1(seg.y + sw * 2.2)}z`}
							/>
						) : null}
					</g>
				))}
			</>
		);
	},

	"script-text": ({ text, fontRev }) => {
		const l = fitTextLines(text, {
			font: FONTS.script,
			boxW: 192,
			boxH: 76,
			cy: 55,
			maxSize: 48,
			minSize: 8.5,
			maxLines: 4,
			fontRev,
		});
		const last = l.lines[l.lines.length - 1];
		const swY = last ? last.y + clamp(l.fontSize * 0.22, 4, 12) : 88;
		const x0 = Math.max(24, (last?.left ?? 58) - 6);
		const x1 = Math.min(216, (last?.left ?? 58) + (last?.width ?? 124) + 12);
		return (
			<g transform="rotate(-5 120 60)">
				<Lines layout={l} font={FONTS.script} fill={A} />
				<path
					fill={A}
					d={`M${r1(x0)} ${r1(swY + 5)}C${r1(x0 + (x1 - x0) * 0.3)} ${r1(swY - 3)} ${r1(x0 + (x1 - x0) * 0.7)} ${r1(swY - 5)} ${r1(x1)} ${r1(swY - 1)}c1.6.3 1.5 1.4 0 1.6C${r1(x0 + (x1 - x0) * 0.72)} ${r1(swY - 1)} ${r1(x0 + (x1 - x0) * 0.34)} ${r1(swY + 1)} ${r1(x0 + 2)} ${r1(swY + 6.5)}c-1.8.4-3-.7-2-1.5z`}
				/>
			</g>
		);
	},

	blackletter: ({ text, fontRev }) => {
		const l = fitTextLines(text, {
			font: FONTS.black,
			boxW: 202,
			boxH: 88,
			maxSize: 56,
			minSize: 9,
			maxLines: 4,
			fontRev,
		});
		return <Lines layout={l} font={FONTS.black} fill={INK} />;
	},

	// Row 4: Typefaces -------------------------------------------------------
	"editorial-serif": ({ text, fontRev }) => {
		const l = fitTextLines(text, {
			font: FONTS.serif,
			boxW: 202,
			boxH: 88,
			maxSize: 56,
			minSize: 9,
			maxLines: 4,
			fontRev,
		});
		return <Lines layout={l} font={FONTS.serif} fill={INK} />;
	},

	"light-display": ({ text, fontRev }) => {
		const l = fitTextLines(text, {
			font: FONTS.thin,
			boxW: 202,
			boxH: 88,
			maxSize: 54,
			minSize: 8.5,
			maxLines: 4,
			fontRev,
		});
		return <Lines layout={l} font={FONTS.thin} fill={INK} />;
	},

	"tight-grotesk": ({ text, fontRev }) => {
		const l = fitTextLines(text, {
			font: FONTS.tight,
			boxW: 202,
			boxH: 88,
			maxSize: 56,
			minSize: 8.5,
			maxLines: 4,
			fontRev,
		});
		return <Lines layout={l} font={FONTS.tight} fill={INK} />;
	},

	"condensed-caps": ({ text, fontRev }) => {
		const l = fitTextLines(text, {
			font: FONTS.condensed,
			boxW: 208,
			boxH: 96,
			maxSize: 78,
			minSize: 10,
			maxLines: 4,
			fontRev,
		});
		return <Lines layout={l} font={FONTS.condensed} fill={INK} />;
	},

	// Row 5: Scale & Screens -------------------------------------------------
	"giant-wordmark": ({ text, uid, fontRev }) => {
		const l = fitTextLines(text, {
			font: FONTS.heavy,
			boxW: 184,
			boxH: 58,
			cy: 75,
			maxSize: 52,
			minSize: 7.5,
			maxLines: 4,
			valign: "bottom",
			fontRev,
		});
		const clipId = uid("c");
		// Push the final line slightly below the viewport edge so the wordmark crops like a footer.
		const shift = l.lines.length === 1 ? l.fontSize * 0.2 : l.fontSize * 0.05;
		return (
			<>
				<defs>
					<clipPath id={clipId}>
						<rect x="28" y="16" width="184" height="88" rx="7" />
					</clipPath>
				</defs>
				<g clipPath={`url(#${clipId})`}>
					<Lines layout={l} font={FONTS.heavy} fill={INK} dy={shift} />
				</g>
				<path
					fill="none"
					stroke={SOFT}
					strokeWidth="3"
					strokeLinecap="round"
					opacity=".45"
					d="M42 30h22M42 38h34M42 46h27M150 30h20M150 38h30"
				/>
				<rect
					x="28"
					y="16"
					width="184"
					height="88"
					rx="7"
					fill="none"
					stroke={SOFT}
					strokeWidth="1"
				/>
			</>
		);
	},

	"mono-label": ({ text, fontRev }) => {
		const l = fitTextLines(text, {
			font: FONTS.mono,
			boxW: 176,
			boxH: 74,
			cx: 126,
			maxSize: 21,
			minSize: 7.5,
			maxLines: 4,
			fontRev,
		});
		const first = l.lines[0];
		const sq = clamp(l.fontSize * 0.44, 3.8, 7.5);
		const sx = first ? Math.max(18, first.left - sq - 6) : 34;
		const sy = first ? first.y - l.ascent * 0.5 - sq / 2 : 56;
		return (
			<>
				{!l.rtl ? (
					<rect
						x={r1(sx)}
						y={r1(sy)}
						width={r1(sq)}
						height={r1(sq)}
						fill={MUTED}
					/>
				) : null}
				<Lines layout={l} font={FONTS.mono} fill={MUTED} />
				{l.rtl && first ? (
					<rect
						x={r1(Math.min(220, first.left + first.width + 6))}
						y={r1(sy)}
						width={r1(sq)}
						height={r1(sq)}
						fill={MUTED}
					/>
				) : null}
			</>
		);
	},

	"pixel-type": ({ text, fontRev }) => {
		const l = fitTextLines(text, {
			font: FONTS.pixel,
			boxW: 196,
			boxH: 82,
			maxSize: 34,
			minSize: 6.8,
			maxLines: 5,
			fontRev,
		});
		const off = clamp(l.fontSize * 0.1, 0.8, 3.2);
		return (
			<g style={{ shapeRendering: "crispEdges" }}>
				<Lines layout={l} font={FONTS.pixel} fill={A} dx={off} dy={off} />
				<Lines layout={l} font={FONTS.pixel} fill={INK} />
			</g>
		);
	},

	"led-text": ({ text, uid, fontRev, visible }) => {
		const l = fitTextLines(text, {
			font: FONTS.heavy,
			boxW: 168,
			boxH: 56,
			maxSize: 46,
			minSize: 9,
			maxLines: 3,
			fontRev,
		});
		const f = uid("b");
		if (!visible) {
			return (
				<>
					<rect
						x="26"
						y="21"
						width="188"
						height="78"
						rx="8"
						fill={BOARD}
						stroke="var(--t-rim)"
					/>
					<Lines layout={l} font={FONTS.heavy} fill={A} />
				</>
			);
		}
		const { litPath, offPath, dotRadius, glowWidth } = sampleLedDots(
			l,
			FONTS.heavy,
			fontRev,
		);
		return (
			<>
				<defs>
					<filter
						id={f}
						filterUnits="userSpaceOnUse"
						x="0"
						y="0"
						width={W}
						height={H}
						colorInterpolationFilters="sRGB"
					>
						<feGaussianBlur stdDeviation="2.1" />
					</filter>
				</defs>
				<rect
					x="26"
					y="21"
					width="188"
					height="78"
					rx="8"
					fill={BOARD}
					stroke="var(--t-rim)"
				/>
				<path
					d={offPath}
					fill="none"
					stroke="#3b3831"
					strokeWidth={r1(dotRadius * 0.9)}
					strokeLinecap="round"
				/>
				{litPath ? (
					<g data-ch-soft="">
						<path
							d={litPath}
							fill="none"
							stroke={A}
							strokeWidth={r1(glowWidth)}
							strokeLinecap="round"
							opacity=".8"
							filter={`url(#${f})`}
						/>
						<path
							d={litPath}
							fill="none"
							stroke="#ee5f2c"
							strokeWidth={r1(dotRadius * 1.05)}
							strokeLinecap="round"
						/>
						<path
							d={litPath}
							fill="none"
							stroke="#ffe3d3"
							strokeWidth={r1(dotRadius * 0.44)}
							strokeLinecap="round"
						/>
					</g>
				) : null}
			</>
		);
	},

	// Row 6: Dots & Code -----------------------------------------------------
	"particle-text": ({ text, fontRev, visible }) => {
		const l = fitTextLines(text, {
			font: FONTS.dense,
			boxW: 174,
			boxH: 82,
			cx: 108,
			maxSize: 54,
			minSize: 9,
			maxLines: 4,
			fontRev,
		});
		if (!visible) return <Lines layout={l} font={FONTS.dense} fill={A} />;
		const { buckets, loose, sizes } = sampleParticles(l, FONTS.dense, fontRev);
		return (
			<g data-ch-soft="">
				{buckets.map((d, i) =>
					d ? (
						<path
							key={`p-${sizes[i]}`}
							d={d}
							fill="none"
							stroke={A}
							strokeWidth={r1(sizes[i])}
							strokeLinecap="round"
						/>
					) : null,
				)}
				{loose ? (
					<path
						d={loose}
						fill="none"
						stroke={INK}
						strokeWidth="1"
						strokeLinecap="round"
					/>
				) : null}
			</g>
		);
	},

	"ascii-text": ({ text, fontRev, visible }) => {
		const l = fitTextLines(text, {
			font: FONTS.heavy,
			boxW: 204,
			boxH: 88,
			maxSize: 56,
			minSize: 9,
			maxLines: 4,
			fontRev,
		});
		if (!visible) return <Lines layout={l} font={FONTS.mono} fill={A} />;
		const { denseRows, lightRows, cellW, cellH, originX, originY } =
			sampleAscii(l, FONTS.heavy, fontRev);
		const fs = Math.min(cellH * 0.92, cellW * 1.66);
		const style: React.CSSProperties = {
			fontFamily: MONO_STACK,
			fontWeight: 700,
			fontSize: `${r1(fs)}px`,
			whiteSpace: "pre",
		};
		return (
			<g data-ch-soft="" style={{ textRendering: "geometricPrecision" }}>
				<text fill={A} style={style}>
					{denseRows.map((row, r) => {
						const ry = r1(originY + (r + 0.82) * cellH);
						return (
							<tspan key={`d-${ry}`} x={r1(originX)} y={ry}>
								{row}
							</tspan>
						);
					})}
				</text>
				<text fill={AM} style={style}>
					{lightRows.map((row, r) => {
						const ry = r1(originY + (r + 0.82) * cellH);
						return (
							<tspan key={`l-${ry}`} x={r1(originX)} y={ry}>
								{row}
							</tspan>
						);
					})}
				</text>
			</g>
		);
	},

	"marquee-text": ({ text, uid, fontRev, visible }) => {
		const l = fitTextLines(text, {
			font: FONTS.heavy,
			boxW: 192,
			boxH: 80,
			maxSize: 52,
			minSize: 10,
			maxLines: 3,
			fontRev,
		});
		const f = uid("b");
		const depth = clamp(l.fontSize * 0.085, 2, 5);
		const rimW = clamp(l.fontSize * 0.06, 1.2, 2.8);
		const sideSteps = Math.max(2, Math.round(depth));
		const bulbs = visible ? sampleMarqueeBulbs(l, FONTS.heavy, fontRev) : null;
		return (
			<>
				<defs>
					<filter
						id={f}
						filterUnits="userSpaceOnUse"
						x="-20"
						y="-20"
						width="280"
						height="160"
						colorInterpolationFilters="sRGB"
					>
						<feGaussianBlur stdDeviation="1.6" />
					</filter>
				</defs>
				<g transform="translate(1.5 -1.5)">
					{Array.from({ length: sideSteps }, (_, i) => {
						const k = sideSteps - i;
						return (
							<Lines
								key={k}
								layout={l}
								font={FONTS.heavy}
								dx={-k * 0.9}
								dy={k * 0.9}
								fill={AD}
								stroke={AD}
								strokeWidth={r1(rimW)}
								strokeLinejoin="round"
								noLetterAnim
							/>
						);
					})}
					<Lines
						layout={l}
						font={FONTS.heavy}
						fill={A}
						stroke={A}
						strokeWidth={r1(rimW)}
						strokeLinejoin="round"
					/>
					<Lines layout={l} font={FONTS.heavy} fill="#2b2822" />
					{bulbs?.bulbsPath ? (
						<>
							<path
								d={bulbs.bulbsPath}
								fill="none"
								stroke="#ff8a5c"
								strokeWidth={r1(bulbs.glowSize)}
								strokeLinecap="round"
								opacity=".8"
								filter={`url(#${f})`}
							/>
							<path
								d={bulbs.bulbsPath}
								fill="none"
								stroke="#fff3df"
								strokeWidth={r1(bulbs.bulbSize)}
								strokeLinecap="round"
							/>
						</>
					) : null}
				</g>
			</>
		);
	},

	"glow-text": ({ text, uid, fontRev }) => {
		const l = fitTextLines(text, {
			font: FONTS.neon,
			boxW: 178,
			boxH: 64,
			maxSize: 48,
			minSize: 8.5,
			maxLines: 3,
			fontRev,
		});
		const wide = uid("b");
		const tight = uid("s");
		const outer = clamp(l.fontSize * 0.14, 2, 7);
		const mid = clamp(l.fontSize * 0.055, 0.9, 2.4);
		return (
			<>
				<defs>
					<filter
						id={wide}
						filterUnits="userSpaceOnUse"
						x="0"
						y="0"
						width={W}
						height={H}
						colorInterpolationFilters="sRGB"
					>
						<feGaussianBlur stdDeviation="6.5" />
					</filter>
					<filter
						id={tight}
						filterUnits="userSpaceOnUse"
						x="0"
						y="0"
						width={W}
						height={H}
						colorInterpolationFilters="sRGB"
					>
						<feGaussianBlur stdDeviation="1.9" />
					</filter>
				</defs>
				<rect
					x="20"
					y="20"
					width="200"
					height="80"
					rx="9"
					fill={BOARD}
					stroke="var(--t-rim)"
				/>
				<Lines
					layout={l}
					font={FONTS.neon}
					fill="none"
					stroke={A}
					strokeWidth={r1(outer)}
					strokeLinejoin="round"
					filter={`url(#${wide})`}
				/>
				<Lines
					layout={l}
					font={FONTS.neon}
					fill={A}
					stroke={A}
					strokeWidth={r1(mid)}
					strokeLinejoin="round"
					filter={`url(#${tight})`}
				/>
				<Lines
					layout={l}
					font={FONTS.neon}
					fill="#ff8a5c"
					stroke="#ff8a5c"
					strokeWidth="0.5"
					strokeLinejoin="round"
				/>
				<Lines layout={l} font={FONTS.neon} fill="#fff6ef" />
			</>
		);
	},

	// Row 7: Shine & Glass ---------------------------------------------------
	"chrome-text": ({ text, uid, fontRev }) => {
		const l = fitTextLines(text, {
			font: FONTS.wide,
			boxW: 202,
			boxH: 88,
			maxSize: 52,
			minSize: 6.5,
			maxLines: 5,
			fontRev,
		});
		const strokeW = clamp(l.fontSize * 0.06, 0.7, 3.2);
		const top = l.bounds.top;
		return (
			<>
				<defs>
					{l.lines.map((line, lineIdx) => {
						const ly0 = line.y - l.ascent;
						const ly1 = line.y + l.descent * 0.35;
						const lid = uid(`ln-${r1(line.y).replace(".", "_")}`);
						const at = (k: number) => r1(ly0 + (ly1 - ly0) * k);
						return (
							<React.Fragment key={lid}>
								<linearGradient
									id={`${lid}-b`}
									gradientUnits="userSpaceOnUse"
									x1="0"
									x2="0"
									y1={at(0)}
									y2={at(1)}
								>
									<stop offset="0" stopColor="#fff" />
									<stop offset="0.35" stopColor="#b9b5a8" />
									<stop offset="0.5" stopColor="#4a473f" />
									<stop offset="0.62" stopColor={AD} />
									<stop offset="0.8" stopColor="#eab69d" />
									<stop offset="1" stopColor="#77746a" />
								</linearGradient>
								<linearGradient
									id={`${lid}-u`}
									gradientUnits="userSpaceOnUse"
									x1="0"
									x2="0"
									y1={at(0)}
									y2={at(1)}
								>
									<stop offset="0" stopColor="#8d8a80" />
									<stop offset="0.3" stopColor="#f4f2ea" />
									<stop offset="0.52" stopColor="#fff" />
								</linearGradient>
								<linearGradient
									id={`${lid}-l`}
									gradientUnits="userSpaceOnUse"
									x1="0"
									x2="0"
									y1={at(0)}
									y2={at(1)}
								>
									<stop offset="0.48" stopColor={K} />
									<stop offset="0.64" stopColor="#6a1c00" />
									<stop offset="0.82" stopColor="#e3875f" />
									<stop offset="1" stopColor="#fff0e6" />
								</linearGradient>
								<mask
									id={`${lid}-m`}
									maskUnits="userSpaceOnUse"
									x="0"
									y="0"
									width={W}
									height={H}
								>
									<SingleLineText
										line={line}
										lineIndex={lineIdx}
										lines={l.lines}
										font={FONTS.wide}
										fontSize={l.fontSize}
										ascent={l.ascent}
										rtl={l.rtl}
										x={l.bounds.cx}
										y={line.y}
										fill="#fff"
										stroke="#000"
										strokeWidth={r1(strokeW * 1.1)}
										strokeLinejoin="round"
									/>
								</mask>
							</React.Fragment>
						);
					})}
				</defs>
				{l.lines.map((line, lineIdx) => {
					const ly0 = line.y - l.ascent;
					const ly1 = line.y + l.descent * 0.35;
					const lid = uid(`ln-${r1(line.y).replace(".", "_")}`);
					const hy = r1(ly0 + (ly1 - ly0) * 0.52);
					let wave = `M0 ${hy}`;
					for (let x = 0; x < 242; x += 22)
						wave += `q5.5-${x % 4 ? 3.5 : 2} 11 0t11 0`;
					return (
						<g key={lid}>
							<SingleLineText
								line={line}
								lineIndex={lineIdx}
								lines={l.lines}
								font={FONTS.wide}
								fontSize={l.fontSize}
								ascent={l.ascent}
								rtl={l.rtl}
								x={l.bounds.cx + 1}
								y={line.y + 1.8}
								fill={K}
								stroke={K}
								strokeWidth={r1(strokeW)}
								strokeLinejoin="round"
							/>
							<SingleLineText
								line={line}
								lineIndex={lineIdx}
								lines={l.lines}
								font={FONTS.wide}
								fontSize={l.fontSize}
								ascent={l.ascent}
								rtl={l.rtl}
								x={l.bounds.cx}
								y={line.y}
								fill={`url(#${lid}-b)`}
								stroke="#d8d5ca"
								strokeWidth="0.55"
							/>
							<g mask={`url(#${lid}-m)`}>
								<path
									fill={`url(#${lid}-u)`}
									d={`M0 ${r1(ly0 - 18)}h240v${r1(ly1 - ly0 + 36)}H0z`}
								/>
								<path
									fill={`url(#${lid}-l)`}
									d={`${wave}V${r1(ly1 + 18)}H0z`}
								/>
							</g>
						</g>
					);
				})}
				<path
					fill="#fff"
					d={`${starPath(clamp(l.bounds.left + 12, 18, 220), Math.max(12, top + 3), clamp(l.fontSize * 0.16, 4, 8.5))}${starPath(clamp(l.bounds.right - 14, 24, 224), Math.max(14, top + 5), clamp(l.fontSize * 0.12, 3, 6.5))}`}
				/>
			</>
		);
	},

	"bubble-text": ({ text, uid, fontRev }) => {
		const l = fitTextLines(text, {
			font: FONTS.round,
			boxW: 202,
			boxH: 88,
			maxSize: 54,
			minSize: 9,
			maxLines: 4,
			fontRev,
		});
		const f = uid("p");
		const s = clamp(l.fontSize / 54, 0.35, 1);
		return (
			<>
				<defs>
					<filter
						id={f}
						filterUnits="userSpaceOnUse"
						x="-20"
						y="-20"
						width="280"
						height="160"
						colorInterpolationFilters="sRGB"
					>
						<feOffset in="SourceAlpha" dx={r1(-2 * s)} dy={r1(-4 * s)} />
						<feGaussianBlur stdDeviation={r1(2.6 * s)} />
						<feComposite in="SourceAlpha" operator="out" result="o" />
						<feFlood floodColor="#7a1e00" floodOpacity=".78" />
						<feComposite in2="o" operator="in" />
						<feComposite in2="SourceAlpha" operator="in" result="d" />
						<feOffset in="SourceAlpha" dx={r1(2.6 * s)} dy={r1(4.2 * s)} />
						<feGaussianBlur stdDeviation={r1(2.8 * s)} />
						<feComposite in="SourceAlpha" operator="out" result="q" />
						<feFlood floodColor="#ffab85" floodOpacity=".75" />
						<feComposite in2="q" operator="in" />
						<feComposite in2="SourceAlpha" operator="in" result="hi" />
						<feGaussianBlur in="SourceAlpha" stdDeviation={r1(2.4 * s)} />
						<feColorMatrix
							values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 14 -11.5"
							result="e"
						/>
						<feOffset in="e" dx={r1(1.3 * s)} dy={r1(1.9 * s)} result="e2" />
						<feComposite in="e" in2="e2" operator="out" />
						<feGaussianBlur stdDeviation=".45" />
						<feColorMatrix
							values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 1.8 -.25"
							result="g"
						/>
						<feFlood floodColor="#fff" />
						<feComposite in2="g" operator="in" result="shine" />
						<feMerge>
							<feMergeNode in="SourceGraphic" />
							<feMergeNode in="hi" />
							<feMergeNode in="d" />
							<feMergeNode in="shine" />
						</feMerge>
					</filter>
				</defs>
				<Lines layout={l} font={FONTS.round} fill={A} filter={`url(#${f})`} />
			</>
		);
	},

	"glass-text": ({ text, uid, fontRev }) => {
		const l = heavyFit(text, fontRev, { boxW: 190, maxSize: 54 });
		const m = uid("m");
		const b = uid("b");
		const sh = uid("s");
		const edge = uid("e");
		const balls = (
			<>
				<circle cx="66" cy="54" r="37" fill={A} />
				<circle cx="174" cy="52" r="35" fill={AD} />
				<circle cx="121" cy="70" r="34" fill="#8b8672" />
			</>
		);
		return (
			<>
				<defs>
					<mask
						id={m}
						maskUnits="userSpaceOnUse"
						x="0"
						y="0"
						width={W}
						height={H}
					>
						<Lines layout={l} font={FONTS.heavy} fill="#fff" />
					</mask>
					<filter
						id={b}
						filterUnits="userSpaceOnUse"
						x="-20"
						y="-20"
						width="280"
						height="160"
						colorInterpolationFilters="sRGB"
					>
						<feGaussianBlur stdDeviation="5" />
					</filter>
					<filter
						id={sh}
						filterUnits="userSpaceOnUse"
						x="-20"
						y="-20"
						width="280"
						height="160"
						colorInterpolationFilters="sRGB"
					>
						<feGaussianBlur stdDeviation="2.2" />
					</filter>
					<linearGradient id={edge} x2="0" y2="1">
						<stop offset="0" stopColor="#fff" />
						<stop offset="0.5" stopColor="#fff4" />
						<stop offset="1" stopColor="#fff9" />
					</linearGradient>
				</defs>
				{balls}
				<Lines
					layout={l}
					font={FONTS.heavy}
					fill={K}
					opacity=".34"
					dx={1}
					dy={3}
					filter={`url(#${sh})`}
				/>
				<g mask={`url(#${m})`}>
					<path fill="#e9e5d8" d="M0 0h240v120H0z" />
					<g filter={`url(#${b})`}>{balls}</g>
					<path fill="#fff" opacity=".56" d="M0 0h240v120H0z" />
					<Lines
						layout={l}
						font={FONTS.heavy}
						fill="none"
						stroke={`url(#${edge})`}
						strokeWidth={r1(clamp(l.fontSize * 0.055, 0.9, 2.4))}
					/>
				</g>
			</>
		);
	},

	"reeded-glass-text": ({ text, uid, fontRev }) => {
		const l = heavyFit(text, fontRev, { boxW: 184, boxH: 76, maxSize: 52 });
		const fillGrad = uid("f");
		const ribGrad = uid("l");
		const count = 16;
		const s = 196 / count;
		let ribs = "";
		for (let i = 0; i < count; i++) {
			ribs += `M${r1(22 + i * s)} 20h${r1(s)}v80h-${r1(s)}z`;
		}
		return (
			<>
				<defs>
					<linearGradient
						id={fillGrad}
						gradientUnits="userSpaceOnUse"
						x1="28"
						x2="212"
						y1="0"
						y2="0"
					>
						<stop offset="0" stopColor={AD} />
						<stop offset="0.5" stopColor={A} />
						<stop offset="1" stopColor={AM} />
					</linearGradient>
					<linearGradient
						id={ribGrad}
						gradientUnits="userSpaceOnUse"
						x1="22"
						x2={r1(22 + s)}
						y1="0"
						y2="0"
						spreadMethod="repeat"
					>
						<stop stopColor="#fff" stopOpacity="var(--t-glare)" />
						<stop offset=".35" stopColor="#fff" stopOpacity=".05" />
						<stop offset=".75" stopColor={K} stopOpacity="0" />
						<stop offset="1" stopColor={K} stopOpacity=".26" />
					</linearGradient>
				</defs>
				<rect x="22" y="20" width="196" height="80" fill="var(--t-tint)" />
				<g data-ch-soft="">
					{Array.from({ length: count }, (_, i) => {
						const x = 22 + i * s;
						const c = x + s / 2;
						const cid = uid(`c${i}`);
						return (
							<g key={cid}>
								<defs>
									<clipPath id={cid}>
										<rect x={r1(x)} y="20" width={r1(s + 0.15)} height="80" />
									</clipPath>
								</defs>
								<g clipPath={`url(#${cid})`}>
									<g transform={`translate(${r1(c * -0.5)} 0) scale(1.5 1)`}>
										<Lines
											layout={l}
											font={FONTS.heavy}
											fill={`url(#${fillGrad})`}
											noLetterAnim
										/>
									</g>
								</g>
							</g>
						);
					})}
				</g>
				<path d={ribs} fill={`url(#${ribGrad})`} />
			</>
		);
	},

	// Row 8: Fluids & Lines --------------------------------------------------
	"liquid-text": ({ text, uid, fontRev }) => {
		const l = heavyFit(text, fontRev, { boxW: 190, boxH: 82, maxSize: 52 });
		const f = uid("g");
		const s = clamp(l.fontSize / 52, 0.35, 1);
		return (
			<>
				<defs>
					<filter
						id={f}
						filterUnits="userSpaceOnUse"
						x="-20"
						y="-20"
						width="280"
						height="160"
						colorInterpolationFilters="sRGB"
					>
						<feTurbulence
							type="fractalNoise"
							baseFrequency="0.065 0.09"
							numOctaves="2"
							seed="9"
							result="n"
						/>
						<feDisplacementMap
							in="SourceGraphic"
							in2="n"
							scale={r1(3.8 * s)}
							result="w"
						/>
						<feGaussianBlur in="w" stdDeviation={r1(1.8 * s)} />
						<feColorMatrix
							values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 22 -8.5"
							result="a"
						/>
						<feGaussianBlur in="a" stdDeviation={r1(1.6 * s)} />
						<feColorMatrix
							values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 14 -11.5"
							result="e"
						/>
						<feOffset in="e" dx=".7" dy="1.2" result="e2" />
						<feComposite in="e" in2="e2" operator="out" />
						<feGaussianBlur stdDeviation=".45" />
						<feColorMatrix
							values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 1.8 -.25"
							result="g"
						/>
						<feFlood floodColor="#fff" />
						<feComposite in2="g" operator="in" result="shine" />
						<feMerge>
							<feMergeNode in="a" />
							<feMergeNode in="shine" />
						</feMerge>
					</filter>
				</defs>
				<g filter={`url(#${f})`} fill={INK}>
					<Lines layout={l} font={FONTS.heavy} />
					<circle
						cx={r1(Math.max(18, l.bounds.left - 8))}
						cy={r1(Math.min(104, l.bounds.bottom + 4))}
						r={r1(clamp(4.4 * s, 2.2, 4.6))}
					/>
					<circle
						cx={r1(Math.max(26, l.bounds.left + 2))}
						cy={r1(Math.min(108, l.bounds.bottom + 8))}
						r={r1(clamp(2.4 * s, 1.4, 2.6))}
					/>
					<circle
						cx={r1(Math.min(222, l.bounds.right + 8))}
						cy={r1(Math.max(18, l.bounds.top - 4))}
						r={r1(clamp(4.6 * s, 2.2, 4.8))}
					/>
					<circle
						cx={r1(Math.min(230, l.bounds.right + 16))}
						cy={r1(Math.max(26, l.bounds.top + 3))}
						r={r1(clamp(2.4 * s, 1.4, 2.6))}
					/>
				</g>
			</>
		);
	},

	"drip-text": ({ text, fontRev, visible }) => {
		const l = heavyFit(text, fontRev, {
			boxW: 192,
			boxH: 64,
			cy: 48,
			maxSize: 50,
		});
		const drips = visible ? sampleDrips(l, FONTS.heavy, fontRev) : null;
		return (
			<>
				<Lines layout={l} font={FONTS.heavy} fill={A} />
				{drips?.dripPath ? <path d={drips.dripPath} fill={A} /> : null}
				{drips?.fallPath ? <path d={drips.fallPath} fill={A} /> : null}
				{drips?.glossPath ? (
					<path
						d={drips.glossPath}
						fill="none"
						stroke="#ffdcca"
						strokeWidth="1.05"
						strokeLinecap="round"
					/>
				) : null}
			</>
		);
	},

	"outline-text": ({ text, fontRev }) => {
		const res = layoutAccentWords(text, {
			mode: "last-word",
			baseFont: FONTS.sans,
			extraGap: 0.08,
			boxW: 202,
			boxH: 88,
			maxSize: 44,
			minSize: 8.5,
			fontRev,
		});
		const sw = clamp(res.fontSize * 0.048, 0.75, 1.6);
		const ranges = segmentGraphemeRanges(res.segments);
		return (
			<>
				{res.segments.map((seg, idx) => (
					<SegmentWord
						key={`${seg.line}-${r1(seg.x)}-${seg.text}`}
						seg={seg}
						range={ranges[idx]}
						{...segmentNeighbors(ranges, idx)}
						font={FONTS.sans}
						rtl={res.rtl}
						fill={seg.role === "accent" ? "none" : INK}
						stroke={seg.role === "accent" ? INK : undefined}
						strokeWidth={seg.role === "accent" ? r1(sw) : undefined}
						strokeLinejoin="round"
						style={{
							...textStyle(FONTS.sans, seg.fontSize, res.rtl),
							paintOrder: "stroke fill",
						}}
					/>
				))}
			</>
		);
	},

	"inline-text": ({ text, uid, fontRev }) => {
		const font = { ...FONTS.heavy, uppercase: true };
		const l = fitTextLines(text, {
			font,
			boxW: 202,
			boxH: 88,
			maxSize: 58,
			minSize: 9,
			maxLines: 4,
			fontRev,
		});
		if (l.fontSize < 16) {
			return (
				<>
					<Lines
						layout={l}
						font={font}
						fill={INK}
						stroke={INK}
						strokeWidth="0.8"
						strokeLinejoin="round"
					/>
					<Lines
						layout={l}
						font={font}
						fill="none"
						stroke={PAPER}
						strokeWidth="0.7"
						strokeLinejoin="round"
					/>
				</>
			);
		}
		const s = clamp(l.fontSize / 56, 0.35, 1);
		const m = uid("m");
		// Carve an inner ring by eroding SourceAlpha with blur+threshold twice (no feMorphology).
		const f = uid("in");
		return (
			<>
				<defs>
					<filter
						id={f}
						filterUnits="userSpaceOnUse"
						x="-20"
						y="-20"
						width="280"
						height="160"
						colorInterpolationFilters="sRGB"
					>
						<feGaussianBlur in="SourceAlpha" stdDeviation={r1(1.3 * s)} />
						<feColorMatrix
							values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 16 -10.2"
							result="outer"
						/>
						<feGaussianBlur in="outer" stdDeviation={r1(0.95 * s)} />
						<feColorMatrix
							values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 16 -10.2"
							result="inner"
						/>
						<feComposite in="outer" in2="inner" operator="out" result="ring" />
						<feFlood floodColor="#000" />
						<feComposite in2="ring" operator="in" />
					</filter>
					<mask
						id={m}
						maskUnits="userSpaceOnUse"
						x="0"
						y="0"
						width={W}
						height={H}
					>
						<rect x="0" y="0" width={W} height={H} fill="#fff" />
						<g filter={`url(#${f})`}>
							<Lines layout={l} font={font} fill="#000" />
						</g>
					</mask>
				</defs>
				<g mask={`url(#${m})`}>
					<Lines layout={l} font={font} fill={INK} />
				</g>
			</>
		);
	},

	// Row 9: Frames & Drawing ------------------------------------------------
	"contour-text": ({ text, fontRev }) => {
		const l = fitTextLines(text, {
			font: FONTS.sans,
			boxW: 164,
			boxH: 64,
			maxSize: 44,
			minSize: 5.5,
			maxLines: 5,
			fontRev,
		});
		const gap = clamp(l.fontSize * 0.055, 0.35, 3.2);
		const w = clamp(l.fontSize * 0.028, 0.25, 1.4);
		return (
			<>
				{[3, 2, 1].map((i) => (
					<React.Fragment key={i}>
						<Lines
							layout={l}
							font={FONTS.sans}
							fill="none"
							stroke={A}
							strokeWidth={r1(2 * i * (gap + w))}
							strokeLinejoin="round"
							strokeLinecap="round"
						/>
						<Lines
							layout={l}
							font={FONTS.sans}
							fill="none"
							stroke={PAPER}
							strokeWidth={r1(2 * (i * (gap + w) - w))}
							strokeLinejoin="round"
							strokeLinecap="round"
						/>
					</React.Fragment>
				))}
				<Lines layout={l} font={FONTS.sans} fill={INK} />
			</>
		);
	},

	"varsity-text": ({ text, fontRev, change }) => {
		const font = { ...FONTS.slab, uppercase: true, track: 0.04 };
		const l = fitTextLines(text, {
			font,
			boxW: 184,
			boxH: 72,
			maxSize: 46,
			minSize: 5.5,
			maxLines: 5,
			fontRev,
		});
		const swOut = clamp(l.fontSize * 0.19, 0.9, 11);
		const swMid = clamp(l.fontSize * 0.105, 0.5, 6.2);
		const chars = splitGraphemes(l.lines[0]?.text ?? "");
		const canArch =
			l.lines.length === 1 && !l.rtl && chars.length >= 2 && chars.length <= 18;
		if (!canArch) {
			return (
				<>
					<Lines
						layout={l}
						font={font}
						fill="none"
						stroke={INK}
						strokeWidth={r1(swOut)}
						strokeMiterlimit="2.4"
					/>
					<Lines
						layout={l}
						font={font}
						fill="none"
						stroke={PAPER}
						strokeWidth={r1(swMid)}
						strokeMiterlimit="2.4"
					/>
					<Lines layout={l} font={font} fill={A} />
				</>
			);
		}
		const spread = clamp(chars.length * 6.2, 22, 54);
		const radius = 165;
		const cyCenter = 200;
		const items = chars.map((ch, i) => {
			const t = chars.length === 1 ? 0 : (i / (chars.length - 1)) * 2 - 1;
			const deg = t * (spread / 2);
			const rad = (deg * Math.PI) / 180;
			const x = 120 + Math.sin(rad) * radius;
			const y = cyCenter - Math.cos(rad) * radius + l.fontSize * 0.42;
			return { ch, x, y, deg, key: `${i}-${ch}` };
		});
		const style = textStyle(font, l.fontSize * 0.94);
		const active = isPerLetterChange(change) ? change : null;
		const delTiles = getDeletedTileChars(change, true);
		const ghostPos =
			delTiles && items.length > 0
				? (() => {
						const stepDeg =
							items.length > 1 ? spread / (items.length - 1) : 6.2;
						const firstDeg = items[0].deg;
						const lastDeg = items[items.length - 1].deg;
						const baseDeg =
							delTiles.start >= items.length
								? lastDeg + stepDeg
								: delTiles.start <= 0
									? firstDeg - stepDeg
									: items[delTiles.start].deg;
						const clampedDeg = clamp(baseDeg, -36, 36);
						const rad = (clampedDeg * Math.PI) / 180;
						const gx = 120 + Math.sin(rad) * radius;
						const gy = cyCenter - Math.cos(rad) * radius + l.fontSize * 0.42;
						return {
							text: delTiles.chars.join(""),
							x: gx,
							y: gy,
							deg: clampedDeg,
						};
					})()
				: null;
		const layer = (fill: string, stroke?: string, strokeWidth?: number) => (
			<g>
				{items.map((it, idx) => {
					const el = (
						<text
							key={it.key}
							x={r1(it.x)}
							y={r1(it.y)}
							textAnchor="middle"
							transform={`rotate(${r1(it.deg)} ${r1(it.x)} ${r1(it.y)})`}
							fill={fill}
							stroke={stroke}
							strokeWidth={strokeWidth ? r1(strokeWidth) : undefined}
							strokeMiterlimit="2.4"
							style={style}
						>
							{it.ch}
						</text>
					);
					return active && idx >= active.start && idx < active.end ? (
						<g key={`t-${it.key}`} data-ch-tile="" data-ch-h={r1(l.ascent)}>
							{el}
						</g>
					) : (
						el
					);
				})}
				{ghostPos ? (
					<g data-ch-exit-tile="" visibility="hidden" data-ch-h={r1(l.ascent)}>
						<text
							x={r1(ghostPos.x)}
							y={r1(ghostPos.y)}
							textAnchor="middle"
							transform={`rotate(${r1(ghostPos.deg)} ${r1(ghostPos.x)} ${r1(ghostPos.y)})`}
							fill={fill}
							stroke={stroke}
							strokeWidth={strokeWidth ? r1(strokeWidth) : undefined}
							strokeMiterlimit="2.4"
							style={style}
						>
							{ghostPos.text}
						</text>
					</g>
				) : null}
			</g>
		);
		return (
			<>
				{layer("none", INK, swOut)}
				{layer("none", PAPER, swMid)}
				{layer(A)}
			</>
		);
	},

	"vector-text": ({ text, fontRev, visible }) => {
		const l = fitTextLines(text, {
			font: FONTS.didone,
			boxW: 196,
			boxH: 84,
			maxSize: 54,
			minSize: 9,
			maxLines: 4,
			fontRev,
		});
		const anchors = visible
			? sampleVectorAnchors(l, FONTS.didone, fontRev)
			: null;
		return (
			<>
				<Lines
					layout={l}
					font={FONTS.didone}
					fill="var(--t-tint)"
					stroke={INK}
					strokeWidth={r1(clamp(l.fontSize * 0.022, 0.6, 1.1))}
					strokeLinejoin="round"
				/>
				{anchors?.armsPath ? (
					<path
						d={anchors.armsPath}
						fill="none"
						stroke={A}
						strokeWidth="0.9"
						strokeLinecap="round"
					/>
				) : null}
				{anchors?.endsPath ? (
					<path
						d={anchors.endsPath}
						fill="none"
						stroke={A}
						strokeWidth="3.4"
						strokeLinecap="round"
					/>
				) : null}
				{anchors?.nodesPath ? (
					<path d={anchors.nodesPath} fill={PAPER} stroke={A} strokeWidth="1" />
				) : null}
			</>
		);
	},

	"pencil-text": ({ text, uid, fontRev }) => {
		const l = heavyFit(text, fontRev, { boxW: 192, boxH: 82 });
		const f = uid("g");
		const m = uid("m");
		const hTop = uid("h1");
		const hBot = uid("h2");
		const top = l.bounds.top;
		const bot = l.bounds.bottom;
		const mid = (top + bot) / 2;
		const xl = Math.max(12, l.bounds.left - 12);
		const xr = Math.min(228, l.bounds.right + 12);
		return (
			<>
				<defs>
					<filter
						id={f}
						filterUnits="userSpaceOnUse"
						x="-20"
						y="-20"
						width="280"
						height="160"
						colorInterpolationFilters="sRGB"
					>
						<feTurbulence
							type="fractalNoise"
							baseFrequency="1.5"
							numOctaves="2"
							seed="6"
							result="n"
						/>
						<feDisplacementMap
							in="SourceGraphic"
							in2="n"
							scale=".7"
							result="d"
						/>
						<feColorMatrix
							in="n"
							values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -4 3.4"
							result="h"
						/>
						<feComposite in="d" in2="h" operator="in" />
					</filter>
					<pattern
						id={hTop}
						width="2.4"
						height="6"
						patternUnits="userSpaceOnUse"
						patternTransform="rotate(22)"
					>
						<path d="M0 0v6" stroke={LEAD} strokeWidth="0.65" opacity=".72" />
					</pattern>
					<pattern
						id={hBot}
						width="1.9"
						height="6"
						patternUnits="userSpaceOnUse"
						patternTransform="rotate(-14)"
					>
						<path d="M0 0v6" stroke={LEAD} strokeWidth="0.6" opacity=".6" />
					</pattern>
					<mask
						id={m}
						maskUnits="userSpaceOnUse"
						x="0"
						y="0"
						width={W}
						height={H}
					>
						<Lines layout={l} font={FONTS.heavy} fill="#fff" />
					</mask>
				</defs>
				<g filter={`url(#${f})`}>
					<path
						fill="none"
						stroke={LEAD}
						strokeWidth="0.5"
						opacity=".55"
						d={`M${r1(xl)} ${r1(top)}H${r1(xr)}M${r1(xl)} ${r1(mid)}H${r1(xr)}M${r1(xl)} ${r1(bot)}H${r1(xr)}`}
					/>
					<g mask={`url(#${m})`}>
						<rect
							x="0"
							y={r1(top - 18)}
							width={W}
							height={r1(bot - top + 36)}
							fill={`url(#${hTop})`}
						/>
						<rect
							x="0"
							y={r1(mid)}
							width={W}
							height={r1(bot - mid + 18)}
							fill={`url(#${hBot})`}
						/>
					</g>
					<Lines
						layout={l}
						font={FONTS.heavy}
						fill="none"
						stroke={LEAD}
						strokeWidth="0.95"
						strokeLinejoin="round"
					/>
					<Lines
						layout={l}
						font={FONTS.heavy}
						fill="none"
						stroke={LEAD}
						strokeWidth="0.55"
						dx={0.7}
						dy={0.5}
						opacity=".8"
					/>
				</g>
			</>
		);
	},

	// Row 10: Rough & Texture ------------------------------------------------
	"scribble-text": ({ text, uid, fontRev }) => {
		const l = fitTextLines(text, {
			font: FONTS.hand,
			boxW: 196,
			boxH: 88,
			maxSize: 58,
			minSize: 9,
			maxLines: 4,
			fontRev,
		});
		const pat = uid("p");
		const m = uid("m");
		const f = uid("s");
		return (
			<>
				<defs>
					<pattern
						id={pat}
						width="5.5"
						height="9"
						patternUnits="userSpaceOnUse"
						patternTransform="rotate(20)"
					>
						<path
							d="M0 0L2.7 9L5.5 0"
							fill="none"
							stroke={A}
							strokeWidth="1.45"
							strokeLinejoin="round"
							strokeLinecap="round"
						/>
					</pattern>
					<mask
						id={m}
						maskUnits="userSpaceOnUse"
						x="0"
						y="0"
						width={W}
						height={H}
					>
						<Lines layout={l} font={FONTS.hand} fill="#fff" />
					</mask>
					<filter
						id={f}
						filterUnits="userSpaceOnUse"
						x="-20"
						y="-20"
						width="280"
						height="160"
						colorInterpolationFilters="sRGB"
					>
						<feTurbulence
							type="fractalNoise"
							baseFrequency="0.14"
							numOctaves="2"
							seed="5"
							result="n"
						/>
						<feDisplacementMap in="SourceGraphic" in2="n" scale="2.1" />
					</filter>
				</defs>
				<g mask={`url(#${m})`} transform="translate(1.2 0.8)">
					<rect x="0" y="0" width={W} height={H} fill={`url(#${pat})`} />
				</g>
				<g filter={`url(#${f})`}>
					<Lines
						layout={l}
						font={FONTS.hand}
						fill="none"
						stroke={INK}
						strokeWidth={r1(clamp(l.fontSize * 0.036, 0.7, 1.7))}
						strokeLinejoin="round"
					/>
					<Lines
						layout={l}
						font={FONTS.hand}
						fill="none"
						stroke={INK}
						strokeWidth={r1(clamp(l.fontSize * 0.02, 0.45, 0.9))}
						dx={0.8}
						dy={-0.6}
					/>
				</g>
			</>
		);
	},

	"chalk-text": ({ text, uid, fontRev }) => {
		const l = fitTextLines(text, {
			font: FONTS.marker,
			boxW: 176,
			boxH: 58,
			cy: 55,
			maxSize: 48,
			minSize: 9,
			maxLines: 3,
			fontRev,
		});
		const rough = uid("r");
		const dust = uid("d");
		const last = l.lines[l.lines.length - 1];
		const uy = Math.min(92, (last?.y ?? 76) + clamp(l.fontSize * 0.18, 4, 10));
		const x0 = Math.max(32, (last?.left ?? 48) - 4);
		const x1 = Math.min(208, (last?.left ?? 48) + (last?.width ?? 144) + 4);
		return (
			<>
				<defs>
					<filter
						id={rough}
						filterUnits="userSpaceOnUse"
						x="0"
						y="0"
						width={W}
						height={H}
						colorInterpolationFilters="sRGB"
					>
						<feTurbulence
							type="fractalNoise"
							baseFrequency=".7 1.1"
							numOctaves="2"
							seed="4"
							result="n"
						/>
						<feDisplacementMap
							in="SourceGraphic"
							in2="n"
							scale="1.6"
							xChannelSelector="R"
							yChannelSelector="G"
							result="d"
						/>
						<feColorMatrix
							in="n"
							values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -4.8 3.9"
							result="h"
						/>
						<feComposite in="d" in2="h" operator="in" />
					</filter>
					<filter
						id={dust}
						filterUnits="userSpaceOnUse"
						x="0"
						y="0"
						width={W}
						height={H}
						colorInterpolationFilters="sRGB"
					>
						<feGaussianBlur stdDeviation="2.4" />
					</filter>
				</defs>
				<rect
					x="20"
					y="20"
					width="200"
					height="80"
					rx="6"
					fill={BOARD}
					stroke="var(--t-rim)"
				/>
				<Lines
					layout={l}
					font={FONTS.marker}
					fill="#f4f1e6"
					opacity=".22"
					filter={`url(#${dust})`}
				/>
				<g filter={`url(#${rough})`}>
					<Lines layout={l} font={FONTS.marker} fill="#f4f1e6" />
					<path
						fill="none"
						stroke="#f4f1e6"
						strokeWidth={r1(clamp(l.fontSize * 0.055, 1.1, 2.4))}
						strokeLinecap="round"
						d={`M${r1(x0)} ${r1(uy)}c${r1((x1 - x0) * 0.3)} -3 ${r1((x1 - x0) * 0.7)} -3.5 ${r1(x1 - x0)} -1.5`}
					/>
				</g>
			</>
		);
	},

	"watercolor-text": ({ text, uid, fontRev }) => {
		const l = fitTextLines(text, {
			font: FONTS.round,
			boxW: 196,
			boxH: 86,
			maxSize: 54,
			minSize: 9,
			maxLines: 4,
			fontRev,
		});
		const fA = uid("a");
		const fB = uid("b");
		const fE = uid("e");
		const m = uid("m");
		const s = clamp(l.fontSize / 54, 0.35, 1);
		return (
			<>
				<defs>
					<filter
						id={fA}
						filterUnits="userSpaceOnUse"
						x="-20"
						y="-20"
						width="280"
						height="160"
						colorInterpolationFilters="sRGB"
					>
						<feTurbulence
							type="fractalNoise"
							baseFrequency=".045"
							numOctaves="3"
							seed="4"
							result="n"
						/>
						<feDisplacementMap
							in="SourceGraphic"
							in2="n"
							scale={r1(5 * s)}
							xChannelSelector="R"
							yChannelSelector="G"
							result="d"
						/>
						<feColorMatrix
							in="n"
							values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 4.5 0 0 0 -1.55"
							result="mk"
						/>
						<feComposite in="d" in2="mk" operator="in" />
					</filter>
					<filter
						id={fB}
						filterUnits="userSpaceOnUse"
						x="-20"
						y="-20"
						width="280"
						height="160"
						colorInterpolationFilters="sRGB"
					>
						<feTurbulence
							type="fractalNoise"
							baseFrequency=".045"
							numOctaves="3"
							seed="4"
							result="n"
						/>
						<feDisplacementMap
							in="SourceGraphic"
							in2="n"
							scale={r1(4.5 * s)}
							xChannelSelector="R"
							yChannelSelector="G"
						/>
					</filter>
					<filter
						id={fE}
						filterUnits="userSpaceOnUse"
						x="-20"
						y="-20"
						width="280"
						height="160"
						colorInterpolationFilters="sRGB"
					>
						<feGaussianBlur stdDeviation={r1(2.8 * s)} />
					</filter>
					<mask
						id={m}
						maskUnits="userSpaceOnUse"
						x="0"
						y="0"
						width={W}
						height={H}
					>
						<Lines layout={l} font={FONTS.round} fill="#fff" />
					</mask>
				</defs>
				<g filter={`url(#${fB})`}>
					<Lines layout={l} font={FONTS.round} fill={A} opacity=".45" />
					<g mask={`url(#${m})`}>
						<Lines
							layout={l}
							font={FONTS.round}
							fill="none"
							stroke={AD}
							strokeWidth={r1(clamp(l.fontSize * 0.14, 2, 7))}
							opacity=".42"
							filter={`url(#${fE})`}
						/>
						<Lines
							layout={l}
							font={FONTS.round}
							fill="none"
							stroke={AD}
							strokeWidth={r1(clamp(l.fontSize * 0.04, 0.7, 1.8))}
							opacity=".55"
						/>
					</g>
				</g>
				<Lines
					layout={l}
					font={FONTS.round}
					fill={A}
					opacity=".68"
					filter={`url(#${fA})`}
				/>
				<g fill={A} filter={`url(#${fB})`}>
					<circle
						cx={r1(Math.max(18, l.bounds.left - 8))}
						cy={r1(Math.min(104, l.bounds.bottom + 4))}
						r="3.4"
						opacity=".5"
					/>
					<circle
						cx={r1(Math.max(26, l.bounds.left + 4))}
						cy={r1(Math.min(109, l.bounds.bottom + 8))}
						r="1.5"
						opacity=".7"
					/>
					<circle
						cx={r1(Math.min(222, l.bounds.right + 8))}
						cy={r1(Math.max(18, l.bounds.top - 4))}
						r="4.0"
						opacity=".42"
					/>
					<circle
						cx={r1(Math.min(212, l.bounds.right - 2))}
						cy={r1(Math.max(12, l.bounds.top - 9))}
						r="1.7"
						opacity=".65"
					/>
				</g>
			</>
		);
	},

	"fuzzy-text": ({ text, uid, fontRev, visible }) => {
		const l = fitTextLines(text, {
			font: FONTS.round,
			boxW: 196,
			boxH: 86,
			maxSize: 54,
			minSize: 9,
			maxLines: 4,
			fontRev,
		});
		const g = uid("g");
		const tones = ["#5f1a00", AD, A, "#e3875f", AP];
		const hairs = visible ? sampleFuzzyHairs(l, FONTS.round, fontRev) : null;
		return (
			<>
				<defs>
					<linearGradient
						id={g}
						gradientUnits="userSpaceOnUse"
						x1="0"
						y1={r1(l.bounds.top)}
						x2="0"
						y2={r1(l.bounds.bottom)}
					>
						<stop offset="0" stopColor="#e3875f" />
						<stop offset="0.5" stopColor={A} />
						<stop offset="1" stopColor="#7e2000" />
					</linearGradient>
				</defs>
				<Lines layout={l} font={FONTS.round} fill={`url(#${g})`} />
				{hairs?.paths.map((d, i) =>
					d ? (
						<path
							key={tones[i]}
							d={d}
							fill="none"
							stroke={tones[i]}
							strokeWidth={r1(hairs.strokeWidth)}
							strokeLinecap="round"
						/>
					) : null,
				)}
			</>
		);
	},

	// Row 11: Depth & Paper --------------------------------------------------
	"inset-text": ({ text, uid, fontRev }) => {
		const l = fitTextLines(text, {
			font: FONTS.sans,
			boxW: 196,
			boxH: 88,
			maxSize: 56,
			minSize: 9,
			maxLines: 4,
			fontRev,
		});
		const f = uid("i");
		const s = clamp(l.fontSize / 56, 0.35, 1);
		return (
			<>
				<defs>
					<filter
						id={f}
						filterUnits="userSpaceOnUse"
						x="-20"
						y="-20"
						width="280"
						height="160"
						colorInterpolationFilters="sRGB"
					>
						<feOffset dx={r1(1 * s)} dy={r1(2.2 * s)} />
						<feGaussianBlur stdDeviation={r1(1.2 * s)} />
						<feComposite in="SourceAlpha" operator="out" result="o" />
						<feFlood floodColor="#171611" floodOpacity=".58" />
						<feComposite in2="o" operator="in" result="h" />
						<feMerge>
							<feMergeNode in="SourceGraphic" />
							<feMergeNode in="h" />
						</feMerge>
					</filter>
				</defs>
				<Lines
					layout={l}
					font={FONTS.sans}
					fill="var(--t-edge)"
					dx={0.8 * s}
					dy={1.2 * s}
				/>
				<Lines
					layout={l}
					font={FONTS.sans}
					fill="var(--t-dent)"
					filter={`url(#${f})`}
				/>
			</>
		);
	},

	"emboss-text": ({ text, uid, fontRev }) => {
		const l = heavyFit(text, fontRev);
		const m = uid("m");
		const sh = uid("s");
		const inn = uid("i");
		const s = clamp(l.fontSize / 58, 0.35, 1);
		return (
			<>
				<defs>
					<mask
						id={m}
						maskUnits="userSpaceOnUse"
						x="0"
						y="0"
						width={W}
						height={H}
					>
						<Lines layout={l} font={FONTS.heavy} fill="#fff" />
					</mask>
					<filter
						id={sh}
						filterUnits="userSpaceOnUse"
						x="-20"
						y="-20"
						width="280"
						height="160"
						colorInterpolationFilters="sRGB"
					>
						<feGaussianBlur stdDeviation={r1(1.6 * s)} />
					</filter>
					<filter
						id={inn}
						filterUnits="userSpaceOnUse"
						x="-20"
						y="-20"
						width="280"
						height="160"
						colorInterpolationFilters="sRGB"
					>
						<feGaussianBlur stdDeviation={r1(0.7 * s)} />
					</filter>
				</defs>
				<Lines
					layout={l}
					font={FONTS.heavy}
					fill="var(--t-shade)"
					dx={2.2 * s}
					dy={3 * s}
					filter={`url(#${sh})`}
				/>
				<Lines
					layout={l}
					font={FONTS.heavy}
					fill="var(--t-lift)"
					dx={-1.5 * s}
					dy={-1.8 * s}
					filter={`url(#${sh})`}
				/>
				<Lines layout={l} font={FONTS.heavy} fill="var(--t-face)" />
				<g mask={`url(#${m})`}>
					<Lines
						layout={l}
						font={FONTS.heavy}
						fill="none"
						stroke="var(--t-shade)"
						strokeWidth={r1(2.2 * s)}
						dx={-0.5 * s}
						dy={-0.6 * s}
						opacity=".55"
						filter={`url(#${inn})`}
					/>
					<Lines
						layout={l}
						font={FONTS.heavy}
						fill="none"
						stroke="var(--t-lift)"
						strokeWidth={r1(2.2 * s)}
						dx={0.8 * s}
						dy={1.1 * s}
						filter={`url(#${inn})`}
					/>
				</g>
			</>
		);
	},

	"cutout-text": ({ text, uid, fontRev }) => {
		const l = fitTextLines(text, {
			font: FONTS.sans,
			boxW: 196,
			boxH: 88,
			maxSize: 56,
			minSize: 9,
			maxLines: 4,
			fontRev,
		});
		const f = uid("s");
		const s = clamp(l.fontSize / 56, 0.35, 1);
		return (
			<>
				<defs>
					<filter
						id={f}
						filterUnits="userSpaceOnUse"
						x="-20"
						y="-20"
						width="280"
						height="160"
						colorInterpolationFilters="sRGB"
					>
						<feOffset in="SourceAlpha" dx={r1(2.2 * s)} dy={r1(3.4 * s)} />
						<feGaussianBlur stdDeviation={r1(2.0 * s)} />
						<feComposite in="SourceAlpha" operator="out" result="o" />
						<feFlood floodColor="#171611" floodOpacity=".62" />
						<feComposite in2="o" operator="in" result="shadow" />
						<feMerge>
							<feMergeNode in="SourceGraphic" />
							<feMergeNode in="shadow" />
						</feMerge>
					</filter>
				</defs>
				<Lines layout={l} font={FONTS.sans} fill={A} filter={`url(#${f})`} />
			</>
		);
	},

	"sticker-text": ({ text, uid, fontRev }) => {
		const l = heavyFit(text, fontRev, { boxW: 176, boxH: 72, maxSize: 48 });
		const sh = uid("s");
		const whiteW = clamp(l.fontSize * 0.42, 4.5, 21);
		const accentW = clamp(l.fontSize * 0.29, 3.2, 14.5);
		return (
			<>
				<defs>
					<filter
						id={sh}
						filterUnits="userSpaceOnUse"
						x="-20"
						y="-20"
						width="280"
						height="160"
						colorInterpolationFilters="sRGB"
					>
						<feDropShadow
							dx="-1"
							dy="2.5"
							stdDeviation="2"
							floodColor="#171611"
							floodOpacity=".38"
						/>
					</filter>
				</defs>
				<g transform="rotate(4 120 60)">
					<g filter={`url(#${sh})`}>
						<Lines
							layout={l}
							font={FONTS.heavy}
							fill="#fff"
							stroke="#fff"
							strokeWidth={r1(whiteW)}
							strokeLinejoin="round"
						/>
					</g>
					<Lines
						layout={l}
						font={FONTS.heavy}
						fill={A}
						stroke={A}
						strokeWidth={r1(accentW)}
						strokeLinejoin="round"
					/>
					<Lines layout={l} font={FONTS.heavy} fill="#fff" />
				</g>
			</>
		);
	},

	// Row 12: Objects --------------------------------------------------------
	"patch-text": ({ text, uid, fontRev }) => {
		const l = fitTextLines(text, {
			font: FONTS.sans,
			boxW: 162,
			boxH: 52,
			maxSize: 42,
			minSize: 8.5,
			maxLines: 3,
			fontRev,
		});
		const pThread = uid("p");
		const pCloth = uid("q");
		const padX = clamp(l.fontSize * 0.45, 10, 24);
		const padY = clamp(l.fontSize * 0.36, 9, 18);
		const bx = clamp(l.bounds.left - padX, 14, 24);
		const bw = clamp(l.bounds.width + padX * 2, 110, 212);
		const by = clamp(l.bounds.top - padY, 10, 24);
		const bh = clamp(l.bounds.height + padY * 2, 54, 100);
		const rx = Math.min(bh / 2, 38);
		return (
			<>
				<defs>
					<pattern
						id={pThread}
						width="2.2"
						height="2.2"
						patternUnits="userSpaceOnUse"
						patternTransform="rotate(28)"
					>
						<path fill="#f8f3e7" d="M0 0h3v3H0z" />
						<path fill="#d3c9b2" d="M0 0h.8v3H0z" />
					</pattern>
					<pattern
						id={pCloth}
						width="2.4"
						height="2.4"
						patternUnits="userSpaceOnUse"
					>
						<path fill={A} d="M0 0h3v3H0z" />
						<path
							fill={AD}
							opacity=".4"
							d="M0 0h1.2v1.2H0zM1.2 1.2h1.2v1.2H1.2z"
						/>
					</pattern>
				</defs>
				<rect
					x={r1(bx + (l.bounds.cx - (bx + bw / 2)))}
					y={r1(by + (l.bounds.cy - (by + bh / 2)))}
					width={r1(bw)}
					height={r1(bh)}
					rx={r1(rx)}
					fill={`url(#${pCloth})`}
					stroke="#4d1500"
					strokeWidth="6"
				/>
				<rect
					x={r1(bx + (l.bounds.cx - (bx + bw / 2)))}
					y={r1(by + (l.bounds.cy - (by + bh / 2)))}
					width={r1(bw)}
					height={r1(bh)}
					rx={r1(rx)}
					fill="none"
					stroke={AD}
					strokeWidth="6"
					strokeDasharray="1.5 .7"
				/>
				<Lines
					layout={l}
					font={FONTS.sans}
					fill="none"
					stroke="#4d1500"
					strokeWidth={r1(clamp(l.fontSize * 0.08, 1.2, 3.2))}
					strokeLinejoin="round"
					opacity=".55"
					dx={0.4}
					dy={1.1}
				/>
				<Lines
					layout={l}
					font={FONTS.sans}
					fill={`url(#${pThread})`}
					stroke="#f8f3e7"
					strokeWidth={r1(clamp(l.fontSize * 0.036, 0.5, 1.4))}
					strokeDasharray="1 .4"
				/>
			</>
		);
	},

	"label-tape": ({ text, uid, fontRev }) => {
		const font: FontSpec = {
			...FONTS.sans,
			uppercase: true,
			track: 0.14,
			lineHeight: 1.48,
		};
		const l = fitTextLines(text, {
			font,
			boxW: 168,
			boxH: 68,
			maxSize: 24,
			minSize: 7.5,
			maxLines: 4,
			fontRev,
		});
		const f = uid("e");
		const g = uid("g");
		const stripH = clamp(l.fontSize * 1.46, 15, 42);
		const zig = (xLeft: number, xRight: number, yTop: number, h: number) => {
			const teeth = Math.max(4, Math.round(h / 4));
			const step = h / teeth;
			let d = `M${r1(xLeft)} ${r1(yTop)}`;
			for (let i = 0; i < teeth; i++) d += `l${i % 2 ? -2.8 : 2.8} ${r1(step)}`;
			d += `H${r1(xRight)}`;
			for (let i = 0; i < teeth; i++)
				d += `l${i % 2 ? 2.8 : -2.8} -${r1(step)}`;
			return `${d}z`;
		};
		return (
			<>
				<defs>
					<filter
						id={f}
						filterUnits="userSpaceOnUse"
						x="-20"
						y="-20"
						width="280"
						height="160"
						colorInterpolationFilters="sRGB"
					>
						<feDropShadow
							dx=".8"
							dy="1.1"
							stdDeviation=".45"
							floodColor="#5d1400"
							floodOpacity=".7"
						/>
					</filter>
					<linearGradient id={g} x2="0" y2="1">
						<stop offset="0" stopColor="#fff" />
						<stop offset="0.18" stopColor="#fff0" />
						<stop offset="0.82" stopColor="#0000" />
						<stop offset="1" stopColor="#0005" />
					</linearGradient>
				</defs>
				<g transform="rotate(-3 120 60)">
					{l.lines.map((line, lineIdx) => {
						const halfW = clamp(line.width / 2 + l.fontSize * 0.65, 28, 96);
						const x0 = 120 - halfW;
						const x1 = 120 + halfW;
						const y0 = line.y - l.ascent * 0.5 - stripH / 2;
						return (
							<g key={`${r1(line.y)}-${line.text}`}>
								<path d={zig(x0, x1, y0, stripH)} fill={A} />
								<rect
									x={r1(x0 + 2.8)}
									y={r1(y0)}
									width={r1(x1 - x0 - 5.6)}
									height={r1(stripH)}
									fill={`url(#${g})`}
									opacity=".4"
								/>
								<SingleLineText
									line={line}
									lineIndex={lineIdx}
									lines={l.lines}
									font={font}
									fontSize={l.fontSize}
									ascent={l.ascent}
									rtl={l.rtl}
									x={120}
									y={line.y}
									fill="#fffaf2"
									filter={`url(#${f})`}
								/>
							</g>
						);
					})}
				</g>
			</>
		);
	},

	"keycap-text": ({ text, fontRev, change }) => {
		const grid = layoutTileGrid(text, {
			boxW: 204,
			boxH: 88,
			maxTile: 44,
			minTile: 8,
			maxRows: 5,
			gapRatio: 0.14,
			aspect: 1,
			rowGapRatio: 1.4,
			uppercase: true,
		});
		const lastIdx = grid.cells.length - 1;
		const pressIdx =
			grid.cells.length >= 3 ? Math.floor(grid.cells.length / 3) : -1;
		const active = isPerLetterChange(change) ? change : null;
		const [tStart, tEnd] = active
			? mapRangeToNonSpace(text, active.start, active.end)
			: [-1, -1];
		const delTiles = getDeletedTileChars(change, true);
		const delIdx = delTiles
			? mapRangeToNonSpace(text, delTiles.start, delTiles.start)[0]
			: -1;
		const isReplace = active !== null && delIdx >= tStart && delIdx < tEnd;
		const ghostOrigin =
			delTiles && grid.cells.length > 0
				? tileGhostStartX(
						grid.cells,
						grid.tileW,
						grid.gapX,
						delIdx,
						delTiles.chars.length,
						isReplace,
					)
				: null;
		const keyFont: FontSpec = { ...FONTS.sans, track: 0 };
		const keyFs = grid.tileH * 0.44;
		const keyR = clamp(grid.tileH * 0.18, 1.5, 6.5);
		const keyInset = grid.tileW * 0.09;
		return (
			<>
				{grid.cells.map((cell) => {
					const on = cell.index === lastIdx;
					const down = cell.index === pressIdx ? cell.h * 0.08 : 0;
					const r = clamp(cell.h * 0.18, 1.5, 6.5);
					const inset = cell.w * 0.09;
					const font: FontSpec = { ...FONTS.sans, track: 0 };
					const fs = cell.h * 0.44;
					const isChanged =
						active !== null && cell.index >= tStart && cell.index < tEnd;
					return (
						<g
							key={`${cell.index}-${cell.char}`}
							data-ch-tile={isChanged ? "" : undefined}
							data-ch-h={isChanged ? r1(cell.h) : undefined}
						>
							<rect
								x={r1(cell.x)}
								y={r1(cell.y + down)}
								width={r1(cell.w)}
								height={r1(cell.h)}
								rx={r1(r)}
								fill={on ? "#7e2000" : "#1b1a16"}
								stroke="var(--t-rim)"
								strokeWidth={r1(clamp(cell.h * 0.025, 0.4, 1))}
							/>
							<rect
								x={r1(cell.x + inset)}
								y={r1(cell.y + inset * 0.45 + down)}
								width={r1(cell.w - inset * 2)}
								height={r1(cell.h * 0.72)}
								rx={r1(Math.max(1, r * 0.85))}
								fill={on ? A : "#3d3a32"}
							/>
							<line
								x1={r1(cell.x + cell.w * 0.22)}
								x2={r1(cell.x + cell.w * 0.78)}
								y1={r1(cell.y + inset * 0.62 + down)}
								y2={r1(cell.y + inset * 0.62 + down)}
								stroke="#fff"
								strokeWidth={r1(clamp(cell.h * 0.022, 0.4, 1))}
								opacity=".28"
								strokeLinecap="round"
							/>
							<text
								x={r1(cell.cx)}
								y={r1(cell.y + cell.h * 0.43 + fs * 0.34 + down)}
								textAnchor="middle"
								fill="#f6f1e4"
								style={textStyle(font, fs)}
								data-rev={fontRev}
							>
								{cell.char}
							</text>
						</g>
					);
				})}
				{delTiles && ghostOrigin
					? delTiles.chars.map((ch, gi) => {
							const gx = ghostOrigin.x + gi * (grid.tileW + grid.gapX);
							const gy = ghostOrigin.y;
							const on = delIdx >= grid.cells.length;
							return (
								<g
									key={`kexit-${r1(gx)}-${ch}`}
									data-ch-exit-tile=""
									visibility="hidden"
									data-ch-h={r1(grid.tileH)}
								>
									<rect
										x={r1(gx)}
										y={r1(gy)}
										width={r1(grid.tileW)}
										height={r1(grid.tileH)}
										rx={r1(keyR)}
										fill={on ? "#7e2000" : "#1b1a16"}
										stroke="var(--t-rim)"
										strokeWidth={r1(clamp(grid.tileH * 0.025, 0.4, 1))}
									/>
									<rect
										x={r1(gx + keyInset)}
										y={r1(gy + keyInset * 0.45)}
										width={r1(grid.tileW - keyInset * 2)}
										height={r1(grid.tileH * 0.72)}
										rx={r1(Math.max(1, keyR * 0.85))}
										fill={on ? A : "#3d3a32"}
									/>
									<line
										x1={r1(gx + grid.tileW * 0.22)}
										x2={r1(gx + grid.tileW * 0.78)}
										y1={r1(gy + keyInset * 0.62)}
										y2={r1(gy + keyInset * 0.62)}
										stroke="#fff"
										strokeWidth={r1(clamp(grid.tileH * 0.022, 0.4, 1))}
										opacity=".28"
										strokeLinecap="round"
									/>
									<text
										x={r1(gx + grid.tileW / 2)}
										y={r1(gy + grid.tileH * 0.43 + keyFs * 0.34)}
										textAnchor="middle"
										fill="#f6f1e4"
										style={textStyle(keyFont, keyFs)}
										data-rev={fontRev}
									>
										{ch}
									</text>
								</g>
							);
						})
					: null}
			</>
		);
	},

	"ransom-note": ({ text, uid, change }) => {
		const grid = layoutTileGrid(text, {
			boxW: 204,
			boxH: 88,
			maxTile: 44,
			minTile: 8,
			maxRows: 5,
			gapRatio: 0.12,
			aspect: 0.94,
			rowGapRatio: 1.25,
		});
		const sh = uid("s");
		const palette: [string, string, FontSpec][] = [
			[A, "#fff", FONTS.didone],
			["#fff", K, FONTS.slab],
			["#3d3930", "#f3cdb9", FONTS.condensed],
			["#ddd8c8", A, FONTS.sans],
		];
		const rnd = makeRng(31);
		const active = isPerLetterChange(change) ? change : null;
		const [tStart, tEnd] = active
			? mapRangeToNonSpace(text, active.start, active.end)
			: [-1, -1];
		const delTiles = getDeletedTileChars(change, false);
		const delIdx = delTiles
			? mapRangeToNonSpace(text, delTiles.start, delTiles.start)[0]
			: -1;
		const isReplace = active !== null && delIdx >= tStart && delIdx < tEnd;
		const ghostOrigin =
			delTiles && grid.cells.length > 0
				? tileGhostStartX(
						grid.cells,
						grid.tileW,
						grid.gapX,
						delIdx,
						delTiles.chars.length,
						isReplace,
					)
				: null;
		return (
			<>
				<defs>
					<filter
						id={sh}
						filterUnits="userSpaceOnUse"
						x="-20"
						y="-20"
						width="280"
						height="160"
						colorInterpolationFilters="sRGB"
					>
						<feDropShadow
							dx=".6"
							dy="1.3"
							stdDeviation=".8"
							floodColor="#171611"
							floodOpacity=".32"
						/>
					</filter>
				</defs>
				{grid.cells.map((cell) => {
					const [bg, fg, font] = palette[cell.index % palette.length];
					const rot = rnd(-6.5, 6.5);
					const jag = Math.max(0.4, cell.h * 0.03);
					const l = cell.x;
					const ri = cell.x + cell.w;
					const t = cell.y;
					const b = cell.y + cell.h;
					const scrap = `M${r1(l)} ${r1(t + jag)}L${r1(ri)} ${r1(t - jag * 0.3)}L${r1(ri - jag * 0.6)} ${r1(b)}L${r1(l + jag * 0.5)} ${r1(b - jag * 0.5)}z`;
					const fs = cell.h * 0.6;
					const isChanged =
						active !== null && cell.index >= tStart && cell.index < tEnd;
					const inner = (
						<>
							<path d={scrap} fill={bg} filter={`url(#${sh})`} />
							<text
								x={r1(cell.cx)}
								y={r1(cell.cy + fs * 0.34)}
								textAnchor="middle"
								fill={fg}
								style={textStyle(font, fs)}
							>
								{cell.char}
							</text>
						</>
					);
					return (
						<g
							key={`${cell.index}-${cell.char}`}
							transform={`rotate(${r1(rot)} ${r1(cell.cx)} ${r1(cell.cy)})`}
						>
							{isChanged ? (
								<g data-ch-tile="" data-ch-h={r1(cell.h)}>
									{inner}
								</g>
							) : (
								inner
							)}
						</g>
					);
				})}
				{delTiles && ghostOrigin
					? delTiles.chars.map((ch, gi) => {
							const [bg, fg, font] = palette[(delIdx + gi) % palette.length];
							const gx = ghostOrigin.x + gi * (grid.tileW + grid.gapX);
							const gy = ghostOrigin.y;
							const cx = gx + grid.tileW / 2;
							const cy = gy + grid.tileH / 2;
							const rot = rnd(-6.5, 6.5);
							const jag = Math.max(0.4, grid.tileH * 0.03);
							const ri = gx + grid.tileW;
							const b = gy + grid.tileH;
							const scrap = `M${r1(gx)} ${r1(gy + jag)}L${r1(ri)} ${r1(gy - jag * 0.3)}L${r1(ri - jag * 0.6)} ${r1(b)}L${r1(gx + jag * 0.5)} ${r1(b - jag * 0.5)}z`;
							const fs = grid.tileH * 0.6;
							return (
								<g
									key={`rexit-${r1(gx)}-${ch}`}
									transform={`rotate(${r1(rot)} ${r1(cx)} ${r1(cy)})`}
								>
									<g
										data-ch-exit-tile=""
										visibility="hidden"
										data-ch-h={r1(grid.tileH)}
									>
										<path d={scrap} fill={bg} filter={`url(#${sh})`} />
										<text
											x={r1(cx)}
											y={r1(cy + fs * 0.34)}
											textAnchor="middle"
											fill={fg}
											style={textStyle(font, fs)}
										>
											{ch}
										</text>
									</g>
								</g>
							);
						})
					: null}
			</>
		);
	},

	// Row 13: 3D & Warp ------------------------------------------------------
	"long-shadow-text": ({ text, uid, fontRev }) => {
		const l = heavyFit(text, fontRev, {
			boxW: 168,
			boxH: 72,
			cx: 112,
			cy: 52,
			maxSize: 48,
		});
		const cid = uid("c");
		const steps = Math.round(clamp(l.fontSize * 0.72, 12, 34));
		return (
			<>
				<defs>
					<clipPath id={cid}>
						<rect x="22" y="14" width="196" height="92" rx="14" />
					</clipPath>
				</defs>
				<rect x="22" y="14" width="196" height="92" rx="14" fill={A} />
				<g clipPath={`url(#${cid})`}>
					{Array.from({ length: steps }, (_, i) => {
						const k = steps - i;
						return (
							<Lines
								key={k}
								layout={l}
								font={FONTS.heavy}
								fill={AD}
								dx={k * 1.45}
								dy={k * 1.45}
								noLetterAnim
							/>
						);
					})}
				</g>
				<Lines layout={l} font={FONTS.heavy} fill="#fff" />
			</>
		);
	},

	"isometric-text": ({ text, fontRev }) => {
		const l = heavyFit(text, fontRev, { boxW: 184, boxH: 76, maxSize: 50 });
		const depth = Math.max(6, Math.round(clamp(l.fontSize * 0.32, 6, 16)));
		const half = Math.floor(depth / 2);
		return (
			<g transform="translate(120 53) matrix(0.8 0.32 -0.58 0.56 0 0) translate(-120 -60)">
				{Array.from({ length: depth - half }, (_, i) => depth - i).map(
					(dyVal) => (
						<Lines
							key={`d-${dyVal}`}
							layout={l}
							font={FONTS.heavy}
							fill="#5a1900"
							stroke="#5a1900"
							strokeWidth="0.6"
							dy={dyVal}
							noLetterAnim
						/>
					),
				)}
				{Array.from({ length: half }, (_, i) => half - i).map((dyVal) => (
					<Lines
						key={`m-${dyVal}`}
						layout={l}
						font={FONTS.heavy}
						fill={AD}
						stroke={AD}
						strokeWidth="0.6"
						dy={dyVal}
						noLetterAnim
					/>
				))}
				<Lines
					layout={l}
					font={FONTS.heavy}
					fill={A}
					stroke={AM}
					strokeWidth="0.7"
				/>
			</g>
		);
	},

	"bulge-text": ({ text, fontRev, change }) => {
		const l = heavyFit(text, fontRev, { boxW: 162, boxH: 76, maxSize: 48 });
		let grid = "";
		const steps = (a: number, b: number, k: number) =>
			Array.from({ length: k + 1 }, (_, i) => a + ((b - a) * i) / k);
		const row = (pts: [number, number][]) =>
			`M${pts
				.map(([x, y]) => {
					const [wx, wy] = lensWarp(x, y);
					return `${r1(wx)} ${r1(wy)}`;
				})
				.join("L")}`;
		for (let x = 20; x <= 220; x += 12)
			grid += row(steps(14, 106, 14).map((y) => [x, y]));
		for (let y = 14; y <= 107; y += 9.2)
			grid += row(steps(20, 220, 24).map((x) => [x, y]));

		const chars = splitGraphemes(l.lines[0]?.text ?? "");
		const canWarp =
			l.lines.length === 1 && !l.rtl && chars.length >= 2 && chars.length <= 28;
		if (!canWarp) {
			return (
				<>
					<path
						d={grid}
						fill="none"
						stroke={SOFT}
						strokeWidth="0.6"
						opacity=".75"
					/>
					<Lines layout={l} font={FONTS.heavy} fill={A} />
				</>
			);
		}
		const line = l.lines[0];
		const glyphWidths = chars.map((ch) =>
			measureTextWidth(ch, FONTS.heavy, l.fontSize, fontRev),
		);
		const trackPx = (FONTS.heavy.track ?? 0) * l.fontSize;
		const totalGlyphW =
			glyphWidths.reduce((sum, w) => sum + w, 0) +
			trackPx * Math.max(0, chars.length - 1);
		let cursor = 120 - totalGlyphW / 2;
		const positioned = chars.map((ch, idx) => {
			const gw = glyphWidths[idx];
			const rawX = cursor + gw / 2;
			cursor += gw + trackPx;
			const midY = line.y - l.ascent * 0.45;
			const [wx, wy, sc] = lensWarp(rawX, midY);
			return { ch, wx, wy, sc, key: `${r1(wx)}-${ch}` };
		});
		const active = isPerLetterChange(change) ? change : null;
		const delTiles = getDeletedTileChars(change, false);
		const bulgeGhost =
			delTiles && positioned.length > 0
				? (() => {
						const midY = line.y - l.ascent * 0.45;
						const avgW = Math.max(6, totalGlyphW / Math.max(1, chars.length));
						const rawX =
							delTiles.start >= positioned.length
								? cursor + avgW * 0.5
								: delTiles.start <= 0
									? 120 - totalGlyphW / 2 - avgW * 0.5
									: positioned[delTiles.start].wx;
						const [wx, wy, sc] = lensWarp(clamp(rawX, 12, 228), midY);
						return { text: delTiles.chars.join(""), wx, wy, sc };
					})()
				: null;
		return (
			<>
				<path
					d={grid}
					fill="none"
					stroke={SOFT}
					strokeWidth="0.6"
					opacity=".75"
				/>
				{positioned.map(({ ch, wx, wy, sc, key }, idx) => {
					const el = (
						<text
							key={key}
							x={r1(wx)}
							y={r1(wy + l.ascent * 0.45 * Math.min(1.35, sc))}
							textAnchor="middle"
							transform={`translate(${r1(wx)} ${r1(wy)}) scale(${r1(Math.min(1.22, sc * 0.88))} ${r1(Math.min(1.42, sc))}) translate(${r1(-wx)} ${r1(-wy)})`}
							fill={A}
							style={textStyle(FONTS.heavy, l.fontSize)}
						>
							{ch}
						</text>
					);
					return active && idx >= active.start && idx < active.end ? (
						<g key={`b-${key}`} data-ch-tile="" data-ch-h={r1(l.ascent)}>
							{el}
						</g>
					) : (
						el
					);
				})}
				{bulgeGhost ? (
					<g data-ch-exit-tile="" visibility="hidden" data-ch-h={r1(l.ascent)}>
						<text
							x={r1(bulgeGhost.wx)}
							y={r1(
								bulgeGhost.wy + l.ascent * 0.45 * Math.min(1.35, bulgeGhost.sc),
							)}
							textAnchor="middle"
							transform={`translate(${r1(bulgeGhost.wx)} ${r1(bulgeGhost.wy)}) scale(${r1(Math.min(1.22, bulgeGhost.sc * 0.88))} ${r1(Math.min(1.42, bulgeGhost.sc))}) translate(${r1(-bulgeGhost.wx)} ${r1(-bulgeGhost.wy)})`}
							fill={A}
							style={textStyle(FONTS.heavy, l.fontSize)}
						>
							{bulgeGhost.text}
						</text>
					</g>
				) : null}
			</>
		);
	},

	"low-poly-text": ({ text, uid, fontRev }) => {
		const l = fitTextLines(text, {
			font: FONTS.wide,
			boxW: 202,
			boxH: 88,
			maxSize: 52,
			minSize: 9,
			maxLines: 4,
			fontRev,
		});
		const m = uid("m");
		const rnd = makeRng(11);
		const tones = ["#f3cdb9", "#e3875f", A, "#a82c00", "#741e00", "#46170a"];
		const buckets = tones.map(() => "");
		const cols = 15;
		const rows = 5;
		const pt = Array.from({ length: rows + 1 }, (_, y) =>
			Array.from({ length: cols + 1 }, (_, x) => [
				12 + (x / cols) * 216 + (x % cols ? rnd(-3.4, 3.4) : 0),
				12 + (y / rows) * 96 + (y % rows ? rnd(-3, 3) : 0),
				((x + y) % 2 ? 9 : 0) + rnd(-2, 2),
			]),
		);
		const tone = (tri: number[][]) => {
			const [a, b, c] = tri;
			const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
			const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
			const cr = [
				u[1] * v[2] - u[2] * v[1],
				u[2] * v[0] - u[0] * v[2],
				u[0] * v[1] - u[1] * v[0],
			];
			const s = Math.sign(cr[2] || 1) / (Math.hypot(...cr) || 1);
			return (cr[0] * -0.55 + cr[1] * -0.6 + cr[2] * 0.58) * s;
		};
		for (let y = 0; y < rows; y++) {
			for (let x = 0; x < cols; x++) {
				const a = pt[y][x];
				const b = pt[y][x + 1];
				const c = pt[y + 1][x + 1];
				const d = pt[y + 1][x];
				for (const tri of (x + y) % 2
					? [
							[a, b, c],
							[a, c, d],
						]
					: [
							[a, b, d],
							[b, c, d],
						]) {
					const avgY = (tri[0][1] + tri[1][1] + tri[2][1]) / 3;
					const idx = clamp(
						Math.floor((1 - tone(tri)) * 3 + ((avgY - 12) / 96) * 2.8 - 0.5),
						0,
						5,
					);
					buckets[idx] +=
						`M${r1(tri[0][0])} ${r1(tri[0][1])}L${r1(tri[1][0])} ${r1(tri[1][1])}L${r1(tri[2][0])} ${r1(tri[2][1])}z`;
				}
			}
		}
		return (
			<>
				<defs>
					<mask
						id={m}
						maskUnits="userSpaceOnUse"
						x="0"
						y="0"
						width={W}
						height={H}
					>
						<Lines layout={l} font={FONTS.wide} fill="#fff" />
					</mask>
				</defs>
				<g mask={`url(#${m})`}>
					{buckets.map((d, i) =>
						d ? (
							<path
								key={tones[i]}
								d={d}
								fill={tones[i]}
								stroke={tones[i]}
								strokeWidth="0.4"
							/>
						) : null,
					)}
				</g>
			</>
		);
	},

	// Row 14: Geometry & Cuts ------------------------------------------------
	"bauhaus-text": ({ text, change }) => {
		const grid = layoutTileGrid(text, {
			boxW: 204,
			boxH: 88,
			maxTile: 46,
			minTile: 8,
			maxRows: 5,
			gapRatio: 0.08,
			aspect: 1,
			rowGapRatio: 1.2,
			uppercase: true,
		});
		const themes: [string, string, string][] = [
			[A, "#f6f1e4", K],
			[AP, A, K],
			["#3d3930", "#f6f1e4", A],
			["#cfcaba", K, A],
		];
		const active = isPerLetterChange(change) ? change : null;
		const [tStart, tEnd] = active
			? mapRangeToNonSpace(text, active.start, active.end)
			: [-1, -1];
		const delTiles = getDeletedTileChars(change, true);
		const delIdx = delTiles
			? mapRangeToNonSpace(text, delTiles.start, delTiles.start)[0]
			: -1;
		const isReplace = active !== null && delIdx >= tStart && delIdx < tEnd;
		const ghostOrigin =
			delTiles && grid.cells.length > 0
				? tileGhostStartX(
						grid.cells,
						grid.tileW,
						grid.gapX,
						delIdx,
						delTiles.chars.length,
						isReplace,
					)
				: null;
		return (
			<>
				{grid.cells.map((cell) => {
					const [bg, fg, accent] = themes[cell.index % themes.length];
					const shape = cell.index % 4;
					const fs = cell.h * 0.58;
					const isChanged =
						active !== null && cell.index >= tStart && cell.index < tEnd;
					return (
						<g
							key={`${cell.index}-${cell.char}`}
							data-ch-tile={isChanged ? "" : undefined}
							data-ch-h={isChanged ? r1(cell.h) : undefined}
						>
							<rect
								x={r1(cell.x)}
								y={r1(cell.y)}
								width={r1(cell.w)}
								height={r1(cell.h)}
								fill={bg}
							/>
							{shape === 0 ? (
								<path
									fill={accent}
									d={`M${r1(cell.x)} ${r1(cell.y + cell.h)}h${r1(cell.w * 0.5)}L${r1(cell.x)} ${r1(cell.y + cell.h * 0.45)}z`}
								/>
							) : shape === 1 ? (
								<circle
									cx={r1(cell.x + cell.w * 0.72)}
									cy={r1(cell.y + cell.h * 0.28)}
									r={r1(cell.w * 0.22)}
									fill={accent}
								/>
							) : shape === 2 ? (
								<rect
									x={r1(cell.x)}
									y={r1(cell.y + cell.h * 0.76)}
									width={r1(cell.w)}
									height={r1(cell.h * 0.24)}
									fill={accent}
								/>
							) : (
								<path
									fill={accent}
									d={`M${r1(cell.x + cell.w)} ${r1(cell.y)}v${r1(cell.h * 0.55)}a${r1(cell.w * 0.45)} ${r1(cell.h * 0.45)} 0 0 1-${r1(cell.w * 0.45)}-${r1(cell.h * 0.45)}z`}
								/>
							)}
							<text
								x={r1(cell.cx)}
								y={r1(cell.cy + fs * 0.35)}
								textAnchor="middle"
								fill={fg}
								style={textStyle(FONTS.heavy, fs)}
							>
								{cell.char}
							</text>
						</g>
					);
				})}
				{delTiles && ghostOrigin
					? delTiles.chars.map((ch, gi) => {
							const [bg, fg, accent] = themes[(delIdx + gi) % themes.length];
							const shape = (delIdx + gi) % 4;
							const gx = ghostOrigin.x + gi * (grid.tileW + grid.gapX);
							const gy = ghostOrigin.y;
							const fs = grid.tileH * 0.58;
							return (
								<g
									key={`bh-exit-${r1(gx)}-${ch}`}
									data-ch-exit-tile=""
									visibility="hidden"
									data-ch-h={r1(grid.tileH)}
								>
									<rect
										x={r1(gx)}
										y={r1(gy)}
										width={r1(grid.tileW)}
										height={r1(grid.tileH)}
										fill={bg}
									/>
									{shape === 0 ? (
										<path
											fill={accent}
											d={`M${r1(gx)} ${r1(gy + grid.tileH)}h${r1(grid.tileW * 0.5)}L${r1(gx)} ${r1(gy + grid.tileH * 0.45)}z`}
										/>
									) : shape === 1 ? (
										<circle
											cx={r1(gx + grid.tileW * 0.72)}
											cy={r1(gy + grid.tileH * 0.28)}
											r={r1(grid.tileW * 0.22)}
											fill={accent}
										/>
									) : shape === 2 ? (
										<rect
											x={r1(gx)}
											y={r1(gy + grid.tileH * 0.76)}
											width={r1(grid.tileW)}
											height={r1(grid.tileH * 0.24)}
											fill={accent}
										/>
									) : (
										<path
											fill={accent}
											d={`M${r1(gx + grid.tileW)} ${r1(gy)}v${r1(grid.tileH * 0.55)}a${r1(grid.tileW * 0.45)} ${r1(grid.tileH * 0.45)} 0 0 1-${r1(grid.tileW * 0.45)}-${r1(grid.tileH * 0.45)}z`}
										/>
									)}
									<text
										x={r1(gx + grid.tileW / 2)}
										y={r1(gy + grid.tileH / 2 + fs * 0.35)}
										textAnchor="middle"
										fill={fg}
										style={textStyle(FONTS.heavy, fs)}
									>
										{ch}
									</text>
								</g>
							);
						})
					: null}
			</>
		);
	},

	"striped-text": ({ text, uid, fontRev }) => {
		const l = heavyFit(text, fontRev);
		const m = uid("m");
		const lineH = Math.max(10, l.ascent);
		const bars = 9;
		const step = lineH / bars;
		return (
			<>
				<defs>
					<mask
						id={m}
						maskUnits="userSpaceOnUse"
						x="0"
						y="0"
						width={W}
						height={H}
					>
						<Lines layout={l} font={FONTS.heavy} fill="#fff" />
					</mask>
				</defs>
				<g mask={`url(#${m})`}>
					{l.lines.map((line) => (
						<g key={`${r1(line.y)}-${line.text}`}>
							{Array.from({ length: bars }, (_, bi) => {
								const h = step * (0.34 + 0.54 * (bi / (bars - 1)));
								const y = line.y - lineH + bi * step + (step - h);
								return (
									<rect
										key={`b-${r1(y)}`}
										x="0"
										y={r1(y)}
										width={W}
										height={r1(h)}
										fill={INK}
									/>
								);
							})}
						</g>
					))}
				</g>
			</>
		);
	},

	"glitch-text": ({ text, uid, fontRev }) => {
		const l = heavyFit(text, fontRev, { boxW: 186 });
		const top = l.bounds.top;
		const h = Math.max(16, l.bounds.height);
		const cuts: [number, number, number][] = [
			[0, 0.2, 0],
			[0.2, 0.34, clamp(l.fontSize * 0.14, 2.5, 7)],
			[0.34, 0.66, 0],
			[0.66, 0.78, -clamp(l.fontSize * 0.11, 2, 5.5)],
			[0.78, 1, 0],
		];
		return (
			<>
				{cuts.map(([a, b, shift], i) => {
					const cid = uid(`c${i}`);
					return (
						<g key={cid}>
							<defs>
								<clipPath id={cid}>
									<rect
										x="0"
										y={r1(top + a * h)}
										width={W}
										height={r1((b - a) * h + 0.4)}
									/>
								</clipPath>
							</defs>
							<g clipPath={`url(#${cid})`}>
								{shift !== 0 ? (
									<Lines
										layout={l}
										font={FONTS.heavy}
										fill={A}
										dx={
											shift +
											Math.sign(shift) * clamp(l.fontSize * 0.08, 1.4, 3.8)
										}
									/>
								) : null}
								<Lines layout={l} font={FONTS.heavy} fill={INK} dx={shift} />
							</g>
						</g>
					);
				})}
				<rect
					x={r1(Math.min(224, l.bounds.right + 3))}
					y={r1(top + h * 0.42)}
					width="9"
					height="2"
					fill={A}
				/>
				<rect
					x={r1(Math.max(8, l.bounds.left - 12))}
					y={r1(top + h * 0.5)}
					width="6"
					height="2"
					fill={A}
				/>
			</>
		);
	},

	"stencil-text": ({ text, uid, fontRev }) => {
		const l = fitTextLines(text, {
			font: FONTS.stencil,
			boxW: 202,
			boxH: 88,
			maxSize: 60,
			minSize: 9.5,
			maxLines: 4,
			fontRev,
		});
		const f = uid("m");
		const rnd = makeRng(7);
		let dots = "";
		for (let i = 0; i < 120; i++) {
			const edge = i % 4;
			const x =
				edge === 0
					? l.bounds.left + rnd(-7, 2)
					: edge === 1
						? l.bounds.right + rnd(-2, 7)
						: rnd(l.bounds.left - 5, l.bounds.right + 5);
			const y =
				edge === 2
					? l.bounds.top + rnd(-6, 2)
					: edge === 3
						? l.bounds.bottom + rnd(-2, 6)
						: rnd(l.bounds.top - 4, l.bounds.bottom + 4);
			dots += `M${r1(x)} ${r1(y)}h0`;
		}
		return (
			<>
				<defs>
					<filter
						id={f}
						filterUnits="userSpaceOnUse"
						x="-20"
						y="-20"
						width="280"
						height="160"
						colorInterpolationFilters="sRGB"
					>
						<feGaussianBlur stdDeviation="2.4" />
					</filter>
				</defs>
				<Lines
					layout={l}
					font={FONTS.stencil}
					fill={INK}
					stroke={INK}
					strokeWidth="2.4"
					opacity=".24"
					filter={`url(#${f})`}
				/>
				<Lines layout={l} font={FONTS.stencil} fill={INK} />
				<path
					d={dots}
					fill="none"
					stroke={INK}
					strokeWidth="0.95"
					strokeLinecap="round"
					opacity=".55"
				/>
			</>
		);
	},

	// Row 15: Print ----------------------------------------------------------
	"stamp-text": ({ text, uid, fontRev }) => {
		const font: FontSpec = { ...FONTS.slab, uppercase: true, track: 0.03 };
		const l = fitTextLines(text, {
			font,
			boxW: 162,
			boxH: 38,
			maxSize: 38,
			minSize: 7.5,
			maxLines: 3,
			fontRev,
		});
		const f = uid("r");
		const c = uid("c");
		const bandHalf = Math.max(16, l.bounds.height / 2 + 5);
		const topCut = Math.max(10, 60 - bandHalf);
		const botCut = Math.min(110, 60 + bandHalf);
		const lineW = clamp(l.bounds.width + 24, 108, 176);
		const lx0 = 120 - lineW / 2;
		const lx1 = 120 + lineW / 2;
		return (
			<>
				<defs>
					<filter
						id={f}
						filterUnits="userSpaceOnUse"
						x="-20"
						y="-20"
						width="280"
						height="160"
						colorInterpolationFilters="sRGB"
					>
						<feTurbulence
							type="fractalNoise"
							baseFrequency=".4"
							numOctaves="3"
							seed="8"
							result="n"
						/>
						<feDisplacementMap
							in="SourceGraphic"
							in2="n"
							scale="1.2"
							result="d"
						/>
						<feColorMatrix
							in="n"
							values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -10 7.1"
							result="h"
						/>
						<feComposite in="d" in2="h" operator="in" />
					</filter>
					<clipPath id={c}>
						<rect x="60" y="0" width="120" height={r1(topCut)} />
						<rect x="60" y={r1(botCut)} width="120" height={r1(H - botCut)} />
					</clipPath>
				</defs>
				<g transform="rotate(-7 120 60)" filter={`url(#${f})`}>
					<Lines layout={l} font={font} fill={A} />
					<g clipPath={`url(#${c})`} fill="none" stroke={A}>
						<circle cx="120" cy="60" r="50" strokeWidth="3.2" />
						<circle cx="120" cy="60" r="44.5" strokeWidth="1.1" />
					</g>
					<path
						fill="none"
						stroke={A}
						strokeWidth="2.4"
						strokeLinecap="round"
						d={`M${r1(lx0)} ${r1(topCut)}H${r1(lx1)}M${r1(lx0)} ${r1(botCut)}H${r1(lx1)}`}
					/>
					{topCut > 24 ? (
						<path
							fill={A}
							d={`${fiveStar(120, topCut - 11, 5.2)}${fiveStar(103, topCut - 8, 3.2)}${fiveStar(137, topCut - 8, 3.2)}`}
						/>
					) : null}
					{H - botCut > 24 ? (
						<path
							fill={A}
							d={`${fiveStar(120, botCut + 11, 5.2)}${fiveStar(103, botCut + 8, 3.2)}${fiveStar(137, botCut + 8, 3.2)}`}
						/>
					) : null}
				</g>
			</>
		);
	},

	"halftone-text": ({ text, uid, fontRev }) => {
		const l = heavyFit(text, fontRev);
		const p = uid("p");
		const m = uid("m");
		const s = clamp(l.fontSize * 0.1, 2.8, 4.8);
		const left = l.bounds.left;
		const width = Math.max(24, l.bounds.width);
		const cols = Math.ceil(width / (s / 2)) + 1;
		const dots: React.ReactNode[] = [];
		for (let i = 0; i <= cols; i++) {
			const k = Math.max(0, i / cols - 0.16) / 0.84;
			const rad = Math.max(0.35, s * 0.58 - s * 0.42 * k);
			const cx = (i * s) / 2;
			for (const cy of i % 2 ? [s / 2] : [0, s]) {
				dots.push(
					<circle key={`${i}-${cy}`} cx={r1(cx)} cy={r1(cy)} r={r1(rad)} />,
				);
			}
		}
		return (
			<>
				<defs>
					<pattern
						id={p}
						x={r1(left)}
						y="0"
						width={W}
						height={r1(s)}
						patternUnits="userSpaceOnUse"
					>
						<g fill="#fff">{dots}</g>
					</pattern>
					<mask
						id={m}
						maskUnits="userSpaceOnUse"
						x="0"
						y="0"
						width={W}
						height={H}
					>
						<Lines layout={l} font={FONTS.heavy} fill={`url(#${p})`} />
					</mask>
				</defs>
				<rect x="0" y="0" width={W} height={H} fill={A} mask={`url(#${m})`} />
			</>
		);
	},

	"misprint-text": ({ text, fontRev }) => {
		const l = heavyFit(text, fontRev, { boxW: 184 });
		const shift = clamp(l.fontSize * 0.068, 1.4, 3.8);
		return (
			<>
				<Lines
					layout={l}
					font={FONTS.heavy}
					fill="var(--t-plate)"
					dx={-shift * 0.9}
					dy={shift * 0.8}
				/>
				<Lines
					layout={l}
					font={FONTS.heavy}
					fill={A}
					dx={shift}
					dy={-shift * 0.9}
				/>
				<Lines
					layout={l}
					font={FONTS.heavy}
					fill="none"
					stroke={INK}
					strokeWidth={r1(clamp(l.fontSize * 0.036, 0.7, 1.8))}
					strokeLinejoin="round"
				/>
				<g fill="none" stroke={INK} strokeWidth="0.9" strokeLinecap="round">
					<circle cx="222" cy="96" r="4" />
					<path d="M215 96h14M222 89v14" />
				</g>
			</>
		);
	},

	"overprint-text": ({ text, fontRev, change }) => {
		const font: FontSpec = { ...FONTS.sans, track: -0.14 };
		const l = fitTextLines(text, {
			font,
			boxW: 196,
			boxH: 86,
			maxSize: 54,
			minSize: 9,
			maxLines: 4,
			fontRev,
		});
		if (isRtlText(text) || l.text.length > 44) {
			return (
				<g style={{ isolation: "isolate" }}>
					<Lines
						layout={l}
						font={font}
						fill={A}
						style={{
							...textStyle(font, l.fontSize, l.rtl),
							mixBlendMode: "multiply",
						}}
					/>
					<Lines
						layout={l}
						font={font}
						fill={AM}
						dx={clamp(l.fontSize * 0.08, 1.2, 3.5)}
						style={{
							...textStyle(font, l.fontSize, l.rtl),
							mixBlendMode: "multiply",
						}}
					/>
				</g>
			);
		}
		const active = isPerLetterChange(change) ? change : null;
		const del = hasExitGhost(change) ? change.deleted : null;
		const match =
			active && !l.rtl
				? mapRangeToLines(text, l.lines, active.start, active.end)
				: null;
		const delAnchor =
			del && !l.rtl ? mapDeleteAnchorToLines(text, l.lines, del.start) : null;
		if (match || delAnchor) {
			const startCharIdx = match ? splitGraphemes(match.before).length : -1;
			let popNode: React.ReactNode = null;
			if (match) {
				const targetLine = l.lines[match.lineIndex];
				const beforeW = measureTextWidth(
					match.before,
					font,
					l.fontSize,
					fontRev,
				);
				const changedW = Math.max(
					2,
					measureTextWidth(match.changed, font, l.fontSize, fontRev),
				);
				const estX = l.bounds.cx - targetLine.width / 2 + beforeW;
				popNode = (
					<g
						data-ch-pop=""
						visibility="hidden"
						data-ch-x={r1(estX)}
						data-ch-y={r1(targetLine.y)}
						data-ch-w={r1(changedW)}
						data-ch-h={r1(l.ascent)}
					>
						<text
							data-ch-glyph=""
							x={r1(estX)}
							y={r1(targetLine.y)}
							textAnchor="start"
							dominantBaseline="alphabetic"
							fill={startCharIdx % 2 === 0 ? A : AM}
							style={{
								...textStyle(font, l.fontSize, false),
								mixBlendMode: "multiply",
							}}
						>
							{match.changed}
						</text>
					</g>
				);
			}
			let exitNode: React.ReactNode = null;
			if (del && delAnchor) {
				const delLine = l.lines[delAnchor.lineIndex];
				const delText = applyCase(del.text, font);
				const delBeforeW = measureTextWidth(
					delAnchor.beforeText,
					font,
					l.fontSize,
					fontRev,
				);
				const delW = Math.max(
					2,
					measureTextWidth(delText, font, l.fontSize, fontRev),
				);
				const lineLeft = l.bounds.cx - delLine.width / 2;
				const isReplace = Boolean(popNode);
				const delEstX =
					delAnchor.placement === "before"
						? lineLeft - delW
						: delAnchor.placement === "at" && !isReplace
							? lineLeft + delBeforeW - delW * 0.5
							: lineLeft + delBeforeW;
				const colorIdx = splitGraphemes(delAnchor.beforeText).length;
				exitNode = (
					<g
						data-ch-exit=""
						visibility="hidden"
						data-ch-x={r1(delEstX)}
						data-ch-y={r1(delLine.y)}
						data-ch-w={r1(delW)}
						data-ch-h={r1(l.ascent)}
						data-ch-anchor={delAnchor.utf16Anchor}
						data-ch-placement={delAnchor.placement}
						data-ch-replace={isReplace ? "" : undefined}
					>
						<text
							data-ch-exit-glyph=""
							x={r1(delEstX)}
							y={r1(delLine.y)}
							textAnchor="start"
							dominantBaseline="alphabetic"
							fill={colorIdx % 2 === 0 ? A : AM}
							style={{
								...textStyle(font, l.fontSize, false),
								mixBlendMode: "multiply",
							}}
						>
							{delText}
						</text>
					</g>
				);
			}
			return (
				<g data-ch-pair="" style={{ isolation: "isolate" }}>
					<text
						data-ch-base=""
						textAnchor="middle"
						dominantBaseline="alphabetic"
						style={textStyle(font, l.fontSize, false)}
					>
						{l.lines.map((line, li) => {
							const pairs = splitGraphemes(line.text).map((ch, pos) => ({
								ch,
								pos,
								id: `${r1(line.y)}-${pos}-${ch}`,
							}));
							if (!match || li !== match.lineIndex) {
								return (
									<React.Fragment key={`${r1(line.y)}-${line.text}`}>
										{pairs.map((item) => (
											<tspan
												key={item.id}
												x={item.pos === 0 ? r1(l.bounds.cx) : undefined}
												y={item.pos === 0 ? r1(line.y) : undefined}
												fill={item.pos % 2 === 0 ? A : AM}
												style={{ mixBlendMode: "multiply" }}
											>
												{item.ch}
											</tspan>
										))}
									</React.Fragment>
								);
							}
							const changedEnd =
								startCharIdx + splitGraphemes(match.changed).length;
							const beforeItems = pairs.slice(0, startCharIdx);
							const holeItems = pairs.slice(startCharIdx, changedEnd);
							const afterItems = pairs.slice(changedEnd);
							return (
								<React.Fragment key={`${r1(line.y)}-${line.text}`}>
									{beforeItems.map((item) => (
										<tspan
											key={item.id}
											x={item.pos === 0 ? r1(l.bounds.cx) : undefined}
											y={item.pos === 0 ? r1(line.y) : undefined}
											fill={item.pos % 2 === 0 ? A : AM}
											style={{ mixBlendMode: "multiply" }}
										>
											{item.ch}
										</tspan>
									))}
									<tspan
										data-ch-hole=""
										data-ch-utf16={match.utf16Offset}
										x={startCharIdx === 0 ? r1(l.bounds.cx) : undefined}
										y={startCharIdx === 0 ? r1(line.y) : undefined}
										fill={startCharIdx % 2 === 0 ? A : AM}
										style={{ mixBlendMode: "multiply" }}
									>
										{holeItems.map((item) => item.ch).join("")}
									</tspan>
									{afterItems.map((item) => (
										<tspan
											key={item.id}
											fill={item.pos % 2 === 0 ? A : AM}
											style={{ mixBlendMode: "multiply" }}
										>
											{item.ch}
										</tspan>
									))}
								</React.Fragment>
							);
						})}
					</text>
					{popNode}
					{exitNode}
				</g>
			);
		}
		return (
			<g style={{ isolation: "isolate" }}>
				<text
					textAnchor="middle"
					dominantBaseline="alphabetic"
					style={textStyle(font, l.fontSize, l.rtl)}
				>
					{l.lines.map((line) => {
						const pairs = splitGraphemes(line.text).map((ch, pos) => ({
							ch,
							pos,
							id: `${r1(line.y)}-${pos}-${ch}`,
						}));
						return (
							<React.Fragment key={`${r1(line.y)}-${line.text}`}>
								{pairs.map((item) => (
									<tspan
										key={item.id}
										x={item.pos === 0 ? r1(l.bounds.cx) : undefined}
										y={item.pos === 0 ? r1(line.y) : undefined}
										fill={item.pos % 2 === 0 ? A : AM}
										style={{ mixBlendMode: "multiply" }}
									>
										{item.ch}
									</tspan>
								))}
							</React.Fragment>
						);
					})}
				</text>
			</g>
		);
	},
};

/**
 * Renders any text style live as a self-contained SVG for custom user text.
 * Uses pure JSX (never dangerouslySetInnerHTML) and defers canvas-sampled
 * styles on offscreen cards until scrolled near.
 */
export function LiveTextSample({
	slug,
	text,
	big,
	change,
}: {
	slug: string;
	text: string;
	big?: boolean;
	change?: TextChange | null;
}) {
	const fontRev = useFontsReady();
	const svgRef = React.useRef<SVGSVGElement>(null);
	const [visible, setVisible] = React.useState(
		() => Boolean(big) || typeof IntersectionObserver === "undefined",
	);

	React.useEffect(() => {
		if (visible || big || typeof IntersectionObserver === "undefined") return;
		const el = svgRef.current;
		if (!el) return;
		const io = new IntersectionObserver(
			([entry]) => {
				if (entry?.isIntersecting) {
					setVisible(true);
					io.disconnect();
				}
			},
			{ rootMargin: "320px" },
		);
		io.observe(el);
		return () => io.disconnect();
	}, [visible, big]);

	const clean = normalizePreviewText(text);
	const prefix = `${big ? "big-" : ""}${slug}-`;
	const uid = (name: string) => `${prefix}${name}`;
	const renderer = RENDERERS[slug] ?? RENDERERS["gradient-text"];
	const effectiveChange = big ? null : (change ?? null);

	return (
		<TextChangeContext.Provider
			value={{ rawText: clean, change: effectiveChange, fontRev }}
		>
			<svg
				ref={svgRef}
				xmlns="http://www.w3.org/2000/svg"
				viewBox={`0 0 ${W} ${H}`}
				role="presentation"
			>
				{renderer({
					text: clean,
					uid,
					fontRev,
					visible,
					change: effectiveChange,
				})}
			</svg>
		</TextChangeContext.Provider>
	);
}
