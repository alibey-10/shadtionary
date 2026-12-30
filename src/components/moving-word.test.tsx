import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import transitions from "@/contstants/transitions.json";
import { MOVES } from "./moving-word";

const css = readFileSync(
	join(process.cwd(), "src/components/moving-word.css"),
	"utf8",
);

describe("MovingWord", () => {
	it("only names transitions of the list, and moves like each of them", () => {
		const slugs = transitions.transitions.map((item) => item.slug);
		for (const word of MOVES) {
			expect(slugs).toContain(word);
			expect(css).toContain(`@keyframes mword-${word}-in`);
			expect(css).toContain(`@keyframes mword-${word}-out`);
		}
	});
});
