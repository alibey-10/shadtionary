import { BOW, BOWS, PANELS, POSE, TAIL } from "../../style-kite";
import { type Art, Sheet } from "../../style-parts";

/**
 * Mirror metal. The blurred outline is the height of the surface, so the
 * difference between two shifted copies says where it leans. That, and the grey
 * of the shape itself, picks what it reflects from the dark studio.
 */
const Mirror = ({ id, soft, d }: { id: string; soft: number; d: number }) => (
	<filter
		id={id}
		x="-20%"
		y="-20%"
		width="140%"
		height="140%"
		colorInterpolationFilters="sRGB"
	>
		<feGaussianBlur in="SourceAlpha" stdDeviation={soft} result="height" />
		<feOffset in="height" dx={d * 0.5} dy={d} result="low" />
		<feOffset in="height" dx={-d * 0.5} dy={-d} result="high" />
		<feComposite
			in="low"
			in2="high"
			operator="arithmetic"
			k2="-.55"
			k3=".55"
			k4=".5"
		/>
		<feColorMatrix values="0 0 0 1 0  0 0 0 1 0  0 0 0 1 0  0 0 0 0 1" />
		<feComposite
			in2="SourceGraphic"
			operator="arithmetic"
			k2="1"
			k3=".62"
			k4="-.31"
		/>
		<feComponentTransfer>
			<feFuncR
				type="table"
				tableValues=".03 .3 .62 .2 .05 .1 .42 .86 1 .8 .34 .12 .5 .9 1 1"
			/>
			<feFuncG
				type="table"
				tableValues=".03 .32 .65 .22 .06 .11 .45 .88 1 .83 .37 .14 .54 .92 1 1"
			/>
			<feFuncB
				type="table"
				tableValues=".05 .38 .74 .29 .1 .16 .54 .94 1 .9 .46 .2 .63 .97 1 1"
			/>
			<feFuncA type="linear" slope="0" intercept="1" />
		</feComponentTransfer>
		<feComposite in2="SourceAlpha" operator="in" />
	</filter>
);

export const art: Art = {
	back: (
		<>
			<Sheet className="sheet pool">
				<defs>
					<Mirror id="sty-pool" soft={7} d={7} />

					<linearGradient id="sty-tone" x2=".2" y2="1">
						<stop stopColor="#fff" />
						<stop offset="1" stopColor="#111" />
					</linearGradient>
				</defs>
				<path
					filter="url(#sty-pool)"
					fill="url(#sty-tone)"
					d="M236 275C240 238 262 226 284 230C308 234 306 206 330 200C356 194 360 224 384 230C410 236 414 206 436 196C462 184 490 196 490 220V275Z"
				/>
			</Sheet>
			{["d1", "d2", "d3"].map((drop) => (
				<svg
					key={drop}
					className={`drop ${drop}`}
					viewBox="-60 -60 120 120"
					aria-hidden="true"
				>
					<circle r="50" fill="#808080" filter="url(#sty-droplet)" />
				</svg>
			))}
			<svg className="none" aria-hidden="true">
				<defs>
					<Mirror id="sty-droplet" soft={20} d={17} />
				</defs>
			</svg>
		</>
	),
	kite: (
		<div className="k">
			<svg viewBox="0 0 172 206" aria-hidden="true">
				<defs>
					<Mirror id="sty-mirror" soft={4.5} d={5} />
					<Mirror id="sty-wire" soft={1.4} d={1.6} />
					{[
						["a", "#fff", "#333"],
						["b", "#222", "#ddd"],
						["c", "#444", "#fff"],
						["d", "#eee", "#111"],
					].map(([name, from, to]) => (
						<linearGradient key={name} id={`sty-tone-${name}`} x2=".7" y2="1">
							<stop stopColor={from} />
							<stop offset="1" stopColor={to} />
						</linearGradient>
					))}
				</defs>
				<g filter="url(#sty-wire)" className="melt">
					<g transform={POSE}>
						<path d={TAIL} className="strand" />
						{BOWS.map((y, i) => (
							<path
								key={y}
								className="bead"
								d={BOW}
								transform={`translate(0 ${y}) rotate(${i % 2 ? 18 : -18})`}
							/>
						))}
					</g>
				</g>
				<g filter="url(#sty-mirror)">
					<g transform={POSE}>
						{PANELS.map((d, i) => (
							<path
								key={d}
								className="facet"
								d={d}
								fill={`url(#sty-tone-${"abcd"[i]})`}
								stroke={`url(#sty-tone-${"abcd"[i]})`}
							/>
						))}
					</g>
				</g>
			</svg>
		</div>
	),
};
