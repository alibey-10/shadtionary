import { type Art, Sheet } from "../../style-parts";

export const art: Art = {
	back: (
		<>
			<i className="slats" />
			<Sheet>
				<defs>
					<radialGradient id="sty-lamp" cx=".45" cy=".4">
						<stop stopColor="#fffdf6" />
						<stop offset="1" stopColor="#f0e2c6" />
					</radialGradient>
					<linearGradient id="sty-oak" x2="0" y2="1">
						<stop stopColor="#cda878" />
						<stop offset="1" stopColor="#b08a5a" />
					</linearGradient>
				</defs>
				<path d="M288 0V38" stroke="#4c4238" strokeWidth=".9" />
				<ellipse cx="288" cy="66" rx="30" ry="27" fill="url(#sty-lamp)" />
				<path
					d="M260 56Q288 62 316 56M258 66Q288 73 318 66M261 77Q288 84 315 77M270 45Q288 49 306 45M270 87Q288 92 306 87"
					fill="none"
					stroke="#d5c19a"
					strokeWidth=".8"
				/>
				{/* A low bench, a vase and one branch. */}
				<path d="M0 240H456V257H0Z" fill="#d3c4ab" />
				<path d="M250 214H456V222H250Z" fill="url(#sty-oak)" />
				<path d="M262 222H270V246H262ZM438 222H446V246H438Z" fill="#a07b4c" />
				<g className="twig" fill="none" stroke="#5a4a3a" strokeLinecap="round">
					<path
						d="M287 190C286 164 292 146 282 122M288 172C296 160 306 156 312 142M286 148C278 142 272 140 268 130"
						strokeWidth="1.400"
					/>
					<g fill="#7f8a6a" stroke="none">
						{[
							[282, 122, -10],
							[285, 134, 60],
							[312, 142, 30],
							[303, 155, 90],
							[268, 130, -40],
							[277, 142, -80],
							[288, 158, -70],
						].map(([x, y, turn]) => (
							<path
								key={x}
								d="M0 0C-5-4-4-10 0-14C4-10 5-4 0 0Z"
								transform={`translate(${x} ${y}) rotate(${turn})`}
							/>
						))}
					</g>
				</g>
				<path
					d="M281 188H293C292 194 300 198 300 206Q299 214 294 214H280Q275 214 274 206C274 198 282 194 281 188Z"
					fill="#3f3a35"
				/>
			</Sheet>
			<i className="window" />
		</>
	),
};
