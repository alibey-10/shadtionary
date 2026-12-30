import { EDGE, Kite, POSE } from "../../style-kite";
import type { Art } from "../../style-parts";

export const art: Art = {
	back: (
		<>
			<i className="silver" />
			<div className="film">
				<i className="sheen" />
			</div>
			<i className="lines" />
		</>
	),
	kite: (
		<div className="k">
			<svg className="sticker" viewBox="0 0 172 206" aria-hidden="true">
				<g transform={POSE}>
					<path d={EDGE} />
				</g>
			</svg>
			{["p1", "p2", "p3", "p4"].map((panel) => (
				<div key={panel} className={`foil ${panel}`}>
					<i />
				</div>
			))}
			<Kite />
		</div>
	),
};
