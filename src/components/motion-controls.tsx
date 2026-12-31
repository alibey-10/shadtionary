import { PauseIcon, PlayIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";
import { Flight } from "@/components/motion-flight";
import { type Pace, paceOf, skipWait } from "@/components/plate/motion-preview";
import type { MotionItem } from "@/lib/motion";
import "./motion-controls.css";

const SPEEDS = [
	{ name: "Slow", short: "¼×", rate: 0.25 },
	{ name: "Normal", short: "1×", rate: 1 },
	{ name: "Fast", short: "2×", rate: 2 },
];

/** For what follows the scroll and has no time of its own: a calm turn of the wheel. */
const SCROLL = 1600;

/**
 * The speed a visitor chose for a transition, and the `rate` to play it at. At
 * the normal speed it takes as long as its prompt says (`ms`).
 */
export function useSpeed(
	stage: React.RefObject<HTMLDivElement | null>,
	{ slug, ms }: MotionItem,
) {
	const [speed, setSpeed] = React.useState(1);
	const [moving, setMoving] = React.useState(false);
	const [read, setRead] = React.useState<{ of: string; pace: Pace }>();
	// Read again for each one, once it is drawn. A style has no pace.
	React.useEffect(() => {
		if (stage.current?.querySelector(".trx"))
			setRead({ of: slug, pace: paceOf(stage.current, slug) });
	}, [stage, slug]);
	const pace = read?.of === slug ? read.pace : null;
	return {
		speed,
		setSpeed,
		setMoving,
		pace,
		// Only what moves is slow or fast. The views before and after hold still
		// long enough to be seen, so they keep their usual time.
		rate: moving && pace ? (speed * pace.lasts) / (ms ?? SCROLL) : 1,
	};
}

/**
 * What goes under the picture of a transition, on its own page and where they
 * are shown one at a time, in one row: a pause button, its progress, its speed.
 */
export function MotionControls({
	stage,
	item: { slug, ms },
	paused,
	setPaused,
	tempo: { speed, setSpeed, setMoving, pace },
}: {
	stage: React.RefObject<HTMLDivElement | null>;
	item: MotionItem;
	paused?: boolean;
	setPaused: (paused: boolean) => void;
	tempo: ReturnType<typeof useSpeed>;
}) {
	const group = React.useId();
	return (
		<div className="mctl">
			<button
				type="button"
				className="pbtn"
				aria-label={paused ? "Play" : "Pause"}
				title={paused ? "Play" : "Pause"}
				onClick={() => setPaused(!paused)}
			>
				<HugeiconsIcon
					icon={paused ? PlayIcon : PauseIcon}
					size={18}
					strokeWidth={2.2}
				/>
			</button>
			<Flight
				stage={stage}
				slug={slug}
				pace={pace}
				time={ms && ms / speed}
				paused={paused}
				onScrub={() => setPaused(true)}
				onMoving={setMoving}
			/>
			<fieldset className="pseg">
				<legend className="sr-only">Speed</legend>
				{SPEEDS.map(({ name, short, rate }) => (
					<label key={name}>
						<input
							type="radio"
							name={group}
							className="sr-only"
							checked={rate === speed}
							onChange={() => {
								setSpeed(rate);
								// So that the new speed shows at once.
								if (!paused) skipWait(stage.current, slug);
							}}
						/>
						<span className="mctl-name">{name}</span>
						<span className="mctl-short" aria-hidden="true">
							{short}
						</span>
					</label>
				))}
			</fieldset>
		</div>
	);
}
