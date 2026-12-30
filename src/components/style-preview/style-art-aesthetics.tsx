import { BOW, BOWS, Kite, KiteShape, PANELS, POSE, TAIL } from "./style-kite";
import { type Art, at, dice, Flower, gear, Sheet } from "./style-parts";

/** The drawings of two groups of styles: eras and movements, moods and aesthetics. */

/** One corner of a Victorian frame, drawn for the top left. */
const CORNER =
	"M0 34V8Q0 0 8 0H34M5 30Q5 14 16 14Q24 14 23 21Q21 27 15 24M30 5Q14 5 14 16Q14 24 21 23Q27 21 24 15M8 8L15 15";
const CORNERS = [
	"translate(8 8)",
	"translate(448 8) scale(-1 1)",
	"translate(8 249) scale(1 -1)",
	"translate(448 249) scale(-1 -1)",
];

/** Books on two shelves: x, width, height, color, gold bands or not. */
const BOOKS = [0, 1].map((shelf) => {
	const roll = dice(shelf ? 31 : 19);
	const colors = [
		"#5c2321",
		"#2f4034",
		"#6b4a26",
		"#27303f",
		"#7a5a34",
		"#432a3a",
	];
	const out: {
		x: number;
		w: number;
		h: number;
		fill: string;
		bands: boolean;
	}[] = [];
	for (let x = 268; x < 456; ) {
		const w = Math.round(8 + roll() * 11);
		out.push({
			x,
			w,
			h: Math.round(62 + roll() * 24),
			fill: colors[Math.floor(roll() * colors.length)],
			bands: roll() > 0.35,
		});
		x += w + 1;
	}
	return out;
});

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

const Heart = ({
	x,
	y,
	s,
	className,
}: {
	x: number;
	y: number;
	s: number;
	className?: string;
}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<path
			className={className}
			d="M0 6C-10-1-7-9-2-8Q0-7 0-5Q0-7 2-8C7-9 10-1 0 6Z"
			fill="#ff7fa8"
		/>
	</g>
);

const Gear = ({
	x,
	y,
	r,
	teeth,
	className,
}: {
	x: number;
	y: number;
	r: number;
	teeth: number;
	className: string;
}) => (
	<g transform={`translate(${x} ${y})`}>
		<g className={`gear ${className}`}>
			<path d={gear(r, teeth)} fillRule="evenodd" />
			<circle r={r * 0.62} className="rim" />
			<circle r={r * 0.4} className="rim" />
		</g>
	</g>
);

export const AESTHETICS: Record<string, Art> = {
	nouveau: {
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
	},
	deco: {
		back: (
			<Sheet>
				<defs>
					<linearGradient id="sty-gilt" x2=".4" y2="1">
						<stop stopColor="#fbe7a8" />
						<stop offset=".5" stopColor="#c8963e" />
						<stop offset="1" stopColor="#f1d07c" />
					</linearGradient>
				</defs>
				<g className="fan" stroke="url(#sty-gilt)" fill="none">
					{Array.from({ length: 25 }, (_, i) => {
						const [x1, y1] = at(360, 236, 34, i * 7.5 - 90);
						const aside = Math.abs(Math.sin(((i * 7.5 - 90) * Math.PI) / 180));
						const room = (i < 12 ? 100 : 78) / (aside || 0.01);
						const [x2, y2] = at(
							360,
							236,
							Math.min(i % 2 ? 150 : 192, room),
							i * 7.5 - 90,
						);
						return (
							<path
								key={x1}
								pathLength={1}
								d={`M${x1} ${y1}L${x2} ${y2}`}
								strokeWidth={i % 2 ? 0.8 : 1.6}
							/>
						);
					})}
				</g>
				<g fill="none" stroke="url(#sty-gilt)" strokeWidth="1.6">
					<path d="M326 236a34 34 0 0 1 68 0M316 236a44 44 0 0 1 88 0" />
					<path d="M8 24H16V16H24V8H432V16H440V24H448V233H440V241H432V249H24V241H16V233H8Z" />
					<path
						d="M13 27H19V19H27V13H429V19H437V27H443V230H437V238H429V244H27V238H19V230H13Z"
						strokeWidth=".7"
					/>
				</g>
			</Sheet>
		),
	},
	midc: {
		back: (
			<Sheet>
				<path
					className="lean"
					d="M286 76C330 26 446 34 440 104S402 214 340 206S250 122 286 76Z"
					fill="#e9b44c"
				/>
				<path
					className="lean back"
					d="M262 214C282 180 330 226 372 214S444 172 452 200S396 252 340 246S244 244 262 214Z"
					fill="#2a8c82"
				/>
				<path
					d="M-10 226C34 206 80 246 132 236S210 262 150 268H-10Z"
					fill="#e9b44c"
				/>
				{[
					[262, 62, 17],
					[430, 214, 13],
					[232, 236, 10],
				].map(([x, y, r]) => (
					<g key={x} transform={`translate(${x} ${y})`}>
						<g
							className="atom"
							stroke="#3b2a20"
							strokeWidth="1.5"
							fill="#d9572b"
						>
							{Array.from({ length: 8 }, (_, i) => {
								const [px, py] = at(0, 0, i % 2 ? r * 0.7 : r, i * 45);
								return (
									<g key={`${px} ${py}`}>
										<path d={`M0 0L${px} ${py}`} />
										<circle cx={px} cy={py} r="2.2" stroke="none" />
									</g>
								);
							})}
						</g>
					</g>
				))}
			</Sheet>
		),
	},
	seventies: {
		back: (
			<Sheet>
				{["#7a3b1f", "#c9431f", "#ec7f26", "#f4b63c", "#f6e3bd"].map(
					(ink, i) => {
						const r = 98 - i * 15;
						return (
							<path
								key={ink}
								className="stripe"
								d={`M${356 - r} 270V128A${r} ${r} 0 0 1 ${356 + r} 128V270Z`}
								fill={ink}
							/>
						);
					},
				)}
			</Sheet>
		),
	},
	vict: {
		back: (
			<Sheet>
				<defs>
					<pattern
						id="sty-damask"
						width="30"
						height="38"
						patternUnits="userSpaceOnUse"
					>
						<path
							d="M15 3Q21 11 15 18Q9 11 15 3ZM15 18Q25 17 24 26Q18 27 15 18Q12 27 6 26Q5 17 15 18ZM15 26V35M0 0Q3 6 0 11M30 0Q27 6 30 11"
							fill="#7b1e2b"
							stroke="#7b1e2b"
							strokeWidth=".6"
						/>
					</pattern>
				</defs>
				<path d="M0 0H456V257H0Z" fill="url(#sty-damask)" opacity=".1" />
				<g fill="none" stroke="#6a1522">
					<path
						d="M44 8H412M44 249H412M8 44V213M448 44V213"
						strokeWidth="2.6"
					/>
					<path
						d="M44 13H412M44 244H412M13 44V213M443 44V213"
						strokeWidth=".8"
					/>
					{CORNERS.map((place) => (
						<path key={place} d={CORNER} transform={place} strokeWidth="1.7" />
					))}
				</g>
				<ellipse cx="358" cy="134" rx="72" ry="92" fill="#f8efdb" />
				<ellipse
					cx="358"
					cy="134"
					rx="72"
					ry="92"
					fill="none"
					stroke="#6a1522"
					strokeWidth="2.4"
				/>
				<ellipse
					className="beads"
					cx="358"
					cy="134"
					rx="78"
					ry="98"
					fill="none"
					stroke="#6a1522"
					strokeWidth="5"
					strokeLinecap="round"
					strokeDasharray="0 9.3"
				/>
				<path
					d="M300 188Q330 178 358 186T417 182M306 196Q336 187 362 195T411 192M314 205Q340 197 364 204T403 202M326 214Q346 208 366 213T391 212"
					fill="none"
					stroke="#2b1a14"
					strokeWidth=".9"
				/>
			</Sheet>
		),
		kite: (
			<Kite>
				<defs>
					{[
						["a", 45, 2.4, 1],
						["b", -45, 3.4, 0.8],
					].map(([name, turn, gap, ink]) => (
						<pattern
							key={name}
							id={`sty-etch-${name}`}
							width={gap}
							height="6"
							patternUnits="userSpaceOnUse"
							patternTransform={`rotate(${turn})`}
						>
							<path d="M0 0H9V6H0Z" fill="#f8efdb" />
							<path d="M.5 0V6" stroke="#2b1a14" strokeWidth={ink} />
						</pattern>
					))}
				</defs>
			</Kite>
		),
	},
	ukiyo: {
		back: (
			<Sheet>
				<defs>
					<linearGradient id="sty-bokashi" x2="0" y2="1">
						<stop stopColor="#2d4a7c" />
						<stop offset=".2" stopColor="#8fa9b8" />
						<stop offset=".42" stopColor="#efe2c4" />
					</linearGradient>
				</defs>
				<path d="M0 0H456V257H0Z" fill="url(#sty-bokashi)" />
				<circle cx="312" cy="112" r="34" fill="#c93a2b" />
				<g stroke="#1d2b4f" strokeWidth="2" strokeLinejoin="round">
					<path d="M190 214L256 162Q264 156 272 162L346 214Z" fill="#7f97ad" />
					<path
						d="M242 173L256 162Q264 156 272 162L287 173L278 171L271 178L264 171L256 178L250 171Z"
						fill="#fbf5e4"
					/>
					<g className="wave">
						<path
							d="M-20 214Q30 196 66 216T150 212T232 216T312 206Q366 204 386 166Q400 138 440 138Q470 140 480 150V270H-20Z"
							fill="#3f6b9c"
						/>
						<path
							d="M386 166Q400 138 440 138Q462 139 476 148Q462 146 456 152Q448 147 441 154Q432 150 427 159Q418 156 414 166Q405 165 402 176Q394 176 392 186Q384 188 376 192Q383 180 386 166Z"
							fill="#fbf5e4"
						/>
					</g>
					<g className="wave back">
						<path
							d="M-20 236Q10 214 40 232Q60 244 84 230Q112 216 140 234Q162 246 190 232Q222 216 252 234Q276 246 306 230Q338 214 366 232Q390 244 416 228Q444 216 480 232V270H-20Z"
							fill="#1f3f73"
						/>
						<path
							d="M-20 243Q10 221 40 239Q60 251 84 237Q112 223 140 241Q162 253 190 239Q222 223 252 241Q276 253 306 237Q338 221 366 239Q390 251 416 235Q444 223 480 239"
							fill="none"
							stroke="#fbf5e4"
							strokeWidth="2.4"
						/>
					</g>
				</g>
			</Sheet>
		),
		front: (
			<>
				<svg className="seal" viewBox="0 0 24 36" aria-hidden="true">
					<path d="M1 2Q12 0 23 1.500V34.500Q12 36 1 34.500Z" fill="#c93a2b" />
					<path
						d="M12 5L18 11L12 20L6 11ZM12 5V20M6 11H18M12 20Q16 23 12 26T12 32"
						fill="none"
						stroke="#fbf5e4"
						strokeWidth="1.6"
					/>
				</svg>
				<i className="noise" />
			</>
		),
	},
	goth: {
		back: (
			<Sheet>
				<defs>
					<radialGradient id="sty-moon">
						<stop stopColor="#e8dcd2" />
						<stop offset=".3" stopColor="#b1445a" />
						<stop offset="1" stopColor="#2a0a18" />
					</radialGradient>
				</defs>
				<path
					d="M276 257V130Q282 58 360 18Q438 58 444 130V257Z"
					fill="url(#sty-moon)"
				/>
				<circle className="moon" cx="360" cy="112" r="40" fill="#efe4d6" />
				<g fill="none" stroke="#08060a" strokeWidth="5">
					<path
						d="M276 257V130Q282 58 360 18Q438 58 444 130V257"
						strokeWidth="10"
					/>
					<path
						d="M318 257V170Q320 140 339 124Q358 140 360 170V257M360 170Q362 140 381 124Q400 140 402 170V257"
						strokeWidth="3.4"
					/>
					<path
						d="M276 150Q280 128 297 118Q314 128 318 170M444 150Q440 128 423 118Q406 128 402 170"
						strokeWidth="3.4"
					/>
				</g>
				<path
					d="M276 257V130Q282 58 360 18Q438 58 444 130V257"
					fill="none"
					stroke="#5a4650"
					strokeWidth="1.2"
				/>
				<g fill="#b8364a">
					<path
						className="bat"
						d="M286 62q6-6 9 0q2-3 4 0q3-6 9 0q-5 0-7 5q-4-3-8 0q-2-5-7-5Z"
					/>
					<path
						className="bat back"
						d="M416 76q5-5 7 0q2-2 3 0q2-5 7 0q-4 0-5 4q-4-2-7 0q-1-4-5-4Z"
					/>
				</g>
			</Sheet>
		),
		front: <div className="fog" />,
	},
	kawaii: {
		back: (
			<Sheet>
				<circle cx="360" cy="136" r="92" fill="#fff" opacity=".6" />
				<path
					d="M-10 240q12-18 30-10q10-18 32-8q16-14 32 2q20-10 32 8q18-8 28 8q20-10 34 6q22-12 38 4q20-14 40 0q18-14 38-2q18-14 36 0q20-12 36 2q18-12 34 2q20-10 34 4q18-8 30 8V270H-10Z"
					fill="#fff"
				/>
				<Heart x={286} y={72} s={1.5} className="pop" />
				<Heart x={440} y={104} s={1} className="pop back" />
				<g fill="#ffd45e">
					<path
						className="pop back"
						d="M430 176l3 7 7 .6-5.4 5 1.7 7.4-6.3-4-6.3 4 1.7-7.4-5.4-5 7-.600Z"
					/>
					<path
						className="pop"
						d="M264 156l2.4 5.6 5.6.5-4.3 4 1.3 5.9-5-3.2-5 3.2 1.3-5.9-4.3-4 5.6-.500Z"
					/>
				</g>
			</Sheet>
		),
		kite: (
			<svg className="k" viewBox="0 0 172 206" aria-hidden="true">
				<g transform={POSE}>
					<KiteShape />
					<g className="face" transform="translate(0 -4)">
						<circle cx="-13" cy="0" r="4.6" fill="#5b3a4a" />
						<circle cx="13" cy="0" r="4.6" fill="#5b3a4a" />
						<circle cx="-11.5" cy="-1.6" r="1.6" fill="#fff" />
						<circle cx="14.5" cy="-1.6" r="1.6" fill="#fff" />
						<path
							d="M-5 4Q-2.5 9 0 4Q2.5 9 5 4"
							fill="none"
							stroke="#5b3a4a"
							strokeWidth="2"
							strokeLinecap="round"
						/>
						<ellipse cx="-21" cy="7" rx="4.6" ry="2.8" fill="#ff7fa8" />
						<ellipse cx="21" cy="7" rx="4.6" ry="2.8" fill="#ff7fa8" />
					</g>
				</g>
			</svg>
		),
	},
	cottage: {
		back: (
			<Sheet>
				<defs>
					<pattern
						id="sty-gingham"
						width="16"
						height="16"
						patternUnits="userSpaceOnUse"
						patternTransform="rotate(14)"
					>
						<path d="M0 0H16V16H0Z" fill="#fffaf0" />
						<path d="M0 0H8V16H0ZM0 0H16V8H0Z" fill="#d98c8c" opacity=".55" />
					</pattern>
				</defs>
				<circle cx="358" cy="120" r="86" fill="#fbe3a6" />
				<path d="M150 257Q240 196 330 214T456 190V257Z" fill="#b9c795" />
				<path d="M-10 244Q120 214 260 238T466 222V270H-10Z" fill="#8ba36b" />
				<g stroke="#5f7a48" strokeWidth="1.6" fill="none">
					<path d="M276 246V218M296 250V212M318 250V224M404 250V214M424 250V200M444 250V220M20 256V236M40 257V242M236 252V230" />
				</g>
				{(
					[
						[276, 216, 9, "#fff"],
						[296, 210, 11, "#e79aa0"],
						[318, 222, 8, "#fff"],
						[404, 212, 10, "#fff"],
						[424, 198, 12, "#e79aa0"],
						[444, 218, 9, "#b9a3d6"],
						[20, 236, 8, "#e79aa0"],
						[40, 242, 7, "#fff"],
						[236, 230, 8, "#b9a3d6"],
					] as const
				).map(([x, y, r, fill], i) => (
					<Flower
						key={x}
						x={x}
						y={y}
						r={r}
						fill={fill}
						heart="#e9b949"
						className={i % 2 ? "nod" : "nod back"}
					/>
				))}
			</Sheet>
		),
		front: <i className="linen" />,
	},
	academia: {
		back: (
			<>
				<Sheet>
					<path d="M262 0H456V257H262Z" fill="#1b120c" />
					{BOOKS.map((books, shelf) => {
						const floor = shelf ? 246 : 124;
						return (
							<g key={floor}>
								{books.map(({ x, w, h, fill, bands }) => (
									<g key={x}>
										<path d={`M${x} ${floor}v${-h}h${w}v${h}Z`} fill={fill} />
										<path
											d={`M${x + 1.5} ${floor}v${-h}`}
											stroke="#fff"
											opacity=".12"
											strokeWidth="1.5"
										/>
										{bands ? (
											<path
												d={`M${x} ${floor - h + 9}h${w}M${x} ${floor - h + 13}h${w}M${x} ${floor - 12}h${w}`}
												stroke="#c79a4e"
												strokeWidth="1.2"
											/>
										) : null}
									</g>
								))}
								<path d={`M262 ${floor}H456v8H262Z`} fill="#54361f" />
							</g>
						);
					})}
					<path d="M256 0H264V257H256Z" fill="#54361f" />
				</Sheet>
				<i className="card" />
			</>
		),
		front: <div className="glow" />,
	},
	boho: {
		back: (
			<Sheet>
				<g className="rug">
					<path d="M286 40H440V222H286Z" fill="#c8643f" />
					<path d="M286 52H440V62H286ZM286 200H440V210H286Z" fill="#f3e3cf" />
					<path d="M286 66H440V84H286ZM286 178H440V196H286Z" fill="#7d8f69" />
					<path
						d={`M${Array.from({ length: 15 }, (_, i) => `${286 + i * 11} ${i % 2 ? 68 : 82}`).join("L")}M${Array.from({ length: 15 }, (_, i) => `${286 + i * 11} ${i % 2 ? 180 : 194}`).join("L")}`}
						fill="none"
						stroke="#f3e3cf"
						strokeWidth="2.6"
					/>
					{[0, 1, 2, 3].map((i) => (
						<path
							key={i}
							d={`M${305.5 + i * 38.5} 92l19 39l-19 39l-19-39Z`}
							fill={i % 2 ? "#e3a857" : "#8c3b25"}
						/>
					))}
					{[0, 1, 2, 3].map((i) => (
						<path
							key={i}
							d={`M${305.5 + i * 38.5} 110l10 21l-10 21l-10-21Z`}
							fill="#f3e3cf"
						/>
					))}
					<path
						d={Array.from(
							{ length: 26 },
							(_, i) =>
								`M${289 + i * 6} 222v${i % 2 ? 13 : 16}M${289 + i * 6} 40v-7`,
						).join("")}
						stroke="#a9512f"
						strokeWidth="2"
					/>
				</g>
				<g
					className="sunny"
					fill="none"
					stroke="#c8643f"
					strokeWidth="2"
					strokeLinecap="round"
				>
					<circle cx="236" cy="54" r="7" fill="#e3a857" />
					<path
						d={Array.from({ length: 12 }, (_, i) => {
							const [a, b] = at(236, 54, 11, i * 30);
							const [c, d] = at(236, 54, i % 2 ? 15 : 18, i * 30);
							return `M${a} ${b}L${c} ${d}`;
						}).join("")}
					/>
				</g>
				<path
					d="M266 257Q262 222 246 206M264 240Q252 236 246 226M264 232Q272 224 272 212M258 218Q258 206 264 200"
					fill="none"
					stroke="#7d8f69"
					strokeWidth="3"
					strokeLinecap="round"
				/>
			</Sheet>
		),
		kite: (
			<Kite>
				<defs>
					<pattern
						id="sty-weave"
						width="12"
						height="12"
						patternUnits="userSpaceOnUse"
					>
						<path d="M0 0H12V12H0Z" fill="#fff6e8" />
						<path
							d="M0 4L3 0L6 4L9 0L12 4M0 10H12"
							fill="none"
							stroke="#8c3b25"
							strokeWidth="1.8"
						/>
					</pattern>
				</defs>
			</Kite>
		),
	},
	wabi: {
		back: (
			<>
				<svg className="none" aria-hidden="true">
					<filter id="sty-dry" x="-10%" y="-10%" width="120%" height="120%">
						<feTurbulence
							type="fractalNoise"
							baseFrequency=".035 .3"
							numOctaves="3"
							seed="2"
							result="n"
						/>
						<feDisplacementMap in="SourceGraphic" in2="n" scale="11" />
					</filter>
				</svg>
				<Sheet>
					<g
						filter="url(#sty-dry)"
						fill="none"
						stroke="#5a5046"
						strokeLinecap="round"
					>
						<path
							className="enso"
							pathLength={1}
							d="M330 216A90 90 0 1 1 398 209"
							strokeWidth="11"
						/>
						<path
							className="enso"
							pathLength={1}
							d="M334 210A84 84 0 1 1 392 204"
							strokeWidth="3"
							opacity=".6"
						/>
					</g>
				</Sheet>
			</>
		),
		kite: (
			<svg className="k" viewBox="0 0 172 206" aria-hidden="true">
				<g transform={POSE}>
					<path className="k-tail" d={TAIL} />
					{BOWS.map((y) => (
						<path
							key={y}
							className="k-bow"
							d={BOW}
							transform={`translate(0 ${y})`}
						/>
					))}
					{PANELS.map((d, i) => (
						<path key={d} className={`k${i + 1}`} d={d} />
					))}
					<path
						className="gold"
						d="M-22 -40L-14 -26L-20 -14L-6 -4L-12 14L2 26L-3 46M-14 -26L4 -30L10 -18L30 -12M-6 -4L12 4L18 18M10 -18L14 -38"
					/>
				</g>
			</svg>
		),
		front: <i className="noise" />,
	},
	steam: {
		back: (
			<Sheet>
				<defs>
					<linearGradient id="sty-brass" x2=".5" y2="1">
						<stop stopColor="#f6d98b" />
						<stop offset=".5" stopColor="#b57b2c" />
						<stop offset="1" stopColor="#6e4313" />
					</linearGradient>
					<linearGradient id="sty-copper" x2="0" y2="1">
						<stop stopColor="#7a3414" />
						<stop offset=".35" stopColor="#f0a274" />
						<stop offset="1" stopColor="#5e240c" />
					</linearGradient>
				</defs>
				<path d="M0 240H456V252H0Z" fill="url(#sty-copper)" />
				<path
					d="M60 236h10v20h-10ZM246 236h10v20h-10ZM420 236h10v20h-10Z"
					fill="url(#sty-brass)"
				/>
				<g fill="url(#sty-brass)">
					<Gear x={362} y={132} r={88} teeth={24} className="slow" />
					<Gear x={278} y={212} r={34} teeth={11} className="back" />
					<Gear x={440} y={222} r={38} teeth={12} className="back" />
					<Gear x={284} y={56} r={20} teeth={8} className="" />
				</g>
				<circle cx="362" cy="132" r="62" fill="#20130a" opacity=".85" />
				<g transform="translate(432 74)">
					<circle r="19" fill="url(#sty-brass)" />
					<circle r="14.5" fill="#f3e6c6" />
					<path
						d="M-10 4L-7.5 3M-8-7L-6-5M0-11V-8M8-7L6-5M10 4L7.5 3"
						stroke="#3a2210"
						strokeWidth="1.4"
					/>
					<path
						className="needle"
						d="M0 3V-9"
						stroke="#a3271a"
						strokeWidth="1.8"
					/>
					<circle r="2" fill="#3a2210" />
				</g>
			</Sheet>
		),
		front: (
			<>
				<i className="puff" />
				<i className="puff late" />
			</>
		),
	},
	grunge: {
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
	},
};
