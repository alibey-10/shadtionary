import * as React from "react";
import { Photo, type PhotoName } from "./photo";
import { usePanel } from "./use-panel";
import "./gallery.css";

type GalleryCard = {
	of: PhotoName;
	title: string;
	desc: string;
	by: string;
	likes: number;
	at?: string;
};

const CARDS: GalleryCard[] = [
	{
		of: "firstLight",
		title: "First light",
		desc: "Pier at 6am, steady 9 mph breeze.",
		by: "Jonas",
		likes: 214,
	},
	{
		of: "nightKite",
		title: "Night kite",
		desc: "White cloth under a bright moon.",
		by: "Ana",
		likes: 168,
	},
	{
		of: "twoLines",
		title: "Two lines",
		desc: "Stunt kite pulling hard on the beach.",
		by: "Ruth",
		likes: 142,
		at: "xMidYMin",
	},
	{
		of: "fort",
		title: "Above the fort",
		desc: "Box kite steadied over the old walls.",
		by: "Jonas",
		likes: 119,
	},
	{
		of: "clubDay",
		title: "Club day",
		desc: "Four sails up together past noon.",
		by: "Sam",
		likes: 196,
	},
	{
		of: "lastFlight",
		title: "Last flight",
		desc: "Sun half down before packing the line.",
		by: "Ana",
		likes: 183,
	},
];

const VIEWS = [
	["Rows", "M2 4.5h16M2 10h16M2 15.5h16"],
	[
		"Grid",
		"M3 3h5.5v5.5H3ZM11.5 3H17v5.5h-5.5ZM3 11.5h5.5V17H3ZM11.5 11.5H17V17h-5.5Z",
	],
	["Map", "M10 18S4 12 4 7.8a6 6 0 0 1 12 0C16 12 10 18 10 18ZM10 9.5v-3"],
] as const;

const SORTS = [
	["Newest first", "Oldest first"],
	["Most liked", "Highest flight"],
];

const Face = ({ hair }: { hair: string }) => (
	<svg viewBox="0 0 40 40" aria-hidden="true">
		<path d="M0 0H40V40H0Z" fill="var(--pl-am)" />
		<path d="M5 44q0-15 15-15t15 15Z" fill="var(--pl-a)" />
		<path d="M16 24h8v8a4 4 0 0 1-8 0Z" fill="var(--ph-warm)" />
		<circle cx="20" cy="18" r="8.4" fill="var(--ph-warm)" />
		<path d={hair} fill="var(--ph-dark)" />
	</svg>
);

export function Gallery() {
	const [view, setView] = React.useState(1);
	const [sort, setSort] = React.useState("Newest first");
	const [zoom, setZoom] = React.useState(30);
	const [saved, setSaved] = React.useState<Set<string>>(() => new Set());
	const [open, setOpen, select] = usePanel({
		reset: () => {
			setView(1);
			setSort("Newest first");
			setSaved(new Set());
		},
	});

	const toggleSaved = (title: string) => {
		setSaved((prev) => {
			const next = new Set(prev);
			if (next.has(title)) next.delete(title);
			else next.add(title);
			return next;
		});
	};

	return (
		<div className="sc sc-gal">
			<nav data-p="navigation-bar" className="nb">
				<b>Updraft</b>
				<div data-s="NavList" className="links">
					<span data-s="NavItem">Shop</span>
					<span>Lessons</span>
					<span className="on">Gallery</span>
					<span>Club</span>
				</div>
				<div data-p="avatar-group" className="avs" data-ay=".5">
					<span>
						<i data-s="AvatarImage" className="ph">
							<Face hair="M11 20q-3-14 9-13t9 13q-2-7-6-7-6 1-12 7Z" />
						</i>
					</span>
					<span data-s="Avatar">
						<i className="ph">
							<Face hair="M11 30V17q0-10 9-10t9 10v13h-3V17q-7 0-10-4-2 3-2 6v11Z" />
						</i>
					</span>
					<span data-s="AvatarFallback">RO</span>
					<span>
						<i className="ph">
							<Face hair="M11 17q0-9 9-9t9 9l-3-3H14Z" />
						</i>
					</span>
					<span data-s="AvatarGroupCount" className="cnt">
						+9
					</span>
				</div>
			</nav>
			<div className="gbody">
				<div className="row">
					<nav
						data-p="breadcrumb"
						className="crumbs"
						aria-label="Breadcrumb"
						data-ax="-.04"
						data-ay=".5"
					>
						<ol>
							<li>
								<span data-s="Link" data-side="top" className="lk">
									Home
								</span>
								<i data-s="Separator" data-side="bottom" aria-hidden="true">
									/
								</i>
							</li>
							<li>
								<span className="lk">Club</span>
								<i aria-hidden="true">/</i>
							</li>
							<li>
								<b data-s="Page" data-side="top" aria-current="page">
									Gallery
								</b>
							</li>
						</ol>
					</nav>
					<div className="zoom">
						Zoom
						<div data-p="slider" className="sl">
							<i data-s="Track" data-ax=".8" className="tr" />
							<i data-s="Range" className="rg" style={{ width: `${zoom}%` }} />
							<i data-s="Thumb" className="th" style={{ left: `${zoom}%` }} />
							<input
								type="range"
								aria-label="Zoom of the photos"
								aria-valuetext={`${100 + zoom} percent`}
								value={zoom}
								onChange={(e) => setZoom(Number(e.target.value))}
							/>
						</div>
					</div>
				</div>
				<div className="gbar">
					<div data-p="toggle-group" className="tg" data-ax=".02" data-ay=".5">
						{VIEWS.map(([t, d], i) => (
							<button
								key={t}
								type="button"
								data-s={i === 1 ? "ToggleGroupItem" : undefined}
								aria-pressed={view === i}
								onClick={() => setView(i)}
							>
								<svg
									data-s={i === 0 ? "Icon" : undefined}
									viewBox="0 0 20 20"
									width="17"
									aria-hidden="true"
								>
									<path
										d={d}
										fill="none"
										stroke="currentColor"
										strokeWidth="2"
									/>
								</svg>
								<span data-s={i === 2 ? "Label" : undefined}>{t}</span>
							</button>
						))}
					</div>
					<span className="n">48 photos</span>
					<div className="selbox">
						<div
							ref={select}
							data-p="select"
							data-z="2"
							data-ax=".999"
							data-ay=".09"
							className="sel"
						>
							<button
								data-s="Trigger"
								data-back=""
								type="button"
								className="trg"
								aria-haspopup="listbox"
								aria-expanded={open}
								aria-label={`Sort by: ${sort}`}
								onClick={() => setOpen(!open)}
							>
								<span data-s="Value">{sort}</span>
								<svg viewBox="0 0 10 6" width="13" aria-hidden="true">
									<path
										d="M1 1l4 4 4-4"
										fill="none"
										stroke="currentColor"
										strokeWidth="1.6"
									/>
								</svg>
							</button>
							<div
								data-s="Content"
								className="menu"
								role="listbox"
								aria-label="Sort by"
								data-closed={open ? undefined : ""}
							>
								<span data-s="Label" className="ml">
									Sort by
								</span>
								{SORTS.map((group, g) => (
									<React.Fragment key={group[0]}>
										{g ? <hr data-s="Separator" role="presentation" /> : null}
										{group.map((o, i) => (
											<button
												key={o}
												type="button"
												role="option"
												data-s={g === 0 && i === 1 ? "Item" : undefined}
												data-enter={sort === o ? "" : undefined}
												aria-selected={sort === o}
												onClick={() => {
													setSort(o);
													setOpen(false);
												}}
											>
												{o}
												{sort === o ? (
													<svg
														viewBox="0 0 16 16"
														width="15"
														aria-hidden="true"
													>
														<path
															d="M2 8.5l4 4 8-9"
															fill="none"
															stroke="currentColor"
															strokeWidth="2.4"
														/>
													</svg>
												) : null}
											</button>
										))}
									</React.Fragment>
								))}
							</div>
						</div>
					</div>
				</div>
				<div
					className="gcards"
					data-view={view === 0 ? "rows" : "grid"}
					style={{ "--zoom": 1 + zoom / 100 } as React.CSSProperties}
				>
					{CARDS.map((card, i) => {
						const isSaved = saved.has(card.title);
						return (
							<article
								key={card.title}
								className="gcard"
								data-p={i === 0 ? "card" : undefined}
								data-ax={i === 0 ? ".02" : undefined}
								data-ay={i === 0 ? ".42" : undefined}
							>
								<div
									className="gcard-media"
									data-s={i === 0 ? "Media" : undefined}
									data-side={i === 0 ? "top" : undefined}
								>
									<Photo of={card.of} at={card.at} />
								</div>
								<div className="gcard-body">
									<div
										className="gcard-head"
										data-s={i === 0 ? "Header" : undefined}
										data-side={i === 0 ? "top" : undefined}
									>
										<div className="gcard-text">
											<h4
												data-s={i === 0 ? "Title" : undefined}
												data-side={i === 0 ? "top" : undefined}
											>
												{card.title}
											</h4>
											<p
												data-s={i === 0 ? "Description" : undefined}
												data-side={i === 0 ? "bottom" : undefined}
											>
												{card.desc}
											</p>
										</div>
										<button
											type="button"
											className="gcard-save"
											data-s={i === 0 ? "Action" : undefined}
											data-side={i === 0 ? "right" : undefined}
											aria-pressed={isSaved}
											aria-label={
												isSaved
													? `Remove bookmark for ${card.title}`
													: `Bookmark ${card.title}`
											}
											onClick={() => toggleSaved(card.title)}
										>
											<svg
												viewBox="0 0 20 20"
												width="17"
												height="17"
												aria-hidden="true"
											>
												<path
													d="M5 3.5h10v13l-5-3.2L5 16.5Z"
													fill={isSaved ? "currentColor" : "none"}
													stroke="currentColor"
													strokeWidth="1.7"
													strokeLinejoin="round"
												/>
											</svg>
										</button>
									</div>
									<div
										className="gcard-foot"
										data-s={i === 0 ? "Footer" : undefined}
										data-side={i === 0 ? "bottom" : undefined}
									>
										<span>{card.by}</span>
										<span>{card.likes} likes</span>
									</div>
								</div>
							</article>
						);
					})}
				</div>
				<div data-p="logo-cloud" className="logos" data-ax="1.009" data-ay=".5">
					<span data-s="Heading">Prints and prizes from</span>
					<div data-s="LogoGrid">
						<b>
							<svg
								data-s="LogoMark"
								viewBox="0 0 24 24"
								width="22"
								aria-hidden="true"
							>
								<path d="M12 1l11 11-11 11L1 12Z" fill="currentColor" />
							</svg>
							Nordkant
						</b>
						<b>
							<svg viewBox="0 0 24 24" width="22" aria-hidden="true">
								<circle
									cx="12"
									cy="12"
									r="9"
									fill="none"
									stroke="currentColor"
									strokeWidth="5"
								/>
							</svg>
							Halo Print
						</b>
						<b>
							<svg viewBox="0 0 24 24" width="22" aria-hidden="true">
								<path d="M2 20L12 3l10 17Z" fill="currentColor" />
							</svg>
							Ridge
						</b>
						<b data-s="LogoItem">
							<svg viewBox="0 0 24 24" width="22" aria-hidden="true">
								<path
									d="M2 6h20M2 12h20M2 18h20"
									stroke="currentColor"
									strokeWidth="4"
								/>
							</svg>
							Longshore
						</b>
						<b>
							<svg viewBox="0 0 24 24" width="22" aria-hidden="true">
								<path
									d="M2 3h9v18H2ZM13 3a9 9 0 0 1 0 18Z"
									fill="currentColor"
								/>
							</svg>
							Dunlin
						</b>
					</div>
				</div>
			</div>
		</div>
	);
}
