import { type Art, Sheet } from "../../style-parts";

export const art: Art = {
	back: (
		<Sheet className="sheet cut">
			<circle cx="396" cy="66" r="30" fill="#ffd166" />
			<path
				className="slide"
				d="M-30 170Q40 140 110 164T250 160T390 150T500 160V270H-30Z"
				fill="#9cc9bb"
			/>
			<path
				className="slide back"
				d="M-30 212Q50 190 130 210T290 200T430 206T500 196V270H-30Z"
				fill="#4f9d88"
			/>
			<path
				className="slide"
				d="M-30 240Q60 224 150 240T330 232T500 238V270H-30Z"
				fill="#1f5c4d"
			/>
		</Sheet>
	),
};
