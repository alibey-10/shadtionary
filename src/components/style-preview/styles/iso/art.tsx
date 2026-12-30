import { type Art, Box, cubes, IsoKite } from "../../style-parts";

export const art: Art = {
	kite: (
		<>
			<svg className="stand" viewBox="0 0 172 206" aria-hidden="true">
				<Box x={92} y={164} w={62} h={12} fill={cubes.mint} />
				<ellipse cx="92" cy="164" rx="30" ry="13" fill="#0f766e" opacity=".3" />
				<Box x={24} y={140} w={13} h={15} fill={cubes.indigo} />
				<Box x={152} y={124} w={10} h={12} fill={cubes.indigo} />
			</svg>
			<svg className="k" viewBox="0 0 172 206" aria-hidden="true">
				<g transform="translate(94 70) scale(.88)">
					<IsoKite depth={10} side="#3730a3" />
				</g>
			</svg>
		</>
	),
};
