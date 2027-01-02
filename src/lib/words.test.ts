import { describe, expect, it } from "vitest";
import entries from "@/contstants/data.json";
import { missingWords } from "@/lib/search-words";
import {
	clueFor,
	inSentence,
	partFor,
	plainName,
	promptFor,
	promptForMissing,
	toWord,
} from "./words";
import { wordBodies } from "./words.server";

describe("every component", () => {
	const words = wordBodies.map(toWord);

	it("has a definition, parts and other names", () => {
		expect(words).toHaveLength(entries.length);
		for (const word of words) {
			expect(word.def, word.slug).not.toBe("");
			expect(word.def, word.slug).not.toMatch(/[*`\u2014]/);
			expect(word.parts.length, word.slug).toBeGreaterThan(1);
			expect(word.aka.length, word.slug).toBeGreaterThan(0);
		}
	});

	it("has a clue for the guessing game that does not name it", () => {
		for (const word of words) {
			const clue = clueFor(word);
			expect(clue, word.slug).not.toBe("");
			expect(clue.toLowerCase(), word.slug).not.toContain(
				word.title.toLowerCase(),
			);
		}
	});

	it("writes a part's code name in plain words", () => {
		expect(plainName("InputOTPSlot", "Input OTP")).toBe("Slot");
		expect(plainName("AvatarGroup", "Avatar Group")).toBe("Avatar group");
		expect(plainName("DropOffIndicator", "Funnel Chart")).toBe(
			"Drop-off indicator",
		);
		expect(plainName("Content / Panel", "Accordion")).toBe("Content / Panel");
		for (const { parts, title, slug } of words) {
			const names = parts.map((part) => plainName(part.name, title));
			expect(new Set(names).size, slug).toBe(names.length);
			expect(names.join(), slug).not.toMatch(/[a-z][A-Z]/);
		}
	});

	it("names the parts you can see in the prompt, not what holds them", () => {
		const ask = (slug: string) =>
			promptFor(words.find((w) => w.slug === slug) ?? words[0]);
		expect(ask("inline-edit")).toContain("- Field: ");
		expect(ask("time-picker")).toContain("- Field: ");
		expect(ask("order-summary")).toContain("- Subtotal: ");
		expect(ask("circle-packing")).toContain("- Group: ");
		expect(ask("kbd")).toContain("- Separator: ");
		expect(ask("toolbar")).toContain("- Group: ");
		expect(ask("integrations-section")).toContain("- Description: ");
		expect(ask("footer")).toContain("- Link group: ");
		expect(ask("text-field")).not.toContain("- Field: ");
		expect(ask("popover")).not.toContain("- Popover: ");
		expect(ask("chart-card")).not.toContain("- Card: ");
		expect(ask("bullet-chart")).not.toContain("- Chart: ");
		expect(ask("uptime-bar")).not.toContain("- Chart: ");
		expect(ask("marquee")).not.toContain("- Marquee: ");
		for (const word of words)
			expect(promptFor(word), word.slug).not.toContain(": it message");
	});

	it("has a prompt that is ready to paste", () => {
		for (const word of words) {
			const [first = "", second, ...rest] = promptFor(word).split("\n");
			// What to fill in comes last, where there is something to fill in.
			if (rest.at(-1)?.endsWith("]")) rest.pop();
			expect(rest.pop(), word.slug).toMatch(
				/^Make (it|them) accessible( and fully usable with the keyboard)?\.$/,
			);
			const ask = rest.pop() ?? "";
			expect(first, word.slug).toMatch(
				/^Add (a (?!FAQ)[^aeiouAEIOU]|an ([aeiou]|FAQ)|tabs|testimonials|resizable panels|share buttons|social links|job openings|applied filters|product filters|product hotspots|color swatches|product details tabs|delivery options|product recommendations|product reviews|trust badges|radio cards|reasoning steps|prompt suggestions|response actions|circle packing|express checkout|ghost text|cookie consent|pagination|predictive search).* to this page: (a|an|one|it|the) .+\.$/,
			);
			expect(second).toBe("Its parts:");
			expect(rest.length, word.slug).toBeGreaterThanOrEqual(2);
			expect(rest.length, word.slug).toBeLessThanOrEqual(10);
			for (const part of rest) {
				expect(part, word.slug).toMatch(/^- [A-Z].+: \S.+$/);
				// "Media", not "CellMedia": plain words, not names in code.
				expect(part.split(":")[0], word.slug).not.toMatch(/[a-z][A-Z]/);
				expect(part, word.slug).not.toMatch(
					/^- (Root|\w*(Portal|Provider|Positioner|Viewport))\b|invisible/i,
				);
			}
			expect(ask, word.slug).toMatch(/^[A-Z].{15,170}\.$/);
			expect(promptFor(word).length, word.slug).toBeLessThanOrEqual(800);
			expect(promptFor(word), word.slug).not.toMatch(
				/\b(often|usually) see|[*`]/,
			);
		}
	});

	it("asks for the keyboard only where there is something to operate", () => {
		const lineFor = (slug: string) =>
			words
				.filter((word) => word.slug === slug)
				.map((word) => promptFor(word).match(/^Make .+$/m)?.[0]);
		const keyboard = "accessible and fully usable with the keyboard.";
		expect(lineFor("dialog")).toEqual([`Make it ${keyboard}`]);
		expect(lineFor("tabs")).toEqual([`Make them ${keyboard}`]);
		expect(lineFor("bar-chart")).toEqual(["Make it accessible."]);
		expect(lineFor("circle-packing")).toEqual(["Make it accessible."]);
		expect(lineFor("testimonials")).toEqual(["Make them accessible."]);
	});
});

describe("words", () => {
	it("fit into a sentence", () => {
		expect(inSentence("Accordion")).toBe("an accordion");
		expect(inSentence("Input OTP")).toBe("an input OTP");
		expect(inSentence("Data Table")).toBe("a data table");
		expect(inSentence("Gantt Chart")).toBe("a Gantt chart");
		expect(inSentence("Tabs")).toBe("tabs");
		expect(inSentence("Testimonials")).toBe("testimonials");
		expect(inSentence("Circle Packing")).toBe("circle packing");
		expect(inSentence("Express Checkout")).toBe("express checkout");
		expect(inSentence("Pagination")).toBe("pagination");
		expect(inSentence("FAQ Section")).toBe("an FAQ section");
		expect(inSentence("CTA Section")).toBe("a CTA section");
	});

	it("find a part by its name, or by how it starts", () => {
		const parts = [
			{ name: "ListItem", role: "one" },
			{ name: "List", role: "all" },
			{ name: "Content / Panel", role: "text" },
		];
		expect(partFor(parts, "List")?.role).toBe("all");
		expect(partFor(parts, "Content")?.role).toBe("text");
		expect(partFor(parts, "Nope")).toBeUndefined();
	});
});

it("words without an entry have a prompt too, unless they are only an idea", () => {
	for (const missing of missingWords.filter((word) => !word.idea)) {
		const [first, ...rest] = promptForMissing(missing).split("\n");
		expect(first).toMatch(
			/^Add (?!a .*s to this page).+ to this (page|site)\.$/,
		);
		expect(rest.at(-1)).toContain("accessible");
	}
});
