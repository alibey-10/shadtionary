import { type Art, at, dice, Sheet } from "../../style-parts";

/** Panes between two rings around the kite, some of them split differently. */
const PANES = (() => {
	const [x, y] = [366, 128];
	const roll = dice(17);
	const out: { d: string; fill: string }[] = [];
	const ring = (
		from: number,
		to: number,
		count: number,
		turn: number,
		pick: (degrees: number) => string[],
	) => {
		for (let i = 0; i < count; i++) {
			const [a, b] = [i, i + 1].map((n) => turn + (n * 360) / count);
			const corners = [
				at(x, y, from, a),
				at(x, y, to, a),
				at(x, y, to, b),
				at(x, y, from, b),
			].map((p) => p.join(" "));
			const inks = pick((a + b) / 2);
			out.push({
				d: `M${corners[0]}L${corners[1]}A${to} ${to} 0 0 1 ${corners[2]}L${corners[3]}A${from} ${from} 0 0 0 ${corners[0]}Z`,
				fill: inks[Math.floor(roll() * inks.length)],
			});
		}
	};
	const ground = (degrees: number) =>
		Math.cos((degrees * Math.PI) / 180) < -0.3;
	ring(116, 260, 20, 4, (a) =>
		ground(a)
			? ["#1c7a52", "#2f9e5b", "#135c48"]
			: ["#1c4fb4", "#2a6fd6", "#173a8c", "#3d8fe0"],
	);
	ring(84, 116, 16, 10, (a) =>
		ground(a) ? ["#7cc04a", "#4fa84f"] : ["#7fc4f0", "#5aa7e6", "#a3dbf5"],
	);
	ring(0.1, 84, 12, 0, () => ["#ffd25c", "#ffbf3a", "#ffe08a", "#ffab2e"]);
	return out;
})();

export const art: Art = {
	back: (
		<>
			<Sheet>
				<g stroke="#17131c" strokeWidth="3.4" strokeLinejoin="round">
					{PANES.map(({ d, fill }) => (
						<path key={d} d={d} fill={fill} />
					))}
					{["#c42f3b", "#2a6fd6", "#f0a92c", "#2f9e5b", "#7a3aa8"].flatMap(
						(ink, i, all) => [
							<path
								key={`${ink} left`}
								d={`M-3 ${36 + i * 45}h14v45h-14Z`}
								fill={ink}
							/>,
							<path
								key={`${ink} foot`}
								d={`M${10 + i * 50} 246h50v14h-50Z`}
								fill={all[(i + 2) % 5]}
							/>,
						],
					)}
					<path d="M11 36H262V246H11Z" fill="#fdf0cf" />
					<path d="M0 0H456V34H0Z" fill="#17131c" />
				</g>
			</Sheet>
			<div className="light" />
		</>
	),
};
