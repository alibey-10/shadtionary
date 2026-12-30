import { type Art, at, Sheet } from "../../style-parts";

export const art: Art = {
	back: (
		<Sheet>
			<path
				className="lean"
				d="M286 76C330 26 446 34 440 104S402 214 340 206S250 122 286 76Z"
				fill="#e9b44c"
			/>
			<path
				className="lean back"
				d="M262 214C282 180 330 226 372 214S444 172 452 200S396 252 340 246S244 244 262 214Z"
				fill="#2a8c82"
			/>
			<path
				d="M-10 226C34 206 80 246 132 236S210 262 150 268H-10Z"
				fill="#e9b44c"
			/>
			{[
				[262, 62, 17],
				[430, 214, 13],
				[232, 236, 10],
			].map(([x, y, r]) => (
				<g key={x} transform={`translate(${x} ${y})`}>
					<g className="atom" stroke="#3b2a20" strokeWidth="1.5" fill="#d9572b">
						{Array.from({ length: 8 }, (_, i) => {
							const [px, py] = at(0, 0, i % 2 ? r * 0.7 : r, i * 45);
							return (
								<g key={`${px} ${py}`}>
									<path d={`M0 0L${px} ${py}`} />
									<circle cx={px} cy={py} r="2.2" stroke="none" />
								</g>
							);
						})}
					</g>
				</g>
			))}
		</Sheet>
	),
};
