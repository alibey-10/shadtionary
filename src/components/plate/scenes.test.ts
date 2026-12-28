// @ts-expect-error jsdom ships no types, and only this test uses it.
import { JSDOM } from "jsdom";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import entries from "@/contstants/data.json";
import { partFor } from "@/lib/words";
import { wordBodies } from "@/lib/words.server";
import { hrefTo, parseHomeSearch } from "./links";
import { canQuiz, makeRound } from "./quiz";
import { namesOn, pageName, SCENES, sceneFor, sceneOf } from "./scenes";
import { titleFor } from "./title";

const slugs = entries.map((entry) => entry.slug);

describe("labelled pages", () => {
	it("name every component", () => {
		expect(slugs.filter((slug) => !sceneOf.has(slug))).toEqual([]);
		expect(sceneOf.size).toBe(slugs.length);
	});

	it("name only things that exist, once per page", () => {
		for (const scene of SCENES) {
			const names = namesOn(scene);
			expect(names.filter((slug) => !slugs.includes(slug))).toEqual([]);
			expect(new Set(names).size).toBe(names.length);
		}
	});

	it.each(
		SCENES.map((s) => [s.id, s] as const),
	)("%s draws every part it names, with parts that have a role", async (_, scene) => {
		await scene.load();
		const { loaded } = scene;
		if (!loaded) throw new Error("not loaded");
		const html = renderToStaticMarkup(createElement(loaded));
		const drawn = new Set(
			[...html.matchAll(/data-p="([^"]+)"/g)].map((m) => m[1]),
		);
		expect(namesOn(scene).filter((slug) => !drawn.has(slug))).toEqual([]);

		const parts = new Map(wordBodies.map((w) => [w.slug, w.parts]));
		const dom = new JSDOM(html).window.document;
		for (const slug of namesOn(scene)) {
			const own = dom.querySelector(`[data-p="${slug}"]`);
			const named = [...(own?.querySelectorAll("[data-s]") ?? [])]
				.filter((el) => el.parentElement?.closest("[data-p]") === own)
				.map((el) => el.getAttribute("data-s") ?? "");
			expect(named.length, slug).toBeGreaterThan(0);
			const unknown = named.filter(
				(name) => !partFor(parts.get(slug) ?? [], name),
			);
			expect(unknown, slug).toEqual([]);
		}
	});
	it("tells real pages from kinds of components", () => {
		const layouts = SCENES.find((s) => s.id === "layouts");
		expect(layouts?.name).toBe("Layouts");
		expect(layouts && namesOn(layouts)).toEqual([
			"full-bleed",
			"zigzag-layout",
			"bento-grid",
			"split-layout",
			"masonry-layout",
		]);
		const families = SCENES.filter((s) => s.family);
		expect(families.map((s) => s.name)).toEqual([
			"Layouts",
			"Overlays",
			"Wind charts",
			"Season charts",
		]);
		// They stand together at the end, behind one line.
		expect(SCENES.slice(-families.length)).toEqual(families);
	});

	it("are called a page once", () => {
		expect(SCENES.map(pageName).filter((n) => /page page/.test(n))).toEqual([]);
		expect(titleFor({ page: "landing" })).toBe(
			"Landing page with every part named · Shadtionary",
		);
		expect(titleFor({ page: "app" })).toContain("App page with");
	});
});

describe("sceneFor", () => {
	it("prefers the page that was asked for", () => {
		expect(sceneFor("breadcrumb")?.id).toBe("shop");
		expect(sceneFor("breadcrumb", "gallery")?.id).toBe("gallery");
	});

	it("falls back to the page the component is on", () => {
		expect(sceneFor("dialog", "booking")?.id).toBe("overlays");
		expect(sceneFor("dialog", "nope")?.id).toBe("overlays");
		expect(sceneFor("nope")).toBeUndefined();
	});
});

describe("links", () => {
	it("ignore what they do not know", () => {
		expect(
			parseHomeSearch({ view: "nope", page: 3, item: ["x"], q: "" }),
		).toEqual({});
		expect(parseHomeSearch({ quiz: true, page: "shop" })).toEqual({
			quiz: true,
			page: "shop",
		});
		expect(parseHomeSearch({ quiz: "nope" })).toEqual({});
	});

	it("lead to a part, on its page if that is not the first", () => {
		expect(hrefTo("card")).toBe("/?item=card");
		expect(hrefTo("breadcrumb", "gallery")).toBe(
			"/?page=gallery&item=breadcrumb",
		);
	});
});

describe("makeRound", () => {
	it("asks about each part once, with one right answer", () => {
		const quizScenes = SCENES.filter((s) => canQuiz(namesOn(s)));
		expect(quizScenes.map((s) => s.id)).toContain("layouts");
		expect(quizScenes.length).toBe(SCENES.length);
		for (const scene of quizScenes) {
			const names = namesOn(scene);
			const round = makeRound(names);
			const answers = round.map((q) => q.answer);
			expect(new Set(answers).size).toBe(round.length);
			expect(round.length).toBeGreaterThanOrEqual(1);
			expect(round.length).toBeLessThanOrEqual(10);
			if (names.length >= 6) expect(round.length).toBeGreaterThanOrEqual(4);
			round.forEach((q, i) => {
				expect(new Set(q.options).size).toBe(q.options.length);
				expect(q.options).toContain(q.answer);
				expect(q.options.length).toBeGreaterThanOrEqual(2);
				expect(q.options.length).toBeLessThanOrEqual(4);
				if (names.length < 6) return;
				expect(q.options).toHaveLength(4);
				// At least two more names are still missing on the page.
				const known = answers.slice(0, i);
				expect(
					q.options.filter((o) => !known.includes(o)).length,
				).toBeGreaterThanOrEqual(3);
			});
		}
	});
});
