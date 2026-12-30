import { gridKite } from "../../style-kite";
import type { Art } from "../../style-parts";

const PIXELS = gridKite(6);

export const art: Art = {
	back: (
		<>
			<i className="px-star" style={{ left: "3%", top: "64%" }} />
			<i className="px-star" style={{ left: "47%", top: "15%" }} />
			<i className="px-star" style={{ left: "57%", top: "62%" }} />
			<i className="px-star" style={{ left: "93%", top: "30%" }} />
			<i className="ground" />
		</>
	),
	kite: (
		<svg
			className="k"
			viewBox="0 0 172 206"
			shapeRendering="crispEdges"
			aria-hidden="true"
		>
			{PIXELS.map((d, i) =>
				d ? <path key={d} className={`k${i}`} d={d} /> : null,
			)}
		</svg>
	),
	front: <i className="coin" />,
};
