// @vitest-environment jsdom
import {
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MotionFixes } from "./motion-fixes";

const FIXES = [
	{
		problem: "Vanishes when I close it",
		prompt:
			"Animate closing the bottom sheet back down in 250ms while the backdrop fades away.",
	},
	{
		problem: "Feels too slow",
		prompt: "Shorten the open to 280ms and close to 200ms with ease-out.",
	},
	{
		problem: "Covers the whole desktop screen",
		prompt:
			"Keep the bottom sheet to max-width 480px centered on desktop viewports.",
	},
	{
		problem: "Background page still scrolls behind it",
		prompt:
			"Lock body scroll while the sheet is open and close it on backdrop click or Escape.",
	},
];

afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
});

describe("MotionFixes", () => {
	it("shows all four symptoms with the first selected by default", () => {
		render(<MotionFixes fixes={FIXES} />);
		for (const fix of FIXES) {
			expect(screen.getByRole("button", { name: fix.problem })).toBeTruthy();
		}
		expect(
			screen
				.getByRole("button", { name: FIXES[0].problem })
				.getAttribute("aria-pressed"),
		).toBe("true");
		expect(screen.getByText(FIXES[0].prompt)).toBeTruthy();
	});

	it("switches the displayed fix prompt and copies the active one", async () => {
		const writeText = vi.fn().mockResolvedValue(undefined);
		Object.defineProperty(navigator, "clipboard", {
			value: { writeText },
			configurable: true,
		});

		render(<MotionFixes fixes={FIXES} />);
		const second = screen.getByRole("button", { name: FIXES[1].problem });
		fireEvent.click(second);

		expect(second.getAttribute("aria-pressed")).toBe("true");
		expect(
			screen
				.getByRole("button", { name: FIXES[0].problem })
				.getAttribute("aria-pressed"),
		).toBe("false");
		expect(screen.getByText(FIXES[1].prompt)).toBeTruthy();

		fireEvent.click(screen.getByRole("button", { name: "Copy fix" }));
		await waitFor(() =>
			expect(writeText).toHaveBeenCalledWith(FIXES[1].prompt),
		);
		expect(screen.getAllByText("Copied").length).toBeGreaterThan(0);
	});
});
