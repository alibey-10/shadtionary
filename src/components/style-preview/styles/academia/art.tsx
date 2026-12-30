import { type Art, dice, Sheet } from "../../style-parts";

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

export const art: Art = {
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
};
