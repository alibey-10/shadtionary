import { type Art, dice, Sheet } from "../../style-parts";

/** Dirt, scratches and spots. */
const DIRT = (() => {
	const roll = dice(41);
	let scratches = "";
	for (let i = 0; i < 26; i++) {
		const x = roll() * 456;
		const y = roll() * 257;
		scratches += `M${x.toFixed(0)} ${y.toFixed(0)}l${(roll() * 60 - 20).toFixed(0)} ${(roll() * 26 - 8).toFixed(0)}`;
	}
	const spots = Array.from({ length: 60 }, () => [
		Math.round(roll() * 456),
		Math.round(roll() * 257),
		Number((0.5 + roll() ** 5 * 7).toFixed(1)),
	]);
	return { scratches, spots };
})();

export const art: Art = {
	back: (
		<>
			<svg className="none" aria-hidden="true">
				<filter id="sty-worn" x="-5%" y="-5%" width="110%" height="110%">
					<feTurbulence
						type="fractalNoise"
						baseFrequency=".09"
						numOctaves="3"
						seed="8"
						result="n"
					/>
					<feDisplacementMap
						in="SourceGraphic"
						in2="n"
						scale="2.4"
						result="rough"
					/>
					<feColorMatrix
						in="n"
						values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -13 8.7"
						result="holes"
					/>
					<feComposite in="rough" in2="holes" operator="in" />
				</filter>
			</svg>
			<Sheet>
				<path
					d="M270 30L300 34L330 28L372 35L410 29L446 34L440 90L448 140L441 196L446 238L400 232L360 240L318 233L276 239L280 180L272 120L279 74Z"
					fill="#cfc6b2"
				/>
				<circle
					cx="312"
					cy="196"
					r="27"
					fill="none"
					stroke="#6b4a2a"
					strokeWidth="4"
					opacity=".5"
					filter="url(#sty-worn)"
				/>
				<g fill="#100f0e">
					{DIRT.spots.map(([x, y, r]) => (
						<circle key={`${x} ${y}`} cx={x} cy={y} r={r} />
					))}
				</g>
			</Sheet>
		</>
	),
	front: (
		<>
			<Sheet className="sheet scratches">
				<path d={DIRT.scratches} />
			</Sheet>
			<i className="strip" />
			<i className="noise" />
		</>
	),
};
