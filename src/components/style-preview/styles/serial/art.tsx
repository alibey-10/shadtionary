import type * as React from "react";
import { EDGE } from "../../style-kite";
import type { Art } from "../../style-parts";

export const art: Art = {
	kite: (
		<div className="tiles">
			{Array.from({ length: 20 }, (_, i) => (
				<svg
					// biome-ignore lint/suspicious/noArrayIndexKey: static list
					key={i}
					className={`tile t${(i + Math.floor(i / 4)) % 4}`}
					viewBox="-50 -52 100 100"
					style={{ "--i": i } as React.CSSProperties}
					aria-hidden="true"
				>
					<g transform={`rotate(${i * 22.5}) scale(.62)`}>
						<path className="one" d={EDGE} />
						<path className="two" d="M0 -64L46 -14L0 60Z" />
					</g>
				</svg>
			))}
		</div>
	),
};
