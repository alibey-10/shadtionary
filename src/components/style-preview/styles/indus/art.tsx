import { BOW, EDGE, PANELS } from "../../style-kite";
import { type Art, Sheet } from "../../style-parts";

/** A bolt with six sides on its washer, lit from above. */
const Bolt = ({ x, y, r = 2.6 }: { x: number; y: number; r?: number }) => (
	<g transform={`translate(${x} ${y}) scale(${r / 2.6})`}>
		<circle cy=".9" r="3.9" fill="#0b0c0d" opacity=".55" />
		<circle r="3.5" fill="#33383c" />
		<path d="M-2.6 0L-1.3 -2.25H1.3L2.6 0L1.3 2.25H-1.3Z" />
		<path d="M-1.9 -.8L-1.1 -1.7H1.1L1.9 -.8Z" fill="#dfe4e6" />
	</g>
);

/** The holes that the ties of the formwork left in the concrete. */
const TIES = [
	[12, 137],
	[199, 137],
	[223, 137],
	[272, 137],
	[12, 246],
	[226, 246],
	[250, 246],
];

/** Along the frame of the steel kite. */
const RIVETS = [
	[-11.5, -51.5],
	[-23, -39],
	[-34.5, -26.5],
	[11.5, -51.5],
	[23, -39],
	[34.5, -26.5],
	[-34.5, 4.5],
	[-23, 23],
	[-11.5, 41.5],
	[34.5, 4.5],
	[23, 23],
	[11.5, 41.5],
];

/** Links seen from the front and from the side, in turns. */
const Chain = ({ from, count }: { from: number; count: number }) => (
	<g className="chain">
		{Array.from({ length: count }, (_, i) => from + i * 4.6).map((y, i) =>
			i % 2 ? (
				<path key={y} d={`M0 ${y - 2.4}V${y + 2.4}`} />
			) : (
				<ellipse key={y} cy={y} rx="2" ry="3.3" />
			),
		)}
	</g>
);

export const art: Art = {
	back: (
		<>
			<i className="cast" />
			<i className="damp" />
			<Sheet>
				<defs>
					<radialGradient id="sty-tie" cy=".3">
						<stop stopColor="#1c1c1b" />
						<stop offset=".62" stopColor="#3f3d3a" />
						<stop offset="1" stopColor="#8b8780" />
					</radialGradient>
					<linearGradient id="sty-yard" x2=".25" y2="1">
						<stop stopColor="#fdf6df" />
						<stop offset=".5" stopColor="#e9e9df" />
						<stop offset="1" stopColor="#b9c6c9" />
					</linearGradient>
					<linearGradient id="sty-ledge" x2="0" y2="1">
						<stop stopColor="#dcd9d1" />
						<stop offset="1" stopColor="#87837b" />
					</linearGradient>
				</defs>
				<g className="joint">
					<path d="M0 148H284M211 40V148M238 148V257M284 224H456M420 230V257" />
					<path
						className="lit"
						d="M0 149.2H284M212.2 40V148M239.2 149V257M284 225.2H456"
					/>
				</g>
				{TIES.map(([x, y]) => (
					<g key={`${x} ${y}`}>
						<circle cx={x} cy={y + 0.8} r="3.7" fill="#e6e3dc" />
						<circle cx={x} cy={y} r="3.4" fill="url(#sty-tie)" />
					</g>
				))}
				<path d="M286 36H448V216H286Z" fill="url(#sty-yard)" />
				{/* The works across the yard, pale with distance. */}
				<path
					d="M286 172L300 160V172L318 160V172L336 160V172H352V112H360V172H378V96H387V172H404L424 158V172L448 156V216H286Z"
					fill="#b3bfc1"
				/>
				<path
					d="M286 190H308V180H342V190H362L372 182H414V176H434V190H448V216H286Z"
					fill="#8d9b9f"
				/>
				<g fill="#fff">
					<path d="M290 40H326V82H290ZM408 128H444V170H408Z" opacity=".5" />
					<path d="M330 128H366V170H330Z" opacity=".26" />
				</g>
				<path
					d="M408 40H444V82H408ZM290 128H326V170H290Z"
					fill="#5d7076"
					opacity=".3"
				/>
				<path
					d="M293 118L322 86M298 122L324 94M411 212L441 178M333 78L360 46"
					stroke="#fff"
					strokeWidth="1.6"
					opacity=".6"
				/>
				<g fill="none" strokeWidth="4" stroke="#1d2225">
					<path d="M328 36V216M367 36V216M406 36V216M286 84H448M286 128H448M286 172H448" />
					<path d="M286 36V215H448V36" strokeWidth="7" />
				</g>
				<path
					d="M326.5 40V212M365.5 40V212M404.5 40V212M290 82.5H444M290 126.5H444M290 170.5H444M283 36V218"
					stroke="#7b888e"
					strokeWidth=".7"
					fill="none"
				/>
				<path d="M278 218H456V227H278Z" fill="url(#sty-ledge)" />
				<path d="M278 227H456V233H278Z" fill="#24262a" opacity=".28" />
			</Sheet>
			<i className="beam" />
			<Sheet>
				<path
					d="M116 6V35M252 6V35"
					stroke="#0f1112"
					strokeWidth="3"
					opacity=".75"
				/>
				<path d="M114 6V35M250 6V35" stroke="#737b80" strokeWidth="1.2" />
				<path d="M146 9H222V33H146Z" fill="#0d0f10" opacity=".7" />
				<path d="M146 8H222V31.5H146Z" fill="#3d4347" />
				<path d="M146 8.4H222" stroke="#8b9398" strokeWidth=".8" />
				<path d="M184 8.5V31.5" stroke="#15181a" strokeWidth="1" />
				<g className="bolts">
					{[153, 164, 175, 193, 204, 215].flatMap((x) =>
						[14, 26].map((y) => <Bolt key={`${x} ${y}`} x={x} y={y} />),
					)}
				</g>
			</Sheet>
		</>
	),
	kite: (
		<>
			<div className="rig">
				<svg viewBox="0 0 172 206" aria-hidden="true">
					<defs>
						<linearGradient
							id="sty-enamel"
							gradientUnits="userSpaceOnUse"
							x1="-34"
							y1="-60"
							x2="34"
							y2="50"
						>
							<stop stopColor="#ffd84a" />
							<stop offset=".45" stopColor="#f5b60d" />
							<stop offset="1" stopColor="#c98906" />
						</linearGradient>
						<linearGradient
							id="sty-plate"
							gradientUnits="userSpaceOnUse"
							x1="40"
							y1="-60"
							x2="-30"
							y2="50"
						>
							<stop stopColor="#8d979d" />
							<stop offset=".5" stopColor="#5a6369" />
							<stop offset="1" stopColor="#363d42" />
						</linearGradient>
						<linearGradient id="sty-rail" x2="1" y2="1">
							<stop stopColor="#646e74" />
							<stop offset="1" stopColor="#22272a" />
						</linearGradient>
						<linearGradient id="sty-block" x2="1">
							<stop stopColor="#ffd23c" />
							<stop offset="1" stopColor="#d2930a" />
						</linearGradient>
						{/* Tread plate: raised lozenges, turned in twos. */}
						<pattern
							id="sty-tread"
							width="9"
							height="9"
							patternUnits="userSpaceOnUse"
						>
							{[
								[2.2, 2.2, 45],
								[6.7, 2.2, -45],
								[2.2, 6.7, -45],
								[6.7, 6.7, 45],
							].map(([x, y, turn]) => (
								<g
									key={`${x} ${y}`}
									transform={`translate(${x} ${y}) rotate(${turn})`}
								>
									<ellipse cx=".3" cy=".5" rx="2" ry=".75" fill="#171b1d" />
									<ellipse rx="1.9" ry=".6" fill="#aab4b9" />
								</g>
							))}
						</pattern>
						<clipPath id="sty-housing">
							<path d="M86 21H110L113 25V38L106 45H90L83 38V25Z" />
						</clipPath>
					</defs>
					<g>
						<path
							d="M91 8V24M105 8V24"
							stroke="#24282b"
							strokeWidth="1.5"
							strokeDasharray="1.8 .5"
						/>
						<path
							className="hook"
							d="M98 44V52M98 52C105 53 106 63 98 63.5C93 63.5 91 60.5 91.5 57"
						/>
						<g clipPath="url(#sty-housing)">
							<path d="M83 20H113V46H83Z" fill="url(#sty-block)" />
							<path
								d="M78 40L98 20M88 48L114 22M100 50L124 26"
								stroke="#17191a"
								strokeWidth="6"
							/>
							<path d="M83 21.6H113" stroke="#fff3c0" strokeWidth="1.2" />
						</g>
						<g className="bolts">
							<Bolt x={98} y={33} r={3.4} />
						</g>
						<g transform="translate(98 121) scale(.93)">
							<Chain from={63} count={7} />
							{[73, 90].map((y, i) => (
								<g
									key={y}
									className="tag"
									transform={`translate(0 ${y}) rotate(${i ? 12 : -12})`}
								>
									<path d={BOW} />
									<circle r="2" />
								</g>
							))}
							{PANELS.map((d, i) => (
								<path
									key={d}
									d={d}
									fill={`url(#sty-${i % 3 ? "plate" : "enamel"})`}
								/>
							))}
							<path d={`${PANELS[1]}${PANELS[2]}`} fill="url(#sty-tread)" />
							{/* Paint that wore off along the frame, down to the rust. */}
							<path
								className="worn"
								d="M-40 -16.5L-33 -18.5L-30 -16.8L-24 -17.6L-20 -16.5ZM-4 -57L-7 -49L-4.5 -45L-6.5 -40L-3.5 -36ZM4 53L9 43L7.5 38L12 34L10 30L4 36ZM40 -11L30 -11L27 -8.5L33 -7L31 -3.5L37 -5Z"
							/>
							<path
								d="M-27 -21L-16 -27M-22 -32L-14 -34M10 8L25 2M12 13L19 10"
								stroke="#fff0b8"
								strokeWidth=".6"
								opacity=".8"
							/>
							<text x="7" y="8" className="load">
								04
							</text>
							<path className="spar" d="M0 -64V60M-46 -14H46" />
							<path className="spar face" d="M0 -64V60M-46 -14H46" />
							<path className="rail" d={EDGE} />
							<path className="rail face" d={EDGE} />
							<path
								className="gleam"
								d="M-47 -15L0 -66.2L47 -15M-1.2 -58V-20M-40 -15.3H-10M10 -15.3H40"
							/>
							<g className="rivets">
								{RIVETS.map(([x, y]) => (
									<circle key={`${x} ${y}`} cx={x} cy={y} r="1.25" />
								))}
							</g>
							<path className="gusset" d="M0 -27L13 -14L0 -1L-13 -14Z" />
							<g className="bolts">
								{[
									[0, -21.5],
									[7.5, -14],
									[0, -6.5],
									[-7.5, -14],
								].map(([x, y]) => (
									<Bolt key={`${x} ${y}`} x={x} y={y} r={2} />
								))}
							</g>
						</g>
					</g>
				</svg>
			</div>
			{/* The trolley stays level on the flange while the load swings. */}
			<svg viewBox="0 0 172 206" aria-hidden="true">
				<path d="M80 4H116V8.5H80Z" fill="#101213" />
				<g fill="#6b757a" stroke="#0f1112">
					<circle cx="87" cy="4" r="3.6" />
					<circle cx="109" cy="4" r="3.6" />
				</g>
			</svg>
		</>
	),
	front: <i className="haze" />,
};
