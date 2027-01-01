// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type * as React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MotionGallery } from "./motion-gallery";

const mocks = vi.hoisted(() => ({
	reduced: false,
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
	useLocation: ({ select }: { select: (loc: { hash: string }) => string }) =>
		select({ hash: "" }),
	useRouter: () => ({
		state: { resolvedLocation: { pathname: "/transitions" } },
	}),
}));

vi.mock("@/components/plate/motion-preview", () => ({
	usePlayback: () => ({ paused: mocks.reduced, setPaused: vi.fn() }),
	rest: mocks.rest,
	restart: mocks.restart,
	MotionPreview: ({
		kind,
		slug,
		paused,
		ref,
	}: {
		kind: string;
		slug: string;
		paused?: boolean;
		ref?: React.RefObject<HTMLDivElement | null>;
	}) => (
		<div
			ref={ref}
			className="mprev"
			data-testid={`preview-${kind}-${slug}`}
			data-paused={String(paused)}
		/>
	),
}));

beforeEach(() => {
	mocks.reduced = false;
	mocks.rest.mockClear();
	mocks.restart.mockClear();

	class MockObserver {
		observe() {}
		disconnect() {}
	}
	vi.stubGlobal("IntersectionObserver", MockObserver);
	vi.stubGlobal("matchMedia", () => ({
		matches: mocks.reduced,
		addEventListener() {},
		removeEventListener() {},
	}));
});

afterEach(() => {
	cleanup();
	vi.unstubAllGlobals();
});

describe("MotionGallery", () => {
	it("rests transition cards until hovered with a mouse", () => {
		const { container } = render(
			<MotionGallery kind="transitions" intro="Watch and copy." />,
		);
		const preview = screen.getByTestId("preview-transitions-crossfade");
		const card = container.querySelector("#crossfade");
		expect(card).not.toBeNull();
		expect(preview.getAttribute("data-paused")).toBe("true");

		fireEvent.pointerEnter(card as Element, { pointerType: "mouse" });
		expect(preview.getAttribute("data-paused")).toBe("false");
		expect(mocks.restart).toHaveBeenCalledTimes(1);

		fireEvent.pointerLeave(card as Element, { pointerType: "mouse" });
		expect(preview.getAttribute("data-paused")).toBe("true");
		expect(mocks.rest).toHaveBeenCalledTimes(1);
	});

	it("ignores hover under reduced motion and allows one solo Play button at a time", () => {
		mocks.reduced = true;
		const { container } = render(
			<MotionGallery kind="transitions" intro="Watch and copy." />,
		);
		const first = screen.getByTestId("preview-transitions-crossfade");
		const second = screen.getByTestId("preview-transitions-fade-through");
		const firstCard = container.querySelector("#crossfade") as Element;

		fireEvent.pointerEnter(firstCard, { pointerType: "mouse" });
		expect(first.getAttribute("data-paused")).toBe("true");
		expect(mocks.restart).not.toHaveBeenCalled();

		fireEvent.click(screen.getByRole("button", { name: "Play Crossfade" }));
		expect(first.getAttribute("data-paused")).toBe("false");
		expect(second.getAttribute("data-paused")).toBe("true");

		fireEvent.click(screen.getByRole("button", { name: "Play Fade through" }));
		expect(first.getAttribute("data-paused")).toBe("true");
		expect(second.getAttribute("data-paused")).toBe("false");
	});

	it("shows the uncut first sentence on transition cards without the For line", () => {
		const { container } = render(
			<MotionGallery kind="transitions" intro="Watch and copy." />,
		);
		const card = container.querySelector("#crossfade");
		expect(card).not.toBeNull();
		expect(card?.classList.contains("gfive")).toBe(false);
		expect(card?.querySelector(".gfor")).toBeNull();
		expect(card?.querySelector(".gdesc.whole")?.textContent).toBe(
			"The old view fades out while the new one fades in over it.",
		);
		expect(container.querySelectorAll(".gfor")).toHaveLength(0);
	});

	it("keeps style cards playing by default when reduced motion is off", () => {
		render(<MotionGallery kind="styles" intro="Browse styles." />);
		const preview = screen.getByTestId("preview-styles-flat");
		expect(preview.getAttribute("data-paused")).toBe("false");
	});
});
