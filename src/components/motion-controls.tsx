import { PauseIcon, PlayIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";
import { Flight } from "@/components/motion-flight";
import { skipWait } from "@/components/plate/motion-preview";
import "./motion-controls.css";

const SPEEDS = [
	{ name: "Slow", short: "¼×", rate: 0.25 },
	{ name: "Normal", short: "1×", rate: 1 },
	{ name: "Fast", short: "2×", rate: 2 },
];

/** The speed a visitor chose for a transition, and the `rate` to play it at. */
export function useSpeed() {
	const [speed, setSpeed] = React.useState(1);
	const [moving, setMoving] = React.useState(false);
	return {
		speed,
		setSpeed,
		setMoving,
		// Slow motion is for what moves. The views before and after would hold
		// still for eight seconds, so they keep their usual time.
		rate: speed < 1 && !moving ? 1 : speed,
	};
}

/**
 * What goes under the picture of a transition, on its own page and where they
 * are shown one at a time, in one row: a pause button, its progress, its speed.
 */
export function MotionControls({
	stage,
	slug,
	paused,
	setPaused,
	tempo: { speed, setSpeed, setMoving },
}: {
	stage: React.RefObject<HTMLDivElement | null>;
	slug: string;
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
				speed={speed}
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
