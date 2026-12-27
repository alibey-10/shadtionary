import * as React from "react";

/**
 * A panel that is drawn open, such as a dialog, and works like the real thing:
 * opening it moves the focus to what is marked `data-enter`, closing it moves
 * it to `data-back`. Escape and a click on the `.veil` close it. Put `root` on
 * the element with `data-p`.
 */
export function usePanel({
	reset,
	onKey,
}: {
	/** Runs with every visit, together with opening the panel again. */
	reset?: () => void;
	onKey?: (key: string) => void;
} = {}) {
	const root = React.useRef<HTMLDivElement>(null);
	const [open, setOpen] = React.useState(true);
	/** Whether the visitor did it, rather than the page starting over. */
	const own = React.useRef(false);
	const set = (next: boolean) => {
		own.current = true;
		setOpen(next);
	};

	React.useEffect(() => {
		if (!own.current) return;
		own.current = false;
		root.current
			?.querySelector<HTMLElement>(open ? "[data-enter]" : "[data-back]")
			?.focus({ preventScroll: true });
		// Tells the labelled page that its names have to be placed again.
		root.current?.dispatchEvent(new Event("input", { bubbles: true }));
	}, [open]);

	const onKeyDown = React.useEffectEvent((e: KeyboardEvent) => {
		if (!open) return;
		if (e.key === "Escape") {
			// Only the panel closes; the plate stays zoomed in.
			e.preventDefault();
			return set(false);
		}
		const list = (e.target as Element).closest("[role=menu],[role=listbox]");
		const items = [
			...(list?.querySelectorAll<HTMLElement>(
				"[role^=menuitem],[role=option]",
			) ?? []),
		];
		const at = items.indexOf(e.target as HTMLElement);
		const to = {
			ArrowDown: at + 1,
			ArrowUp: at - 1,
			Home: 0,
			End: items.length - 1,
		}[e.key];
		if (items.length && to !== undefined) {
			e.preventDefault();
			items.at(to % items.length)?.focus();
		}
		onKey?.(e.key);
	});
	const onClick = React.useEffectEvent((e: MouseEvent) => {
		if ((e.target as Element).matches(".veil")) set(false);
	});
	// Every visit starts from the drawing: the plate marks what is not in use as
	// `inert`, and so does a panel with what is behind it, which does not count.
	const onVisit = React.useEffectEvent(() => {
		reset?.();
		setOpen(true);
	});
	React.useEffect(() => {
		const el = root.current;
		if (!el) return;
		el.addEventListener("keydown", onKeyDown);
		el.addEventListener("click", onClick);
		const page = el.closest(".pl-page");
		const seen = new MutationObserver((changes) => {
			if (changes.some(({ target: t }) => t === el || !el.contains(t)))
				onVisit();
		});
		if (page) seen.observe(page, { attributeFilter: ["inert"], subtree: true });
		return () => {
			el.removeEventListener("keydown", onKeyDown);
			el.removeEventListener("click", onClick);
			seen.disconnect();
		};
	}, []);

	return [open, set, root] as const;
}
