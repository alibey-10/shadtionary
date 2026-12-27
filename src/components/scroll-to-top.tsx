import { ArrowUp02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useEffect, useState } from "react";

/** Appears after about a screen and a half of scrolling (ADR-0006). */
export function ScrollToTop() {
	const [visible, setVisible] = useState(false);

	useEffect(() => {
		const onScroll = () =>
			setVisible(window.scrollY > window.innerHeight * 1.5);
		onScroll();
		window.addEventListener("scroll", onScroll, { passive: true });
		return () => window.removeEventListener("scroll", onScroll);
	}, []);

	return (
		<button
			type="button"
			className="to-top"
			data-visible={visible || undefined}
			// Smooth or instant is decided in styles.css, by the reader's motion setting.
			onClick={() => window.scrollTo({ top: 0 })}
			aria-label="Back to the top"
		>
			<HugeiconsIcon icon={ArrowUp02Icon} strokeWidth={2.2} />
		</button>
	);
}
