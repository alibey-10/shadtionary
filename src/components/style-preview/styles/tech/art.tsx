import { Kite, POSE } from "../../style-kite";
import type { Art } from "../../style-parts";

export const art: Art = {
	kite: (
		<Kite>
			<defs>
				<pattern
					id="sty-hatch"
					width="4.5"
					height="4.5"
					patternUnits="userSpaceOnUse"
					patternTransform="rotate(45)"
				>
					<path d="M0 0V4.5" stroke="#8d8d8d" strokeWidth=".9" />
				</pattern>
			</defs>
			<g transform={POSE}>
				<path className="guide" d="M0 -84V146M-68 -14H70" />
				<g className="notes">
					<path d="M62 -64V60M58 -64H66M58 60H66M2 -64H56M4 60H56" />
					<path d="M-46 -76H46M-46 -80V-72M46 -80V-72" />
					<text x="0" y="-80" textAnchor="middle">
						920
					</text>
					<text transform="translate(71 0) rotate(90)" textAnchor="middle">
						1240 mm
					</text>
					<path d="M-20 14L-52 36H-66" />
					<circle cx="-20" cy="14" r="1.6" />
					<text x="-88" y="39">
						Sail
					</text>
					<path d="M8 112L38 118H50" />
					<text x="53" y="121">
						Tail
					</text>
				</g>
			</g>
		</Kite>
	),
};
