import { type Art, Sheet } from "../../style-parts";

export const art: Art = {
	back: (
		<Sheet>
			<circle cx="352" cy="122" r="92" fill="#ffe29c" />
			<path
				className="drift"
				d="M300 72a13 13 0 0 1 25-5a10 10 0 0 1 15 9h-44a6 6 0 0 1 4-4Z"
				fill="#fff"
			/>
			<path
				className="drift late"
				d="M402 152a13 13 0 0 1 25-5a10 10 0 0 1 15 9h-44a6 6 0 0 1 4-4Z"
				fill="#fff"
			/>
			<path d="M150 257Q290 190 456 226V257Z" fill="#06d6a0" />
			<path d="M0 240Q170 214 456 250V257H0Z" fill="#05b487" />
		</Sheet>
	),
};
