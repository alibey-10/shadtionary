import { BOW, BOWS, PANELS, POSE, TAIL } from "../../style-kite";
import { type Art, Sheet } from "../../style-parts";

export const art: Art = {
	back: (
		<>
			<svg className="none" aria-hidden="true">
				<filter id="sty-dry" x="-10%" y="-10%" width="120%" height="120%">
					<feTurbulence
						type="fractalNoise"
						baseFrequency=".035 .3"
						numOctaves="3"
						seed="2"
						result="n"
					/>
					<feDisplacementMap in="SourceGraphic" in2="n" scale="11" />
				</filter>
			</svg>
			<Sheet>
				<g
					filter="url(#sty-dry)"
					fill="none"
					stroke="#5a5046"
					strokeLinecap="round"
				>
					<path
						className="enso"
						pathLength={1}
						d="M330 216A90 90 0 1 1 398 209"
						strokeWidth="11"
					/>
					<path
						className="enso"
						pathLength={1}
						d="M334 210A84 84 0 1 1 392 204"
						strokeWidth="3"
						opacity=".6"
					/>
				</g>
			</Sheet>
		</>
	),
	kite: (
		<svg className="k" viewBox="0 0 172 206" aria-hidden="true">
			<g transform={POSE}>
				<path className="k-tail" d={TAIL} />
				{BOWS.map((y) => (
					<path
						key={y}
						className="k-bow"
						d={BOW}
						transform={`translate(0 ${y})`}
					/>
				))}
				{PANELS.map((d, i) => (
					<path key={d} className={`k${i + 1}`} d={d} />
				))}
				<path
					className="gold"
					d="M-22 -40L-14 -26L-20 -14L-6 -4L-12 14L2 26L-3 46M-14 -26L4 -30L10 -18L30 -12M-6 -4L12 4L18 18M10 -18L14 -38"
				/>
			</g>
		</svg>
	),
	front: <i className="noise" />,
};
