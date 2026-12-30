import { Kite } from "../../style-kite";
import { type Art, Sheet } from "../../style-parts";

/** Height lines of a map: rings that are bent the same way, inside each other. */
const contours = (x: number, y: number, r: number, seed: number) =>
	Array.from({ length: Math.floor(r / 11) }, (_, i) => {
		const size = r - i * 11;
		const points = Array.from({ length: 40 }, (_, j) => {
			const a = (j / 40) * Math.PI * 2;
			const bend =
				1 +
				0.16 * Math.sin(a * 2 + seed) +
				0.09 * Math.sin(a * 3 + seed * 2.3 + i * 0.12) +
				0.04 * Math.sin(a * 5 + seed);
			return `${(x + Math.cos(a) * size * bend * 1.3).toFixed(0)} ${(y + Math.sin(a) * size * bend).toFixed(0)}`;
		});
		return `M${points.join("L")}Z`;
	}).join("");

export const art: Art = {
	back: (
		<Sheet>
			<path
				d={contours(330, 200, 150, 1) + contours(60, 20, 100, 4)}
				fill="none"
				stroke="#b9cc8f"
				strokeOpacity=".16"
				strokeWidth=".8"
			/>
			<g stroke="#b9cc8f" fill="none" strokeWidth="1">
				<path d="M8 20V8H20M436 8H448V20M448 237V249H436M20 249H8V237" />
				<path d="M446 60V222M10 60V222" strokeOpacity=".35" />
				<path
					d={Array.from(
						{ length: 28 },
						(_, i) => `M446 ${60 + i * 6}h${i % 4 ? -4 : -8}`,
					).join("")}
					strokeOpacity=".7"
				/>
			</g>
			<path className="level" d="M436 0L428 -4V4Z" fill="#ffb020" />
			{/* Radar */}
			<g transform="translate(290 214)">
				<circle r="26" fill="#10160c" stroke="#b9cc8f" strokeWidth="1" />
				<path
					d="M0 -26V26M-26 0H26M17 0A17 17 0 1 1 -17 0A17 17 0 1 1 17 0M8 0A8 8 0 1 1 -8 0A8 8 0 1 1 8 0"
					fill="none"
					stroke="#b9cc8f"
					strokeOpacity=".4"
					strokeWidth=".7"
				/>
				<path
					className="sweep"
					d="M0 0L0 -26A26 26 0 0 1 22.500 -13Z"
					fill="#b9cc8f"
					fillOpacity=".5"
				/>
				<circle className="blip" cx="11" cy="-12" r="2.4" fill="#ffb020" />
			</g>
		</Sheet>
	),
	kite: (
		<>
			<Kite />
			<svg className="aim" viewBox="0 0 172 206" aria-hidden="true">
				<g className="lock">
					<path d="M30 26V8H48M148 8H166V26M166 128V146H148M48 146H30V128" />
					<path d="M98 3V14M98 140V151M20 77H40M156 77H168" />
				</g>
				<circle cx="98" cy="77" r="30" />
				<circle cx="98" cy="77" r="2" className="dot" />
				<path d="M98 57V71M98 83V97M78 77H92M104 77H118" />
			</svg>
			<span className="read r1">TGT 01 LOCK</span>
			<span className="read r2">ALT 124 M</span>
			<span className="read r3">RNG 0.38 KM</span>
		</>
	),
};
