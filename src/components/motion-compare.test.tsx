// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type * as React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { firstSentence } from "@/lib/entry-motion";
import { MOTION } from "@/lib/motion";
import { MotionCompare } from "./motion-compare";

const mocks = vi.hoisted(() => ({
	rest: vi.fn(),
	restart: vi.fn(),
}));

vi.mock("@tanstack/react-router", () => ({
	Link: ({
		children,
		to,
		params,
		...props
	}: {
		children: React.ReactNode;
		to?: string;
		params?: Record<string, string>;
		[key: string]: unknown;
	}) => (
		<a
			href={params?.slug && to ? to.replace("$slug", params.slug) : (to ?? "#")}
			{...props}
		>
			{children}
		</a>
	),
}));

vi.mock("@/components/plate/motion-preview", () => ({
	rest: mocks.rest,
	restart: mocks.restart,
	MotionPreview: ({
		kind,
		slug,
		paused,
		rate,
		ref,
	}: {
		kind: string;
		slug: string;
		paused?: boolean;
		rate?: number;
		ref?: React.RefObject<HTMLDivElement | null>;
	}) => (
		<div
			ref={ref}
			className="mprev"
			data-testid={`preview-${kind}-${slug}`}
			data-paused={String(paused)}
			data-rate={String(rate)}
		/>
	),
}));

const push = MOTION.transitions.items.find((i) => i.slug === "push");
const stacking = MOTION.transitions.items.find(
	(i) => i.slug === "stacking-sections",
);

if (!push || !stacking) {
	throw new Error("Expected push and stacking-sections transitions to exist");
}

const PUSH_CONFUSED = [
	{
		slug: "slide-over",
		text: "Slide over lays the new view on top, and the old one moves back only a little.",
	},
	{
		slug: "shared-axis",
		text: "Shared axis moves both views a short distance and fades them, instead of crossing the whole screen.",
	},
];

beforeEach(() => {
	mocks.rest.mockClear();
	mocks.restart.mockClear();

	class MockObserver {
		private callback: IntersectionObserverCallback;
		constructor(callback: IntersectionObserverCallback) {
			this.callback = callback;
		}
		observe() {
			this.callback(
				[{ isIntersecting: true } as IntersectionObserverEntry],
				this as unknown as IntersectionObserver,
			);
		}
		disconnect() {}
	}
	vi.stubGlobal("IntersectionObserver", MockObserver);
});

afterEach(() => {
	cleanup();
	vi.unstubAllGlobals();
});

describe("MotionCompare", () => {
	it("renders look-alike switcher and side-by-side cards paused on telling frames", () => {
		render(<MotionCompare item={push} confused={PUSH_CONFUSED} />);

		const firstTab = screen.getByRole("button", { name: "Slide over" });
		const secondTab = screen.getByRole("button", { name: "Shared axis" });
		expect(firstTab.getAttribute("aria-pressed")).toBe("true");
		expect(secondTab.getAttribute("aria-pressed")).toBe("false");

		const left = screen.getByTestId("preview-transitions-push");
		const right = screen.getByTestId("preview-transitions-slide-over");
		expect(left.getAttribute("data-paused")).toBe("true");
		expect(right.getAttribute("data-paused")).toBe("true");
		expect(left.getAttribute("data-rate")).toBe("1");
		expect(right.getAttribute("data-rate")).toBe("1");

		const link = screen.getByRole("link", { name: "Slide over" });
		expect(link.getAttribute("href")).toBe("/transitions/slide-over");
		expect(screen.getByText(`${push.ms} ms`)).toBeTruthy();
		expect(screen.getByText("350 ms")).toBeTruthy();
		expect(screen.getByText(firstSentence(push.desc))).toBeTruthy();
		expect(screen.getByText(PUSH_CONFUSED[0].text)).toBeTruthy();
		expect(mocks.rest).not.toHaveBeenCalled();
		expect(mocks.restart).not.toHaveBeenCalled();
	});

	it("shows Scroll for scroll-driven transitions", () => {
		render(
			<MotionCompare
				item={stacking}
				confused={[
					{
						slug: "bottom-sheet",
						text: "A bottom sheet opens after a tap and can be closed. This follows the scroll.",
					},
				]}
			/>,
		);
		expect(screen.getByText("Scroll")).toBeTruthy();
	});

	it("plays and pauses both previews together in sync", () => {
		render(<MotionCompare item={push} confused={PUSH_CONFUSED} />);

		fireEvent.click(screen.getByRole("button", { name: "Play together" }));
		const left = screen.getByTestId("preview-transitions-push");
		const right = screen.getByTestId("preview-transitions-slide-over");
		expect(left.getAttribute("data-paused")).toBe("false");
		expect(right.getAttribute("data-paused")).toBe("false");
		expect(screen.getByRole("button", { name: "Pause" })).toBeTruthy();
		expect(mocks.restart).toHaveBeenCalledTimes(2);
		expect(mocks.restart).toHaveBeenNthCalledWith(1, left);
		expect(mocks.restart).toHaveBeenNthCalledWith(2, right);

		mocks.restart.mockClear();
		fireEvent.click(screen.getByRole("button", { name: "Pause" }));
		expect(left.getAttribute("data-paused")).toBe("true");
		expect(right.getAttribute("data-paused")).toBe("true");
		expect(mocks.rest).not.toHaveBeenCalled();
		expect(mocks.restart).not.toHaveBeenCalled();
	});

	it("toggles Slow ½× rate and restarts both only when playing", () => {
		render(<MotionCompare item={push} confused={PUSH_CONFUSED} />);

		const slowBtn = screen.getByRole("button", { name: "Slow ½×" });
		fireEvent.click(slowBtn);
		expect(slowBtn.getAttribute("aria-pressed")).toBe("true");
		expect(
			screen.getByTestId("preview-transitions-push").getAttribute("data-rate"),
		).toBe("0.5");
		expect(
			screen
				.getByTestId("preview-transitions-slide-over")
				.getAttribute("data-rate"),
		).toBe("0.5");
		expect(mocks.rest).not.toHaveBeenCalled();
		expect(mocks.restart).not.toHaveBeenCalled();

		fireEvent.click(screen.getByRole("button", { name: "Play together" }));
		mocks.restart.mockClear();
		fireEvent.click(slowBtn);
		expect(slowBtn.getAttribute("aria-pressed")).toBe("false");
		expect(
			screen.getByTestId("preview-transitions-push").getAttribute("data-rate"),
		).toBe("1");
		expect(
			screen
				.getByTestId("preview-transitions-slide-over")
				.getAttribute("data-rate"),
		).toBe("1");
		expect(mocks.restart).toHaveBeenCalledTimes(2);
	});

	it("switches look-alikes, resting when paused and restarting together when playing", () => {
		render(<MotionCompare item={push} confused={PUSH_CONFUSED} />);

		fireEvent.click(screen.getByRole("button", { name: "Shared axis" }));
		const left = screen.getByTestId("preview-transitions-push");
		const right = screen.getByTestId("preview-transitions-shared-axis");
		expect(
			screen.getByRole("link", { name: "Shared axis" }).getAttribute("href"),
		).toBe("/transitions/shared-axis");
		expect(screen.getByText(PUSH_CONFUSED[1].text)).toBeTruthy();
		expect(mocks.rest).toHaveBeenCalledTimes(2);
		expect(mocks.rest).toHaveBeenNthCalledWith(1, left, push);
		expect(mocks.rest).toHaveBeenNthCalledWith(
			2,
			right,
			expect.objectContaining({ slug: "shared-axis" }),
		);
		expect(mocks.restart).not.toHaveBeenCalled();

		fireEvent.click(screen.getByRole("button", { name: "Play together" }));
		mocks.rest.mockClear();
		mocks.restart.mockClear();

		fireEvent.click(screen.getByRole("button", { name: "Slide over" }));
		const updatedRight = screen.getByTestId("preview-transitions-slide-over");
		expect(mocks.rest).not.toHaveBeenCalled();
		expect(mocks.restart).toHaveBeenCalledTimes(2);
		expect(mocks.restart).toHaveBeenNthCalledWith(1, left);
		expect(mocks.restart).toHaveBeenNthCalledWith(2, updatedRight);
	});
});
