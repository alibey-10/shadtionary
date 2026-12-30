import { type Art, at, Sheet } from "../../style-parts";

/** A wire grid that is sucked in around a point. */
const BENT = (() => {
	const pull = (x: number, y: number) => {
		const dx = x - 362;
		const dy = y - 128;
		const far = Math.hypot(dx, dy);
		const k = 1 + 0.95 * Math.exp(-((far / 78) ** 2));
		const turn = 0.9 * Math.exp(-((far / 90) ** 2));
		const [c, s] = [Math.cos(turn), Math.sin(turn)];
		return `${(362 + (dx * c - dy * s) * k).toFixed(1)} ${(128 + (dx * s + dy * c) * k).toFixed(1)}`;
	};
	let d = "";
	for (let x = 270; x <= 500; x += 13)
		d += `M${Array.from({ length: 34 }, (_, i) => pull(x, i * 7 + 45)).join("L")}`;
	for (let y = 45; y <= 280; y += 13)
		d += `M${Array.from({ length: 34 }, (_, i) => pull(270 + i * 6.4, y)).join("L")}`;
	return d;
})();

/** A star of long thin thorns. */
const thorns = (r: number, points: number, waist: number) =>
	`M${Array.from({ length: points }, (_, i) => {
		const a = (i * 360) / points;
		const [x1, y1] = at(0, 0, i % 2 ? r * 0.55 : r, a);
		const [x2, y2] = at(0, 0, waist, a + 180 / points);
		const [x3, y3] = at(0, 0, i % 2 ? r : r * 0.55, a + 360 / points);
		return `${i ? "" : `${x1} ${y1}`}Q${x2} ${y2} ${x3} ${y3}`;
	}).join("")}Z`;

export const art: Art = {
	back: (
		<Sheet>
			<defs>
				<linearGradient id="sty-steel" x2=".3" y2="1">
					<stop stopColor="#fff" />
					<stop offset=".34" stopColor="#8d96a3" />
					<stop offset=".46" stopColor="#15181d" />
					<stop offset=".52" stopColor="#f4f7fb" />
					<stop offset=".74" stopColor="#6d7682" />
					<stop offset="1" stopColor="#e9edf3" />
				</linearGradient>
			</defs>
			<path className="bent" d={BENT} />
			<g transform="translate(368 134)">
				<path
					className="thorn"
					d={thorns(100, 8, 16)}
					fill="url(#sty-steel)"
					stroke="#0a0b08"
					strokeWidth="1.5"
				/>
			</g>
			<g transform="translate(262 226)">
				<path d={thorns(17, 4, 2)} fill="#c8ff00" />
			</g>
		</Sheet>
	),
	front: (
		<>
			<span className="mark m1">140 BPM</span>
			<span className="mark m2">23:00 / 06:00</span>
			<i className="code" />
		</>
	),
};
