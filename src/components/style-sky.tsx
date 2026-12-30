import {
	BOW,
	BOWS,
	EDGE,
	PANELS,
	TAIL,
} from "@/components/style-preview/style-kite";
import "./style-sky.css";

/**
 * Behind the header of the Styles page: the kite of the style hero as a bare
 * drawing at the left and dressed at the right, where each of its panels is in
 * another style. The button holds the strings of both.
 */
export function StyleSky() {
	return (
		<div className="sky">
			<div className="sky-side" data-side="plan">
				<svg aria-hidden="true" className="sky-kite" viewBox="-70 -84 140 224">
					<g className="sky-tilt">
						{/* What a drawing has around it: center lines and the width. */}
						<path className="sky-guide" d="M0 -82V74M-64 -14H64" />
						<path className="sky-guide" d="M-46 -20V-78M46 -20V-78" />
						<path
							className="sky-size"
							d="M-46 -73H46M-49 -70L-43 -76M43 -70L49 -76"
						/>
						<Tail />
						<path className="sky-edge" d={EDGE} />
						<path className="sky-spar" d="M0 -64V60M-46 -14H46" />
						{["0 -64", "46 -14", "0 60", "-46 -14"].map((at) => (
							<circle key={at} r="2.6" transform={`translate(${at})`} />
						))}
					</g>
				</svg>
				<Line />
			</div>
			<div className="sky-side" data-side="made">
				<svg aria-hidden="true" className="sky-kite" viewBox="-70 -84 140 224">
					<defs>
						<pattern
							id="sky-dots"
							width="6"
							height="6"
							patternUnits="userSpaceOnUse"
							patternTransform="rotate(45)"
						>
							<circle cx="3" cy="3" r="1.7" />
						</pattern>
						<pattern
							id="sky-hatch"
							width="4.5"
							height="4.5"
							patternUnits="userSpaceOnUse"
							patternTransform="rotate(-45)"
						>
							<path d="M0 0V4.5" />
						</pattern>
					</defs>
					<g className="sky-tilt">
						<Tail />
						{PANELS.map((d, i) => (
							<path key={d} className={`sky-panel p${i + 1}`} d={d} />
						))}
						<path fill="url(#sky-dots)" d={PANELS[1]} />
						<path fill="url(#sky-hatch)" d={PANELS[2]} />
						<path className="sky-spar" d="M0 -64V60M-46 -14H46" />
						<path className="sky-edge" d={EDGE} />
					</g>
				</svg>
				<Line />
			</div>
		</div>
	);
}

/** From the kite's cross to the button, however far apart they are. */
function Line() {
	return (
		<svg
			aria-hidden="true"
			className="sky-line"
			viewBox="0 0 100 100"
			preserveAspectRatio="none"
		>
			<path d="M0 0C22 62 52 100 100 100" />
		</svg>
	);
}

function Tail() {
	return (
		<>
			<path className="sky-tail" d={TAIL} />
			{BOWS.map((y, i) => (
				<path
					key={y}
					className="sky-bow"
					d={BOW}
					transform={`translate(0 ${y}) rotate(${i % 2 ? 18 : -18})`}
				/>
			))}
		</>
	);
}
