import type { Art } from "../../style-parts";

export const art: Art = {
	back: (
		<>
			<svg className="none" aria-hidden="true">
				<filter id="sty-wc" x="-20%" y="-20%" width="140%" height="140%">
					<feTurbulence
						type="fractalNoise"
						baseFrequency=".025"
						numOctaves="3"
						result="n"
					/>
					<feDisplacementMap in="SourceGraphic" in2="n" scale="24" />
					<feGaussianBlur stdDeviation=".9" />
				</filter>
				<filter id="sty-wet" x="-20%" y="-20%" width="140%" height="140%">
					<feTurbulence
						type="fractalNoise"
						baseFrequency=".04"
						numOctaves="3"
						result="n"
					/>
					<feDisplacementMap in="SourceGraphic" in2="n" scale="5" />
					<feGaussianBlur stdDeviation=".5" />
				</filter>
			</svg>
			<div className="paint">
				<i className="p1" />
				<i className="p2" />
				<i className="p3" />
			</div>
		</>
	),
	front: <i className="noise" />,
};
