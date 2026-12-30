import type * as React from "react";
import { Kite } from "../../style-kite";
import { type Art, Sheet } from "../../style-parts";

/** A dot screen in five sizes: the sky gets darker to the right and bottom. */
const SCREEN = (() => {
	const sizes = ["", "", "", "", ""];
	for (let row = 0; row < 46; row++)
		for (let col = 0; col < 78; col++) {
			const x = col * 6 + (row % 2 ? 3 : 0);
			const y = row * 5.8;
			const far = Math.hypot(x - 352, (y - 118) * 1.05);
			const dark =
				far < 84 ? 0 : (x / 456) ** 2 * 3.4 + ((y - 150) / 107) * 2.2;
			const size = Math.min(5, Math.round(dark));
			if (size > 0 && x > 236) sizes[size - 1] += `M${x} ${y.toFixed(1)}h0`;
		}
	return sizes;
})();

export const art: Art = {
	back: (
		<Sheet className="sheet screen">
			{SCREEN.map((d, i) => (
				<path
					key={d}
					d={d}
					className={i % 2 ? "ink back" : "ink"}
					style={{ "--w": (i + 1) * 1.1 } as React.CSSProperties}
				/>
			))}
		</Sheet>
	),
	kite: (
		<Kite>
			<defs>
				{[
					["light", 1.5],
					["dark", 3.1],
				].map(([name, r]) => (
					<pattern
						key={name}
						id={`sty-screen-${name}`}
						width="6"
						height="6"
						patternUnits="userSpaceOnUse"
						patternTransform="rotate(31)"
					>
						<path d="M0 0H6V6H0Z" fill="#f7f2e6" />
						<circle cx="3" cy="3" r={r} fill="#1b2a86" />
					</pattern>
				))}
			</defs>
		</Kite>
	),
};
