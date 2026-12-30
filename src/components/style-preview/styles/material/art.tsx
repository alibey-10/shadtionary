import { KiteShape, POSE } from "../../style-kite";
import type { Art } from "../../style-parts";

export const art: Art = {
	back: (
		<>
			<i className="appbar" />
			<i className="card" />
			<div className="tray">
				<i className="s1" />
				<i className="s2" />
				<i className="s3" />
			</div>
		</>
	),
	kite: (
		<svg className="k" viewBox="0 0 172 206" aria-hidden="true">
			<g transform={POSE}>
				<path className="long" d="M0 -64L46 -14L0 60L96 150L150 60Z" />
				<KiteShape />
			</g>
		</svg>
	),
	front: (
		<svg className="fab" viewBox="0 0 40 40" aria-hidden="true">
			<circle cx="20" cy="20" r="20" fill="#03dac6" />
			<path d="M20 12V28M12 20H28" stroke="#003c36" strokeWidth="2.6" />
		</svg>
	),
};
