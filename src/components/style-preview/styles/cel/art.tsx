import { KiteShape, POSE } from "../../style-kite";
import type { Art } from "../../style-parts";

export const art: Art = {
	back: <div className="speed" />,
	kite: (
		<svg className="k" viewBox="0 0 172 206" aria-hidden="true">
			<g transform={POSE}>
				<KiteShape />
				<path
					className="shade"
					d="M46 -14L0 60L6 -14ZM0 -14V60L-34 5L-8 -2ZM0 -64L46 -14H30Z"
				/>
			</g>
		</svg>
	),
};
