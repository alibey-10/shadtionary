import { createRootRoute, createRouter } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";
import { motionBetween } from "./page-motion";

const at = (
	href: string,
	index = 0,
	turn?: "back",
): Parameters<typeof motionBetween>[0] => {
	const url = new URL(href, "https://shadtionary.com");
	return {
		pathname: url.pathname,
		search: Object.fromEntries(url.searchParams),
		hash: url.hash.slice(1),
		state: { __TSR_index: index, turn },
	};
};
/** Follows a link. */
const go = (from: string, to: string, turn?: "back") =>
	motionBetween(at(from, 0), at(to, 1, turn));
/** Goes back over the same link. */
const undo = (from: string, to: string, turn?: "back") =>
	motionBetween(at(to, 1, turn), at(from, 0));

describe("motionBetween", () => {
	it("goes deeper into a section, and back", () => {
		expect(go("/comparison", "/comparison/drawer-vs-sheet")?.motion).toBe(
			"forward",
		);
		expect(undo("/comparison", "/comparison/drawer-vs-sheet")?.motion).toBe(
			"back",
		);
		expect(go("/comparison/drawer-vs-sheet", "/content/drawer")?.motion).toBe(
			"forward",
		);
	});

	it("takes a link up to the list for going back", () => {
		expect(go("/comparison/drawer-vs-sheet", "/comparison")?.motion).toBe(
			"back",
		);
		expect(go("/content/dialog", "/")?.motion).toBe("back");
		expect(undo("/content/dialog", "/")?.motion).toBe("forward");
	});

	it("slides between main sections in header order", () => {
		expect(go("/", "/styles")?.motion).toBe("forward");
		expect(go("/styles", "/text")?.motion).toBe("forward");
		expect(go("/text", "/transitions")?.motion).toBe("forward");
		expect(go("/styles", "/transitions")?.motion).toBe("forward");
		expect(go("/transitions", "/comparison")?.motion).toBe("forward");
		expect(go("/styles/duotone", "/comparison")?.motion).toBe("forward");

		expect(go("/comparison", "/transitions")?.motion).toBe("back");
		expect(go("/transitions", "/styles")?.motion).toBe("back");
		expect(go("/styles", "/")?.motion).toBe("back");
		expect(go("/comparison/drawer-vs-sheet", "/styles")?.motion).toBe("back");

		expect(undo("/", "/styles")?.motion).toBe("back");
		expect(undo("/comparison", "/styles")?.motion).toBe("forward");
		expect(go("/styles", "/missing")?.motion).toBe("switch");
	});

	it("turns the pages of a row both ways", () => {
		expect(go("/content/card", "/content/carousel")?.motion).toBe("forward");
		expect(go("/content/card", "/content/calendar", "back")?.motion).toBe(
			"back",
		);
		expect(undo("/content/card", "/content/calendar", "back")?.motion).toBe(
			"forward",
		);
	});

	it("leaves the Plate to its own camera", () => {
		expect(go("/", "/?item=dialog")).toBeNull();
		expect(go("/?page=shop", "/?page=landing")).toBeNull();
		expect(go("/styles#retro", "/styles")).toBeNull();
	});

	it("settles a word from the Plate on its own page", () => {
		expect(go("/?item=dialog", "/content/dialog")?.motion).toBe("settle");
		expect(undo("/?item=dialog", "/content/dialog")?.motion).toBe("settle");
		expect(go("/?item=dialog", "/content/sheet")?.motion).toBe("forward");
	});

	it("names the picture of the deeper page, in both directions", () => {
		expect(go("/styles", "/styles/duotone")?.shot).toBe("styles/duotone");
		expect(undo("/styles", "/styles/duotone")?.shot).toBe("styles/duotone");
		expect(
			go("/transitions/push", "/transitions/quick-view?item=push")?.shot,
		).toBe("transitions:push");
		expect(go("/styles/duotone", "/styles")?.shot).toBeUndefined();
	});

	it("zooms between a list page and its quick view", () => {
		expect(go("/styles", "/styles/quick-view")).toEqual({
			motion: "forward",
			shot: "styles:flat",
			anyInList: true,
		});
		expect(undo("/styles", "/styles/quick-view")).toEqual({
			motion: "back",
			shot: "styles:flat",
			anyInList: true,
		});
		expect(go("/transitions", "/transitions/quick-view")).toEqual({
			motion: "forward",
			shot: "transitions:crossfade",
			anyInList: true,
		});
		expect(go("/styles/quick-view", "/styles")).toEqual({
			motion: "back",
			shot: "styles:flat",
			anyInList: true,
		});
		expect(go("/styles/quick-view?item=duotone", "/styles#duotone")).toEqual({
			motion: "back",
			shot: "styles:duotone",
			anyInList: true,
		});
		expect(undo("/styles/quick-view?item=duotone", "/styles#duotone")).toEqual({
			motion: "forward",
			shot: "styles:duotone",
			anyInList: true,
		});
		expect(go("/styles/quick-view?item=duotone", "/styles")).toEqual({
			motion: "back",
			shot: undefined,
		});
	});
});

it("finds the function of the router that it replaces", () => {
	// Not a documented one. Without it pages would change with no motion at all.
	const router = createRouter({ routeTree: createRootRoute() });
	expect(router.startViewTransition).toBeTypeOf("function");
});
