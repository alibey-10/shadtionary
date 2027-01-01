// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PromptButton, promptsOf } from "./prompt-button";

function dispatchToggle(
	panel: HTMLElement,
	type: "beforetoggle" | "toggle",
	newState: "open" | "closed",
) {
	const event = new Event(type, { bubbles: false });
	Object.defineProperties(event, {
		oldState: { value: newState === "open" ? "closed" : "open" },
		newState: { value: newState },
	});
	fireEvent(panel, event);
}

afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
});

describe("PromptButton", () => {
	it("renders single prompt controls and copies the prompt", async () => {
		const writeText = vi.fn().mockResolvedValue(undefined);
		Object.defineProperty(navigator, "clipboard", {
			value: { writeText },
			configurable: true,
		});

		render(<PromptButton text="Add a dialog to this page." />);

		const primary = screen.getByRole("button", { name: "Copy prompt" });
		const toggle = screen.getByRole("button", { name: "Show prompt" });
		const panelId = toggle.getAttribute("aria-controls");
		expect(panelId).toBeTruthy();
		expect(toggle.getAttribute("popovertarget")).toBe(panelId);
		expect(toggle.getAttribute("aria-expanded")).toBe("false");

		const panel = document.getElementById(panelId as string);
		expect(panel).toBeTruthy();
		expect(screen.getByText("Prompt")).toBeTruthy();
		expect(screen.getByText("Add a dialog to this page.")).toBeTruthy();

		fireEvent.click(primary);
		await waitFor(() =>
			expect(writeText).toHaveBeenCalledWith("Add a dialog to this page."),
		);
	});

	it("renders multiple prompts from promptsOf and copies each independently", async () => {
		const writeText = vi.fn().mockResolvedValue(undefined);
		Object.defineProperty(navigator, "clipboard", {
			value: { writeText },
			configurable: true,
		});

		const prompts = promptsOf({
			pagePrompt: "Restyle this page as flat design.",
			prompt: "flat 2D vector animation",
		});

		const { container } = render(<PromptButton text={prompts} />);

		expect(screen.getByRole("button", { name: "Show prompts" })).toBeTruthy();
		expect(screen.getByText("For a web page")).toBeTruthy();
		expect(screen.getByText("For a video or animation")).toBeTruthy();

		fireEvent.click(screen.getByRole("button", { name: "Copy prompt" }));
		await waitFor(() =>
			expect(writeText).toHaveBeenCalledWith(
				"Restyle this page as flat design.",
			),
		);

		const copyButtons = Array.from(
			container.querySelectorAll<HTMLButtonElement>(".prompt-panel-copy"),
		);
		expect(copyButtons).toHaveLength(2);
		expect(copyButtons[0].textContent).toContain(
			"Copy the prompt: For a web page",
		);
		expect(copyButtons[1].textContent).toContain(
			"Copy the prompt: For a video or animation",
		);

		fireEvent.click(copyButtons[0]);
		await waitFor(() => expect(writeText).toHaveBeenCalledTimes(2));
		expect(writeText).toHaveBeenLastCalledWith(
			"Restyle this page as flat design.",
		);

		fireEvent.click(copyButtons[1]);
		await waitFor(() =>
			expect(writeText).toHaveBeenLastCalledWith("flat 2D vector animation"),
		);
	});

	it("tracks align and resolved side across beforetoggle and toggle re-renders", () => {
		const { container } = render(
			<PromptButton text="Prompt body" align="start" side="top" />,
		);

		const wrap = container.querySelector(".prompt-split") as HTMLElement;
		const toggle = screen.getByRole("button", { name: "Show prompt" });
		const panel = container.querySelector(".prompt-panel") as HTMLElement;

		expect(panel.dataset.align).toBe("start");
		expect(panel.dataset.side).toBe("top");

		vi.spyOn(wrap, "getBoundingClientRect").mockReturnValue({
			x: 100,
			y: 420,
			left: 100,
			top: 420,
			right: 240,
			bottom: 460,
			width: 140,
			height: 40,
			toJSON: () => ({}),
		});

		dispatchToggle(panel, "beforetoggle", "open");
		expect(panel.dataset.side).toBe("top");
		dispatchToggle(panel, "toggle", "open");
		expect(toggle.getAttribute("aria-expanded")).toBe("true");
		expect(wrap.hasAttribute("data-open")).toBe(true);
		expect(panel.dataset.side).toBe("top");

		dispatchToggle(panel, "toggle", "closed");
		expect(toggle.getAttribute("aria-expanded")).toBe("false");
		expect(wrap.hasAttribute("data-open")).toBe(false);

		vi.spyOn(wrap, "getBoundingClientRect").mockReturnValue({
			x: 100,
			y: 120,
			left: 100,
			top: 120,
			right: 240,
			bottom: 160,
			width: 140,
			height: 40,
			toJSON: () => ({}),
		});

		dispatchToggle(panel, "beforetoggle", "open");
		expect(panel.dataset.side).toBe("bottom");
		dispatchToggle(panel, "toggle", "open");
		expect(toggle.getAttribute("aria-expanded")).toBe("true");
		expect(panel.dataset.side).toBe("bottom");
	});
});

describe("prompt popover stylesheet tokens", () => {
	const css = readFileSync(
		resolve(process.cwd(), "src/components/prompt-button.css"),
		"utf8",
	);
	const styles = readFileSync(resolve(process.cwd(), "src/styles.css"), "utf8");

	it("uses warm popover tokens without white paper or bare display rules", () => {
		const panelBlock = css.match(/\.prompt-panel\s*\{([^}]*)\}/)?.[1] ?? "";
		expect(panelBlock).toContain("background: var(--pl-pop);");
		expect(panelBlock).toContain("border: 1px solid var(--pl-pop-line);");
		expect(panelBlock).not.toContain("--pl-paper");
		expect(panelBlock).not.toMatch(/#fff\b|#ffffff\b/i);
		expect(panelBlock).not.toMatch(/\bdisplay\s*:/);

		const textBlock = css.match(/\.prompt-panel-text\s*\{([^}]*)\}/)?.[1] ?? "";
		expect(textBlock).toContain("background: var(--pl-pop-side);");

		const darkTextBlock =
			css.match(/\.dark\s+\.prompt-panel-text\s*\{([^}]*)\}/)?.[1] ?? "";
		expect(darkTextBlock).toContain("box-shadow: none;");

		expect(styles).toContain("--popover: var(--pl-pop);");
	});
});
