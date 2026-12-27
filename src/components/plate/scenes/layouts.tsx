import * as React from "react";
import { Photo, type PhotoName } from "./photo";
import "./layouts.css";

type Tile =
	| {
			kind: "photo";
			of: PhotoName;
			title: string;
			by: string;
			h: number;
			at?: string;
			note?: string;
	  }
	| {
			kind: "note";
			quote: string;
			meta: string;
	  };

/** Four equal-width columns using all 11 club photos plus one log note. */
const MASONRY: Tile[][] = [
	[
		{
			kind: "photo",
			of: "firstLight",
			h: 224,
			title: "First light",
			by: "Jonas",
			note: "Pier at 6am, steady 9 mph",
		},
		{
			kind: "photo",
			of: "twoLines",
			h: 138,
			title: "Two lines",
			by: "Ruth",
			at: "xMidYMin",
		},
		{
			kind: "photo",
			of: "reel",
			h: 172,
			title: "Sixty turns",
			by: "Sam",
		},
	],
	[
		{
			kind: "photo",
			of: "fort",
			h: 138,
			title: "Above the fort",
			by: "Jonas",
		},
		{
			kind: "photo",
			of: "launch",
			h: 232,
			title: "Wait for it",
			by: "Mia",
			note: "Holding for a clean gust",
		},
		{
			kind: "photo",
			of: "tails",
			h: 144,
			title: "Drying tails",
			by: "Ruth",
			at: "xMidYMin",
		},
	],
	[
		{
			kind: "photo",
			of: "nightKite",
			h: 190,
			title: "Night kite",
			by: "Ana",
			note: "White cloth under a bright moon",
		},
		{
			kind: "photo",
			of: "closeUp",
			h: 152,
			title: "Every seam",
			by: "Mia",
		},
		{
			kind: "photo",
			of: "clubDay",
			h: 214,
			title: "Club day",
			by: "Sam",
			note: "Four sails up at once",
		},
	],
	[
		{
			kind: "photo",
			of: "lastFlight",
			h: 220,
			title: "Last flight",
			by: "Ana",
		},
		{
			kind: "note",
			quote:
				"Wind held steady at 14 mph all afternoon — best Saturday of the season.",
			meta: "Club log · June 14",
		},
		{
			kind: "photo",
			of: "lowTide",
			h: 186,
			title: "Low tide",
			by: "Jonas",
			note: "North beach after six",
		},
	],
];

export function Layouts() {
	return (
		<div className="sc sc-lay">
			<div className="lh">
				<h3>Page layouts</h3>
				<p>Updraft kite club — structured grids and staggered walls</p>
			</div>

			<section className="lay-sec">
				<div className="lay-h">
					<b>Bento grid</b>
					<span>Sized boxes arranged by importance</span>
				</div>
				<div data-p="bento-grid" className="bento" data-ay=".18">
					<div data-s="CellMedia" className="c1">
						<Photo of="firstLight" />
					</div>
					<div className="c2">
						<b data-s="CellHeader" data-side="top" data-ax=".2" data-ay="-.15">
							Photo of the week
						</b>
						<p
							data-s="CellContent"
							data-side="top"
							data-ax=".85"
							data-ay="-.05"
						>
							Jonas took this from the pier, with a phone.
						</p>
						<span>214 likes</span>
					</div>
					<div data-s="BentoCell" className="c3">
						<Photo of="nightKite" />
					</div>
					<div className="c4">
						<b>820 ft</b>
						<span data-s="CellFooter">Highest kite this month</span>
					</div>
				</div>
			</section>

			<section className="lay-sec lay-mas">
				<div className="lay-h">
					<b>Masonry layout</b>
					<span>Mixed-height columns packed with even gaps</span>
				</div>
				<div data-p="masonry-layout" className="mas" data-ay=".08">
					{MASONRY.map((col, c) => (
						<div
							key={col[0].kind === "photo" ? col[0].title : col[0].meta}
							className="mas-col"
							data-s={c === 3 ? "Column" : undefined}
							data-side={c === 3 ? "right" : undefined}
							data-ax={c === 3 ? ".99" : undefined}
							data-ay={c === 3 ? ".18" : undefined}
						>
							{col.map((item, i) => (
								<React.Fragment
									key={item.kind === "photo" ? item.title : item.meta}
								>
									{i ? (
										<i
											className="mas-gap"
											aria-hidden="true"
											data-s={c === 0 && i === 1 ? "Gap" : undefined}
											data-side={c === 0 && i === 1 ? "left" : undefined}
											data-ax={c === 0 && i === 1 ? ".12" : undefined}
											data-ay={c === 0 && i === 1 ? ".5" : undefined}
										/>
									) : null}
									{item.kind === "note" ? (
										<figure className="mas-note">
											<blockquote>{item.quote}</blockquote>
											<figcaption>{item.meta}</figcaption>
										</figure>
									) : (
										<figure
											className="mas-card"
											data-s={c === 3 && i === 2 ? "Item" : undefined}
											data-side={c === 3 && i === 2 ? "right" : undefined}
											data-ax={c === 3 && i === 2 ? ".99" : undefined}
											data-ay={c === 3 && i === 2 ? ".55" : undefined}
										>
											<div
												className="mas-img"
												style={{ height: item.h }}
												data-s={c === 0 && i === 0 ? "ItemMedia" : undefined}
												data-side={c === 0 && i === 0 ? "left" : undefined}
												data-ax={c === 0 && i === 0 ? ".04" : undefined}
												data-ay={c === 0 && i === 0 ? ".35" : undefined}
											>
												<Photo of={item.of} at={item.at} />
											</div>
											<figcaption
												data-s={c === 0 && i === 2 ? "ItemContent" : undefined}
												data-side={c === 0 && i === 2 ? "left" : undefined}
												data-ax={c === 0 && i === 2 ? ".04" : undefined}
												data-ay={c === 0 && i === 2 ? ".5" : undefined}
											>
												<div className="mas-meta">
													<b>{item.title}</b>
													<span>{item.by}</span>
												</div>
												{item.note ? (
													<p className="mas-note-line">{item.note}</p>
												) : null}
											</figcaption>
										</figure>
									)}
								</React.Fragment>
							))}
						</div>
					))}
				</div>
			</section>
		</div>
	);
}
