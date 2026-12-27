import { useHotkey } from "@tanstack/react-hotkeys";
import { useRouteContext } from "@tanstack/react-router";
import { useEffect, useSyncExternalStore } from "react";

import { setThemeServerFn, type Theme, themeWasChosen } from "@/lib/theme";

/** The theme on screen. `<html class="dark">` is the one source of truth. */
export const currentTheme = (): Theme =>
	document.documentElement.classList.contains("dark") ? "dark" : "light";

function subscribe(onChange: () => void) {
	const observer = new MutationObserver(onChange);
	observer.observe(document.documentElement, { attributeFilter: ["class"] });
	return () => observer.disconnect();
}

function showTheme(next: Theme) {
	const root = document.documentElement;
	// Without this every colored element would fade at its own pace.
	root.dataset.switchingTheme = "";
	root.classList.toggle("dark", next === "dark");
	requestAnimationFrame(() =>
		requestAnimationFrame(() => delete root.dataset.switchingTheme),
	);
}

function toggleTheme() {
	const next = currentTheme() === "dark" ? "light" : "dark";
	showTheme(next);
	void setThemeServerFn({ data: next });
}

export function useTheme() {
	const { theme: served } = useRouteContext({ from: "__root__" });
	const theme = useSyncExternalStore(subscribe, currentTheme, () =>
		served === "dark" ? "dark" : "light",
	);
	return { theme, toggleTheme };
}

export const THEME_KEYS = "D";

/** Keeps to the system's theme until one is chosen, and listens for the keys. */
export function ThemeKeeper() {
	useHotkey(
		{ key: THEME_KEYS, shift: false, ctrl: false, alt: false, meta: false },
		(event) => {
			if (event.repeat || event.isComposing) return;
			toggleTheme();
		},
		{
			conflictBehavior: "replace",
			meta: {
				name: "Toggle theme",
				description: "Switch between light and dark appearance",
			},
		},
	);

	useEffect(() => {
		const system = window.matchMedia("(prefers-color-scheme: dark)");
		const follow = () => {
			if (!themeWasChosen()) showTheme(system.matches ? "dark" : "light");
		};
		system.addEventListener("change", follow);
		return () => {
			system.removeEventListener("change", follow);
		};
	}, []);
	return null;
}
