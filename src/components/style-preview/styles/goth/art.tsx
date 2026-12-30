import { type Art, Sheet } from "../../style-parts";

export const art: Art = {
	back: (
		<Sheet>
			<defs>
				<radialGradient id="sty-moon">
					<stop stopColor="#e8dcd2" />
					<stop offset=".3" stopColor="#b1445a" />
					<stop offset="1" stopColor="#2a0a18" />
				</radialGradient>
			</defs>
			<path
				d="M276 257V130Q282 58 360 18Q438 58 444 130V257Z"
				fill="url(#sty-moon)"
			/>
			<circle className="moon" cx="360" cy="112" r="40" fill="#efe4d6" />
			<g fill="none" stroke="#08060a" strokeWidth="5">
				<path
					d="M276 257V130Q282 58 360 18Q438 58 444 130V257"
					strokeWidth="10"
				/>
				<path
					d="M318 257V170Q320 140 339 124Q358 140 360 170V257M360 170Q362 140 381 124Q400 140 402 170V257"
					strokeWidth="3.4"
				/>
				<path
					d="M276 150Q280 128 297 118Q314 128 318 170M444 150Q440 128 423 118Q406 128 402 170"
					strokeWidth="3.4"
				/>
			</g>
			<path
				d="M276 257V130Q282 58 360 18Q438 58 444 130V257"
				fill="none"
				stroke="#5a4650"
				strokeWidth="1.2"
			/>
			<g fill="#b8364a">
				<path
					className="bat"
					d="M286 62q6-6 9 0q2-3 4 0q3-6 9 0q-5 0-7 5q-4-3-8 0q-2-5-7-5Z"
				/>
				<path
					className="bat back"
					d="M416 76q5-5 7 0q2-2 3 0q2-5 7 0q-4 0-5 4q-4-2-7 0q-1-4-5-4Z"
				/>
			</g>
		</Sheet>
	),
	front: <div className="fog" />,
};
