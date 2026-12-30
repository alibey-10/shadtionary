import { Kite } from "../../style-kite";
import { type Art, Sheet } from "../../style-parts";

export const art: Art = {
	back: (
		<>
			<i className="wipe a" />
			<i className="wipe b" />
			<Sheet className="sheet dusty">
				<g className="lines" fill="none" strokeLinecap="round">
					<path
						pathLength={1}
						d="M24 156C70 150 130 154 176 149"
						stroke="#ffe08a"
					/>
					<path
						pathLength={1}
						d="M286 214C300 204 312 224 326 214S350 224 364 214S390 224 404 214S424 222 434 214"
						stroke="#9fd6f2"
					/>
					<path
						pathLength={1}
						d="M296 226C308 219 318 233 332 225S356 233 370 225S396 232 410 225"
						stroke="#9fd6f2"
					/>
					<path
						pathLength={1}
						d="M268 136C282 129 292 142 308 133M301 127L309 133L302 140M262 158C274 152 284 163 296 156M289 150L297 156L290 162"
						stroke="#f4f1e6"
					/>
					<path
						pathLength={1}
						d="M278 60a11 11 0 1 0 22 0a11 11 0 1 0 -22 0M289 42V36M289 78V84M271 60H265M307 60H313M276 47L272 43M302 47L306 43M276 73L272 77M302 73L306 77"
						stroke="#ffe08a"
					/>
				</g>
			</Sheet>
		</>
	),
	kite: (
		<Kite className="dusty">
			<defs>
				{[
					["a", "#ff9d94", 38],
					["b", "#ffe08a", -34],
				].map(([name, ink, turn]) => (
					<pattern
						key={name}
						id={`sty-chalk-${name}`}
						width="4"
						height="14"
						patternUnits="userSpaceOnUse"
						patternTransform={`rotate(${turn})`}
					>
						<path d="M0 0H4V14H0Z" fill={String(ink)} fillOpacity=".28" />
						<path
							d="M1.500 0Q3 4 1.500 7T1.500 14"
							stroke={String(ink)}
							strokeWidth="2"
							fill="none"
						/>
					</pattern>
				))}
			</defs>
		</Kite>
	),
	front: (
		<>
			<i className="frame" />
			<i className="stick a" />
			<i className="stick b" />
		</>
	),
};
