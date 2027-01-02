import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import textStyles from "@/contstants/text-styles.json";

const SAMPLES = "src/components/text-styles/samples";
const drawn = readdirSync(SAMPLES);

describe("text styles", () => {
	it("have a slug, a name and a prompt of their own", () => {
		for (const key of ["slug", "name", "prompt"] as const) {
			const all = textStyles.map((style) => style[key]);
			expect(new Set(all).size).toBe(all.length);
		}
	});

	it("are each drawn, and nothing else is", () => {
		expect(drawn.sort()).toEqual(
			textStyles.map(({ slug }) => `${slug}.svg`).sort(),
		);
	});

	it("fill every row of four and of two", () => {
		expect(textStyles.length % 4).toBe(0);
	});

	it("stay still, and keep their ids apart", () => {
		for (const file of drawn) {
			const svg = readFileSync(`${SAMPLES}/${file}`, "utf8");
			expect(svg).not.toMatch(/<animate|<set|<style|<script/);
			for (const [, id] of svg.matchAll(/\bid="([^"]+)"/g))
				expect(id.startsWith(`${file.replace(".svg", "")}-`)).toBe(true);
		}
	});
});
