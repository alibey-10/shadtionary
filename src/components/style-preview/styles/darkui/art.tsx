import { KiteShape } from "../../style-kite";
import type { Art } from "../../style-parts";

/** Wind through the day, one bar for each hour. */
const HOURS = [5, 6, 8, 7, 10, 13, 15, 14, 16, 14, 11, 9];
const NOW = 6;

export const art: Art = {
	kite: (
		<>
			{/* The higher a surface lies, the lighter it is. */}
			<div className="panel">
				<div className="bar">
					<span className="name">Saturday</span>
					<span className="mode">
						<svg viewBox="0 0 12 12" aria-hidden="true">
							<circle cx="6" cy="6" r="2.300" />
							<path d="M6 .8V2M6 10V11.200M.8 6H2M10 6H11.200M2.300 2.300L3.200 3.200M8.800 8.800L9.700 9.700M9.700 2.300L8.800 3.200M3.200 8.800L2.300 9.700" />
						</svg>
						<i className="knob" />
						<svg className="on" viewBox="0 0 12 12" aria-hidden="true">
							<path d="M10.200 7.400A4.600 4.600 0 1 1 4.600 1.800A3.700 3.700 0 0 0 10.200 7.400Z" />
						</svg>
					</span>
				</div>
				<div className="well">
					<svg viewBox="0 0 156 126" aria-hidden="true">
						<path
							className="grid"
							d="M0 31.500H156M0 63H156M0 94.500H156M39 0V126M78 0V126M117 0V126"
						/>
						<g className="k">
							<g transform="translate(98 45) rotate(14) scale(.6)">
								<KiteShape />
							</g>
						</g>
					</svg>
				</div>
				<div className="row">
					<span>9 am</span>
					<span className="dim">6 places left</span>
				</div>
				<div className="row pointed">
					<span>1 pm</span>
					<span className="dim">2 places left</span>
				</div>
			</div>
			<div className="pop">
				<span className="name">
					<b>14 kt</b> <span className="ok">Good to fly</span>
				</span>
				<span className="bars">
					{HOURS.map((h, i) => (
						<i
							// biome-ignore lint/suspicious/noArrayIndexKey: static list
							key={i}
							className={i === NOW ? "now" : undefined}
							style={{ height: `${h * 1.5}px` }}
						/>
					))}
				</span>
			</div>
		</>
	),
};
