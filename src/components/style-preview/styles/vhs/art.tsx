import { type Art, Beach } from "../../style-parts";

export const art: Art = {
	back: <Beach />,
	front: (
		<>
			<div className="band" />
			<div className="scan" />
			<span className="osd o1">PLAY ▶</span>
			<span className="osd o2">SP 0:12:07</span>
		</>
	),
};
