import { type Art, dice, Sheet } from "../../style-parts";

/** A city at night: far towers first, then the near ones. */
const TOWERS = [false, true].flatMap((near) => {
	const roll = dice(near ? 11 : 5);
	const out: {
		x: number;
		y: number;
		w: number;
		near: boolean;
		lights: string;
	}[] = [];
	for (let x = -6; x < 456; ) {
		const w = Math.round(near ? 34 + roll() * 34 : 22 + roll() * 26);
		const y = Math.round(near ? 172 + roll() * 46 : 78 + roll() * 80);
		let lights = "";
		for (let wy = y + 7; wy < 250; wy += 8)
			for (let wx = x + 5; wx < x + w - 5; wx += 7)
				if (roll() > (near ? 0.8 : 0.62)) lights += `M${wx} ${wy}h3v3h-3Z`;
		out.push({ x, y, w, near, lights });
		x += w + (near ? 8 : 0);
	}
	return out;
});

export const art: Art = {
	back: (
		<>
			<Sheet>
				{TOWERS.map(({ x, y, w, near, lights }) => (
					<g key={`${x} ${y}`}>
						<path
							d={`M${x} ${y}h${w}V257h${-w}Z`}
							fill={near ? "#0b0618" : "#221040"}
						/>
						<path d={lights} fill={near ? "#ff3fa4" : "#5b3f9c"} />
					</g>
				))}
				<g className="signs">
					<path d="M288 96h11v54h-11Z" fill="#ff2a8a" />
					<path d="M430 128h9v62h-9Z" fill="#19e3ff" />
					<path
						d="M291 102h5v6h-5ZM291 113h5v6h-5ZM291 124h5v6h-5ZM291 135h5v6h-5Z"
						fill="#fff"
					/>
				</g>
			</Sheet>
			<div className="haze" />
		</>
	),
	front: (
		<>
			<div className="rain" />
			<span className="tag">{"Wind 14 kt // OK"}</span>
		</>
	),
};
