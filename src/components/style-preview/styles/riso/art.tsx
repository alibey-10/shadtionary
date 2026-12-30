import { BOW, BOWS, PANELS, POSE, TAIL } from "../../style-kite";
import type { Art } from "../../style-parts";

export const art: Art = {
	kite: (
		<svg className="k" viewBox="0 0 172 206" aria-hidden="true">
			<defs>
				{[
					["pink", "#ff48b0", 15],
					["blue", "#0078bf", 75],
				].map(([name, ink, turn]) => (
					<pattern
						key={name}
						id={`sty-ink-${name}`}
						width="5"
						height="5"
						patternUnits="userSpaceOnUse"
						patternTransform={`rotate(${turn})`}
					>
						<circle cx="2.5" cy="2.5" r="1.75" fill={String(ink)} />
					</pattern>
				))}
			</defs>
			<circle className="yellow" cx="52" cy="142" r="42" />
			<g className="ink pink" transform={POSE}>
				<path d={PANELS[0]} fill="#ff48b0" />
				<path d={PANELS[1]} fill="url(#sty-ink-pink)" />
				<path d={PANELS[3]} fill="#ff48b0" />
			</g>
			<g className="ink blue" transform={`translate(3 2) ${POSE}`}>
				<path d={PANELS[2]} fill="#0078bf" />
				<path d={PANELS[1]} fill="url(#sty-ink-blue)" />
				<path d={PANELS[3]} fill="url(#sty-ink-blue)" />
				<path d={TAIL} fill="none" stroke="#0078bf" strokeWidth="2.5" />
				{BOWS.map((y) => (
					<path
						key={y}
						d={BOW}
						transform={`translate(0 ${y})`}
						fill="#0078bf"
					/>
				))}
			</g>
		</svg>
	),
	front: <i className="noise" />,
};
