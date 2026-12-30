import { kiteAt } from "../../style-kite";
import { type Art, dice, type Mark, paint, Sheet } from "../../style-parts";

const RIVERSIDE = (() => {
	const roll = dice(61);
	const marks: Mark[] = [];
	const pick = (inks: string[]) => inks[Math.floor(roll() * inks.length)];
	for (let y = 0; y < 262; y += 5)
		for (let x = 0; x < 462; x += 5) {
			const [px, py] = [x + roll() * 3.4 - 1.7, y + roll() * 3.4 - 1.7];
			const quiet = px < 262 + Math.sin(py / 30) * 5;
			// The painter's border of dots, in the opposite colors.
			const rim = px < 7 || px > 449 || py < 5 || py > 251;
			const tree =
				Math.hypot((px - 428) / 1.1, py - 118) < 32 ||
				Math.hypot(px - 446, py - 90) < 24;
			const bank = 214 + (px - 262) * -0.12 + Math.sin(px / 18) * 2;
			let inks: string[];
			if (rim) inks = ["#2f4fa8", "#e8742c", "#24408c", "#5b3f9c"];
			else if (quiet) {
				if ((Math.round(x / 5) + Math.round(y / 5)) % 2) continue;
				inks = ["#fbe6b8", "#f7dcc0", "#e3e8e6", "#fdedc9", "#efe3ee"];
			} else if (tree)
				inks = ["#2f8a4a", "#1f6b4a", "#5fae4a", "#2f5fa0", "#e8a63a"];
			else if (py > bank)
				inks = [
					"#7fbf4a",
					"#a8d05a",
					"#4f9e4a",
					"#f2c53d",
					"#3f8f6a",
					"#ef8a3c",
				];
			else if (py > 160)
				inks = [
					"#3f7fc4",
					"#5fa3dc",
					"#2f5fae",
					"#8fc4e8",
					"#f4b268",
					"#6f6fc0",
				];
			else if (py > 153) inks = ["#5f9e6a", "#7a7fc0", "#4f8a5a"];
			else
				inks =
					py < 70
						? ["#8fc0ea", "#a9d2f0", "#6fa8de", "#f6cfa8", "#b6b4e4"]
						: ["#b9dcf2", "#d6e8f0", "#fbdcae", "#a3c9ec", "#f7c9b4"];
			marks.push({ x: px, y: py, ink: pick(inks), long: 0, lean: 0 });
		}
	return paint(marks);
})();

const KITE_DOTS = (() => {
	const roll = dice(71);
	const marks: Mark[] = [];
	const inks = [
		["#e23b2e", "#f0603a", "#d12a5a", "#ff9a3c"],
		["#ffd23f", "#ffe27a", "#ffb52e", "#fff3c4"],
		["#ffd23f", "#ffc02e", "#ffe99a", "#ff9a3c"],
		["#d12f2e", "#b52a5c", "#ef5a34", "#7a3fa0"],
		["#24307c", "#3a3f9c"],
	];
	for (let y = 0; y < 206; y += 3.7)
		for (let x = 40; x < 160; x += 3.7) {
			const [px, py] = [x + roll() * 1.4, y + roll() * 1.4];
			const on = kiteAt(px, py);
			if (!on) continue;
			const edge =
				on < 5 &&
				[3.4, -3.4].some(
					(d) => !kiteAt(px + d, py) || kiteAt(px, py + d) === 0,
				);
			const all = inks[edge ? 4 : on - 1];
			marks.push({
				x: px,
				y: py,
				ink: all[Math.floor(roll() * all.length)],
				long: 0,
				lean: 0,
			});
		}
	return paint(marks);
})();

export const art: Art = {
	back: (
		<Sheet className="sheet dotted">
			{RIVERSIDE.map(([ink, d], i) => (
				<path
					key={ink}
					className={i % 4 ? undefined : "shimmer"}
					d={d}
					stroke={ink}
				/>
			))}
		</Sheet>
	),
	kite: (
		<svg className="k dotted" viewBox="0 0 172 206" aria-hidden="true">
			{KITE_DOTS.map(([ink, d]) => (
				<path key={ink} d={d} stroke={ink} />
			))}
		</svg>
	),
};
