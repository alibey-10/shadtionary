import { EDGE, TAIL } from "../../style-kite";
import type { Art } from "../../style-parts";

export const art: Art = {
	back: <div className="grid" />,
	kite: (
		<div className="holo">
			<div className="spin">
				{[-12, -4, 4, 12].map((z) => (
					<svg
						key={z}
						viewBox="-60 -76 120 220"
						style={{ transform: `translateZ(${z}px)` }}
						aria-hidden="true"
					>
						<path d={EDGE} className="skin" />
						<path d="M0 -64V60M-46 -14H46" />
						{Math.abs(z) < 5 ? <path d={TAIL} /> : null}
					</svg>
				))}
			</div>
			<i className="base" />
		</div>
	),
	front: <div className="scan" />,
};
