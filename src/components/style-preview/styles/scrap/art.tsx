import { BOW, EDGE, PANELS } from "../../style-kite";
import { type Art, Beach, Flower, Sheet } from "../../style-parts";

/** Where the kite was stuck: partly on the photo, partly off it. */
const PLACE = "translate(131 95) rotate(16) scale(.8)";
const TAIL = "M0 60Q14 72 0 84T-4 104";

/** Which corner of the photo each paper holder sits on, and its turn. */
const HOLDERS = ["tl", "tr", "br", "bl"];

export const art: Art = {
	back: (
		<Sheet>
			{/* The holes that hold the page in its album. */}
			{[46, 128, 210].map((y) => (
				<g key={y} transform={`translate(9 ${y})`}>
					<circle className="ring" r="5.600" />
					<circle className="hole" r="3" />
				</g>
			))}
			<g
				className="postmark"
				transform="translate(246 231) rotate(-12) scale(.9)"
			>
				<circle r="19" />
				<circle r="13.500" />
				<path d="M17 -8Q24 -12 31 -8T45 -8M18 -2Q25 -6 32 -2T46 -2M18 4Q25 0 32 4T46 4M17 10Q24 6 31 10T45 10" />
				<text y="-1">SAT</text>
				<text y="7">14 kt</text>
			</g>
		</Sheet>
	),
	kite: (
		<>
			<i className="mat plain" />
			<i className="mat gingham" />
			<div className="photo">
				<div className="print">
					<Beach />
				</div>
				<span className="caption">first try!</span>
				{HOLDERS.map((corner) => (
					<i key={corner} className={`holder ${corner}`} />
				))}
			</div>
			<i className="washi dots" />
			<i className="washi stripes" />
			<div className="ticket">
				<b>ADMIT ONE</b>
				<span>north beach</span>
			</div>
			<svg className="bits" viewBox="0 0 206 257" aria-hidden="true">
				{/* A pressed daisy and its stem, held by a strip of tape. */}
				<g className="pressed">
					<path className="stem" d="M33 236Q38 206 30 176" />
					<path
						className="leaf"
						d="M35 216Q22 212 18 200Q32 200 35 216ZM36 206Q46 198 48 187Q36 190 36 206Z"
					/>
					<Flower
						x={29}
						y={172}
						r={17}
						petals={11}
						fill="#fffaf0"
						heart="#e0a52e"
					/>
				</g>
				<path className="strip" d="M24 222L45 218L46.500 226L25.500 230Z" />

				{/* Twine from the kite, twice around a wooden button. */}
				<path
					className="twine"
					d="M130 98C146 134 196 152 190 188C188 204 178 210 172 216"
				/>
				<path
					className="twine twist"
					d="M130 98C146 134 196 152 190 188C188 204 178 210 172 216"
				/>
				<g className="button" transform="translate(170 220)">
					<circle r="10" fill="#b9824f" />
					<circle r="7" fill="#cf9b67" />
					{[-2.4, 2.4].flatMap((x) =>
						[-2.4, 2.4].map((y) => (
							<circle
								key={`${x} ${y}`}
								cx={x}
								cy={y}
								r="1.200"
								fill="#5d3a1d"
							/>
						)),
					)}
					<path d="M-2.400 -2.400L2.400 2.400M2.400 -2.400L-2.400 2.400" />
				</g>
			</svg>
			<svg className="k" viewBox="0 0 206 257" aria-hidden="true">
				<defs>
					<pattern
						id="sty-scrap-dots"
						width="9"
						height="9"
						patternUnits="userSpaceOnUse"
					>
						<path d="M0 0H9V9H0Z" fill="#e4604e" />
						<circle cx="2.300" cy="2.300" r="1.300" fill="#fff4e3" />
						<circle cx="6.800" cy="6.800" r="1.300" fill="#fff4e3" />
					</pattern>
					<pattern
						id="sty-scrap-lines"
						width="7"
						height="7"
						patternUnits="userSpaceOnUse"
						patternTransform="rotate(45)"
					>
						<path d="M0 0H7V7H0Z" fill="#fff4e3" />
						<path d="M0 0H2.800V7H0Z" fill="#3f8f8b" />
					</pattern>
				</defs>
				<g transform={PLACE}>
					{/* Cut out with a white edge, as stickers are. */}
					<g className="cutout">
						<path d={EDGE} />
						<path d={TAIL} />
						<path d={BOW} transform="translate(0 84) rotate(-18)" />
						<path d={BOW} transform="translate(-4 104) rotate(14)" />
					</g>
					<path className="k-tail" d={TAIL} />
					{PANELS.map((d, i) => (
						<path key={d} className={`k${i + 1}`} d={d} />
					))}
					<path className="stitches" d="M0 -58V54M-41 -14H41" />
					<path
						className="k-bow"
						d={BOW}
						transform="translate(0 84) rotate(-18)"
					/>
					<path
						className="k-bow"
						d={BOW}
						transform="translate(-4 104) rotate(14)"
					/>
				</g>
			</svg>
		</>
	),
	front: (
		<Sheet>
			<g className="puffy">
				<path
					d="M0 -11L3.300 -3.800L11 -3L5.200 2.200L6.900 10L0 6L-6.900 10L-5.200 2.200L-11 -3L-3.300 -3.800Z"
					transform="translate(434 70) rotate(12)"
					fill="#f0b73a"
				/>
				<path
					d="M0 8C-13 -1 -8 -10 -2.500 -8Q-.5 -7.300 0 -5Q.5 -7.300 2.500 -8C8 -10 13 -1 0 8Z"
					transform="translate(238 130) rotate(-14)"
					fill="#e4604e"
				/>
			</g>
			{/* An arrow in the same pen as the words. */}
			<path
				className="pen"
				d="M226 92Q248 76 274 84M274 84L266 79.500M274 84L267.500 89.500"
			/>
		</Sheet>
	),
};
