import { type Art, at, Sheet } from "../../style-parts";

export const art: Art = {
	back: (
		<Sheet>
			<defs>
				<linearGradient id="sty-gilt" x2=".4" y2="1">
					<stop stopColor="#fbe7a8" />
					<stop offset=".5" stopColor="#c8963e" />
					<stop offset="1" stopColor="#f1d07c" />
				</linearGradient>
			</defs>
			<g className="fan" stroke="url(#sty-gilt)" fill="none">
				{Array.from({ length: 25 }, (_, i) => {
					const [x1, y1] = at(360, 236, 34, i * 7.5 - 90);
					const aside = Math.abs(Math.sin(((i * 7.5 - 90) * Math.PI) / 180));
					const room = (i < 12 ? 100 : 78) / (aside || 0.01);
					const [x2, y2] = at(
						360,
						236,
						Math.min(i % 2 ? 150 : 192, room),
						i * 7.5 - 90,
					);
					return (
						<path
							key={x1}
							pathLength={1}
							d={`M${x1} ${y1}L${x2} ${y2}`}
							strokeWidth={i % 2 ? 0.8 : 1.6}
						/>
					);
				})}
			</g>
			<g fill="none" stroke="url(#sty-gilt)" strokeWidth="1.6">
				<path d="M326 236a34 34 0 0 1 68 0M316 236a44 44 0 0 1 88 0" />
				<path d="M8 24H16V16H24V8H432V16H440V24H448V233H440V241H432V249H24V241H16V233H8Z" />
				<path
					d="M13 27H19V19H27V13H429V19H437V27H443V230H437V238H429V244H27V238H19V230H13Z"
					strokeWidth=".7"
				/>
			</g>
		</Sheet>
	),
};
