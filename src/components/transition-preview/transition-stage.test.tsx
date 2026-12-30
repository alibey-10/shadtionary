// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import transitions from "@/contstants/transitions.json";
import { TransitionStage } from "./transition-stage";

afterEach(cleanup);

const css = readFileSync(
	join(
		process.cwd(),
		"src/components/transition-preview/transition-preview.css",
	),
	"utf8",
);

describe("TransitionStage", () => {
	it("has motion for every transition, on something that is drawn", () => {
		for (const item of transitions.transitions) {
			const { container } = render(<TransitionStage item={item} />);
			const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(
				([, selector, body]) =>
					new RegExp(`\\.t-${item.slug}(?![\\w-])`).test(selector) &&
					body.includes("animation-name"),
			);
			expect(rules.length, item.slug).toBeGreaterThan(0);
			for (const [, selector] of rules) {
				const plain = selector.replace(/\/\*[\s\S]*?\*\//g, "").trim();
				expect(container.querySelector(plain), plain).not.toBeNull();
			}
			cleanup();
		}
	});

	it("only uses animations that exist", () => {
		const made = new Set(
			[...css.matchAll(/@keyframes ([\w-]+)/g)].map((m) => m[1]),
		);
		const used = new Set(
			[...css.matchAll(/animation-name: ([\w-]+)/g)].map((m) => m[1]),
		);
		expect([...used].sort()).toEqual([...made].sort());
	});

	it("leaves the solid dark blocks of the site out of its colors", () => {
		expect(css).not.toContain("--pl-slab");
		expect(css).not.toContain("brightness(");
	});
});
