import type * as React from "react";
import { KiteShape, POSE } from "../../style-kite";
import { type Art, Sheet } from "../../style-parts";

/** One drawing in both inks; `shift` is how near it is. */
const Twice = ({
	shift,
	children,
}: {
	shift: number;
	children: React.ReactNode;
}) => (
	<g style={{ "--d": `${shift}px` } as React.CSSProperties}>
		<g className="red">{children}</g>
		<g className="cyan">{children}</g>
	</g>
);

const HILLS = Array.from({ length: 9 }, (_, i) => {
	const y = 176 + i * i * 1.1;
	const points = Array.from({ length: 25 }, (_, j) => {
		const x = 244 + j * 9.4;
		const lift =
			Math.exp(-(((x - 330) / 70) ** 2)) * (34 - i * 3) +
			Math.sin(x / 34 + i) * 3;
		return `${x} ${(y - lift).toFixed(1)}`;
	});
	return `M${points.join("L")}`;
}).join("");

export const art: Art = {
	back: (
		<Sheet>
			<g fill="none" strokeWidth="1.3">
				<Twice shift={0.8}>
					<circle cx="366" cy="118" r="86" />
					<circle cx="366" cy="118" r="70" />
					<path d="M280 118H452M366 32V204" />
					<ellipse cx="366" cy="118" rx="42" ry="86" />
					<ellipse cx="366" cy="118" rx="86" ry="42" />
				</Twice>
				<Twice shift={2.2}>
					<path d={HILLS} />
				</Twice>
			</g>
		</Sheet>
	),
	kite: (
		<svg className="k" viewBox="0 0 172 206" aria-hidden="true">
			<Twice shift={5}>
				<g transform={POSE}>
					<KiteShape />
				</g>
			</Twice>
		</svg>
	),
};
