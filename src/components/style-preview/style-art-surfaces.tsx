import { BOW, BOWS, EDGE, Kite, PANELS, POSE, TAIL } from "./style-kite";
import { type Art, at, Sheet } from "./style-parts";

/* ---------- Industrial ---------- */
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

/* ---------- Liquid chrome ---------- */
/**
 * Mirror metal. The blurred outline is the height of the surface, so the
 * difference between two shifted copies says where it leans. That, and the grey
 * of the shape itself, picks what it reflects from the dark studio.
 */
const Mirror = ({ id, soft, d }: { id: string; soft: number; d: number }) => (
	<filter
		id={id}
		x="-20%"
		y="-20%"
		width="140%"
		height="140%"
		colorInterpolationFilters="sRGB"
	>
		<feGaussianBlur in="SourceAlpha" stdDeviation={soft} result="height" />
		<feOffset in="height" dx={d * 0.5} dy={d} result="low" />
		<feOffset in="height" dx={-d * 0.5} dy={-d} result="high" />
		<feComposite
			in="low"
			in2="high"
			operator="arithmetic"
			k2="-.55"
			k3=".55"
			k4=".5"
		/>
		<feColorMatrix values="0 0 0 1 0  0 0 0 1 0  0 0 0 1 0  0 0 0 0 1" />
		<feComposite
			in2="SourceGraphic"
			operator="arithmetic"
			k2="1"
			k3=".62"
			k4="-.31"
		/>
		<feComponentTransfer>
			<feFuncR
				type="table"
				tableValues=".03 .3 .62 .2 .05 .1 .42 .86 1 .8 .34 .12 .5 .9 1 1"
			/>
			<feFuncG
				type="table"
				tableValues=".03 .32 .65 .22 .06 .11 .45 .88 1 .83 .37 .14 .54 .92 1 1"
			/>
			<feFuncB
				type="table"
				tableValues=".05 .38 .74 .29 .1 .16 .54 .94 1 .9 .46 .2 .63 .97 1 1"
			/>
			<feFuncA type="linear" slope="0" intercept="1" />
		</feComponentTransfer>
		<feComposite in2="SourceAlpha" operator="in" />
	</filter>
);

/* ---------- Futuristic ---------- */
/** The marks around the dial; every fifth is longer. */
const MARKS = Array.from({ length: 60 }, (_, i) => {
	const [x1, y1] = at(0, 0, i % 5 ? 77.5 : 74.5, i * 6);
	const [x2, y2] = at(0, 0, 81, i * 6);
	return `M${x1} ${y1}L${x2} ${y2}`;
});

/** Styles that are a material or a light. */
export const SURFACES: Record<string, Art> = {
	indus: {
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
	},
	glass: {
		back: (
			<>
				<i className="blob b1" />
				<i className="blob b2" />
				<i className="blob b3" />
				<i className="blob b4" />
			</>
		),
		kite: (
			<div className="k">
				<div className="pane" />
				<Kite>
					<defs>
						<linearGradient id="sty-rim" x2="1" y2="1">
							<stop stopColor="#fff" />
							<stop offset=".5" stopColor="#fff" stopOpacity=".45" />
							<stop offset="1" stopColor="#fff" stopOpacity=".95" />
						</linearGradient>
					</defs>
				</Kite>
			</div>
		),
	},
	aurora: {
		back: (
			<>
				<i className="veil v1" />
				<i className="veil v2" />
				<i className="veil v3" />
				<i className="veil v4" />
				<i className="veil v5" />
			</>
		),
		kite: (
			<Kite>
				<defs>
					{[
						["a", "#ffffff", "#c9fff2"],
						["b", "#f3dcff", "#a88bff"],
						["c", "#8ff5e3", "#7d8bff"],
						["d", "#ffe3f6", "#ff9fdc"],
					].map(([name, from, to]) => (
						<linearGradient key={name} id={`sty-veil-${name}`} x2="1" y2="1">
							<stop stopColor={from} />
							<stop offset="1" stopColor={to} />
						</linearGradient>
					))}
				</defs>
			</Kite>
		),
	},
	grain: {
		back: (
			<>
				<i className="wash" />
				<i className="glow" />
				<Sheet>
					<defs>
						{/* Shade that falls apart into dots, denser where it is darker. */}
						<filter
							id="sty-stipple"
							x="0"
							y="0"
							width="100%"
							height="100%"
							colorInterpolationFilters="sRGB"
						>
							<feTurbulence
								type="fractalNoise"
								baseFrequency="1.1"
								numOctaves="2"
								seed="4"
							/>
							<feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2.8 0 0 0 -.9" />
							<feComposite
								in2="SourceAlpha"
								operator="arithmetic"
								k2="1"
								k3="1"
								k4="-1"
							/>
							<feComponentTransfer result="dots">
								<feFuncA type="linear" slope="5" />
							</feComponentTransfer>
							<feFlood floodColor="#4a0f52" />
							<feComposite in2="dots" operator="in" />
							<feComposite in2="SourceAlpha" operator="in" />
						</filter>
						<linearGradient id="sty-sun" x1=".2" x2=".7" y2="1">
							<stop stopColor="#ffe9b8" />
							<stop offset=".45" stopColor="#ffb057" />
							<stop offset="1" stopColor="#f2542f" />
						</linearGradient>
						<linearGradient id="sty-sundown" x1=".25" x2=".7" y2="1">
							<stop offset=".35" stopOpacity="0" />
							<stop offset="1" stopOpacity=".85" />
						</linearGradient>
						<linearGradient id="sty-hill" x2="0" y2="1">
							<stop stopColor="#d5305f" />
							<stop offset="1" stopColor="#6b1b6d" />
						</linearGradient>
						<linearGradient id="sty-hill-dusk" x2="0" y2="1">
							<stop stopOpacity=".1" />
							<stop offset="1" stopOpacity=".9" />
						</linearGradient>
					</defs>
					<circle cx="352" cy="128" r="84" fill="url(#sty-sun)" />
					<circle
						cx="352"
						cy="128"
						r="84"
						fill="url(#sty-sundown)"
						filter="url(#sty-stipple)"
					/>
					<path
						d="M196 257C250 246 286 206 338 204S420 220 456 198V257Z"
						fill="url(#sty-hill)"
					/>
					<path
						d="M196 257C250 246 286 206 338 204S420 220 456 198V257Z"
						fill="url(#sty-hill-dusk)"
						filter="url(#sty-stipple)"
					/>
				</Sheet>
				<i className="film" />
			</>
		),
		kite: (
			<div className="k">
				<Kite>
					<defs>
						{[
							["a", "#fff6dc", "#ffc27a"],
							["b", "#ff9ac0", "#e23f86"],
							["c", "#b27bff", "#6a2bd0"],
							["d", "#ffd9a6", "#ff7a4a"],
						].map(([name, from, to]) => (
							<linearGradient key={name} id={`sty-warm-${name}`} x2=".6" y2="1">
								<stop stopColor={from} />
								<stop offset="1" stopColor={to} />
							</linearGradient>
						))}
						<linearGradient id="sty-fold" x2="1" y2=".3">
							<stop offset=".2" stopOpacity="0" />
							<stop offset="1" stopOpacity=".62" />
						</linearGradient>
					</defs>
				</Kite>
				<svg className="k" viewBox="0 0 172 206" aria-hidden="true">
					<g transform={POSE} fill="url(#sty-fold)" filter="url(#sty-stipple)">
						{PANELS.map((d) => (
							<path key={d} d={d} />
						))}
					</g>
				</svg>
			</div>
		),
	},
	gloss: {
		back: (
			<Sheet>
				<defs>
					{[
						["sun", "#fff3b8", "#ffc21f", "#e88a00"],
						["sea", "#c6f4ff", "#2fb9f2", "#0b6fc0"],
						["lilac", "#eadcff", "#9a6bff", "#5b2fd0"],
					].map(([name, light, color, dark]) => (
						<radialGradient
							key={name}
							id={`sty-ball-${name}`}
							cx=".36"
							cy=".28"
							r=".8"
						>
							<stop stopColor={light} />
							<stop offset=".34" stopColor={color} />
							<stop offset=".82" stopColor={dark} />
							<stop offset="1" stopColor={color} />
						</radialGradient>
					))}
					<linearGradient id="sty-softbox" x2="0" y2="1">
						<stop stopColor="#fff" />
						<stop offset="1" stopColor="#fff" stopOpacity=".1" />
					</linearGradient>
					<linearGradient id="sty-fade" x2="0" y2="1">
						<stop stopColor="#fff" stopOpacity=".42" />
						<stop offset="1" stopColor="#fff" stopOpacity="0" />
					</linearGradient>
					<mask id="sty-floor">
						<path d="M250 226H456V257H250Z" fill="url(#sty-fade)" />
					</mask>
					<filter id="sty-soft" x="-40%" y="-200%" width="180%" height="500%">
						<feGaussianBlur stdDeviation="4" />
					</filter>
				</defs>
				<g fill="#5b3fb0" opacity=".34" filter="url(#sty-soft)">
					<ellipse cx="294" cy="227" rx="26" ry="4" />
					<ellipse cx="421" cy="227" rx="19" ry="3.5" />
					<ellipse cx="356" cy="230" rx="34" ry="3" opacity=".7" />
				</g>
				<g mask="url(#sty-floor)">
					<circle cx="294" cy="249" r="23" fill="url(#sty-ball-sun)" />
					<circle cx="421" cy="242" r="16" fill="url(#sty-ball-sea)" />
				</g>
				{[
					["sun", 294, 203, 23],
					["sea", 421, 210, 16],
					["lilac", 436, 92, 9],
				].map(([name, x, y, r]) => (
					<g
						key={name}
						transform={`translate(${x} ${y}) scale(${Number(r) / 23})`}
					>
						<circle r="23" fill={`url(#sty-ball-${name})`} />
						<path
							d="M-15 -8C-12 -16 -5 -19.5 2 -19C-1 -14 -8 -9 -15 -8Z"
							fill="url(#sty-softbox)"
						/>
						<path
							d="M-8 19C2 22 14 17 18.5 8C15 14 4 19 -8 19Z"
							fill="#fff"
							opacity=".5"
						/>
					</g>
				))}
			</Sheet>
		),
		kite: (
			<>
				<Kite>
					<defs>
						<filter
							id="sty-gloss"
							x="-20%"
							y="-20%"
							width="140%"
							height="140%"
							colorInterpolationFilters="sRGB"
						>
							<feGaussianBlur
								in="SourceAlpha"
								stdDeviation="3.5"
								result="soft"
							/>
							<feOffset in="soft" dx="-3" dy="-5" result="up" />
							<feComposite in="SourceAlpha" in2="up" operator="out" />
							<feColorMatrix
								values="0 0 0 0 .2  0 0 0 0 0  0 0 0 0 .45  0 0 0 .75 0"
								result="shade"
							/>
							<feOffset in="soft" dx="3" dy="4" result="down" />
							<feComposite in="SourceAlpha" in2="down" operator="out" />
							<feColorMatrix
								values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .85 0"
								result="light"
							/>
							<feMerge>
								<feMergeNode in="SourceGraphic" />
								<feMergeNode in="shade" />
								<feMergeNode in="light" />
							</feMerge>
						</filter>
						{[
							["a", "#ff8ab8", "#f0337f"],
							["b", "#6fb2ff", "#1c62f0"],
							["c", "#7d95ff", "#2b45e0"],
							["d", "#ff9d7a", "#f4456a"],
						].map(([name, from, to]) => (
							<linearGradient key={name} id={`sty-gel-${name}`} x2=".5" y2="1">
								<stop stopColor={from} />
								<stop offset="1" stopColor={to} />
							</linearGradient>
						))}
					</defs>
				</Kite>
				{/* What the lamps leave on the kite; it moves with it. */}
				<svg className="lamps k" viewBox="0 0 172 206" aria-hidden="true">
					<g transform={POSE}>
						<path d="M-6 -48L-33 -20L-23 -20.5L-6 -38Z" />
						<path d="M8 -47L13 -41L10 -22H7Z" />
						<path d="M-36 -7H-25L-10 26L-13 29Z" />
						<path d="M8 -7H28L26 -3L8 -2Z" />
					</g>
				</svg>
			</>
		),
	},
	futur: {
		back: (
			<>
				<Sheet>
					<defs>
						<linearGradient id="sty-body" x2=".3" y2="1">
							<stop stopColor="#2b3643" />
							<stop offset=".5" stopColor="#161d26" />
							<stop offset="1" stopColor="#0b0f15" />
						</linearGradient>
						<linearGradient id="sty-seam" x2="1">
							<stop stopColor="#7fd4ff" stopOpacity="0" />
							<stop offset=".5" stopColor="#e2f7ff" />
							<stop offset="1" stopColor="#7fd4ff" stopOpacity="0" />
						</linearGradient>
						<radialGradient id="sty-dial" cy=".4">
							<stop stopColor="#26384a" />
							<stop offset=".7" stopColor="#0f161e" />
							<stop offset="1" stopColor="#070a0e" />
						</radialGradient>
					</defs>
					{/* Three shells that overlap, with light in the gaps. */}
					<path d="M0 0H456V257H0Z" fill="#0b0f15" />
					<path
						d="M0 40H214C250 40 246 70 262 96L300 160C318 192 336 214 380 214H456V257H0Z"
						fill="url(#sty-body)"
					/>
					<path
						className="gap"
						d="M0 40H214C250 40 246 70 262 96L300 160C318 192 336 214 380 214H456"
					/>
					<path
						className="hair"
						d="M0 244H190C204 244 208 257 208 257M0 247H186"
					/>
				</Sheet>
				<i className="seam" />
				<div className="dial">
					<i className="bezel" />
					<svg className="face" viewBox="-100 -100 200 200" aria-hidden="true">
						<circle r="86" fill="url(#sty-dial)" />
						<circle className="edge" r="86" />
						<path className="marks" d={MARKS.join("")} />
						<circle className="hairline" r="62" />
					</svg>
					<i className="arc" />
					<i className="arc back" />
				</div>
			</>
		),
		kite: (
			<div className="k">
				<Kite>
					<defs>
						{[
							["a", "#f4f9fd", "#8296a8"],
							["b", "#64788b", "#1f2b37"],
							["c", "#a9bccb", "#33424f"],
							["d", "#4a5b6b", "#111920"],
						].map(([name, from, to]) => (
							<linearGradient key={name} id={`sty-hull-${name}`} x2=".5" y2="1">
								<stop stopColor={from} />
								<stop offset="1" stopColor={to} />
							</linearGradient>
						))}
					</defs>
				</Kite>
			</div>
		),
	},
	chrome: {
		back: (
			<>
				<Sheet className="sheet pool">
					<defs>
						<Mirror id="sty-pool" soft={7} d={7} />

						<linearGradient id="sty-tone" x2=".2" y2="1">
							<stop stopColor="#fff" />
							<stop offset="1" stopColor="#111" />
						</linearGradient>
					</defs>
					<path
						filter="url(#sty-pool)"
						fill="url(#sty-tone)"
						d="M236 275C240 238 262 226 284 230C308 234 306 206 330 200C356 194 360 224 384 230C410 236 414 206 436 196C462 184 490 196 490 220V275Z"
					/>
				</Sheet>
				{["d1", "d2", "d3"].map((drop) => (
					<svg
						key={drop}
						className={`drop ${drop}`}
						viewBox="-60 -60 120 120"
						aria-hidden="true"
					>
						<circle r="50" fill="#808080" filter="url(#sty-droplet)" />
					</svg>
				))}
				<svg className="none" aria-hidden="true">
					<defs>
						<Mirror id="sty-droplet" soft={20} d={17} />
					</defs>
				</svg>
			</>
		),
		kite: (
			<div className="k">
				<svg viewBox="0 0 172 206" aria-hidden="true">
					<defs>
						<Mirror id="sty-mirror" soft={4.5} d={5} />
						<Mirror id="sty-wire" soft={1.4} d={1.6} />
						{[
							["a", "#fff", "#333"],
							["b", "#222", "#ddd"],
							["c", "#444", "#fff"],
							["d", "#eee", "#111"],
						].map(([name, from, to]) => (
							<linearGradient key={name} id={`sty-tone-${name}`} x2=".7" y2="1">
								<stop stopColor={from} />
								<stop offset="1" stopColor={to} />
							</linearGradient>
						))}
					</defs>
					<g filter="url(#sty-wire)" className="melt">
						<g transform={POSE}>
							<path d={TAIL} className="strand" />
							{BOWS.map((y, i) => (
								<path
									key={y}
									className="bead"
									d={BOW}
									transform={`translate(0 ${y}) rotate(${i % 2 ? 18 : -18})`}
								/>
							))}
						</g>
					</g>
					<g filter="url(#sty-mirror)">
						<g transform={POSE}>
							{PANELS.map((d, i) => (
								<path
									key={d}
									className="facet"
									d={d}
									fill={`url(#sty-tone-${"abcd"[i]})`}
									stroke={`url(#sty-tone-${"abcd"[i]})`}
								/>
							))}
						</g>
					</g>
				</svg>
			</div>
		),
	},
	holo: {
		back: (
			<>
				<i className="silver" />
				<div className="film">
					<i className="sheen" />
				</div>
				<i className="lines" />
			</>
		),
		kite: (
			<div className="k">
				<svg className="sticker" viewBox="0 0 172 206" aria-hidden="true">
					<g transform={POSE}>
						<path d={EDGE} />
					</g>
				</svg>
				{["p1", "p2", "p3", "p4"].map((panel) => (
					<div key={panel} className={`foil ${panel}`}>
						<i />
					</div>
				))}
				<Kite />
			</div>
		),
	},
};
