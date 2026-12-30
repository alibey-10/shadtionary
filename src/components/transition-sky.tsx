import type * as React from "react";
import "./transition-sky.css";

type Vars = React.CSSProperties & Record<`--${string}`, number>;

/**
 * Where the frames between stand on the way from a view (0) to the button (1).
 * Close together at first and wide apart later, as in every eased move.
 */
const STEPS = [0, 0.16, 0.33, 0.53, 0.75, 1];
const LAST = STEPS.length - 1;

/**
 * Behind the header of the Transitions page: one transition, drawn as an
 * animator would. The view before is at the left, the one after at the right,
 * and the frames between go through the button.
 */
export function TransitionSky() {
	return (
		<div className="tsky" aria-hidden="true">
			<div className="tsky-way" data-side="before">
				<Way />
				{/* Each has a next place to go to, when the button is pointed at. The
				    nearest to the view is on top. */}
				{STEPS.slice(0, LAST)
					.map((at, i) => <Between key={at} at={at} to={STEPS[i + 1]} />)
					.reverse()}
				<div className="tsky-view">
					<svg viewBox="0 0 160 90" aria-hidden="true">
						<path className="strong" d="M9.6 8.7H51" />
						<circle cx="146.6" cy="8.7" r="3.6" />
						<path d="M28.8 25H96M28.8 31H70M28.8 45H96M28.8 51H70M28.8 65H96M28.8 71H70" />
						<path className="thumb" d="M9.6 40H24V54H9.6ZM9.6 60H24V74H9.6Z" />
					</svg>
					<b />
				</div>
			</div>
			<div className="tsky-way" data-side="after">
				<Way />
				{STEPS.slice(1)
					.map((at, i) => <Between key={at} at={at} to={STEPS[i]} />)
					.reverse()}
				<div className="tsky-view">
					<svg viewBox="0 0 160 90" aria-hidden="true">
						<path className="strong" d="M9.6 8.7H51M9.6 54H83" />
						<circle cx="146.6" cy="8.7" r="3.6" />
						<path d="M9.6 64H150M9.6 71H138M9.6 78H102" />
					</svg>
					<b />
				</div>
			</div>
		</div>
	);
}

/** The path the frames follow; `transition-sky.css` has the same curve. */
function Way() {
	return (
		<svg
			className="tsky-line"
			viewBox="0 0 100 100"
			preserveAspectRatio="none"
			aria-hidden="true"
		>
			<path d="M0 0C6 60 52 100 100 100" />
		</svg>
	);
}

function Between({ at, to }: { at: number; to: number }) {
	return (
		<div className="tsky-frame" style={{ "--at": at, "--to": to } as Vars}>
			<b />
		</div>
	);
}
