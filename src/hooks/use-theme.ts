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

/** On Windows and Linux, Alt+D alone goes to the browser's address bar. */
export const THEME_KEYS = "Alt+Shift+D";
const isMac = () => /Mac|iP(hone|ad)/.test(navigator.platform);

/** Keeps to the system's theme until one is chosen, and listens for the keys. */
export function ThemeKeeper() {
	useEffect(() => {
		const system = window.matchMedia("(prefers-color-scheme: dark)");
		const follow = () => {
			if (!themeWasChosen()) showTheme(system.matches ? "dark" : "light");
		};
		const onKeyDown = (event: KeyboardEvent) => {
			// By its place on the keyboard: on a Mac, Option+D types "∂".
			if (event.code !== "KeyD" || !event.altKey || event.repeat) return;
			if (event.ctrlKey || event.metaKey) return;
			if (!event.shiftKey && !isMac()) return;
			event.preventDefault();
			toggleTheme();
		};
		system.addEventListener("change", follow);
		document.addEventListener("keydown", onKeyDown);
		return () => {
			system.removeEventListener("change", follow);
			document.removeEventListener("keydown", onKeyDown);
		};
	}, []);
	return null;
}
