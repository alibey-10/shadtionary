import { Kite } from "../../style-kite";
import { type Art, at, Sheet } from "../../style-parts";

/** The marks around the dial; every fifth is longer. */
const MARKS = Array.from({ length: 60 }, (_, i) => {
	const [x1, y1] = at(0, 0, i % 5 ? 77.5 : 74.5, i * 6);
	const [x2, y2] = at(0, 0, 81, i * 6);
	return `M${x1} ${y1}L${x2} ${y2}`;
});

export const art: Art = {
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
};
