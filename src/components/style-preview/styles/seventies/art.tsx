import { type Art, Sheet } from "../../style-parts";

export const art: Art = {
	back: (
		<Sheet>
			{["#7a3b1f", "#c9431f", "#ec7f26", "#f4b63c", "#f6e3bd"].map((ink, i) => {
				const r = 98 - i * 15;
				return (
					<path
						key={ink}
						className="stripe"
						d={`M${356 - r} 270V128A${r} ${r} 0 0 1 ${356 + r} 128V270Z`}
						fill={ink}
					/>
				);
			})}
		</Sheet>
	),
};
