import { Kite } from "../../style-kite";
import type { Art } from "../../style-parts";

export const art: Art = {
	kite: (
		<Kite>
			<defs>
				<linearGradient id="sty-chrome" x2=".25" y2="1">
					<stop stopColor="#fff" />
					<stop offset=".3" stopColor="#c9d0e4" />
					<stop offset=".48" stopColor="#4b5474" />
					<stop offset=".54" stopColor="#f7f9ff" />
					<stop offset=".78" stopColor="#97a2c8" />
					<stop offset="1" stopColor="#fff" />
				</linearGradient>
				<linearGradient id="sty-chrome-b" x1="1" x2=".6" y2="1">
					<stop stopColor="#eef1ff" />
					<stop offset=".4" stopColor="#8c97c4" />
					<stop offset=".55" stopColor="#fff" />
					<stop offset="1" stopColor="#5a6390" />
				</linearGradient>
			</defs>
		</Kite>
	),
	front: (
		<>
			<i className="spark s1" />
			<i className="spark s2" />
			<i className="spark s3" />
		</>
	),
};
