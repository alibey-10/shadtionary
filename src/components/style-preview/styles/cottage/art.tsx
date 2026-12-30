import { type Art, Flower, Sheet } from "../../style-parts";

export const art: Art = {
	back: (
		<Sheet>
			<defs>
				<pattern
					id="sty-gingham"
					width="16"
					height="16"
					patternUnits="userSpaceOnUse"
					patternTransform="rotate(14)"
				>
					<path d="M0 0H16V16H0Z" fill="#fffaf0" />
					<path d="M0 0H8V16H0ZM0 0H16V8H0Z" fill="#d98c8c" opacity=".55" />
				</pattern>
			</defs>
			<circle cx="358" cy="120" r="86" fill="#fbe3a6" />
			<path d="M150 257Q240 196 330 214T456 190V257Z" fill="#b9c795" />
			<path d="M-10 244Q120 214 260 238T466 222V270H-10Z" fill="#8ba36b" />
			<g stroke="#5f7a48" strokeWidth="1.6" fill="none">
				<path d="M276 246V218M296 250V212M318 250V224M404 250V214M424 250V200M444 250V220M20 256V236M40 257V242M236 252V230" />
			</g>
			{(
				[
					[276, 216, 9, "#fff"],
					[296, 210, 11, "#e79aa0"],
					[318, 222, 8, "#fff"],
					[404, 212, 10, "#fff"],
					[424, 198, 12, "#e79aa0"],
					[444, 218, 9, "#b9a3d6"],
					[20, 236, 8, "#e79aa0"],
					[40, 242, 7, "#fff"],
					[236, 230, 8, "#b9a3d6"],
				] as const
			).map(([x, y, r, fill], i) => (
				<Flower
					key={x}
					x={x}
					y={y}
					r={r}
					fill={fill}
					heart="#e9b949"
					className={i % 2 ? "nod" : "nod back"}
				/>
			))}
		</Sheet>
	),
	front: <i className="linen" />,
};
