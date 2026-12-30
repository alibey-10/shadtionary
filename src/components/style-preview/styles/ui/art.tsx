import { Kite } from "../../style-kite";
import type { Art } from "../../style-parts";

export const art: Art = {
	kite: (
		<div className="card">
			<div className="shot">
				<Kite />
			</div>
			{["Wind alerts", "Saturday"].map((row, i) => (
				<div key={row} className={`row r${i}`}>
					<span>
						<b>{row}</b>
						{i ? "6 places left" : "Tell me when to come"}
					</span>
					{i ? (
						<span className="pick">Pick</span>
					) : (
						<span className="toggle">
							<i />
						</span>
					)}
				</div>
			))}
		</div>
	),
	front: (
		<svg className="cursor" viewBox="0 0 14 20" aria-hidden="true">
			<path d="M1 1V16L5 12L8 19L10.5 18L7.5 11H13Z" />
		</svg>
	),
};
