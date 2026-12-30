import { type Art, Sheet } from "../../style-parts";

export const art: Art = {
	back: (
		<>
			<svg className="none" aria-hidden="true">
				<filter id="sty-melt" x="-10%" y="-10%" width="120%" height="120%">
					<feTurbulence
						type="fractalNoise"
						baseFrequency=".007 .011"
						numOctaves="2"
						seed="5"
					/>
					<feGaussianBlur stdDeviation="5" result="n" />
					<feDisplacementMap in="SourceGraphic" in2="n" scale="150" />
					<feGaussianBlur stdDeviation=".7" />
				</filter>
			</svg>
			<div className="trip">
				<Sheet>
					<g filter="url(#sty-melt)">
						{Array.from({ length: 24 }, (_, i) => (
							<circle
								// biome-ignore lint/suspicious/noArrayIndexKey: static list
								key={i}
								cx="352"
								cy="124"
								r={(24 - i) * 17}
								fill={
									["#ff5a1f", "#ffc21a", "#e5178f", "#5b1fa8", "#12b5a0"][i % 5]
								}
							/>
						))}
					</g>
				</Sheet>
			</div>
		</>
	),
};
