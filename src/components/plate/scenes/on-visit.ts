import * as React from "react";

/**
 * Runs `reset` when another part of the page is opened or closed, so every
 * visit starts from the drawing. The plate marks what is out of use `inert`.
 */
export function useOnVisit(reset: () => void) {
	const ref = React.useRef<HTMLDivElement>(null);
	const run = React.useEffectEvent(reset);
	React.useEffect(() => {
		const page = ref.current?.closest(".pl-page");
		if (!page) return;
		const seen = new MutationObserver(() => run());
		seen.observe(page, { attributeFilter: ["inert"], subtree: true });
		return () => seen.disconnect();
	}, []);
	return ref;
}

/**
 * Escape shuts an open panel before it leaves the close-up. It presses the
 * button that does the same, which also tells the plate to look again.
 */
export function escapeTo(e: React.KeyboardEvent, button: HTMLElement | null) {
	if (e.key !== "Escape" || !button || button.closest("[inert]")) return;
	e.preventDefault();
	button.focus();
	button.click();
}
