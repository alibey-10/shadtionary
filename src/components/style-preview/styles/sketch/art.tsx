import { Kite } from "../../style-kite";
import type { Art } from "../../style-parts";

export const art: Art = {
	back: (
		<svg className="none" aria-hidden="true">
			{[3, 8, 14].map((seed, i) => (
				<filter key={seed} id={`sty-wob${i}`}>
					<feTurbulence
						type="fractalNoise"
						baseFrequency=".035"
						numOctaves="2"
						seed={seed}
						result="n"
					/>
					<feDisplacementMap in="SourceGraphic" in2="n" scale="2.6" />
				</filter>
			))}
		</svg>
	),
	kite: (
		<Kite>
			<defs>
				<pattern
					id="sty-scribble"
					width="5"
					height="12"
					patternUnits="userSpaceOnUse"
					patternTransform="rotate(38)"
				>
					<path
						d="M1 0Q4 3 1 6T1 12"
						stroke="#ff7a59"
						strokeWidth="2"
						fill="none"
					/>
				</pattern>
			</defs>
			<path
				className="doodle"
				d="M20 66q-10-1-8-10q2-8 11-6q5-10 15-5q9 5 4 14q8 3 2 8ZM150 112q-9 0-7-8q2-6 9-5q4-7 11-3q7 5 2 11q6 3 0 6Z"
			/>
		</Kite>
	),
};
