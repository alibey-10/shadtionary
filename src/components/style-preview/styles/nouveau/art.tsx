import { type Art, Sheet } from "../../style-parts";

/** A calla lily on a long stem, growing up from its own 0 0. */
const Lily = ({
	turn,
	x,
	y,
	s = 1,
}: {
	turn: number;
	x: number;
	y: number;
	s?: number;
}) => (
	<g transform={`translate(${x} ${y}) rotate(${turn}) scale(${s})`}>
		<path
			d="M0 0C-13-8-15-26-3-38C1-32 5-34 10-40C17-24 13-7 0 0Z"
			fill="#fbf4df"
		/>
		<path d="M0-4C-5-14-4-24-3-38M0-4C6-14 9-26 10-40" fill="none" />
		<path d="M1-8L3-26" stroke="#d99a2b" strokeWidth="3.4" />
	</g>
);

export const art: Art = {
	back: (
		<Sheet>
			<path
				d="M280 257V132A82 92 0 0 1 444 132V257Z"
				fill="#a9bfa0"
				stroke="#4a3a20"
				strokeWidth="7"
			/>
			<path
				d="M280 257V132A82 92 0 0 1 444 132V257Z"
				fill="none"
				stroke="#cf9a3d"
				strokeWidth="3"
			/>
			<circle cx="362" cy="122" r="60" fill="#ecc565" />
			<circle cx="362" cy="122" r="68" fill="none" stroke="#ecc565" />
			<path d="M283 224Q330 196 372 222T441 212V257H283Z" fill="#6d8a68" />
			<g className="stems" fill="none" stroke="#4f6438" strokeWidth="3.4">
				<path
					pathLength={1}
					d="M22 257C92 214 160 268 214 238S266 190 262 138S232 76 254 58S270 46 282 52"
				/>
				<path
					pathLength={1}
					d="M214 238C244 224 250 204 236 196S212 206 224 216M254 58C244 36 222 34 220 46S234 58 238 50"
				/>
				<path
					pathLength={1}
					d="M120 238C120 222 100 220 98 232S110 246 116 240"
				/>
			</g>
			<g stroke="#4a3a20" strokeWidth="1.5">
				<Lily x={262} y={150} turn={-28} />
				<Lily x={282} y={52} turn={110} s={0.8} />
				<Lily x={236} y={250} turn={66} s={0.7} />
			</g>
		</Sheet>
	),
};
