import { Link } from "@tanstack/react-router";
import * as React from "react";
import "./comparison-sky.css";

type Drawing = { name: string; w: number; h: number; art: React.ReactNode };

/**
 * Look-alikes, each with its twin. Drawn in the units of the stylesheet, where
 * the title is 66 high; what tells them apart is orange.
 */
const PAIRS: { slug: string; id: string; two: [Drawing, Drawing] }[] = [
	{
		slug: "dropdown-menu-vs-select",
		id: "list",
		two: [
			{
				name: "Dropdown menu",
				w: 200,
				h: 162,
				art: (
					<>
						<rect
							className="solid"
							x="160"
							y="1"
							width="39"
							height="32"
							rx="8"
						/>
						<path className="dots" d="M171 17h.01M179.5 17h.01M188 17h.01" />
						<rect
							className="box"
							x="1"
							y="42"
							width="198"
							height="119"
							rx="12"
						/>
						<rect className="row" x="7" y="48" width="186" height="33" rx="7" />
						<text x="19" y="70">
							Edit
						</text>
						<text x="19" y="103">
							Share
						</text>
						<path className="rule" d="M8 118H192" />
						<text className="hot" x="19" y="145">
							Delete
						</text>
						<g className="soft">
							<text x="181" y="70" textAnchor="end">
								E
							</text>
							<text x="181" y="103" textAnchor="end">
								S
							</text>
							<text x="181" y="145" textAnchor="end">
								D
							</text>
						</g>
					</>
				),
			},
			{
				name: "Select",
				w: 200,
				h: 162,
				art: (
					<>
						<rect className="box" x="1" y="1" width="198" height="32" rx="8" />
						<text x="13" y="22">
							Castle hill
						</text>
						<path className="mark" d="M176 14.5L181 19.5L186 14.5" />
						<rect
							className="box"
							x="1"
							y="42"
							width="198"
							height="119"
							rx="12"
						/>
						<rect className="row" x="7" y="48" width="186" height="33" rx="7" />
						<text x="19" y="70">
							Castle hill
						</text>
						<path className="tick" d="M171 65L175.5 69.5L183 60.5" />
						<text x="19" y="103">
							North beach
						</text>
						<path className="rule" d="M8 118H192" />
						<text x="19" y="145">
							Old airfield
						</text>
					</>
				),
			},
		],
	},
	{
		slug: "tabs-vs-toggle-group",
		id: "tabs",
		two: [
			{
				name: "Tabs",
				w: 174,
				h: 36,
				art: (
					<>
						<text x="6" y="20">
							Details
						</text>
						<text className="soft" x="74" y="20">
							Wind
						</text>
						<text className="soft" x="130" y="20">
							Care
						</text>
						<path className="rule" d="M0 34H174" />
						<path className="line" d="M0 34H56" />
					</>
				),
			},
			{
				name: "Toggle group",
				w: 174,
				h: 36,
				art: (
					<>
						<rect className="box" x="1" y="1" width="172" height="34" rx="9" />
						<rect
							className="pick"
							x="4"
							y="4"
							width="55"
							height="28"
							rx="6.5"
						/>
						<path className="on" d="M24 13H39M24 18H39M24 23H39" />
						<path
							className="mark"
							d="M80.5 11.5h5v5h-5zM88.5 11.5h5v5h-5zM80.5 19.5h5v5h-5zM88.5 19.5h5v5h-5z"
						/>
						<path
							className="mark"
							d="M144 26C140 21.5 138 19 138 16A6 6 0 0 1 150 16C150 19 148 21.5 144 26Z"
						/>
					</>
				),
			},
		],
	},
	{
		slug: "tooltip-vs-popover-vs-hover-card",
		id: "bubble",
		two: [
			{
				name: "Tooltip",
				w: 158,
				h: 100,
				art: (
					<g transform="translate(-15)">
						<g className="pop">
							<path
								className="solid"
								d="M42 1H146A8 8 0 0 1 154 9V27A8 8 0 0 1 146 35H102L94 43L86 35H42A8 8 0 0 1 34 27V9A8 8 0 0 1 42 1Z"
							/>
							<text className="on" x="94" y="23" textAnchor="middle">
								Save photo
							</text>
						</g>
						<rect className="box" x="75" y="52" width="38" height="38" rx="9" />
						<path className="mark" d="M88 63H100V80L94 75L88 80Z" />
						<path
							className="hand"
							d="M103 78V91.5L106.5 88.5L109 94.5L112 93.200L109.5 87.5H114Z"
						/>
					</g>
				),
			},
			{
				name: "Popover",
				w: 158,
				h: 100,
				art: (
					<>
						<g className="pop">
							<path
								className="box"
								d="M13 1H145A10 10 0 0 1 155 11V49A10 10 0 0 1 145 59H87L79 67L71 59H13A10 10 0 0 1 3 49V11A10 10 0 0 1 13 1Z"
							/>
							<text x="14" y="22">
								Share photo
							</text>
							<path className="mark" d="M138 13L145 20M145 13L138 20" />
							<rect
								className="row"
								x="13"
								y="31"
								width="80"
								height="19"
								rx="5"
							/>
							<rect
								className="call"
								x="99"
								y="31"
								width="46"
								height="19"
								rx="5"
							/>
							<path className="on" d="M114 40.5H130" />
						</g>
						<rect
							className="solid"
							x="51"
							y="73"
							width="56"
							height="26"
							rx="8"
						/>
						<text className="on" x="79" y="91" textAnchor="middle">
							Share
						</text>
					</>
				),
			},
		],
	},
	{
		slug: "checkbox-vs-switch",
		id: "check",
		two: [
			{
				name: "Checkbox",
				w: 150,
				h: 24,
				art: (
					<>
						<rect className="call" x="1" y="1" width="22" height="22" rx="6" />
						<path
							className="tock"
							pathLength="1"
							d="M6.5 12.5L10.5 16.5L17.5 8"
						/>
						<text x="34" y="17">
							Send me news
						</text>
					</>
				),
			},
			{
				name: "Switch",
				w: 150,
				h: 24,
				art: (
					<>
						<text x="0" y="17">
							Send me news
						</text>
						<rect
							className="call track"
							x="108"
							y="1"
							width="41"
							height="22"
							rx="11"
						/>
						<circle className="knob" cx="138" cy="12" r="8" />
					</>
				),
			},
		],
	},
	{
		slug: "drawer-vs-sheet",
		id: "panel",
		two: [
			{
				name: "Drawer",
				w: 176,
				h: 170,
				art: (
					<>
						<clipPath id="csky-phone">
							<rect x="42" y="2" width="92" height="166" rx="13" />
						</clipPath>
						<rect
							className="box"
							x="41"
							y="1"
							width="94"
							height="168"
							rx="14"
						/>
						<g clipPath="url(#csky-phone)">
							<path className="veil" d="M42 2H134V168H42Z" />
							<path
								className="bars"
								d="M54 22H92M54 36H122M54 46H112M54 56H118"
							/>
							<g className="rise">
								<rect
									className="box"
									x="41"
									y="90"
									width="94"
									height="96"
									rx="12"
								/>
								<path className="grip" d="M80 98H96" />
								<path className="bars" d="M54 112H98M54 125H118" />
								<rect
									className="call"
									x="54"
									y="140"
									width="68"
									height="17"
									rx="5"
								/>
							</g>
						</g>
					</>
				),
			},
			{
				name: "Sheet",
				w: 176,
				h: 170,
				art: (
					<>
						<clipPath id="csky-window">
							<rect x="2" y="26" width="172" height="118" rx="11" />
						</clipPath>
						<rect
							className="box"
							x="1"
							y="25"
							width="174"
							height="120"
							rx="12"
						/>
						<g clipPath="url(#csky-window)">
							<path className="veil" d="M2 26H174V144H2Z" />
							<path className="bars" d="M14 46H52M14 62H86M14 74H76M14 86H82" />
							<g className="slide">
								<path className="box" d="M100 20H200V150H100Z" />
								<path className="mark" d="M156 38L163 45M163 38L156 45" />
								<path className="bars" d="M112 42H138M112 62H162M112 75H152" />
								<rect
									className="call"
									x="112"
									y="118"
									width="50"
									height="16"
									rx="5"
								/>
							</g>
						</g>
					</>
				),
			},
		],
	},
];

/**
 * Behind the header of the Comparisons page: things that look alike, each at the
 * same place as its twin on the other side of the title. Point at one and both
 * show what they do; a click leads to their comparison. A shortcut for the mouse:
 * all of these are in the list below.
 */
export function ComparisonSky() {
	const [over, setOver] = React.useState<string | null>(null);
	return (
		<div
			className="csky"
			aria-hidden="true"
			data-over={over !== null}
			onPointerLeave={() => setOver(null)}
		>
			{PAIRS.map(({ slug, id, two }) =>
				two.map(({ name, w, h, art }, i) => (
					<Link
						key={name}
						to="/comparison/$slug"
						params={{ slug }}
						tabIndex={-1}
						className="csky-item"
						data-item={id}
						data-side={i ? "right" : "left"}
						data-on={over === id}
						style={{ "--w": w } as React.CSSProperties}
						onPointerEnter={() => setOver(id)}
						onPointerLeave={() => setOver(null)}
					>
						<svg viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
							{art}
						</svg>
						<span>{name}</span>
					</Link>
				)),
			)}
		</div>
	);
}
