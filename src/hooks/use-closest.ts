import * as React from "react";
import { findClosest } from "@/lib/describe.functions";

/** How long to wait for the next letter before asking. */
const PAUSE = 450;

/**
 * What the AI thinks a description means, once someone stops typing. An empty
 * description asks nothing.
 */
export function useClosest(description: string) {
	/** Every answer so far; null if there was none. */
	const [answers, setAnswers] = React.useState<
		Record<string, string[] | null | undefined>
	>({});
	const [off, setOff] = React.useState(false);
	const picks = Object.hasOwn(answers, description)
		? answers[description]
		: undefined;
	const asking = Boolean(description) && !off && picks === undefined;

	React.useEffect(() => {
		if (!asking) return;
		// Once asked, the model is paid for, so a request is never cancelled: its
		// answer is kept under its own description, in case that is typed again.
		const timer = setTimeout(async () => {
			const answer = await findClosest({ data: description }).catch(() => null);
			if (answer === "off") setOff(true);
			else setAnswers((all) => ({ ...all, [description]: answer }));
		}, PAUSE);
		return () => clearTimeout(timer);
	}, [asking, description]);

	return { picks: picks ?? [], asking };
}
