import { BOW, BOWS, PANELS, POSE, TAIL } from "../../style-kite";
import { type Art, Sheet } from "../../style-parts";

export const art: Art = {
	back: (
		<>
			<svg className="none" aria-hidden="true">
				<defs>
					<linearGradient id="sty-lath" x1="0" x2="1">
						<stop stopColor="#f0cf98" />
						<stop offset=".5" stopColor="#b98346" />
						<stop offset="1" stopColor="#7d5226" />
					</linearGradient>
					{[
						["a", "#d8412f", "#b52c1e"],
						["b", "#f6ead0", "#e3d2ae"],
					].map(([name, light, dark]) => (
						<pattern
							key={name}
							id={`sty-cloth-${name}`}
							width="3"
							height="3"
							patternUnits="userSpaceOnUse"
						>
							<path d="M0 0H3V3H0Z" fill={light} />
							<path
								d="M0 0H1.500V1.500H0ZM1.500 1.500H3V3H1.500Z"
								fill={dark}
							/>
						</pattern>
					))}
				</defs>
			</svg>
			<Sheet>
				<rect className="seam" x="7" y="44" width="442" height="206" rx="9" />
			</Sheet>
			<i className="bar" />
			<i className="screw a" />
			<i className="screw b" />
			<i className="note" />
			<i className="knob">
				<i />
			</i>
		</>
	),
	kite: (
		<svg className="k" viewBox="0 0 172 206" aria-hidden="true">
			<g transform={POSE}>
				<path className="k-line" d="M0 -14C8 50 30 110 76 160" />
				<path className="k-tail" d={TAIL} />
				{BOWS.map((y, i) => (
					<path
						key={y}
						className="k-bow"
						d={BOW}
						transform={`translate(0 ${y}) rotate(${i % 2 ? 18 : -18})`}
					/>
				))}
				{PANELS.map((d, i) => (
					<path key={d} className={`k-p k${i + 1}`} d={d} />
				))}
				<path className="hem" d="M0 -58L40 -14L0 52L-40 -14Z" />
				<path d="M-2 -66H2V62H-2Z" fill="url(#sty-lath)" />
				<path d="M-48 -16H48V-12H-48Z" fill="url(#sty-lath)" />
				<path className="shine" d="M0 -64L46 -14H20L-10 -53Z" />
				<circle cy="-14" r="5" fill="#8a5f16" />
				<circle cx="-.6" cy="-14.800" r="4.200" fill="#e9bd55" />
				<circle cx="-1.800" cy="-16" r="1.400" fill="#fff6d8" />
			</g>
		</svg>
	),
};
