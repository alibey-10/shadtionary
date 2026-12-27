// @vitest-environment jsdom
import { HotkeyManager } from "@tanstack/react-hotkeys";
import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { setThemeServerFn } from "@/lib/theme";
import { THEME_KEYS, ThemeKeeper } from "./use-theme";

vi.mock("@/lib/theme", () => ({
	setThemeServerFn: vi.fn(() => Promise.resolve()),
	themeWasChosen: vi.fn(() => false),
}));

beforeEach(() => {
	Object.defineProperty(window, "matchMedia", {
		configurable: true,
		writable: true,
		value: vi.fn(() => ({
			matches: false,
			addEventListener: vi.fn(),
			removeEventListener: vi.fn(),
		})),
	});
});

afterEach(() => {
	cleanup();
	HotkeyManager.resetInstance();
	document.documentElement.className = "";
	delete document.documentElement.dataset.switchingTheme;
	vi.clearAllMocks();
});

function press(target: EventTarget, init: KeyboardEventInit & { key: string }) {
	target.dispatchEvent(
		new KeyboardEvent("keydown", {
			bubbles: true,
			cancelable: true,
			...init,
		}),
	);
}

describe("ThemeKeeper hotkey", () => {
	it("exposes D as the theme shortcut", () => {
		expect(THEME_KEYS).toBe("D");
	});

	it("toggles between light and dark on bare d", () => {
		render(<ThemeKeeper />);

		press(document.body, { key: "d" });
		expect(document.documentElement.classList.contains("dark")).toBe(true);
		expect(setThemeServerFn).toHaveBeenLastCalledWith({ data: "dark" });

		press(document.body, { key: "d" });
		expect(document.documentElement.classList.contains("dark")).toBe(false);
		expect(setThemeServerFn).toHaveBeenLastCalledWith({ data: "light" });
		expect(setThemeServerFn).toHaveBeenCalledTimes(2);
	});

	it("ignores D when any modifier key is held", () => {
		render(<ThemeKeeper />);

		for (const modifiers of [
			{ shiftKey: true },
			{ ctrlKey: true },
			{ metaKey: true },
			{ altKey: true },
			{ altKey: true, shiftKey: true },
		]) {
			press(document.body, { key: "D", ...modifiers });
		}

		expect(document.documentElement.classList.contains("dark")).toBe(false);
		expect(setThemeServerFn).not.toHaveBeenCalled();
	});

	it("ignores repeated d keydown events", () => {
		render(<ThemeKeeper />);

		press(document.body, { key: "d", repeat: true });

		expect(document.documentElement.classList.contains("dark")).toBe(false);
		expect(setThemeServerFn).not.toHaveBeenCalled();
	});

	it("ignores d while focused inside an input or textarea", () => {
		const { getByLabelText } = render(
			<>
				<ThemeKeeper />
				<input aria-label="Search" />
				<textarea aria-label="Notes" />
			</>,
		);

		const input = getByLabelText("Search");
		input.focus();
		press(input, { key: "d" });

		const textarea = getByLabelText("Notes");
		textarea.focus();
		press(textarea, { key: "d" });

		expect(document.documentElement.classList.contains("dark")).toBe(false);
		expect(setThemeServerFn).not.toHaveBeenCalled();
	});
});
