import * as React from "react";

/**
 * Whether an element is near the viewport. It turns off again, so a long page only ever animates what can be seen.
 */
export function useNear<T extends Element>(initial: boolean) {
	const ref = React.useRef<T>(null);
	const [near, setNear] = React.useState(initial);
	React.useEffect(() => {
		if (!ref.current) return;
		const observer = new IntersectionObserver(
			(entries) => setNear(entries[entries.length - 1].isIntersecting),
			{ rootMargin: "300px 0px" },
		);
		observer.observe(ref.current);
		return () => observer.disconnect();
	}, []);
	return [ref, near] as const;
}
