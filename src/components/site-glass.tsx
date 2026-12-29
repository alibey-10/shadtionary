import * as React from "react";

/** The frosted glass behind the site header. */
export function SiteGlass({ ref }: { ref?: React.Ref<HTMLDivElement> }) {
	return (
		<div ref={ref} className="siteglass" aria-hidden="true">
			<i />
			<i />
			<i />
			<i />
			<i />
		</div>
	);
}

/**
 * The glass for a bar that sticks below the site header; put it in the bar.
 * While the bar sticks, this one sheet lies behind both and the header's own
 * is hidden: two that meet would show a seam.
 */
export function BarGlass() {
	const ref = React.useRef<HTMLDivElement>(null);
	React.useEffect(() => {
		const bar = ref.current?.parentElement;
		if (!bar) return;
		const header = Number.parseFloat(
			getComputedStyle(document.documentElement).getPropertyValue("--header-h"),
		);
		// One pixel lower than where it sticks, so it is cut off there.
		const edge = header + 1;
		const observer = new IntersectionObserver(
			([entry]) => {
				bar.toggleAttribute(
					"data-stuck",
					getComputedStyle(bar).position === "sticky" &&
						entry.boundingClientRect.top < edge &&
						entry.intersectionRatio > 0,
				);
			},
			{ rootMargin: `-${edge}px 0px 0px`, threshold: [0, 1] },
		);
		observer.observe(bar);
		return () => observer.disconnect();
	}, []);
	return <SiteGlass ref={ref} />;
}
