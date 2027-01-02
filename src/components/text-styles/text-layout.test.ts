import { describe, expect, it } from "vitest";
import {
	breakLongToken,
	type FontSpec,
	fitTextLines,
	isRtlText,
	layoutAccentWords,
	layoutInlineImage,
	layoutTileGrid,
	MAX_PREVIEW_TEXT,
	measureTextWidth,
	normalizePreviewText,
	sanitizeInput,
	splitGraphemes,
} from "./text-layout";

const sans: FontSpec = {
	family: '"Archivo", sans-serif',
	weight: 800,
	track: -0.02,
	ascentRatio: 0.76,
	descentRatio: 0.16,
	lineHeight: 1.08,
	widthScale: 1.02,
};

const italic: FontSpec = {
	family: '"Ts Italic", Georgia, serif',
	weight: 400,
	style: "italic",
	track: -0.01,
	ascentRatio: 0.78,
	descentRatio: 0.22,
	lineHeight: 1.08,
	widthScale: 0.92,
};

describe("text normalization and graphemes", () => {
	it("replaces newlines and tabs with spaces and preserves trailing spaces", () => {
		expect(sanitizeInput("hello\n\tworld  ")).toBe("hello world  ");
		expect(sanitizeInput("   ")).toBe("   ");
	});

	it("clamps to MAX_PREVIEW_TEXT without splitting a surrogate pair", () => {
		const exact = "a".repeat(MAX_PREVIEW_TEXT);
		expect(sanitizeInput(`${exact}xyz`).length).toBe(MAX_PREVIEW_TEXT);

		const withBoundaryEmoji = `${"a".repeat(MAX_PREVIEW_TEXT - 1)}😀`;
		const clamped = sanitizeInput(withBoundaryEmoji);
		expect(clamped.length).toBe(MAX_PREVIEW_TEXT - 1);
		expect(clamped.endsWith("a")).toBe(true);
	});

	it("collapses internal whitespace and empties whitespace-only input", () => {
		expect(normalizePreviewText("")).toBe("");
		expect(normalizePreviewText("   \t\n  ")).toBe("");
		expect(normalizePreviewText("  hello   world  ")).toBe("hello world");
	});

	it("splits grapheme clusters and detects RTL scripts", () => {
		expect(splitGraphemes("e\u0301")).toHaveLength(1);
		expect(splitGraphemes("a😀b")).toEqual(["a", "😀", "b"]);
		expect(isRtlText("مرحبا بالعالم")).toBe(true);
		expect(isRtlText("שלום עולם")).toBe(true);
		expect(isRtlText("Hello مرحبا")).toBe(false);
		expect(isRtlText("12345")).toBe(false);
	});
});

describe("adaptive fitting and wrapping", () => {
	it("caps a single character at maxSize and keeps short words on one line", () => {
		const one = fitTextLines("A", {
			font: sans,
			boxW: 196,
			boxH: 88,
			maxSize: 58,
		});
		expect(one.lines).toHaveLength(1);
		expect(one.fontSize).toBe(58);

		const word = fitTextLines("WORD", {
			font: sans,
			boxW: 196,
			boxH: 88,
			maxSize: 58,
		});
		expect(word.lines).toHaveLength(1);
		expect(word.fontSize).toBeLessThanOrEqual(58);
		expect(word.bounds.width).toBeLessThanOrEqual(196 + 0.5);
	});

	it("shrinks font size as text grows from 4 to 20 to 50 to 100 chars", () => {
		const s4 = fitTextLines("Word", {
			font: sans,
			boxW: 196,
			boxH: 88,
			maxSize: 58,
		});
		const s20 = fitTextLines("Words worth reading!", {
			font: sans,
			boxW: 196,
			boxH: 88,
			maxSize: 58,
		});
		const s50 = fitTextLines(
			"Typography shapes how every headline reads online.",
			{ font: sans, boxW: 196, boxH: 88, maxSize: 58 },
		);
		const s100 = fitTextLines(
			"A visual dictionary helps you name every single headline treatment clearly for faster design review.",
			{ font: sans, boxW: 196, boxH: 88, maxSize: 58 },
		);
		expect(s4.fontSize).toBeGreaterThan(s20.fontSize);
		expect(s20.fontSize).toBeGreaterThan(s50.fontSize);
		expect(s50.fontSize).toBeGreaterThanOrEqual(s100.fontSize);
		expect(s100.bounds.width).toBeLessThanOrEqual(196 + 0.5);
		expect(s100.bounds.height).toBeLessThanOrEqual(88 + 0.5);
	});

	it("breaks long unbroken URLs cleanly at delimiters", () => {
		const url =
			"https://example.com/very/long/path/to/some/design-system?mode=dark&preview=true";
		const chunks = breakLongToken(url, 950, sans);
		expect(chunks.length).toBeGreaterThan(1);
		expect(chunks.join("")).toBe(url);

		const fitted = fitTextLines(url, {
			font: sans,
			boxW: 196,
			boxH: 88,
			maxSize: 54,
			maxLines: 5,
		});
		expect(fitted.lines.length).toBeGreaterThan(1);
		expect(fitted.bounds.width).toBeLessThanOrEqual(196 + 0.5);
		for (const line of fitted.lines) {
			expect(
				measureTextWidth(line.text, sans, fitted.fontSize),
			).toBeLessThanOrEqual(196 + 1);
		}
	});

	it("wraps CJK text without spaces inside the box", () => {
		const cjk =
			"これはとても長い日本語の見出しテスト文字列です。折り返しを確認します。";
		const fitted = fitTextLines(cjk, {
			font: sans,
			boxW: 196,
			boxH: 88,
			maxSize: 54,
			maxLines: 4,
		});
		expect(fitted.lines.length).toBeGreaterThan(1);
		expect(fitted.bounds.width).toBeLessThanOrEqual(196 + 0.5);
	});
});

describe("accent, inline image, and tile layouts", () => {
	it("emphasizes the single word or last word without splitting it", () => {
		const single = layoutAccentWords("Hello", {
			mode: "last-word",
			baseFont: sans,
			accentFont: italic,
			boxW: 204,
			boxH: 88,
			maxSize: 44,
		});
		expect(single.segments).toHaveLength(1);
		expect(single.segments[0].role).toBe("accent");

		const multi = layoutAccentWords("Words worth reading", {
			mode: "last-word",
			baseFont: sans,
			accentFont: italic,
			boxW: 204,
			boxH: 88,
			maxSize: 44,
		});
		const accented = multi.segments.filter((s) => s.role === "accent");
		expect(accented).toHaveLength(1);
		expect(accented[0].text).toBe("reading");
	});

	it("splits single LTR words in two-tone mode and keeps RTL words intact", () => {
		const ltr = layoutAccentWords("Headline", {
			mode: "two-tone",
			baseFont: sans,
			boxW: 204,
			boxH: 88,
			maxSize: 44,
		});
		expect(ltr.segments.map((s) => s.role)).toEqual(["base", "muted"]);

		const rtl = layoutAccentWords("مرحبا", {
			mode: "two-tone",
			baseFont: sans,
			boxW: 204,
			boxH: 88,
			maxSize: 44,
		});
		expect(rtl.rtl).toBe(true);
		expect(rtl.segments).toHaveLength(1);
	});

	it("places an inline image pill between words with non-overlapping width", () => {
		const layout = layoutInlineImage("One word", {
			font: sans,
			boxW: 202,
			boxH: 84,
			maxSize: 36,
		});
		const img = layout.segments.find((s) => s.kind === "image");
		expect(img).toBeTruthy();
		expect(layout.segments.map((s) => s.kind)).toEqual([
			"word",
			"image",
			"word",
		]);
		expect(layout.bounds.width).toBeLessThanOrEqual(202 + 1);
	});

	it("lays out tile grids for 4 chars, 100 chars, and RTL inside bounds", () => {
		const small = layoutTileGrid("WORD", {
			boxW: 204,
			boxH: 88,
			maxTile: 44,
		});
		expect(small.rows).toBe(1);
		expect(small.cells).toHaveLength(4);
		expect(small.tileH).toBe(44);

		const longText = "a".repeat(100);
		const large = layoutTileGrid(longText, {
			boxW: 204,
			boxH: 88,
			maxTile: 44,
			minTile: 7.5,
			maxRows: 5,
		});
		expect(large.cells).toHaveLength(100);
		expect(large.rows).toBeLessThanOrEqual(5);
		expect(large.bounds.width).toBeLessThanOrEqual(204 + 1);
		expect(large.bounds.height).toBeLessThanOrEqual(88 + 1);
		expect(large.tileH).toBeLessThan(small.tileH);

		const rtl = layoutTileGrid("مرحبا", {
			boxW: 204,
			boxH: 88,
			maxTile: 44,
		});
		expect(rtl.rtl).toBe(true);
		expect(rtl.cells[0].x).toBeGreaterThan(rtl.cells[rtl.cells.length - 1].x);
	});
});
