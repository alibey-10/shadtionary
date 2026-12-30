import { Kite } from "../../style-kite";
import { type Art, Puff } from "../../style-parts";

export const art: Art = {
	back: <i className="table" />,
	kite: (
		<Kite>
			<defs>
				<Puff id="sty-putty" dark="rgb(60 20 0 / .42)" blur={2.5} shine={0.35}>
					<feTurbulence
						type="fractalNoise"
						baseFrequency=".09 .3"
						numOctaves="2"
						seed="4"
					/>
					<feColorMatrix values="0 0 0 0 .2  0 0 0 0 .08  0 0 0 0 0  0 0 0 .8 -.36" />
					<feComposite in2="SourceAlpha" operator="in" result="prints" />
					<feMerge>
						<feMergeNode in="body" />
						<feMergeNode in="prints" />
					</feMerge>
				</Puff>
			</defs>
		</Kite>
	),
	front: <span className="fps">12 fps</span>,
};
