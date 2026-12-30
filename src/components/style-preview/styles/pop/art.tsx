import { type Art, Sheet } from "../../style-parts";

export const art: Art = {
	back: (
		<>
			<i className="halftone" />
			<Sheet>
				<path
					className="burst"
					d={`M${Array.from({ length: 32 }, (_, i) => {
						const r = i % 2 ? 72 : i % 4 ? 94 : 104;
						const a = (i / 32) * Math.PI * 2;
						return `${(352 + Math.cos(a) * r).toFixed(1)} ${(146 + Math.sin(a) * r).toFixed(1)}`;
					}).join("L")}Z`}
					fill="#fff"
					stroke="#111"
					strokeWidth="4"
					strokeLinejoin="round"
				/>
			</Sheet>
		</>
	),
	front: <i className="boom">WHOOSH!</i>,
};
