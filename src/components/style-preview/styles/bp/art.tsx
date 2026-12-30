import { Kite, POSE } from "../../style-kite";
import type { Art } from "../../style-parts";

export const art: Art = {
	kite: (
		<Kite>
			<g transform={POSE}>
				<circle className="guide" cy="-14" r="46" />
				<g className="notes">
					<path d="M60 -64V60M56 -64H64M56 60H64" />
					<text transform="translate(69 0) rotate(90)" textAnchor="middle">
						1.24 M
					</text>
					<path d="M-46 -74H46M-46 -78V-70M46 -78V-70" />
					<text y="-79" textAnchor="middle">
						0.92 M
					</text>
				</g>
			</g>
		</Kite>
	),
	front: (
		<div className="stamp">
			<b>Kite no. 4</b>
			<b>Scale 1:10</b>
		</div>
	),
};
