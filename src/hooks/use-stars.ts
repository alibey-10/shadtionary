import * as React from "react";
import { askGithub } from "@/lib/stars";

/**
 * The stars the server found. GitHub limits servers that share an address, so
 * without an answer there the browser asks for itself.
 */
export function useStars(served: number | null) {
	const [asked, setAsked] = React.useState<number | null>(null);

	React.useEffect(() => {
		if (served !== null) return;
		const leaving = new AbortController();
		askGithub({ signal: leaving.signal }).then(setAsked, () => {});
		return () => leaving.abort();
	}, [served]);

	return served ?? asked;
}
