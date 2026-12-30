import type * as React from "react";
import { Kite } from "../../style-kite";
import type { Art } from "../../style-parts";

export const art: Art = {
	kite: (
		<div className="chart">
			<span className="figure">
				<b>96%</b>
				in the air on day one
			</span>
			<div className="bars">
				{[26, 40, 34, 56, 66, 96].map((height, i) => (
					<i
						key={height}
						style={{ height: `${height}%`, "--i": i } as React.CSSProperties}
					/>
				))}
			</div>
			<svg className="trend" viewBox="0 0 172 100" aria-hidden="true">
				<path pathLength={1} d="M14 70L43 56L72 62L100 40L129 30L156 2" />
			</svg>
			<Kite />
		</div>
	),
};
