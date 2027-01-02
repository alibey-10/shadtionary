// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import textStyles from "@/contstants/text-styles.json";
import { LiveTextSample } from "./text-sample-live";

const SAMPLES = [
	["short word", "Hello"],
	[
		"100-char sentence",
		"A visual dictionary helps you name every single headline treatment clearly for faster design review.",
	],
	[
		"long URL",
		"https://example.com/design-system/typography/very-long-unbroken-segment?mode=dark&preview=true",
	],
	["special chars", '<script>alert(1)</script> & "quotes"'],
] as const;

afterEach(cleanup);

function collectIds(svg: SVGSVGElement): string[] {
	return [...svg.querySelectorAll("[id]")].map((el) => el.id);
}

function collectRefs(svg: SVGSVGElement): string[] {
	const markup = svg.outerHTML;
	return [...markup.matchAll(/(?:url\(#|href="#)([^")]+)/g)].map((m) => m[1]);
}

describe("LiveTextSample", () => {
	it.each(
		textStyles.map((s) => s.slug),
	)("%s renders valid, XSS-safe SVGs with isolated IDs across inputs", (slug) => {
		for (const [, text] of SAMPLES) {
			const { container, unmount } = render(
				<>
					<LiveTextSample
						slug={slug}
						text={text}
						change={{ seq: 1, kind: "letter", start: 0, end: 1 }}
					/>
					<LiveTextSample
						slug={slug}
						text={text}
						change={{
							seq: 2,
							kind: "delete",
							start: 1,
							end: 1,
							deleted: { text: "<script>", start: 1, end: 9 },
						}}
					/>
					<LiveTextSample slug={slug} text={text} big />
				</>,
			);
			const svgs = container.querySelectorAll("svg");
			expect(svgs).toHaveLength(3);

			for (const svg of svgs) {
				expect(svg.getAttribute("viewBox")).toBe("0 0 240 120");
				expect(svg.querySelector("script")).toBeNull();
				// Check no geometry attribute contains NaN or undefined.
				for (const el of svg.querySelectorAll("*")) {
					for (const attr of Array.from(el.attributes)) {
						if (attr.name === "data-rev") continue;
						// Ignore user text that literally mentions words; inspect numeric attrs.
						if (
							/^(x|y|x1|x2|y1|y2|cx|cy|r|rx|ry|width|height|d|dx|dy|transform|stroke-width|viewBox)$/.test(
								attr.name,
							)
						) {
							expect(attr.value).not.toMatch(/\bNaN\b|\bundefined\b/);
						}
					}
				}
			}

			const smallIds = collectIds(svgs[0]);
			const delIds = collectIds(svgs[1]);
			const bigIds = collectIds(svgs[2]);
			const bigSet = new Set(bigIds);
			const smallSet = new Set(smallIds);
			const delSet = new Set(delIds);

			for (const id of smallIds) {
				expect(bigSet.has(id)).toBe(false);
			}
			for (const id of delIds) {
				expect(bigSet.has(id)).toBe(false);
			}
			for (const ref of collectRefs(svgs[0])) {
				expect(smallSet.has(ref)).toBe(true);
			}
			for (const ref of collectRefs(svgs[1])) {
				expect(delSet.has(ref)).toBe(true);
			}
			for (const ref of collectRefs(svgs[2])) {
				expect(bigSet.has(ref)).toBe(true);
			}
			unmount();
		}
	});
});
