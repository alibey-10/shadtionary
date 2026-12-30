import { useRouter } from "@tanstack/react-router";
import * as React from "react";
import { quietFocus } from "@/lib/page-motion";

/** The name of what is on screen now: a chosen style, or the page itself. */
const heading = (picked: boolean) =>
	(picked && document.querySelector<HTMLElement>("#main .mhead h2")) ||
	document.querySelector<HTMLElement>("#main h1") ||
	document.getElementById("main");

/**
 * Moves the focus to the heading of a new page, which also reads it out.
 * Within one page it only steps in when the focus was lost, so the home page
 * can put it on the part that opened or closed.
 */
export function PageFocus() {
	const router = useRouter();

	React.useEffect(() => {
		let frame = 0;
		const unsubscribe = router.subscribe(
			"onRendered",
			({ fromLocation, toLocation, pathChanged, hrefChanged }) => {
				if (!fromLocation || !hrefChanged) return;
				cancelAnimationFrame(frame);
				// Two frames: the page's own effects go first.
				frame = requestAnimationFrame(() => {
					frame = requestAnimationFrame(() => {
						const at = document.activeElement;
						const lost = !at || at === document.body;
						const main = document.getElementById("main");
						if (pathChanged ? main?.contains(at) : !lost) return;
						// Pointing at a name shows it, but that is not going somewhere.
						if (!pathChanged && document.querySelector(".mname:hover")) return;
						const target = heading("item" in toLocation.search);
						if (!target) return;
						if (target.tabIndex < 0) target.tabIndex = -1;
						target.focus({ preventScroll: true, ...quietFocus() });
					});
				});
			},
		);
		return () => {
			unsubscribe();
			cancelAnimationFrame(frame);
		};
	}, [router]);

	return null;
}
