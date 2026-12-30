import { type Art, Beach } from "../../style-parts";

export const art: Art = {
	back: (
		<div className="photo">
			<Beach />
		</div>
	),
	front: (
		<>
			<b className="issue">No. 14</b>
			<b className="caption">Saturday, north beach</b>
		</>
	),
};
