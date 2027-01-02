// @vitest-environment jsdom
import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import textStyles from "@/contstants/text-styles.json";
import { TextGallery } from "./text-gallery";
import { withOwnIds } from "./text-sample";

const last = textStyles.length - 1;
const trigger = (index: number) =>
	screen.getByRole("button", { name: `Open ${textStyles[index].name}` });
const shown = () => screen.getByRole("dialog").querySelector("h2")?.textContent;
/** A click without a count, as the keyboard makes it: no motion to wait for. */
const open = (index: number) => fireEvent.click(trigger(index));
const press = (key: string, more = {}) =>
	fireEvent.keyDown(screen.getByRole("dialog"), { key, ...more });
const pressEscape = () =>
	fireEvent(
		screen.getByRole("dialog"),
		new Event("cancel", { cancelable: true }),
	);

beforeEach(() => {
	// jsdom has neither.
	HTMLDialogElement.prototype.showModal = function () {
		this.open = true;
	};
	HTMLDialogElement.prototype.close = function () {
		this.open = false;
	};
	window.matchMedia = vi.fn().mockReturnValue({ matches: false });
	window.scrollTo = vi.fn();
	vi.stubGlobal(
		"IntersectionObserver",
		class {
			observe() {}
			disconnect() {}
			unobserve() {}
		},
	);
	render(<TextGallery />);
});
afterEach(() => {
	cleanup();
	vi.unstubAllGlobals();
	vi.restoreAllMocks();
});

describe("Text lightbox", () => {
	it("opens on the style that was clicked and holds the page", () => {
		expect(screen.queryByRole("dialog")).toBeNull();
		open(7);
		expect(shown()).toBe(textStyles[7].name);
		expect(screen.getByRole("dialog").textContent).toContain(
			textStyles[7].prompt,
		);
		expect(
			screen.getByText(`${textStyles[7].name}, 8 of ${last + 1}`),
		).toBeTruthy();
		expect(document.documentElement.style.overflow).toBe("hidden");
	});

	it("does not open from Copy prompt", () => {
		fireEvent.click(screen.getAllByRole("button", { name: /^Copy prompt/ })[0]);
		expect(screen.queryByRole("dialog")).toBeNull();
	});

	it("goes round with the keys and the buttons", () => {
		open(last);
		press("ArrowRight");
		expect(shown()).toBe(textStyles[0].name);
		press("ArrowLeft");
		expect(shown()).toBe(textStyles[last].name);
		fireEvent.click(screen.getByRole("button", { name: "Next text style" }));
		fireEvent.click(screen.getByRole("button", { name: "Next text style" }));
		expect(shown()).toBe(textStyles[1].name);
		fireEvent.click(
			screen.getByRole("button", { name: "Previous text style" }),
		);
		expect(shown()).toBe(textStyles[0].name);
	});

	it("counts every quick press and leaves shortcuts alone", () => {
		open(0);
		for (let i = 0; i < 10; i++) press("ArrowRight");
		expect(shown()).toBe(textStyles[10].name);
		press("ArrowRight", { metaKey: true });
		press("ArrowLeft", { altKey: true });
		expect(shown()).toBe(textStyles[10].name);
	});

	it("draws only the neighbors, and brings the row to rest", async () => {
		open(0);
		for (let i = 0; i < 3; i++) press("ArrowRight");
		const places = () =>
			[...document.querySelectorAll<HTMLElement>(".tl-slide")].map(
				(slide) => slide.dataset.place,
			);
		await waitFor(() => expect(places()).toEqual(["1", "2", "3", "4", "5"]), {
			timeout: 3000,
		});
	});

	const expectClosedOn = (index: number) => {
		expect(screen.queryByRole("dialog")).toBeNull();
		expect(document.activeElement).toBe(trigger(index));
		expect(document.documentElement.style.overflow).toBe("");
		expect(document.querySelector("[data-away]")).toBeNull();
	};

	it.each([
		["Escape", pressEscape],
		[
			"a click beside the drawing",
			() =>
				fireEvent.click(document.querySelector(".tl-stage") as Element, {
					detail: 1,
				}),
		],
	])("closes with %s, back into the style shown last", async (_, leave) => {
		open(2);
		press("ArrowRight");
		leave();
		// Still there, on its way back.
		expect(screen.getByRole("dialog").hasAttribute("data-flying")).toBe(true);
		await waitFor(() => expectClosedOn(3));
	});

	it("closes at once with Escape when less motion is wanted", () => {
		window.matchMedia = vi.fn().mockReturnValue({ matches: true });
		open(2);
		pressEscape();
		expectClosedOn(2);
	});

	it("closes at once with a second Escape, also when the browser does not ask", () => {
		open(2);
		pressEscape();
		pressEscape();
		expectClosedOn(2);

		open(4);
		pressEscape();
		const dialog = screen.getByRole<HTMLDialogElement>("dialog");
		dialog.open = false;
		fireEvent(dialog, new Event("close"));
		expectClosedOn(4);
	});

	it("keeps Tab among its buttons", () => {
		open(0);
		const names = ["Close", "Previous text style", "Next text style"];
		for (const name of [...names, "Copy prompt", "Close"]) {
			press("Tab");
			expect(document.activeElement?.textContent || "").toBe(
				name === "Copy prompt" ? name : "",
			);
			if (name !== "Copy prompt")
				expect(document.activeElement?.getAttribute("aria-label")).toBe(name);
		}
		press("Tab", { shiftKey: true });
		expect(document.activeElement?.textContent).toBe("Copy prompt");
	});
});

describe("Preview text input", () => {
	const input = () =>
		screen.getByLabelText<HTMLInputElement>("Preview text for all text styles");

	it("updates cards and syncs into the opened lightbox", () => {
		fireEvent.change(input(), { target: { value: "Custom" } });
		expect(screen.getByText("6/100")).toBeTruthy();
		expect(document.querySelectorAll(".tcard svg text").length).toBeGreaterThan(
			0,
		);
		expect(
			[...document.querySelectorAll(".tcard svg text")].some((el) =>
				el.textContent?.includes("Custom"),
			),
		).toBe(true);

		open(0);
		expect(
			[...document.querySelectorAll("dialog svg text")].some((el) =>
				el.textContent?.includes("Custom"),
			),
		).toBe(true);
		press("ArrowRight");
		expect(
			[...document.querySelectorAll("dialog svg text")].some((el) =>
				el.textContent?.includes("Custom"),
			),
		).toBe(true);
	});

	it("enforces the 100-character limit and handles multi-line paste", () => {
		const pasted = `${"line one\nline two\t".repeat(10)}extra`;
		fireEvent.paste(input(), {
			clipboardData: { getData: () => pasted },
		});
		expect(input().value.length).toBe(100);
		expect(input().value).not.toMatch(/[\r\n\t]/);
		expect(screen.getByText("100/100")).toBeTruthy();
	});

	it("keeps static specimens for whitespace-only input and resets with clear or Escape", () => {
		fireEvent.change(input(), { target: { value: "   " } });
		expect(screen.getByText("3/100")).toBeTruthy();
		expect(document.querySelectorAll(".tcard svg text")).toHaveLength(0);
		const clear = screen.getByRole("button", { name: "Reset preview text" });
		fireEvent.click(clear);
		expect(input().value).toBe("");
		expect(document.activeElement).toBe(input());

		fireEvent.change(input(), { target: { value: "Hi" } });
		fireEvent.keyDown(input(), { key: "Escape" });
		expect(input().value).toBe("");
		expect(document.querySelectorAll(".tcard svg text")).toHaveLength(0);
	});
});

describe("Viewport card text motion", () => {
	it("slides added letters in, slides deleted ghosts out on intersecting cards, restores on cancel, and honors reduced motion", async () => {
		cleanup();
		const observers: {
			cb: IntersectionObserverCallback;
			observed: Element[];
		}[] = [];
		const animatedTargets: Element[] = [];
		const cancelSpy = vi.fn();

		vi.stubGlobal(
			"IntersectionObserver",
			class {
				entry: { cb: IntersectionObserverCallback; observed: Element[] };
				constructor(cb: IntersectionObserverCallback) {
					this.entry = { cb, observed: [] };
					observers.push(this.entry);
				}
				observe(el: Element) {
					this.entry.observed.push(el);
				}
				disconnect() {}
				unobserve() {}
			},
		);
		const animateMock = vi.fn(function (this: Element) {
			animatedTargets.push(this);
			return {
				cancel: cancelSpy,
				onfinish: null,
				oncancel: null,
			} as unknown as Animation;
		});
		const originalAnimate = Element.prototype.animate;
		Element.prototype.animate =
			animateMock as unknown as typeof Element.prototype.animate;

		try {
			window.matchMedia = vi.fn().mockReturnValue({ matches: false });
			render(<TextGallery />);

			const cards = document.querySelectorAll<HTMLElement>("li.tcard");
			const gridObserver = observers.find((o) =>
				o.observed.some((el) => el.classList.contains("tcard")),
			);
			gridObserver?.cb(
				[0, 1, 2, 3].map((idx) => ({
					target: cards[idx],
					isIntersecting: true,
				})) as unknown as IntersectionObserverEntry[],
				{} as IntersectionObserver,
			);

			const input = screen.getByLabelText<HTMLInputElement>(
				"Preview text for all text styles",
			);
			fireEvent.change(input, { target: { value: "Hell" } });
			animatedTargets.length = 0;
			animateMock.mockClear();

			// Adding one letter animates only [data-ch-pop]/[data-ch-tile]/[data-ch-soft]
			// inside intersecting cards (never offscreen cards or whole .tsample).
			fireEvent.change(input, { target: { value: "Hello" } });
			expect(animatedTargets.length).toBeGreaterThanOrEqual(4);
			for (const target of animatedTargets) {
				expect(target.classList.contains("tsample")).toBe(false);
				expect(
					target.hasAttribute("data-ch-pop") ||
						target.hasAttribute("data-ch-tile") ||
						target.hasAttribute("data-ch-soft"),
				).toBe(true);
				const cardIdx = Number(
					target.closest("li.tcard")?.getAttribute("data-idx"),
				);
				expect(cardIdx).toBeLessThan(4);
			}

			// Opening the lightbox cancels active glyph animations and restores holes.
			fireEvent.click(
				screen.getByRole("button", { name: `Open ${textStyles[0].name}` }),
			);
			expect(cancelSpy).toHaveBeenCalled();
			const holes = [
				...document.querySelectorAll<HTMLElement>("[data-ch-hole]"),
			];
			for (const hole of holes) {
				expect(hole.style.fillOpacity).toBe("");
			}
			for (const pop of document.querySelectorAll("[data-ch-pop]")) {
				expect(pop.getAttribute("visibility")).toBe("hidden");
			}
			pressEscape();
			await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());

			// Backspace / delete animates [data-ch-exit] / [data-ch-exit-tile] ghosts
			// only inside intersecting cards.
			animatedTargets.length = 0;
			animateMock.mockClear();
			cancelSpy.mockClear();
			fireEvent.change(input, { target: { value: "Hell" } });
			expect(animatedTargets.length).toBeGreaterThanOrEqual(4);
			for (const target of animatedTargets) {
				expect(target.classList.contains("tsample")).toBe(false);
				expect(
					target.hasAttribute("data-ch-exit") ||
						target.hasAttribute("data-ch-exit-tile") ||
						target.hasAttribute("data-ch-soft"),
				).toBe(true);
				const cardIdx = Number(
					target.closest("li.tcard")?.getAttribute("data-idx"),
				);
				expect(cardIdx).toBeLessThan(4);
			}

			// Opening the lightbox cancels active exit ghosts and re-hides them.
			fireEvent.click(
				screen.getByRole("button", { name: `Open ${textStyles[0].name}` }),
			);
			expect(cancelSpy).toHaveBeenCalled();
			for (const exitEl of document.querySelectorAll(
				"[data-ch-exit], [data-ch-exit-tile]",
			)) {
				expect(exitEl.getAttribute("visibility")).toBe("hidden");
			}
			pressEscape();
			await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());

			// Reduced motion suppresses animations entirely on both add and delete.
			animateMock.mockClear();
			window.matchMedia = vi.fn().mockReturnValue({ matches: true });
			fireEvent.change(input, { target: { value: "Hello" } });
			fireEvent.change(input, { target: { value: "Hell" } });
			expect(animateMock).not.toHaveBeenCalled();
		} finally {
			Element.prototype.animate = originalAnimate;
		}
	});
});

describe("A second drawing", () => {
	const folder = resolve(import.meta.dirname, "samples");
	it.each(readdirSync(folder))("%s shares no id with the first", (file) => {
		const svg = readFileSync(resolve(folder, file), "utf8");
		const big = withOwnIds(svg, file.replace(".svg", ""));
		const ids = (text: string) =>
			[...text.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
		const own = new Set(ids(big));
		for (const id of ids(svg)) expect(own.has(id)).toBe(false);
		for (const [, id] of big.matchAll(/(?:url\(#|href="#)([^")]+)/g))
			expect(own.has(id)).toBe(true);
	});
});
