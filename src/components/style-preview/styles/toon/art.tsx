import { EDGE } from "../../style-kite";
import { type Art, Box, cubes, ISO_WALL, IsoKite } from "../../style-parts";

const Dot = ({ className }: { className: string }) => (
	<circle className={className} r="3.4" />
);

export const art: Art = {
	kite: (
		<>
			<svg className="stand" viewBox="0 0 172 206" aria-hidden="true">
				<g className="inked">
					<Box x={104} y={170} w={54} h={14} fill={cubes.peach} />
					<Box x={18} y={150} w={22} h={20} fill={cubes.lilac} />
				</g>
				<path className="wire" d="M34 142L72 120" />
				<path className="wire" d="M44 164L62 174" />
				<Dot className="go up" />
				<Dot className="go down" />
			</svg>
			<svg className="k" viewBox="0 0 172 206" aria-hidden="true">
				<g transform="translate(102 70) scale(.88)">
					<path
						d={EDGE}
						className="k-back"
						transform={`translate(-9.5 -5.5) ${ISO_WALL}`}
					/>
					<IsoKite depth={9} side="#1e1e1e" />
				</g>
			</svg>
		</>
	),
};
