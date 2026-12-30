import { kiteAt, POSE } from "../../style-kite";
import { type Art, dice, type Mark, paint, Sheet } from "../../style-parts";

const HARBOR = (() => {
	const roll = dice(37);
	const marks: Mark[] = [];
	const pick = (inks: string[]) => inks[Math.floor(roll() * inks.length)];
	for (let y = -2; y < 262; y += 5.6)
		for (let x = -8; x < 460; x += 9.5) {
			const [px, py] = [x + roll() * 7, y + roll() * 5];
			const calm = px < 250 + roll() * 26 || py < 33 + roll() * 9;
			const sun = Math.hypot(px - 304, py - 76);
			const glow = Math.abs(px - 304) < 7 + (py - 176) * 0.24 + roll() * 9;
			const long = 6 + roll() * 6;
			if (calm)
				marks.push({
					x: px,
					y: py,
					long: long + 5,
					lean: -0.25 + roll() * 0.3,
					ink: pick(
						py > 196 && px < 262
							? ["#c9d3ec", "#d5dcf1", "#dfd9ee", "#c3d6e8"]
							: ["#e4e0f2", "#efe3ea", "#dbe4f3", "#f5e6dc", "#e9e4f4"],
					),
				});
			else if (sun < 15)
				marks.push({
					x: px,
					y: py,
					long: 6,
					lean: 0.6,
					ink: pick(["#ff7a2f", "#ff9440", "#ffab52"]),
				});
			else if (py < 168)
				marks.push({
					x: px,
					y: py,
					long,
					lean: -0.5 + roll() * 0.5,
					ink: pick(
						sun < 48
							? ["#ffc48a", "#ffd9a8", "#f7b7a0", "#f3c7c0"]
							: py < 70
								? ["#8fa3dc", "#a9b4e6", "#b8a6dc", "#9fc0e8"]
								: ["#b9b2e2", "#d6b9d8", "#a7bfe6", "#ecc6c6", "#c8d3ee"],
					),
				});
			else
				marks.push({
					x: px,
					y: py,
					long: long + 2,
					lean: -0.08 + roll() * 0.16,
					ink:
						glow && roll() > 0.35
							? pick(["#ff9440", "#ffb867", "#ff7a2f"])
							: pick([
									"#4d6fb5",
									"#3f8fb0",
									"#6a63b0",
									"#7fb0cf",
									"#5a86c4",
									"#2f6f8f",
								]),
				});
		}
	// Far masts and a small boat.
	for (const [x, y] of [
		[286, 166],
		[330, 168],
		[430, 164],
		[444, 167],
	])
		for (let i = 0; i < 5; i++)
			marks.push({
				x: x + roll() * 3,
				y: y - i * 6,
				long: 5,
				lean: 1.5,
				ink: "#6a5f9c",
			});
	for (let i = 0; i < 9; i++)
		marks.push({
			x: 402 + i * 3,
			y: 208 + roll() * 4,
			long: 7,
			lean: 0.1,
			ink: "#2b2f63",
		});
	return paint(marks);
})();

const KITE_INKS = [
	["#e8452c", "#f4683a", "#d23a4a", "#ff8a4a"],
	["#ffd45c", "#ffe48f", "#f7b63a", "#fff0bd"],
	["#ffcf4f", "#f3a93a", "#ffe07e", "#f0c4a0"],
	["#c93046", "#e8452c", "#9c2f6a", "#f06a3e"],
	["#3a3f8c", "#5a4fa8"],
];

const KITE_STROKES = (() => {
	const roll = dice(43);
	const marks: Mark[] = [];
	for (let y = 0; y < 206; y += 4)
		for (let x = 40; x < 160; x += 5.4) {
			const [px, py] = [x + roll() * 4, y + roll() * 3];
			const on = kiteAt(px, py);
			if (!on || (on < 5 && !kiteAt(px + 3, py + 3))) continue;
			const inks = KITE_INKS[on - 1];
			marks.push({
				x: px,
				y: py,
				ink: inks[Math.floor(roll() * inks.length)],
				long: on === 5 ? 3 : 6,
				lean: on % 2 ? 1.05 + roll() * 0.4 : 0.2 + roll() * 0.4,
			});
		}
	return paint(marks);
})();

export const art: Art = {
	back: (
		<Sheet className="sheet brushed">
			{HARBOR.map(([ink, d], i) => (
				<path
					key={ink}
					className={i % 3 ? undefined : "shimmer"}
					d={d}
					stroke={ink}
				/>
			))}
		</Sheet>
	),
	kite: (
		<svg className="k brushed" viewBox="0 0 172 206" aria-hidden="true">
			{KITE_STROKES.map(([ink, d]) => (
				<path key={ink} d={d} stroke={ink} />
			))}
			<g transform={POSE}>
				<path
					d="M0 -62V58M-44 -14H44"
					stroke="#5a2f6a"
					strokeWidth="1.600"
					strokeDasharray="9 2"
				/>
			</g>
		</svg>
	),
};
