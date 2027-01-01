import type * as React from "react";

import { EDGE, LOGO, PANELS } from "../../style-kite";
import { type Art, at, round, Sheet } from "../../style-parts";

/** The temple is drawn around its middle, so that both halves are the same. */
const MIDDLE = "translate(352 239.500) scale(.95) translate(0 -239.500)";

/** One half and its mirror image. */
const Both = ({ children }: { children: React.ReactNode }) => (
	<>
		{children}
		<g transform="scale(-1 1)">{children}</g>
	</>
);

const LEAF = "M0 0Q3.800 -3.400 9 0Q3.800 3.400 0 0Z";

/** The right half of the wreath: pairs of leaves from the knot to the top. */
const WREATH = Array.from({ length: 6 }, (_, i) => {
	const angle = 166 - i * 27;
	const [x, y] = at(0, 0, 7.6, angle);
	return { x, y, turn: angle - 180 };
});

/** A laurel branch for the corner of the gable, smaller to the tip. */
const SPRAY = [0, 6.5, 13, 19, 24.5].map((x, i) => ({
	x,
	size: round(0.72 - i * 0.09),
}));

/** The left half of the garland: three rows of leaves, fuller in the middle. */
const SWAG = Array.from({ length: 9 }, (_, i) => {
	const t = (i + 0.3) / 20.5;
	return {
		x: round(-48 + 96 * t),
		y: round(98 + 42 * t * (1 - t)),
		lean: round((Math.atan2(42 * (1 - 2 * t), 96) * 180) / Math.PI),
		size: round(0.55 + 2.1 * t * (1 - t)),
	};
});

/** Flutes of a round shaft: narrower and closer together towards its sides. */
const FLUTES = Array.from({ length: 7 }, (_, i) => {
	const [from, to] = [i, i + 1].map((n) => -10.6 * Math.cos((n * Math.PI) / 7));
	return { x: (from + to) / 2, wide: round((to - from) * 0.62) };
});
const flute = (x: number) =>
	`M${round(x)} 110.500Q${round(x * 1.05)} 160 ${round(x * 1.15)} 210`;

/** An Ionic scroll that winds inwards, twice around its eye. */
const VOLUTE = `M${Array.from({ length: 29 }, (_, i) =>
	at(0, 0, 4.7 - i * 0.125, -i * 27).join(" "),
).join("L")}`;

/** Ribs from the middle of the kite to its edge, like the inside of a shell. */
const RIBS = [
	[0, -64, -46, -14],
	[0, -64, 46, -14],
	[-46, -14, 0, 60],
	[46, -14, 0, 60],
].map(([ax, ay, bx, by]) =>
	[0.2, 0.4, 0.6, 0.8]
		.map(
			(t) =>
				`M0 -14L${round((ax + (bx - ax) * t) * 0.93)} ${round(-14 + (ay + (by - ay) * t + 14) * 0.93)}`,
		)
		.join(""),
);

/**
 * A continuous Greek key, thirty times across the page. One path and no
 * pattern: Safari rounds the size of a pattern, and then the last key is cut.
 */
const KEY = Array.from(
	{ length: 30 },
	(_, i) =>
		`M${round(i * 15.2 + 1.9)} 253V243.500h11.400v6.400h-7.400v-3.200h3.900`,
).join("");

/** A fan of petals that stands on the corners of the roof. */
const Palmette = ({ x, y, size }: { x: number; y: number; size: number }) => (
	<g transform={`translate(${x} ${y}) scale(${size})`}>
		{[-72, -48, -24, 0, 24, 48, 72].map((turn) => (
			<ellipse
				key={turn}
				cy="-5.400"
				rx="1.250"
				ry={turn ? 3.3 : 4}
				transform={`rotate(${turn})`}
			/>
		))}
		<path d="M-3 1Q0 -4.500 3 1Z" />
	</g>
);

const Column = ({ x }: { x: number }) => (
	<g transform={`translate(${x} 0)`}>
		<path
			className="cut"
			d="M-11 104H11Q11.600 158 12.800 215H-12.800Q-11.600 158 -11 104Z"
			fill="url(#sty-shaft)"
		/>
		{FLUTES.map(({ x, wide }) => (
			<g key={x} className="flute">
				<path d={flute(x)} strokeWidth={wide} />
				<path
					className="lit"
					d={flute(x + wide * 0.28)}
					strokeWidth={wide * 0.4}
				/>
			</g>
		))}
		<rect
			x="-12"
			y="103.600"
			width="24"
			height="2.600"
			rx="1.300"
			fill="#fff"
		/>
		{/* The capital: eggs under a cushion, between the two scrolls. */}
		<path d="M-11 97H11V104H-11Z" fill="#9fb3cc" />
		{[-6.2, 0, 6.2].map((egg) => (
			<ellipse key={egg} cx={egg} cy="101" rx="2.300" ry="2.700" fill="#fff" />
		))}
		<g className="cut">
			<path
				d="M-12 94.300H12V97.500Q0 101.500 -12 97.500Z"
				fill="url(#sty-slab)"
			/>
			<Both>
				<g transform="translate(-12.400 99)">
					<circle r="5.200" fill="#fff" />
					<path className="volute" d={VOLUTE} />
					<circle r="1" fill="#8ea3bf" />
				</g>
			</Both>
		</g>
		<path d="M-16 91.800H16L15 94.800H-15Z" fill="#fff" />
		<path d="M-15 94.800H15" stroke="#9db0c8" strokeWidth=".6" />
		{/* The foot: a ring, a hollow and a wider ring on a square slab. */}
		<g className="cut">
			<rect
				x="-14.200"
				y="212.600"
				width="28.400"
				height="3.600"
				rx="1.800"
				fill="#fff"
			/>
			<path d="M-13 216H13L14 218H-14Z" fill="#b9c7d8" />
			<rect
				x="-15.800"
				y="217.600"
				width="31.600"
				height="3.800"
				rx="1.900"
				fill="#f4f5f5"
			/>
			<path d="M-16.600 221.200H16.600V223.600H-16.600Z" fill="#fff" />
		</g>
	</g>
);

export const art: Art = {
	back: (
		<>
			<i className="jasper" />
			<Sheet className="sheet temple">
				<defs>
					<linearGradient id="sty-shaft">
						<stop stopColor="#e9edf1" />
						<stop offset=".26" stopColor="#fff" />
						<stop offset=".8" stopColor="#d3dce7" />
						<stop offset="1" stopColor="#bccadb" />
					</linearGradient>
					<linearGradient id="sty-slab" x2="0" y2="1">
						<stop stopColor="#fff" />
						<stop offset="1" stopColor="#dde3ea" />
					</linearGradient>
					<linearGradient id="sty-recess" x2="1" y2="0">
						<stop stopColor="#213f67" />
						<stop offset=".34" stopColor="#3b5d8c" />
						<stop offset="1" stopColor="#456897" />
					</linearGradient>
					<linearGradient id="sty-eaves" x2="0" y2="1">
						<stop stopColor="#14294a" stopOpacity=".6" />
						<stop offset="1" stopColor="#14294a" stopOpacity="0" />
					</linearGradient>
				</defs>

				<g transform={MIDDLE}>
					{/* The hall behind the columns, in the shade of the roof. */}
					<path d="M-70 90H70V224H-70Z" fill="url(#sty-recess)" />
					<path d="M-70 90H70V122H-70Z" fill="url(#sty-eaves)" />

					<g className="cut" fill="#fbfaf6">
						<Palmette x={0} y={46.5} size={0.85} />
						<Palmette x={-91} y={77} size={0.72} />
						<Palmette x={91} y={77} size={0.72} />
					</g>
					<g className="cut">
						<path d="M0 44L94 78.500H-94Z" fill="url(#sty-slab)" />
						<path d="M-94 78H94V82.500H-94Z" fill="#fff" />
						<path d="M-88 82.500H88V92H-88Z" fill="url(#sty-slab)" />
					</g>
					<path d="M0 50.800L74 76.500H-74Z" fill="#4d6f9e" />
					<path
						className="groove"
						d="M-87 77.300L0 46.800L87 77.300M-94 82.500H94M-88 87.600H88M-88 89.800H88"
					/>
					<path
						d="M-85.500 84.800H87"
						stroke="#8ea3bf"
						strokeWidth="3"
						strokeDasharray="2.500 2.500"
					/>

					{/* In the gable: a wreath around the kite, between two branches. */}
					<g className="cut" fill="#fbfaf6">
						<Both>
							<g transform="translate(0 65.500)">
								{WREATH.map(({ x, y, turn }) => (
									<g
										key={turn}
										transform={`translate(${x} ${y}) rotate(${turn}) scale(.46)`}
									>
										<path d={LEAF} transform="rotate(26)" />
										<path d={LEAF} transform="rotate(-26)" />
									</g>
								))}
							</g>
							<g transform="translate(13.500 72.500) rotate(-3)">
								<path className="twig" d="M0 0Q16 -2.500 32 0" />
								{SPRAY.map(({ x, size }) => (
									<g key={x} transform={`translate(${x} -.8) scale(${size})`}>
										<path d={LEAF} transform="rotate(-34)" />
										<path d={LEAF} transform="rotate(34)" />
									</g>
								))}
							</g>
						</Both>
						<path d={LOGO} transform="translate(-3 62) scale(.5)" />
					</g>

					{/* Three steps, as every Greek temple has. */}
					<g className="cut">
						<path d="M-88 223.500H88V228.500H-88Z" fill="#fff" />
						<path d="M-92 228.500H92V233.700H-92Z" fill="#f1f3f5" />
						<path d="M-96 233.700H96V239.500H-96Z" fill="#e4e9ee" />
					</g>
					<path className="groove" d="M-88 228.500H88M-92 233.700H92" />
				</g>

				<path d="M0 239.500H456V257H0Z" fill="#416190" />
				<path d="M0 240H456" stroke="#f7f6f1" strokeWidth="1" />
				<path className="key" d={`${KEY}M0 253H456`} />
			</Sheet>
		</>
	),
	kite: (
		<svg className="k" viewBox="0 0 456 257" aria-hidden="true">
			<defs>
				<linearGradient id="sty-relief" x2="1" y2="1">
					<stop stopColor="#fff" />
					<stop offset="1" stopColor="#dbe2ea" />
				</linearGradient>
				<linearGradient id="sty-relief-b" x2="1" y2="1">
					<stop stopColor="#a9bdd6" />
					<stop offset="1" stopColor="#86a0c2" />
				</linearGradient>
			</defs>
			{/* The string is tied behind the right column, which hides its end. */}
			<g transform={MIDDLE}>
				<path className="string" d="M1 156C4 185 34 207 70 196" />
				<g className="cut" transform="translate(3 163) rotate(12) scale(.65)">
					<path
						className="ribbon-tail"
						d="M0 59C9 68 2 78 -10 77S-28 68 -38 73S-50 84 -60 79"
					/>
					{[
						[1, 74, 120],
						[-17, 74.5, 200],
						[-37, 73, 160],
					].map(([x, y, turn]) => (
						<g
							key={x}
							fill="#fff"
							transform={`translate(${x} ${y}) rotate(${turn})`}
						>
							<path d={LEAF} transform="rotate(42) scale(1.250)" />
							<path d={LEAF} transform="rotate(-42) scale(1.250)" />
						</g>
					))}
					{PANELS.map((d, i) => (
						<path key={d} className={`k${i + 1}`} d={d} />
					))}
					{RIBS.map((d, i) => (
						<path
							key={d}
							className={i === 0 || i === 3 ? "rib" : "rib deep"}
							d={d}
						/>
					))}
					<path className="frame" d={EDGE} />
					<path className="frame" d="M0 -64V60M-46 -14H46" />
					<path className="beads" d={EDGE} />
					<g transform="translate(0 -14)">
						<circle r="8" fill="#7f9abd" />
						{[0, 45, 90, 135, 180, 225, 270, 315].map((turn) => (
							<ellipse
								key={turn}
								cy="-4.900"
								rx="2"
								ry="3"
								fill="#fff"
								transform={`rotate(${turn})`}
							/>
						))}
						<circle r="2.300" fill="#fff" stroke="#8ea3bf" strokeWidth=".8" />
					</g>
				</g>
			</g>
		</svg>
	),
	front: (
		<>
			<Sheet>
				<g transform={MIDDLE}>
					<g className="cut">
						<Both>
							{SWAG.map(({ x, y, lean, size }) => (
								<g
									key={x}
									className="bunch"
									transform={`translate(${x} ${y}) rotate(${lean}) scale(${size})`}
								>
									<path d={LEAF} transform="rotate(-44)" fill="#e3e9ef" />
									<path d={LEAF} transform="rotate(44)" fill="#cbd6e3" />
									<path d={LEAF} fill="#fff" />
								</g>
							))}
						</Both>
						<g transform="translate(0 109)">
							<circle r="5.600" fill="#7f9abd" />
							{[0, 72, 144, 216, 288].map((turn) => (
								<circle
									key={turn}
									cy="-2.600"
									r="2.100"
									fill="#fff"
									transform={`rotate(${turn})`}
								/>
							))}
							<circle r="1.500" fill="#b9c7d8" />
						</g>
					</g>
					{[-48, 48].map((x) => (
						<g
							key={x}
							transform={`translate(${x} 97.500) scale(${x > 0 ? -1 : 1} 1)`}
						>
							<path
								className={x > 0 ? "ribbon back cut" : "ribbon cut"}
								d="M-1.200 1Q-4.500 9 -1.500 16T-2.500 30L-.3 27.600L2 30Q4 22 1.600 15T1.200 1Z"
								fill="#f4f3ee"
							/>
							<path
								className="cut"
								d="M0 0C-3 -5 -8 -4 -7 -.5S-3 2 0 0C3 -5 8 -4 7 -.5S3 2 0 0Z"
								fill="#fff"
							/>
							<circle r="1.700" fill="#dbe2ea" />
						</g>
					))}
					<Column x={-70} />
					<Column x={70} />
				</g>
			</Sheet>
			<i className="raking" />
		</>
	),
};
