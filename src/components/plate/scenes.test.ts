// @ts-expect-error jsdom ships no types, and only this test uses it.
import { JSDOM } from "jsdom";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import entries from "@/contstants/data.json";
import { drawnParts } from "@/lib/content.drawn.server";
import { partFor } from "@/lib/words";
import { wordBodies } from "@/lib/words.server";
import { partMark, selectorOf } from "./depth";
import { hrefTo, parseHomeSearch } from "./links";
import { canQuiz, makeRound } from "./quiz";
import {
	allInside,
	namesOn,
	pageName,
	placeOf,
	SCENES,
	SECTIONS,
	sceneFor,
	sceneOf,
} from "./scenes";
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

	it.each(
		SCENES.map((s) => [s.id, s] as const),
	)("%s draws what it says is inside a component, and nothing else", async (_, scene) => {
		await scene.load();
		if (!scene.loaded) throw new Error("not loaded");
		const html = renderToStaticMarkup(createElement(scene.loaded));
		const dom = new JSDOM(html).window.document;
		const parts = new Map(wordBodies.map((w) => [w.slug, w.parts]));
		const listed: string[] = [];
		for (const [outer, inside] of Object.entries(scene.inside ?? {})) {
			expect(namesOn(scene)).toContain(outer);
			const own = dom.querySelector(`[data-p="${outer}"]`);
			for (const [part, slug] of Object.entries(inside)) {
				const key = `${outer}/${slug}`;
				listed.push(key);
				const el = dom.querySelector(selectorOf(key));
				expect(el, key).toBeTruthy();
				// It is that part of the outer one, or fills it.
				const named = el.closest(`[data-s="${part}"]`);
				expect(named?.parentElement?.closest("[data-p]"), key).toBe(own);
				const mark = partMark(el);
				const names = new Set<string>(
					[...el.querySelectorAll(`[${mark.part}]`)]
						.filter((it) => it.parentElement?.closest(mark.owner) === el)
						.map((it) => it.getAttribute(mark.part)),
				);
				// With fewer, there would be nothing more to see than before.
				expect(names.size, key).toBeGreaterThan(1);
				expect(
					[...names].filter((name) => !partFor(parts.get(slug) ?? [], name)),
					key,
				).toEqual([]);
				// The server finds the same ones in the HTML.
				expect(await drawnParts(slug, scene.id, outer), key).toEqual([
					...names,
				]);
			}
		}
		const marked = [...dom.querySelectorAll("[data-in]")].map(
			(el) =>
				`${el.closest("[data-p]")?.getAttribute("data-p")}/${el.getAttribute("data-in")}`,
		);
		expect(marked.filter((key) => !listed.includes(key))).toEqual([]);
	});

	it("each stand in one section of the page index", () => {
		const listed = SECTIONS.flatMap((s) => Object.keys(s.pages));
		expect(listed.sort()).toEqual(SCENES.map((s) => s.id).sort());
		expect(SECTIONS.map((s) => s.name)).toEqual([
			"E-commerce",
			"Marketing",
			"App UI",
			"AI",
			"Charts",
		]);
	});

	it("start with the shop, which has no address of its own", () => {
		expect(SCENES[0].id).toBe("shop");
		expect(Object.keys(SECTIONS[0].pages)[0]).toBe("shop");
	});

	it("use the shop's own names in the shop", () => {
		const names = namesOn(SCENES[0]);
		for (const slug of [
			"product-card",
			"buy-box",
			"color-swatches",
			"size-selector",
			"product-gallery",
			"product-details-tabs",
			"product-faq",
			"product-search",
			"mega-menu",
			"store-header",
			"announcement-bar",
		])
			expect(names).toContain(slug);
		// What these are in general is on the boards of App UI.
		for (const slug of [
			"card",
			"radio-group",
			"button",
			"toggle-group",
			"carousel",
			"tabs",
			"accordion",
			"search-bar",
			"navigation-menu",
			"site-header",
			"alert",
		])
			expect(names).not.toContain(slug);
		// Links to them lead to their board, where they are larger.
		expect(sceneFor("product-card")?.id).toBe("products");
		expect(sceneFor("buy-box")?.id).toBe("details");
		expect(sceneFor("color-swatches")?.id).toBe("details");
	});

	it("are called a page once", () => {
		expect(SCENES.map(pageName).filter((n) => /page page/.test(n))).toEqual([]);
		expect(titleFor({ page: "landing" })).toBe(
			"Landing page with every part named - Shadtionary",
		);
		expect(titleFor({ page: "actions" })).toContain("Actions page with");
	});
});

describe("sceneFor", () => {
	it("prefers the page that was asked for", () => {
		expect(sceneFor("breadcrumb")?.id).toBe("navigation");
		expect(sceneFor("breadcrumb", "shop")?.id).toBe("shop");
		expect(sceneFor("breadcrumb", "gallery")?.id).toBe("gallery");
	});

	it("falls back to the page the component is on", () => {
		expect(sceneFor("dialog", "shop")?.id).toBe("overlays");
		expect(sceneFor("dialog", "nope")?.id).toBe("overlays");
		expect(sceneFor("nope")).toBeUndefined();
	});
});

describe("placeOf", () => {
	it("knows the component around an open one", () => {
		const place = placeOf("model-picker", "prompt-input", "ai");
		expect([place.scene?.id, place.outer]).toEqual(["ai", "prompt-input"]);
		expect(placeOf("calendar", "date-picker").scene?.id).toBe("dates");
		const ai = SCENES.find((s) => s.id === "ai") ?? SCENES[0];
		expect(allInside(ai, "chat")).toEqual(["prompt-input"]);
		expect(allInside(ai, "citation")).toEqual([]);
	});

	it("leaves out what is not so", () => {
		for (const outer of ["dialog", "nope", "model-picker", undefined])
			expect(placeOf("model-picker", outer)).toEqual({
				scene: sceneFor("model-picker"),
				outer: null,
			});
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
		// Links to the name an entry had before still open it.
		expect(parseHomeSearch({ item: "price" })).toEqual({
			item: "product-price",
		});
		expect(parseHomeSearch({ item: "calendar", in: "date-picker" })).toEqual({
			item: "calendar",
			in: "date-picker",
		});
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
