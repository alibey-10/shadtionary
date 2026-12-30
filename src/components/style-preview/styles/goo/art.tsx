import type { Art } from "../../style-parts";

export const art: Art = {
	back: (
		<>
			<svg className="none" aria-hidden="true">
				<filter id="sty-goo">
					<feGaussianBlur stdDeviation="7" />
					<feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10" />
				</filter>
				<filter id="sty-drip">
					<feGaussianBlur stdDeviation="3.2" />
					<feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -8" />
				</filter>
			</svg>
			<div className="goo">
				<i className="g pool" />
				<i className="g g1" />
				<i className="g g2" />
				<i className="g g3" />
				<i className="g g4" />
			</div>
		</>
	),
};
