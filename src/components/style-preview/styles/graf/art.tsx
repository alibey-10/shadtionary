import { type Art, dice, Sheet } from "../../style-parts";

const INKS = ["#ff2e93", "#1fd1c1", "#ffd319", "#f4f4f4"];

/** Paint that missed: x, y, size and which ink. */
const SPLATTER = (() => {
	const roll = dice(23);
	return Array.from({ length: 46 }, () => [
		Math.round(roll() * 456),
		Math.round(40 + roll() * 200),
		Number((0.6 + roll() ** 4 * 4.5).toFixed(1)),
		Math.floor(roll() * 4),
	]);
})();

export const art: Art = {
	back: (
		<Sheet>
			<defs>
				<pattern
					id="sty-bricks"
					width="38"
					height="22"
					patternUnits="userSpaceOnUse"
				>
					<path d="M0 0H38V22H0Z" fill="#33363f" />
					<path
						d="M1 1H37V10H1ZM-18 12H18V21H-18ZM20 12H56V21H20Z"
						fill="#454954"
					/>
				</pattern>
				<filter id="sty-mist" x="-50%" y="-50%" width="200%" height="200%">
					<feGaussianBlur stdDeviation="9" />
				</filter>
			</defs>
			<path d="M0 0H456V257H0Z" fill="url(#sty-bricks)" />
			<g filter="url(#sty-mist)" opacity=".75">
				<ellipse cx="362" cy="126" rx="74" ry="82" fill="#1fd1c1" />
				<ellipse cx="130" cy="100" rx="120" ry="30" fill="#ff2e93" />
			</g>
			{SPLATTER.map(([x, y, r, ink]) => (
				<circle key={`${x} ${y}`} cx={x} cy={y} r={r} fill={INKS[ink]} />
			))}
			<g className="drips" stroke="#ff2e93">
				<path d="M44 116V148M118 112V140M196 104V146" />
			</g>
			<g className="drips late" stroke="#1fd1c1">
				<path d="M320 180V214M402 160V204M376 186V206" />
			</g>
		</Sheet>
	),
};
