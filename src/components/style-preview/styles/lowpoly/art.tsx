import { BOW, BOWS, POSE } from "../../style-kite";
import { type Art, dice, Sheet } from "../../style-parts";

const mix = (a: number[], b: number[], t: number) =>
	a.map((v, i) => v + (b[i] - v) * t);

const rgb = (c: number[]) => `rgb(${c.map((v) => Math.round(v)).join(" ")})`;

/** A field of flat triangles that goes from dusk at the top to sunset. */
const FACETS = (() => {
	const roll = dice(7);
	const [cols, rows] = [11, 7];
	const sky = [
		[44, 40, 92],
		[122, 66, 122],
		[214, 98, 104],
		[250, 170, 104],
	];
	const at = Array.from({ length: rows + 1 }, (_, r) =>
		Array.from({ length: cols + 1 }, (_, c) => [
			(c + (c % cols ? (roll() - 0.5) * 0.7 : 0)) * (456 / cols),
			(r + (r % rows ? (roll() - 0.5) * 0.7 : 0)) * (257 / rows),
		]),
	);
	const out: { d: string; fill: string }[] = [];
	const add = (...p: number[][]) => {
		const y = ((p[0][1] + p[1][1] + p[2][1]) / 3 / 257) * 2.999;
		const base = mix(sky[Math.floor(y)], sky[Math.floor(y) + 1], y % 1);
		out.push({
			d: `M${p.map((q) => q.map((v) => v.toFixed(1)).join(" ")).join("L")}Z`,
			fill: rgb(
				mix(base, roll() > 0.5 ? [255, 255, 255] : [20, 14, 50], roll() * 0.13),
			),
		});
	};
	for (let r = 0; r < rows; r++)
		for (let c = 0; c < cols; c++) {
			const [a, b, d, e] = [
				at[r][c],
				at[r][c + 1],
				at[r + 1][c],
				at[r + 1][c + 1],
			];
			if (roll() > 0.5) {
				add(a, b, d);
				add(b, e, d);
			} else {
				add(a, b, e);
				add(a, e, d);
			}
		}
	return out;
})();

/** The kite cut into facets, like a gem. */
const GEM: [string, string][] = [
	["0,-64 -20,-28 -46,-14", "#ffe29a"],
	["0,-64 0,-14 -20,-28", "#ffc46b"],
	["-20,-28 0,-14 -46,-14", "#f79a55"],
	["0,-64 18,-30 0,-14", "#ff9d7a"],
	["0,-64 46,-14 18,-30", "#ef6f6c"],
	["18,-30 46,-14 0,-14", "#d9536a"],
	["-46,-14 0,-14 -14,12", "#e85f73"],
	["-46,-14 -14,12 0,60", "#c43d6b"],
	["0,-14 0,60 -14,12", "#a5316a"],
	["0,-14 46,-14 16,10", "#8f3a86"],
	["46,-14 0,60 16,10", "#5d2a78"],
	["0,-14 16,10 0,60", "#75307f"],
];

export const art: Art = {
	back: (
		<Sheet>
			{FACETS.map(({ d, fill }, i) => (
				<path
					key={d}
					className={i % 5 ? undefined : `glint g${i % 3}`}
					d={d}
					fill={fill}
					stroke={fill}
					strokeWidth=".7"
				/>
			))}
		</Sheet>
	),
	kite: (
		<svg className="k" viewBox="0 0 172 206" aria-hidden="true">
			<g transform={POSE}>
				<path className="k-tail" d="M0 60L8 72L0 84L-8 96L0 108L8 120L0 132" />
				{BOWS.map((y) => (
					<path
						key={y}
						className="k-bow"
						d={BOW}
						transform={`translate(0 ${y})`}
					/>
				))}
				{GEM.map(([points, fill]) => (
					<polygon
						key={points}
						points={points}
						fill={fill}
						stroke={fill}
						strokeWidth=".6"
					/>
				))}
			</g>
		</svg>
	),
};
