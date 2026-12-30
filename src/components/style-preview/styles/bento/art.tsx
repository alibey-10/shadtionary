import type * as React from "react";
import { type Art, at, Sheet } from "../../style-parts";

export const art: Art = {
	back: (
		<>
			{["top", "head", "text", "keys", "pic", "sun", "wind"].map((box, i) => (
				<i
					key={box}
					className={`box ${box}`}
					style={{ "--i": i } as React.CSSProperties}
				/>
			))}
			<Sheet>
				<g className="sunny">
					<circle cx="319.500" cy="221" r="9" fill="#5c3200" />
					<path
						d={Array.from({ length: 8 }, (_, i) => {
							const [a, b] = [13, 17.5].map((r) => at(319.5, 221, r, i * 45));
							return `M${a.join(" ")}L${b.join(" ")}`;
						}).join("")}
						stroke="#5c3200"
						strokeWidth="2.6"
						strokeLinecap="round"
					/>
				</g>
				<g fill="none" stroke="#bff0dc" strokeWidth="2.6" strokeLinecap="round">
					<path
						className="gust"
						d="M386 214H412a5.500 5.500 0 1 0-5.500-5.500"
					/>
					<path
						className="gust late"
						d="M386 221H424a5.500 5.500 0 1 1-5.500 5.500"
					/>
					<path className="gust" d="M386 228H406a5 5 0 1 1-5 5" />
				</g>
			</Sheet>
		</>
	),
};
