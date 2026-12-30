import { gridKite } from "../../style-kite";
import type { Art } from "../../style-parts";

const DOTS = gridKite(6, true);

export const art: Art = {
	kite: (
		<svg className="k" viewBox="0 0 172 206" aria-hidden="true">
			{DOTS.map((d, i) =>
				d ? <path key={d} className={`k${i}`} d={d} /> : null,
			)}
		</svg>
	),
};
