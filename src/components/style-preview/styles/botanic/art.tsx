import { BOWS, PANELS, POSE, TAIL } from "../../style-kite";
import { type Art, at, Sheet } from "../../style-parts";

/** A leaf with veins, drawn from its stalk at 0 0 upward. */
const Blade = ({
	x,
	y,
	turn,
	s = 1,
	tint = "#9fb57a",
}: {
	x: number;
	y: number;
	turn: number;
	s?: number;
	tint?: string;
}) => (
	<g transform={`translate(${x} ${y}) rotate(${turn}) scale(${s})`}>
		<path
			d="M0 0C-12-8-13-24 0-42C13-24 12-8 0 0Z"
			fill={tint}
			fillOpacity=".62"
		/>
		<path d="M0 0V-41" />
		<path
			d="M0-7L-7-14M0-7L7-14M0-13L-9-21M0-13L9-21M0-19L-8.500-27M0-19L8.500-27M0-25L-6-32M0-25L6-32M0-31L-3.500-36M0-31L3.500-36"
			strokeWidth=".4"
		/>
	</g>
);

const Poppy = ({
	x,
	y,
	s,
	turn,
}: {
	x: number;
	y: number;
	s: number;
	turn: number;
}) => (
	<g transform={`translate(${x} ${y}) rotate(${turn}) scale(${s})`}>
		<g fill="#d9715a" fillOpacity=".7">
			<path d="M0 2C-20 6-26-12-16-22C-8-28-2-18 0 2Z" />
			<path d="M0 2C20 6 26-12 16-22C8-28 2-18 0 2Z" />
			<path d="M0 3C-14-2-13-26 0-28C13-26 14-2 0 3Z" fill="#e58a70" />
		</g>
		<path
			d="M0 0V-22M-3 0C-6-8-7-14-6-21M3 0C6-8 7-14 6-21M-6 0C-12-6-15-10-16-17M6 0C12-6 15-10 16-17"
			fill="none"
			strokeWidth=".4"
		/>
		<path d="M-4 3Q0 7 4 3L3-2H-3Z" fill="#8fa568" />
	</g>
);

export const art: Art = {
	back: (
		<Sheet>
			<g fill="none" stroke="#5b4a2e">
				<path d="M8 8H448V249H8Z" strokeWidth="1.2" />
				<path d="M11.500 11.500H444.500V245.500H11.500Z" strokeWidth=".5" />
			</g>
			<g stroke="#4a4026" strokeWidth=".8" strokeLinecap="round">
				<g transform="translate(-11 0)">
					<g className="plant">
						<path
							d="M426 246C420 204 436 170 424 128S430 82 434 66"
							fill="none"
							strokeWidth="1.500"
						/>
						<path d="M424 128C416 112 414 108 412 98" fill="none" />
						<Blade x={428} y={218} turn={-58} s={0.9} />
						<Blade x={429} y={194} turn={48} s={0.42} />
						<Blade x={429} y={166} turn={-52} s={0.72} />
						<Blade x={425} y={138} turn={44} s={0.5} />
						<Poppy x={434} y={64} s={0.62} turn={4} />
						<path
							d="M412 98C406 94 406 84 411 80C417 84 418 94 412 98Z"
							fill="#9fb57a"
							fillOpacity=".7"
						/>
					</g>
				</g>
				{/* A fern on the other side, and a cut seed head. */}
				<path d="M268 246C264 222 270 196 284 174" fill="none" />
				{Array.from({ length: 8 }, (_, i) => {
					const [x, y] = [268 + i * i * 0.24, 236 - i * 8];
					return (
						<g key={y}>
							<Blade x={x} y={y} turn={-68 + i * 6} s={0.46 - i * 0.035} />
							<Blade x={x} y={y} turn={84 + i * -4} s={0.46 - i * 0.035} />
						</g>
					);
				})}
				<g transform="translate(368 224)">
					<circle r="13" fill="#d9c58c" fillOpacity=".6" />
					<circle r="4" fill="#9fb57a" fillOpacity=".7" />
					{Array.from({ length: 8 }, (_, i) => {
						const [a, b] = [4, 13].map((r) => at(0, 0, r, i * 45));
						const [sx, sy] = at(0, 0, 9, i * 45 + 22);
						return (
							<g key={sx + sy}>
								<path d={`M${a.join(" ")}L${b.join(" ")}`} strokeWidth=".5" />
								<circle
									cx={sx}
									cy={sy}
									r="1.600"
									fill="#6b4a26"
									stroke="none"
								/>
							</g>
						);
					})}
				</g>
			</g>
			<g className="figs">
				<text x="384" y="239">
					Fig. 2.
				</text>
				<text x="298" y="52">
					Fig. 1.
				</text>
			</g>
		</Sheet>
	),
	kite: (
		<svg className="k" viewBox="0 0 172 206" aria-hidden="true">
			<g
				transform={`${POSE} scale(.9)`}
				stroke="#4a4026"
				strokeWidth=".8"
				strokeLinejoin="round"
			>
				<path d={TAIL} fill="none" strokeWidth="1.300" />
				{BOWS.map((y, i) => (
					<g key={y}>
						<Blade x={0} y={y} turn={i % 2 ? 62 : 108} s={0.4} />
						<Blade x={0} y={y} turn={i % 2 ? -108 : -62} s={0.4} />
					</g>
				))}
				{PANELS.map((d, i) => (
					<path key={d} className={`k${i + 1}`} d={d} />
				))}
				{/* Veins, as in a leaf. */}
				<path
					d="M0 -64V60M-46 -14H46"
					strokeWidth="1.300"
					strokeLinecap="round"
				/>
				<path
					d={[1, -1]
						.map((side) =>
							[
								[-52, 10, -53.1],
								[-44, 17, -45.5],
								[-36, 25, -36.8],
								[-27, 33, -28.1],
								[-4, 34, 3],
								[8, 27, 16],
								[20, 19, 29],
								[32, 12, 40],
								[43, 5, 51],
							]
								.map(
									([from, x, to]) =>
										`M0 ${from}Q${side * x * 0.5} ${from - 1} ${side * x} ${to}`,
								)
								.join(""),
						)
						.join("")}
					fill="none"
					strokeWidth=".45"
				/>
			</g>
		</svg>
	),
};
