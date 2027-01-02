import { describe, expect, it } from "vitest";
import {
	diffPreviewText,
	enterSlideKeyframes,
	exitSlideKeyframes,
	mapDeleteAnchorToLines,
	mapRangeToLines,
	mapRangeToNonSpace,
	RESET_SETTLE_KEYFRAMES,
	SOFT_ENTER_KEYFRAMES,
	SOFT_EXIT_KEYFRAMES,
} from "./use-card-motion";

describe("diffPreviewText", () => {
	it("returns null for identical normalized text", () => {
		expect(diffPreviewText("", "", 1)).toBeNull();
		expect(diffPreviewText("Hello", "Hello", 2)).toBeNull();
	});

	it("returns reset when clearing back to empty", () => {
		expect(diffPreviewText("Hello", "", 3)).toEqual({
			seq: 3,
			kind: "reset",
			start: 0,
			end: 0,
		});
	});

	it("targets only the single inserted or replaced grapheme", () => {
		expect(diffPreviewText("", "H", 1)).toEqual({
			seq: 1,
			kind: "letter",
			start: 0,
			end: 1,
		});
		expect(diffPreviewText("Hell", "Hello", 2)).toEqual({
			seq: 2,
			kind: "letter",
			start: 4,
			end: 5,
		});
		expect(diffPreviewText("Helo", "Hello", 3)).toEqual({
			seq: 3,
			kind: "letter",
			start: 3,
			end: 4,
		});
		expect(diffPreviewText("cat", "cut", 4)).toEqual({
			seq: 4,
			kind: "letter",
			start: 1,
			end: 2,
			deleted: { text: "a", start: 1, end: 2 },
		});
		expect(diffPreviewText("Hello", "Hello w", 5)).toEqual({
			seq: 5,
			kind: "letter",
			start: 6,
			end: 7,
		});
		expect(diffPreviewText("Hi", "Hi🔥", 6)).toEqual({
			seq: 6,
			kind: "letter",
			start: 2,
			end: 3,
		});
	});

	it("classifies short pastes as chunk and populates deleted slices", () => {
		expect(diffPreviewText("Hi", "Hi there", 7)).toEqual({
			seq: 7,
			kind: "chunk",
			start: 3,
			end: 8,
		});
		expect(diffPreviewText("Hello", "Hell", 8)).toEqual({
			seq: 8,
			kind: "delete",
			start: 4,
			end: 4,
			deleted: { text: "o", start: 4, end: 5 },
		});
		expect(diffPreviewText("Hello", "Helo", 9)).toEqual({
			seq: 9,
			kind: "delete",
			start: 3,
			end: 3,
			deleted: { text: "l", start: 3, end: 4 },
		});
		expect(diffPreviewText("One a", "One", 10)).toEqual({
			seq: 10,
			kind: "delete",
			start: 3,
			end: 3,
			deleted: { text: "a", start: 4, end: 5 },
		});
		expect(diffPreviewText("Hi🔥", "Hi", 11)).toEqual({
			seq: 11,
			kind: "delete",
			start: 2,
			end: 2,
			deleted: { text: "🔥", start: 2, end: 3 },
		});
		expect(diffPreviewText("One two", "Onetwo", 12)).toEqual({
			seq: 12,
			kind: "delete",
			start: 3,
			end: 3,
		});
	});
});

describe("mapRangeToLines", () => {
	it("maps single-line and wrapped multi-line slices accurately", () => {
		expect(mapRangeToLines("Hello", [{ text: "Hello" }], 4, 5)).toEqual({
			lineIndex: 0,
			before: "Hell",
			changed: "o",
			after: "",
			utf16Offset: 4,
		});

		expect(
			mapRangeToLines(
				"Words worth reading",
				[{ text: "Words worth" }, { text: "reading" }],
				18,
				19,
			),
		).toEqual({
			lineIndex: 1,
			before: "readin",
			changed: "g",
			after: "",
			utf16Offset: "Words worth".length + "readin".length,
		});
	});

	it("computes exact UTF-16 offset after emoji surrogate pairs", () => {
		expect(mapRangeToLines("Hi🔥!", [{ text: "Hi🔥!" }], 3, 4)).toEqual({
			lineIndex: 0,
			before: "Hi🔥",
			changed: "!",
			after: "",
			utf16Offset: 4,
		});
	});

	it("returns null for RTL, multi-line spans, and oversized chunks", () => {
		expect(mapRangeToLines("مرحبا", [{ text: "مرحبا" }], 4, 5)).toBeNull();
		expect(
			mapRangeToLines("One two", [{ text: "One" }, { text: "two" }], 2, 5),
		).toBeNull();
		expect(
			mapRangeToLines(
				"abcdefghijklmnop",
				[{ text: "abcdefghijklmnop" }],
				0,
				13,
			),
		).toBeNull();
	});
});

describe("mapDeleteAnchorToLines", () => {
	it("anchors start, middle, end, and trailing-space deletes accurately", () => {
		expect(mapDeleteAnchorToLines("ell", [{ text: "ell" }], 0)).toEqual({
			lineIndex: 0,
			utf16Anchor: 0,
			placement: "before",
			beforeText: "",
		});
		expect(mapDeleteAnchorToLines("Helo", [{ text: "Helo" }], 3)).toEqual({
			lineIndex: 0,
			utf16Anchor: 3,
			placement: "at",
			beforeText: "Hel",
		});
		expect(mapDeleteAnchorToLines("Hell", [{ text: "Hell" }], 4)).toEqual({
			lineIndex: 0,
			utf16Anchor: 3,
			placement: "after",
			beforeText: "Hell",
		});
		expect(mapDeleteAnchorToLines("One", [{ text: "One" }], 4)).toEqual({
			lineIndex: 0,
			utf16Anchor: 2,
			placement: "after-space",
			beforeText: "One ",
		});
		expect(mapDeleteAnchorToLines("Hi🔥", [{ text: "Hi🔥" }], 3)).toEqual({
			lineIndex: 0,
			utf16Anchor: 2,
			placement: "after",
			beforeText: "Hi🔥",
		});
	});

	it("anchors deletes across wrapped lines and returns null for RTL", () => {
		expect(
			mapDeleteAnchorToLines(
				"Words reading",
				[{ text: "Words" }, { text: "reading" }],
				13,
			),
		).toEqual({
			lineIndex: 1,
			utf16Anchor: "Words".length + "readin".length,
			placement: "after",
			beforeText: "reading",
		});
		expect(
			mapDeleteAnchorToLines(
				"Words reading",
				[{ text: "Words" }, { text: "reading" }],
				6,
			),
		).toEqual({
			lineIndex: 1,
			utf16Anchor: "Words".length,
			placement: "before",
			beforeText: "",
		});
		expect(mapDeleteAnchorToLines("مرحبا", [{ text: "مرحبا" }], 4)).toBeNull();
	});
});

describe("mapRangeToNonSpace", () => {
	it("skips spaces when mapping to per-character tile indices", () => {
		expect(mapRangeToNonSpace("Hi there", 3, 8)).toEqual([2, 7]);
		expect(mapRangeToNonSpace("A B C", 4, 5)).toEqual([2, 3]);
	});
});

describe("keyframes", () => {
	it("slides up from below on enter and up-and-away on exit with no scale", () => {
		const enter = enterSlideKeyframes(10);
		expect(enter).toEqual([
			{ opacity: 0, transform: "translate3d(0, 10px, 0)" },
			{ opacity: 1, transform: "translate3d(0, 0, 0)" },
		]);

		const exit = exitSlideKeyframes(11.4);
		expect(exit).toEqual([
			{ opacity: 1, transform: "translate3d(0, 0, 0)" },
			{ opacity: 0, transform: "translate3d(0, -11.4px, 0)" },
		]);

		for (const set of [
			enter,
			exit,
			SOFT_ENTER_KEYFRAMES,
			SOFT_EXIT_KEYFRAMES,
			RESET_SETTLE_KEYFRAMES,
		]) {
			for (const frame of set) {
				for (const prop of Object.keys(frame)) {
					expect(["opacity", "transform", "offset"]).toContain(prop);
				}
				if (typeof frame.transform === "string") {
					expect(frame.transform).not.toContain("scale");
				}
			}
		}
	});
});
